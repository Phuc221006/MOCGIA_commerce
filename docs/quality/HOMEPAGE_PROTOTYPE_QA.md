# Homepage prototype Browser QA - MG-009 resumed

Review date: 2026-11-13 (Asia/Saigon). Owners: QA/security with independent Frontend browser checks. Current status: **BROWSER REVIEW COMPLETED WITH FINDINGS**. Desktop and mobile viewport screenshots were obtained with agent-browser. The earlier Computer Use block is historical and no longer the current Browser QA status.

The user explicitly approved the design direction and animation specification and authorized QA/Frontend to resume agent-browser review and save screenshots under docs/coordination/screenshots/. This approval does not authorize storefront implementation. No homepage source or storefront application code was edited during this review. SRS/production stack and implementation gates remain separate.

## TASK

MG-009: inspect the existing isolated homepage in a real browser, review desktop/mobile rendering and interactions, capture evidence, report defects and preserve the explicit hold on storefront implementation. Frontend independently exercised menu/search/reflow in a separate browser session. QA owns this report and the requested screenshot folder; coordinator owns task/decision records.

## SRS REFS

FE-01; NFR-A11Y-01..05; NFR-UX-02..04; NFR-PERF-01/-08; NFR-COM-01. FE-02..04 are future screen specifications only. Source SRS v1.0: ../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx, pending approval. Visual authority: ../../.agents/skills/mocgia-premium-design/SKILL.md. Current Vercel Web Interface Guidelines fetched from https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md for this review.

## Environment and method

- agent-browser 0.42.0 acquired by coordinator into npm cache; no project dependency, package or lockfile changed. QA loaded its version-matched core guide and command reference.
- Actual installed Chrome executable, version 157.0.8103.39, Windows headless Chrome engine via CDP. Isolated QA session mocgia-qa-d966548984bd; independent Frontend session. No existing user browser tabs were reused.
- URL: http://127.0.0.1:4173/ served only the local prototype folder. Frontend owned the Python preview server.
- QA viewports: desktop1440x1000; mobile390x844 and320x812, device scale1. These are responsive viewport tests in desktop Chrome, not physical mobile-device or Mobile Safari tests. Frontend separately measured320x800,390x844 and1440x900.
- Baseline screenshots preceded search mutations. Before full-page capture, scrolled below-fold content into view and waited until all seven document images completed. Runtime inspection confirmed all7 naturalWidth values >0. Desktop document height4449; mobile full capture height4383.
- Built-in agent-browser a11y used embedded axe-core4.12.1, no additional accessibility package/CDN download. Full-resolution screenshots were visually inspected, including a separate typography detail capture.

## Screenshot and audit evidence

Files are under ../coordination/screenshots/:

- [Desktop viewport1440x1000](../coordination/screenshots/homepage-desktop-1440x1000.png).
- [Desktop full page1440x4449](../coordination/screenshots/homepage-desktop-1440-full.png).
- [Desktop typography detail1440x1000](../coordination/screenshots/homepage-desktop-typography.png).
- [Mobile viewport390x844](../coordination/screenshots/homepage-mobile-390x844.png).
- [Mobile full page390x4383](../coordination/screenshots/homepage-mobile-390-full.png).
- [Mobile viewport320x812](../coordination/screenshots/homepage-mobile-320x812.png).
- [Mobile menu open390x844](../coordination/screenshots/homepage-mobile-menu-390.png).
- [Desktop raw axe JSON](../coordination/screenshots/homepage-desktop-a11y.json).
- [Mobile320 raw axe JSON](../coordination/screenshots/homepage-mobile-320-a11y.json).

PNG dimensions and signatures were independently read from file headers. Screenshots are actual browser captures, not generated mockups. No screenshot implies a full WCAG, performance or browser-compatibility pass.

## TESTS - observed and measured

