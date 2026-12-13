# QUY TẮC CHUNG BUG REPORT 

## 1. Mục đích

Tài liệu BUG REPORT được xây dựng nhằm ghi nhận, quản lý và theo dõi các lỗi phát sinh trong quá trình phát triển, tích hợp và kiểm thử website Nét Việt.

Việc ghi nhận lỗi giúp nhóm xác định nguyên nhân, phân công người chịu trách nhiệm xử lý, theo dõi tiến độ khắc phục và đảm bảo chất lượng sản phẩm trước khi hoàn thiện dự án.

## 2. Quy định ghi nhận lỗi

Mỗi lỗi phát sinh cần được ghi nhận với một mã định danh riêng theo thứ tự: BUG-001, BUG-002, BUG-003,...

Thông tin cần ghi nhận bao gồm:

| Trường thông tin | Nội dung |
|---|---|
| Bug ID | Mã định danh lỗi |
| Ngày phát hiện | Ngày lỗi được ghi nhận |
| Người phát hiện | Thành viên phát hiện lỗi |
| Khu vực chức năng | Trang hoặc chức năng xảy ra lỗi |
| Mô tả lỗi | Biểu hiện và tình trạng lỗi |
| Nguyên nhân | Nguyên nhân gây ra lỗi (nếu đã xác định) |
| Hướng xử lý | Phương án khắc phục |
| Người phụ trách | Thành viên được giao sửa lỗi |
| Trạng thái | Tiến độ xử lý lỗi |

## 3. Danh sách lỗi phát sinh

### BUG-001: Lỗi giao diện Header và điều hướng trang sau khi Merge Pull Request

| Trường thông tin | Nội dung |
|---|---|
| Bug ID | BUG-001 |
| Ngày phát hiện | 25/11/2026 |
| Người phát hiện | Trang |
| Khu vực chức năng | Header, Trang chủ, Cẩm nang, Chính sách |
| Mức độ ưu tiên | Cao |
| Người sửa lỗi | Ngọc |
| Người kiểm tra giao diện | An |
| Người review và Merge | Trang |
| Người kiểm thử | Ngân |
| Trạng thái | Verified |

**Mô tả lỗi:**

Sau khi Merge Pull Request của thành viên Ngọc vào nhánh chính, giao diện website trên GitHub Pages xuất hiện các ký tự `<<<<<<<`, `=======`, `>>>>>>>` cùng nội dung `Updated upstream` và `Stashed changes` tại khu vực Header. Điều này khiến giao diện menu hiển thị sai và ảnh hưởng đến trải nghiệm điều hướng của người dùng.

Ngoài ra, hai trang Cẩm nang và Chính sách không hiển thị như mong đợi khi truy cập website.

**Nguyên nhân:**

Nội dung đánh dấu xung đột Git (Merge Conflict) vẫn còn tồn tại trong mã nguồn HTML sau quá trình xử lý xung đột và Merge Pull Request.

Nguyên nhân cụ thể khiến hai trang Cẩm nang và Chính sách không hiển thị hiện chưa được xác định và cần tiếp tục kiểm tra.

**Hướng xử lý:**

- Kiểm tra mã nguồn `index.html` và loại bỏ các dấu đánh dấu xung đột Git còn sót lại.
- Đối chiếu các thay đổi trong file Header trước và sau khi Merge Pull Request.
- Kiểm tra sự tồn tại và vị trí của hai file `guide.html` và `policies.html`.
- Kiểm tra lại đường dẫn liên kết từ menu đến các trang tương ứng.
- Kiểm thử giao diện Header và chức năng điều hướng sau khi sửa lỗi.
- Kiểm tra website trên GitHub Pages sau khi triển khai phiên bản đã khắc phục.

**Kết quả xử lý:**

- Thanh Header đã hiển thị bình thường, không còn xuất hiện các ký tự đánh dấu xung đột Git.
- Hai trang Cẩm nang và Chính sách đã hiển thị và truy cập được trên website.
- Website đã được cập nhật và kiểm tra lại sau khi sửa lỗi.

**Ảnh minh chứng lỗi**

![alt text](../images/bug-evidence/bug-001-giao-dien-loi.png)

**Ảnh minh chứng kết quả sử lỗi:**

![alt text](../images/bug-evidence/bug-001-ket-qua.png)

### BUG-002: Lỗi trang Khám phá trải nghiệm quay về trạng thái ban đầu sau khi Merge Pull Request

