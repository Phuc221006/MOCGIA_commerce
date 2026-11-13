# ADR-006 — Motion for the storefront

Status: PROPOSED, awaiting user/technical approval before implementation. Date: 2026-11-12. Owner: Frontend; reviewers: UI/UX, QA, DevOps and Lead. SRS v1.0 and ADR-001 stack remain pending approval. Related: ../design/ANIMATION_SPECIFICATION.md; ../design/UX_DISCOVERY.md; ../../.agents/skills/mocgia-premium-design/SKILL.md.

## Context

FE-01..04 need responsive, usable commerce UI. NFR-A11Y-01..05 require WCAG 2.2 AA, keyboard and reflow, and NFR-PERF-01 requires mobile PLP/PDP LCP p75 <=2.5 s. The visual guideline requests subtle editorial storytelling and interaction feedback. No user-facing essential state may depend on an animation. Existing standalone prototype is static HTML/CSS/JS and does not select an application stack.

## Options

1. CSS-only: smallest conceptual surface and great defaults, but complex future editorial orchestration may require substantial custom code.
2. GSAP ScrollTrigger for optional editorial image-only sequences; Motion for React for interactive UI state; CSS for simple effects; native scrolling: recommended contingent on approved React stack and actual measured need. Each library has a distinct element/property owner; omit either library on routes where not needed. Enforce byte/CPU budgets and reduced motion.
3. Add Lenis to option 2: potentially adds visual smoothing, but changes perceived scrolling and requires extra anchor, focus, touch and restoration validation. Defer until separate value evidence and explicit design/QA review. Native scrolling remains default.

## Decision proposed

Select option 2 only when ADR-001 and this ADR are approved; do not install dependencies or choose versions during this task. React and Motion are assumptions contingent on that approval. Loading and failure must preserve visible content and functional semantics. GSAP is limited to nonessential editorial wrapper animations; React state and server data own UI and financial truth. ScrollTrigger must be scoped and reverted on unmount, route/breakpoint/preference change; no pinning, scroll hijacking or autoplay. The optional motion layer must satisfy the budgets, keyboard/reduced-motion scenarios, interruption handling and fallback tests in the linked specification.

## Consequences and controls

Benefits: a consistent expressive direction and clear lifecycle/ownership. Costs: two libraries can add bytes, maintenance and integration risk; they must be conditionally loaded and measured against CSS-only baseline. A failed accessibility/performance gate disables the effect or reverts to CSS/static behavior. No library may delay or invent price, stock, cart, quote or payment state. Native scroll remains operational. License/version/security review and actual bundle sizing are DevOps/Frontend pre-implementation responsibilities; none is recorded as passed. No business status or approval inferred from animation.

## Approval and validation

Approver: User/PO with Lead, UI/UX, Frontend, QA and DevOps review. Dependencies: approved SRS/stack, design gate, API contract and representative assets. Evidence required: test matrix and traces specified in ANIMATION_SPECIFICATION.md, including field RUM where available. Current evidence: vendor documentation and design/SRS review only; no application animation implementation or benchmark. User approval is outstanding.