1. Homepage desktop/mobile rendering: PASS within captured scope. Interior hero and seven images rendered; Vietnamese text, headline, CTA, collection, local sample search, story and footer are visible. At320px the hero heading wraps across three lines and remains within the content area; header and hero heading boxes span x20..300 within a320px viewport. Mobile layouts stack room/story sections and use a two-column sample product grid.
2. Horizontal document overflow: none in measured states. QA measured scrollWidth1440 at viewport1440 and scrollWidth320 at viewport320. Frontend independently measured scrollWidth=viewport at320/390/1440. These geometry checks and screenshots do not prove every zoom/content state.
3. Mobile menu: actual click opened menu and exposed four links; aria-expanded false->true observed. Escape closed it and restored focus to menu-toggle; QA and Frontend independently confirmed. The open-menu screenshot is linked above. It is an inline disclosure, not a modal.
4. Local search: Frontend actual UI test 'sofa' + submit produced one visible matching card and the Vietnamese one-result status; 'xyz123' produced zero cards and the no-results recovery message. Demo only, no search backend.
5. Reduced-motion: QA set agent-browser media to light/reduced-motion while page was open. At320px matchMedia('(prefers-reduced-motion: reduce)').matches=true, first product image computed transform=none and transition-duration=1e-05s. Native document scroll-behavior=auto; mobile input computed font-size16px. This verifies these computed styles, not a traced frame/CPU budget or all dynamic preference scenarios.
6. Browser script errors: agent-browser errors and console returned no entries in the QA session. Frontend server log recorded HTML/CSS/JS HTTP200 and a nonblocking /favicon.ico404. No full HAR/network-performance audit was made.
7. Automated accessibility scan: both desktop1440 and mobile320 audits completed, each42passed rules,47inapplicable,2violation rules and1incomplete rule. Counts describe axe rules, not WCAG compliance. Details follow.
8. Lifecycle: QA browser closed successfully. Frontend closed its independent browser and stopped only its owned Python server; it confirmed no listener on4173 afterward. Preview is not left running.

## Findings

### QA-BR-001 - High, accessibility: story text contrast below AA

Source: docs/design/homepage-prototype/styles.css:3, .story background and muted text; rendered nodes .story-copy > .eyebrow > span and .story-copy > p:nth-child(3).

Both desktop/mobile axe audits report foreground#615D54 on background#DDD4C5 at4.46:1, below required4.5:1 for the10px label and15px paragraph. Automated engine labels impact serious. This is a current reproducible failure for those opaque text pairs, not a hypothetical image-contrast concern.

Acceptance for a future authorized correction: adjust the applicable foreground/background pair to >=4.5:1 without degrading other states; rerun both audits and screenshots. No source change made in this QA-only task.

### QA-BR-002 - Medium, visual: italic Vietnamese diacritic spacing

Source: docs/design/homepage-prototype/styles.css:1 and:3, display serif/italic heading; #spaces h2 em. Evidence: homepage-desktop-typography.png at full1440px resolution, also visible in the full desktop capture.

The italic word 'điều' in 'những điều giản dị' shows a visibly detached/misaligned tone mark and unusually large internal spacing. Confirmed by QA and coordinator at full resolution, not inferred only from a scaled thumbnail. Computed normal and italic font-family is Georgia, 'Times New Roman', serif. The root cause may involve glyph fallback or shaping, but actual per-glyph font selection was not measured; it is not established that Georgia alone caused the defect.

Acceptance for a future authorized correction: verify the actual rendered Vietnamese glyphs, choose/validate the approved font and fallback, and compare full-resolution desktop/mobile headings containing all Vietnamese marks. Font licensing/transfer budget remain applicable.

### QA-BR-003 - Low, landmark structure

Source: docs/design/homepage-prototype/index.html:13, .preview-note. axe reports the preview banner content outside page landmarks (region rule, moderate engine impact, best-practice tag). Move it inside an appropriate existing landmark or give it a suitable semantic container when prototype corrections are authorized. This rule alone is not classified here as a demonstrated WCAG failure.

### QA-BR-004 - Open manual check, image-overlay contrast

axe could not automatically determine contrast for10hero/room image/pseudo-element text nodes. White text was visually visible in the screenshots, but minimum photographic-background contrast across all crops was not numerically established. Treat incomplete results as pending, not passed or failed. Inspect every approved crop or use a verified text surface before implementation acceptance.

### QA-BR-005 - Low, assets and image delivery

