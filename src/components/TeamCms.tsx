import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  FileText,
  Inbox,
  LogOut,
  MessageSquare,
  Plus,
  Share2,
  Shield,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { testShopifyConnection } from '../lib/shopify';
import type {
  KnowledgeDoc,
  MerchCategory,
  MerchItem,
  ShopifyConfig,
  ShowBooking,
  ShowStatus,
  SiteContent,
  SocialPlatform,
  SocialPost,
  TeamAdmin,
  TourShow,
} from '../types';

type CmsTab = 'content' | 'shows' | 'bookings' | 'merch' | 'social' | 'assistant' | 'team';

const MERCH_IMAGE_PRESETS = [
  { label: 'Crimson Splatter LP', url: '/src/assets/images/merch_vinyl_crimson_1795870615963.jpg' },
  { label: 'Charcoal Tour Hoodie', url: '/src/assets/images/merch_hoodie_charcoal_1795870615882.jpg' },
  { label: 'Geometric Tour Tee', url: '/src/assets/images/merch_tour_tee_1795870616221.jpg' },
  { label: 'Olympia Screenprint', url: '/src/assets/images/merch_poster_screenprint_1795870617238.jpg' },
];

export function TeamCms({ onExitCms }: { onExitCms: () => void }) {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    siteContent,
    shopifyConfig,
    knowledgeDoc,
    shows,
    merch,
    socialPosts,
    bookings,
    orders,
    admins,
    isSeededInFirestore,
    seedDefaultsToFirestore,
    saveSiteContent,
    saveShopifyConfig,
    saveKnowledgeDoc,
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
  } = useBandData();

  const [activeTab, setActiveTab] = useState<CmsTab>('content');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  // Content Editor State
  const [draftContent, setDraftContent] = useState<SiteContent>(siteContent);
  useEffect(() => {
    setDraftContent(siteContent);
  }, [siteContent]);

  // Knowledge Doc Editor State
  const [draftKnowledge, setDraftKnowledge] = useState<KnowledgeDoc>(knowledgeDoc);
  useEffect(() => {
    setDraftKnowledge(knowledgeDoc);
  }, [knowledgeDoc]);

  // Shopify Editor State
  const [draftShopify, setDraftShopify] = useState<ShopifyConfig>(shopifyConfig);
  const [shopifyTestResult, setShopifyTestResult] = useState<string | null>(null);
  useEffect(() => {
    setDraftShopify(shopifyConfig);
  }, [shopifyConfig]);

  // Show Editor State
  const [showForm, setShowForm] = useState<Omit<TourShow, 'id'> & { id?: string }>({
    title: '',
    date: '2026-12-22',
    doorsTime: '20:00 PST',
    venue: '',
    city: '',
    ticketUrl: '',
    ticketPrice: '$28',
    status: 'confirmed',
    notes: '',
  });

  // Booking Filter
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'approved' | 'declined'>('all');

  // Merch Editor State
  const [merchForm, setMerchForm] = useState<{
    id?: string;
    title: string;
    category: MerchCategory;
    price: string;
    description: string;
    imageUrl: string;
    variantsText: string;
    inStock: boolean;
    featured: boolean;
    badgeText: string;
    shopifyVariantId: string;
  }>({
    title: '',
    category: 'Apparel',
    price: '42',
    description: '',
    imageUrl: MERCH_IMAGE_PRESETS[1].url,
    variantsText: 'S, M, L, XL',
    inStock: true,
    featured: true,
    badgeText: 'New Drop',
    shopifyVariantId: '',
  });

  // Social Post Editor State
  const [postForm, setPostForm] = useState<Omit<SocialPost, 'id'> & { id?: string }>({
    platform: 'Instagram',
    handle: '@glasshollowband',
    caption: '',
    postDate: 'Nov 28, 2026',
    externalUrl: 'https://instagram.com',
    mediaLabel: '',
    pinned: false,
  });

  // Team Admin Editor State
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<TeamAdmin['role']>('editor');

  const notify = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const notifyError = (err: unknown) => {
    setStatusMessage(null);
    setErrorMessage(err instanceof Error ? err.message : 'Operation failed.');
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <p className="text-sm text-zinc-400">Checking team session...</p>
      </div>
    );
  }

  // Sign-In Gate
  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#0B0B0D] flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-zinc-800 bg-[#121216] p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[#E11D48]">
              Band &amp; Management Workspace
            </p>
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-white">
              Team CMS Sign In
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Sign in with an authorized Google account to update band copy, manage tour dates,
              review venue booking offers, configure Shopify merch, and post dispatches.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => signInWithGoogle().catch(notifyError)}
              className="w-full py-3 px-5 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={onExitCms}
              className="w-full py-2.5 px-5 text-xs font-medium border border-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              Return to Public Site
            </button>
          </div>

          {errorMessage && (
            <p className="text-xs text-red-400" role="alert">
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Non-admin Gate
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#0B0B0D] flex items-center justify-center p-6">
        <div className="max-w-lg w-full border border-zinc-800 bg-[#121216] p-8 space-y-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#E11D48]">
            Team Authorization Required
          </p>
          <h1 className="text-2xl font-bold text-white">Account Not Authorized</h1>
          <p className="text-sm text-zinc-300 leading-relaxed">
            You are signed in as <strong className="text-white">{user.email}</strong>, which does
            not currently have CMS editor permissions. Share your Firebase UID below with the band
            owner to be added under Team Access.
          </p>

          <div className="border border-zinc-800 bg-[#18181D] p-3 flex items-center justify-between gap-3">
            <code className="font-mono text-xs text-zinc-200 truncate">{user.uid}</code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(user.uid);
                setCopiedUid(true);
                setTimeout(() => setCopiedUid(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-zinc-800 text-white hover:bg-zinc-700 shrink-0 cursor-pointer"
            >
              {copiedUid ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUid ? 'Copied' : 'Copy UID'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => signOutUser()}
              className="px-4 py-2 text-xs font-medium border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onExitCms}
              className="px-4 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
            >
              Back to Public Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: CmsTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'content', label: 'Site & Hero', icon: <FileText className="w-4 h-4" /> },
    { id: 'shows', label: 'Tour Calendar', icon: <Calendar className="w-4 h-4" />, badge: shows.length },
    {
      id: 'bookings',
      label: 'Booking Inbox',
      icon: <Inbox className="w-4 h-4" />,
      badge: bookings.filter((b) => b.status === 'pending').length,
    },
    { id: 'merch', label: 'Merch & Shopify', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'social', label: 'Social Dispatches', icon: <Share2 className="w-4 h-4" /> },
    { id: 'assistant', label: 'AI Knowledge Doc', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'team', label: 'Team Access', icon: <Shield className="w-4 h-4" /> },
  ];

  const filteredBookings = bookings.filter((b) =>
    bookingFilter === 'all' ? true : b.status === bookingFilter
  );

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveSiteContent(draftContent);
      notify('Site content published to Firestore.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSaveKnowledgeDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveKnowledgeDoc(draftKnowledge);
      notify('AI reference document saved to Firestore.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSaveShow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertShow(showForm);
      setShowForm({
        title: '',
        date: '2026-12-22',
        doorsTime: '20:00 PST',
        venue: '',
        city: '',
        ticketUrl: '',
        ticketPrice: '$28',
        status: 'confirmed',
        notes: '',
      });
      notify('Tour date saved.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSaveShopify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveShopifyConfig(draftShopify);
      notify('Shopify Storefront configuration saved.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleTestShopify = async () => {
    setShopifyTestResult(null);
    try {
      const res = await testShopifyConnection(draftShopify);
      setShopifyTestResult(`Connected to "${res.shopName}" (${res.productCount} products readable).`);
    } catch (err) {
      setShopifyTestResult(
        `Connection error: ${err instanceof Error ? err.message : 'Unable to connect'}`
      );
    }
  };

  const handleSaveMerch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const variants = merchForm.variantsText
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      await upsertMerchItem({
        id: merchForm.id,
        title: merchForm.title,
        category: merchForm.category,
        price: Number(merchForm.price) || 0,
        currency: 'USD',
        description: merchForm.description,
        imageUrl: merchForm.imageUrl,
        variants: variants.length ? variants : ['Standard'],
        inStock: merchForm.inStock,
        featured: merchForm.featured,
        badgeText: merchForm.badgeText,
        shopifyVariantId: merchForm.shopifyVariantId,
      });
      setMerchForm({
        title: '',
        category: 'Apparel',
        price: '42',
        description: '',
        imageUrl: MERCH_IMAGE_PRESETS[1].url,
        variantsText: 'S, M, L, XL',
        inStock: true,
        featured: true,
        badgeText: 'New Drop',
        shopifyVariantId: '',
      });
      notify('Merchandise item saved.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertSocialPost(postForm);
      setPostForm({
        platform: 'Instagram',
        handle: '@glasshollowband',
        caption: '',
        postDate: 'Nov 28, 2026',
        externalUrl: 'https://instagram.com',
        mediaLabel: '',
        pinned: false,
      });
      notify('Social dispatch published.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addTeamAdmin(newAdminUid, newAdminEmail, newAdminName, newAdminRole);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      notify('Team member added.');
    } catch (err) {
      notifyError(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4F5]">
      {/* CMS Top Header */}
      <div className="border-b border-zinc-800 bg-[#111115]">
        <div className="max-w-[1360px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onExitCms}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Live Site</span>
            </button>
            <span className="text-zinc-700" aria-hidden="true">
              /
            </span>
            <span className="text-sm font-semibold text-white truncate">
              Team CMS · {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-zinc-400 truncate max-w-[200px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          <nav aria-label="CMS sections" className="border border-zinc-800 bg-[#121216] divide-y divide-zinc-800/80">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-4 py-3 text-left text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#1D1217] text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-[#16161B]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <span className={activeTab === item.id ? 'text-[#E11D48]' : 'text-zinc-500'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">{item.badge}</span>
                )}
              </button>
            ))}
          </nav>

          {!isSeededInFirestore && (
            <div className="border border-zinc-800 bg-[#121216] p-4 space-y-3">
              <p className="text-xs font-semibold text-white">Initialize Database</p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Your site is currently displaying starter defaults. Push starter data to Firestore
                so your team can customize and sync live.
              </p>
              <button
                type="button"
                onClick={() =>
                  seedDefaultsToFirestore()
                    .then(() => notify('Starter band data synced to Firestore.'))
                    .catch(notifyError)
                }
                className="w-full py-2 px-3 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
              >
                Sync Starter Content to DB
              </button>
            </div>
          )}
        </aside>

        {/* Main Editor Viewport */}
        <main className="lg:col-span-9 space-y-6">
          {statusMessage && (
            <div className="border border-emerald-800/70 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-300">
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div className="border border-red-800/70 bg-red-950/30 px-4 py-3 text-xs text-red-300">
              {errorMessage}
            </div>
          )}

          {/* TAB 1: SITE & HERO CONTENT */}
          {activeTab === 'content' && (
            <form onSubmit={handleSaveContent} className="border border-zinc-800 bg-[#121216] p-6 space-y-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                <div>
                  <h2 className="text-lg font-semibold text-white">Editorial Site &amp; Hero Content</h2>
                  <p className="text-xs text-zinc-400">
                    Updates publish immediately to the live public band website.
                  </p>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Save &amp; Publish
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Band Wordmark</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={draftContent.bandName}
                    onChange={(e) => setDraftContent({ ...draftContent, bandName: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Tagline</span>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={draftContent.tagline}
                    onChange={(e) => setDraftContent({ ...draftContent, tagline: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Hero Headline</span>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={draftContent.heroHeadline}
                  onChange={(e) => setDraftContent({ ...draftContent, heroHeadline: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Hero Subheadline</span>
                <textarea
                  rows={2}
                  required
                  maxLength={360}
                  value={draftContent.heroSubheadline}
                  onChange={(e) =>
                    setDraftContent({ ...draftContent, heroSubheadline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Latest Release Title</span>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={draftContent.latestReleaseTitle}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, latestReleaseTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Release Format Note</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={draftContent.latestReleaseFormat}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, latestReleaseFormat: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Streaming URL</span>
                  <input
                    type="url"
                    required
                    maxLength={300}
                    value={draftContent.latestReleaseUrl}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, latestReleaseUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Band Bio Heading</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={draftContent.bioHeading}
                  onChange={(e) => setDraftContent({ ...draftContent, bioHeading: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Band Bio Story</span>
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  value={draftContent.bioBody}
                  onChange={(e) => setDraftContent({ ...draftContent, bioBody: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="md:col-span-2 block space-y-1">
                  <span className="text-xs text-zinc-400">Press Quote</span>
                  <input
                    type="text"
                    required
                    maxLength={300}
                    value={draftContent.pressQuote}
                    onChange={(e) => setDraftContent({ ...draftContent, pressQuote: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Press Attribution</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={draftContent.pressSource}
                    onChange={(e) => setDraftContent({ ...draftContent, pressSource: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>
              </div>

              <label className="block space-y-1 max-w-sm">
                <span className="text-xs text-zinc-400">Booking Desk Email</span>
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={draftContent.bookingEmail}
                  onChange={(e) => setDraftContent({ ...draftContent, bookingEmail: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                />
              </label>
            </form>
          )}

          {/* TAB 2: TOUR & CALENDAR */}
          {activeTab === 'shows' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveShow} className="border border-zinc-800 bg-[#121216] p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">
                  {showForm.id ? 'Edit Tour Date' : 'Add Tour Date or Studio Hold'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Show Title *</span>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      placeholder="Headline Set"
                      value={showForm.title}
                      onChange={(e) => setShowForm({ ...showForm, title: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Date *</span>
                    <input
                      type="date"
                      required
                      value={showForm.date}
                      onChange={(e) => setShowForm({ ...showForm, date: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Doors Time *</span>
                    <input
                      type="text"
                      required
                      maxLength={20}
                      value={showForm.doorsTime}
                      onChange={(e) => setShowForm({ ...showForm, doorsTime: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Venue *</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={showForm.venue}
                      onChange={(e) => setShowForm({ ...showForm, venue: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">City *</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={showForm.city}
                      onChange={(e) => setShowForm({ ...showForm, city: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Ticket Price</span>
                    <input
                      type="text"
                      maxLength={40}
                      value={showForm.ticketPrice || ''}
                      onChange={(e) => setShowForm({ ...showForm, ticketPrice: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Status</span>
                    <select
                      value={showForm.status}
                      onChange={(e) =>
                        setShowForm({ ...showForm, status: e.target.value as ShowStatus })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="low_tickets">Low Tickets</option>
                      <option value="sold_out">Sold Out</option>
                      <option value="blocked">Studio Hold</option>
                      <option value="canceled">Canceled</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Ticket Link URL</span>
                    <input
                      type="url"
                      maxLength={300}
                      value={showForm.ticketUrl || ''}
                      onChange={(e) => setShowForm({ ...showForm, ticketUrl: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Show Notes</span>
                    <input
                      type="text"
                      maxLength={400}
                      value={showForm.notes || ''}
                      onChange={(e) => setShowForm({ ...showForm, notes: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{showForm.id ? 'Update Show' : 'Publish Tour Date'}</span>
                  </button>
                  {showForm.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setShowForm({
                          title: '',
                          date: '2026-12-22',
                          doorsTime: '20:00 PST',
                          venue: '',
                          city: '',
                          ticketUrl: '',
                          ticketPrice: '$28',
                          status: 'confirmed',
                          notes: '',
                        })
                      }
                      className="px-4 py-2 text-xs text-zinc-400 hover:text-white border border-zinc-700 cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>

              <div className="border border-zinc-800 bg-[#121216] divide-y divide-zinc-800">
                {shows.map((show) => (
                  <div
                    key={show.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5">
                      <p className="font-mono text-xs text-[#E11D48] tabular-nums">
                        {show.date} · {show.status}
                      </p>
                      <p className="text-sm font-semibold text-white">
                        {show.venue} ({show.city})
                      </p>
                      <p className="text-xs text-zinc-400">{show.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowForm(show)}
                        className="px-3 py-1.5 text-xs border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          deleteShow(show.id)
                            .then(() => notify('Tour date removed.'))
                            .catch(notifyError)
                        }
                        aria-label={`Delete ${show.venue}`}
                        className="p-1.5 text-zinc-400 hover:text-red-400 border border-zinc-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: BOOKING REQUESTS INBOX */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-white">Promoter &amp; Venue Booking Offers</h2>
                <div className="inline-flex border border-zinc-800 bg-[#121216] p-1">
                  {(['all', 'pending', 'approved', 'declined'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setBookingFilter(status)}
                      className={`px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                        bookingFilter === status
                          ? 'bg-[#E11D48] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="border border-zinc-800 bg-[#121216] p-10 text-center text-sm text-zinc-400">
                  No booking inquiries in this filter yet. Submissions from the public tour calendar
                  appear here in real time.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((booking: ShowBooking) => (
                    <div
                      key={booking.id}
                      className="border border-zinc-800 bg-[#121216] p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="font-mono text-xs text-[#E11D48] tabular-nums">
                            {booking.requestedDate} · {booking.eventType} · Status: {booking.status}
                          </p>
                          <h3 className="text-base font-bold text-white">
                            {booking.venueName} — {booking.city}
                          </h3>
                          <p className="text-xs text-zinc-400 tabular-nums">
                            Capacity: {booking.capacity} · Offer: {booking.offerAmount} · Contact:{' '}
                            {booking.contactName} ({booking.contactEmail})
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {booking.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  approveBookingAndPublishShow(booking, '20:00 Local', 'TBA')
                                    .then(() =>
                                      notify('Booking approved and published to tour calendar.')
                                    )
                                    .catch(notifyError)
                                }
                                className="px-3.5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
                              >
                                Approve &amp; Publish to Calendar
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBookingStatus(booking.id, 'declined', 'Routing conflict')
                                    .then(() => notify('Booking marked declined.'))
                                    .catch(notifyError)
                                }
                                className="px-3.5 py-2 text-xs border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer"
                              >
                                Decline
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      {booking.notes && (
                        <p className="text-xs text-zinc-300 border-t border-zinc-800 pt-3">
                          {booking.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MERCH & SHOPIFY */}
          {activeTab === 'merch' && (
            <div className="space-y-8">
              {/* Shopify Integration Config */}
              <form onSubmit={handleSaveShopify} className="border border-zinc-800 bg-[#121216] p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Shopify Storefront API Connection
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Connect your live Shopify store to pull real products and send buyers to
                      Shopify Checkout.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draftShopify.enabled}
                      onChange={(e) =>
                        setDraftShopify({ ...draftShopify, enabled: e.target.checked })
                      }
                      className="accent-[#E11D48]"
                    />
                    <span>Enable Live Shopify Sync</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Shopify Domain</span>
                    <input
                      type="text"
                      placeholder="your-band.myshopify.com"
                      maxLength={160}
                      value={draftShopify.storeDomain}
                      onChange={(e) =>
                        setDraftShopify({ ...draftShopify, storeDomain: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Storefront Access Token</span>
                    <input
                      type="password"
                      placeholder="Public Storefront API token"
                      maxLength={200}
                      value={draftShopify.storefrontAccessToken}
                      onChange={(e) =>
                        setDraftShopify({
                          ...draftShopify,
                          storefrontAccessToken: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Currency</span>
                    <input
                      type="text"
                      maxLength={6}
                      value={draftShopify.currencyCode}
                      onChange={(e) =>
                        setDraftShopify({ ...draftShopify, currencyCode: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm font-mono bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                </div>

                {shopifyTestResult && (
                  <p className="text-xs text-zinc-300 border border-zinc-800 bg-[#18181D] p-3">
                    {shopifyTestResult}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
                  >
                    Save Shopify Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleTestShopify}
                    className="px-4 py-2 text-xs font-medium border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
                  >
                    Test Connection
                  </button>
                </div>
              </form>

              {/* Built-in / Fallback Catalog Manager */}
              <form onSubmit={handleSaveMerch} className="border border-zinc-800 bg-[#121216] p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">
                  {merchForm.id ? 'Edit Merch Product' : 'Add Merch Product'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Product Title *</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={merchForm.title}
                      onChange={(e) => setMerchForm({ ...merchForm, title: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Category</span>
                    <select
                      value={merchForm.category}
                      onChange={(e) =>
                        setMerchForm({ ...merchForm, category: e.target.value as MerchCategory })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    >
                      <option value="Vinyl & Audio">Vinyl &amp; Audio</option>
                      <option value="Apparel">Apparel</option>
                      <option value="Prints & Objects">Prints &amp; Objects</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Price (USD) *</span>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      step="0.01"
                      required
                      value={merchForm.price}
                      onChange={(e) => setMerchForm({ ...merchForm, price: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Variants (comma-separated)</span>
                    <input
                      type="text"
                      required
                      value={merchForm.variantsText}
                      onChange={(e) => setMerchForm({ ...merchForm, variantsText: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Image Asset</span>
                    <select
                      value={merchForm.imageUrl}
                      onChange={(e) => setMerchForm({ ...merchForm, imageUrl: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    >
                      {MERCH_IMAGE_PRESETS.map((p) => (
                        <option key={p.url} value={p.url}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Badge Label</span>
                    <input
                      type="text"
                      maxLength={40}
                      value={merchForm.badgeText}
                      onChange={(e) => setMerchForm({ ...merchForm, badgeText: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Description *</span>
                  <textarea
                    rows={2}
                    required
                    maxLength={600}
                    value={merchForm.description}
                    onChange={(e) => setMerchForm({ ...merchForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={merchForm.inStock}
                      onChange={(e) => setMerchForm({ ...merchForm, inStock: e.target.checked })}
                      className="accent-[#E11D48]"
                    />
                    <span>In Stock</span>
                  </label>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
                  >
                    {merchForm.id ? 'Update Product' : 'Save Merch Product'}
                  </button>
                </div>
              </form>

              <div className="border border-zinc-800 bg-[#121216] divide-y divide-zinc-800">
                {merch.map((item: MerchItem) => (
                  <div
                    key={item.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-zinc-400 tabular-nums">
                        {item.category} · ${item.price.toFixed(2)} ·{' '}
                        {item.inStock ? 'In Stock' : 'Sold Out'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setMerchForm({
                            id: item.id,
                            title: item.title,
                            category: item.category,
                            price: String(item.price),
                            description: item.description,
                            imageUrl: item.imageUrl,
                            variantsText: item.variants.join(', '),
                            inStock: item.inStock,
                            featured: item.featured,
                            badgeText: item.badgeText || '',
                            shopifyVariantId: item.shopifyVariantId || '',
                          })
                        }
                        className="px-3 py-1.5 text-xs border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          deleteMerchItem(item.id)
                            .then(() => notify('Merch item removed.'))
                            .catch(notifyError)
                        }
                        className="p-1.5 text-zinc-400 hover:text-red-400 border border-zinc-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Orders Summary */}
              {orders.length > 0 && (
                <div className="border border-zinc-800 bg-[#121216] p-5 space-y-4">
                  <h3 className="text-base font-semibold text-white">Direct Merch Orders</h3>
                  <div className="divide-y divide-zinc-800">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {order.customerName} ({order.customerEmail})
                          </p>
                          <p className="text-zinc-400">
                            {order.items.map((i) => `${i.quantity}× ${i.title}`).join(', ')} ·{' '}
                            <span className="font-mono text-zinc-200 tabular-nums">
                              ${order.subtotal.toFixed(2)}
                            </span>
                          </p>
                        </div>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(
                              order.id,
                              e.target.value as 'confirmed' | 'shipped' | 'refunded'
                            )
                              .then(() => notify('Order status updated.'))
                              .catch(notifyError)
                          }
                          className="px-2.5 py-1.5 bg-[#18181D] border border-zinc-800 text-white"
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SOCIAL DISPATCHES */}
          {activeTab === 'social' && (
            <div className="space-y-6">
              <form onSubmit={handleSavePost} className="border border-zinc-800 bg-[#121216] p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">Publish Social Dispatch</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Platform</span>
                    <select
                      value={postForm.platform}
                      onChange={(e) =>
                        setPostForm({ ...postForm, platform: e.target.value as SocialPlatform })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    >
                      {(['Instagram', 'YouTube', 'Spotify', 'TikTok', 'Bandcamp', 'X'] as const).map(
                        (p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        )
                      )}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Handle *</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={postForm.handle}
                      onChange={(e) => setPostForm({ ...postForm, handle: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Display Date *</span>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={postForm.postDate}
                      onChange={(e) => setPostForm({ ...postForm, postDate: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Post URL *</span>
                    <input
                      type="url"
                      required
                      maxLength={300}
                      value={postForm.externalUrl}
                      onChange={(e) => setPostForm({ ...postForm, externalUrl: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Media Label</span>
                    <input
                      type="text"
                      maxLength={80}
                      placeholder="e.g. Live Video Premiere"
                      value={postForm.mediaLabel || ''}
                      onChange={(e) => setPostForm({ ...postForm, mediaLabel: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs text-zinc-400">Caption *</span>
                  <textarea
                    rows={2}
                    required
                    maxLength={500}
                    value={postForm.caption}
                    onChange={(e) => setPostForm({ ...postForm, caption: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                  />
                </label>

                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
                >
                  Publish Dispatch
                </button>
              </form>

              <div className="border border-zinc-800 bg-[#121216] divide-y divide-zinc-800">
                {socialPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-zinc-400">
                        <strong className="text-white">{post.platform}</strong> · {post.postDate}
                      </p>
                      <p className="text-sm text-zinc-200">{post.caption}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        deleteSocialPost(post.id)
                          .then(() => notify('Dispatch deleted.'))
                          .catch(notifyError)
                      }
                      className="p-1.5 text-zinc-400 hover:text-red-400 border border-zinc-800 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: TEAM ACCESS */}
          {activeTab === 'team' && (
            <div className="space-y-6">
              <form onSubmit={handleAddAdmin} className="border border-zinc-800 bg-[#121216] p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">Authorize Band Team Member</h2>
                <p className="text-xs text-zinc-400">
                  Your own UID: <code className="font-mono text-zinc-200">{user.uid}</code>
                </p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Firebase Auth UID *</span>
                    <input
                      type="text"
                      required
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Email *</span>
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Name *</span>
                    <input
                      type="text"
                      required
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-zinc-400">Role</span>
                    <select
                      value={newAdminRole}
                      onChange={(e) => setNewAdminRole(e.target.value as TeamAdmin['role'])}
                      className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                    >
                      <option value="editor">Editor</option>
                      <option value="manager">Tour Manager</option>
                      <option value="owner">Owner</option>
                    </select>
                  </label>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
                >
                  Grant CMS Access
                </button>
              </form>

              <div className="border border-zinc-800 bg-[#121216] divide-y divide-zinc-800">
                <div className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-white">jn@javontech.com (Primary Owner)</p>
                    <p className="text-zinc-400">Bootstrapped account · Full CMS permissions</p>
                  </div>
                </div>
                {admins.map((admin) => (
                  <div
                    key={admin.uid}
                    className="p-4 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {admin.name} ({admin.email})
                      </p>
                      <p className="font-mono text-zinc-400">
                        {admin.role} · {admin.uid}
                      </p>
                    </div>
                    {admin.uid !== user.uid && (
                      <button
                        type="button"
                        onClick={() =>
                          removeTeamAdmin(admin.uid)
                            .then(() => notify('Team access revoked.'))
                            .catch(notifyError)
                        }
                        className="p-1.5 text-zinc-400 hover:text-red-400 border border-zinc-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: AI KNOWLEDGE DOC */}
          {activeTab === 'assistant' && (
            <form
              onSubmit={handleSaveKnowledgeDoc}
              className="border border-zinc-800 bg-[#121216] p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Enquiry Assistant Reference Document
                  </h2>
                  <p className="text-xs text-zinc-400">
                    The AI chatbot reads this document to answer booking, rider, and merch
                    enquiries from visitors.
                  </p>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Save Reference Doc
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Document Title *</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={draftKnowledge.title}
                  onChange={(e) =>
                    setDraftKnowledge({ ...draftKnowledge, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#18181D] border border-zinc-800 text-white"
                />
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-zinc-400">
                    Document Text (max 20,000 characters)
                  </span>
                  <label className="text-xs text-zinc-300 hover:text-white underline cursor-pointer">
                    <input
                      type="file"
                      accept=".txt,.md,.csv"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const text = await file.text();
                        setDraftKnowledge({
                          title: file.name.slice(0, 120),
                          content: text.slice(0, 20000),
                        });
                      }}
                    />
                    Import from .txt / .md file
                  </label>
                </div>
                <textarea
                  rows={14}
                  required
                  maxLength={20000}
                  value={draftKnowledge.content}
                  onChange={(e) =>
                    setDraftKnowledge({ ...draftKnowledge, content: e.target.value })
                  }
                  className="w-full p-3 text-xs font-mono leading-relaxed bg-[#18181D] border border-zinc-800 text-zinc-200 focus:outline-none focus:border-[#E11D48]"
                />
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
