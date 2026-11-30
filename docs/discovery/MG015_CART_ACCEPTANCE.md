# MG-015 Cart Acceptance Criteria

**Owner:** BA / Architect (Review Lead)  
**Date:** 2026-11-17  
**Status:** SPECIFIED FOR USER REVIEW & CODEX VERIFICATION  
**SRS Reference:** FR-CAR-01..10, BR-CAR-01, BR-PRC-01..02, BR-INV-01..04, FE-04, UC-04, NFR-SEC-01..16, NFR-A11Y-01..05  
**Related Documents:** [MG015_CART_REQUIREMENTS.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/architecture/MG015_CART_REQUIREMENTS.md), [MG015_CART_UI_DESIGN.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/MG015_CART_UI_DESIGN.md), [MG015_CART_QA.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/quality/MG015_CART_QA.md)

---

## 1. Core Invariant Statements

The acceptance of MG-015 is conditioned on the strict adherence to the following four architectural invariants:

1. **PRICE NON-LOCKING (`BR-CAR-01`, `BR-PRC-01`)**:
   - *Given* an item is added to the cart at price $P_1$,
   - *When* the merchant updates the active price to $P_2$ in the database,
   - *Then* subsequent cart operations and checkout entry reflect $P_2$, notifying the user of the variance. The cart never freezes or guarantees prices.
2. **STOCK NON-RESERVATION (`BR-INV-01`, `BR-INV-02`)**:
   - *Given* a SKU with Available-to-Promise ATP = 5,
   - *When* a shopper adds 3 units to their cart,
   - *Then* ATP remains exactly 5. No inventory holds or reservations are recorded in the database until checkout commitment.
3. **AUTHORITATIVE SERVER PRICING (`FR-CAR-02`)**:
   - *Given* a cart mutation request sent from the browser,
   - *When* the payload contains any price, discount, or line total field,
   - *Then* the server completely ignores the client price fields and calculates all amounts using database-backed rules.
4. **APPROVED GUEST CHECKOUT (`DEC-039`)**:
   - *Given* an unauthenticated visitor with items in their cart,
   - *When* they click "Tiến hành đặt hàng",
   - *Then* the system permits progression directly to checkout without forcing login or account registration.

---

## 2. Category A: Functional Criteria

| ID | Criterion | SRS Ref | Verification Method | Status |
|---|---|---|---|---|
| **A1** | **Guest Cart Creation**: A visitor without credentials can add an active SKU to their cart. A new cart record is created with `user_id IS NULL`, and an `HttpOnly` `MG_CART` cookie is set. | FR-CAR-01 | Browser flow, API test, DB row inspection | **PENDING IMPLEMENTATION** |
| **A2** | **Authenticated Cart Association**: An authenticated user with a valid JWT access token adds an item to their cart. The cart is bound to their `app_user.id`. | FR-CAR-01 | Integration test, DB foreign key check | **PENDING IMPLEMENTATION** |
| **A3** | **Guest-to-User Cart Merge**: When a visitor with an active `MG_CART` logs in or registers, calling `/api/v1/cart/merge` moves guest items into their authenticated cart. | FR-CAR-03 | E2E login flow, DB status transition (`MERGED`) | **PENDING IMPLEMENTATION** |
| **A4** | **Merge Quantity Accumulation**: If a guest cart contains SKU X (qty 2) and user cart contains SKU X (qty 3), the merged cart contains SKU X with quantity 5 (capped at max 10). | FR-CAR-03 | API integration test | **PENDING IMPLEMENTATION** |
| **A5** | **Merge Idempotency**: Re-submitting the merge request with the same guest token does not duplicate cart items or alter quantities. | FR-CAR-03 | Automated repeated call assertion | **PENDING IMPLEMENTATION** |
| **A6** | **Server Repricing on Fetch**: When a product's price in `sku_price` changes, `GET /api/v1/cart` recalculates line subtotals and emits a `PRICE_UPDATED` notice. | FR-CAR-04 | DB price mutation followed by API query | **PENDING IMPLEMENTATION** |
| **A7** | **Availability State Mapping**: Items with `ATP >= qty` are `AVAILABLE`; items with `0 < ATP < qty` or `ATP <= 3` are flagged `LOW_STOCK`; items with `ATP == 0` are flagged `OUT_OF_STOCK`. | BR-INV-01 | Inventory test matrix | **PENDING IMPLEMENTATION** |
| **A8** | **Checkout Blocker on Stockout**: If any cart item has status `OUT_OF_STOCK` or `DISCONTINUED`, `can_checkout` is `false`, and the checkout CTA is disabled. | FR-CAR-02 | Web UI check, API schema validation | **PENDING IMPLEMENTATION** |
| **A9** | **Quantity Stepper Bounds**: Quantity updates below 1 or above 10 (or configured SKU limit) are rejected with `400 BAD_REQUEST`. Zero deletes the item if sent via dedicated delete. | FR-CAR-09 | Validation unit tests | **PENDING IMPLEMENTATION** |
| **A10** | **Item Removal**: Removing an item via `DELETE /api/v1/cart/items/{id}` removes the row, recalculates totals, and updates the cart item count. | FR-CAR-01 | Browser test, API test | **PENDING IMPLEMENTATION** |
| **A11** | **Empty Cart State**: When all items are removed or a new cart is accessed, the cart returns `{ items: [], total_items: 0, subtotal: 0 }`, and the UI displays the calm editorial empty screen. | FE-04 | Visual & API test | **PENDING IMPLEMENTATION** |
| **A12** | **Cart Inactivity Expiration**: Guest carts older than 14 days and user carts older than 30 days of inactivity are treated as expired and purged by scheduled jobs. | FR-CAR-10 | Database query and background task test | **PENDING IMPLEMENTATION** |

