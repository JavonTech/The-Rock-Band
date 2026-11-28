# Glass Hollow — Band Portal, Booking Calendar, Shopify Merch & Team CMS

Official web platform for **Glass Hollow** featuring an interactive tour & venue booking calendar, Shopify Storefront merchandise integration, social media dispatches, and a Google-authenticated Team CMS powered by Firebase.

## Features

- **Tour & Show Booking Calendar**: Interactive monthly calendar and tabular tour list showing confirmed dates, ticket availability, `.ics` calendar downloads, and open routing dates where promoters/buyers can submit show offers directly.
- **Shopify Merchandise Storefront**: Category-filtered merch catalog (vinyl, apparel, screenprints) with variant selection, slide-over shopping bag, and live Shopify Storefront GraphQL API integration (`cartCreate` checkout redirect) plus built-in Firestore order fallback.
- **Social Channels & Dispatches**: Official channel follow cards (Instagram, Spotify, YouTube, TikTok, Bandcamp), band studio biography, press quotes, and curated social media dispatches.
- **Team CMS**: Google Sign-In protected workspace allowing authorized band members and managers to edit site copy, manage tour dates, approve/publish venue booking requests onto the calendar, configure Shopify credentials, publish social updates, and manage team access.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend / Persistence**: Firebase Authentication (Google Sign-In) & Cloud Firestore
- **Commerce**: Shopify Storefront GraphQL API (`2024-10`) + Firestore `orders` fallback

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm run dev
   ```

   The app runs on `http://localhost:3000`.

3. **Type-check and build**

   ```bash
   npm run lint
   npm run build
   ```

## Firebase & Data Structure

Configuration is stored in `firebase-applet-config.json` and data models are documented in `firebase-blueprint.json`:

- `siteContent/main` — Public band copy, hero details, biography, press quote, and social links
- `shopifyConfig/public` — Shopify Storefront domain, public Storefront Access Token, and currency
- `shows` — Confirmed tour dates and studio holds
- `bookings` — Incoming promoter/venue show booking inquiries (admin/owner readable only)
- `merch` — Band merchandise items (used when live Shopify sync is disabled)
- `orders` — Direct merch checkout orders (admin/owner readable only)
- `socialPosts` — Social dispatches feed
- `admins` — Authorized team member UIDs for CMS access

Security rules are defined in `firestore.rules` and linted via `@firebase/eslint-plugin-security-rules` (`npx eslint firestore.rules`).

## Connecting Shopify

1. Open **Team CMS** in the site navigation and sign in with an authorized Google account.
2. Navigate to **Merch & Shopify**.
3. Enter your `.myshopify.com` domain and public **Storefront API Access Token**, enable **Live Shopify Sync**, and click **Test Connection** before saving.
