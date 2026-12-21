# THIẾT KẾ VÀ XÂY DỰNG WEBSITE NÉT VIỆT HỖ TRỢ ĐẶT LỊCH TRẢI NGHIỆM VĂN HÓA BẢN ĐỊA VIỆT NAM

> **Website Demo (GitHub Pages):** https://trangpham31241024211-sketch.github.io/net-viet-cultural-experiences/  
> **Backend API (Render):** https://net-viet-cultural-experiences.onrender.com  
> **Tài liệu API (Swagger UI):** https://net-viet-cultural-experiences.onrender.com/api-docs  

---

## 1. Giới Thiệu Dự Án

**Nét Việt** là nền tảng website hỗ trợ người dùng khám phá, lập lịch trình và đặt lịch tham gia các trải nghiệm văn hóa bản địa tại Việt Nam, bao gồm: tham quan làng nghề truyền thống, thực hành làm đồ thủ công, trải nghiệm ẩm thực vùng miền, tìm hiểu phong tục và đời sống địa phương.

### Vấn Đề Cần Giải Quyết
Hiện nay, thông tin về các hoạt động trải nghiệm văn hóa bản địa còn phân tán trên nhiều website và mạng xã hội khác nhau, khiến người dùng mất nhiều thời gian tìm kiếm, so sánh giá cả, thời lượng, sức chứa và lịch tổ chức. Bên cạnh đó, du khách cũng thiếu một công cụ tập trung để vừa tự lên lịch trình theo ngân sách, vừa lưu giữ kỷ niệm và tương tác sâu hơn với giá trị văn hóa tại điểm đến.

### Giải Pháp Nét Việt Mang Lại
Nét Việt cung cấp một nền tảng tập trung giúp:
* **Khám phá dễ dàng:** Tìm kiếm, lọc trải nghiệm theo vùng miền, địa điểm, loại hình, mức giá và đọc kho bài viết Cẩm nang văn hóa.
* **Thông tin minh bạch:** Cung cấp đầy đủ nội dung, giá cả, thời lượng, sức chứa, điều kiện tham gia và kiểm tra số chỗ khả dụng theo thời gian thực.
* **Lập hành trình & Đặt chỗ linh hoạt:** Gợi ý lịch trình thông minh theo nhu cầu và ngân sách (**Tour Planner**), hỗ trợ đặt lẻ từng trải nghiệm hoặc đặt gộp nhiều trải nghiệm trong một hành trình.
* **Gắn kết giá trị văn hóa:** Tích hợp **Nhật ký hành trình** (lưu ảnh và cảm nhận theo điểm dừng) và **Hành trình giải mã** (trả lời câu đố văn hóa để thu thập manh mối và nhận mã ưu đãi).

---

## 2. Khách Hàng Mục Tiêu

* **Người trẻ & Nhóm bạn (18–30 tuổi):** Sinh viên, người mới đi làm đam mê du lịch trải nghiệm, khám phá văn hóa bản địa và lưu giữ kỷ niệm.
* **Khách đi theo nhóm (25–50 tuổi):** Đại diện gia đình, trường học, doanh nghiệp có nhu cầu tổ chức hoạt động ngoại khóa, giáo dục trải nghiệm hoặc gắn kết tập thể.
* **Khách du lịch nước ngoài (20–60 tuổi):** Du khách quốc tế mong muốn tìm hiểu sâu về đời sống, làng nghề và ẩm thực truyền thống Việt Nam.

---

## 3. Chức Năng Hệ Thống Đã Triển Khai

### 3.1. Dành Cho Khách Hàng (Customer Features)
* **Tài khoản & Hồ sơ cá nhân (`account.html`, `profile.html`):**
  * Đăng ký, đăng nhập, xác thực bằng JWT.
  * Xem và cập nhật thông tin cá nhân, tải lên ảnh đại diện; quản lý danh sách yêu thích.
  * Quản lý **Voucher của tôi** (phân loại theo trạng thái: tất cả, chưa sử dụng/khả dụng, đã sử dụng, hết hạn).
* **Khám phá trải nghiệm & Cẩm nang (`index.html`, `products.html`, `product-detail.html`, `guide.html`, `guide-detail.html`):**
  * Trang chủ giới thiệu thương hiệu, tìm kiếm nhanh và lọc trải nghiệm nổi bật.
  * Tìm kiếm theo từ khóa, lọc theo khu vực, loại hình, mức giá và sắp xếp danh sách trải nghiệm.
  * Xem chi tiết trải nghiệm, bảng giá, lịch tổ chức và số chỗ còn trống.
  * Đọc kho bài viết giới thiệu văn hóa bản địa tại mục **Cẩm nang**.
