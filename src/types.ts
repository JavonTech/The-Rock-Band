export type SocialPlatform = 'Instagram' | 'YouTube' | 'Spotify' | 'TikTok' | 'Bandcamp' | 'X';

export interface SocialLinkItem {
  platform: SocialPlatform;
  handle: string;
  url: string;
  followers: string;
}

export interface SiteContent {
  bandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  latestReleaseTitle: string;
  latestReleaseFormat: string;
  latestReleaseUrl: string;
  bioHeading: string;
  bioBody: string;
  pressQuote: string;
  pressSource: string;
  bookingEmail: string;
  heroImageUrl: string;
  studioImageUrl: string;
  socialLinks: SocialLinkItem[];
}

export interface ShopifyConfig {
  enabled: boolean;
  storeDomain: string;
  storefrontAccessToken: string;
  currencyCode: string;
  collectionHandle?: string;
}

export type ShowStatus = 'confirmed' | 'low_tickets' | 'sold_out' | 'blocked' | 'canceled';

export interface TourShow {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  doorsTime: string;
  venue: string;
  city: string;
  ticketUrl?: string;
  ticketPrice?: string;
  status: ShowStatus;
  notes?: string;
}

export type BookingEventType =
  | 'Club / Theater'
  | 'Festival Slot'
  | 'Private Event'
  | 'Session / Broadcast';

export type BookingStatus = 'pending' | 'approved' | 'declined';

export interface ShowBooking {
  id: string;
  requestedDate: string;
  eventType: BookingEventType;
  venueName: string;
  city: string;
  capacity: number;
  offerAmount: string;
  contactName: string;
  contactEmail: string;
  notes?: string;
  status: BookingStatus;
  teamNotes?: string;
  submittedByUid?: string;
  createdAt?: unknown;
}

export type MerchCategory = 'Vinyl & Audio' | 'Apparel' | 'Prints & Objects';

export interface MerchItem {
  id: string;
  title: string;
  category: MerchCategory;
  price: number;
  currency: string;
  description: string;
  imageUrl: string;
  variants: string[];
  inStock: boolean;
  featured: boolean;
  badgeText?: string;
  shopifyVariantId?: string;
  shopifyVariantMap?: Record<string, string>;
}

export interface CartItem {
  merchId: string;
  title: string;
  price: number;
  currency: string;
  variant: string;
  quantity: number;
  imageUrl: string;
  shopifyVariantId?: string;
}

export interface MerchOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: {
    merchId: string;
    title: string;
    variant: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  status: 'confirmed' | 'shipped' | 'refunded';
  submittedByUid?: string;
  createdAt?: unknown;
}

export interface SocialPost {
  id: string;
  platform: SocialPlatform;
  handle: string;
  caption: string;
  postDate: string;
  externalUrl: string;
  mediaLabel?: string;
  pinned: boolean;
}

export interface TeamAdmin {
  uid: string;
  email: string;
  name: string;
  role: 'owner' | 'manager' | 'editor';
}

export interface KnowledgeDoc {
  title: string;
  content: string;
}