---

## 3. Category B: Security & Integrity Criteria (OWASP ASVS 5.0 L2)

| ID | Criterion | Security Ref | Verification Method | Status |
|---|---|---|---|---|
| **B1** | **Client Price Tampering Resistance**: Manipulating client requests by sending `{ price: 1000 }` has zero effect on the calculated subtotal; server queries authoritative DB pricing. | NFR-SEC-07, ASVS 5.1 | Negative API test with payload injection | **PENDING IMPLEMENTATION** |
| **B2** | **Guest Cart Isolation**: Guest A presenting `MG_CART_A` cannot query or mutate Guest B's cart (`MG_CART_B`). Guessing random tokens returns 404. | NFR-SEC-06, ASVS 4.2 | Negative cross-cookie API tests | **PENDING IMPLEMENTATION** |
| **B3** | **IDOR / BOLA Prevention**: An authenticated user attempting to mutate `/api/v1/cart/items/{itemId}` where `itemId` belongs to another user's cart receives `404 NOT_FOUND` or `403 FORBIDDEN`. | NFR-SEC-06, ASVS 4.2 | Automated IDOR penetration test | **PENDING IMPLEMENTATION** |
| **B4** | **Guest Token Entropy**: `MG_CART` tokens are generated using a cryptographically secure random generator with at least 128 bits of entropy (e.g. UUIDv4 or 32 random bytes). | NFR-SEC-04, ASVS 3.3 | Entropy audit in code review | **PENDING IMPLEMENTATION** |
| **B5** | **Cookie Security Flags**: The `MG_CART` cookie is configured with `HttpOnly`, `SameSite=Lax`, and `Secure` (outside the local development profile). | NFR-SEC-04, ASVS 3.4 | Cookie header assertion | **PENDING IMPLEMENTATION** |
| **B6** | **CSRF Defense on Mutations**: All state-changing cart endpoints (`POST`, `PATCH`, `DELETE`) enforce Spring Security CSRF double-submit tokens when cookie sessions are used. | NFR-SEC-08, ASVS 4.2 | Negative test omitting `X-XSRF-TOKEN` | **PENDING IMPLEMENTATION** |
| **B7** | **Zero Inventory Drift**: 1,000 cart additions, quantity updates, and removals leave `inventory_item.on_hand`, `reserved`, and `blocked` quantities completely unchanged. | BR-INV-01..04 | Database reconciliation test | **PENDING IMPLEMENTATION** |
| **B8** | **Rate Limiting**: High-frequency mutation requests (e.g., >60 cart requests per minute from a single IP/guest) return `429 TOO_MANY_REQUESTS`. | FR-CAR-09, NFR-SEC-13 | In-process rate limiter test | **PENDING IMPLEMENTATION** |

---

## 4. Category C: Frontend & UX Criteria

