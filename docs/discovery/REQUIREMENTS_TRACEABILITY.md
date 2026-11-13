# Source functional requirements traceability

Owner ba_architect; generated and verified by Lead from DOCX tables, 2026-11-12. PROPOSED / NOT IMPLEMENTED.
135 FR: 98 Must, 34 Should, 3 Could. Original text/priority/acceptance preserved. Proposed epic owners. No runtime test evidence.
Dependencies and planned file ownership: corresponding epic in MVP_BACKLOG.md; exact story files assigned before work. All require PLAN-01/02, relevant policy decisions and DoR. Common done: source acceptance evidence, code/contract/security review, applicable authorization/audit/telemetry/migration/docs and PO acceptance per SRS 12.5. Risks: BA_REVIEW.md/DECISIONS.md. Files changed: documentation only.

## FR-IDN-01

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Hệ thống phải cho phép đăng ký bằng email hoặc số điện thoại sau khi xác minh kênh tương ứng.
- Source acceptance: Mã xác minh đúng và còn hạn tạo tài khoản duy nhất; mã sai/quá hạn bị từ chối có giới hạn thử.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-02

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Hệ thống phải cho phép đăng nhập, đăng xuất mọi phiên và duy trì phiên an toàn trên thiết bị tin cậy.
- Source acceptance: Đăng xuất vô hiệu phiên; token/cookie hết hạn không dùng lại được.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-03

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Hệ thống phải hỗ trợ quên mật khẩu bằng liên kết hoặc OTP dùng một lần.
- Source acceptance: Không tiết lộ tài khoản tồn tại; credential cũ bị vô hiệu theo chính sách.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-04

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Hệ thống phải áp dụng rate limit, lockout tăng dần và phát hiện thử credential bất thường.
- Source acceptance: Vượt ngưỡng bị chặn tạm; sự kiện được log và không khóa vĩnh viễn ngoài ý muốn.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-05

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Khách phải quản lý họ tên, số điện thoại, ngày sinh tùy chọn và sổ địa chỉ.
- Source acceptance: Thêm/sửa/xóa địa chỉ hợp lệ; địa chỉ đã dùng không làm đổi order snapshot.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-06

- Source priority: Should. Epic: MVP-01. Owner: backend identity.
- Requirement: Khách phải xem danh sách thiết bị/phiên và thu hồi phiên khác.
- Source acceptance: Phiên bị thu hồi không truy cập API bảo vệ sau thời gian truyền cấu hình.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-07

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Tài khoản nội bộ phải dùng MFA và chính sách mật khẩu/SSO theo cấu hình tổ chức.
- Source acceptance: Không qua MFA thì không truy cập admin; recovery được audit.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-08

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Hệ thống phải tách consent điều khoản, privacy và marketing theo phiên bản.
- Source acceptance: Lưu loại, phiên bản, thời gian, nguồn và bằng chứng; marketing không được pre-checked.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-09

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Khách phải rút consent marketing và quản lý tùy chọn kênh.
- Source acceptance: Thay đổi có hiệu lực trong SLA; không ảnh hưởng thông báo giao dịch bắt buộc.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-10

- Source priority: Should. Epic: MVP-01. Owner: backend identity.
- Requirement: Khách phải yêu cầu tải dữ liệu cá nhân và đóng tài khoản.
- Source acceptance: Yêu cầu có định danh, SLA, trạng thái; retention bắt buộc được giải thích.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-11

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Admin phải quản lý người dùng nội bộ, vai trò và scope bằng RBAC.
- Source acceptance: Quyền mới có hiệu lực theo session policy; thay đổi ghi before/after và actor.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-IDN-12

- Source priority: Must. Epic: MVP-01. Owner: backend identity.
- Requirement: Hệ thống phải ngăn sửa email/số điện thoại sang giá trị đã được tài khoản khác xác minh.
- Source acceptance: Xung đột trả lỗi rõ, không ghi đè hoặc gộp tài khoản tự động.
- Planned verification: UC-01; TS-SEC-01/02; TS-PRV-01.
- Dependencies / file scope: MVP-01 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-01

- Source priority: Must. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Admin phải tạo, sửa, sao chép, archive và xem trước product ở trạng thái draft.
- Source acceptance: Draft không xuất hiện công khai; preview cần quyền hoặc link có hạn.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-02

- Source priority: Must. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Mỗi product phải gắn category, collection, brand, phong cách, phòng và thuộc tính lọc cấu hình.
- Source acceptance: Validation chặn publish khi thiếu trường bắt buộc theo category.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-03

- Source priority: Must. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Admin phải tạo SKU theo tổ hợp thuộc tính và phát hiện tổ hợp trùng.
- Source acceptance: Không lưu hai SKU cùng tổ hợp trong một product; mã SKU duy nhất toàn hệ thống.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-04

