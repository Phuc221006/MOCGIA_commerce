# Mộc Gia premium design system — proposal

**Task:** MG-007 · **Owner:** UI/UX · **Status:** Design direction approved by user 2026-11-13; this does not approve brand identity, SRS, production stack or Storefront implementation.  
**Sources:** SRS v1.0 pending approval, FE-01..04; NFR-A11Y-01..05, NFR-UX-01..04; `UX_DISCOVERY.md`; `.agents/skills/mocgia-premium-design/SKILL.md`.  
**Concept:** “Khoảng lặng có hình” — Quiet Luxury, Japandi and Contemporary Editorial translated into a Vietnamese home: tactile natural materials, quiet contrast, considered whitespace and an asymmetric editorial rhythm. Product facts stay as clear as the images. Brand name, final copy, imagery and policies await Q-01 and business review.

## Color and meaning

| Token | Value | Intended use |
|---|---|---|
| `color-paper` | `#FBF9F4` | Main surface, white-space |
| `color-ivory` | `#F5F1E9` | Warm sectional surface |
| `color-sand` | `#E7DFD2` | Image loading background, subtle panels |
| `color-oak` | `#BDA58B` | Decorative material accent only; never small text on a light surface |
| `color-walnut` | `#6B4E3B` | Eyebrows and supporting accents on pale surfaces |
| `color-ink` | `#262921` | Primary text, links and high-contrast controls |
| `color-muted` | `#615D54` | Secondary text on pale surfaces |
| `color-line` | `#D6CFC3` | Decorative dividers; not the only indicator of input boundaries |
| `color-focus` | `#A66635` | 3px focus ring; validate adjacent contrast for each surface |
| `color-inverse` | `#FFFFFF` | Text over sufficiently darkened imagery |

Proposed semantic foreground / background pairs: success `#22543D` / `#E5F3E9`; warning `#7C430D` / `#FFF1DB`; error `#A12828` / `#FCE8E6`; information `#244F7A` / `#E8F1FA`. Pair each with explicit text and a named or decorative icon as appropriate; never use color alone. Test each pair and the icon boundary in its actual component context before adoption. Verify actual foreground/background combinations, image overlays, controls, focus and non-text contrast in browser; decorative oak and line are not semantic indicators. Target WCAG 2.2 AA, including 4.5:1 normal text, 3:1 large text, and 3:1 for required control/focus visuals. Prototype color choices are proposals, not a compliance certification.

## Typography and spacing

- Display: Georgia, then Times New Roman/serif; proposed production upgrade: a locally hosted, licensed Vietnamese-complete serif such as Noto Serif, subject to glyph, metrics, licensing and performance checks. Never use a font that drops Vietnamese diacritics; test `Mộc Gia — Đường về nhà, ấ ầ ẩ ẫ ậ ế ề ể ễ ệ ứ ừ ử ữ ự`.
- UI and body: Arial, Segoe UI, sans-serif; production candidate Noto Sans with full Vietnamese subset if approved and tested. Prototype uses system fonts; no remote font dependency. Always preserve complete accented text in fallback fonts.
- Proposed size / line height desktop → mobile: hero `clamp(55px, 6.2vw, 92px)` / 1.08 → `clamp(49px, 12vw, 70px)` / 1.08; H2 `clamp(40px, 4.3vw, 64px)` / 1.08 → 40–48px; H3 23px → 19px / 1.2; body 15–16px / 1.65; UI 13–15px / 1.4; caption 12px / 1.5. Decorative uppercase labels are 9–10px and must never carry essential information alone. Inputs should be 16px on mobile in implementation to avoid mobile browser zoom; prototype to be validated.
- 4px base spacing: `4, 8, 12, 16, 24, 32, 48, 64, 80, 112` px; section padding ~112px desktop, 72–80px mobile; use 1px dividers, square or near-square corners, no decorative shadows. Long prose line length ~45–70 characters.
- Content max width 1450px; responsive outer gutter 56px desktop, 32px tablet, 20px mobile. 12-column desktop, 8-column tablet, 4-column mobile conceptual grid; actual CSS can adapt to content. Existing UX discovery suggests 320–599, 600–1023, >=1024; prototype CSS uses content-driven 650/900 thresholds and must also be checked at 320/600/1024 and 200% zoom. No horizontal overflow.
- Image ratios: hero large landscape with safe text crop; room cards ~1.26 and .76 desktop or 1.12 mobile; product card ~.88. Reserve aspect ratio/width/height, use responsive source sets and art direction in implementation, avoid layout shifts and preserve furniture context.

## Motion, accessibility and implementation boundary

Motion tokens proposed: fast 160ms, standard 240ms, editorial 480ms; ease `cubic-bezier(.22,1,.36,1)`. Communicate meaningful feedback, restrict continuous effects, and do not depend on hover. The separate animation specification defines complete timings, GSAP/Motion boundaries, budgets and reduced-motion behavior. Default content is visible immediately; reduced motion removes movement and smooth scrolling. The prototype uses native CSS only and no installed animation library.

Use semantic headings/landmarks, a visible skip link, full keyboard operation, named controls, meaningful image alternatives and visible focus. Aim for 44px touch targets; never depend on color, motion or imagery alone. On image backgrounds use a tested overlay or a solid text surface. Preserve hierarchy, reading order and navigation at 320px and 200% zoom. Do not claim product dimensions, stock, delivery, warranties or pricing as factual before data and policy exist.

## Imagery direction and handoff

Art direction: honest interior photography in warm natural daylight, tactile wood grain, linen and quiet human scale; avoid generic render-like rooms, visual clutter and heavy filters. The prototype uses externally hosted Unsplash image URLs as illustrative placeholders, subject to network availability and independent licensing/attribution review before production. Replace with approved, optimized, rights-cleared brand photography and meaningful alternative text. Do not infer actual product materials from placeholder imagery.

## Prototype

Open `homepage-prototype/index.html` locally or serve it with a local static server. Homepage only; no real cart, search service, checkout, server prices or product inventory. Placeholder prices are explicitly labeled illustrative. Files: `index.html`, `styles.css`, `prototype.js`. Refer to QA report for actual browser results.


## QA status

Desktop/mobile prototype browser review resumed with user authorization on 2026-11-13; see ../quality/HOMEPAGE_PROTOTYPE_QA.md for results, defects and untested scenarios. Prior browser-stop report remains historical. Browser review does not establish full WCAG, performance or cross-browser conformance.