* **Lập kế hoạch Hành trình — Tour Planner (`journey.html`, `journey-detail.html`, `itinerary-booking.html`):**
  * Nhập khu vực, thời gian, ngân sách dự kiến, số khách và sở thích để hệ thống gợi ý lịch trình phù hợp.
  * Xem vị trí các điểm dừng trên bản đồ tọa độ, tùy chỉnh danh sách trải nghiệm và tính lại chi phí dự kiến.
  * Lưu hành trình cá nhân và đặt một booking chung cho nhiều trải nghiệm trong hành trình đã lưu.
* **Giỏ trải nghiệm, Đặt chỗ & Thanh toán (`cart.html`, `payment.html`, `booking-detail.html`):**
  * Thêm trải nghiệm vào giỏ, chọn ngày tham gia, khung giờ, số lượng người và kiểm tra sức chứa.
  * Áp dụng & kiểm tra hợp lệ mã giảm giá (voucher) trước khi thanh toán.
  * Thanh toán trực tuyến qua cổng **VNPay Sandbox** (tạo URL thanh toán, Return URL, IPN callback) hoặc đặt chỗ thanh toán offline/chuyển khoản.
  * Xem lịch sử đặt chỗ, xem chi tiết booking và gửi yêu cầu hủy booking theo điều kiện cho phép.
* **Nhật Ký Hành Trình (`journey-diary.html`):**
  * Tạo nhật ký gắn với hành trình đã lưu, check-in tại từng điểm dừng, viết cảm nhận và tải lên ảnh kỷ niệm riêng tư (chỉ chủ tài khoản xác thực mới xem được).
* **Hành Trình Giải Mã (`puzzle.html`):**
  * Mở khóa bộ câu đố văn hóa dành cho người dùng đủ điều kiện (đã đặt & thanh toán trải nghiệm tương ứng).
  * Hỗ trợ nhiều dạng câu hỏi (trắc nghiệm, từ khóa tự luận, sắp xếp thứ tự), xem gợi ý, lưu tiến độ giải mã, mở khóa câu tiếp theo và nhận voucher ưu đãi khi hoàn thành.
* **Đánh giá & Thông tin hỗ trợ (`review.html`, `policies.html`, `about.html`):**
  * Kiểm tra điều kiện đánh giá (booking đã hoàn thành), gửi đánh giá tổng thể & chi tiết nhiều tiêu chí kèm hình ảnh thực tế.
  * Tra cứu chính sách, điều khoản, câu hỏi thường gặp (FAQ) và thông tin giới thiệu/liên hệ Nét Việt.

### 3.2. Dành Cho Quản Trị Viên (`admin.html`)
* **Dashboard thống kê:** Tổng quan KPI doanh thu, lượt đặt chỗ, xu hướng theo thời gian (7/30/90 ngày), top trải nghiệm và thống kê theo vùng miền.
* **Quản lý Trải nghiệm & Lịch tổ chức:** Thêm, sửa, ẩn/xuất bản trải nghiệm; thiết lập lịch tổ chức và sức chứa tối đa.
* **Quản lý Booking:** Xem danh sách, chi tiết đơn đặt và theo dõi trạng thái thanh toán/đặt chỗ.
* **Quản lý Mã giảm giá (Voucher):** Tạo mới, chỉnh sửa, bật/tắt, xóa voucher; cấu hình mức giảm (phần trăm/số tiền cố định), đơn tối thiểu, thời hạn, giới hạn lượt dùng và đối tượng nhận mã.
* **Kiểm duyệt Đánh giá:** Xem danh sách, lọc theo trạng thái/số sao, xem chi tiết, ẩn/hiện và xử lý đánh giá vi phạm kèm lịch sử kiểm duyệt.
* **Quản lý Hành trình giải mã:** Thêm, sửa, xóa câu đố, đáp án, gợi ý, mảnh manh mối và bật/tắt trạng thái hiển thị.
* **Quản lý Nội dung văn hóa:** Tạo, chỉnh sửa và quản lý bài viết Cẩm nang văn hóa.

---

## 4. Công Nghệ Sử Dụng

