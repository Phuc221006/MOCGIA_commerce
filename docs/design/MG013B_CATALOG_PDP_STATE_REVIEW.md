# MG-013B Catalog & Product Detail UI / UX State Review

**Owner:** UI / UX Designer (Review Lead / Antigravity)  
**Date:** 2026-11-17  
**Status:** DESIGN VERIFICATION COMPLETE — NO REDESIGN REQUIRED  
**SRS Reference:** FR-SRH-04..07, FR-PDP-01..03, FR-CAT-03..05, FE-02, FE-03, NFR-A11Y-01..05, NFR-UX-01..04  
**Design Authority:** [PREMIUM_DESIGN_SYSTEM.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/PREMIUM_DESIGN_SYSTEM.md), [CATALOG_PRODUCT_DETAIL_DESIGN.md](file:///C:/Users/pkppx/OneDrive/Documents/mocgia-commerce/docs/design/CATALOG_PRODUCT_DETAIL_DESIGN.md)

---

## 1. Executive Summary & Design Decision

Antigravity UI/UX has conducted a comprehensive usability and state audit of the existing Next.js Catalog (`/catalog`) and Product Detail (`/products/[slug]`) screens.

> [!IMPORTANT]
> **No Visual Redesign Required**:
> The approved Mộc Gia Quiet Luxury & Japandi Editorial design system (Paper `#FBF9F4`, Ivory `#F5F1E9`, Ink `#262921`, Walnut `#6B4E3B`, Line `#D6CFC3`, Georgia/Serif display typography, 12-column editorial grid, and mobile filter dialog) **remains fully sound, responsive, and accessible**. No visual redesign is justified or authorized.
> 
> However, because the current frontend components directly consume hardcoded client fixtures (`frontend/src/lib/catalog.ts`), the presentation layer requires specific **state-handling enhancements** when Codex wires the screens to the live Spring Boot API.

---

## 2. Review of the 5 Backend-Driven States

```
+---------------------------------------------------------------------------------------------------+
| State 1: PRICE UNAVAILABLE                                                                        |
| [Catalog Card]: Displays "Chưa có giá" in place of numeric price. No false 0₫ or strikethrough.   |
| [PDP]: Shows warning notice: "Chưa có giá niêm yết cho phiên bản này." CTA button disabled.       |
+---------------------------------------------------------------------------------------------------+
| State 2: OUT OF STOCK (ATP = 0)                                                                   |
| [Catalog Card]: Muted badge "Tạm hết hàng". Variant remains visible.                              |
| [PDP]: Qualitative indicator "Tạm hết hàng". Stepper and "Thêm vào giỏ" button disabled.          |
+---------------------------------------------------------------------------------------------------+
| State 3: UNAVAILABLE SKU (Invalid Variant Combination)                                            |
| [PDP URL with ?sku=INVALID]: Banner "Phiên bản không khả dụng. Vui lòng chọn phiên bản khác."    |
| Selected SKU reset to null; gallery retains default product media; checkout disabled.             |
+---------------------------------------------------------------------------------------------------+
| State 4: NO SEARCH / FILTER RESULTS                                                              |
| [Catalog Grid]: Editorial empty state: "Không tìm thấy sản phẩm phù hợp với bộ lọc."             |
| Active filter chips displayed with individual removal tags; link "Xóa tất cả bộ lọc".             |
+---------------------------------------------------------------------------------------------------+
| State 5: API ERROR / NETWORK FAILURE                                                              |
| [Catalog & PDP]: Clean alert panel (.auth-alert): "Không thể tải dữ liệu sản phẩm từ máy chủ."    |
| User filters and URL query parameters strictly preserved; clear "Thử lại" action button.         |
+---------------------------------------------------------------------------------------------------+
```

### 2.1 Detailed State Mapping & Integration Matrix

| State | Existing Mock Fixture Evidence | Live Backend-Driven API Requirement | Usability & A11y Recommendation |
|---|---|---|---|
| **1. Price Unavailable** | Catalog card renders `"Chưa có giá"` when `sku.price` is `null` (`catalog/page.tsx:48`). PDP shows missing price text (`products/[slug]/page.tsx:26`). | When backend returns `price: null` and `priceStatus: "unavailable"`, display the same quiet label. Never display `0₫` or fallback to fixture values. | Ensure purchase action is disabled (`disabled` attribute and `aria-disabled="true"`). |
| **2. Out of Stock** | Fixture `out_of_stock` maps to label `"Tạm hết (minh họa)"` (`lib/catalog.ts:28`). Purchase is disabled (`products/[slug]/page.tsx:29`). | Map backend qualitative availability `out_of_stock` directly. Variant options remain clickable so the customer can check availability of other variants. | Do not display raw integer stock numbers. Announce status via `aria-live="polite"`. |
| **3. Unavailable SKU** | Invalid SKU query sets `selectionNotice` and resets selected SKU (`products/[slug]/page.tsx:18-26`). | When server returns `selectedSkuId: null` and `selectionNotice: "SKU_UNAVAILABLE"`, render clear notice and prompt option selection. | Prevent automatic silent fallback to another variant; require conscious customer choice. |
| **4. No Results** | Catalog distinguishes between "không có sản phẩm nào" (empty catalog) and "không tìm thấy sản phẩm phù hợp" (`catalog/page.tsx:48`). | Preserve search query `q` and applied filter chips in URL state. Offer a single click "Xóa bộ lọc" (`Clear filters`). | Move keyboard focus to the search result heading when filters update. |
| **5. API Error** | **Absent in prototype**; prototype assumes synchronous local fixture reads. | When API returns `500`, `503`, or network drops, render `.auth-alert` panel with friendly Vietnamese error copy and "Thử lại" button. | Do not wipe out selected filter state on error. Preserve URL parameters. |
| **6. Loading State** | **Absent in prototype**; no asynchronous delay modeled. | Implement React Suspense or `loading.tsx` with calm skeleton cards (`#F5F1E9`) matching card grid dimensions. | Enforce `@media (prefers-reduced-motion: reduce)` to disable shimmering pulses. |

---

## 3. Usability Audit & Minor Defect Remediations

The audit identified five minor technical implementation gaps in the existing prototype code to be corrected by Codex during API wiring:

1. **Number Precision in Money Formatting (`frontend/src/lib/catalog.ts:29`)**:
   - *Current Code*: `formatPrice = (price: string) => `${new Intl.NumberFormat("vi-VN").format(Number(price))} ₫``
   - *Defect*: `Number(price)` risks IEEE-754 floating point precision loss on large 64-bit integer values.
   - *Correction*: Parse via `BigInt(price)` or format directly from server-formatted money strings.
2. **Missing Media Fallback (`frontend/src/app/products/[slug]/page.tsx:20`)**:
   - *Current Code*: Assumes `product.skus[0].media[0]` always exists.
   - *Defect*: If a backend SKU has an empty image array, the page will crash with a `TypeError`.
   - *Correction*: Provide a quiet, branded placeholder image (1:1 ivory surface with Mộc Gia watermark) when media is empty.
3. **Multi-Attribute Variant Matrix (`frontend/src/app/products/[slug]/page.tsx:27`)**:
   - *Current Code*: Prototype selects SKU solely based on `color`.
   - *Defect*: Real furniture SKUs combine multiple dimensions (e.g. Color, Material, Dimensions).
   - *Correction*: Support compound variant selectors (e.g. Color chips + Material dropdown + Size options) that resolve deterministically against available SKU tuples.
4. **Skip-Link Target on Error Recovery (`frontend/src/app/catalog/page.tsx:34`)**:
   - *Current Code*: The invalid query recovery layout omitted the `#main-content` skip target.
   - *Correction*: Ensure all error, empty, and normal branches retain `<main id="main-content">` for keyboard accessibility.

---

## 4. Responsive & Viewport Verification

- **Desktop (1440px)**: 12-column grid layout with sticky left filter drawer (280px) and 3-column product card grid.
- **Mobile (390px & 320px)**:
  - Catalog collapses to a clean 1-column or 2-column compact grid.
  - Filter drawer transitions into a full-screen modal dialog triggered by an accessible "Bộ lọc" button (`44×44px` touch target).
  - PDP stacks media gallery above product details; variant option pills wrap cleanly without horizontal scroll clipping.

---

## 5. UI/UX Gate Decision

The UI/UX design is **APPROVED for backend API integration**. No visual overhaul is permitted. Codex will wire the approved layouts directly to the `/api/v1/products` endpoints and resolve the four identified technical state gaps.
