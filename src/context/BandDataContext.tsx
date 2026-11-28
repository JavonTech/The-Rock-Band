import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_KNOWLEDGE_DOC,
  DEFAULT_MERCH,
  DEFAULT_SHOPIFY_CONFIG,
  DEFAULT_SHOWS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SOCIAL_POSTS,
} from '../lib/seed';
import { fetchShopifyProducts } from '../lib/shopify';
import type {
  BookingStatus,
  CartItem,
  KnowledgeDoc,
  MerchItem,
  MerchOrder,
  ShopifyConfig,
  ShowBooking,
  SiteContent,
  SocialPost,
  TeamAdmin,
  TourShow,
} from '../types';

const BOOTSTRAP_ADMIN_EMAIL = 'jn@javontech.com';

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

interface BandDataContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  siteContent: SiteContent;
  shopifyConfig: ShopifyConfig;
  knowledgeDoc: KnowledgeDoc;
  shows: TourShow[];
  merch: MerchItem[];
  shopifyLiveProducts: MerchItem[] | null;
  shopifyLoading: boolean;
  shopifyError: string | null;
  socialPosts: SocialPost[];
  bookings: ShowBooking[];
  orders: MerchOrder[];
  admins: TeamAdmin[];
  isSeededInFirestore: boolean;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: MerchItem, variant: string) => void;
  updateCartQuantity: (merchId: string, variant: string, delta: number) => void;
  removeFromCart: (merchId: string, variant: string) => void;
  clearCart: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  submitBooking: (payload: Omit<ShowBooking, 'id' | 'status' | 'createdAt'>) => Promise<string>;
  submitLocalOrder: (payload: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
  }) => Promise<string>;
  saveSiteContent: (content: SiteContent) => Promise<void>;
  saveShopifyConfig: (config: ShopifyConfig) => Promise<void>;
  upsertShow: (show: Omit<TourShow, 'id'> & { id?: string }) => Promise<void>;
  deleteShow: (id: string) => Promise<void>;
  updateBookingStatus: (id: string, status: BookingStatus, teamNotes?: string) => Promise<void>;
  approveBookingAndPublishShow: (
    booking: ShowBooking,
    doorsTime: string,
    ticketPrice: string
  ) => Promise<void>;
  upsertMerchItem: (item: Omit<MerchItem, 'id'> & { id?: string }) => Promise<void>;
  deleteMerchItem: (id: string) => Promise<void>;
  updateOrderStatus: (id: string, status: MerchOrder['status']) => Promise<void>;
  upsertSocialPost: (post: Omit<SocialPost, 'id'> & { id?: string }) => Promise<void>;
  deleteSocialPost: (id: string) => Promise<void>;
  addTeamAdmin: (uid: string, email: string, name: string, role: TeamAdmin['role']) => Promise<void>;
  removeTeamAdmin: (uid: string) => Promise<void>;
  saveKnowledgeDoc: (docPayload: KnowledgeDoc) => Promise<void>;
  seedDefaultsToFirestore: () => Promise<void>;
}

const BandDataContext = createContext<BandDataContextValue | null>(null);