- Source priority: Must. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: SKU phải lưu kích thước đóng gói và sử dụng, trọng lượng, vật liệu, màu, lead time và loại fulfillment.
- Source acceptance: Các trường ảnh hưởng phí/tồn được validate theo đơn vị chuẩn.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-05

- Source priority: Must. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Hệ thống phải hỗ trợ media theo product và override theo SKU.
- Source acceptance: Chọn SKU đổi đúng ảnh; ảnh có alt text và thứ tự hiển thị.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-06

- Source priority: Must. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Upload media phải kiểm tra loại, dung lượng, malware và tạo nhiều kích thước tối ưu.
- Source acceptance: Tệp không hợp lệ bị cách ly/từ chối; ảnh công khai không lộ URL upload riêng.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-07

- Source priority: Should. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Admin phải lên lịch publish/unpublish product theo thời gian.
- Source acceptance: Job chạy idempotent; timezone hiển thị rõ; lịch sử thay đổi được lưu.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-08

- Source priority: Should. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Hệ thống phải quản lý tài liệu hướng dẫn, bảo hành và chăm sóc sản phẩm.
- Source acceptance: PDP hiển thị đúng phiên bản tài liệu của product/SKU.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-09

- Source priority: Should. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Admin phải import/export catalog bằng mẫu có kiểm tra trước khi ghi.
- Source acceptance: Dry-run trả lỗi theo dòng; import một phần phải có báo cáo và idempotency key.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-10

- Source priority: Should. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Hệ thống phải hỗ trợ product liên quan, phụ kiện và gợi ý thay thế do admin cấu hình.
- Source acceptance: Không gợi ý SKU ngừng bán; thứ tự thủ công được tôn trọng.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-11

- Source priority: Must. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Mỗi product phải có slug duy nhất, canonical URL, title và meta description.
- Source acceptance: Đổi slug tạo redirect cấu hình; không tạo chuỗi redirect vòng.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAT-12

- Source priority: Should. Epic: MVP-02. Owner: backend catalog / database schema.
- Requirement: Admin phải xem preview số item bị ảnh hưởng trước thay đổi taxonomy hàng loạt.
- Source acceptance: Chỉ commit sau xác nhận; có báo cáo kết quả và lỗi.
- Planned verification: UC-09; TS-CAT-01; TS-SEC-03.
- Dependencies / file scope: MVP-02 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-01

- Source priority: Must. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Storefront phải hỗ trợ tìm kiếm tiếng Việt không phân biệt hoa thường và có xử lý dấu phù hợp.
- Source acceptance: Truy vấn có/không dấu trả tập kết quả hợp lý theo bộ test từ khóa.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-02

- Source priority: Should. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Search phải có autocomplete cho sản phẩm, category và từ khóa phổ biến.
- Source acceptance: Gợi ý dưới SLA, không hiển thị item unpublished và có điều hướng đúng.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-03

- Source priority: Should. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Hệ thống phải hỗ trợ synonym, typo tolerance có kiểm soát và no-result suggestion.
- Source acceptance: Không sửa sai truy vấn thành thương hiệu khác; admin xem được zero-result query.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-04

- Source priority: Must. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: PLP phải lọc theo category, phòng, phong cách, vật liệu, màu, kích thước, giá, rating và availability.
- Source acceptance: Facet kết hợp đúng AND/OR theo đặc tả; URL phản ánh filter để chia sẻ.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-05

- Source priority: Must. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Facet phải hiển thị count từ cùng tập kết quả và ẩn giá trị không còn lựa chọn.
- Source acceptance: Count khớp kết quả; bỏ filter phục hồi đúng tập.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-06

- Source priority: Must. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Khách phải sắp xếp theo liên quan, bán chạy, mới, giá tăng/giảm và rating.
- Source acceptance: Sort ổn định, có tie-breaker, không làm trùng/mất item giữa trang.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-07

- Source priority: Must. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: PLP phải hỗ trợ phân trang hoặc infinite scroll có URL và lịch sử back phù hợp.
- Source acceptance: Quay lại giữ vị trí và filter; bot SEO truy cập được trang chuẩn.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-08

- Source priority: Should. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Hệ thống phải ghi nhận search query, filter, click và conversion khi consent cho phép.
- Source acceptance: Sự kiện không chứa PII thừa; event schema được version hóa.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-09

- Source priority: Could. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Admin phải pin/boost/bury sản phẩm theo truy vấn hoặc collection với thời gian hiệu lực.
- Source acceptance: Quy tắc không đưa item ngoài điều kiện filter; có preview trước publish.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-SRH-10

