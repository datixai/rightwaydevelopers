# X Property (real estate website template)

Demo website for pitching real estate and construction agencies, by Datix AI.
Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, GSAP + Lenis motion, and Firebase
(Firestore + Auth) for the admin panel.

All content is demo data: placeholder contact details, demo listings, a placeholder team without
photos, and free stock photos (Unsplash / Pixabay). It contains no real client's name, logo or details.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Pages

| Address | Page |
| --- | --- |
| `/` | Home: hero with Buy / Rent / Build search, services, featured listings, lifecycle, build steps |
| `/properties` | Listings with filters (purpose, type, city/area, beds, baths, price, completion, furnishing, amenities, keyword, sort), kept in the URL, e.g. `/properties?purpose=rent` |
| `/property/<slug>` | Listing page: gallery, facts, amenities, Call / WhatsApp, enquiry form, similar listings |
| `/build-with-us` | Construction process and quote request form |
| `/about-us` | Mission, team, office and map |
| `/contact-us` | Contact details and enquiry form (`?interest=sell` preselects the topic) |
| `/admin` | Admin panel (hidden from search engines) |

## Personalising for a client

1. `src/config/site.ts`: name, city, phone, WhatsApp, email, address, hours, map link, social links, site URL.
2. Logo: replace `public/brand/xp-mark.svg` and `xp-mark-light.svg`, and the two text lines in `src/components/Logo.tsx`.
   Then regenerate `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `public/icon-*.png` and `public/og-image.jpg`.
3. Colours: the `@theme` block at the top of `src/app/globals.css`.
4. Listings, areas and team: `src/lib/defaults.ts` (or in the admin panel once Firebase is connected).
5. Hero: `src/components/home/Hero.tsx` (photo now; a drone video can use `BgVideo`).
6. Admin emails: `src/config/admins.ts` and `firestore.rules`.

## Connecting the admin panel

1. Create a Firebase project, add a Web app, enable Firestore and Email/Password sign-in, and turn off public sign-up.
2. Copy `.env.local.example` to `.env.local` and fill in the keys (and the same in Vercel).
3. Publish `firestore.rules`.
4. Create the admin user(s) in Authentication, then sign in at `/admin`. The first sign-in copies the built-in
   listings, team and contact details into Firestore so they can be edited.

Without Firebase keys the enquiry forms hand the visitor's message to WhatsApp instead (once a WhatsApp number is set).