| Hạng mục | Công nghệ | Mục đích sử dụng |
| :--- | :--- | :--- |
| **UI/UX Design** | Figma | Thiết kế giao diện, wireframe và prototype tương tác |
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla JS) | Xây dựng giao diện responsive, xử lý tương tác client và gọi API qua Fetch API |
| **Backend** | Node.js, Express 5 | Xây dựng RESTful API, xử lý nghiệp vụ và phân quyền người dùng/admin |
| **Bảo mật & Upload** | JWT (`jsonwebtoken`), `bcryptjs`, `multer` | Xác thực token, mã hóa mật khẩu và xử lý tải lên hình ảnh (avatar, review, nhật ký) |
| **Database** | MySQL (`mysql2`) | Lưu trữ dữ liệu hệ thống (tài khoản, trải nghiệm, lịch, booking, thanh toán, voucher, nhật ký, câu đố...) |
| **Cổng thanh toán** | VNPay Sandbox | Tích hợp thanh toán thử nghiệm (tạo URL thanh toán, xác thực Return URL và IPN) |
| **Tài liệu API** | Swagger (`swagger-jsdoc`, `swagger-ui-express`) | Tự động sinh giao diện kiểm thử và mô tả API tại `/api-docs` |
| **Kiểm thử & Quản lý** | `node --test`, Git & GitHub | Viết unit/integration test phía Backend, quản lý mã nguồn, Issues và Pull Requests |
| **Triển khai (Deploy)** | GitHub Pages & Render | Host giao diện tĩnh Frontend trên GitHub Pages và API Backend trên Render |

---

## 5. Cấu Trúc Thư Mục & Hướng Dẫn Chạy Local

### Cấu trúc chính
```text
net-viet-cultural-experiences/
├── Backend/                 # Mã nguồn Node.js/Express (server.js, routes, controllers, middleware, config)
├── database/                # Tập lệnh và cấu trúc cơ sở dữ liệu MySQL
├── css/                     # File định dạng giao diện (style.css, admin.css, ...)
├── js/                      # Mã nguồn JavaScript phía Frontend (api.js, layout.js, ...)
├── images/                  # Tài nguyên hình ảnh giao diện và minh chứng
├── docs/                    # Tài liệu dự án (BUG_REPORT.md, ...)
├── *.html                   # Các trang giao diện khách hàng & trang quản trị (admin.html)
├── REQUIREMENTS.md          # Tài liệu phạm vi và yêu cầu chức năng/phi chức năng
├── PROJECT_PLAN.md          # Kế hoạch thực hiện và phân công công việc
├── AI_USAGE_LOG.md          # Nhật ký sử dụng và kiểm chứng AI trong quá trình làm đồ án
└── AGENTS.md                # Quy ước phối hợp và kiểm chứng khi sử dụng AI
```

### Hướng dẫn chạy dự án trên máy cá nhân (Local)
1. **Chuẩn bị môi trường:** Cài đặt Node.js (khuyến nghị bản LTS) và MySQL Server.
2. **Thiết lập Database:** Tạo cơ sở dữ liệu MySQL từ thư mục `database/` và cấu hình biến môi trường (`.env`) trong thư mục `Backend/` (thông tin kết nối MySQL, `JWT_SECRET`, cấu hình VNPay Sandbox nếu test VNPay).
3. **Cài đặt và chạy Backend:**
   ```bash
   cd Backend
   npm install
   npm run dev   # hoặc: npm start
   ```
   * Server chạy mặc định tại `http://localhost:3000`
   * Swagger API Docs local: `http://localhost:3000/api-docs`
4. **Chạy kiểm thử Backend (nếu cần):**
   ```bash
   cd Backend
   npm test
   ```
5. **Chạy Frontend:** Mở thư mục gốc bằng VS Code và khởi chạy bằng tiện ích **Live Server** (tại `http://localhost:5500` hoặc `http://127.0.0.1:5500`). Khi chạy trên `localhost` / `127.0.0.1`, file `js/api.js` tự động trỏ API về `http://localhost:3000/api`; khi truy cập qua GitHub Pages, website sẽ gọi API trên Render.

---

## 6. Phân Công Công Việc

| STT | Họ và Tên | MSSV | Vai Trò | Phân Công Nhiệm Vụ |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Phạm Nguyễn Minh Trang** | 31241024211 | **Nhóm trưởng** | Điều phối dự án, phân tích yêu cầu, quản lý GitHub Repository, review/merge PR và hỗ trợ tích hợp hệ thống. |
| **2** | **Đặng Thị Thảo Sương** | 31241023887 | UI/UX Designer 1 | Thiết kế Figma cho các trang Khám phá, Vùng miền, Địa điểm, Chi tiết trải nghiệm và nội dung văn hóa. |
| **3** | **Ngô Mỹ Châu** | 31241027476 | UI/UX Designer 2 | Thiết kế Figma cho Tài khoản, Hồ sơ, Đặt chỗ, Thanh toán, Hành trình và Trang quản trị (Admin). |
| **4** | **Lê Bảo Ngọc** | 31241027960 | Frontend Developer 1 | Xây dựng giao diện Trang chủ, Tìm kiếm, Khám phá trải nghiệm, Cẩm nang, Chính sách và các trang nội dung. |
| **5** | **Huỳnh Khánh An** | 31241021983 | Frontend Developer 2 | Xây dựng giao diện Tài khoản, Hồ sơ, Đặt chỗ, Thanh toán, Hành trình, Nhật ký/Giải mã, Trang quản trị và tích hợp API. |
| **6** | **Nguyễn Phúc Như** | 31241023813 | Backend Developer 1 | Thiết kế CSDL và phát triển API Tài khoản, Trải nghiệm, Cẩm nang, Đánh giá, Nhật ký hành trình và Hành trình giải mã (User & Admin). |
| **7** | **Lê Anh Khoa** | 31231021929 | Backend Developer 2 | Xây dựng API Lịch tổ chức, Sức chứa, Booking, Hành trình (Tour Planner), Thanh toán VNPay Sandbox, Voucher và Dashboard Admin. |
| **8** | **Trần Thị Kim Ngân** | 31241027118 | Tester & Integration | Lập kế hoạch kiểm thử, viết Test Case, ghi nhận & theo dõi lỗi (`BUG_REPORT.md`), kiểm thử tích hợp và tổng hợp tài liệu. |