- Source priority: Should. Epic: MVP-04. Owner: backend search / frontend discovery.
- Requirement: Khách phải tạo và quản lý wishlist khi đăng nhập.
- Source acceptance: Thêm/xóa idempotent; item ngừng bán được đánh dấu thay vì biến mất.
- Planned verification: UC-02; TS-SRH-01.
- Dependencies / file scope: MVP-04 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-01

- Source priority: Must. Epic: MVP-05. Owner: frontend storefront.
- Requirement: PDP phải hiển thị tên, media, giá, trạng thái giá, mô tả, kích thước, vật liệu, bảo hành và hướng dẫn chăm sóc.
- Source acceptance: Trường bắt buộc có nhãn/đơn vị; nội dung không làm vỡ layout mobile.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-02

- Source priority: Must. Epic: MVP-05. Owner: frontend storefront.
- Requirement: Khi chọn thuộc tính, hệ thống phải resolve một SKU hợp lệ và cập nhật URL, media, giá, availability.
- Source acceptance: Không thể add-to-cart khi lựa chọn chưa đủ hoặc tổ hợp không tồn tại.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-03

- Source priority: Must. Epic: MVP-05. Owner: frontend storefront.
- Requirement: PDP phải hiển thị tồn định tính hoặc lead time thay vì lộ số tồn chính xác nếu business cấu hình.
- Source acceptance: Trạng thái khớp ATP/fulfillment type và được cập nhật trong TTL.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-04

- Source priority: Must. Epic: MVP-05. Owner: frontend storefront.
- Requirement: Khách phải nhập địa chỉ/khu vực để nhận ước tính phí và ngày giao lắp.
- Source acceptance: Quote ghi điều kiện và thời hạn; khu vực ngoài vùng có đường liên hệ.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-05

- Source priority: Must. Epic: MVP-05. Owner: frontend storefront.
- Requirement: PDP phải có bảng kích thước và hướng dẫn đo lối vào, thang máy, cửa.
- Source acceptance: Nội dung truy cập được bằng bàn phím và có bản text thay cho ảnh.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-06

- Source priority: Must. Epic: MVP-05. Owner: frontend storefront.
- Requirement: Khách phải chọn số lượng trong giới hạn tồn, max order và policy SKU.
- Source acceptance: Server từ chối số âm, 0, vượt giới hạn hoặc vượt ATP.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-07

- Source priority: Must. Epic: MVP-05. Owner: frontend storefront.
- Requirement: PDP phải hiển thị điều kiện đổi trả của loại hàng và cảnh báo hàng đặt làm trước add-to-cart.
- Source acceptance: Cảnh báo xuất hiện trước cam kết; order snapshot lưu acknowledgement khi cần.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-08

- Source priority: Should. Epic: MVP-05. Owner: frontend storefront.
- Requirement: PDP phải hiển thị rating tổng hợp, phân bố sao và đánh giá đã duyệt.
- Source acceptance: Tính toán chỉ trên review eligible; không đếm review ẩn.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-09

- Source priority: Should. Epic: MVP-05. Owner: frontend storefront.
- Requirement: PDP phải cung cấp structured data phù hợp cho product, offer, availability và review.
- Source acceptance: Markup qua validator; dữ liệu không mâu thuẫn nội dung hiển thị.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PDP-10

- Source priority: Should. Epic: MVP-05. Owner: frontend storefront.
- Requirement: Hệ thống phải cho phép chia sẻ link giữ lựa chọn SKU hợp lệ.
- Source acceptance: Mở link khôi phục đúng biến thể hoặc fallback rõ nếu SKU ngừng bán.
- Planned verification: UC-03; TS-PDP-01; TS-A11Y-01.
- Dependencies / file scope: MVP-05 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-01

- Source priority: Must. Epic: MVP-06. Owner: backend commerce.
- Requirement: Khách vãng lai và khách đăng nhập phải thêm, sửa số lượng, xóa item trong cart.
- Source acceptance: Thao tác idempotent; tổng được backend tính lại; item lỗi được đánh dấu cụ thể.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-02

- Source priority: Must. Epic: MVP-06. Owner: backend commerce.
- Requirement: Cart phải lưu SKU, số lượng, dịch vụ tùy chọn và metadata cấu hình cần thiết.
- Source acceptance: Không lưu giá client làm nguồn sự thật; SKU không hợp lệ không checkout được.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-03

- Source priority: Must. Epic: MVP-06. Owner: backend commerce.
- Requirement: Khi đăng nhập, hệ thống phải hợp nhất cart khách và cart tài khoản theo quy tắc xác định.
- Source acceptance: Không vượt giới hạn; xung đột lựa chọn hiển thị cho khách xác nhận.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-04

- Source priority: Must. Epic: MVP-06. Owner: backend commerce.
- Requirement: Cart phải re-price và hiển thị thay đổi giá, availability hoặc lead time kể từ lần trước.
- Source acceptance: Khách phải thấy và xác nhận thay đổi trước checkout.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-05

