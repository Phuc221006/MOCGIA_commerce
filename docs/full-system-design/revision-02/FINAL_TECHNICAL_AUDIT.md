# MG-DOCS-004 — Independent Final Technical Audit

**Phạm vi:** `docs/full-system-design/revision-02/` đối chiếu với branch `docs/full-system-analysis`, commit tham chiếu `ee1af0dc12965829fe42ce0bc24fbbfc9e554ff0` và source/migration hiện có.

**Kết luận:** **FAIL — chưa đủ điều kiện FINAL PASS.** Có 8 lỗi tài liệu cần sửa. Không sửa business source code, migration, database, SRS hoặc triển khai tính năng trong audit này.

## 1. Phương pháp và phạm vi đã kiểm tra

- Đọc `ACTOR_AND_USE_CASE_CATALOG.md`, `USE_CASE_SPECIFICATIONS.md`, `REQUIREMENT_TRACEABILITY.md`, `UML_REVIEW_REPORT.md` và 12 sơ đồ Use Case (`UC-00A`, `UC-00B`, `UC-01`..`UC-10`) ở cả `.drawio` và `.svg`.
- Đối chiếu 31 Use Case hiện hành với controller/service/frontend/test; đối chiếu 13 Use Case dự kiến với trạng thái `PLANNED` và không gán API/source chưa tồn tại.
- Đối chiếu endpoint/method với các controller thực tế; trạng thái, retry, reservation, ownership và giới hạn tham số với service; tên bảng/cột với Flyway V1–V6.
- Sequence/Activity source of truth là `docs/full-system-design/uml/sequence/SEQ-01..14.*` và `uml/activity/ACT-01..09.*`.

## 2. Findings

### MG-DOCS-004-01 — P0 — Sai API và tiền/hậu điều kiện COD

- **File/vị trí:** `USE_CASE_SPECIFICATIONS.md:623-643`; `REQUIREMENT_TRACEABILITY.md:33,1111`; phần COD của `ACTOR_AND_USE_CASE_CATALOG.md`.
- **Sai:** UC-07.1 mô tả COD là thao tác thanh toán sau khi đơn đã tạo và tham chiếu `POST /api/v1/orders/{number}/payments`; tiền điều kiện yêu cầu đơn đã tạo/chọn COD; hậu điều kiện nói tạo bản ghi payment và chuyển trạng thái. Đây không phải flow thực tế.
- **Bằng chứng:** `backend/src/main/java/com/mocgia/commerce/order/OrderController.java:20-23` tạo đơn qua `POST /api/v1/orders`. `backend/src/main/java/com/mocgia/commerce/checkout/CheckoutService.java:42-71` nhận `paymentMethod=COD`, ghi `commerce_order` với `CONFIRMED/UNPAID`, reserve rồi `inventory.consume(id)` ở dòng 67; không gọi `PaymentController`/tạo `payment_attempt`. `PaymentController.java:13-21` chỉ gọi `payments.retry(...)`, và `PaymentService.java:45` chỉ cho retry `SIMULATOR`.
- **Sửa chính xác:** Đổi UC-07.1 thành “chọn COD khi đặt hàng”, tiền điều kiện là cart/quote hợp lệ và checkout chưa tạo; API là `POST /api/v1/orders` với body `paymentMethod=COD`, `quoteId`, `termsAccepted=true` và `Idempotency-Key`; hậu điều kiện là `commerce_order.order_status=CONFIRMED`, `payment_status=UNPAID`, reservation được consume/không chờ 15 phút và không có `payment_attempt`. Bỏ nhánh “ghi nhận COD trên trang đơn hàng” nếu không có controller tương ứng.

### MG-DOCS-004-02 — P1 — Sai luồng reservation/trạng thái Simulator, Retry và Order