| Trường thông tin | Nội dung |
|---|---|
| Bug ID | BUG-002 |
| Ngày phát hiện | 25/11/2026 |
| Người phát hiện | Trang |
| Khu vực chức năng | Trang Khám phá trải nghiệm |
| Mức độ ưu tiên | Cao |
| Người sửa lỗi | Ngọc |
| Người kiểm tra giao diện | An |
| Người review và Merge | Trang |
| Người kiểm thử | Ngân |
| Trạng thái | Verified |

**Mô tả lỗi:**

Sau khi Merge Pull Request của thành viên Ngọc vào nhánh chính, trang Khám phá trải nghiệm (`products.html`) bị quay về trạng thái giao diện ban đầu, không hiển thị danh sách trải nghiệm động được render từ dữ liệu JavaScript và các thao tác lọc, tìm kiếm không cập nhật được danh sách hiển thị.

**Nguyên nhân:**

Tên định danh (`id`) của phần tử chứa danh sách trải nghiệm và khối thông báo rỗng trong file `products.html` không khớp với mã nguồn trong file `js/products.js` sau khi gộp code. Cụ thể, hàm `renderProducts()` vẫn đang gọi theo `id` cũ (`products-grid` và `no-products-message`), trong khi HTML mới sử dụng `id` là `product-grid` và `empty-state`.

**Hướng xử lý:**

- Kiểm tra lại tên `id` trong `products.html` và đối chiếu với hàm `renderProducts()` trong file `js/products.js`.
- Giữ nguyên tên `id` trong file `products.html`.
- Trong file `js/products.js`, tìm hàm `renderProducts()` và sửa hai dòng `const container = document.getElementById('products-grid');` và `const emptyMessage = document.getElementById('no-products-message');` thành `const container = document.getElementById('product-grid');` và `const emptyMessage = document.getElementById('empty-state');`.
- Kiểm thử lại việc hiển thị danh sách trải nghiệm, tìm kiếm, lọc và thông báo trạng thái rỗng trên `products.html`.
- Kiểm tra website trên GitHub Pages sau khi triển khai phiên bản đã khắc phục.

**Kết quả xử lý:**

- Trang Khám phá trải nghiệm đã hiển thị lại đúng danh sách trải nghiệm động từ dữ liệu JavaScript.
- Khối thông báo trạng thái rỗng và các chức năng tìm kiếm, lọc hoạt động bình thường.
- Website đã được cập nhật và kiểm tra lại sau khi sửa lỗi.

**Ảnh minh chứng lỗi**

![alt text](../images/bug-evidence/bug-002-giao-dien-loi.png)

**Ảnh minh chứng kết quả sửa lỗi:**

![alt text](../images/bug-evidence/bug-002-ket-qua.png)

### BUG-003: Lỗi mất định dạng giao diện trang Cẩm nang và Chính sách sau khi Merge Pull Request chỉnh sửa trang chủ

| Trường thông tin | Nội dung |
|---|---|
| Bug ID | BUG-003 |
| Ngày phát hiện | 08/12/2026 |
| Người phát hiện | Trang |
| Khu vực chức năng | Trang Cẩm nang (guide.html), Trang Chính sách (policies.html), Trang Hành trình (journey.html) và file css/style.css  |
| Mức độ ưu tiên | Cao |
| Người sửa lỗi | An |
| Người kiểm tra giao diện | An |
| Người review và Merge | Trang |
| Người kiểm thử | Ngân |
| Trạng thái | Verified |

**Mô tả lỗi:**