export function BandDataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [shopifyConfig, setShopifyConfig] = useState<ShopifyConfig>(DEFAULT_SHOPIFY_CONFIG);
  const [knowledgeDoc, setKnowledgeDoc] = useState<KnowledgeDoc>(DEFAULT_KNOWLEDGE_DOC);
  const [firestoreShows, setFirestoreShows] = useState<TourShow[] | null>(null);
  const [firestoreMerch, setFirestoreMerch] = useState<MerchItem[] | null>(null);
  const [firestorePosts, setFirestorePosts] = useState<SocialPost[] | null>(null);
  const [hasContentDoc, setHasContentDoc] = useState(false);

  const [shopifyLiveProducts, setShopifyLiveProducts] = useState<MerchItem[] | null>(null);
  const [shopifyLoading, setShopifyLoading] = useState(false);
  const [shopifyError, setShopifyError] = useState<string | null>(null);

  const [bookings, setBookings] = useState<ShowBooking[]>([]);
  const [orders, setOrders] = useState<MerchOrder[]>([]);
  const [admins, setAdmins] = useState<TeamAdmin[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('glass_hollow_cart_v1');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('glass_hollow_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email === BOOTSTRAP_ADMIN_EMAIL && nextUser.emailVerified) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists() && nextUser.emailVerified);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // Public listeners after auth initializes
  useEffect(() => {
    if (!authReady) return;

    const unsubSite = onSnapshot(
      doc(db, 'siteContent', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteContent>;
          setSiteContent({ ...DEFAULT_SITE_CONTENT, ...data });
          setHasContentDoc(true);
        } else {
          setSiteContent(DEFAULT_SITE_CONTENT);
          setHasContentDoc(false);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'siteContent/main');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    const unsubShopify = onSnapshot(
      doc(db, 'shopifyConfig', 'public'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<ShopifyConfig>;
          setShopifyConfig({ ...DEFAULT_SHOPIFY_CONFIG, ...data });
        } else {
          setShopifyConfig(DEFAULT_SHOPIFY_CONFIG);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'shopifyConfig/public');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    const unsubShows = onSnapshot(
      query(collection(db, 'shows'), orderBy('date', 'asc')),
      (snap) => {
        if (snap.empty) {
          setFirestoreShows(null);
        } else {
          setFirestoreShows(
            snap.docs.map((d) => ({ ...(d.data() as Omit<TourShow, 'id'>), id: d.id }))
          );
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'shows');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    const unsubMerch = onSnapshot(
      collection(db, 'merch'),
      (snap) => {
        if (snap.empty) {
          setFirestoreMerch(null);
        } else {
          setFirestoreMerch(
            snap.docs.map((d) => ({ ...(d.data() as Omit<MerchItem, 'id'>), id: d.id }))
          );
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'merch');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    const unsubSocial = onSnapshot(
      collection(db, 'socialPosts'),
      (snap) => {
        if (snap.empty) {
          setFirestorePosts(null);
        } else {
          const list = snap.docs.map((d) => ({
            ...(d.data() as Omit<SocialPost, 'id'>),
            id: d.id,
          }));
          list.sort((a, b) => Number(b.pinned) - Number(a.pinned));
          setFirestorePosts(list);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'socialPosts');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    const unsubKnowledge = onSnapshot(
      doc(db, 'knowledgeDocs', 'bandBrief'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<KnowledgeDoc>;
          setKnowledgeDoc({
            title: data.title || DEFAULT_KNOWLEDGE_DOC.title,
            content: data.content || DEFAULT_KNOWLEDGE_DOC.content,
          });
        } else {
          setKnowledgeDoc(DEFAULT_KNOWLEDGE_DOC);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'knowledgeDocs/bandBrief');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    return () => {
      unsubSite();
      unsubShopify();
      unsubShows();
      unsubMerch();
      unsubSocial();
      unsubKnowledge();
    };
  }, [authReady]);

  // Admin-only listeners
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setBookings([]);
      setOrders([]);
      setAdmins([]);
      return;
    }

    const unsubBookings = onSnapshot(
      query(collection(db, 'bookings'), orderBy('createdAt', 'desc')),
      (snap) => {
        setBookings(
          snap.docs.map((d) => ({ ...(d.data() as Omit<ShowBooking, 'id'>), id: d.id }))
        );
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'bookings');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      (snap) => {
        setOrders(
          snap.docs.map((d) => ({ ...(d.data() as Omit<MerchOrder, 'id'>), id: d.id }))
        );
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'orders');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    const unsubAdmins = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        setAdmins(
          snap.docs.map((d) => ({ ...(d.data() as Omit<TeamAdmin, 'uid'>), uid: d.id }))
        );
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'admins');
        } catch (e) {
          setFatalError(e as Error);
        }
      }
    );

    return () => {
      unsubBookings();
      unsubOrders();
      unsubAdmins();
    };
  }, [authReady, isAdmin]);

  // Live Shopify Storefront sync when enabled
  useEffect(() => {
    if (!shopifyConfig.enabled || !shopifyConfig.storeDomain || !shopifyConfig.storefrontAccessToken) {
      setShopifyLiveProducts(null);
      setShopifyError(null);
      return;
    }

    let cancelled = false;
    setShopifyLoading(true);
    setShopifyError(null);

    fetchShopifyProducts(shopifyConfig)
      .then((products) => {
        if (!cancelled) {
          setShopifyLiveProducts(products.length > 0 ? products : null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setShopifyLiveProducts(null);
          setShopifyError(err instanceof Error ? err.message : 'Unable to reach Shopify.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setShopifyLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shopifyConfig]);

  const shows = useMemo(() => firestoreShows ?? DEFAULT_SHOWS, [firestoreShows]);
  const merch = useMemo(
    () => shopifyLiveProducts ?? firestoreMerch ?? DEFAULT_MERCH,
    [shopifyLiveProducts, firestoreMerch]
  );
  const socialPosts = useMemo(() => firestorePosts ?? DEFAULT_SOCIAL_POSTS, [firestorePosts]);
  const isSeededInFirestore = hasContentDoc || firestoreShows !== null || firestoreMerch !== null;

  const addToCart = useCallback((item: MerchItem, variant: string) => {
    const resolvedShopifyVariantId =
      item.shopifyVariantMap?.[variant] || item.shopifyVariantId || '';
    setCart((prev) => {
      const existing = prev.find((c) => c.merchId === item.id && c.variant === variant);
      if (existing) {
        return prev.map((c) =>
          c.merchId === item.id && c.variant === variant
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }
      return [
        ...prev,
        {
          merchId: item.id,
          title: item.title,
          price: item.price,
          currency: item.currency,
          variant,
          quantity: 1,
          imageUrl: item.imageUrl,
          shopifyVariantId: resolvedShopifyVariantId,
        },
      ];
    });
    setCartOpen(true);
  }, []);

  const updateCartQuantity = useCallback((merchId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.merchId === merchId && c.variant === variant
            ? { ...c, quantity: c.quantity + delta }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((merchId: string, variant: string) => {
    setCart((prev) => prev.filter((c) => !(c.merchId === merchId && c.variant === variant)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const submitBooking = useCallback(
    async (payload: Omit<ShowBooking, 'id' | 'status' | 'createdAt'>): Promise<string> => {
      const id = makeDocId('bkg');
      const docRef = doc(db, 'bookings', id);
      const docPayload: Record<string, unknown> = {
        requestedDate: clampStr(payload.requestedDate, 10),
        eventType: payload.eventType,
        venueName: clampStr(payload.venueName, 120),
        city: clampStr(payload.city, 120),
        capacity: Math.max(1, Math.min(250000, Math.round(Number(payload.capacity) || 100))),
        offerAmount: clampStr(payload.offerAmount, 40),
        contactName: clampStr(payload.contactName, 100),
        contactEmail: clampStr(payload.contactEmail, 140),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (payload.notes?.trim()) {
        docPayload.notes = clampStr(payload.notes, 1000);
      }
      if (auth.currentUser?.uid) {
        docPayload.submittedByUid = auth.currentUser.uid;
      }

      try {
        await setDoc(docRef, docPayload);
        return id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `bookings/${id}`);
      }
    },
    []
  );

  const submitLocalOrder = useCallback(
    async (payload: {
      customerName: string;
      customerEmail: string;
      shippingAddress: string;
    }): Promise<string> => {
      const id = makeDocId('ord');
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const docPayload: Record<string, unknown> = {
        customerName: clampStr(payload.customerName, 100),
        customerEmail: clampStr(payload.customerEmail, 140),
        shippingAddress: clampStr(payload.shippingAddress, 300),
        items: cart.slice(0, 25).map((item) => ({
          merchId: item.merchId,
          title: clampStr(item.title, 120),
          variant: clampStr(item.variant, 40),
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal: Number(subtotal.toFixed(2)),
        status: 'confirmed',
        createdAt: serverTimestamp(),
      };
      if (auth.currentUser?.uid) {
        docPayload.submittedByUid = auth.currentUser.uid;
      }

      try {
        await setDoc(doc(db, 'orders', id), docPayload);
        clearCart();
        return id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
      }
    },
    [cart, clearCart]
  );

  const saveSiteContent = useCallback(async (content: SiteContent) => {
    try {
      await setDoc(doc(db, 'siteContent', 'main'), {
        bandName: clampStr(content.bandName, 80),
        tagline: clampStr(content.tagline, 160),
        heroHeadline: clampStr(content.heroHeadline, 140),
        heroSubheadline: clampStr(content.heroSubheadline, 360),
        latestReleaseTitle: clampStr(content.latestReleaseTitle, 120),
        latestReleaseFormat: clampStr(content.latestReleaseFormat, 80),
        latestReleaseUrl: clampStr(content.latestReleaseUrl, 300),
        bioHeading: clampStr(content.bioHeading, 120),
        bioBody: clampStr(content.bioBody, 2000),
        pressQuote: clampStr(content.pressQuote, 300),
        pressSource: clampStr(content.pressSource, 100),
        bookingEmail: clampStr(content.bookingEmail, 120),
        heroImageUrl: clampStr(content.heroImageUrl, 500),
        studioImageUrl: clampStr(content.studioImageUrl, 500),
        socialLinks: content.socialLinks.slice(0, 8),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteContent/main');
    }
  }, []);

  const saveShopifyConfig = useCallback(async (config: ShopifyConfig) => {
    try {
      const payload: Record<string, unknown> = {
        enabled: Boolean(config.enabled),
        storeDomain: clampStr(config.storeDomain, 160),
        storefrontAccessToken: clampStr(config.storefrontAccessToken, 200),
        currencyCode: clampStr(config.currencyCode || 'USD', 6),
        updatedAt: serverTimestamp(),
      };
      if (config.collectionHandle?.trim()) {
        payload.collectionHandle = clampStr(config.collectionHandle, 100);
      }
      await setDoc(doc(db, 'shopifyConfig', 'public'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'shopifyConfig/public');
    }
  }, []);

  const upsertShow = useCallback(async (show: Omit<TourShow, 'id'> & { id?: string }) => {
    const id = show.id ? show.id.replace(/[^a-zA-Z0-9_-]/g, '') : makeDocId('show');
    const payload: Record<string, unknown> = {
      title: clampStr(show.title, 140),
      date: clampStr(show.date, 10),
      doorsTime: clampStr(show.doorsTime, 20),
      venue: clampStr(show.venue, 120),
      city: clampStr(show.city, 120),
      status: show.status,
      updatedAt: serverTimestamp(),
    };
    if (show.ticketUrl?.trim()) payload.ticketUrl = clampStr(show.ticketUrl, 300);
    if (show.ticketPrice?.trim()) payload.ticketPrice = clampStr(show.ticketPrice, 40);
    if (show.notes?.trim()) payload.notes = clampStr(show.notes, 400);

    try {
      await setDoc(doc(db, 'shows', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `shows/${id}`);
    }
  }, []);

  const deleteShow = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'shows', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `shows/${id}`);
    }
  }, []);

  const updateBookingStatus = useCallback(
    async (id: string, status: BookingStatus, teamNotes?: string) => {
      try {
        const updatePayload: Record<string, unknown> = {
          status,
          updatedAt: serverTimestamp(),
        };
        if (teamNotes !== undefined) {
          updatePayload.teamNotes = clampStr(teamNotes, 500);
        }
        await updateDoc(doc(db, 'bookings', id), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
      }
    },
    []
  );

  const approveBookingAndPublishShow = useCallback(
    async (booking: ShowBooking, doorsTime: string, ticketPrice: string) => {
      const showId = makeDocId('show');
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings', booking.id), {
        status: 'approved',
        teamNotes: clampStr(`Published to calendar (${showId})`, 500),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'shows', showId), {
        title: clampStr(`${booking.venueName} — ${booking.eventType}`, 140),
        date: booking.requestedDate,
        doorsTime: clampStr(doorsTime || '20:00 Local', 20),
        venue: clampStr(booking.venueName, 120),
        city: clampStr(booking.city, 120),
        ticketPrice: clampStr(ticketPrice || 'TBA', 40),
        status: 'confirmed',
        notes: clampStr(booking.notes || 'Confirmed via Band Booking Calendar.', 400),
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `bookings/${booking.id}`);
      }
    },
    []
  );

  const upsertMerchItem = useCallback(async (item: Omit<MerchItem, 'id'> & { id?: string }) => {
    const id = item.id ? item.id.replace(/[^a-zA-Z0-9_-]/g, '') : makeDocId('merch');
    const cleanVariants = item.variants.filter((v) => v.trim()).slice(0, 10);
    const payload: Record<string, unknown> = {
      title: clampStr(item.title, 120),
      category: item.category,
      price: Math.max(0, Math.min(10000, Number(item.price) || 0)),
      currency: clampStr(item.currency || 'USD', 6),
      description: clampStr(item.description, 600),
      imageUrl: clampStr(item.imageUrl, 500),
      variants: cleanVariants.length ? cleanVariants : ['Standard'],
      inStock: Boolean(item.inStock),
      featured: Boolean(item.featured),
      updatedAt: serverTimestamp(),
    };
    if (item.badgeText?.trim()) payload.badgeText = clampStr(item.badgeText, 40);
    if (item.shopifyVariantId?.trim()) {
      payload.shopifyVariantId = clampStr(item.shopifyVariantId, 160);
    }

    try {
      await setDoc(doc(db, 'merch', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `merch/${id}`);
    }
  }, []);

  const deleteMerchItem = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'merch', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `merch/${id}`);
    }
  }, []);

  const updateOrderStatus = useCallback(async (id: string, status: MerchOrder['status']) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
    }
  }, []);

  const upsertSocialPost = useCallback(async (post: Omit<SocialPost, 'id'> & { id?: string }) => {
    const id = post.id ? post.id.replace(/[^a-zA-Z0-9_-]/g, '') : makeDocId('post');
    const payload: Record<string, unknown> = {
      platform: post.platform,
      handle: clampStr(post.handle, 80),
      caption: clampStr(post.caption, 500),
      postDate: clampStr(post.postDate, 40),
      externalUrl: clampStr(post.externalUrl, 300),
      pinned: Boolean(post.pinned),
      updatedAt: serverTimestamp(),
    };
    if (post.mediaLabel?.trim()) payload.mediaLabel = clampStr(post.mediaLabel, 80);

    try {
      await setDoc(doc(db, 'socialPosts', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `socialPosts/${id}`);
    }
  }, []);

  const deleteSocialPost = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'socialPosts', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `socialPosts/${id}`);
    }
  }, []);

  const addTeamAdmin = useCallback(
    async (uid: string, email: string, name: string, role: TeamAdmin['role']) => {
      const cleanUid = uid.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!cleanUid) throw new Error('Valid Firebase UID is required.');
      try {
        await setDoc(doc(db, 'admins', cleanUid), {
          email: clampStr(email, 140),
          name: clampStr(name, 100),
          role,
          addedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `admins/${cleanUid}`);
      }
    },
    []
  );

  const removeTeamAdmin = useCallback(async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
    }
  }, []);

  const saveKnowledgeDoc = useCallback(async (docPayload: KnowledgeDoc) => {
    try {
      await setDoc(doc(db, 'knowledgeDocs', 'bandBrief'), {
        title: clampStr(docPayload.title || 'Band Reference Document', 120),
        content: clampStr(docPayload.content, 20000),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'knowledgeDocs/bandBrief');
    }
  }, []);

  const seedDefaultsToFirestore = useCallback(async () => {
    const batch = writeBatch(db);
    batch.set(doc(db, 'siteContent', 'main'), {
      ...DEFAULT_SITE_CONTENT,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'shopifyConfig', 'public'), {
      ...DEFAULT_SHOPIFY_CONFIG,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'knowledgeDocs', 'bandBrief'), {
      ...DEFAULT_KNOWLEDGE_DOC,
      updatedAt: serverTimestamp(),
    });
    for (const s of DEFAULT_SHOWS) {
      const { id, ...rest } = s;
      batch.set(doc(db, 'shows', id), { ...rest, updatedAt: serverTimestamp() });
    }
    for (const m of DEFAULT_MERCH) {
      const { id, ...rest } = m;
      batch.set(doc(db, 'merch', id), { ...rest, updatedAt: serverTimestamp() });
    }
    for (const p of DEFAULT_SOCIAL_POSTS) {
      const { id, ...rest } = p;
      batch.set(doc(db, 'socialPosts', id), { ...rest, updatedAt: serverTimestamp() });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedDefaultsToFirestore');
    }
  }, []);

  const value = useMemo<BandDataContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      siteContent,
      shopifyConfig,
      knowledgeDoc,
      shows,
      merch,
      shopifyLiveProducts,
      shopifyLoading,
      shopifyError,
      socialPosts,
      bookings,
      orders,
      admins,
      isSeededInFirestore,
      cart,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      signInWithGoogle,
      signOutUser,
      submitBooking,
      submitLocalOrder,
      saveSiteContent,
      saveShopifyConfig,
      upsertShow,
      deleteShow,
      updateBookingStatus,
      approveBookingAndPublishShow,
      upsertMerchItem,
      deleteMerchItem,
      updateOrderStatus,
      upsertSocialPost,
      deleteSocialPost,
      addTeamAdmin,
      removeTeamAdmin,
      saveKnowledgeDoc,
      seedDefaultsToFirestore,
    }),
    [
      user,
      authReady,
      isAdmin,
      siteContent,
      shopifyConfig,
      knowledgeDoc,
      shows,
      merch,
      shopifyLiveProducts,
      shopifyLoading,
      shopifyError,
      socialPosts,
      bookings,
      orders,
      admins,
      isSeededInFirestore,
      cart,
      cartOpen,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      signInWithGoogle,
      signOutUser,
      submitBooking,
      submitLocalOrder,
      saveSiteContent,
      saveShopifyConfig,
      upsertShow,
      deleteShow,
      updateBookingStatus,
      approveBookingAndPublishShow,
      upsertMerchItem,
      deleteMerchItem,
      updateOrderStatus,
      upsertSocialPost,
      deleteSocialPost,
      addTeamAdmin,
      removeTeamAdmin,
      saveKnowledgeDoc,
      seedDefaultsToFirestore,
    ]
  );

  return <BandDataContext.Provider value={value}>{children}</BandDataContext.Provider>;
}

export function useBandData() {
  const ctx = useContext(BandDataContext);
  if (!ctx) throw new Error('useBandData must be used within BandDataProvider');
  return ctx;
}
