# MG-014 authentication and account UI design

Owner: UI/UX, implemented by Frontend. Date: 2026-11-13. Status: IMPLEMENTED FOR USER REVIEW. SRS v1.0 remains PENDING APPROVAL. The visual direction is the approved premium/minimal/quiet-luxury Mộc Gia system, not a new brand.

Sources: `../design/PREMIUM_DESIGN_SYSTEM.md`, `../design/ANIMATION_SPECIFICATION.md`, `../design/COMPONENT_GUIDELINES.md`, `../SRS/SRS_Thuong_mai_dien_tu_Noi_that_Moc_Gia_v1.0.docx` FE-03 and NFR-A11Y, and the implemented routes under `frontend/src/app/(customer)/`.

## Routes

| Route | Page component | Purpose |
|---|---|---|
| `/login` | `AuthForm page="login"` | Email/password sign-in. |
| `/register` | `AuthForm page="register"` | Create account with name, email, password, confirmation. |
| `/forgot-password` | `AuthForm page="forgot-password"` | Request a reset token. |
| `/reset-password` | `AuthForm page="reset-password"` | Enter token + new password. |
| `/verify-email` | `AuthForm page="verify-email"` | Enter the verification token. |
| `/account` | `AccountPage section="overview"` | Account overview and quick links. |
| `/account/profile` | `AccountPage section="profile"` | Edit name, phone, birth date; email read-only. |
| `/account/addresses` | `AccountPage section="addresses"` | Address list, create, edit, delete, default. |
| `/account/orders` | `AccountPage section="orders"` | Honest empty-state placeholder; no fabricated orders. |

All routes live in the `(customer)` route group with a shared header, skip link and footer. Each page exports its own `metadata` title and description.

## Visual language

- **Palette:** paper `#FBF9F4` page surface, ivory `#F5F1E9` read-only/secondary surfaces, ink `#262921` primary text and primary buttons, walnut `#6B4E3B` eyebrows/links/accent, muted `#615D54` secondary text, line `#D6CFC3` dividers.
- **Typography:** serif display for page titles (Georgia fallback stack), compact uppercase kickers with wide letter spacing, 12–16px UI text. No remote font dependency.
- **Shape:** square controls, 1px rules, no rounded cards, gradients or drop shadows. The form panel is separated by a top rule rather than a box.
- **Layout:** two-column editorial split on desktop — narrative side + form panel; single column on mobile. Account pages use a 230px side navigation and a content column capped near 760px.
- **Copy:** quiet, direct Vietnamese. No exclamation marks, no urgency, no false claims about orders, delivery or pricing.

## Component specification

### Auth shell

- `main.auth-main` with a shared skip link target `#main-content`.
- `.auth-side`: kicker `MỘC GIA / ACCOUNT`, serif H1, one-sentence intro, and a serif signature line pinned to the bottom on desktop (`Một khoảng yên, dễ trở về.`).
- `.auth-panel`: top rule, contextual kicker, form, submit, and a switch link to the opposite auth route.
- At ≤700px the side note is hidden, the grid collapses, and page padding reduces to 55px/80px.

### Form controls

- Labels sit above inputs; required inputs use native `required`, email uses `type=email`, passwords use `type=password` with `autocomplete="current-password"` or `new-password`.
- Inputs are 50px high, 1px border `#b7afa2`, transparent background, 16px text to avoid mobile zoom.
- Focus changes the border to walnut; the global focus ring remains available for keyboard users.
- Invalid inputs get `aria-invalid="true"`, `aria-describedby` pointing at the field message, and an error border `#9c4733`.
- Field errors use `.auth-field-error` and are rendered immediately below the field.
- Read-only email uses the ivory surface and muted text.

### Feedback and loading

- `.auth-alert` (error) and `.auth-success` (status) are coloured, rule-marked panels with a short 200ms fade/slide.
- Submit buttons are full-width, 54px high, ink background, paper text, walnut on hover. While pending they are disabled, reduce opacity, use `cursor: wait`, and the label becomes `Đang xử lý.`
- The password strength hint is an `aria-live="polite"` line. It communicates the 12–72 UTF-8 byte rule, then `Mạnh` when the password is at least 16 characters with a digit and a symbol; otherwise it suggests adding those without blocking submission.
- The dev-token panel (`.auth-dev`) is visually distinct, labelled as a development-only test code, and offers a direct link to the matching verify/reset page. It appears only when the API returns a local-profile token.