- **File/vị trí:** `USE_CASE_SPECIFICATIONS.md:616-619,653-668,676-692`; `REQUIREMENT_TRACEABILITY.md:34-35,1112-1113`.
- **Sai:** Tài liệu nói reservation 15 phút áp dụng chung cho COD; nói FAILED/CANCELLED “giữ tồn” để retry; và không nêu rõ simulator chỉ có ở profile `qa/demo`.
- **Bằng chứng:** `CheckoutService.java:60-68` tạo COD `CONFIRMED/UNPAID` rồi consume, còn simulator `PENDING_PAYMENT/PENDING` và tạo attempt. `OrderService.java:58-68` chỉ expire `PENDING_PAYMENT`. `PaymentService.java:74-78` consume khi `SUCCEEDED`, release khi `FAILED/CANCELLED`, rồi trả order về `PENDING_PAYMENT`. `DemoPaymentController.java:15-17` có `@Profile({"qa","demo"})`; `PaymentService.java:84` trả 404 ngoài profile.
- **Sửa chính xác:** Ghi tách biệt: COD consume reservation ngay khi tạo đơn và không expire theo payment TTL; simulator giữ reservation trong thời hạn, SUCCEEDED consume/CONFIRMED/PAID, FAILED hoặc CANCELLED release/giữ order `PENDING_PAYMENT` để retry nếu còn hợp lệ; simulator/event endpoint chỉ tồn tại ở `qa/demo`; retry chỉ áp dụng simulator và tạo attempt mới. Mô tả rõ late/expired webhook bị từ chối theo behavior source hiện hành, không gọi là thành công im lặng nếu chưa có bằng chứng test.

### MG-DOCS-004-03 — P1 — Sai mapping Sequence/Activity

- **File/vị trí:** `ACTOR_AND_USE_CASE_CATALOG.md:101-110`; `USE_CASE_SPECIFICATIONS.md:1084-1116`.
- **Sai:** Mapping hiện tại bỏ `SEQ-03,04,06,12,13`, gán sai nhóm từ Cart trở đi (ví dụ Cart là `SEQ-05`, Checkout bắt đầu `SEQ-07`, Payment `SEQ-09..11`).
- **Bằng chứng:** Tên file thực tế: `SEQ-01-register`, `SEQ-02-verify-email`, `SEQ-03-login`, `SEQ-04-forgot-reset-password`, `SEQ-05-view-catalog`, `SEQ-06-view-pdp`, `SEQ-07-add-to-cart`, `SEQ-08-merge-cart`, `SEQ-09-checkout-quote`, `SEQ-10-create-order`, `SEQ-11-cod-payment`, `SEQ-12-payment-simulator`, `SEQ-13-payment-retry`, `SEQ-14-order-lookup-history`; Activity có `ACT-01..ACT-09` tương ứng.
- **Sửa chính xác:** Ánh xạ: Authentication `SEQ-01..04`; Catalog/PDP `SEQ-05..06`; Cart `SEQ-07..08`; Checkout `SEQ-09..10`; Payment `SEQ-11..13`; Orders `SEQ-14`. Giữ Activity: Auth `ACT-01`, Catalog/PDP `ACT-02`, Cart `ACT-03`, Checkout `ACT-04`, COD `ACT-05`, Simulator `ACT-06`, Retry `ACT-07`, Orders `ACT-08`; `ACT-09` chỉ cho job reservation expiry, không gán như user-facing UC.

### MG-DOCS-004-04 — P1 — Sai tên bảng database

- **File/vị trí:** `REQUIREMENT_TRACEABILITY.md:8,21-38,42-50`; `USE_CASE_SPECIFICATIONS.md:1086-1116` và các mô tả liên quan.
- **Sai:** Dùng `product_variant`, `price_entry`, `customer_order`.
- **Bằng chứng:** `backend/src/main/resources/db/migration/schema/V2__catalog_foundation.sql:40,76` tạo `sku`, `sku_price`; `V5__demo_checkout_orders_payments.sql:2` tạo `commerce_order`. Các service cũng query `sku`, `sku_price`, `commerce_order`.
- **Sửa chính xác:** Thay toàn bộ bảng tham chiếu tương ứng thành `sku`, `sku_price`, `commerce_order`; không đổi các bảng hợp lệ khác như `product_media`, `inventory_balance`, `order_item`, `payment_attempt`, `payment_event`, `inventory_reservation`, `order_event`.