- Source priority: Must. Epic: MVP-06. Owner: backend commerce.
- Requirement: Khách phải áp dụng, thay hoặc gỡ voucher.
- Source acceptance: Lỗi có reason; discount allocation hiển thị và tính lại sau mọi thay đổi.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-06

- Source priority: Must. Epic: MVP-06. Owner: backend commerce.
- Requirement: Cart phải ước tính phí giao/lắp dựa trên địa chỉ và item.
- Source acceptance: Quote không dùng được sau expiry; thay địa chỉ làm invalid quote cũ.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-07

- Source priority: Should. Epic: MVP-06. Owner: backend commerce.
- Requirement: Cart phải cảnh báo item không thể giao cùng đợt hoặc có lead time khác nhau.
- Source acceptance: Khách hiểu khả năng split shipment trước checkout.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-08

- Source priority: Could. Epic: MVP-06. Owner: backend commerce.
- Requirement: Khách phải chuyển item giữa cart và wishlist.
- Source acceptance: Chuyển không tạo bản trùng; item giữ nguyên SKU khi còn hợp lệ.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-09

- Source priority: Must. Epic: MVP-06. Owner: backend commerce.
- Requirement: Hệ thống phải giới hạn số item, số lượng và tốc độ cập nhật để bảo vệ tài nguyên.
- Source acceptance: Vượt ngưỡng trả lỗi thân thiện và không làm hỏng cart hiện tại.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CAR-10

- Source priority: Should. Epic: MVP-06. Owner: backend commerce.
- Requirement: Cart bỏ quên chỉ được dùng remarketing khi consent cho phép.
- Source acceptance: Rút consent chặn chiến dịch sau SLA; link không lộ dữ liệu cart cho người khác.
- Planned verification: TS-CAR-01; pricing/merge/retry.
- Dependencies / file scope: MVP-06 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-01

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Checkout phải hỗ trợ mua khi đăng nhập và tùy cấu hình cho phép guest checkout.
- Source acceptance: Cả hai luồng tạo order hợp lệ; guest nhận link tra cứu có xác thực.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-02

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Khách phải chọn hoặc nhập địa chỉ theo cấu trúc tỉnh/thành, phường/xã và chi tiết.
- Source acceptance: Validation chấp nhận dữ liệu hợp lệ hiện hành và giữ bản text đối tác trả về.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-03

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Hệ thống phải thu thập thông tin giao hàng cồng kềnh như tầng, thang máy, lối vào và ghi chú.
- Source acceptance: Trường bắt buộc thay đổi theo rule vùng/SKU; thông tin đi cùng fulfillment task.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-04

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Hệ thống phải trả phương án giao, lắp, ngày/khung giờ và phí đủ điều kiện.
- Source acceptance: Chỉ phương án còn năng lực được chọn; quote có expiry và version.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-05

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Checkout phải hiển thị đầy đủ item, giá, giảm, phí, thuế, tổng và điều kiện giao trước xác nhận.
- Source acceptance: Tổng hiển thị khớp backend; không có phí bắt buộc xuất hiện sau đặt hàng.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-06

- Source priority: Should. Epic: MVP-07. Owner: backend checkout.
- Requirement: Khách phải nhập thông tin hóa đơn theo loại cá nhân/doanh nghiệp nếu áp dụng.
- Source acceptance: Mã số thuế và trường bắt buộc được validate; order lưu snapshot.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-07

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Khi đặt hàng, hệ thống phải re-validate toàn bộ cart và tạo order/reservation trong giao dịch nhất quán.
- Source acceptance: Một request idempotency key chỉ tạo một order; thất bại không để bản ghi mồ côi.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-08

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Hệ thống phải xử lý cạnh tranh mua SKU cuối mà không tạo ATP âm.
- Source acceptance: Test đồng thời chỉ xác nhận tối đa số lượng có thể bán; request còn lại nhận lỗi hết hàng.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-09

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Khách phải đồng ý điều khoản mua, chính sách đổi trả và acknowledgement hàng đặt làm khi áp dụng.
- Source acceptance: Lưu phiên bản và thời gian; không dùng checkbox được chọn sẵn.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-10

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Checkout phải khôi phục an toàn sau refresh hoặc quay lại từ cổng thanh toán.
- Source acceptance: Không tạo đơn/trừ tồn lần hai; hiển thị trạng thái hiện tại từ server.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-11

- Source priority: Should. Epic: MVP-07. Owner: backend checkout.
- Requirement: Hệ thống phải cho phép CSKH tạo order hỗ trợ nếu quyền và chính sách cho phép.
- Source acceptance: Order ghi kênh, actor, consent/confirmation của khách và không bỏ qua giá/tồn rule.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-CHK-12

