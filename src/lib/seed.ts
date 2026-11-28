import type {
  MerchItem,
  ShopifyConfig,
  SiteContent,
  SocialPost,
  TourShow,
} from '../types';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  bandName: 'GLASS HOLLOW',
  tagline: 'Four-piece post-punk & analog rock from Seattle.',
  heroHeadline: 'Bantu Trio',
  heroSubheadline:
    'Live analog walls of sound, limited 180g vinyl pressings, and direct venue booking across North America and Europe.',
  latestReleaseTitle: 'Echos in the Dark',
  latestReleaseFormat: '180g Crimson Splatter LP · Out Now',
  latestReleaseUrl: 'https://open.spotify.com',
  bioHeading: 'Recorded live to two-inch tape in Ballard, Seattle.',
  bioBody:
    'Formed in 2021 by vocalist/guitarist Julian Vance, lead guitarist Mara Reyes, bassist Cole Sato, and drummer Theo Okafor, Glass Hollow builds urgent, guitar-driven rock records without click tracks or digital grid edits. Following a sold-out Pacific Northwest club run, the band is booking winter and spring theater dates in support of their third studio album, Echos in the Dark.',
  pressQuote:
    '“Taut, thunderous, and unmistakably human—the loudest room you will stand in all year.”',
  pressSource: 'KEXP Live Sessions',
  bookingEmail: 'booking@glasshollowband.com',
  heroImageUrl: '/src/assets/images/hero_band_live_1795870615051.jpg',
  studioImageUrl: '/src/assets/images/band_studio_portrait_1795870616077.jpg',
  socialLinks: [
    {
      platform: 'Instagram',
      handle: '@glasshollowband',
      url: 'https://instagram.com',
      followers: '48.2K',
    },
    {
      platform: 'Spotify',
      handle: 'Glass Hollow',
      url: 'https://open.spotify.com',
      followers: '112K Monthly',
    },
    {
      platform: 'YouTube',
      handle: '@GlassHollowOfficial',
      url: 'https://youtube.com',
      followers: '29.4K',
    },
    {
      platform: 'TikTok',
      handle: '@glasshollow',
      url: 'https://tiktok.com',
      followers: '36.8K',
    },
    {
      platform: 'Bandcamp',
      handle: 'glasshollow.bandcamp.com',
      url: 'https://bandcamp.com',
      followers: '9.1K',
    },
  ],
};

export const DEFAULT_SHOPIFY_CONFIG: ShopifyConfig = {
  enabled: false,
  storeDomain: '',
  storefrontAccessToken: '',
  currencyCode: 'USD',
  collectionHandle: 'all',
};

