# MG-015 Cart UI / UX Specification

**Owner:** UI / UX Designer (Review Lead)  
**Date:** 2026-11-17  
**Status:** SPECIFICATION COMPLETE FOR CODEX IMPLEMENTATION  
**SRS Reference:** FE-04, NFR-UX-01..04, NFR-A11Y-01..05, FR-CAR-01..09  
**Design Authority:** [PREMIUM_DESIGN_SYSTEM.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/PREMIUM_DESIGN_SYSTEM.md), [CART_CHECKOUT_UI_PREPARATION.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/CART_CHECKOUT_UI_PREPARATION.md)

---

## 1. Visual Language & Editorial Hierarchy

The `/cart` page embodies the **Mộc Gia Quiet Luxury & Japandi Editorial** design system:
- **Serenity & Clarity Over Commercial Aggression**: No ticking countdown timers, no artificial scarcity banners, no flashing coupons, and no distracting decorative animations.
- **Palette Tokens**:
  - Background (Paper): `#FBF9F4`
  - Read-only / Neutral Surface (Ivory): `#F5F1E9`
  - Primary Text & Buttons (Ink): `#262921`
  - Editorial Accents & Links (Walnut): `#6B4E3B`
  - Subtle Rules & Dividers (Line): `#D6CFC3`
  - Secondary / Muted Text: `#615D54`
  - Warning / Alert: `#9C4733`
  - Confirmation / Success: `#3B6B4E`
- **Typography**:
  - Page Title: Georgia / Serif H1 (`Giỏ hàng`), 32px desktop / 26px mobile, tracking tight.
  - Item Titles: Serif or Medium Sans (`18px`), paired with 13px uppercase kicker option tags (e.g. `GỖ ÓC CHÓ / SIZE M`).
  - Monetary Values: Clean, tabular numerals formatted with Vietnamese currency notation (`11.900.000₫`), bold ink for totals, muted strike-through for updated prior prices.
  - Controls: 44×44px minimum touch targets, 16px minimum font size on form controls to prevent automatic iOS safari viewport zooming.

---

## 2. Spatial Composition & Responsive Layout

```
Desktop (1440px Grid):
+-------------------------------------------------------------------------------+
| Header & Navigation (Logo, Search, Cart Icon Badge [2], Account)              |
+-------------------------------------------------------------------------------+
| Breadcrumb: Trang chủ / Giỏ hàng                                              |
| H1: Giỏ hàng (2 sản phẩm)                                                     |
+----------------------------------------------------+--------------------------+
| Column 1 (8 cols - Cart Items & Dynamic Notices)   | Column 2 (4 cols - Order |
|                                                    | Summary Sticky Card)     |
| [Alert: Bàn trà Chubu đã giảm 600.000₫]            |                          |
| -------------------------------------------------- | Tóm tắt đơn hàng        |
| [Thumb] Bàn trà tròn Chubu           11.900.000₫   | Tạm tính:    23.800.000₫ |
|         Gỗ óc chó / Size M           Line: 23.8M   | Vận chuyển:   Tính ở bước|
|         [- 2 +]  |  Xóa                            |               thanh toán |
| -------------------------------------------------- | Giảm giá:             0₫ |
| [Thumb] Ghế tựa thư giãn Mộc          8.500.000₫   | ------------------------ |
|         Vải thô mộc / Chân sồi       Line: 8.5M    | Tổng cộng:   32.300.000₫ |
|         [- 1 +]  |  Xóa                            |                          |
|                                                    | [ TIẾP TỤC ĐẶT HÀNG ]    |
| [ Mã ưu đãi / Voucher ] [ Áp dụng ]                |                          |
+----------------------------------------------------+--------------------------+
| Footer: Mộc Gia Craftsmanship Guarantee & Policy                              |
+-------------------------------------------------------------------------------+

Mobile (390px / 320px Viewport):
+-----------------------------------------+
| Mobile Header & Hamburger Menu  [Cart 2]|
+-----------------------------------------+
| H1: Giỏ hàng (2)                        |
| [Notice Banner: Giá cập nhật]           |
| --------------------------------------- |
| [Thumb 80px] Bàn trà tròn Chubu         |
|              11.900.000₫                |
|              Gỗ óc chó / Size M         |
|              [- 2 +]       [Xóa]        |
| --------------------------------------- |
| [Thumb 80px] Ghế tựa thư giãn Mộc       |
|              8.500.000₫                 |
|              [- 1 +]       [Xóa]        |
| --------------------------------------- |
| [ Mã ưu đãi: [Nhập mã] [Áp dụng] ]     |
| --------------------------------------- |
| Tóm tắt chi phí                         |
| Tạm tính:                   23.800.000₫ |
| Vận chuyển:           Tính ở bước sau   |
| Tổng cộng:                  32.300.000₫ |
|                                         |
| [       TIẾP TỤC ĐẶT HÀNG (54px)      ] |
+-----------------------------------------+
```