The prototype still has no responsive srcset/sizes; mobile and desktop request the same fixed-size remote Unsplash URLs. All7images loaded in this run, but bytes/slow-network behavior were not benchmarked. Photo rights, suitability and brand mapping remain temporary. The server also returned404for favicon.ico. These are recorded for the next authorized prototype/content iteration; no storefront work began.

## Untested and scope limits

- Physical mobile devices, touch hardware, Safari/Firefox/Edge and the full NFR-COM-01 matrix; browser200%zoom; screen readers; full keyboard-only journey and focus visibility for every control; JS-disabled runtime; image/network failure recovery and offline behavior.
- Rendered photographic contrast minima and detailed per-glyph font attribution; complete WCAG2.2AA conformance. axe is a supplement to manual review.
- Field LCP/INP/CLS or proposed compressed transfer/frame/CPU budgets. No RUM or field percentile is claimed. The current task reviews only the homepage prototype; GSAP/Motion libraries and future storefront screens are absent.
- Agent-browser reported that a newer installed-Chrome patch was available. Observed browser version is recorded; the browser was not upgraded during this QA task.

## FILES CHANGED

This QA report, seven PNG screenshots and two raw axe JSON audit files under docs/coordination/screenshots/. No prototype source, package, lockfile, application scaffold, API, migration or deployment configuration changed.

## DEPENDENCIES

Coordinator records explicit design/motion approval and ongoing implementation hold; any future prototype corrections need a bounded follow-up instruction. Approved font/imagery and agreed multi-browser/device/performance profiles remain necessary for broader acceptance. Frontend supplied independent interaction checks and preview teardown.

## RISKS

The observed contrast defect and visible Vietnamese typography defect remain unresolved. Automated image contrast is incomplete; cross-browser/physical-device/zoom/assistive-tech/performance validation is partial. Findings prevent a full accessibility/production-readiness sign-off. Design/motion approval does not authorize implementation.

## STATUS

Browser QA and screenshot delivery completed with findings. No release/accessibility approval is granted. **Full storefront implementation remains on hold until the user's next explicit approval.**

---

# Historical source-review record (2026-11-12 to 2026-11-13)

The following is the previous report preserved as historical evidence. Its blocked status and 'not run' statements described the earlier stopped Computer Use attempt; current browser results are above.
# Homepage prototype QA review - MG-009

Review dates: 2026-11-12 to 2026-11-13 (Asia/Saigon). Owner: QA/security agent. Scope: independent review of the isolated homepage prototype, not the full storefront. SRS v1.0, brand direction and architecture remain pending human approval.

**STATUS: BROWSER VALIDATION BLOCKED.** Static checks and source review completed. No desktop or mobile prototype browser test passed. No prototype screenshots, traces, rendered accessibility results or measured Core Web Vitals were obtained. This report is not an approval to implement the full storefront.

## TASK

MG-009: review the MG-007 homepage against the premium visual guideline, responsive/accessibility requirements and MG-008 motion proposal; send findings to UI/UX and distinguish source-verified fixes from browser retests. Exclusive QA file ownership: this report and `prototype-evidence/`. The coordinator alone maintains TASK_BOARD.md and DECISIONS.md. QA did not edit the prototype.

## SRS REFS

- FE-01: homepage navigation, search, collections, product/content/contact entry points.
- FE-02..04: reviewed only as future animation and component specifications; those screens were not implemented or tested.
- NFR-A11Y-01: WCAG 2.2 AA within tested scope. No conformance claim here.
- NFR-A11Y-02..05: keyboard/focus, alternatives, form labels/errors, contrast/targets/zoom/reflow.
- NFR-UX-02..04: actionable errors, responsive viewport >=320px, financial-action feedback. Financial flows are absent from this prototype.
- NFR-PERF-01: real-user mobile PLP/PDP LCP p75 <=2.5s in agreed conditions; not measured by this homepage review.
- NFR-PERF-08: responsive/compressed images and offscreen lazy loading.
- NFR-COM-01: two latest Chrome/Edge/Firefox/Safari and corresponding mobile browsers; matrix remains untested.
- Sources: `../discovery/SRS_EXTRACT.txt`, `../design/UX_DISCOVERY.md`, actual SRS filename `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx`; no invented SRS sign-off.

## Browser attempt and stop condition