export const DEFAULT_SHOWS: TourShow[] = [
  {
    id: 'show-2026-12-04-seattle',
    title: 'Echos in the Dark Release Night',
    date: '2026-12-04',
    doorsTime: '20:00 PST',
    venue: 'The Crocodile',
    city: 'Seattle, WA',
    ticketUrl: 'https://thecrocodile.com',
    ticketPrice: '$28',
    status: 'sold_out',
    notes: 'With support from Faint Signal. All ages early set.',
  },
  {
    id: 'show-2026-12-06-portland',
    title: 'Pacific Northwest Winter Run',
    date: '2026-12-06',
    doorsTime: '20:30 PST',
    venue: 'Wonder Ballroom',
    city: 'Portland, OR',
    ticketUrl: 'https://wonderballroom.com',
    ticketPrice: '$26',
    status: 'low_tickets',
    notes: 'Doors 7:30 PM. Limited balcony seating remaining.',
  },
  {
    id: 'show-2026-12-11-sf',
    title: 'Bay Area Club Night',
    date: '2026-12-11',
    doorsTime: '21:00 PST',
    venue: 'The Chapel',
    city: 'San Francisco, CA',
    ticketUrl: 'https://thechapelsf.com',
    ticketPrice: '$30',
    status: 'confirmed',
    notes: 'Full 90-minute headline set plus acoustic encore.',
  },
  {
    id: 'show-2026-12-12-la',
    title: 'Highland Park Headline',
    date: '2026-12-12',
    doorsTime: '20:00 PST',
    venue: 'Lodge Room',
    city: 'Los Angeles, CA',
    ticketUrl: 'https://lodgeroomhlp.com',
    ticketPrice: '$32',
    status: 'low_tickets',
    notes: '18+ event. Merch booth opens at 7:00 PM.',
  },
  {
    id: 'show-2026-12-16-studio',
    title: 'KEXP Live Studio Taping',
    date: '2026-12-16',
    doorsTime: '14:00 PST',
    venue: 'Gathering Space Studio',
    city: 'Seattle, WA',
    ticketUrl: '',
    ticketPrice: 'Closed Session',
    status: 'blocked',
    notes: 'Broadcast recording & press interviews.',
  },
  {
    id: 'show-2026-12-19-denver',
    title: 'Mile High Winter Showcase',
    date: '2026-12-19',
    doorsTime: '20:00 MST',
    venue: 'Bluebird Theater',
    city: 'Denver, CO',
    ticketUrl: 'https://bluebirdtheater.net',
    ticketPrice: '$28',
    status: 'confirmed',
    notes: 'Doors at 7:00 PM.',
  },
  {
    id: 'show-2027-01-09-chicago',
    title: 'Midwest Winter Opening Night',
    date: '2027-01-09',
    doorsTime: '20:30 CST',
    venue: 'Empty Bottle',
    city: 'Chicago, IL',
    ticketUrl: 'https://emptybottle.com',
    ticketPrice: '$25',
    status: 'confirmed',
    notes: '21+ standing room.',
  },
  {
    id: 'show-2027-01-15-brooklyn',
    title: 'East Coast Residency Night 1',
    date: '2027-01-15',
    doorsTime: '20:00 EST',
    venue: 'Bowery Ballroom',
    city: 'New York, NY',
    ticketUrl: 'https://boweryballroom.com',
    ticketPrice: '$34',
    status: 'confirmed',
    notes: 'Special vinyl signing after the show.',
  },
];

export const DEFAULT_MERCH: MerchItem[] = [
  {
    id: 'merch-vinyl-echos',
    title: 'Echos in the Dark — 180g Crimson Splatter LP',
    category: 'Vinyl & Audio',
    price: 36,
    currency: 'USD',
    description:
      'First pressing on translucent crimson & obsidian splatter 180g vinyl. Housed in a matte debossed jacket with full lyric insert and digital download card.',
    imageUrl: '/src/assets/images/merch_vinyl_crimson_1795870615963.jpg',
    variants: ['180g Splatter LP', '180g Standard Black'],
    inStock: true,
    featured: true,
    badgeText: 'Limited Pressing',
    shopifyVariantId: '',
  },
  {
    id: 'merch-hoodie-tour',
    title: 'Heavyweight Charcoal Tour Hoodie',
    category: 'Apparel',
    price: 78,
    currency: 'USD',
    description:
      '480gsm garment-dyed French terry pullover in washed charcoal. Features tonal seam construction and woven crimson tour hem label.',
    imageUrl: '/src/assets/images/merch_hoodie_charcoal_1795870615882.jpg',
    variants: ['S', 'M', 'L', 'XL'],
    inStock: true,
    featured: true,
    badgeText: '480gsm Fleece',
    shopifyVariantId: '',
  },
  {
    id: 'merch-tee-split',
    title: 'Geometric Split Vintage Tour Tee',
    category: 'Apparel',
    price: 38,
    currency: 'USD',
    description:
      'Boxy-fit 260gsm combed ring-spun cotton in vintage faded black. Water-based crimson and bone chest screenprint with back tour routing.',
    imageUrl: '/src/assets/images/merch_tour_tee_1795870616221.jpg',
    variants: ['S', 'M', 'L', 'XL'],
    inStock: true,
    featured: true,
    badgeText: 'In Stock',
    shopifyVariantId: '',
  },
  {
    id: 'merch-poster-screenprint',
    title: 'Olympia Brutalist Tour Screenprint (18×24")',
    category: 'Prints & Objects',
    price: 45,
    currency: 'USD',
    description:
      'Hand-pulled 3-color archival screenprint on 100lb French matte black cover stock. Numbered edition of 100 signed by the band.',
    imageUrl: '/src/assets/images/merch_poster_screenprint_1795870617238.jpg',
    variants: ['Numbered Print', 'Framed Edition'],
    inStock: true,
    featured: false,
    badgeText: 'Edition of 100',
    shopifyVariantId: '',
  },
];