### MG-DOCS-004-05 — P1 — Sai tham số catalog `limit`

- **File/vị trí:** `REQUIREMENT_TRACEABILITY.md:8`; `USE_CASE_SPECIFICATIONS.md:1086`.
- **Sai:** Ghi `GET /api/v1/products?limit=8`.
- **Bằng chứng:** `CatalogController.java:10-19` nhận query map; `CatalogQuery.java:16,24` chỉ cho phép `page` và `pageSize`, mặc định `pageSize=24`, tối đa 48; key `limit` bị `INVALID_QUERY`. Frontend/tests dùng `pageSize`, ví dụ `CatalogQueryTest.java` và `CatalogIntegrationTest.java`.
- **Sửa chính xác:** Ghi endpoint là `GET /api/v1/products?page=1&pageSize=8` nếu muốn giới hạn 8; mọi mô tả phải dùng đúng tên `pageSize`, không dùng `limit`. Với order history, giữ đúng `page` và `size` theo `OrderController.java:29-31`, không đổi thành `pageSize` nếu không sửa source (ngoài phạm vi audit).

### MG-DOCS-004-06 — P1 — UML review còn nêu Payment Simulator như Actor bị loại bỏ

- **File/vị trí:** `UML_REVIEW_REPORT.md:30` và phần liên quan ở dòng 17/31.
- **Sai:** Báo cáo revision-02 vẫn trình bày “Payment Simulator làm Actor ngoài” như một finding hiện hành, dù catalog đã xác định đây là module nội bộ và các sơ đồ revision-02 đã loại actor đó. Cách viết làm người đọc hiểu actor vẫn tồn tại trong bộ sơ đồ final.
- **Bằng chứng:** `ACTOR_AND_USE_CASE_CATALOG.md:31` nói rõ loại bỏ `Payment Simulator`; `UC-07-payment.drawio/svg` chỉ có `Người mua hàng`, `Khách vãng lai`, `Khách hàng`; source `DemoPaymentController.java:15-17` là controller nội bộ profile-gated.
- **Sửa chính xác:** Đổi mục thành “Đã xử lý trong revision-02 — không còn Payment Simulator là Actor”; chỉ giữ mô tả lịch sử nếu cần, đặt trong subsection “finding của revision-01”, không đặt như lỗi còn tồn tại. Xóa mọi câu khiến simulator trở thành actor ngoài.

### MG-DOCS-004-07 — P1 — Mismatch về test evidence và trạng thái IMPLEMENTED

- **File/vị trí:** `REQUIREMENT_TRACEABILITY.md:8,24,33-38`; `USE_CASE_SPECIFICATIONS.md:1086,1102,1111-1116`.
- **Sai:** Một số dòng ghi bằng chứng test không chỉ rõ class/method hoặc dùng tên artifact không nằm trong test tree; UC-07.1 gắn `CheckoutIntegrationTest` như test payment COD, trong khi COD không gọi payment endpoint/attempt. “IMPLEMENTED” cũng phải được hiểu là demo/profile-gated ở UC-06/UC-07, không phải production payment.
- **Bằng chứng:** Test tree xác minh `CheckoutIntegrationTest`, `CheckoutConcurrencyTest`, `CatalogIntegrationTest`, `CartIntegrationTest`; payment controller behavior nằm ở source nêu trên. `DemoPaymentController` chỉ active `qa/demo`.
- **Sửa chính xác:** Ghi test class/method thực tế và phạm vi profile; tách acceptance của create-order COD khỏi simulator event/retry. Giữ nhãn `IMPLEMENTED — DEMO ONLY` cho simulator/checkout slice; không ghi như PSP/payment production. Nếu không có test trực tiếp cho một claim, ghi `Chưa có test trực tiếp` thay vì suy diễn.

### MG-DOCS-004-08 — P2 — Actor catalog và sơ đồ chi tiết cần ghi quy ước nhất quán