- Source priority: Must. Epic: MVP-07. Owner: backend checkout.
- Requirement: Nếu quote giao lắp không tự động, hệ thống phải chuyển sang luồng yêu cầu báo giá rõ ràng.
- Source acceptance: Khách không bị thu tiền cuối cùng khi tổng chưa xác định; case có SLA.
- Planned verification: UC-04; TS-CHK-01..03.
- Dependencies / file scope: MVP-07 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-01

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Hệ thống phải hỗ trợ các phương thức được cấu hình: COD, QR/chuyển khoản, ví và thẻ qua PSP.
- Source acceptance: Chỉ phương thức đủ điều kiện theo order/địa chỉ được hiển thị.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-02

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Mỗi lần thanh toán phải tạo payment attempt riêng với idempotency key, expiry và provider reference.
- Source acceptance: Retry không ghi đè attempt cũ; có thể truy vết từng lần.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-03

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Hệ thống phải ký/xác thực request và webhook theo đặc tả đối tác.
- Source acceptance: Sai chữ ký, timestamp hoặc source policy bị từ chối và cảnh báo.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-04

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Webhook phải xử lý idempotent và hỗ trợ sự kiện đến sai thứ tự.
- Source acceptance: Gửi lặp không cộng tiền/trừ tồn hai lần; state machine không lùi sai.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-05

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Hệ thống chỉ đánh dấu paid khi order, amount và currency khớp, hoặc theo tolerance được phê duyệt.
- Source acceptance: Sai lệch đưa vào manual review, không tự xác nhận.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-06

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Redirect từ PSP phải hiển thị pending/success/failure dựa trên trạng thái server.
- Source acceptance: Sửa query string không làm đổi payment status.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-07

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Tài chính phải tìm, lọc và đối soát giao dịch với settlement report của đối tác.
- Source acceptance: Phân loại matched, missing, duplicate, amount mismatch và export được.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-08

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Người có quyền phải tạo refund toàn phần hoặc một phần gắn order item/reason.
- Source acceptance: Không vượt số tiền khả hoàn; refund lớn qua maker-checker.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-09

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Hệ thống phải theo dõi refund từ requested đến succeeded/failed và retry an toàn.
- Source acceptance: Provider timeout không tạo refund trùng; có reconciliation.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-10

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Hệ thống phải lưu payment timeline và hiển thị dữ liệu đã che cho CSKH.
- Source acceptance: Không hiển thị PAN/CVV; actor và event có timestamp.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-11

- Source priority: Should. Epic: MVP-08. Owner: backend payment.
- Requirement: COD phải có giới hạn theo giá trị, khu vực, lịch sử rủi ro và SKU.
- Source acceptance: Không đủ điều kiện thì không hiển thị; lý do nội bộ được log.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-PAY-12

- Source priority: Must. Epic: MVP-08. Owner: backend payment.
- Requirement: Hệ thống phải phát hiện payment/order bất nhất và tạo cảnh báo vận hành.
- Source acceptance: Job định kỳ phát hiện paid nhưng chưa confirmed, refund lệch hoặc settlement thiếu.
- Planned verification: UC-05/12; TS-PAY-01..05; TS-REC-01.
- Dependencies / file scope: MVP-08 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-01

- Source priority: Must. Epic: MVP-09. Owner: backend order.
- Requirement: Khách phải xem danh sách và chi tiết đơn với timeline, item, thanh toán, giao lắp và tài liệu.
- Source acceptance: Chỉ chủ đơn hoặc link guest hợp lệ truy cập; trạng thái có ngôn ngữ dễ hiểu.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-02

- Source priority: Must. Epic: MVP-09. Owner: backend order.
- Requirement: Admin phải tìm đơn theo order number, khách, số điện thoại đã che phù hợp, payment ref và tracking.
- Source acceptance: Search theo quyền; truy vấn nhạy cảm được audit nếu chính sách yêu cầu.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-03

- Source priority: Must. Epic: MVP-09. Owner: backend order.
- Requirement: Hệ thống phải hỗ trợ split order thành nhiều fulfillment group mà giữ liên kết đơn gốc.
- Source acceptance: Khách thấy từng đợt và tổng; không nhân đôi payment/tổng tiền.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-04

- Source priority: Must. Epic: MVP-09. Owner: backend order.
- Requirement: Mọi chuyển trạng thái phải kiểm tra transition hợp lệ và ghi actor, reason, source.
- Source acceptance: API không cho nhảy trạng thái trái phép; event history bất biến.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-05

- Source priority: Must. Epic: MVP-09. Owner: backend order.
- Requirement: Khách phải tự hủy item/đơn khi còn trong cửa sổ cho phép.
- Source acceptance: Hủy cập nhật reservation/refund đúng một lần và thông báo kết quả.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-06