---

## 7. Kế hoạch thực hiện

### Chi Tiết Từng Giai Đoạn

1. **Khảo sát & Xác định yêu cầu (18/10 – 21/10/2026):** Khảo sát các trang web tham khảo, chốt phạm vi, tính năng và lập tài liệu yêu cầu hệ thống.
2. **Thiết kế UI/UX (22/10 – 08/11/2026):** Thiết kế giao diện chi tiết và tạo Prototype trên Figma.
3. **Phát triển Frontend & Backend (09/11 – 29/11/2026):** 
   * Frontend: Dựng giao diện bằng HTML/CSS/JS.
   * Backend: Xây dựng cơ sở dữ liệu MySQL, viết API bằng Node.js & Express.
4. **Tích hợp & Kiểm thử (30/11 – 10/12/2026):** Ghép nối API với Frontend, kiểm thử toàn bộ tính năng và sửa lỗi.
5. **Hoàn thiện & Bàn giao (11/12 – 16/12/2026):** Rà soát sản phẩm cuối cùng, đóng gói tài liệu và chuẩn bị báo cáo.

---

## 8. Liên Kết Tài Liệu & Triển Khai

### Tài liệu có sẵn trong Repository
* [Tài liệu Phạm vi & Yêu cầu hệ thống (REQUIREMENTS.md)](REQUIREMENTS.md)
* [Tài liệu Kế hoạch thực hiện (PROJECT_PLAN.md)](PROJECT_PLAN.md)
* [Quy ước sử dụng AI (AGENTS.md)](AGENTS.md)
* [Website trực tuyến cho khách hàng](https://trangpham31241024211-sketch.github.io/net-viet-cultural-experiences/account.html)
* [Website trực tuyến cho admin](https://trangpham31241024211-sketch.github.io/net-viet-cultural-experiences/admin.html)
* [Backend API (Render)](https://net-viet-cultural-experiences.onrender.com)
* [Tài liệu API tương tác (Swagger UI)](https://net-viet-cultural-experiences.onrender.com/api-docs)
* [Thiết kế giao diện (Figma)](https://www.figma.com/design/neHuyEKmTsssN5zQGqSp70/N%C3%A9t-Vi%E1%BB%87t?node-id=0-1&p=f&fbclid=IwY2xjawWV0PFleHRuA2FlbQIxMABwZG9mBWJyaWQRMTR3MzBudTYySkpIcEwya1ZzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfcXG05huBHT-jh5xFlLCJoDTgsU2vr9ZQ5U27QSX4ozjGGGfwA4OxQm83kdw_aem_1ZVdNMFV7KjVVI2QJjdfiQ)
* [Báo cáo kiểm thử (TEST_REPORT.md)](https://github.com/trangpham31241024211-sketch/net-viet-cultural-experiences/blob/main/docs/TEST_REPORT.md)
* [Phân công công việc chi tiết](https://docs.google.com/spreadsheets/d/1deEG-FgQvUQ0Bafgkk3rIQe-obOQ3OE-dDghJfsktIc/edit?gid=0#gid=0)
* [Báo cáo lỗi (BUG_REPORT.md)](https://github.com/trangpham31241024211-sketch/net-viet-cultural-experiences/blob/main/docs/BUG_REPORT.md)
* [Nhật ký AI](https://github.com/trangpham31241024211-sketch/net-viet-cultural-experiences/blob/main/AI_USAGE_LOG.md)
* [Thư mục ảnh trải nghiệm](https://github.com/trangpham31241024211-sketch/net-viet-cultural-experiences/tree/main/images)
* [Thư mục ảnh minh chứng lỗi](https://github.com/trangpham31241024211-sketch/net-viet-cultural-experiences/tree/main/images/bug-evidence)
* [Thư mục ảnh minh chứng kiểm thử](https://github.com/trangpham31241024211-sketch/net-viet-cultural-experiences/tree/main/images/test-evidence)