- **File/vị trí:** `ACTOR_AND_USE_CASE_CATALOG.md:15-29,45-79`; các `.drawio/.svg` `UC-00A`, `UC-01`..`UC-08`, `UC-00B`, `UC-09`, `UC-10`.
- **Sai:** Catalog nói `Người mua hàng` là actor tổng quát và Guest/Customer chuyên biệt, nhưng không ghi rõ rằng association ở sơ đồ chi tiết có thể nối trực tiếp actor chuyên biệt hoặc actor tổng quát theo generalization. Điều này làm UC-01/05/06/07/08 dễ bị đọc là actor thừa hoặc khác catalog. Ngoài ra các actor dự kiến (`ACT-EMAIL`, `ACT-PSP`, `ACT-CARRIER`) chỉ được phép xuất hiện ở overview/planned diagrams.
- **Bằng chứng:** `UC-00A` có ba actor hiện hành và generalization về `Người mua hàng`; detailed current diagrams dùng cùng ba tên; `UC-00B`/`UC-10` dùng actor planned như catalog. Không phát hiện `Payment Simulator` hoặc Scheduler trong detailed diagrams.
- **Sửa chính xác:** Thêm quy tắc truy vết: association với actor chuyên biệt kế thừa actor tổng quát; current diagrams chỉ dùng `Người mua hàng`, `Khách vãng lai`, `Khách hàng`; planned diagrams mới dùng admin/ops/warehouse/CSKH/email/PSP/carrier. Không thêm actor mới.

## 3. Ma trận audit đủ 44 Use Case

| Phạm vi | Use Case | Kết quả đối chiếu |
|---|---|---|
| Hiện hành | UC-01.1–01.2 | Endpoint/UI đã có; UC-01.1 dính lỗi `limit` (MG-DOCS-004-05). |
| Hiện hành | UC-02.1–02.6 | Controller/service/test tồn tại; mapping sequence đang sai (MG-DOCS-004-03); SMTP thật vẫn không được suy diễn là implemented. |
| Hiện hành | UC-03.1–03.5 | API/method và ownership address khớp `AccountController`; mapping sequence trong tài liệu cần giữ “—” như hiện tại. |
| Hiện hành | UC-04.1–04.5 | API/UI/source khớp về method; bảng phải sửa `sku`/`sku_price`; sequence phải sửa sang SEQ-05/06. |
| Hiện hành | UC-05.1–05.5 | API/method khớp controller; bảng phải sửa `sku`/`sku_price`; sequence phải sửa sang SEQ-07/08. |
| Hiện hành | UC-06.1–06.2 | Quote/order controller và service có; reservation/expiry và table names cần sửa; sequence phải sửa SEQ-09/10. |
| Hiện hành | UC-07.1–07.3 | COD endpoint/precondition sai; simulator/retry profile/status cần sửa; sequence phải sửa SEQ-11/12/13. |
| Hiện hành | UC-08.1–08.3 | GET detail/history và ownership khớp controller; table name và sequence reference cần sửa (`commerce_order`, SEQ-14). |
| Dự kiến | UC-09.1–09.6 | Không có controller/UI/API thực tế trong phạm vi source kiểm tra; trạng thái `PLANNED` là đúng, không được ghi IMPLEMENTED. Actor planned khớp overview. |
| Dự kiến | UC-10.1–10.7 | Không có controller/UI/API thực tế trong phạm vi source kiểm tra; trạng thái `PLANNED` là đúng, không được ghi IMPLEMENTED. Actor planned khớp overview. |

## 4. Các kiểm tra không phát hiện lỗi mới

- **Ownership/auth:** các endpoint account/order dùng JWT subject hoặc guest capability; `OrderService.authorize` và controller evidence cần được giữ trong tài liệu, không mô tả truy cập chéo owner.
- **RBAC/admin:** không có admin controller/UI thực tế; toàn bộ UC-09/10 được giữ `PLANNED`, không suy đoán API.
- **Migrations V1–V6:** các tên bảng/cột nêu trong finding được kiểm tra từ SQL; không yêu cầu sửa migration.
- **Actor:** không tìm thấy Payment Simulator/Scheduler trong các sơ đồ revision-02; vấn đề còn lại là wording của review report và quy ước giải thích generalization.
- **SRS:** SRS vẫn pending approval; báo cáo này không phê duyệt hoặc suy diễn sign-off.