1. Read the installed Computer Use skill and its guidance, API and confirmations documents before native automation. Read project premium/frontend/review skills.
2. Discovered installed, running Google Chrome using `@oai/sky`. Opened a separate QA browser window to avoid replacing an existing user tab. No private user-tab content is retained in this report.
3. Browser activation returned the exact error `Computer Use app approval timed out`. This is recorded as a timeout, not an automatic approval rejection.
4. The subsequent state request returned `Computer Use was stopped by the user with the physical Escape key` and instructed the agent to stop. QA stopped Computer Use. No alternate browser or automation path was attempted after that explicit stop.
5. No navigation to the prototype was completed, browser version was not recorded, and no prototype viewport size or screenshot was observed. Earlier generic browser/window observations are not prototype evidence. The QA browser window was left untouched after the stop; no claim that it was closed.
6. DevOps independently reported successful HTTP 200 checks for HTML, CSS and JavaScript at `http://127.0.0.1:4173/`, then stopped only its own preview server. These are server health checks, not browser results. The preview URL is not currently promised to be live.

## TESTS - executed static checks

- `node --check docs/design/homepage-prototype/prototype.js`: PASS; repeated after UI source revisions. This establishes JavaScript syntax only.
- Read-only Python HTML attribute audit: PASS, no duplicate IDs, all local fragment link targets exist, all 7 images have alt attributes and explicit width/height. This does not validate browser layout or image correctness.
- UTF-8 source check: correct Vietnamese `M\u1ed9c Gia` text present; no unexpected C0 control characters in HTML. Terminal code-page substitutions are not evidence of source corruption.
- Inspected semantic HTML, visible-from-markup content, explicit sample labels/prices, named search input and live search status, skip link, focus CSS and responsive CSS. These are source observations only.
- Numerical solid-color contrast checks below: PASS for the listed text pairs at the normal-text 4.5:1 threshold and listed focus-on-light pairs at 3:1. No image-overlay or rendered control conformance claim.
- Latest [Vercel Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md) fetched for this review on 2026-11-12. Findings use file:line references below. Project SRS and premium guideline take priority over generic style preferences.

### Source-based contrast calculations

Calculated from exact sRGB hex tokens using relative-luminance linearization and `(Llighter + 0.05) / (Ldarker + 0.05)`, rounded to two decimal places. This checks specified opaque pairs only; it does not check actual painting, transparency, photographic crops, antialiasing, outline clipping or state combinations.

- Ink `#262921` on paper `#FBF9F4`: 14.04:1.
- Muted `#615D54` on paper: 6.23:1; on ivory `#F5F1E9`: 5.82:1.
- Walnut `#6B4E3B` on paper: 7.18:1; on ivory: 6.71:1.
- Footer text `#E1DDD4` on footer `#292D25`: 10.36:1; footer brand `#F8F5EE` on footer: 12.89:1.
- Focus `#A66635` on paper: 4.36:1; on ivory: 4.08:1. These are focus/non-text comparisons, not an endorsement for small text.
- Proposed semantic success `#22543D` / `#E5F3E9`: 7.63:1; warning `#7C430D` / `#FFF1DB`: 7.07:1; error `#A12828` / `#FCE8E6`: 6.26:1; information `#244F7A` / `#E8F1FA`: 7.43:1. These semantic pairs are design specifications, not rendered homepage components.
- White hero/room text over photography: NOT MEASURED; must evaluate every responsive crop or use a verified solid text surface. Decorative oak and divider colors cannot be assumed sufficient for required controls or text.

## Findings and source-only correction review

### Corrected in source; browser retest NOT RUN

