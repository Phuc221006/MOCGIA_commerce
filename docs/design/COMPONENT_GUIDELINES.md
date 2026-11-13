# Component design guidelines — proposal

**Task:** MG-007 · **Owner:** UI/UX · **Status:** PROPOSED / REVIEW.  
**References:** SRS v1.0 pending approval, FE-01..04; NFR-A11Y-01..05; NFR-UX-01..04; `UX_DISCOVERY.md` and `PREMIUM_DESIGN_SYSTEM.md`. These guidelines are design intent, not a released component library or API contract.

## Shared patterns

- **Header / navigation:** recognizable home link, search entry and room/collection access. Navigation uses real links; mobile uses a named button with accurate expanded state, keyboard access, Escape to close and no hidden focusable items. If a sticky version is adopted, it must not cover focused content. Search is explicitly labeled, retains query, shows result count or recovery, and must work by keyboard.
- **Buttons and links:** one clear primary action per section; use button for local actions and anchor for navigation. Minimum target 44×44px, visible focus, contrast on all states, no hover-only meaning. Define default, hover, focus-visible, active, loading/disabled (explain why), and error states. Keep label visible during pending actions.
- **Media:** reserve dimensions, responsive crops, lazy-load below fold; informative images have accurate concise alt text, decorative images empty alt. Image overlays cannot obscure controls/text. No essential content revealed only on hover.
- **Product card:** clear product name, server-provided price/currency, relevant variant/material and availability, with real link to product detail. Placeholder prices must be marked as such; no unverified delivery, warranty, SKU, dimensions or stock claims. Long Vietnamese names and sale prices wrap; distinguish discount with text. Loading skeleton reserves space; empty/error states explain recovery.
- **Collection / room card:** editorial image, category name, explicit navigation target and focus indicator. Whole-card link has accessible name; decorative arrow is hidden from assistive technology. Crop remains meaningful at each viewport.
- **Search and filters (future PLP):** labeled search, filters with selected values/count, sort, clear-all and no-results recovery. Mobile filters use an accessible dialog/drawer with focus containment, Escape and focus return; selected filters remain visible. Addressable URL and back-state behavior require API/product design agreement.
- **Product detail (future PDP):** gallery controls named and operable; text labels accompany swatches. SKU combination, dimensions, material, price, qualitative availability, warranty and quote conditions remain visible; choose only valid server-provided SKUs. Availability and price derive from the server. Invalid/out-of-stock and loading/error states must not rely on color or motion alone.
- **Cart (future):** line item retains SKU/variant, quantity and server total; controls have item-specific accessible names. Clearly expose pending, unavailable, changed-price and error states and request confirmation for material changes. A drawer, if used, is a modal dialog with focus containment, Escape and focus return; full cart remains accessible. Never infer total, reservation or order success from animation.
- **Messages and forms:** associate labels, hints and errors programmatically; preserve input on recoverable failures, move focus appropriately and announce meaningful status changes without disruptive repeated alerts. Empty, loading and error states provide actionable next steps. Never convey state with color alone.
- **Footer / trust information:** show approved contact/policies when provided; do not invent address, contact channel, warranty, delivery or returns terms. Links and policy text must remain readable on the inverse surface.

## Breakpoints and checks

Check 320, 375, 600, 768, 1024 and 1440 CSS px, 200% browser zoom, long Vietnamese text, keyboard order and visible focus, touch targets and reduced-motion mode. Grids can shift to two or one columns based on content. Product and checkout facts take priority over decorative layout. Complete screen-reader and automated accessibility review is required separately; a visual prototype does not establish conformance.

## Prototype boundaries

Homepage uses static sample names, sample prices and illustrative imagery, and local-only search. Its CTA links move within the prototype; they do not create orders or contact a real business. Menu state works with JavaScript; essential content and navigation links remain available without animation. Illustrative image source is external Unsplash; production rights and asset choice remain open.
