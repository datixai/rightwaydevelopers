# X Property, real estate website template (Datix AI)

Context file for Claude on any PC. Read this first, then README.md. Update "Status", "Next steps" and the "Progress log" at the end of every work session.

## What the project is
A demo website for pitching real estate and construction agencies: listings with filters, property pages, Build With Us quote form, About, Contact, and a Firebase admin panel. It started as a redesign for one agency, which declined, so it was de-branded into the "X Property" template (same approach as the X Cafe template in D:\BarAndBite).

## Status (2026-11-27)
- Done: full site, admin panel, SEO, de-branded to X Property (new house-and-X logo, favicon, app icons, share image, demo listings, placeholder contacts and team, stock photos only).
- Not done: Firebase project (forms fall back to WhatsApp, which needs a number in site.ts), deployment of the template.

## Key decisions
1. Never put the original agency's name, logo, photos, videos, team, listings or contact details back in. Their files were removed with git rm (still in the git history of the old repo).
2. Photos are free stock only (Unsplash / Pixabay licence). Skip Unsplash+ (premium) images and photos of identifiable people.
3. Contact details are placeholders (phone 0300 0000000, empty WhatsApp, email and map). Empty values hide their buttons and cards.
4. The city comes from `site.city` in src/config/site.ts (default Islamabad) and drives the hero, SEO and map.

## Folder structure
```
src/config/site.ts      name, city, contacts, nav (personalise here)
src/lib/defaults.ts     demo listings, areas, amenities, team
src/components/         Logo, Header, Footer, Hero, PropertyBrowser (filters), Gallery, EnquiryForm, ...
src/app/(site)/         public pages
src/app/admin/          admin panel (/admin)
public/brand/           xp-mark.svg, xp-mark-light.svg
public/images/          stock photos
```

## How to set up and run
- `npm install`, then `npm run dev` (or `npm run build` and `npx next start -p 3010`).
- Personalising for a client: see README.md.

## Known problems / risks
- The current git remote and its Vercel project still carry the old agency's name and git history. Use a fresh repo and Vercel project for the template.
- Untracked marketing/reel/work and marketing/reel/node_modules on this PC hold recordings of the old branded site (not in git). Delete them when no longer needed.

## Next steps
1. Create a fresh GitHub repo and Vercel project for the template, and push there.
2. Optional: a short demo reel of the X Property template.

## Rules for this project
- No em or en dashes anywhere.
- Keep this project's files only in this folder.
- Git: commit as the local identity, no Claude attribution, ask before every push.

## Progress log
- 2026-11-12: Built the site for a real estate agency (Next.js, KCG architecture), pushed to GitHub, made a pitch reel.
- 2026-11-27: The agency declined. De-branded into the X Property template: new logo, icons and share image, demo listings, placeholder contacts and team, photo hero instead of their drone video, admin moved to /admin, their media, reel and admin email removed.