- QA-MG-001, medium: `docs/design/homepage-prototype/styles.css:3` - hover image scaling initially applied to touch/coarse pointers; reduced-motion shortened duration while retaining scale. UI now guards transforms with `(hover:hover) and (pointer:fine)` and uses scale 1.02. `styles.css:6` explicitly removes the hover transform in reduced motion. Source-verified; actual preference changes and touch behavior untested.
- QA-MG-002, medium: `docs/design/homepage-prototype/index.html:18` and `index.html:20` - initial hidden mobile navigation made no-JS navigation unavailable. Default markup now exposes navigation and hides the inert toggle; `prototype.js:5` progressively enhances by collapsing navigation and exposing the toggle. Source-verified only. `prototype.js:27` closes on Escape and returns focus to the toggle; keyboard behavior untested. This is an in-flow disclosure, not a modal and does not require a focus trap.
- QA-MG-003, low: `docs/design/homepage-prototype/styles.css:5` - mobile search font now explicitly 16px. Source-verified; mobile browser automatic zoom untested.
- QA-MG-004, medium: `docs/design/homepage-prototype/index.html:29` - input now has `name="q"`; no-JS mode hides the nonfunctional demo form and shows explanatory copy while keeping product samples available. This is an explicit prototype limitation, not a production search fallback. Source-verified; JavaScript-disabled browser behavior untested.
- QA-MG-005, low: `docs/design/homepage-prototype/styles.css:3` - product hover is now 240ms, aligned to the standard motion token. Room-image transition is 480ms as editorial decoration. Source-verified only.

Further source-only refinements inspected on 2026-11-13: `prototype.js:13` through :23 now closes mobile navigation, updates the fragment and focuses a destination section made programmatically focusable; `styles.css:2` uses native automatic scrolling. Product image labels at `index.html:30` through :32 describe their actual illustrative-information destination. JavaScript syntax passed after these edits. No browser retest occurred.

### Open findings and limits

- QA-MG-006, medium, OPEN: `docs/design/homepage-prototype/index.html:24` (also :28, :30..32 and :34) - all seven external image URLs use a single requested width; no `srcset`/`sizes` or mobile art direction. Hero requests width 2200 even on narrow devices. Responsive pixel selection and mobile transfer budget are not satisfied by source evidence. Add approved optimized variants before implementation approval for production assets; browser/network validation still required. Existing intrinsic dimensions, offscreen lazy loading and hero high priority are positive source observations.
- QA-MG-007, medium verification risk, OPEN: `docs/design/homepage-prototype/styles.css:3` - white text sits over remote photographs with gradient overlays. Exact contrast and furniture crop fidelity must be checked in rendered desktop/mobile layouts and image-failure conditions; solid-token ratios above cannot establish it.
- QA-MG-008, verification dependency, OPEN: `docs/design/homepage-prototype/index.html:24` - remote Unsplash images have not been browser/network checked or rights-cleared for production. Image fallback backgrounds/alt attributes exist in source; no guarantee that each image loads or accurately represents the named sample. Replacement approved photography is required before production content adoption.
- QA-MG-009, low follow-up: `docs/design/homepage-prototype/index.html:29` - no-JS search is intentionally unavailable; full FE-01 search acceptance remains outstanding for the future approved storefront. It is outside this visual prototype's functional completeness claim.
- Non-blocking source cleanup: `index.html:29` search placeholder does not end with an ellipsis; `<meta name="theme-color">` and brand `translate="no"` are absent. These generic guideline preferences do not prevent prototype review.

No defect above is marked browser-fixed. Source verification does not replace visual, keyboard, screen-reader or device testing.

## Motion architecture peer review

Reviewed `../design/ANIMATION_SPECIFICATION.md` and the proposed ownership approach against the SRS and shared premium guideline.

- Clear split: CSS owns small media hover; Motion owns React stateful controls only if React/stack is approved; GSAP owns optional decorative editorial wrappers. No engine shares ownership of a node/property. Lenis is off by default and separately evaluated.
- SSR/fail-visible content, route/unmount cleanup, media/preference changes, interruption handling, native scroll and no-JS/error behavior are specified. Essential product/price/availability/CTA information does not wait for motion.
- Homepage, PLP, PDP and Cart define triggers, maxima, errors, rapid interactions and reduced-motion alternatives. Drawer focus semantics are independent of animation. Server responses remain authoritative for quantities, pricing and financial state.
- Accessibility requirements explicitly include 320px reflow, 200% zoom, visible focus, keyboard alternatives and disabled decorative movement/smooth scrolling under reduced motion.
- Performance criteria distinguish SRS PLP/PDP LCP from proposed homepage/cart/CWV, wire, frame and animation-shift budgets. They define cache/initial-window and sampling procedures, and correctly avoid treating lab runs as field p75.
- Review disposition: suitable proposal for human review, with runtime verification pending. No architecture acceptance or package/version approval inferred. A future agreed lab/device/network baseline, real mobile traces, image/bundle measurements and field RUM remain dependencies. No values in the proposal were measured by QA here.

