# StepMark

Adventure travel website built with Next.js (App Router), TypeScript, Tailwind CSS v4, Firebase, and Cloudinary.

## What’s included

- Public site: home, trips listing/filtering, trip type/subtype pages, trip detail pages, stays, rentals, reviews, about, contact, enquiry, FAQ, legal pages
- Admin console: Google sign-in, trips/plans/batches, stays & rooms, cars & cabs, review moderation, reusable image gallery
- Account placeholders: login, wishlist, my bookings, profile
- APIs: enquiry submission, trip recommendations, search, media upload, settings/booking/token placeholders
- SEO: metadata helpers, JSON-LD, sitemap, robots, web manifest
- Design system: monochrome (black/white) tokens with 4–7px corner radii

## Setup

Use Node.js 22 or newer (`.nvmrc` pins Node 22):

```bash
nvm use
```

1. Install dependencies:

```bash
npm install
```

2. Copy env file and fill values:

```bash
cp .env.example .env.local
```

3. Run dev server:

```bash
npm run dev
```

## Admin access

1. In Firebase Console, enable **Authentication → Sign-in method → Google** for your project.
2. Set the allowed admin Google email in `.env.local`:

```env
NEXT_PUBLIC_ADMIN_EMAIL="you@gmail.com"
```

3. Restart the dev server (env changes need a restart).
4. Open `/admin` (also linked in the footer) and choose **Continue with Google**.
5. Use `/admin/dashboard` to add trips, stays, cars/cabs, manage enquiries, moderate reviews, manage the shared gallery and edit site settings. The dashboard shows a publishing-health check; search and public pages need public Firestore reads.
6. For production, grant the same email an admin claim and deploy the included rules:

```bash
# FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY must be set in .env.local
npm run make-admin -- you@gmail.com
firebase deploy --only firestore:rules
```

**Publishing:** save content with **Published** enabled; it appears on the public Trips / Stays / Rentals pages. Drafts stay hidden. Images are uploaded to Cloudinary and indexed in Firestore so they can be reused from the gallery. The home hero and trip strip use published featured/trending trips; the Settings page controls which homepage sections appear and how many trips the hero shows.

> The client-side email check protects the UI. `firestore.rules` only exposes published content to visitors and allows writes for the configured admin email or an `admin` custom claim. If you change `NEXT_PUBLIC_ADMIN_EMAIL`, update the email in `firestore.rules` too. If Firebase Console still shows denied reads, paste `firestore.rules` there and publish — that is required for added trips and search results to appear on the public site.

## Scripts

- `npm run dev` – start dev server
- `npm run build` – production build
- `npm run start` – run production server
- `npm run lint` – ESLint
- `npm run typecheck` – TypeScript check
- `npm run format` – Prettier write

## Notes

- Firebase config is required for live trips/stays/rentals/reviews/enquiries data and for admin content writes.
- Cloudinary upload preset is required for gallery uploads.
- Booking and FCM token endpoints are safe placeholders until secure server-side booking/notification persistence is configured.
# StepMarkV1