## 5. Acceptance criteria cho lần sửa tài liệu

1. Không còn `product_variant`, `price_entry`, `customer_order`, `limit=8` trong các trace hiện hành nếu không phải quoted historical finding.
2. UC-07.1 và trace table dùng `POST /api/v1/orders`, mô tả đúng COD `CONFIRMED/UNPAID` và consume reservation.
3. Mapping Sequence/Activity khớp bảng ở MG-DOCS-004-03.
4. UML review nói rõ Payment Simulator đã bị loại khỏi Actor; actor current/planned nhất quán.
5. Mỗi claim IMPLEMENTED có source/test evidence; planned không có endpoint/source giả định.

**Status:** `FAIL — handoff requested to Antigravity`.

## 6. Final re-review of MG-DOCS-005

**Reviewed commit:** `6e50daf588ac6780125d8278a3d7d69b1ea973f7` (`docs/full-system-analysis`), diff baseline `ee1af0dc12965829fe42ce0bc24fbbfc9e554ff0`.

### Re-review result

- `MG-DOCS-004-01`: **RESOLVED** — COD uses `POST /api/v1/orders`, with `CONFIRMED/UNPAID`, consumed inventory and no online payment attempt.
- `MG-DOCS-004-02`: **RESOLVED** — COD, simulator, retry, reservation expiry and `qa/demo` profile are distinguished.
- `MG-DOCS-004-03`: **NOT RESOLVED** — `SEQ-08-merge-cart` remains under Authentication and Cart is still only `SEQ-07-add-to-cart`; UC-02.6 points logout to the login sequence; UC-01 points to `ACT-02` although that activity is search/select product. Handoff message 30 sent to Antigravity.
- `MG-DOCS-004-04`: **RESOLVED** — shared Markdown, Word, PDF and Excel checks contain `sku`, `sku_price`, `commerce_order`; old names are absent.
- `MG-DOCS-004-05`: **RESOLVED** — `page=1&pageSize=8` is used; `limit=8` is absent.
- `MG-DOCS-004-06`: **RESOLVED** — Payment Simulator is explicitly historical/removed and is absent from current actor diagrams.
- `MG-DOCS-004-07`: **RESOLVED** — implemented/planned labels and test evidence are separated; UC-01.1 explicitly says no direct automated test.
- `MG-DOCS-004-08`: **RESOLVED** — actor generalization/tracing rule is documented and current/planned actor sets are consistent.

### Cross-format verification

- Markdown and Excel contain 44 rows with matching shared UC/API/database/status/test fields.
- DOCX and technical-report PDF extracts contain the corrected database names, COD endpoint/status terms and `pageSize=8`; the Use Case PDF has no obsolete actor/table/API tokens in diagram text.
- Draw.io/SVG current diagrams contain no Payment Simulator or Scheduler actor. The planned overview remains aligned with the planned actor catalog.

**Updated status:** `FAIL — 7/8 finding groups resolved; MG-DOCS-004-03 remains open. No FINAL PASS or push performed.`

## 7. Final re-review of MG-DOCS-004-03

**Reviewed commit:** `624e458f144685f2ca5860ad5946f05fd197b150` on `docs/full-system-analysis`.

- `SEQ-08-merge-cart` is listed under the Cart group in `ACTOR_AND_USE_CASE_CATALOG.md`; Authentication records only a cross-reference.
- `UC-02.6` has no sequence mapping in `USE_CASE_SPECIFICATIONS.md` and no longer points to the login sequence.
- `UC-01` has no Activity mapping, and `UC-01.2` no longer points to `ACT-02`.
- The published Excel traceability row for `UC-02.3` uses the same Cart cross-reference, while `UC-02.6` and `UC-01.2` use no-diagram markers.
- The published DOCX/PDF artifacts contain no obsolete `UC-02.6 → SEQ-03-login` or `UC-01.2 → ACT-02` mapping. The exported PDF text and Excel rows were inspected directly.
- `git diff --check` is clean and no related mapping regression was found.

**Final status:** `FINAL PASS — MG-DOCS-004-03 resolved; publication set synchronized.`