## Pending real-browser test matrix

All items below are NOT RUN. Dimensions are planned CSS viewports, not observed results. Resume only in a later authorized browser session; do not bypass the user's explicit Computer Use stop.

1. Desktop 1440x900 and 1280x800: imagery, typography/diacritics, reading order, all CTA/fragment targets, search exact/partial Vietnamese/empty/no-results/reset, mobile-to-desktop resize state.
2. Mobile 320x800 and 390x844, plus 375x812 when available: no horizontal overflow, labels/prices and long copy, touch targets, visible search/menu, image crops, menu open/close/selection and browser back. Real iOS/Android checks remain separate from desktop device emulation.
3. Tablet 768x1024, breakpoint edges 650/651 and 900/901, and baseline UX widths 600/1024: responsive navigation/grid changes without lost controls or stale hidden state.
4. Keyboard only: skip link, focus order/visibility, search submit/status, menu disclosure and Escape focus restoration, focus after selecting an anchor, no focus stranded in hidden content. Screen-reader spot checks separately with actual assistive technology and named versions.
5. Zoom 200% and narrow reflow: no loss of content/function, no overlapping/cropped controls, appropriate reading order. Decorative 9-10px labels must not carry essential information alone.
6. Reduced motion enabled before load and toggled during use: no image scaling, no smooth scrolling, immediate usable state, preserved focus; no-JS page preserves navigation/content and explanatory search fallback.
7. Slow/failed/offline images and library/JS failure: useful alternative text/fallback background and readable content; no fabricated successful action. Inspect actual console and network requests.
8. Desktop/mobile screenshots at each reviewed state, browser version/build, zoom/DPR, viewport, URL/date and screenshots saved to `prototype-evidence/` through approved filesystem flow. No screenshot or trace files exist from this QA attempt.
9. Performance: approved lab network/device profile, five cold runs and trace comparison when production motion exists; initial bytes, image variants, LCP/CLS and frame/long-task attribution. Real-user p75 and INP require suitable field data; no homepage prototype certification of PLP/PDP/API budgets.
10. Chrome, Edge, Firefox and Safari N/N-1 and supported mobile equivalents: record exact tested versions and distinguish emulation from hardware. Current browser matrix is entirely untested.

## FILES CHANGED

- `docs/quality/HOMEPAGE_PROTOTYPE_QA.md` only. No prototype, application, package, lockfile, API, database or production files changed by QA.
- No evidence files fabricated or written. `prototype-evidence/` remains a reserved output directory, not proof of validation.

Source snapshot after UI corrections (SHA-256):

- `index.html`: `ec569dd15cefee4dbce82909713abf6b7c757a80fb00a90fffb775b71fb4c9b2`.
- `styles.css`: `8ae1659f04cc384fd77ef3291be2b225e0a0976b8f85d89a67f15d9ccb1a9b62`.
- `prototype.js`: `7f7b99228305b7afc03709f087bc94102d5ea0d33c0bfd0c1ef28718e4a3072f`.

## DEPENDENCIES

User-authorized renewed browser access; served final source; UI/UX fixes for open findings; approved image rights/content/brand; agreed performance profile and browser matrix; accessibility tooling/assistive technology; SRS and architecture approvals for future storefront work. DevOps preview instructions are in `../operations/PROTOTYPE_RUNBOOK.md`.

## RISKS

Actual visual quality, 320px/mobile rendering, real interactions, browser focus, rendered contrast, screen-reader behavior, image loading/transfer and performance are unverified. Source-corrected issues can still fail in browsers. Synthetic prices/material copy and remote photos must not become authoritative commerce data. No full storefront, payment, security or WCAG release readiness is asserted.

## STATUS

SOURCE REVIEW COMPLETE / BROWSER VALIDATION BLOCKED. Five source findings were corrected and inspected; open responsive-image and rendered verification work remains. Prototype can be presented for design discussion with this limitation, but the user's requested desktop/mobile QA acceptance has not been achieved. Full storefront implementation requires the user's explicit approval and existing project phase gates; this QA report grants none.