export const DEFAULT_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'social-1',
    platform: 'Instagram',
    handle: '@glasshollowband',
    caption:
      'Seattle release night sold out 10 days early. Bringing extra boxes of the crimson splatter LP to Portland and San Francisco next week.',
    postDate: 'Nov 26, 2026',
    externalUrl: 'https://instagram.com',
    mediaLabel: 'Backstage Soundcheck Reel',
    pinned: true,
  },
  {
    id: 'social-2',
    platform: 'YouTube',
    handle: '@GlassHollowOfficial',
    caption:
      'Watch the full 18-minute live studio film for "Static Over Ballard" recorded straight to tape with zero overdubs.',
    postDate: 'Nov 21, 2026',
    externalUrl: 'https://youtube.com',
    mediaLabel: 'Live Studio Session (4K)',
    pinned: true,
  },
  {
    id: 'social-3',
    platform: 'Spotify',
    handle: 'Glass Hollow',
    caption:
      '"Echos in the Dark" is streaming everywhere now. Save the album to hear the bonus B-side acoustic cut.',
    postDate: 'Nov 14, 2026',
    externalUrl: 'https://open.spotify.com',
    mediaLabel: 'Album Stream · 11 Tracks',
    pinned: false,
  },
  {
    id: 'social-4',
    platform: 'Bandcamp',
    handle: 'glasshollow.bandcamp.com',
    caption:
      'Lossless 24-bit WAV masters and isolated guitar/drum stems from the Ballard sessions are up for Bandcamp Friday supporters.',
    postDate: 'Nov 08, 2026',
    externalUrl: 'https://bandcamp.com',
    mediaLabel: '24-Bit Studio Masters',
    pinned: false,
  },
];

export const DEFAULT_KNOWLEDGE_DOC = {
  title: 'Bantu Trio / Glass Hollow — Booking, Technical Rider & Merch FAQ',
  content: `BAND & BOOKING OVERVIEW
Act: Bantu Trio / Glass Hollow
Origin: Seattle, Washington
Genre: Post-punk, analog rock, live rhythmic trio/quartet configurations
Booking Contact: booking@glasshollowband.com (24-hour management response)

BOOKING RATES & FORMATS
- Club / Theater Headline (90-min set): Starting guarantee $2,200–$3,500 USD or 75/25 door split after agreed expenses.
- Festival Slot (45–60 min set): Starting at $4,500 USD plus backline & local travel accommodation.
- Private & Corporate Events (2 × 45 min sets): Starting at $5,000 USD; full PA and lighting rider required.
- Acoustic / Radio Session (30 min): Available on tour routing days by inquiry.
- Deposit: 50% due upon contract signature; 50% prior to load-in.

TECHNICAL RIDER & STAGE PLOT SUMMARY
- Minimum stage footprint: 18 ft × 14 ft.
- Drum riser: 8 ft × 6 ft centered, 5-piece acoustic kit (22" kick, 14" snare, 12" rack tom, 16" floor tom, 2 overhead condensers).
- Guitar & Bass: 2× 40W tube guitar combos (or equivalent backline), 1× Ampeg SVT-style bass rig with DI out.
- Vocals: 3× Shure SM58 / Beta 58A on boom stands, 4× stage wedge monitors (4 separate mixes).
- Load-in & Soundcheck: 3 hours prior to doors.

MERCHANDISE & SHIPPING POLICY
- Official Merch: 180g Crimson Splatter LP ($36), 480gsm Charcoal Tour Hoodie ($78), Geometric Split Vintage Tee ($38), Olympia Brutalist Screenprint ($45).
- Shipping: Free domestic US shipping on orders over $100 USD. Orders ship within 3 business days from Seattle, WA.
- Returns & Exchanges: Unworn apparel and sealed vinyl may be exchanged within 30 days of delivery. Damaged vinyl replacements are shipped free with photo proof.`,
};
