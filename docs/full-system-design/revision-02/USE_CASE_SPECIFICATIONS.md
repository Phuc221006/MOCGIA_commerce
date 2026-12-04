# Đặc Tả Chức Năng Use Case — Mộc Gia Commerce (`revision-02`)

**Phạm vi:** 44 Use Case đồng bộ hoàn toàn với 12 sơ đồ UML (`UC-00A`, `UC-00B`, `UC-01`..`UC-10`).  
**Cấu trúc đặc tả:** 10 mục chuẩn học thuật; Luồng sự kiện chính trình bày dạng bảng `STT | Hành động Actor | Phản hồi hệ thống`. Chi tiết API, bảng CSDL, mã nguồn và kiểm thử được tách sang **Phụ lục Truy vết Kỹ thuật** ở cuối tài liệu.

---

## 1. UC-01.1: Xem trang chủ và bộ sưu tập nổi bật

1. **Mã Use Case:** `UC-01.1` *(Sơ đồ: `UC-01`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xem trang chủ và bộ sưu tập nổi bật
3. **Mô tả:** Người mua hàng truy cập trang chủ để xem giới thiệu thương hiệu và danh sách sản phẩm nội thất nổi bật.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng có kết nối mạng và truy cập trang chủ của hệ thống.
6. **Hậu điều kiện:** Hệ thống hiển thị giao diện trang chủ cùng tối đa 8 sản phẩm nổi bật đang mở bán.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Truy cập địa chỉ trang chủ của cửa hàng. | Hệ thống tải nội dung giới thiệu thương hiệu và danh mục nổi bật. |
| 2 | Cuộn xem khu vực bộ sưu tập sản phẩm nổi bật. | Hệ thống truy vấn danh sách sản phẩm đang hoạt động và hiển thị tối đa 8 sản phẩm kèm ảnh, tên và mức giá. |
| 3 | Chọn một sản phẩm nổi bật hoặc liên kết xem toàn bộ. | Hệ thống điều hướng sang trang chi tiết sản phẩm hoặc trang danh mục tương ứng. |

8. **Luồng thay thế:**
   - Không có sản phẩm nổi bật khả dụng: hệ thống hiển thị thông báo trống và liên kết sang trang danh mục.
9. **Luồng ngoại lệ:**
   - Lỗi kết nối máy chủ khi tải bộ sưu tập: hệ thống hiển thị thông báo lỗi tải dữ liệu và cho phép thử lại.
10. **Quy tắc nghiệp vụ:**
   - Chỉ hiển thị sản phẩm ở trạng thái đang mở bán.
   - Giới hạn tối đa 8 sản phẩm nổi bật trên trang chủ.

---

## 2. UC-01.2: Tìm kiếm nhanh sản phẩm

1. **Mã Use Case:** `UC-01.2` *(Sơ đồ: `UC-01`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Tìm kiếm nhanh sản phẩm
3. **Mô tả:** Người mua hàng nhập từ khóa tại thanh tìm kiếm đầu trang để chuyển nhanh đến kết quả tìm kiếm sản phẩm.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng đang ở trang bất kỳ có thanh điều hướng đầu trang.
6. **Hậu điều kiện:** Hệ thống chuyển hướng sang trang danh mục kèm từ khóa tìm kiếm và hiển thị kết quả phù hợp.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn ô tìm kiếm trên thanh điều hướng. | Hệ thống kích hoạt ô nhập từ khóa. |
| 2 | Nhập từ khóa tên hoặc loại sản phẩm và gửi yêu cầu. | Hệ thống chuyển sang trang danh mục với tham số từ khóa và lọc danh sách sản phẩm phù hợp. |

8. **Luồng thay thế:**
   - Người mua hàng gửi từ khóa rỗng: hệ thống mở trang danh mục hiển thị toàn bộ sản phẩm đang mở bán.
9. **Luồng ngoại lệ:**
   - Không có sản phẩm khớp từ khóa: hệ thống hiển thị thông báo không tìm thấy và gợi ý xóa bộ lọc.
10. **Quy tắc nghiệp vụ:**
   - Hỗ trợ tìm kiếm tiếng Việt có dấu và không dấu.

---

## 3. UC-02.1: Đăng ký tài khoản

1. **Mã Use Case:** `UC-02.1` *(Sơ đồ: `UC-02`, Trạng thái: `PARTIALLY IMPLEMENTED`)*
2. **Tên Use Case:** Đăng ký tài khoản
3. **Mô tả:** Khách vãng lai tạo tài khoản thành viên mới bằng email, họ tên và mật khẩu.
4. **Actor:** Khách vãng lai
5. **Tiền điều kiện:** Người dùng chưa đăng nhập và chưa có tài khoản với email định đăng ký.
6. **Hậu điều kiện:** Tài khoản mới được tạo ở trạng thái chờ xác minh email và mã xác minh được sinh trong hệ thống.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang đăng ký và nhập họ tên, email, mật khẩu. | Hệ thống kiểm tra định dạng dữ liệu đầu vào và độ mạnh mật khẩu. |
| 2 | Xác nhận gửi biểu mẫu đăng ký. | Hệ thống kiểm tra tính duy nhất của email, mã hóa mật khẩu, lưu tài khoản mới và tạo yêu cầu xác minh email. |
| 3 | Nhận thông báo đăng ký thành công. | Hệ thống hiển thị hướng dẫn kiểm tra email để xác minh tài khoản. |

8. **Luồng thay thế:**
   - Trong môi trường thử nghiệm nội bộ chưa kết nối máy chủ gửi thư, hệ thống trả về mã xác minh phục vụ kiểm thử theo cấu hình cho phép.
9. **Luồng ngoại lệ:**
   - Email đã tồn tại trong hệ thống: từ chối đăng ký và thông báo lỗi.
   - Mật khẩu không đạt độ dài/độ phức tạp tối thiểu: yêu cầu nhập lại.
10. **Quy tắc nghiệp vụ:**
   - Mỗi email chỉ gắn với một tài khoản khách hàng.
   - Mật khẩu phải được băm an toàn trước khi lưu trữ.
   - Tài khoản mới được gán vai trò khách hàng mặc định.

---

## 4. UC-02.2: Xác minh email tài khoản

1. **Mã Use Case:** `UC-02.2` *(Sơ đồ: `UC-02`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xác minh email tài khoản
3. **Mô tả:** Khách vãng lai kích hoạt tài khoản thông qua mã xác minh email hợp lệ.
4. **Actor:** Khách vãng lai
5. **Tiền điều kiện:** Tài khoản đã được đăng ký và đang có mã xác minh còn hiệu lực.
6. **Hậu điều kiện:** Trạng thái xác minh email của tài khoản được cập nhật thành đã xác minh.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở liên kết xác minh hoặc nhập mã xác minh trên trang xác thực. | Hệ thống kiểm tra tính hợp lệ và thời hạn của mã xác minh. |
| 2 | Xác nhận kích hoạt. | Hệ thống đánh dấu email đã xác minh, vô hiệu hóa mã đã dùng và thông báo thành công. |

8. **Luồng thay thế:**
   - Người dùng yêu cầu gửi lại mã xác minh mới khi mã cũ hết hạn.
9. **Luồng ngoại lệ:**
   - Mã xác minh không tồn tại, đã sử dụng hoặc hết hạn: hệ thống từ chối và thông báo lỗi.
10. **Quy tắc nghiệp vụ:**
   - Mỗi mã xác minh chỉ có giá trị sử dụng một lần trong thời hạn quy định.

---

## 5. UC-02.3: Đăng nhập hệ thống

1. **Mã Use Case:** `UC-02.3` *(Sơ đồ: `UC-02`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Đăng nhập hệ thống
3. **Mô tả:** Khách vãng lai xác thực bằng email và mật khẩu để bắt đầu phiên làm việc của Khách hàng.
4. **Actor:** Khách vãng lai
5. **Tiền điều kiện:** Người dùng có tài khoản hợp lệ đang hoạt động và chưa đăng nhập.
6. **Hậu điều kiện:** Phiên đăng nhập được thiết lập; nếu phiên khách trước đó có giỏ hàng tạm, giỏ hàng được hợp nhất vào tài khoản.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang đăng nhập, nhập email và mật khẩu. | Hệ thống kiểm tra thông tin đăng nhập và giới hạn tần suất thử sai. |
| 2 | Gửi yêu cầu đăng nhập. | Hệ thống xác thực mật khẩu, cấp phiên đăng nhập hợp lệ và chuyển hướng về trang tài khoản hoặc trang trước đó. |

8. **Luồng thay thế:**
   - Hợp nhất giỏ hàng khi đăng nhập: nếu trình duyệt đang có giỏ hàng tạm chứa sản phẩm, hệ thống tự động hợp nhất các mặt hàng vào giỏ hàng của tài khoản ngay sau khi đăng nhập thành công.
9. **Luồng ngoại lệ:**
   - Sai email hoặc mật khẩu: hệ thống từ chối và ghi nhận nhật ký bảo mật.
   - Vượt quá số lần thử sai cho phép: hệ thống tạm khóa yêu cầu đăng nhập theo cơ chế chống dò mật khẩu.
10. **Quy tắc nghiệp vụ:**
   - Áp dụng giới hạn tần suất đăng nhập để chống tấn công dò mật khẩu.
   - Hợp nhất giỏ hàng đảm bảo không tạo dòng trùng lặp cho cùng một phiên bản sản phẩm.

---

## 6. UC-02.4: Yêu cầu khôi phục mật khẩu

1. **Mã Use Case:** `UC-02.4` *(Sơ đồ: `UC-02`, Trạng thái: `PARTIALLY IMPLEMENTED`)*
2. **Tên Use Case:** Yêu cầu khôi phục mật khẩu
3. **Mô tả:** Khách vãng lai gửi yêu cầu đặt lại mật khẩu khi quên mật khẩu đăng nhập.
4. **Actor:** Khách vãng lai
5. **Tiền điều kiện:** Người dùng chưa đăng nhập và nhớ địa chỉ email tài khoản.
6. **Hậu điều kiện:** Nếu email tồn tại, hệ thống tạo yêu cầu đặt lại mật khẩu có thời hạn.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang quên mật khẩu và nhập địa chỉ email. | Hệ thống kiểm tra định dạng email và giới hạn tần suất yêu cầu. |
| 2 | Gửi yêu cầu khôi phục. | Hệ thống sinh mã đặt lại mật khẩu có thời hạn (nếu email tồn tại) và hiển thị thông báo chung xác nhận đã tiếp nhận yêu cầu. |

8. **Luồng thay thế:**
   - Trong môi trường demo/local chưa tích hợp SMTP thật, mã đặt lại được cung cấp có kiểm soát theo cấu hình thử nghiệm.
9. **Luồng ngoại lệ:**
   - Gửi quá nhiều yêu cầu liên tiếp: hệ thống từ chối tạm thời do vượt giới hạn tần suất.
10. **Quy tắc nghiệp vụ:**
   - Thông báo phản hồi không tiết lộ email có tồn tại trong hệ thống hay không để bảo vệ quyền riêng tư.

---

## 7. UC-02.5: Đặt lại mật khẩu

1. **Mã Use Case:** `UC-02.5` *(Sơ đồ: `UC-02`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Đặt lại mật khẩu
3. **Mô tả:** Khách vãng lai thiết lập mật khẩu mới bằng mã khôi phục hợp lệ.
4. **Actor:** Khách vãng lai
5. **Tiền điều kiện:** Người dùng có mã khôi phục mật khẩu còn hiệu lực.
6. **Hậu điều kiện:** Mật khẩu mới được cập nhật và các phiên đăng nhập cũ bị thu hồi.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang đặt lại mật khẩu, nhập mã xác nhận và mật khẩu mới. | Hệ thống kiểm tra tính hợp lệ của mã khôi phục và quy tắc mật khẩu. |
| 2 | Xác nhận đổi mật khẩu. | Hệ thống cập nhật mật khẩu mới, đánh dấu mã đã sử dụng và thu hồi các phiên làm việc trước đó. |

8. **Luồng thay thế:**
   - Không có.
9. **Luồng ngoại lệ:**
   - Mã khôi phục không hợp lệ hoặc đã hết hạn: từ chối cập nhật và yêu cầu gửi lại yêu cầu khôi phục.
10. **Quy tắc nghiệp vụ:**
   - Mã khôi phục chỉ dùng một lần; sau khi đổi mật khẩu thành công phải vô hiệu hóa các phiên đăng nhập cũ.

---

## 8. UC-02.6: Đăng xuất tài khoản

1. **Mã Use Case:** `UC-02.6` *(Sơ đồ: `UC-02`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Đăng xuất tài khoản
3. **Mô tả:** Khách hàng kết thúc phiên đăng nhập hiện tại trên trình duyệt.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đang đăng nhập vào hệ thống.
6. **Hậu điều kiện:** Phiên làm việc hiện tại bị thu hồi và trạng thái người dùng trở về Khách vãng lai.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn chức năng đăng xuất trên thanh điều hướng hoặc trang tài khoản. | Hệ thống thu hồi phiên làm việc hiện tại và xóa thông tin xác thực trên trình duyệt. |
| 2 | Hoàn tất đăng xuất. | Hệ thống chuyển hướng về trang chủ hoặc trang đăng nhập. |

8. **Luồng thay thế:**
   - Phiên làm việc đã hết hạn trước khi bấm đăng xuất: hệ thống vẫn dọn trạng thái trên trình duyệt an toàn.
9. **Luồng ngoại lệ:**
   - Không có ngoại lệ nghiệp vụ nghiêm trọng.
10. **Quy tắc nghiệp vụ:**
   - Phiên sau khi đăng xuất không thể tái sử dụng để gia hạn đăng nhập.

---

## 9. UC-03.1: Xem và cập nhật hồ sơ cá nhân

1. **Mã Use Case:** `UC-03.1` *(Sơ đồ: `UC-03`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xem và cập nhật hồ sơ cá nhân
3. **Mô tả:** Khách hàng xem thông tin tài khoản hiện tại và chỉnh sửa họ tên, số điện thoại liên hệ.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đã đăng nhập.
6. **Hậu điều kiện:** Thông tin hồ sơ cá nhân mới được lưu trữ.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang hồ sơ cá nhân. | Hệ thống tải thông tin họ tên, email và số điện thoại hiện tại của khách hàng. |
| 2 | Chỉnh sửa thông tin cho phép và gửi lưu thay đổi. | Hệ thống kiểm tra hợp lệ dữ liệu, cập nhật hồ sơ và thông báo lưu thành công. |

8. **Luồng thay thế:**
   - Khách hàng chỉ xem thông tin mà không thay đổi dữ liệu.
9. **Luồng ngoại lệ:**
   - Dữ liệu họ tên trống hoặc số điện thoại sai định dạng: từ chối lưu và hiển thị lỗi tại trường nhập.
10. **Quy tắc nghiệp vụ:**
   - Email đăng nhập không được phép thay đổi trực tiếp trên trang hồ sơ cá nhân.

---

## 10. UC-03.2: Xem danh sách địa chỉ giao hàng

1. **Mã Use Case:** `UC-03.2` *(Sơ đồ: `UC-03`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xem danh sách địa chỉ giao hàng
3. **Mô tả:** Khách hàng xem toàn bộ địa chỉ giao hàng đã lưu trong sổ địa chỉ.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đã đăng nhập.
6. **Hậu điều kiện:** Danh sách địa chỉ của khách hàng được hiển thị kèm nhãn địa chỉ mặc định.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Truy cập mục sổ địa chỉ trong trang tài khoản. | Hệ thống truy vấn danh sách địa chỉ thuộc quyền sở hữu của khách hàng. |
| 2 | Quan sát danh sách địa chỉ. | Hệ thống hiển thị người nhận, số điện thoại, địa chỉ chi tiết và đánh dấu địa chỉ mặc định. |

8. **Luồng thay thế:**
   - Khách hàng chưa có địa chỉ nào: hiển thị trạng thái trống và nút thêm địa chỉ mới.
9. **Luồng ngoại lệ:**
   - Phiên đăng nhập hết hạn: chuyển hướng sang trang đăng nhập.
10. **Quy tắc nghiệp vụ:**
   - Khách hàng chỉ được xem địa chỉ thuộc chính tài khoản của mình.

---

## 11. UC-03.3: Thêm địa chỉ giao hàng

1. **Mã Use Case:** `UC-03.3` *(Sơ đồ: `UC-03`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Thêm địa chỉ giao hàng
3. **Mô tả:** Khách hàng tạo mới một địa chỉ giao hàng vào sổ địa chỉ cá nhân.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đã đăng nhập.
6. **Hậu điều kiện:** Địa chỉ mới được lưu vào sổ địa chỉ; nếu chọn mặc định thì bỏ mặc định ở địa chỉ cũ.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn thêm địa chỉ mới và nhập đầy đủ thông tin người nhận, điện thoại, địa chỉ chi tiết (số nhà/đường), phường/xã và tỉnh/thành phố. | Hệ thống kiểm tra đầy đủ các trường bắt buộc. |
| 2 | Xác nhận lưu địa chỉ. | Hệ thống lưu địa chỉ mới và cập nhật danh sách hiển thị. |

8. **Luồng thay thế:**
   - Địa chỉ đầu tiên được thêm tự động hoặc theo lựa chọn được đánh dấu là mặc định.
9. **Luồng ngoại lệ:**
   - Thiếu thông tin bắt buộc hoặc số điện thoại không hợp lệ: từ chối lưu và báo lỗi.
10. **Quy tắc nghiệp vụ:**
   - Tại một thời điểm, mỗi khách hàng chỉ có tối đa một địa chỉ mặc định.

---

## 12. UC-03.4: Cập nhật địa chỉ giao hàng

1. **Mã Use Case:** `UC-03.4` *(Sơ đồ: `UC-03`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Cập nhật địa chỉ giao hàng
3. **Mô tả:** Khách hàng chỉnh sửa nội dung địa chỉ đã lưu hoặc đặt làm địa chỉ mặc định.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đã đăng nhập và có ít nhất một địa chỉ trong sổ địa chỉ.
6. **Hậu điều kiện:** Thông tin địa chỉ hoặc trạng thái mặc định được cập nhật.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn địa chỉ cần chỉnh sửa và thay đổi thông tin hoặc đánh dấu mặc định. | Hệ thống kiểm tra quyền sở hữu địa chỉ và tính hợp lệ dữ liệu. |
| 2 | Lưu thay đổi. | Hệ thống cập nhật bản ghi địa chỉ và làm mới danh sách. |

8. **Luồng thay thế:**
   - Chỉ đổi trạng thái mặc định nhanh từ danh sách địa chỉ.
9. **Luồng ngoại lệ:**
   - Địa chỉ không tồn tại hoặc không thuộc quyền sở hữu của khách hàng: từ chối thao tác.
10. **Quy tắc nghiệp vụ:**
   - Việc thay đổi địa chỉ trong sổ địa chỉ không ảnh hưởng đến địa chỉ giao hàng đã chốt trên các đơn hàng cũ.

---

## 13. UC-03.5: Xóa địa chỉ giao hàng

1. **Mã Use Case:** `UC-03.5` *(Sơ đồ: `UC-03`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xóa địa chỉ giao hàng
3. **Mô tả:** Khách hàng xóa một địa chỉ giao hàng không còn sử dụng khỏi sổ địa chỉ.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đã đăng nhập và địa chỉ cần xóa thuộc sở hữu của khách hàng.
6. **Hậu điều kiện:** Địa chỉ bị xóa khỏi sổ địa chỉ hiển thị của khách hàng.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn nút xóa tại một địa chỉ trong sổ địa chỉ. | Hệ thống yêu cầu xác nhận hoặc thực hiện kiểm tra quyền sở hữu. |
| 2 | Xác nhận xóa. | Hệ thống xóa địa chỉ và cập nhật lại danh sách sổ địa chỉ. |

8. **Luồng thay thế:**
   - Khách hàng hủy thao tác xóa: địa chỉ được giữ nguyên.
9. **Luồng ngoại lệ:**
   - Địa chỉ không thuộc tài khoản đang đăng nhập: từ chối xóa.
10. **Quy tắc nghiệp vụ:**
   - Xóa địa chỉ không làm mất dữ liệu giao hàng đã chụp trên các đơn hàng đã đặt.

---

## 14. UC-04.1: Xem danh sách sản phẩm

1. **Mã Use Case:** `UC-04.1` *(Sơ đồ: `UC-04`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xem danh sách sản phẩm
3. **Mô tả:** Người mua hàng duyệt danh sách sản phẩm nội thất có phân trang trên trang danh mục.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Hệ thống có dữ liệu sản phẩm đang ở trạng thái mở bán.
6. **Hậu điều kiện:** Danh sách sản phẩm theo trang được hiển thị kèm giá bán và tình trạng cung ứng.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Truy cập trang danh mục sản phẩm. | Hệ thống tải danh sách sản phẩm đang mở bán theo trang mặc định và các bộ đếm thuộc tính. |
| 2 | Chuyển trang kết quả. | Hệ thống tải trang sản phẩm tiếp theo tương ứng. |

8. **Luồng thay thế:**
   - Không có sản phẩm nào thỏa điều kiện hiển thị: hiển thị thông báo danh sách trống.
9. **Luồng ngoại lệ:**
   - Lỗi tải dữ liệu từ máy chủ: hiển thị thông báo lỗi và nút tải lại.
10. **Quy tắc nghiệp vụ:**
   - Chỉ hiển thị sản phẩm đã xuất bản/đang mở bán.

---

## 15. UC-04.2: Tìm kiếm sản phẩm

1. **Mã Use Case:** `UC-04.2` *(Sơ đồ: `UC-04`, Trạng thái: `PARTIALLY IMPLEMENTED`)*
2. **Tên Use Case:** Tìm kiếm sản phẩm
3. **Mô tả:** Người mua hàng tìm kiếm sản phẩm theo từ khóa tiếng Việt trên trang danh mục.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng đang ở trang danh mục.
6. **Hậu điều kiện:** Hệ thống trả về các sản phẩm khớp với từ khóa tìm kiếm.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhập từ khóa sản phẩm vào khung tìm kiếm trên trang danh mục và gửi yêu cầu. | Hệ thống đối chiếu từ khóa theo tên sản phẩm, mô tả và thuộc tính. |
| 2 | Xem kết quả trả về. | Hệ thống hiển thị danh sách sản phẩm khớp và số lượng kết quả. |

8. **Luồng thay thế:**
   - Xóa từ khóa tìm kiếm để quay lại danh sách toàn bộ.
9. **Luồng ngoại lệ:**
   - Không có sản phẩm phù hợp: hiển thị gợi ý điều chỉnh từ khóa hoặc xóa bộ lọc.
10. **Quy tắc nghiệp vụ:**
   - Tìm kiếm tiếng Việt hỗ trợ chuẩn hóa dấu.
   - Gợi ý tự động (autocomplete) và sửa lỗi chính tả thuộc phạm vi nâng cao chưa triển khai.

---

## 16. UC-04.3: Lọc và sắp xếp sản phẩm

1. **Mã Use Case:** `UC-04.3` *(Sơ đồ: `UC-04`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Lọc và sắp xếp sản phẩm
3. **Mô tả:** Người mua hàng thu hẹp kết quả theo danh mục, không gian phòng, phong cách, chất liệu, màu sắc, khoảng giá, kích thước và sắp xếp thứ tự.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng đang ở trang danh mục.
6. **Hậu điều kiện:** Danh sách sản phẩm và số lượng từng nhóm lọc được cập nhật chính xác theo tiêu chí đã chọn.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn một hoặc nhiều tiêu chí lọc (danh mục, phòng, phong cách, chất liệu, màu sắc, khoảng giá, tình trạng còn hàng) hoặc tiêu chí sắp xếp. | Hệ thống tính toán lại tập sản phẩm phù hợp trên cùng biến thể và cập nhật số lượng facet. |
| 2 | Xem danh sách sau khi lọc/sắp xếp. | Hệ thống hiển thị danh sách mới và giữ trạng thái bộ lọc trên đường dẫn. |

8. **Luồng thay thế:**
   - Chọn xóa toàn bộ bộ lọc để khôi phục danh sách ban đầu.
9. **Luồng ngoại lệ:**
   - Kết hợp bộ lọc không có sản phẩm nào khớp: hiển thị trạng thái rỗng kèm nút đặt lại bộ lọc.
10. **Quy tắc nghiệp vụ:**
   - Các tiêu chí lọc thuộc tính (màu sắc, chất liệu, giá, còn hàng) phải khớp trên cùng một phiên bản sản phẩm khả dụng.

---

## 17. UC-04.4: Xem chi tiết sản phẩm

1. **Mã Use Case:** `UC-04.4` *(Sơ đồ: `UC-04`, Trạng thái: `PARTIALLY IMPLEMENTED`)*
2. **Tên Use Case:** Xem chi tiết sản phẩm
3. **Mô tả:** Người mua hàng xem thông tin chi tiết, hình ảnh, kích thước, chất liệu, giá bán và tình trạng tồn kho của một sản phẩm.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Sản phẩm tồn tại và đang ở trạng thái mở bán.
6. **Hậu điều kiện:** Trang chi tiết sản phẩm hiển thị đầy đủ thông tin của phiên bản mặc định hoặc phiên bản được chỉ định.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn một sản phẩm từ trang chủ hoặc danh mục. | Hệ thống tải thông tin sản phẩm, thư viện ảnh, thông số kỹ thuật, các tùy chọn biến thể, giá bán và tình trạng tồn kho định tính. |
| 2 | Xem thư viện ảnh và thông số sản phẩm. | Hệ thống hiển thị hình ảnh và thông tin chi tiết tương ứng. |

8. **Luồng thay thế:**
   - Người mua truy cập liên kết có chỉ định sẵn phiên bản sản phẩm cụ thể.
9. **Luồng ngoại lệ:**
   - Sản phẩm không tồn tại hoặc đã ngừng kinh doanh: hệ thống hiển thị trang không tìm thấy sản phẩm.
10. **Quy tắc nghiệp vụ:**
   - Không hiển thị số lượng tồn kho chính xác; chỉ hiển thị trạng thái định tính (Còn hàng, Sắp hết hàng, Hết hàng).

---

## 18. UC-04.5: Chọn phiên bản sản phẩm

1. **Mã Use Case:** `UC-04.5` *(Sơ đồ: `UC-04`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Chọn phiên bản sản phẩm
3. **Mô tả:** Người mua hàng chọn các thuộc tính biến thể (kích thước, màu sắc, chất liệu) để xác định phiên bản sản phẩm muốn mua.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng đang ở trang chi tiết sản phẩm có nhiều biến thể.
6. **Hậu điều kiện:** Hệ thống hiển thị giá bán, ảnh và trạng thái còn hàng chính xác của phiên bản đã chọn.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn giá trị thuộc tính (ví dụ màu sắc hoặc kích thước) trên bộ chọn biến thể. | Hệ thống xác định đúng phiên bản khớp bộ thuộc tính, cập nhật giá bán và tình trạng tồn kho. |
| 2 | Kiểm tra khả năng thêm vào giỏ. | Hệ thống bật hoặc khóa nút thêm vào giỏ tùy theo tình trạng khả dụng của phiên bản. |

8. **Luồng thay thế:**
   - Không có.
9. **Luồng ngoại lệ:**
   - Tổ hợp thuộc tính không có phiên bản khả dụng: hệ thống báo phiên bản không khả dụng và không tự ý thay thế sang phiên bản khác.
10. **Quy tắc nghiệp vụ:**
   - Mỗi tổ hợp thuộc tính chỉ ánh xạ đúng một phiên bản bán hàng duy nhất, không tự động chuyển sang phiên bản thay thế khi hết hàng.

---

## 19. UC-05.1: Xem giỏ hàng

1. **Mã Use Case:** `UC-05.1` *(Sơ đồ: `UC-05`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xem giỏ hàng
3. **Mô tả:** Người mua hàng xem danh sách các sản phẩm đã chọn trong giỏ hàng kèm đơn giá, thành tiền và trạng thái khả dụng mới nhất.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng truy cập vào trang giỏ hàng.
6. **Hậu điều kiện:** Giỏ hàng hiển thị danh sách mặt hàng với giá và trạng thái tồn kho được tính lại chính xác.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang giỏ hàng. | Hệ thống đọc giỏ hàng theo phiên hiện tại (khách vãng lai hoặc tài khoản), tính lại đơn giá và kiểm tra tình trạng còn hàng của từng mặt hàng. |
| 2 | Xem tóm tắt giỏ hàng. | Hệ thống hiển thị từng dòng hàng, tạm tính và cảnh báo nếu có sản phẩm vừa hết hàng hoặc thay đổi giá. |

8. **Luồng thay thế:**
   - Giỏ hàng chưa có sản phẩm nào: hiển thị trạng thái giỏ hàng trống kèm liên kết quay lại danh mục.
9. **Luồng ngoại lệ:**
   - Lỗi tải giỏ hàng: hiển thị thông báo lỗi và cho phép tải lại.
10. **Quy tắc nghiệp vụ:**
   - Giỏ hàng không giữ tồn kho trước khi đặt hàng.
   - Đơn giá hiển thị luôn được tính lại từ hệ thống, không tin cậy giá lưu ở trình duyệt.

---

## 20. UC-05.2: Thêm sản phẩm vào giỏ hàng

1. **Mã Use Case:** `UC-05.2` *(Sơ đồ: `UC-05`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Thêm sản phẩm vào giỏ hàng
3. **Mô tả:** Người mua hàng thêm một phiên bản sản phẩm khả dụng với số lượng mong muốn vào giỏ hàng.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Phiên bản sản phẩm đang mở bán và còn hàng khả dụng.
6. **Hậu điều kiện:** Sản phẩm được thêm (hoặc cộng dồn số lượng) vào giỏ hàng và tổng số lượng hiển thị được cập nhật.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn số lượng và bấm nút thêm vào giỏ trên trang chi tiết sản phẩm. | Hệ thống kiểm tra trạng thái mở bán, tồn kho khả dụng và giới hạn số lượng. |
| 2 | Xác nhận thêm thành công. | Hệ thống lưu dòng hàng vào giỏ, tính lại tổng tiền và hiển thị thông báo đã thêm vào giỏ. |

8. **Luồng thay thế:**
   - Phiên bản đã có sẵn trong giỏ: hệ thống cộng dồn số lượng mới vào dòng hàng hiện có.
9. **Luồng ngoại lệ:**
   - Sản phẩm hết hàng hoặc số lượng vượt quá mức khả dụng: từ chối thêm và thông báo lý do.
10. **Quy tắc nghiệp vụ:**
   - Thêm vào giỏ không trừ hoặc giữ tồn kho thực tế.

---

## 21. UC-05.3: Cập nhật số lượng sản phẩm trong giỏ

1. **Mã Use Case:** `UC-05.3` *(Sơ đồ: `UC-05`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Cập nhật số lượng sản phẩm trong giỏ
3. **Mô tả:** Người mua hàng tăng hoặc giảm số lượng của một mặt hàng đang có trong giỏ hàng.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Mặt hàng đang tồn tại trong giỏ hàng của người mua.
6. **Hậu điều kiện:** Số lượng dòng hàng và tổng tạm tính giỏ hàng được cập nhật.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Thay đổi số lượng của một dòng hàng trong giỏ. | Hệ thống kiểm tra số lượng hợp lệ (>= 1) và tồn kho khả dụng tương ứng. |
| 2 | Lưu cập nhật. | Hệ thống cập nhật số lượng và tính lại thành tiền, tổng giỏ hàng. |

8. **Luồng thay thế:**
   - Không có.
9. **Luồng ngoại lệ:**
   - Số lượng vượt quá tồn kho khả dụng hoặc không hợp lệ: hệ thống từ chối và thông báo số lượng tối đa cho phép.
10. **Quy tắc nghiệp vụ:**
   - Số lượng cập nhật phải là số nguyên dương và không vượt quá ngưỡng tồn kho khả dụng.

---

## 22. UC-05.4: Xóa sản phẩm khỏi giỏ hàng

1. **Mã Use Case:** `UC-05.4` *(Sơ đồ: `UC-05`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xóa sản phẩm khỏi giỏ hàng
3. **Mô tả:** Người mua hàng loại bỏ một dòng sản phẩm cụ thể khỏi giỏ hàng.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Giỏ hàng có ít nhất một mặt hàng.
6. **Hậu điều kiện:** Dòng sản phẩm được xóa khỏi giỏ và tổng tiền được tính lại.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn xóa một dòng sản phẩm trong giỏ hàng. | Hệ thống xóa dòng hàng khỏi giỏ và tính lại tổng tạm tính. |
| 2 | Hiển thị giỏ hàng cập nhật. | Hệ thống cập nhật danh sách còn lại (hoặc trạng thái giỏ trống nếu không còn mặt hàng nào). |

8. **Luồng thay thế:**
   - Không có.
9. **Luồng ngoại lệ:**
   - Dòng hàng không tồn tại trong giỏ hiện tại: trả về lỗi không tìm thấy và đồng bộ lại giỏ hàng.
10. **Quy tắc nghiệp vụ:**
   - Chỉ được phép xóa dòng hàng thuộc giỏ hàng của chính phiên hiện tại.

---

## 23. UC-05.5: Làm trống giỏ hàng

1. **Mã Use Case:** `UC-05.5` *(Sơ đồ: `UC-05`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Làm trống giỏ hàng
3. **Mô tả:** Người mua hàng xóa toàn bộ các sản phẩm đang có trong giỏ hàng chỉ bằng một thao tác.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Giỏ hàng hiện tại đang có ít nhất một sản phẩm.
6. **Hậu điều kiện:** Toàn bộ dòng hàng trong giỏ bị xóa; tổng số lượng và tạm tính trở về 0.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn chức năng làm trống giỏ hàng trên trang giỏ hàng. | Hệ thống xóa toàn bộ các dòng hàng thuộc giỏ hiện tại. |
| 2 | Hoàn tất làm trống giỏ. | Hệ thống hiển thị giao diện giỏ hàng trống. |

8. **Luồng thay thế:**
   - Giỏ hàng đã trống sẵn: thao tác hoàn tất an toàn mà không phát sinh lỗi.
9. **Luồng ngoại lệ:**
   - Lỗi kết nối máy chủ: giữ nguyên trạng thái giỏ và thông báo thử lại.
10. **Quy tắc nghiệp vụ:**
   - Thao tác làm trống chỉ áp dụng cho giỏ hàng thuộc phiên/tài khoản đang thao tác.

---

## 24. UC-06.1: Xem báo giá đơn hàng

1. **Mã Use Case:** `UC-06.1` *(Sơ đồ: `UC-06`, Trạng thái: `IMPLEMENTED — DEMO ONLY`)*
2. **Tên Use Case:** Xem báo giá đơn hàng
3. **Mô tả:** Người mua hàng cung cấp địa chỉ giao hàng để hệ thống tính toán tạm tính, phí vận chuyển và tổng thanh toán dự kiến trước khi đặt hàng.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Giỏ hàng của người mua có ít nhất một sản phẩm khả dụng.
6. **Hậu điều kiện:** Hệ thống trả về báo giá đơn hàng có chữ ký xác thực và thời hạn hiệu lực.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Truy cập trang đặt hàng và nhập thông tin người nhận cùng địa chỉ giao hàng. | Hệ thống kiểm tra đầy đủ thông tin địa chỉ và khả năng cung ứng của từng mặt hàng trong giỏ. |
| 2 | Yêu cầu xem báo giá đơn hàng. | Hệ thống tính toán tiền hàng, phí vận chuyển, tổng thanh toán và hiển thị báo giá có hiệu lực trong 5 phút. |

8. **Luồng thay thế:**
   - Khách hàng đã đăng nhập chọn nhanh một địa chỉ có sẵn từ sổ địa chỉ để điền thông tin giao hàng.
9. **Luồng ngoại lệ:**
   - Giỏ hàng trống hoặc có sản phẩm vừa hết hàng: từ chối tạo báo giá và yêu cầu cập nhật giỏ hàng.
10. **Quy tắc nghiệp vụ:**
   - Phí giao hàng demo hiện cố định 50.000 VND cho phạm vi giao từ kho chuẩn.
   - Báo giá chỉ có hiệu lực trong 5 phút và được bảo vệ chống sửa đổi.

---

## 25. UC-06.2: Đặt hàng

1. **Mã Use Case:** `UC-06.2` *(Sơ đồ: `UC-06`, Trạng thái: `IMPLEMENTED — DEMO ONLY`)*
2. **Tên Use Case:** Đặt hàng
3. **Mô tả:** Người mua hàng xác nhận đặt hàng từ báo giá hợp lệ và chọn phương thức thanh toán để hệ thống tạo đơn hàng và giữ tồn kho.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua có giỏ hàng khả dụng và báo giá còn hiệu lực.
6. **Hậu điều kiện:** Đơn hàng được tạo kèm ảnh chụp giá/sản phẩm, tồn kho được giữ trong 15 phút và giỏ hàng được làm sạch.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Kiểm tra lại thông tin giao hàng, chọn phương thức thanh toán (COD hoặc trực tuyến mô phỏng) và xác nhận đặt hàng. | Hệ thống xác thực báo giá còn hạn, kiểm tra khóa chống gửi trùng yêu cầu, và giữ tồn kho 15 phút. |
| 2 | Tạo đơn hàng thành công. | Hệ thống lưu đơn hàng với các trạng thái độc lập, xóa giỏ hàng đã đặt và chuyển sang bước thanh toán hoặc trang xác nhận đơn hàng. |

8. **Luồng thay thế:**
   - Khách hàng đã đăng nhập chọn địa chỉ giao hàng từ sổ địa chỉ cá nhân.
   - Người mua bấm đặt hàng nhiều lần do mạng chậm: hệ thống nhận diện yêu cầu trùng lặp và trả về đúng đơn hàng đã tạo, không tạo đơn mới.
9. **Luồng ngoại lệ:**
   - Báo giá hết hạn (> 5 phút): yêu cầu tính lại báo giá.
   - Tồn kho vừa hết do có người đặt trước: từ chối tạo đơn và thông báo sản phẩm hết hàng.
10. **Quy tắc nghiệp vụ:**
   - Cho phép đặt hàng không cần đăng nhập (Guest Checkout theo DEC-039).
   - Tồn kho khả dụng (ATP = on_hand - reserved - blocked >= 0) được giữ trong 15 phút; quá hạn chưa thanh toán hệ thống tự động giải phóng giữ tồn.
   - Đơn hàng lưu bản chụp giá và thông tin sản phẩm tại thời điểm đặt.

---

## 26. UC-07.1: Thanh toán khi nhận hàng

1. **Mã Use Case:** `UC-07.1` *(Sơ đồ: `UC-07`, Trạng thái: `IMPLEMENTED — DEMO ONLY`)*
2. **Tên Use Case:** Thanh toán khi nhận hàng
3. **Mô tả:** Người mua hàng chọn phương thức thanh toán tiền mặt khi giao hàng (COD) ngay khi xác nhận đặt hàng.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng đang ở bước xác nhận đặt hàng với báo giá còn hiệu lực (<= 5 phút) và chọn phương thức thanh toán COD.
6. **Hậu điều kiện:** Đơn hàng được tạo ở trạng thái CONFIRMED và trạng thái thanh toán UNPAID; tồn kho được giữ và tiêu thụ ngay; không phát sinh phiên thanh toán trực tuyến.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn phương thức thanh toán khi nhận hàng (COD) và xác nhận đặt hàng. | Hệ thống tạo đơn hàng ở trạng thái xác nhận, ghi nhận thanh toán chưa thu tiền (UNPAID) và trừ tồn kho thực tế ngay. |
| 2 | Xem xác nhận đơn hàng. | Hệ thống hiển thị mã đơn hàng và thông báo thanh toán khi nhận hàng. |

8. **Luồng thay thế:**
   - Không có.
9. **Luồng ngoại lệ:**
   - Báo giá hết hạn hoặc sản phẩm hết tồn kho: từ chối tạo đơn COD và yêu cầu xác nhận lại.
10. **Quy tắc nghiệp vụ:**
   - Đơn COD được xác nhận ngay khi đặt hàng nhưng giữ trạng thái thanh toán UNPAID cho đến khi thu tiền khi giao hàng.
   - Đơn COD không tạo lượt thanh toán trực tuyến và không hỗ trợ thanh toán lại qua cổng mô phỏng.

---

## 27. UC-07.2: Thanh toán trực tuyến mô phỏng

1. **Mã Use Case:** `UC-07.2` *(Sơ đồ: `UC-07`, Trạng thái: `IMPLEMENTED — DEMO ONLY`)*
2. **Tên Use Case:** Thanh toán trực tuyến mô phỏng
3. **Mô tả:** Người mua hàng thực hiện thanh toán qua giao diện mô phỏng nội bộ (dùng cho kiểm thử/demo) để xác nhận kết quả thành công, thất bại hoặc hủy.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Đơn hàng đã được tạo với phương thức SIMULATOR ở trạng thái PENDING_PAYMENT và đang có lượt thanh toán PENDING còn hạn.
6. **Hậu điều kiện:** Nếu thành công: đơn chuyển CONFIRMED, thanh toán PAID và tiêu thụ tồn kho; nếu thất bại/hủy: giải phóng giữ tồn và giữ đơn ở trạng thái PENDING_PAYMENT.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở chi tiết đơn hàng chờ thanh toán mô phỏng và chọn kết quả mô phỏng (Thành công, Thất bại hoặc Hủy). | Hệ thống xác thực phiên thanh toán và tính hợp lệ của trạng thái đơn. |
| 2 | Gửi xác nhận kết quả thanh toán mô phỏng. | Hệ thống ghi nhận sự kiện thanh toán, cập nhật trạng thái thanh toán/đơn hàng và xử lý tồn kho tương ứng. |

8. **Luồng thay thế:**
   - Chọn kết quả Thất bại hoặc Hủy: hệ thống giải phóng giữ tồn để người mua có thể thực hiện thanh toán lại trong thời hạn.
9. **Luồng ngoại lệ:**
   - Sự kiện bị gửi trùng lặp nhiều lần: hệ thống xử lý chống lặp, không cộng dồn tiền hay trừ kho nhiều lần.
   - Đơn hàng đã hết hạn giữ tồn 15 phút (order_status=EXPIRED): hệ thống từ chối hoặc không xác nhận thanh toán thành công.
10. **Quy tắc nghiệp vụ:**
   - Chế độ mô phỏng chỉ hoạt động ở hồ sơ chạy kiểm thử/demo (qa/demo).
   - Cập nhật kết quả thanh toán đảm bảo tính nhất quán khi nhận trùng sự kiện.

---

## 28. UC-07.3: Thanh toán lại đơn hàng

1. **Mã Use Case:** `UC-07.3` *(Sơ đồ: `UC-07`, Trạng thái: `IMPLEMENTED — DEMO ONLY`)*
2. **Tên Use Case:** Thanh toán lại đơn hàng
3. **Mô tả:** Người mua hàng thực hiện thanh toán lại cho đơn hàng SIMULATOR chưa hoàn tất thanh toán (do lần trước thất bại hoặc hủy).
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Đơn hàng có phương thức SIMULATOR, chưa thanh toán (payment_status != PAID), chưa quá hạn (order_status != EXPIRED) và không có lượt thanh toán PENDING.
6. **Hậu điều kiện:** Tồn kho được giữ lại đến hạn mới, lượt thanh toán PENDING mới được tạo và đơn hàng chuyển trạng thái thanh toán về PENDING.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở chi tiết đơn hàng đang chờ thanh toán sau lần thanh toán thất bại/hủy. | Hệ thống kiểm tra điều kiện cho phép thanh toán lại và khóa chống gửi trùng. |
| 2 | Chọn thanh toán lại. | Hệ thống giữ lại tồn kho, tạo lượt thanh toán mới và hiển thị giao diện thanh toán mô phỏng. |

8. **Luồng thay thế:**
   - Không có (đơn hàng giữ nguyên phương thức SIMULATOR).
9. **Luồng ngoại lệ:**
   - Đơn hàng đã hết hạn giữ tồn 15 phút (EXPIRED) hoặc đã có lượt thanh toán đang chờ: từ chối thanh toán lại.
10. **Quy tắc nghiệp vụ:**
   - Mỗi lần thanh toán lại sinh một lượt thanh toán mới; không ghi đè lịch sử các lượt thất bại trước.

---

## 29. UC-08.1: Tra cứu đơn hàng

1. **Mã Use Case:** `UC-08.1` *(Sơ đồ: `UC-08`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Tra cứu đơn hàng
3. **Mô tả:** Khách vãng lai tra cứu tình trạng đơn hàng đã đặt mà không cần đăng nhập bằng mã đơn hàng và mã tra cứu bảo mật.
4. **Actor:** Khách vãng lai
5. **Tiền điều kiện:** Khách vãng lai có mã đơn hàng và mã tra cứu được cấp khi đặt hàng.
6. **Hậu điều kiện:** Hệ thống hiển thị thông tin tóm tắt đơn hàng và dẫn sang trang chi tiết đơn hàng.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang tra cứu đơn hàng và nhập mã đơn hàng cùng mã tra cứu. | Hệ thống đối chiếu mã đơn hàng và xác thực quyền tra cứu. |
| 2 | Gửi yêu cầu tra cứu. | Hệ thống hiển thị thông tin đơn hàng tương ứng. |

8. **Luồng thay thế:**
   - Không có.
9. **Luồng ngoại lệ:**
   - Sai mã đơn hàng hoặc mã tra cứu không khớp: từ chối hiển thị và thông báo không tìm thấy đơn hàng.
10. **Quy tắc nghiệp vụ:**
   - Không cho phép xem đơn hàng của khách vãng lai chỉ bằng mã đơn mà thiếu mã tra cứu bảo mật.

---

## 30. UC-08.2: Xem lịch sử đơn hàng

1. **Mã Use Case:** `UC-08.2` *(Sơ đồ: `UC-08`, Trạng thái: `IMPLEMENTED`)*
2. **Tên Use Case:** Xem lịch sử đơn hàng
3. **Mô tả:** Khách hàng đã đăng nhập xem danh sách tất cả các đơn hàng đã đặt thuộc tài khoản của mình.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đã đăng nhập.
6. **Hậu điều kiện:** Danh sách đơn hàng của khách hàng được hiển thị theo thứ tự thời gian.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Truy cập trang lịch sử đơn hàng trong tài khoản. | Hệ thống truy vấn toàn bộ đơn hàng gắn với tài khoản đang đăng nhập. |
| 2 | Xem danh sách đơn hàng. | Hệ thống hiển thị mã đơn, ngày đặt, tổng tiền và các trạng thái hiện tại. |

8. **Luồng thay thế:**
   - Tài khoản chưa từng đặt đơn nào: hiển thị trạng thái trống kèm nút khám phá sản phẩm.
9. **Luồng ngoại lệ:**
   - Phiên đăng nhập hết hạn: chuyển hướng sang trang đăng nhập.
10. **Quy tắc nghiệp vụ:**
   - Khách hàng chỉ xem được đơn hàng thuộc chính tài khoản của mình.

---

## 31. UC-08.3: Xem chi tiết đơn hàng

1. **Mã Use Case:** `UC-08.3` *(Sơ đồ: `UC-08`, Trạng thái: `PARTIALLY IMPLEMENTED`)*
2. **Tên Use Case:** Xem chi tiết đơn hàng
3. **Mô tả:** Người mua hàng xem chi tiết sản phẩm, địa chỉ giao hàng, lịch sử thanh toán, 6 trạng thái độc lập và dòng thời gian sự kiện của đơn hàng.
4. **Actor:** Người mua hàng
5. **Tiền điều kiện:** Người mua hàng có quyền truy cập đơn hàng (chủ tài khoản hoặc khách vãng lai có mã tra cứu hợp lệ).
6. **Hậu điều kiện:** Thông tin chi tiết và dòng thời gian sự kiện của đơn hàng được hiển thị đầy đủ.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trang chi tiết một đơn hàng hợp lệ. | Hệ thống tải dữ liệu đơn hàng, danh sách mặt hàng đã chụp, địa chỉ giao hàng, 6 trạng thái độc lập và dòng thời gian sự kiện. |
| 2 | Theo dõi tiến trình đơn hàng. | Hệ thống hiển thị đầy đủ 6 chiều trạng thái (đơn hàng, thanh toán, giao vận, lắp đặt, đổi trả, hoàn tiền). |

8. **Luồng thay thế:**
   - Đơn hàng đang chờ thanh toán hiển thị nút thanh toán lại.
9. **Luồng ngoại lệ:**
   - Không có quyền truy cập hoặc mã đơn không tồn tại: từ chối hiển thị chi tiết.
10. **Quy tắc nghiệp vụ:**
   - 6 trạng thái (đơn hàng, thanh toán, giao vận, lắp đặt, đổi trả, hoàn tiền) được quản lý độc lập; hiện trạng các chiều giao vận/lắp đặt/đổi trả/hoàn tiền giữ giá trị mặc định.

---

## 32. UC-09.1: Quản lý tài khoản và phân quyền nội bộ

1. **Mã Use Case:** `UC-09.1` *(Sơ đồ: `UC-09`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Quản lý tài khoản và phân quyền nội bộ
3. **Mô tả:** Quản trị viên tạo, khóa tài khoản nhân viên nội bộ, gán vai trò RBAC và yêu cầu xác thực đa yếu tố (MFA).
4. **Actor:** Quản trị viên
5. **Tiền điều kiện:** Quản trị viên đăng nhập cổng quản trị với xác thực MFA hợp lệ.
6. **Hậu điều kiện:** Tài khoản và phân quyền nhân sự được cập nhật và ghi nhận vào nhật ký kiểm toán.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở phân hệ quản lý nhân sự nội bộ. | Hệ thống hiển thị danh sách nhân sự và vai trò hiện tại. |
| 2 | Tạo mới hoặc cập nhật vai trò/trạng thái tài khoản nhân viên. | Hệ thống kiểm tra phân quyền, lưu thay đổi và ghi nhật ký kiểm toán bất biến. |

8. **Luồng thay thế:**
   - Thu hồi toàn bộ phiên làm việc khi khóa tài khoản nhân viên.
9. **Luồng ngoại lệ:**
   - Quản trị viên cố tự hạ quyền duy nhất của hệ thống: từ chối thao tác.
10. **Quy tắc nghiệp vụ:**
   - Mọi tài khoản nội bộ bắt buộc bật MFA.
   - Mọi thay đổi phân quyền phải ghi nhật ký kiểm toán không thể sửa xóa.

---

## 33. UC-09.2: Cấu hình tham số hệ thống

1. **Mã Use Case:** `UC-09.2` *(Sơ đồ: `UC-09`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Cấu hình tham số hệ thống
3. **Mô tả:** Quản trị viên thiết lập các tham số vận hành (thời gian giữ tồn, ngưỡng miễn phí giao hàng, công tắc tính năng).
4. **Actor:** Quản trị viên
5. **Tiền điều kiện:** Quản trị viên đã xác thực quyền quản trị cấp cao.
6. **Hậu điều kiện:** Cấu hình mới được áp dụng và lưu lịch sử thay đổi.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Truy cập màn hình cấu hình hệ thống. | Hệ thống hiển thị các nhóm tham số và công tắc tính năng hiện hành. |
| 2 | Thay đổi giá trị tham số và xác nhận lưu. | Hệ thống kiểm tra miền giá trị hợp lệ, lưu cấu hình và ghi nhận nhật ký kiểm toán. |

8. **Luồng thay thế:**
   - Khôi phục cấu hình phiên bản trước.
9. **Luồng ngoại lệ:**
   - Giá trị tham số nằm ngoài ngưỡng an toàn: từ chối lưu.
10. **Quy tắc nghiệp vụ:**
   - Mọi thay đổi cấu hình quan trọng phải có lý do và lưu dấu vết người sửa.

---

## 34. UC-09.3: Xem báo cáo và nhật ký kiểm toán

1. **Mã Use Case:** `UC-09.3` *(Sơ đồ: `UC-09`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Xem báo cáo và nhật ký kiểm toán
3. **Mô tả:** Quản trị viên theo dõi chỉ số doanh thu, vận hành và tra cứu nhật ký kiểm toán bất biến.
4. **Actor:** Quản trị viên
5. **Tiền điều kiện:** Quản trị viên đã đăng nhập cổng quản trị.
6. **Hậu điều kiện:** Báo cáo tổng hợp hoặc danh sách sự kiện kiểm toán được hiển thị.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn khoảng thời gian hoặc tiêu chí lọc trên bảng điều khiển báo cáo / nhật ký. | Hệ thống tổng hợp dữ liệu doanh thu, tỷ lệ chuyển đổi và nhật ký hành động. |
| 2 | Xem hoặc xuất dữ liệu báo cáo. | Hệ thống hiển thị biểu đồ, bảng số liệu và cho phép xuất tệp đối chiếu. |

8. **Luồng thay thế:**
   - Không có.
9. **Luồng ngoại lệ:**
   - Khoảng thời gian truy vấn quá lớn: yêu cầu thu hẹp phạm vi.
10. **Quy tắc nghiệp vụ:**
   - Nhật ký kiểm toán chỉ cho phép đọc, không cho phép chỉnh sửa hoặc xóa.

---

## 35. UC-09.4: Quản lý danh mục và sản phẩm

1. **Mã Use Case:** `UC-09.4` *(Sơ đồ: `UC-09`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Quản lý danh mục và sản phẩm
3. **Mô tả:** Nhân viên vận hành tạo, chỉnh sửa danh mục, sản phẩm, biến thể, hình ảnh và lên lịch xuất bản.
4. **Actor:** Nhân viên vận hành
5. **Tiền điều kiện:** Nhân viên vận hành đăng nhập cổng quản trị với vai trò hợp lệ.
6. **Hậu điều kiện:** Dữ liệu danh mục/sản phẩm được lưu bản nháp hoặc xuất bản ra cửa hàng.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở trình quản lý sản phẩm và nhập thông tin sản phẩm, biến thể, ảnh. | Hệ thống kiểm tra ràng buộc duy nhất mã phiên bản và dữ liệu bắt buộc. |
| 2 | Lưu bản nháp hoặc xuất bản sản phẩm. | Hệ thống cập nhật trạng thái sản phẩm và đồng bộ chỉ mục tìm kiếm. |

8. **Luồng thay thế:**
   - Nhập hàng loạt sản phẩm từ tệp bảng tính có kiểm tra lỗi trước khi áp dụng.
9. **Luồng ngoại lệ:**
   - Trùng mã phiên bản hoặc thiếu ảnh chính khi xuất bản: từ chối xuất bản.
10. **Quy tắc nghiệp vụ:**
   - Sản phẩm chỉ hiển thị cho người mua khi ở trạng thái đã xuất bản.

---

## 36. UC-09.5: Quản lý bảng giá sản phẩm

1. **Mã Use Case:** `UC-09.5` *(Sơ đồ: `UC-09`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Quản lý bảng giá sản phẩm
3. **Mô tả:** Nhân viên vận hành thiết lập giá bán gốc, giá khuyến mãi và khung thời gian hiệu lực theo từng phiên bản sản phẩm.
4. **Actor:** Nhân viên vận hành
5. **Tiền điều kiện:** Nhân viên vận hành đã đăng nhập và sản phẩm đã tồn tại.
6. **Hậu điều kiện:** Bảng giá mới có hiệu lực theo đúng khung thời gian cấu hình.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn phiên bản sản phẩm cần cấu hình giá. | Hệ thống hiển thị lịch sử giá và mức giá hiện hành. |
| 2 | Nhập mức giá mới và thời gian bắt đầu/kết thúc hiệu lực. | Hệ thống kiểm tra tính hợp lệ (giá > 0, không chồng lấn bất hợp lý) và lưu bảng giá. |

8. **Luồng thay thế:**
   - Lên lịch giảm giá trước cho sự kiện sắp tới.
9. **Luồng ngoại lệ:**
   - Giá bán âm hoặc ngày kết thúc nhỏ hơn ngày bắt đầu: từ chối lưu.
10. **Quy tắc nghiệp vụ:**
   - Giá hiệu lực được tính bằng đơn vị VND số nguyên.

---

## 37. UC-09.6: Quản lý nội dung và khuyến mãi

1. **Mã Use Case:** `UC-09.6` *(Sơ đồ: `UC-09`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Quản lý nội dung và khuyến mãi
3. **Mô tả:** Nhân viên vận hành quản lý trang nội dung, banner, chuyển hướng SEO và phát hành chương trình khuyến mãi/mã giảm giá.
4. **Actor:** Nhân viên vận hành
5. **Tiền điều kiện:** Nhân viên vận hành đã đăng nhập cổng quản trị.
6. **Hậu điều kiện:** Nội dung CMS hoặc chương trình khuyến mãi được kích hoạt theo lịch.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Tạo hoặc cập nhật bài viết, banner hoặc mã giảm giá (điều kiện đơn tối thiểu, hạn mức lượt dùng). | Hệ thống kiểm tra quy tắc hợp lệ và điều kiện áp dụng. |
| 2 | Kích hoạt phát hành. | Hệ thống lưu cấu hình và áp dụng cho cửa hàng trực tuyến. |

8. **Luồng thay thế:**
   - Tạm dừng mã giảm giá đang chạy khi hết ngân sách.
9. **Luồng ngoại lệ:**
   - Trùng mã giảm giá hoặc cấu hình giảm vượt 100%: từ chối lưu.
10. **Quy tắc nghiệp vụ:**
   - Mỗi mã giảm giá phải có giới hạn thời gian và số lượt sử dụng tối đa.

---

## 38. UC-10.1: Quản lý tồn kho và điều chuyển kho

1. **Mã Use Case:** `UC-10.1` *(Sơ đồ: `UC-10`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Quản lý tồn kho và điều chuyển kho
3. **Mô tả:** Nhân viên kho thực hiện nhập kho, điều chuyển giữa các kho và kiểm kê điều chỉnh tồn kho theo sổ cái bất biến.
4. **Actor:** Nhân viên kho
5. **Tiền điều kiện:** Nhân viên kho đã đăng nhập cổng quản trị.
6. **Hậu điều kiện:** Số dư tồn kho đa kho được cập nhật và ghi nhận bút toán sổ cái.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Tạo phiếu nhập kho, chuyển kho hoặc kiểm kê thực tế. | Hệ thống kiểm tra tồn kho khả dụng tại kho nguồn. |
| 2 | Xác nhận hạch toán. | Hệ thống ghi bút toán vào sổ cái tồn kho và cập nhật số dư tồn. |

8. **Luồng thay thế:**
   - Điều chỉnh vượt ngưỡng cho phép: chuyển trạng thái chờ Quản trị viên phê duyệt (maker-checker).
9. **Luồng ngoại lệ:**
   - Số lượng xuất/chuyển lớn hơn tồn khả dụng: từ chối hạch toán.
10. **Quy tắc nghiệp vụ:**
   - Tồn kho khả dụng luôn tuân thủ ATP = on_hand - reserved - blocked >= 0.

---

## 39. UC-10.2: Đóng gói và bàn giao vận chuyển

1. **Mã Use Case:** `UC-10.2` *(Sơ đồ: `UC-10`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Đóng gói và bàn giao vận chuyển
3. **Mô tả:** Nhân viên kho lấy hàng, quét kiểm tra sản phẩm, đóng gói và tạo vận đơn bàn giao cho Đơn vị vận chuyển.
4. **Actor:** Nhân viên kho, Đơn vị vận chuyển
5. **Tiền điều kiện:** Đơn hàng đã được xác nhận và phân bổ kho xuất hàng.
6. **Hậu điều kiện:** Vận đơn được tạo, trạng thái giao vận chuyển sang đang giao và đồng bộ từ đơn vị vận chuyển.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhận danh sách lấy hàng, quét kiểm tra đủ sản phẩm và đóng gói. | Hệ thống xác nhận đủ mặt hàng trong đơn. |
| 2 | Tạo vận đơn và bàn giao cho Đơn vị vận chuyển. | Hệ thống gửi thông tin vận đơn sang đối tác vận chuyển và cập nhật mã vận đơn lên đơn hàng. |

8. **Luồng thay thế:**
   - Đơn vị vận chuyển cập nhật trạng thái giao nhận thực tế về hệ thống.
9. **Luồng ngoại lệ:**
   - Hàng tại kho bị lỗi/hư hỏng khi lấy hàng: đánh dấu thiếu hàng và thông báo điều phối lại.
10. **Quy tắc nghiệp vụ:**
   - Trạng thái giao vận được cập nhật độc lập với trạng thái thanh toán.

---

## 40. UC-10.3: Điều phối giao hàng và lắp đặt

1. **Mã Use Case:** `UC-10.3` *(Sơ đồ: `UC-10`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Điều phối giao hàng và lắp đặt
3. **Mô tả:** Nhân viên kho lập lịch đội giao nhận nội bộ và kỹ thuật viên lắp đặt cho các sản phẩm nội thất cồng kềnh.
4. **Actor:** Nhân viên kho
5. **Tiền điều kiện:** Đơn hàng có sản phẩm yêu cầu lắp đặt tại nhà.
6. **Hậu điều kiện:** Lịch hẹn giao lắp được phân công và biên bản nghiệm thu được cập nhật sau khi hoàn tất.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Chọn khung giờ phù hợp và phân công đội giao lắp. | Hệ thống kiểm tra lịch trống của đội kỹ thuật. |
| 2 | Cập nhật kết quả giao lắp và nghiệm thu. | Hệ thống chuyển trạng thái lắp đặt của đơn hàng sang hoàn tất. |

8. **Luồng thay thế:**
   - Khách hẹn dời lịch giao lắp: cập nhật lại lịch phân công.
9. **Luồng ngoại lệ:**
   - Khách vắng mặt khi giao lắp: ghi nhận giao lắp thất bại và hẹn lịch lại.
10. **Quy tắc nghiệp vụ:**
   - Trạng thái lắp đặt tách biệt với trạng thái giao vận để theo dõi tiến độ chính xác.

---

## 41. UC-10.4: Hỗ trợ xử lý đơn hàng và ngoại lệ

1. **Mã Use Case:** `UC-10.4` *(Sơ đồ: `UC-10`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Hỗ trợ xử lý đơn hàng và ngoại lệ
3. **Mô tả:** Nhân viên CSKH tra cứu đơn hàng, ghi chú xử lý nội bộ, tạm giữ/mở khóa đơn hoặc hỗ trợ đặt đơn thay khách.
4. **Actor:** Nhân viên CSKH
5. **Tiền điều kiện:** Nhân viên CSKH đã đăng nhập cổng quản trị.
6. **Hậu điều kiện:** Ghi chú hoặc trạng thái xử lý ngoại lệ của đơn hàng được cập nhật.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Tìm kiếm đơn hàng theo mã đơn, email hoặc số điện thoại. | Hệ thống hiển thị thông tin đơn hàng (ẩn bớt dữ liệu nhạy cảm nếu không cần thiết). |
| 2 | Thực hiện ghi chú, tạm giữ đơn hoặc nhả giữ đơn. | Hệ thống lưu sự kiện xử lý và ghi nhật ký người thực hiện. |

8. **Luồng thay thế:**
   - Hỗ trợ tạo đơn thay khách qua điện thoại.
9. **Luồng ngoại lệ:**
   - Đơn đã bàn giao vận chuyển không cho phép sửa địa chỉ trực tiếp: hướng dẫn quy trình chuyển hoàn.
10. **Quy tắc nghiệp vụ:**
   - Mọi thao tác can thiệp đơn hàng của CSKH đều lưu vết trong dòng thời gian đơn hàng.

---

## 42. UC-10.5: Yêu cầu hủy đơn, đổi trả và bảo hành

1. **Mã Use Case:** `UC-10.5` *(Sơ đồ: `UC-10`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Yêu cầu hủy đơn, đổi trả và bảo hành
3. **Mô tả:** Khách hàng gửi yêu cầu tự hủy đơn hàng (khi chưa giao) hoặc gửi yêu cầu đổi trả/bảo hành sản phẩm sau khi nhận hàng.
4. **Actor:** Khách hàng
5. **Tiền điều kiện:** Khách hàng đã đăng nhập và đơn hàng nằm trong điều kiện cho phép hủy hoặc đổi trả/bảo hành.
6. **Hậu điều kiện:** Yêu cầu hủy hoặc đổi trả/bảo hành được tiếp nhận và chuyển trạng thái tương ứng.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Mở chi tiết đơn hàng, chọn yêu cầu hủy đơn hoặc đổi trả/bảo hành và cung cấp lý do/hình ảnh. | Hệ thống kiểm tra điều kiện thời hạn và trạng thái đơn hàng. |
| 2 | Gửi yêu cầu. | Hệ thống tạo hồ sơ yêu cầu và thông báo đã tiếp nhận cho khách hàng. |

8. **Luồng thay thế:**
   - Hủy đơn trước khi kho đóng gói: hệ thống tự động hủy và giải phóng giữ tồn ngay.
9. **Luồng ngoại lệ:**
   - Quá thời hạn đổi trả hoặc đơn đã xuất kho không cho phép tự hủy: từ chối và hướng dẫn liên hệ CSKH.
10. **Quy tắc nghiệp vụ:**
   - Trạng thái đổi trả được theo dõi độc lập trên đơn hàng.

---

## 43. UC-10.6: Thẩm định đổi trả và hoàn tiền

1. **Mã Use Case:** `UC-10.6` *(Sơ đồ: `UC-10`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Thẩm định đổi trả và hoàn tiền
3. **Mô tả:** Nhân viên CSKH thẩm định yêu cầu đổi trả, Quản trị viên phê duyệt hoàn tiền (maker-checker) và thực hiện hoàn tiền qua cổng thanh toán.
4. **Actor:** Nhân viên CSKH, Quản trị viên, Cổng thanh toán trực tuyến
5. **Tiền điều kiện:** Có yêu cầu đổi trả/hoàn tiền hợp lệ từ khách hàng.
6. **Hậu điều kiện:** Khoản hoàn tiền được xử lý thành công (không vượt quá số tiền đã thu) và trạng thái hoàn tiền được cập nhật.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Nhân viên CSKH kiểm tra tình trạng hàng hoàn và đề xuất mức hoàn tiền. | Hệ thống kiểm tra số tiền hoàn không vượt quá số tiền đã thu thực tế. |
| 2 | Quản trị viên phê duyệt và hệ thống gửi lệnh hoàn tiền qua Cổng thanh toán trực tuyến. | Hệ thống ghi nhận kết quả hoàn tiền và cập nhật trạng thái hoàn tiền của đơn hàng. |

8. **Luồng thay thế:**
   - Từ chối hoàn tiền nếu hàng hoàn không đạt điều kiện thẩm định kèm lý do.
9. **Luồng ngoại lệ:**
   - Số tiền hoàn đề xuất vượt quá số tiền đã thu: hệ thống chặn ngay ở bước kiểm tra quy tắc.
10. **Quy tắc nghiệp vụ:**
   - Tổng tiền hoàn luôn nhỏ hơn hoặc bằng số tiền đã thu của đơn hàng.
   - Hoàn tiền vượt ngưỡng bắt buộc duyệt 2 cấp (maker-checker).

---

## 44. UC-10.7: Đánh giá sản phẩm

1. **Mã Use Case:** `UC-10.7` *(Sơ đồ: `UC-10`, Trạng thái: `PLANNED`)*
2. **Tên Use Case:** Đánh giá sản phẩm
3. **Mô tả:** Khách hàng viết đánh giá và xếp hạng sao cho sản phẩm đã mua; Nhân viên vận hành kiểm duyệt trước khi hiển thị.
4. **Actor:** Khách hàng, Nhân viên vận hành
5. **Tiền điều kiện:** Khách hàng đã nhận hàng thành công đơn chứa sản phẩm cần đánh giá.
6. **Hậu điều kiện:** Đánh giá được lưu và hiển thị công khai trên trang sản phẩm sau khi được duyệt.
7. **Luồng sự kiện chính:**

| STT | Hành động Actor | Phản hồi hệ thống |
| --- | --- | --- |
| 1 | Khách hàng chọn sản phẩm đã mua, chấm điểm sao và viết nhận xét. | Hệ thống kiểm tra xác nhận đã mua hàng và lưu đánh giá ở trạng thái chờ duyệt. |
| 2 | Nhân viên vận hành kiểm duyệt nội dung đánh giá. | Hệ thống xuất bản đánh giá hợp lệ và cập nhật điểm xếp hạng trung bình của sản phẩm. |

8. **Luồng thay thế:**
   - Nhân viên vận hành từ chối đánh giá vi phạm quy chuẩn nội dung.
9. **Luồng ngoại lệ:**
   - Khách hàng chưa từng mua hoàn tất sản phẩm: không cho phép gửi đánh giá.
10. **Quy tắc nghiệp vụ:**
   - Chỉ khách hàng đã mua và nhận hàng thành công mới được đánh giá sản phẩm.

---

## Phụ lục: Truy vết Kỹ thuật (SRS — UI — API — Database — Source — Test)

| Mã UC | Tham chiếu SRS | Giao diện (UI) | API Endpoint | Bảng CSDL | Mã nguồn chính | Sequence / Activity | Kiểm thử |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `UC-01.1` | FE-01 | `/` | `GET /api/v1/products?page=1&pageSize=8` | `product, sku, sku_price` | `frontend/src/app/page.tsx; Collection.tsx` | — / — | Chưa có test tự động trực tiếp (xác minh UI tại MG-CATALOG-30_FINAL.md) |
| `UC-01.2` | FR-SRH-01, FE-01 | `/catalog?q=...` | `GET /api/v1/products?q=...` | `product, sku` | `Header.tsx; CatalogController.java` | — (Chưa có sơ đồ riêng) / — (Chưa có sơ đồ riêng) | CatalogIntegrationTest |
| `UC-02.1` | FR-IDN-01 | `/register` | `POST /api/v1/auth/register` | `app_user, role, user_role, email_verification_token` | `AuthController.java; AuthService.java` | SEQ-01-register / ACT-01 | AuthFlowIntegrationTest |
| `UC-02.2` | FR-IDN-02 | `/verify-email` | `POST /api/v1/auth/verify-email` | `app_user, email_verification_token` | `AuthController.java; AuthService.java` | SEQ-02-verify-email / ACT-01 | AuthFlowIntegrationTest |
| `UC-02.3` | FR-IDN-03, FR-CAR-09 | `/login` | `POST /api/v1/auth/login; POST /api/v1/cart/merge` | `app_user, refresh_token, cart, cart_item, security_audit_event` | `AuthController.java; CartService.java` | SEQ-03-login (tham chiếu chéo: SEQ-08-merge-cart thuộc nhóm Cart) / ACT-01-register-login | AuthFlowIntegrationTest; CartIntegrationTest |
| `UC-02.4` | FR-IDN-04 | `/forgot-password` | `POST /api/v1/auth/forgot-password` | `password_reset_token, security_audit_event` | `AuthController.java; AuthService.java` | SEQ-04-forgot-reset-password / ACT-01 | AuthFlowIntegrationTest |
| `UC-02.5` | FR-IDN-04 | `/reset-password` | `POST /api/v1/auth/reset-password` | `app_user, password_reset_token, refresh_token` | `AuthController.java; AuthService.java` | SEQ-04-forgot-reset-password / ACT-01 | AuthFlowIntegrationTest |
| `UC-02.6` | FR-IDN-03 | `Header / /account` | `POST /api/v1/auth/logout` | `refresh_token, security_audit_event` | `AuthController.java; AuthService.java` | — (Chưa có sơ đồ riêng) / — (Chưa có sơ đồ riêng) | AuthFlowIntegrationTest |
| `UC-03.1` | FR-IDN-05, FE-09 | `/account/profile` | `GET /api/v1/account/profile; PATCH /api/v1/account/profile` | `app_user` | `AccountController.java` | — / — | AuthFlowIntegrationTest |
| `UC-03.2` | FR-IDN-05, FE-09 | `/account/addresses` | `GET /api/v1/account/addresses` | `address` | `AccountController.java` | — / — | AuthFlowIntegrationTest |
| `UC-03.3` | FR-IDN-05 | `/account/addresses` | `POST /api/v1/account/addresses` | `address` | `AccountController.java` | — / — | AuthFlowIntegrationTest |
| `UC-03.4` | FR-IDN-05 | `/account/addresses` | `PATCH /api/v1/account/addresses/{id}` | `address` | `AccountController.java` | — / — | AuthFlowIntegrationTest |
| `UC-03.5` | FR-IDN-05 | `/account/addresses` | `DELETE /api/v1/account/addresses/{id}` | `address` | `AccountController.java` | — / — | AuthFlowIntegrationTest |
| `UC-04.1` | FR-CAT-02, FE-02 | `/catalog` | `GET /api/v1/products` | `product, sku, category, sku_price` | `CatalogController.java; CatalogService.java` | SEQ-05-view-catalog / ACT-02 | CatalogIntegrationTest (12/12 PASS) |
| `UC-04.2` | FR-SRH-01..03 | `/catalog` | `GET /api/v1/products?q=...` | `product, sku` | `CatalogController.java; CatalogQuery.java` | SEQ-05-view-catalog / ACT-02 | CatalogIntegrationTest |
| `UC-04.3` | FR-SRH-04..07 | `/catalog` | `GET /api/v1/products?category=...&room=...&sort=...` | `product, sku, category, inventory_balance` | `CatalogController.java; Filters.tsx` | SEQ-05-view-catalog / ACT-02 | CatalogIntegrationTest |
| `UC-04.4` | FR-PDP-01..03, 05..07 | `/products/[slug]` | `GET /api/v1/products/{slug}` | `product, sku, product_media, sku_price, inventory_balance` | `CatalogController.java; frontend/src/app/products/[slug]/page.tsx` | SEQ-06-view-pdp / ACT-02 | CatalogIntegrationTest |
| `UC-04.5` | FR-PDP-02..03 | `/products/[slug]` | `GET /api/v1/products/{slug}?sku=...` | `sku, sku_option_value, inventory_balance, sku_price` | `VariantSelector.tsx; CatalogService.java` | SEQ-06-view-pdp / ACT-02 | CatalogIntegrationTest |
| `UC-05.1` | FR-CAR-01, FE-04 | `/cart` | `GET /api/v1/cart` | `cart, cart_item, sku, sku_price, inventory_balance` | `CartController.java; CartService.java; CartPage.tsx` | SEQ-07-add-to-cart / ACT-03 | CartIntegrationTest (12/12 PASS) |
| `UC-05.2` | FR-CAR-02, BR-CAR-01 | `/products/[slug]` | `POST /api/v1/cart/items` | `cart, cart_item, inventory_balance` | `CartController.java; CartService.java` | SEQ-07-add-to-cart / ACT-03 | CartIntegrationTest |
| `UC-05.3` | FR-CAR-03 | `/cart` | `PATCH /api/v1/cart/items/{id}` | `cart_item, inventory_balance` | `CartController.java; CartService.java` | — / ACT-03 | CartIntegrationTest |
| `UC-05.4` | FR-CAR-04 | `/cart` | `DELETE /api/v1/cart/items/{id}` | `cart_item` | `CartController.java; CartService.java` | — / ACT-03 | CartIntegrationTest |
| `UC-05.5` | FR-CAR-04 | `/cart` | `DELETE /api/v1/cart` | `cart_item` | `CartController.java; CartService.java` | — / ACT-03 | CartIntegrationTest |
| `UC-06.1` | FR-CHK-01..02, FE-05 | `/checkout` | `POST /api/v1/checkout/quote` | `cart, cart_item, address, inventory_balance, sku_price` | `CheckoutController.java; CheckoutService.java` | SEQ-09-checkout-quote / ACT-04 | CheckoutIntegrationTest |
| `UC-06.2` | FR-CHK-05, 07..10, DEC-039 | `/checkout` | `POST /api/v1/orders` | `commerce_order, order_item, inventory_reservation, inventory_balance, order_event, cart_item` | `OrderController.java; CheckoutService.java; InventoryService.java` | SEQ-10-create-order / ACT-04; ACT-09 | CheckoutConcurrencyTest; CheckoutIntegrationTest |
| `UC-07.1` | FR-PAY-01, FE-06 | `/checkout; /orders/[orderNumber]` | `POST /api/v1/orders (paymentMethod=COD)` | `commerce_order, order_item, inventory_reservation, inventory_balance, order_event` | `OrderController.java; CheckoutService.java; InventoryService.java` | SEQ-11-cod-payment / ACT-05 | CheckoutIntegrationTest |
| `UC-07.2` | FR-PAY-02..06, FE-06 | `/orders/[orderNumber]` | `POST /api/v1/demo/payments/{attemptId}/events` | `payment_attempt, payment_event, commerce_order, inventory_reservation, inventory_balance, order_event` | `DemoPaymentController.java; PaymentService.java` | SEQ-12-payment-simulator / ACT-06 | CheckoutIntegrationTest |
| `UC-07.3` | FR-PAY-05 | `/orders/[orderNumber]` | `POST /api/v1/orders/{number}/payments` | `payment_attempt, commerce_order, inventory_reservation, inventory_balance, order_event` | `PaymentController.java; PaymentService.java` | SEQ-13-payment-retry / ACT-07 | CheckoutIntegrationTest |
| `UC-08.1` | FR-ORD-01, FE-07 | `/orders/lookup` | `GET /api/v1/orders/{orderNumber}` | `commerce_order` | `OrderController.java; GuestLookup.tsx` | SEQ-14-order-lookup-history / ACT-08 | CheckoutIntegrationTest |
| `UC-08.2` | FR-ORD-01, FE-07 | `/orders; /account/orders` | `GET /api/v1/orders` | `commerce_order` | `OrderController.java; OrderHistory.tsx` | SEQ-14-order-lookup-history / ACT-08 | CheckoutIntegrationTest |
| `UC-08.3` | FR-ORD-01, FE-07 | `/orders/[orderNumber]` | `GET /api/v1/orders/{orderNumber}` | `commerce_order, order_item, order_event, payment_attempt` | `OrderController.java; OrderDetail.tsx` | SEQ-14-order-lookup-history / ACT-08 | CheckoutIntegrationTest |
| `UC-09.1` | FR-IDN-07, 11, AD-01 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `app_user, role (V1 seed)` | `PLANNED` | — / — | PLANNED |
| `UC-09.2` | AD-09..10, FR-OPS-13 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `PLANNED` | `PLANNED` | — / — | PLANNED |
| `UC-09.3` | FR-OPS-14, AD-10 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `security_audit_event + PLANNED` | `PLANNED` | — / — | PLANNED |
| `UC-09.4` | FR-CAT-01..12, AD-02 | `/admin/products`, `/admin/products/new`, `/admin/products/[id]`, `/admin/categories` *(Frontend UI on `feature/mg-018-product-frontend`; Backend integration PLANNED)* | `PLANNED (Chưa triển khai)` | `product, sku, category` | `frontend/src/app/admin/products/**`, `frontend/src/app/admin/categories/page.tsx` *(Backend PLANNED)* | — / — | `npm run lint`, `npm run build`, Playwright UI/responsive QA *(E2E BLOCKED awaiting MG-018 backend)* |
| `UC-09.5` | FR-CAT-08, AD-03 | `/admin/products/[id]` (Tab Giá bán) *(Frontend UI on `feature/mg-018-product-frontend`; Backend integration PLANNED)* | `PLANNED (Chưa triển khai)` | `sku_price` | `frontend/src/components/admin/products/ProductPriceTab.tsx` *(Backend PLANNED)* | — / — | `npm run lint`, `npm run build`, Playwright UI/responsive QA *(E2E BLOCKED awaiting MG-018 backend)* |
| `UC-09.6` | FR-OPS-01..09, FR-CAR-05 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `PLANNED` | `PLANNED` | — / — | PLANNED |
| `UC-10.1` | FR-FUL-01..05 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `warehouse, inventory_balance + ledger (PLANNED)` | `PLANNED` | — / — | PLANNED |
| `UC-10.2` | FR-FUL-06..09 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `PLANNED` | `PLANNED` | — / — | PLANNED |
| `UC-10.3` | FR-FUL-10..12 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `PLANNED` | `PLANNED` | — / — | PLANNED |
| `UC-10.4` | FR-ORD-02..08 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `commerce_order, order_event` | `PLANNED` | — / — | PLANNED |
| `UC-10.5` | FR-ORD-05, FR-AFT-01..06, FE-08 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `PLANNED` | `PLANNED` | — / — | PLANNED |
| `UC-10.6` | FR-AFT-07..12, FR-PAY-08..09 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `PLANNED` | `PLANNED` | — / — | PLANNED |
| `UC-10.7` | FR-REV-01..07 | `PLANNED (Chưa triển khai)` | `PLANNED (Chưa triển khai)` | `PLANNED` | `PLANNED` | — / — | PLANNED |