| ID | Criterion | Design System Ref | Verification Method | Status |
|---|---|---|---|---|
| **C1** | **Design System Conformity**: The `/cart` layout complies with Mộc Gia Quiet Luxury tokens (Paper `#FBF9F4`, Ivory `#F5F1E9`, Ink `#262921`, Walnut `#6B4E3B`, Line `#D6CFC3`). | PREMIUM_DESIGN | Visual inspection & CSS review | **PENDING IMPLEMENTATION** |
| **C2** | **Responsive Layout Reflow**: The 12-column desktop layout (8-col list + 4-col summary) collapses to a fluid single-column layout on 390px and 320px viewports without horizontal scrolling. | NFR-UX-03, NFR-A11Y | Chrome mobile viewport emulation | **PENDING IMPLEMENTATION** |
| **C3** | **Interactive Stepper Experience**: Tapping `+` or `-` updates local count optimistically, shows subtle pending feedback, and reverts gracefully if server limits are exceeded. | FE-04 | Browser manual interaction | **PENDING IMPLEMENTATION** |
| **C4** | **Restrained Item Removal**: Removing an item initiates a 160ms thumbnail fade and smooth vertical collapse; focus shifts to the next line item or cart heading. | ANIMATION_SPEC | Browser focus and motion test | **PENDING IMPLEMENTATION** |
| **C5** | **Price Change Notice Presentation**: Any price update displays the old price struck through, new price highlighted, and an editorial notice banner at the top of the cart. | FE-04 | Simulated price change test | **PENDING IMPLEMENTATION** |
| **C6** | **Out-of-Stock Clear Warning**: Unavailable SKUs display a muted visual state, an informative status badge (`Tạm hết hàng`), and disable checkout until removed. | FE-04 | Browser test with ATP = 0 fixture | **PENDING IMPLEMENTATION** |
| **C7** | **Graceful API Error Handling**: Server errors render a polite `.auth-alert` panel with a retry button; existing cart lines and user input remain intact. | FE-04 | Network failure simulation | **PENDING IMPLEMENTATION** |
| **C8** | **Reduced Motion Adherence**: With `prefers-reduced-motion: reduce` enabled, all animations (stepper scale, removal collapse, notice mount) are completely disabled. | NFR-A11Y-05 | Computed style verification | **PENDING IMPLEMENTATION** |

---

## 5. Category D: Accessibility & Quality Criteria

| ID | Criterion | A11y / Quality Ref | Verification Method | Status |
|---|---|---|---|---|
| **D1** | **Axe Core Compliance**: Automated accessibility audit reports 0 violations on settled empty and populated `/cart` pages. | NFR-A11Y-01 | Axe Core automated scan | **PENDING IMPLEMENTATION** |
| **D2** | **Keyboard Operability**: Entire cart flow (viewing, stepper adjustment, item removal, voucher apply, checkout button) is fully operable via keyboard only. | NFR-A11Y-02 | Keyboard traversal (Tab, Enter, Space) | **PENDING IMPLEMENTATION** |
| **D3** | **ARIA Live Announcements**: Subtotal recalculations, quantity updates, and error alerts are announced to screen readers via `aria-live="polite"` and `role="alert"`. | NFR-A11Y-03 | Screen reader DOM inspection | **PENDING IMPLEMENTATION** |
| **D4** | **Touch Target Sizing**: All interactive touch targets (stepper buttons, remove links, CTA) meet the minimum `44×44px` physical touch requirement on mobile. | NFR-A11Y-04 | Mobile viewport CSS measurement | **PENDING IMPLEMENTATION** |
| **D5** | **Code Hygiene**: Frontend passes `npm run lint` with 0 warnings/errors and `npm run build` with `/cart` properly included in the production route table. | Quality baseline | CLI build tools | **PENDING IMPLEMENTATION** |

---

## 6. Definition of Done (DoD) Checklist for MG-015

- [ ] All functional criteria A1–A12 implemented and verified against PostgreSQL.
- [ ] Security criteria B1–B8 verified (zero price tampering, IDOR immune, CSRF enforced, zero inventory drift).
- [ ] UI/UX criteria C1–C8 verified across desktop (1440px) and mobile (390px, 320px).
- [ ] Accessibility criteria D1–D5 verified with 0 Axe Core violations.
- [ ] Unresolved decisions and handoff items documented in `DECISIONS.md` and `TASK_BOARD.md`.
- [ ] Explicit gate: Stop after Cart verification. Do NOT begin Checkout.
