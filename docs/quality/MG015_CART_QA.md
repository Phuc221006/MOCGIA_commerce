# MG-015 Cart QA Test Plan & Security Review

**Owner:** QA / Security (Review Lead)  
**Date:** 2026-11-17  
**Status:** TEST PLAN & SECURITY REVIEW SPECIFIED FOR CODEX IMPLEMENTATION  
**SRS Reference:** FR-CAR-01..10, BR-CAR-01, BR-PRC-01..02, BR-INV-01..04, NFR-SEC-01..16, NFR-A11Y-01..05, ASVS 5.0 L2  
**Coordination Authority:** [TASK_BOARD.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/TASK_BOARD.md), [DECISIONS.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/coordination/DECISIONS.md)

---

## 1. Test Architecture & Coverage Strategy

The test plan for **MG-015 (Cart & Server-side Pricing Revalidation)** enforces zero-trust validation across API, business logic, persistence, and the Next.js presentation layer.

```
+-----------------------------------------------------------------------------------+
| Next.js Storefront E2E & Visual Regression Layer (agent-browser / Chrome 157)     |
| - /cart render, responsive 390px/320px/1440px, stepper clicks, removal, notices   |
+-----------------------------------------------------------------------------------+
| Spring Boot WebMvc Controller Security Tests (MockMvc)                            |
| - Cookie extraction, CSRF enforcement, parameter validation, rate limits          |
+-----------------------------------------------------------------------------------+
| Domain Service & Repricing Integration Tests (JUnit 5 / AssertJ / PostgreSQL)     |
| - Server repricing, ATP calculations, merge logic, inventory drift verification    |
+-----------------------------------------------------------------------------------+
| Automated Accessibility (Axe Core 4.10 / WCAG 2.1 AA)                            |
| - Keyboard traversal, ARIA live regions, contrast, touch targets                  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Comprehensive Test Case Matrix

| Test Case ID | Test Category | Objective | Preconditions | Execution Steps | Expected Result | Severity on Failure |
|---|---|---|---|---|---|---|
| **TC-CART-01** | **Isolation** | Guest cart isolation between separate sessions | Guest A has Cart A (`MG_CART_A`) with 2 items | Guest B makes `GET /api/v1/cart` using `MG_CART_B` or attempts to mutate Cart A's item ID | Guest B receives only Cart B items; cannot view or modify Cart A items (`404` or `403`) | **Critical** |
| **TC-CART-02** | **Isolation** | Authenticated cart isolation between users | User 1 logged in with Bearer Token 1; User 2 logged in with Token 2 | User 2 calls `GET /api/v1/cart` or `DELETE /api/v1/cart/items/{itemId1}` | User 2 cannot access or mutate User 1's cart; mutations rejected with `404 NOT_FOUND` | **Critical** |
| **TC-CART-03** | **Security** | Client price tampering resistance | Active SKU price in DB = 11.900.000₫ | Client sends `POST /api/v1/cart/items` with payload `{ sku_id: "...", quantity: 1, unit_price: 1000 }` | Server ignores client price; item added with `unit_price: 11900000` | **Critical** |
| **TC-CART-04** | **Validation** | Rejection of invalid quantities | Active cart exists | Submit `PATCH /items/{id}` with `quantity = 0`, `-5`, `9999`, `1.5`, `"abc"` | Server returns `400 BAD_REQUEST` with validation error; cart quantity remains unchanged | **Medium** |
| **TC-CART-05** | **Validation** | Rejection of invalid / unpublished SKUs | Active cart exists | Submit `POST /items` with non-existent UUID or unpublished SKU | Server returns `404 NOT_FOUND` or `400 BAD_REQUEST`; cart remains intact | **Medium** |
| **TC-CART-06** | **Repricing** | Stale price detection & revalidation | Cart contains SKU at 12.500.000₫ | DB administrator updates `sku_price` to 11.900.000₫; client calls `GET /api/v1/cart` | Server calculates subtotal at 11.9M; returns `PRICE_UPDATED` notice with old/new prices | **High** |
| **TC-CART-07** | **Availability** | Out-of-stock SKU handling & checkout blocking | Cart contains SKU with 2 units | Inventory updated so `on_hand = 0` (ATP = 0); client fetches cart | Item status mapped to `OUT_OF_STOCK`; `can_checkout = false`; checkout CTA disabled | **High** |
| **TC-CART-08** | **Merge** | Guest-to-user cart merge upon sign-in | Guest has SKU A (qty 2); User has SKU A (qty 1) and SKU B (qty 3) | Call `POST /api/v1/cart/merge` with User Bearer JWT + `MG_CART` cookie | Merged cart contains SKU A (qty 3) and SKU B (qty 3); `MG_CART` marked `MERGED` | **High** |
| **TC-CART-09** | **Merge** | Repeated merge replay protection | Cart merge already completed in TC-CART-08 | Resend `POST /api/v1/cart/merge` with identical parameters | Merged cart returned without duplicating quantities or adding redundant lines | **High** |
| **TC-CART-10** | **Inventory** | Verification of zero inventory drift | Initial DB ATP for SKU = 10 | Execute 100 add-to-cart, quantity changes, and removals | Database query on `inventory_item` shows `on_hand`, `reserved`, and `blocked` unchanged (ATP = 10) | **Critical** |
| **TC-CART-11** | **CSRF** | CSRF double-submit enforcement | Guest or user cookie session active | Send `POST /api/v1/cart/items` without `X-XSRF-TOKEN` header | Request rejected with `403 FORBIDDEN` | **High** |
| **TC-CART-12** | **A11y** | Automated accessibility audit (Axe Core) | Cart page in settled empty and populated states | Run Axe Core 4.10 audit on `/cart` | **0 violations** detected | **Medium** |
| **TC-CART-13** | **Responsive** | Mobile layout reflow without horizontal scroll | Viewport set to 390×844 and 320×812 | Inspect layout width, steppers, and order summary | `document.scrollWidth <= viewport.width`; all touch targets >= 44×44px | **Medium** |

---

## 3. Security Threat Modeling & Vulnerability Review (ASVS 5.0 L2)

### 3.1 IDOR / BOLA (Insecure Direct Object References)
- **Vulnerability Profile:** An attacker guesses or enumerates a `cart_item_id` and calls `PATCH /api/v1/cart/items/{id}` or `DELETE /api/v1/cart/items/{id}` to modify or delete another customer's selections.
- **Enforced Defense:**
  - Database queries MUST ALWAYS constrain item mutations by the parent cart and the session owner:
    ```sql
    -- For authenticated user
    UPDATE cart_item ci
    SET quantity = :qty, updated_at = NOW()
    FROM cart c
    WHERE ci.id = :itemId AND ci.cart_id = c.id AND c.user_id = :userId;

    -- For guest cart
    UPDATE cart_item ci
    SET quantity = :qty, updated_at = NOW()
    FROM cart c
    WHERE ci.id = :itemId AND ci.cart_id = c.id AND c.guest_token_hash = :tokenHash;
    ```
  - If 0 rows are affected, return `404 NOT_FOUND` rather than disclosing item existence.
- **Severity:** **Critical** (Mitigated by design).

### 3.2 Guest Token Hijacking & Brute Force
- **Vulnerability Profile:** If guest cart tokens have low entropy (e.g., sequential integer IDs or predictable timestamps), an attacker can easily scrape competitors' carts or tamper with items.
- **Enforced Defense:**
  - Tokens MUST be generated using `java.security.SecureRandom` (at least 128 bits of entropy / UUIDv4).
  - Database stores only the lowercase SHA-256 hex digest (`guest_token_hash`).
  - Cookie attributes: `HttpOnly` (inaccessible to JavaScript XSS), `SameSite=Lax` (protected against cross-site POSTs), `Secure` (forced in staging/production), Path restricted to `/api/v1/cart`.
- **Severity:** **High** (Mitigated by design).

### 3.3 Cart Stuffing & Resource Exhaustion (DoS)
- **Vulnerability Profile:** Malicious bots flood `/api/v1/cart/items` with thousands of distinct SKUs, filling database storage and slowing down cart calculation queries.
- **Enforced Defense:**
  - Limit total distinct items per cart: **Max 50 items**.
  - Limit maximum quantity per line: **Max 10 units**.
  - Enforce per-IP and per-session rate limits: Max 60 cart mutations per minute.
- **Severity:** **Medium** (Mitigated by design).

---

## 4. Severity Classification & Risk Assessment

| Finding / Risk Description | Severity Rating | Mitigation Strategy | Ownership |
|---|---|---|---|
| **Cross-User Cart Tampering (IDOR)** | **Critical** | Dual-predicate SQL scoping (`WHERE cart_id = ... AND user_id = ...`). Covered by negative tests. | Codex (Backend) |
| **Client-Side Price Manipulation** | **Critical** | Server completely ignores any price payload; queries authoritative DB price tables only. | Codex (Backend) |
| **Premature Stock Reservation** | **Critical** | Enforce zero inventory mutation during cart lifecycle. Stock holds occur only during Checkout step. | Codex (Backend) |
| **Predictable Guest Cart Tokens** | **High** | UUIDv4 / 32-byte secure random tokens with SHA-256 hashed storage. | Codex (Backend) |
| **Cart Merge Race Conditions** | **High** | Use pessimistic row locks (`SELECT ... FOR UPDATE`) during the merge transaction. | Codex (Backend) |
| **Stale Price Misrepresentation** | **High** | Immediate server revalidation on every fetch and checkout initiation; prominent visual notices. | Codex (Frontend & Backend) |
| **Unbounded Cart Size (DoS)** | **Medium** | Enforce Jakarta Validation annotations (`@Max(10)`, max 50 lines). | Codex (Backend) |
| **Mobile Touch Target Violations** | **Medium** | Enforce 44×44px hit-boxes on quantity steppers and remove actions. | Codex (Frontend) |

---

## 5. Verification Checklist for Codex Handoff

Before marking MG-015 ready for Antigravity review, Codex must verify:
1. `.\mvnw.cmd test` passes all cart controller, service, repricing, and merge test cases.
2. `npm run lint` and `npm run build` pass with `/cart` fully integrated.
3. Database migration `V4__cart_foundation.sql` (or next sequential schema version after V2/V3) applies cleanly against PostgreSQL.
4. E2E browser verification confirms:
   - Adding, modifying quantity, and removing items in both guest and signed-in modes.
   - Merging guest cart into an authenticated account upon login.
   - Price change notification display and out-of-stock disabling.
   - 0 Axe Core accessibility violations on `/cart`.