- Source priority: Must. Epic: MVP-09. Owner: backend order.
- Requirement: CSKH phải tạo ghi chú nội bộ và ghi chú hiển thị cho khách với phân loại rõ.
- Source acceptance: Ghi chú nội bộ không rò ra storefront/email; chỉnh sửa được audit.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-07

- Source priority: Should. Epic: MVP-09. Owner: backend order.
- Requirement: CSKH phải đặt hold/release đơn bằng reason code khi cần xác minh.
- Source acceptance: Hold chặn task tiếp theo nhưng không làm mất trạng thái; có SLA/owner.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-08

- Source priority: Should. Epic: MVP-09. Owner: backend order.
- Requirement: Hệ thống phải hỗ trợ sửa thông tin giao trước mốc khóa theo chính sách.
- Source acceptance: Thay đổi sau quote kích hoạt tính lại và audit; snapshot cũ được giữ lịch sử.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-09

- Source priority: Should. Epic: MVP-09. Owner: backend order.
- Requirement: Khách và nhân viên phải tải hóa đơn/biên nhận khi sẵn sàng.
- Source acceptance: Tài liệu có access control, version và link có hạn nếu gửi email.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-10

- Source priority: Should. Epic: MVP-09. Owner: backend order.
- Requirement: Hệ thống phải ghi nguồn đơn, campaign attribution và assisted-by khi hợp lệ.
- Source acceptance: Không để client tự gán nhân viên nhận hoa hồng; attribution có TTL/rule.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-11

- Source priority: Should. Epic: MVP-09. Owner: backend order.
- Requirement: Admin phải export đơn theo bộ lọc trong giới hạn an toàn.
- Source acceptance: Export chạy nền, che PII theo quyền, có expiry và audit.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-ORD-12

- Source priority: Must. Epic: MVP-09. Owner: backend order.
- Requirement: Hệ thống phải phát hiện đơn vượt SLA và đưa vào hàng đợi ưu tiên.
- Source acceptance: SLA clock tạm dừng/tiếp tục theo rule; dashboard hiển thị aging và owner.
- Planned verification: UC-07; TS-ORD-01; TS-CAN-01; TS-SEC-01.
- Dependencies / file scope: MVP-09 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-01

- Source priority: Must. Epic: MVP-03. Owner: database schema / backend inventory.
- Requirement: Hệ thống phải quản lý on-hand, reserved, blocked và ATP theo SKU và kho.
- Source acceptance: Số tổng hợp khớp ledger; không cho ATP âm.
- Planned verification: UC-10; TS-CHK-01; TS-SEC-02; ledger/replay/race.
- Dependencies / file scope: MVP-03 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-02

- Source priority: Must. Epic: MVP-03. Owner: database schema / backend inventory.
- Requirement: Admin kho phải nhận, điều chỉnh, chuyển và kiểm kê tồn bằng transaction có reason.
- Source acceptance: Mỗi nghiệp vụ sinh ledger entry; chênh lệch vượt ngưỡng cần duyệt.
- Planned verification: UC-10; TS-CHK-01; TS-SEC-02; ledger/replay/race.
- Dependencies / file scope: MVP-03 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-03

- Source priority: Must. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: OMS phải phân bổ dòng hàng theo kho, vùng, ATP, lead time và rule ưu tiên.
- Source acceptance: Cùng input/rule cho kết quả giải thích được; không phân bổ kho không phục vụ.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-04

- Source priority: Must. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Hệ thống phải hỗ trợ fulfillment type stock, transfer và made-to-order.
- Source acceptance: Mỗi loại có task và lead time riêng; khách thấy ETA tổng hợp.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-05

- Source priority: Must. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Kho phải có pick list, scan xác nhận và báo thiếu/hỏng.
- Source acceptance: Scan sai SKU bị chặn; exception tạo task xử lý, không tự thay thế.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-06

- Source priority: Must. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Hệ thống phải tạo shipment và label/tracking qua API hoặc nhập tay có kiểm soát.
- Source acceptance: Tracking duy nhất theo carrier; lỗi đối tác retry không tạo vận đơn trùng.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-07

- Source priority: Must. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Trạng thái vận chuyển phải đồng bộ và ánh xạ về taxonomy nội bộ.
- Source acceptance: Event đối tác lặp/sai thứ tự không làm trạng thái lùi trái phép.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-08

- Source priority: Must. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Điều phối phải quản lý lịch giao và lắp theo khu vực, đội và capacity.
- Source acceptance: Không overbook vượt override quyền; thay lịch thông báo các bên.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-09

- Source priority: Must. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Nhân viên phải ghi nhận giao thành công, thất bại, bằng chứng và lý do.
- Source acceptance: Bằng chứng có quyền truy cập; thất bại tạo retry/exception flow.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-10

- Source priority: Should. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Hệ thống phải cho phép partial delivery và backorder theo chính sách.
- Source acceptance: Số giao lũy kế không vượt số đặt; khách thấy phần còn lại và ETA.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-11

