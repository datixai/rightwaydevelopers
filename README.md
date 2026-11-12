# Right Way Developers and Real Estate

New website for rightwaydevelopersandrealestate.com, replacing the WordPress/Elementor site.
Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, GSAP + Lenis motion,
and Firebase (Firestore + Auth) for the admin panel. Same architecture as the KCG site.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Pages (same addresses as the old site, so links and Google rankings carry over)

| Address | Page |
| --- | --- |
| `/` | Home: video hero with Buy / Rent / Build search, services, featured listings |
| `/properties` | All listings with filters (purpose, type, city/area, beds, baths, price, completion, furnishing, amenities, keyword, sort). Filters live in the URL, e.g. `/properties?purpose=rent` |
| `/property/<slug>` | Listing page: gallery, facts, amenities, Call / WhatsApp, enquiry form, similar listings |
| `/build-with-us` | Construction process and quote request form |
| `/about-us` | Mission, team, office and map |
| `/contact-us` | Contact details and enquiry form (`?interest=sell` preselects the topic) |
| `/rw-admin` | Admin panel (not linked anywhere, hidden from search engines) |

Old WordPress addresses such as `/listing-purpose/for-sale/` and `/property-location/...` redirect to the matching filtered listings (see `next.config.ts`).

## Content

Everything the old site showed (listings, team, contact details, photos, the Gulberg Greens drone video) is built in
(`src/lib/defaults.ts`, `public/`), so the site works before Firebase is connected.

### Connecting the admin panel

1. Create a Firebase project, add a Web app, enable Firestore and Email/Password sign-in, and turn off public sign-up.
2. Copy `.env.local.example` to `.env.local` and fill in the keys (and the same in Vercel).
3. Publish `firestore.rules` (Firestore > Rules). Admin emails are listed there and in `src/config/admins.ts`.
4. Create the admin user(s) in Authentication, then sign in at `/rw-admin`. The first sign-in copies the built-in
   listings, team and contact details into Firestore so they can be edited.

The admin panel manages property listings (with photos), team members, contact settings and enquiry messages.
Photos uploaded there are compressed in the browser and stored in Firestore (no paid Storage plan needed).

Without Firebase keys the enquiry forms hand the visitor's message to WhatsApp instead, so no lead is lost.

## Brand

- `public/brand/rw-mark*.svg`: the RW house emblem taken from the client's own logo file (`rw-logo-full.svg`),
  with `-light` versions for dark backgrounds. `src/components/Logo.tsx` pairs it with a clean wordmark for the nav bar.
- Favicons and app icons: `src/app/icon.svg`, `src/app/favicon.ico`, `src/app/apple-icon.png`, `public/icon-*.png`.
- Colours (from the logo): pine green `#153c1d` / `#0f2b15`, gold `#e7c24e` / `#bf8b1d`, ivory `#faf7ef`. Fonts: Fraunces + Manrope.