### 2.1 Desktop Layout (1440px)
- Max-width container: `1400px` centered with `56px` side padding.
- 12-column CSS grid split into `8 cols` (left: item lines, inline notices, voucher disclosure) and `4 cols` (right: order summary).
- The order summary sticks naturally within its grid track (`position: sticky; top: 100px;`) and halts above the page footer.

### 2.2 Mobile Layout (390px & 320px)
- Fluid single column with `20px` gutters (`16px` at 320px).
- Item thumbnails are constrained to `80×80px` (or `72×72px` on 320px).
- Quantity stepper and "Xóa" text button are arranged in a horizontal sub-row with generous spacing to avoid mis-taps.
- Order summary is positioned directly underneath item lines; sticky bottom CTA bar is strictly optional and must never obscure content or open focus rings.

---

## 3. Comprehensive UI State Specifications

### 3.1 State 1: Empty Cart
- **Visual Presentation**:
  - Centralized, calm editorial block.
  - Empty container graphic (subtle 1px architectural outline of a chair/table or minimal shopping bag, `#D6CFC3`).
  - Headline: "Giỏ hàng của bạn đang trống" (Serif 24px).
  - Subtext: "Hãy dành một khoảng lặng để khám phá những món đồ gỗ thủ công mang lại sự an yên cho không gian sống."
  - Primary Action: "Khám phá bộ sưu tập" (`54px` height, Ink background, links to `/catalog`).
- **Accessibility**: Heading is semantic `<h1>`, focus is directed to the primary CTA.

### 3.2 State 2: Populated Cart
- **Line Item Anatomy**:
  1. **Thumbnail**: 1:1 square ratio with subtle border rule `#D6CFC3`, lazy loaded with alt text `Hình ảnh [tên sản phẩm]`.
  2. **Product & Options**: Product title as a clickable link (`/products/[slug]`), followed by muted option tags (Color, Material, Dimensions).
  3. **Unit & Line Price**: Unit price formatted in VND. When quantity > 1, line subtotal is clearly displayed.
  4. **Quantity Stepper**:
     - `[-]` button (disabled at quantity 1), `[Number]` display (16px), `[+]` button (disabled at maximum stock/limit).
     - Each button is 44×44px hit-box with centered 16px symbol.
  5. **Remove Action**: Minimal text button with underline on hover ("Xóa"), labeled with `aria-label="Xóa [Tên sản phẩm] khỏi giỏ hàng"`.
- **Order Summary Anatomy**:
  - Subtotal (Tạm tính).
  - Shipping & Installation estimate note ("Tính toán cụ thể tại bước thanh toán").
  - Voucher discount (if applied).
  - Final Total (Tổng thanh toán).
  - Primary button: "Tiến hành đặt hàng" (`54px`, Ink button, hover Walnut).

### 3.3 State 3: Loading State
- **Initial Load**:
  - Subtle skeleton placeholder cards matching line item dimensions with a calm 1.5s pulse animation (background `#F5F1E9`).
- **Mutation In-Flight**:
  - Affected quantity stepper reduces opacity to 60%, shows small inline spinner or `cursor: wait`.
  - Order summary numbers dim slightly until new server totals are received.
  - `role="status"` announces "Đang cập nhật giỏ hàng..." to screen readers.

### 3.4 State 4: Update Quantity State
- **Micro-Interaction**:
  - Tapping `+` or `-` invokes instantaneous optimistic UI increment/decrement.
  - Debounced (300ms) or immediate PATCH request sent to backend.
  - If server accepts: totals update with a subtle 120ms fade in numbers.
  - If server rejects (e.g., requested quantity exceeds stock ATP): quantity reverts to previous valid value, and an inline toast/banner announces: "Rất tiếc, sản phẩm này chỉ còn lại [N] món trong kho." Focus remains pinned to the stepper.