- Source priority: Must. Epic: MVP-03. Owner: database schema / backend inventory.
- Requirement: Hệ thống phải cảnh báo tồn thấp, reservation lâu và chênh đối soát.
- Source acceptance: Ngưỡng theo SKU/kho; alert có owner và trạng thái xử lý.
- Planned verification: UC-10; TS-CHK-01; TS-SEC-02; ledger/replay/race.
- Dependencies / file scope: MVP-03 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-FUL-12

- Source priority: Should. Epic: MVP-10. Owner: backend fulfillment.
- Requirement: Dashboard phải hiển thị throughput, aging, on-time và failure reason.
- Source acceptance: Định nghĩa KPI thống nhất với report catalog; drill-down ra dữ liệu nguồn.
- Planned verification: UC-06; TS-FUL-01..03.
- Dependencies / file scope: MVP-10 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-01

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Khách phải tạo yêu cầu cho order item đã giao hoặc đang đủ điều kiện hủy.
- Source acceptance: Danh sách action phản ánh policy; item không sở hữu không truy cập được.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-02

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Form phải thu lý do, số lượng, giải pháp mong muốn, mô tả và media bằng chứng.
- Source acceptance: Trường bắt buộc theo reason; upload an toàn và có progress.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-03

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Hệ thống phải kiểm tra tự động cửa sổ, loại hàng, số lượng và lịch sử case.
- Source acceptance: Kết quả explainable; case ngoại lệ chuyển manual review.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-04

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: CSKH phải duyệt, từ chối hoặc yêu cầu bổ sung với reason và nội dung khách thấy.
- Source acceptance: Mọi quyết định có actor/time; khách nhận thông báo.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-05

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Hệ thống phải hỗ trợ resolution: hủy, trả-refund, đổi, sửa chữa, linh kiện thay thế hoặc bù tiền.
- Source acceptance: Mỗi resolution tạo task/tài chính/tồn đúng loại và có liên kết.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-06

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Điều phối phải đặt lịch thu hồi hàng hoặc tạo hướng dẫn/nhãn trả.
- Source acceptance: Không tạo nhiều pickup ngoài ý muốn; trạng thái đồng bộ.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-07

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Kho phải kiểm tra hàng trả và ghi disposition cùng bằng chứng.
- Source acceptance: Disposition sinh ledger phù hợp; hàng lỗi không tự cộng ATP.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-08

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Refund phải chỉ bắt đầu sau gate nghiệp vụ cấu hình và maker-checker khi cần.
- Source acceptance: Không refund trước phê duyệt/kiểm nhận nếu policy không cho; không vượt khả hoàn.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-09

- Source priority: Should. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Bảo hành phải quản lý serial nếu có, thời hạn, triệu chứng, lịch sửa và kết quả.
- Source acceptance: Kiểm tra entitlement theo order/SKU; toàn bộ lần xử lý nằm trong một timeline.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-10

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Khách phải theo dõi trạng thái case, SLA dự kiến và trao đổi bổ sung.
- Source acceptance: Tin nhắn/bằng chứng gắn case; nội bộ và công khai được phân tách.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-11

- Source priority: Must. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Hệ thống phải ngăn số lượng return/exchange cộng dồn vượt số đã giao.
- Source acceptance: Kiểm tra cạnh tranh ở server; case đồng thời không vượt hạn mức.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-AFT-12

- Source priority: Should. Epic: MVP-11. Owner: backend after-sales.
- Requirement: Dashboard phải theo dõi aging, lý do, chi phí và tỷ lệ đổi trả theo SKU.
- Source acceptance: Có drill-down và loại trừ case test/cancel đúng định nghĩa.
- Planned verification: UC-08; TS-RET-01/02; TS-PAY-05.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-REV-01

- Source priority: Should. Epic: MVP-11. Owner: backend reviews.
- Requirement: Khách đăng nhập phải đánh giá product sau khi item được giao.
- Source acceptance: Một review hoạt động trên một order item; sửa có lịch sử.
- Planned verification: review verification/moderation/aggregate scenarios.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-REV-02

- Source priority: Should. Epic: MVP-11. Owner: backend reviews.
- Requirement: Review phải hỗ trợ rating, tiêu đề, nội dung và media theo giới hạn.
- Source acceptance: Upload qua kiểm tra an toàn; nội dung bắt buộc có validation.
- Planned verification: review verification/moderation/aggregate scenarios.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-REV-03

- Source priority: Must. Epic: MVP-11. Owner: backend reviews.
- Requirement: Hệ thống phải gắn nhãn mua hàng xác thực khi review liên kết order hợp lệ.
- Source acceptance: Không thể tự khai nhãn; nhãn mất nếu order gian lận theo policy.
- Planned verification: review verification/moderation/aggregate scenarios.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-REV-04