Sau khi Merge Pull Request chỉnh sửa các lỗi trang chủ sau kiểm thử (liên quan đến đợt merge PR #52 - commit 00c7d00 và PR #53 - commit aec14a2), khi truy cập trang Cẩm nang (guide.html) và trang Chính sách (policies.html), thanh Header vẫn hiển thị nhưng toàn bộ phần nội dung bên dưới bị mất định dạng CSS: các ô nhập liệu, danh sách chọn, nút lọc chủ đề, thẻ bài viết và bố cục trang bị rơi về giao diện mặc định thô của trình duyệt, các khối nội dung xếp dọc mất căn lề. 

**Nguyên nhân:**

Trong quá trình chỉnh sửa và gộp mã nguồn cho trang chủ (commit 00c7d00 / PR #52 và commit aec14a2 / PR #53), file css/style.css bị ghi đè/loại bỏ mất 2.037 dòng CSS (308 insertions(+), 2037 deletions(-)), làm mất các lớp định dạng dùng riêng cho trang Chính sách (.policy-hero, .policy-layout, .policy-card...), trang Cẩm nang (.guide-hero, .featured-story-card, .story-card...) và trang Hành trình. 

**Hướng xử lý:**

- Đối chiếu lịch sử thay đổi của file css/style.css trước và sau các commit 00c7d00, aec14a2.
- Khôi phục lại đầy đủ các khối CSS của trang Chính sách (policies.html), trang Cẩm nang (guide.html) và trang Hành trình (journey.html) vào lại file css/style.css mà vẫn giữ nguyên các phần vừa chỉnh sửa cho trang chủ.
- Kiểm tra lại hiển thị, bộ lọc chủ đề/vùng miền và bố cục trên cả guide.html và policies.html sau khi cập nhật (PR #55, commit bc25bac).
Kiểm tra lại trên cả máy local và giao diện triển khai sau khi Merge vào main.

**Kết quả xử lý:**

- Đã khôi phục đầy đủ các quy tắc CSS cho trang Cẩm nang, Chính sách và Hành trình trong css/style.css (commit bc25bac - PR #55).
- Trang Cẩm nang (guide.html) và trang Chính sách (policies.html) hiển thị đúng bố cục, màu sắc, thanh tìm kiếm/lọc chủ đề và danh sách thẻ bài viết như thiết kế ban đầu.
- Các phần chỉnh sửa của trang chủ từ đợt kiểm thử trước vẫn được giữ nguyên.

**Ảnh minh chứng lỗi**

![alt text](../images/bug-evidence/bug-003-giao-dien-cam-nang.png)
![alt text](../images/bug-evidence/bug-003-giao-dien-chinh-sach.png)

**Ảnh minh chứng kết quả sử lỗi:**

![alt text](../images/bug-evidence/bug-003-ket-qua-cam-nang.png)
![alt text](../images/bug-evidence/bug-003-ket-qua-chinh-sach.png)

### BUG-004: Lỗi mất định dạng giao diện trang Khám phá trải nghiệm và Chi tiết trải nghiệm sau khi Merge Pull Request sửa giao diện Cẩm nang, Chính sách

| Trường thông tin | Nội dung |
|---|---|
| Bug ID | BUG-004 |
| Ngày phát hiện | 09/11/2026 |
| Người phát hiện | Trang |
| Khu vực chức năng | Trang Khám phá trải nghiệm (products.html), Trang Chi tiết trải nghiệm (product-detail.html) và file css/style.css |
| Mức độ ưu tiên | Cao |
| Người sửa lỗi | An |
| Người kiểm tra giao diện | An |
| Người review và Merge | Trang |
| Người kiểm thử | Ngân |
| Trạng thái | Verified |

**Mô tả lỗi:**

Sau khi Merge Pull Request của thành viên An vào nhánh chính, trang Khám phá trải nghiệm (`products.html`) và Chi tiết trải nghiệm (`products-detail.html`) bị quay về trạng thái giao diện ban đầu, không hiển thị danh sách trải nghiệm động được render từ dữ liệu JavaScript và các thao tác lọc, tìm kiếm không cập nhật được danh sách hiển thị.

**Nguyên nhân:**

- Trong quá trình gộp và chỉnh sửa file css/style.css ở PR #55 (commit bc25bac: 2427 insertions(+), 656 deletions(-)), nhiều quy tắc CSS dùng cho trang Chi tiết trải nghiệm (product-detail.html) như .gallery-main-img, .gallery-thumbs, .product-title, .product-location, .booking-card, .booking-header, .quantity-counter, .lightbox-modal, .header-container, .nav-menu bị xóa/thiếu khỏi css/style.css (sau PR #59 - f08b74f, các class như .booking-card, .product-meta-tag vẫn chưa có lại).
- Cũng từ PR #55 và tiếp tục bị nhân lên ở PR #59, file css/style.css bị lỗi cắt cụt khối CSS khi resolve conflict làm hở ngoặc nhọn { chưa đóng (tại bc25bac là khối @media (max-width: 600px) { ở dòng 2783; đến origin/main sau f08b74f có 7 vị trí hở { tại các dòng 52, 95, 130, 147, 2843, 3038, 3065). Vì @media (max-width: 600px) không được đóng ngoặc }, toàn bộ cụm CSS của products.html (/* --- Experience discovery page --- */ - .explore-page) nằm phía sau bị trình duyệt hiểu nhầm là chỉ áp dụng cho màn hình <= 600px, dẫn đến mất toàn bộ giao diện trên màn hình desktop.
- Ở phần header của products.html và product-detail.html, cả 3 liên kết (Khám phá trải nghiệm, Cẩm nang, Chính sách) đều đang gắn đồng thời class nav-link active và aria-current="page".

**Hướng xử lý:**

- Kiểm tra và đóng/sửa lại toàn bộ các khối CSS bị cắt ngang, thiếu dấu } trong css/style.css (đặc biệt các dòng 52, 95, 130, 147, 2843, 3038, 3065), đảm bảo khối @media (max-width: 600px) được đóng đúng trước khi khai báo các rule CSS phía sau.
- Khôi phục đầy đủ các quy tắc CSS còn thiếu của trang Chi tiết trải nghiệm (product-detail.html) như .booking-card, .product-meta-tag, .lightbox-btn, phần header .header-container / .nav-menu mà không làm mất CSS của các trang Trang chủ, Hành trình, Cẩm nang, Chính sách và Chi tiết bài viết.
Gỡ class active và thuộc tính aria-current="page" bị gắn nhầm trên các mục menu không tương ứng trong products.html và product-detail.html.
- Kiểm thử lại hiển thị responsive (desktop, tablet, mobile) của tất cả các trang công khai (index.html, products.html, product-detail.html, journey.html, guide.html, guide-detail.html, policies.html) trước và sau khi Merge vào main.

**Kết quả xử lý:**

- Trang Khám phá trải nghiệm đã hiển thị lại đúng danh sách trải nghiệm động từ dữ liệu JavaScript.
- Khối thông báo trạng thái rỗng và các chức năng tìm kiếm, lọc hoạt động bình thường.
- Website đã được cập nhật và kiểm tra lại sau khi sửa lỗi.

**Ảnh minh chứng lỗi**

![alt text](../images/bug-evidence/bug-004-giao-dien-chi-tiet-trai-nghiem.png)
![alt text](../images/bug-evidence/bug-004-giao-dien-kham-pha.png)
**Ảnh minh chứng kết quả sửa lỗi:**

![alt text](../images/bug-evidence/bug-004-ket-qua-chi-tiet-trai-nghiem.png)
![alt text](../images/bug-evidence/bug-004-ket-qua-kham-pha.png)
## 4. Quy trình xử lý lỗi

Nhóm thống nhất quy trình xử lý lỗi như sau:

| Bước | Nội dung thực hiện | Người phụ trách |
|---|---|---|
| 1 | Phát hiện và ghi nhận lỗi vào BUG_REPORT.md | Thành viên phát hiện |
| 2 | Phân tích nguyên nhân và xác định hướng xử lý | Thành viên liên quan |
| 3 | Phân công người chịu trách nhiệm sửa lỗi | Nhóm trưởng |
| 4 | Tạo nhánh sửa lỗi riêng từ nhánh phát triển phù hợp | Người sửa lỗi |
| 5 | Tiến hành chỉnh sửa, kiểm tra và push code lên GitHub | Người sửa lỗi |
| 6 | Tạo Pull Request để review thay đổi | Người sửa lỗi |
| 7 | Kiểm tra code và thực hiện Merge khi đạt yêu cầu | Nhóm trưởng |
| 8 | Kiểm thử lại chức năng và giao diện sau khi Merge | Thành viên QA |
| 9 | Cập nhật trạng thái lỗi trong BUG_REPORT.md | Người phụ trách |

## 5. Quy ước trạng thái lỗi

| Trạng thái | Ý nghĩa |
|---|---|
| To do | Lỗi đã ghi nhận, chưa tiến hành sửa |
| In Progress | Đang trong quá trình xử lý |
| Fixed | Đã chỉnh sửa mã nguồn, chờ kiểm thử |
| Verified | Đã kiểm thử và xác nhận lỗi được khắc phục |
| Reopened | Lỗi vẫn còn hoặc xuất hiện trở lại sau khi sửa |

## 6. Quy định quản lý nhánh sửa lỗi

Để thuận tiện trong việc quản lý và phối hợp, nhóm sử dụng nhánh `fix/bug-fixes` làm nhánh tập hợp các thay đổi sửa lỗi.

Sau khi hoàn thành, thành viên push code và tạo Pull Request để nhóm trưởng review. Các thay đổi chỉ được Merge sau khi đã kiểm tra và đảm bảo không ảnh hưởng đến những chức năng hiện có.

## 7. Nguyên tắc cập nhật báo cáo

- Mỗi lỗi chỉ sử dụng một Bug ID duy nhất.
- Cập nhật trạng thái ngay khi có thay đổi về tiến độ xử lý.
- Bổ sung nguyên nhân và kết quả khắc phục sau khi xác định được.
- Chỉ chuyển sang trạng thái Verified khi đã kiểm thử và xác nhận lỗi được giải quyết.
- Nếu lỗi xuất hiện trở lại, chuyển trạng thái sang Reopened và tiếp tục theo dõi.

**Tài liệu được cập nhật xuyên suốt quá trình phát triển và kiểm thử website Nét Việt.**