### 3.5 State 5: Remove Item State
- **Micro-Interaction**:
  - Clicking "Xóa" initiates an immediate non-blocking confirmation or immediate mutation with undo capability.
  - The line item thumbnail and text fade to opacity 0 over `160ms` (`cubic-bezier(.22,.61,.36,1)`).
  - Item collapses vertically, and remaining items reflow smoothly.
  - Focus is transferred gracefully to the next item line in the list, or to the Cart heading if no items remain.
  - No dramatic slide-out or celebratory animations.

### 3.6 State 6: Price Changed State (`FR-CAR-04`)
- **Visual Presentation**:
  - An editorial notice box appears at the top of the cart and directly above the affected line item.
  - Palette: Walnut border (`#6B4E3B`) with ivory background (`#F5F1E9`).
  - Copy: "Giá của **[Tên sản phẩm]** đã thay đổi từ **[Giá cũ]** thành **[Giá mới]** theo cập nhật mới nhất từ xưởng Mộc Gia."
  - The line item displays the old price struck through in muted gray (`#615D54`) with the new price highlighted in Walnut bold.
  - Order summary recalculates and presents a badge: `Giá đã được cập nhật`.
  - Shopper must review before checkout; no stealth price changes.

### 3.7 State 7: Unavailable SKU / Out-of-Stock State
- **Visual Presentation**:
  - The affected line item becomes visually muted (opacity 50%).
  - The quantity stepper is disabled.
  - A prominent status badge sits beside the title:
    - If ATP = 0: `[Tạm hết hàng]` (Badge border `#9C4733`, text `#9C4733`).
    - If discontinued: `[Ngừng kinh doanh]`.
  - Actions available: "Xóa khỏi giỏ" or "Lưu vào danh sách yêu thích" (Wishlist).
  - The primary Checkout button in the summary is disabled or turns into a warning state:
    - Button text: "Vui lòng cập nhật giỏ hàng".
    - Explanatory copy below: "Có sản phẩm tạm hết hàng trong giỏ. Vui lòng xóa sản phẩm này để tiếp tục đặt hàng."

### 3.8 State 8: API Error State
- **Visual Presentation**:
  - A clean alert panel (`.auth-alert`) at the top of the Cart page with `role="alert"`.
  - Red accent border (`#9C4733`) and calm ivory background.
  - Copy: "Hệ thống chưa thể cập nhật giỏ hàng lúc này. Vui lòng kiểm tra lại kết nối và bấm 'Thử lại'."
  - Action: "Thử lại" button restores last verified state. Input data is never wiped.

---

## 4. Motion & Micro-Interactions Specification

In accordance with [ANIMATION_SPECIFICATION.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/ANIMATION_SPECIFICATION.md):
- **Stepper Click Feedback**: Scale `0.97` for `100ms`, returning to `1.0`.
- **Item Removal Fade**: Opacity transition `1.0 -> 0.0` over `160ms`, max height collapses over `200ms` with ease `cubic-bezier(.22,.61,.36,1)`.
- **Notice Mount**: Subtle 4px vertical slide with 200ms fade.
- **Strict Reduced Motion**:
  ```css
  @media (prefers-reduced-motion: reduce) {
    .cart-item,
    .cart-notice,
    .cart-summary,
    .cart-stepper button {
      animation: none !important;
      transition: none !important;
    }
  }
  ```
  All DOM additions, updates, and removals execute instantaneously with zero motion delay.

---

## 5. Accessibility & Semantic Checklist (WCAG 2.1 AA)

1. **Semantic Structure**: `<main id="main-content">`, `<h1>Giỏ hàng</h1>`, `<section aria-label="Danh sách sản phẩm">`, `<aside aria-label="Tóm tắt đơn hàng">`.
2. **Keyboard Navigation**:
   - Tab order matches natural visual flow: Item links -> Steppers -> Remove buttons -> Voucher input -> Checkout button.
   - Stepper is operable via `Enter`, `Space`, or Arrow keys (`Up`/`Down`).
3. **Live Regions**:
   - `aria-live="polite"` announces subtotal changes and quantity adjustments.
   - `role="alert"` announces out-of-stock and price-change notices.
4. **Contrast & Sizing**:
   - All text achieves at least `4.5:1` contrast against background (`#FBF9F4`).
   - Touch targets for mobile steppers and remove buttons are minimum `44×44px`.