- Source priority: Must. Epic: MVP-11. Owner: backend reviews.
- Requirement: Moderator phải duyệt/ẩn review bằng reason code mà không sửa nội dung người dùng.
- Source acceptance: Action có audit; người dùng nhận thông báo nếu policy yêu cầu.
- Planned verification: review verification/moderation/aggregate scenarios.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-REV-05

- Source priority: Should. Epic: MVP-11. Owner: backend reviews.
- Requirement: Khách phải báo cáo nội dung vi phạm và hệ thống chống spam/rate abuse.
- Source acceptance: Một người không spam báo cáo; queue moderation có priority.
- Planned verification: review verification/moderation/aggregate scenarios.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-REV-06

- Source priority: Must. Epic: MVP-11. Owner: backend reviews.
- Requirement: Rating aggregate phải cập nhật từ review đủ điều kiện.
- Source acceptance: Ẩn/xóa theo policy cập nhật lại count/average nhất quán.
- Planned verification: review verification/moderation/aggregate scenarios.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-REV-07

- Source priority: Could. Epic: MVP-11. Owner: backend reviews.
- Requirement: Nhân viên được ủy quyền phải trả lời review hoặc câu hỏi dưới danh nghĩa thương hiệu.
- Source acceptance: Câu trả lời có badge, actor nội bộ và lịch sử audit.
- Planned verification: review verification/moderation/aggregate scenarios.
- Dependencies / file scope: MVP-11 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-01

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Marketing phải tạo promotion theo SKU/category, ngưỡng, nhóm khách, thời gian và quota.
- Source acceptance: Rule có preview, priority, stacking và timezone; không áp dụng ngoài thời gian.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-02

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Hệ thống phải phát hành voucher dạng chung hoặc duy nhất và theo dõi redemption.
- Source acceptance: Redemption nguyên tử; hủy/hoàn trả quota theo policy.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-03

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Admin phải quản lý trang nội dung, menu, banner và landing page với draft/preview/publish.
- Source acceptance: Draft không public; nội dung có version và rollback.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-04

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: CMS phải hỗ trợ metadata SEO, canonical, redirect và sitemap.
- Source acceptance: Không tạo duplicate canonical; redirect vòng bị chặn.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-05

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Hệ thống phải gửi email/SMS/Zalo hoặc kênh cấu hình cho sự kiện giao dịch.
- Source acceptance: Template đúng locale, không lộ dữ liệu thừa; delivery status được log.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-06

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Thông báo phải dùng event và queue, retry có backoff và dead-letter handling.
- Source acceptance: Lỗi kênh không rollback giao dịch; không gửi trùng ngoài ngưỡng.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-07

- Source priority: Should. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Admin phải quản lý template có biến cho phép và preview dữ liệu mẫu.
- Source acceptance: Biến không hợp lệ bị chặn; HTML được sanitize.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-08

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Hệ thống phải cung cấp dashboard doanh thu, đơn, conversion, tồn, fulfillment và hậu mãi.
- Source acceptance: KPI có định nghĩa, thời điểm cập nhật và filter nhất quán.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-09

- Source priority: Should. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Người có quyền phải export báo cáo chạy nền và nhận link tải có hạn.
- Source acceptance: Export theo phạm vi quyền, che PII, có audit và tự xóa theo retention.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-10

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Hệ thống phải lưu audit log cho thao tác nhạy cảm với before/after hợp lý.
- Source acceptance: Không cho sửa/xóa từ admin; tìm kiếm theo actor/resource/time.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-11

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Admin phải quản lý cấu hình nghiệp vụ có version và effective time.
- Source acceptance: Thay đổi rủi ro cao cần review; runtime đọc version xác định.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-12

- Source priority: Should. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Hệ thống phải có feature flag cho rollout an toàn theo môi trường/nhóm người dùng.
- Source acceptance: Tắt flag phục hồi hành vi cũ; action được audit.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-13

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Dashboard vận hành phải hiển thị hàng đợi cần can thiệp và cảnh báo ưu tiên.
- Source acceptance: Mỗi alert có owner, severity, tuổi và link tới dữ liệu liên quan.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.

## FR-OPS-14

- Source priority: Must. Epic: MVP-12. Owner: bounded operations owners.
- Requirement: Hệ thống phải hỗ trợ health/status cho tích hợp và job nền.
- Source acceptance: Ops thấy độ trễ, lỗi gần nhất, backlog và có runbook liên kết.
- Planned verification: UC-11; TS-PRM-01; TS-PRV-01; operational replay.
- Dependencies / file scope: MVP-12 in MVP_BACKLOG.md.
- Status: PROPOSED / NOT IMPLEMENTED; runtime verification NOT RUN.