### Account shell

- Header block: kicker, serif H1, one supporting sentence.
- Left navigation: Tổng quan, Thông tin cá nhân, Sổ địa chỉ, Đơn hàng, plus a logout button. The active item uses `aria-current="page"`, ink text and an ink underline.
- Overview: greeting by name, short explanation, two large quick links.
- Profile: name, read-only email, phone, birth date; single `Lưu thay đổi` action.
- Addresses: `+ Thêm địa chỉ`, address entries with recipient, default badge, phone and joined address lines, plus `Chỉnh sửa`/`Xóa`. The editor is an inline form below the list. Empty state says no address has been saved.
- Orders: honest placeholder (`Chưa có thông tin đơn hàng`) and a link back to the catalog. No fake order rows.
- Mobile: navigation becomes a two-column grid; address entries stack vertically; the header account link is hidden because the account link is present in the mobile menu.

## Motion

- Mount: `.auth-side`, `.auth-panel`, `.account-heading`, `.account-layout` fade and translate 10px over 420ms with `cubic-bezier(.22,.61,.36,1)`; the panel/layout is delayed 60ms.
- Feedback panels fade/slide 4px over 200ms.
- Button colour transitions run 180ms.
- No parallax, floating labels, typewriter effects or decorative auth animation.
- `@media (prefers-reduced-motion: reduce)` sets `animation: none` on all auth/account mount and feedback elements and removes the button transition. Content is visible from first paint; nothing waits for motion.

## States

| State | Presentation |
|---|---|
| Initial | Form/account content visible; no skeleton-only auth screen. |
| Loading account | `Đang tải thông tin.` with `role="status"`. |
| Submitting | Disabled button + `Đang xử lý.`/`Đang lưu.` label. |
| Field error | Inline message below the input, red border, `aria-invalid`. |
| Request error | `.auth-alert` with `role="alert"` and a Vietnamese mapped message. |
| Success | `.auth-success` with `role="status"`. |
| Session expired | Refresh attempt, then redirect to `/login`; the account page never shows fabricated data. |
| Empty addresses | Plain sentence, no fake rows. |
| Empty orders | Honest placeholder, no invented order history. |
| Dev token | Labelled development panel with the raw code and a route link. |

## Accessibility

- One `h1` per page; semantic `main`, `nav`, `section`, `form`, `label` and `button` elements.
- Skip link to `#main-content`.
- Named navigation landmarks (`aria-label="Điều hướng chính"`, `aria-label="Tài khoản"`).
- Visible focus; all actions keyboard-operable; Escape closes the mobile menu and restores focus.
- `aria-current="page"` on the active account section.
- Live regions for loading, success and password guidance; alerts for errors.
- Touch targets: primary actions are 54px and account navigation rows 49px. Dense secondary text links were spaced but not individually measured against 44px.
- Layout verified at 390×844 with no horizontal overflow; design supports 320px and 200% zoom by fluid widths and single-column collapse, though only 390px was browser-checked in MG-014.
- Colour is never the only indicator: errors also have text and a border; the default address also has a text badge.

## Content and security UX

- Login failure copy is generic (`Email hoặc mật khẩu chưa đúng.`) to avoid account enumeration.
- Forgot-password copy is deliberately conditional (`Nếu email đã đăng ký...`) and the page never confirms existence.
- Verification copy explains that the email must be confirmed before sign-in.
- Password guidance avoids promising absolute security and never displays the password.
- No access token, refresh token or password is written to browser storage. A page reload re-establishes the session via the HttpOnly refresh cookie; failure routes to login.
- The development token panel must not be presented as production email delivery.

## Evidence and limits

Browser flows, axe results, responsive checks and computed reduced-motion styles are recorded in `../quality/MG014_AUTH_QA.md`. Screenshots: `../coordination/screenshots/mg014-login-mobile.png`, `mg014-account-desktop.png`, `mg014-addresses-desktop.png`, `mg014-addresses-mobile.png`.

Not verified here: human visual judgement of the screenshots, cross-browser rendering, real-device testing, 200% zoom, screen-reader sessions, and production email/reset delivery UX. Those remain QA/user review items, not completed claims.
