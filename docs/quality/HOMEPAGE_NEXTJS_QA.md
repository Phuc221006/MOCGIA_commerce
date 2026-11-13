# Next.js Homepage migration QA — MG-011

Date: 2026-11-13 (Asia/Saigon). Scope: approved Mộc Gia Homepage only. SRS v1.0 remains pending approval; this report is not full storefront or production release approval.

## TASK

MG-011: migrate the approved static Homepage to the existing Next.js App Router scaffold and verify the local application, libraries, responsive views, interactions and reduced-motion behavior.

## SRS REFS

FE-01; NFR-A11Y-01..05; NFR-UX-03; NFR-PERF-01/-08; NFR-COM-01. Only FE-01 Homepage is implemented. SRS v1.0 remains pending approval.

## Implementation

- Reused the existing `frontend/` Next.js 16.4.6, React 19.3, TypeScript, Tailwind CSS v4, ESLint and App Router scaffold. Kept the existing scaffold configuration, README and `package.json`/`package-lock.json` changes intact.
- Reused existing installed `gsap` 3.15.1, `@gsap/react` 2.1.2 and `motion` 14.13.0; `npm ls --depth=0` passes. No dependencies were installed or changed during MG-011.
- Migrated the approved layout into the App Router page plus reusable Header, Collection and EditorialMotion components. Added Motion to the mobile menu icon and GSAP/ScrollTrigger editorial image motion. Content remains server-rendered and visible before client hydration.
- Added a reduced-motion CSS override so changing the browser preference during a live page clears any GSAP transform immediately. Menu/search remain keyboard-operable; no commerce/backend feature was added.

## npm diagnosis

Node 22.15.0 and npm 10.9.2 are installed. The repository root resolves its npm local prefix to `C:\` because an existing `C:\package.json` is present. This plausibly explains the earlier `mkdir C:\` EPERM; the previous install command/log was unavailable, so causality cannot be proved. Running npm with working directory `frontend/` resolves the local prefix correctly to the frontend directory. npm's configured user prefix and cache point inside the user's profile. No Administrator shell or global npm configuration changes were used.

At initial inspection, `frontend/` already had a Next.js scaffold, installed `node_modules`, and unstaged package/lockfile additions for the requested animation dependencies. Those package files were preserved. The Next.js version-matched App Router CSS and client-component references were read before migration.

## Tests — actual results

- `npm run lint`: PASS, repeated after the reduced-motion CSS correction.
- `npm run build`: PASS, repeated after that correction. Next.js compiled, TypeScript completed and `/` prerendered as static content.
- `npm ls --depth=0`: PASS for Next.js, React, Tailwind, ESLint, GSAP, @gsap/react and Motion.
- Production server `npm run start -- --hostname 127.0.0.1`: served `/` with HTTP 200. Server stopped after QA.
- `agent-browser` 0.42.0 / Chrome 157.0.8103.39 at emulated desktop 1440×1000, mobile 390×844 and 320×812. Captured screenshots: [desktop final](../coordination/screenshots/homepage-nextjs-desktop-final.png), [mobile final](../coordination/screenshots/homepage-nextjs-mobile-final.png). Earlier initial viewport captures: [desktop](../coordination/screenshots/homepage-nextjs-desktop.png), [mobile 390px](../coordination/screenshots/homepage-nextjs-mobile-390.png), [mobile 320px](../coordination/screenshots/homepage-nextjs-mobile-320.png). Images are browser captures.
- The browser snapshot shows the Vietnamese homepage, semantic sections, product sample search and responsive menu. Mobile menu toggles `aria-expanded`; Escape closes it and restores focus to the Menu button. Search for `sofa` reports one sample result; `xyz123` reports the no-results recovery message. Browser document width matched the 390px and 320px viewports; desktop width was 1440px.
- GSAP ScrollTrigger applied its image transform after scrolling the editorial section into view; the measured transform settled at scale 1 after the 480ms decoration. With reduced motion switched on during the session, `matchMedia('(prefers-reduced-motion: reduce)')` returned true and the image wrapper computed transform became `none`. Mobile search input remained 16px.
- Embedded axe-core 4.12.1 ran on desktop and mobile: 0 reported WCAG 2.0 A/AA violations, 23 rules passed, 37 were inapplicable and 1 contrast rule was incomplete. Axe could not resolve contrast over image/pseudo-element backgrounds, so image-overlay text still needs manual contrast review. Zero axe violations alone do not certify WCAG conformance.
- Browser console/error queries returned no entries during the tested session. No production RUM/Core Web Vitals, 200% zoom, physical mobile, Safari, Firefox, Edge, screen-reader, image-rights or automated font-shaping test was performed.

## Findings and limits

The existing prototype's italic Vietnamese display heading still shows the previously reported detached/misaligned mark in `điều`; no typography redesign was made because the approved design specifies the Georgia/serif direction. Photo-overlay contrast remains an axe-incomplete manual check. Images continue to use externally hosted Unsplash URLs; the prototype does not contain approved production image rights or responsive `srcset` assets. No price, availability, delivery or policy claim was added.

No backend files changed. The production preview server and browser session were stopped.

## Required task report

TASK: MG-011 Homepage migration and browser verification.

SRS REFS: FE-01; NFR-A11Y-01..05; NFR-UX-03; NFR-PERF-01/-08; NFR-COM-01.

FILES CHANGED: `frontend/src/app/page.tsx`, `frontend/src/app/layout.tsx`, `frontend/src/app/globals.css`, `frontend/src/components/Header.tsx`, `Collection.tsx`, `EditorialMotion.tsx`; additive `frontend/README.md` local run instructions; `docs/quality/HOMEPAGE_NEXTJS_QA.md`; `docs/coordination/TASK_BOARD.md` and `DECISIONS.md`; browser screenshot evidence in `docs/coordination/screenshots/`. Existing `package.json` and lockfile additions predated this work and were preserved.

TESTS: ESLint PASS; Next.js production build PASS; dependency tree PASS; HTTP 200; Chrome desktop/mobile interaction, reduced-motion and axe checks as detailed above.

DEPENDENCIES: Existing frontend dependency install and external Unsplash availability for sample images.

RISKS: Display-serif Vietnamese mark issue persists; image-overlay contrast needs manual validation; emulated rather than physical mobile; only Chrome tested; external assets remain temporary.

STATUS: Homepage implemented and QA checked; no further storefront routes or backend work started.