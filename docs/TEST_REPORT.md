# BÁO CÁO KIỂM THỬ TRANG CHỦ (HOME PAGE)

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-HOME-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Trang chủ (Home Page) |
| Người kiểm thử | Ngân |
| Người phụ trách Frontend | An |
| Người phụ trách thiết kế Figma | Châu |
| Ngày kiểm thử | 04/12/2026 |
| Phương pháp kiểm thử | Kiểm thử thủ công (Manual Testing) |

## 2. Mục tiêu kiểm thử

- Kiểm tra mức độ đáp ứng các yêu cầu xây dựng Frontend của trang chủ, bao gồm thanh menu, banner, khu vực trải nghiệm nổi bật, footer và các liên kết điều hướng đến những trang liên quan.

- Kiểm tra mức độ phù hợp giữa giao diện thực tế và thiết kế Figma đã được phê duyệt.

- Kiểm tra bố cục, màu sắc, hình ảnh, nội dung, khoảng cách và tính nhất quán giữa các thành phần giao diện.

- Kiểm tra chức năng tìm kiếm, phân loại, lọc, xem chi tiết và thêm trải nghiệm vào danh sách yêu thích.

- Kiểm tra tính chính xác của các nút bấm và liên kết điều hướng trên trang chủ.

- Kiểm tra khả năng hiển thị của giao diện trên các kích thước màn hình khác nhau.

- Phát hiện các lỗi giao diện, lỗi chức năng, lỗi dữ liệu và những thành phần còn thiếu ảnh hưởng đến trải nghiệm người dùng.

## 3. Phạm vi kiểm thử

| **STT** | **Thành phần** | **Nội dung kiểm tra** |
| --- | --- | --- |
| 1 | Top Bar – Thanh thông báo | Khả năng hiển thị thông điệp thương hiệu ở đầu trang. |
| 2 | Header và Navigation Menu – Thanh menu | Logo, các mục menu, trạng thái active, biểu tượng chức năng và khả năng điều hướng. |
| 3 | Hero Banner – Banner chính | Hình ảnh, tiêu đề, nội dung mô tả và khoảng cách giữa các thành phần. |
| 4 | Search Form – Khung tìm kiếm | Bố cục, trường nhập từ khóa, bộ lọc địa điểm, loại trải nghiệm và chức năng tìm kiếm. |
| 5 | Journey Navigation – Điều hướng hành trình | Hiển thị và điều hướng của Nét Việt Tour Planner, Nhật Kí Hành Trình và Hành Trình Giải Mã. |
| 6 | Features & Process – Quy trình và tiện ích | Nội dung giới thiệu quy trình đặt trải nghiệm và các tiện ích hỗ trợ người dùng. |
| 7 | Categories – Danh mục trải nghiệm | Hiển thị và điều hướng theo các danh mục Làng nghề, Ẩm thực, Văn hóa và Thiên nhiên. |
| 8 | Featured Experiences – Trải nghiệm nổi bật | Hình ảnh, tên trải nghiệm, địa điểm, giá, bộ lọc, chức năng xem chi tiết và yêu thích. |
| 9 | About Us – Giới thiệu thương hiệu | Hình ảnh, nội dung giới thiệu và nút tìm hiểu về thương hiệu. |
| 10 | CTA Banner – Banner kêu gọi hành động | Nội dung và khả năng điều hướng của các nút kêu gọi hành động. |
| 11 | Footer – Chân trang | Thông tin thương hiệu, liên kết nhanh, thông tin hỗ trợ, bản quyền và tính nhất quán của nội dung Footer giữa các trang. |
| 12 | Account – Quản lý tài khoản | Khả năng truy cập chức năng quản lý tài khoản từ trang chủ. |
| 13 | Responsive | Khả năng hiển thị trên các kích thước màn hình khác nhau. |
| 14 | Thiết kế Figma | Mức độ phù hợp giữa giao diện thực tế và thiết kế được phê duyệt. |

## 4. Các trường hợp kiểm thử

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** | **Trạng thái** |
| --- | --- | --- | --- | --- | --- |
| TC-HOME-01 | Hiển thị logo | Truy cập trang chủ và quan sát logo tại header. | Logo hiển thị rõ ràng, đúng vị trí, không bị biến dạng. | Logo hiển thị rõ ràng tại góc trên bên trái header. | Pass |
| TC-HOME-02 | Hiển thị thanh menu | Quan sát các mục trên thanh menu. | Các mục menu hiển thị đầy đủ, không bị chồng lấn. | Hiển thị đầy đủ 6 mục menu chính, không xảy ra hiện tượng chồng lấn. | Pass |
| TC-HOME-03 | Trạng thái menu hiện tại | Quan sát thanh menu khi đang truy cập trang chủ. | Trạng thái của trang hiện tại được phân biệt rõ với các mục menu khác. | Các mục Trang chủ, Cẩm nang và Chính sách cùng xuất hiện đường gạch chân màu vàng, gây khó khăn trong việc nhận diện trang hiện tại. | Fail |
| TC-HOME-04 | Điều hướng menu | Nhấn lần lượt các mục trên thanh menu. | Chuyển đến đúng trang tương ứng với mục được chọn. | Các mục menu điều hướng chính xác đến trang tương ứng. | Pass |
| TC-HOME-05 | Hiển thị biểu tượng chức năng | Quan sát các biểu tượng tại góc trên bên phải header. | Các biểu tượng hiện có hiển thị rõ ràng, đúng vị trí và không chồng lấn. | Biểu tượng tìm kiếm và phong bì thư hiển thị rõ ràng. | Pass |
| TC-HOME-06 | Hoạt động của biểu tượng chức năng | Nhấn lần lượt biểu tượng kính lúp và phong bì thư trên header. | Mở đúng chức năng tương ứng với từng biểu tượng. | Chưa thực hiện kiểm thử. | Not Tested |
| TC-HOME-07 | Hiển thị banner chính | Truy cập trang chủ và quan sát hình ảnh, tiêu đề banner. | Hình ảnh và tiêu đề chính hiển thị đầy đủ, rõ ràng. | Hình ảnh và tiêu đề banner hiển thị đầy đủ. | Pass |
| TC-HOME-08 | Bố cục khung tìm kiếm | Quan sát cách bố trí các trường tìm kiếm bên dưới banner. | Các trường tìm kiếm được bố trí cân đối, tận dụng hợp lý không gian hiển thị. | Các trường tìm kiếm tập trung bên trái, trong khi phần lớn diện tích bên phải bị bỏ trống, gây mất cân đối giao diện. | Fail |
| TC-HOME-09 | Chức năng tìm kiếm từ trang chủ | Nhập từ khóa, chọn địa điểm, loại trải nghiệm và nhấn nút Tìm trải nghiệm. | Chuyển đến trang kết quả và hiển thị các trải nghiệm phù hợp với điều kiện tìm kiếm. | Đã phát hiện lỗi tìm kiếm theo từ khóa tại trang Khám phá trải nghiệm nhưng chưa xác nhận đầy đủ luồng tìm kiếm bắt đầu từ trang chủ. | Fail |
| TC-HOME-10 | Hiển thị khu vực hành trình | Quan sát khu vực Hành trình trọn vẹn cho chuyến đi di sản. | Hiển thị đầy đủ hình ảnh, tên và nội dung giới thiệu của từng thẻ hành trình. | Ba thẻ hành trình hiển thị đầy đủ các thành phần cần thiết. | Pass |
| TC-HOME-11 | Điều hướng khu vực hành trình | Nhấn lần lượt các thẻ hành trình. | Chuyển đến đúng chức năng tương ứng. | Các thẻ điều hướng chính xác đến chức năng tương ứng. | Pass |
| TC-HOME-12 | Hiển thị quy trình và tiện ích | Quan sát khu vực giới thiệu quy trình trải nghiệm và các tiện ích hỗ trợ. | Nội dung được phân chia rõ ràng, dễ theo dõi. | Hiển thị đầy đủ ba bước trải nghiệm và sáu tiện ích hỗ trợ. | Pass |
| TC-HOME-13 | Hiển thị danh mục trải nghiệm | Quan sát khu vực Mỗi miền đất, một câu chuyện. | Hiển thị đầy đủ tên và biểu tượng của các danh mục trải nghiệm. | Hiển thị đầy đủ bốn danh mục: Làng nghề, Ẩm thực, Văn hóa và Thiên nhiên. | Pass |
| TC-HOME-14 | Điều hướng theo danh mục | Nhấn lần lượt từng danh mục trải nghiệm. | Hiển thị danh sách trải nghiệm thuộc danh mục được chọn. | Hệ thống hiển thị đúng các trải nghiệm thuộc danh mục tương ứng. | Pass |
| TC-HOME-15 | Hiển thị trải nghiệm nổi bật | Quan sát các thẻ tại khu vực Trải nghiệm nổi bật. | Hiển thị đầy đủ hình ảnh, tên, địa điểm, giá và nút Xem chi tiết. | Các thẻ trải nghiệm hiển thị đầy đủ các thành phần cơ bản. | Pass |
| TC-HOME-16 | Tính phù hợp của hình ảnh trải nghiệm | Đối chiếu hình ảnh với tên, danh mục và hoạt động được giới thiệu. | Hình ảnh phản ánh đúng nội dung và đặc điểm của trải nghiệm. | Trải nghiệm ẩm thực Hội An và lặn ngắm san hô tại Côn Đảo sử dụng hình ảnh chưa phù hợp với nội dung được giới thiệu. | Fail |
| TC-HOME-17 | Bộ lọc trải nghiệm nổi bật | Nhấn lần lượt các bộ lọc Tất cả, Làng nghề, Thiên nhiên, Ẩm thực và Văn hóa. | Hiển thị đúng các trải nghiệm thuộc danh mục đã chọn. | Bộ lọc hoạt động không hiển thị đúng trải nghiệm tương ứng với từng danh mục. | Fail |
| TC-HOME-18 | Xem chi tiết trải nghiệm | Nhấn nút Xem chi tiết trên từng thẻ trải nghiệm nổi bật. | Chuyển đến đúng trang chi tiết của trải nghiệm đã chọn. | Các nút chuyển đến trang danh sách Khám phá trải nghiệm thay vì trang chi tiết. Riêng trải nghiệm Khám phá nghệ thuật làm gốm Bát Tràng hiển thị thông báo “Không tìm thấy trải nghiệm!”. | Fail |
| TC-HOME-19 | Chức năng yêu thích | Nhấn biểu tượng trái tim trên các thẻ trải nghiệm. | Hệ thống cho phép thêm trải nghiệm vào danh sách yêu thích hoặc yêu cầu đăng nhập nếu cần. | Không thể nhấn vào biểu tượng trái tim để thêm trải nghiệm vào danh sách yêu thích. | Fail |
| TC-HOME-20 | Hiển thị khu vực giới thiệu và CTA | Quan sát khu vực giới thiệu thương hiệu và banner kêu gọi hành động. | Hình ảnh, nội dung giới thiệu và các nút CTA hiển thị đầy đủ. | Các thành phần giao diện hiển thị đầy đủ. | Pass |
| TC-HOME-21 | Điều hướng các nút CTA | Nhấn lần lượt các nút CTA tại trang chủ. | Chuyển đến đúng trang đích tương ứng với nội dung từng nút. | CTA Tìm hiểu về chúng tôi, Khám phá thêm trải nghiệm và Tìm trải nghiệm của bạn điều hướng chính xác. Hai thao tác điều hướng trải nghiệm gặp vấn đề tương tự TC-HOME-18, cần xác định lại tên nút cụ thể. | Fail |
| TC-HOME-22 | Hiển thị footer | Cuộn xuống cuối trang và quan sát footer. | Hiển thị thông tin thương hiệu, các nhóm liên kết hỗ trợ và bản quyền. | Các nhóm thành phần cơ bản của Footer hiển thị đầy đủ; tính nhất quán và danh mục được đánh giá riêng tại TC-HOME-29. | Pass |
| TC-HOME-23 | Điều hướng footer | Nhấn lần lượt các liên kết tại footer. | Chuyển đến đúng trang tương ứng, không xuất hiện liên kết lỗi. | Các liên kết hiện có tại Footer điều hướng chính xác; liên kết Chính sách mới cần kiểm thử sau khi bổ sung. | Pass |
| TC-HOME-24 | Responsive | Kiểm tra giao diện trên các kích thước màn hình khác nhau. | Giao diện tự điều chỉnh phù hợp, không bị vỡ bố cục, tràn hoặc chồng lấn nội dung. | Không ghi nhận hiện tượng chồng lấn nội dung tại các kích thước màn hình đã kiểm tra. | Pass |
| TC-HOME-25 | Đối chiếu thiết kế Figma | So sánh giao diện thực tế với thiết kế Figma đã được phê duyệt. | Giao diện thực tế phù hợp với thiết kế được phê duyệt. | Giao diện phù hợp với thiết kế được phê duyệt theo kết quả đối chiếu. | Pass |
| TC-HOME-26 | Hiển thị biểu tượng quản lý tài khoản | Quan sát khu vực header và các thành phần điều hướng tài khoản. | Có biểu tượng hoặc liên kết cho phép người dùng truy cập chức năng quản lý tài khoản. | Chưa có biểu tượng tài khoản trên header để người dùng truy cập và quản lý tài khoản cá nhân. | Fail |
| TC-HOME-27 | Khoảng cách nội dung trong khung tìm kiếm | Quan sát khoảng cách giữa nhãn và nội dung của các trường tìm kiếm. | Các dòng chữ có khoảng cách hợp lý, dễ đọc và phân biệt. | Nhãn và nội dung của các trường tìm kiếm nằm quá sát nhau, làm giảm khả năng đọc và nhận diện thông tin. | Fail |
| TC-HOME-28 | Khoảng cách giữa banner và khung tìm kiếm | Quan sát đoạn mô tả banner và vị trí khung tìm kiếm. | Nội dung mô tả hiển thị rõ ràng, có khoảng cách phù hợp với khung tìm kiếm. | Đoạn mô tả banner nằm quá sát mép trên của khung tìm kiếm, khiến nội dung khó quan sát. | Fail |
| TC-HOME-29 | Tính đầy đủ và nhất quán của Footer | So sánh Footer trang chủ với các trang khác; kiểm tra nhóm Khám phá và nhóm hỗ trợ. | Footer thống nhất giữa các trang; nhóm Khám phá có Tất cả trải nghiệm, Làng nghề, Văn hóa, Thiên nhiên, Ẩm thực; liên kết Chính sách dẫn đến trang Chính sách. | Nội dung Footer chưa thống nhất giữa các trang. Nhóm Khám phá thiếu Văn hóa và Thiên nhiên; tên danh mục chưa đồng nhất. Mục Câu hỏi thường gặp cần thay bằng Chính sách. | Fail |

## 5. Hình ảnh minh chứng

### 5.1. Minh chứng kiểm thử chức năng

**Hình 1. Giao diện tổng thể trang chủ Nét Việt**

![Giao diện tổng thể trang chủ](../images/test-evidence/homepage/home-overview.jpeg)

**Hình 2. Logo, header và thanh menu điều hướng**

![Logo và thanh menu](../images/test-evidence/homepage/home-header.png)

Test Case liên quan: TC-HOME-01 đến TC-HOME-06, TC-HOME-26.

**Hình 3. Banner chính của trang chủ**

![Banner chính](../images/test-evidence/homepage/home-banner.png)

Test Case liên quan: TC-HOME-07, TC-HOME-28.

**Hình 4. Khung tìm kiếm trải nghiệm**

![Khung tìm kiếm trang chủ](../images/test-evidence/homepage/home-search.png)

Test Case liên quan: TC-HOME-08, TC-HOME-27.

**Hình 5. Khu vực điều hướng hành trình**

![Điều hướng hành trình](../images/test-evidence/homepage/home-journeys.png)

Test Case liên quan: TC-HOME-10, TC-HOME-11.

**Hình 6. Khu vực giới thiệu quy trình và tiện ích**

![Quy trình và tiện ích](../images/test-evidence/homepage/home-process.png)

Test Case liên quan: TC-HOME-12.

**Hình 7. Khu vực danh mục trải nghiệm**

![Danh mục trải nghiệm](../images/test-evidence/homepage/home-categories.png)

Test Case liên quan: TC-HOME-13, TC-HOME-14.

**Hình 8. Khu vực trải nghiệm nổi bật**

![Trải nghiệm nổi bật](../images/test-evidence/homepage/home-featured.png)

Khi nhấn vào trải nghiệm thì không điều hướng chính xác đến trải nghiệm đấy.

Test Case liên quan: TC-HOME-15 đến TC-HOME-19.

**Hình 9. Kết quả kiểm thử bộ lọc trải nghiệm nổi bật**

![Trạng thái bộ lọc trải nghiệm nổi bật](../images/test-evidence/homepage/home-filter-result.png)

Minh chứng bộ lọc hoạt động không chính xác và không hiển thị các trải nghiệm thuộc danh mục đã chọn.

Test Case liên quan: TC-HOME-17. Kết quả này theo báo cáo Word mới nhất; lần trao đổi trước ghi nhận Pass. Cần xác nhận lại trước nghiệm thu.

**Hình 10. Lỗi điều hướng khi nhấn nút Xem chi tiết**

![Trạng thái bộ lọc trải nghiệm nổi bật](../images/test-evidence/homepage/home-filter-result.png)

Sau khi nhấn vào Xem chi tiết của trải nghiệm ở trên thì dẫn đến trang dưới chứ không dẫn đến chính xác trải nghiệm đấy

![Trang danh sách sau khi nhấn Xem chi tiết](../images/test-evidence/homepage/bug-home-004.png)

Hệ thống điều hướng đến trang danh sách trải nghiệm thay vì trang chi tiết của trải nghiệm được chọn.

Test Case liên quan: TC-HOME-18.

**Hình 11. Lỗi không tìm thấy trải nghiệm làm gốm Bát Tràng**

![Thông báo Không tìm thấy trải nghiệm](../images/test-evidence/homepage/bug-home-005.png)

Minh chứng hệ thống không hiển thị được thông tin chi tiết của trải nghiệm Khám phá nghệ thuật làm gốm Bát Tràng.

Test Case liên quan: TC-HOME-18.

**Hình 12. Khu vực giới thiệu thương hiệu và banner CTA**

![Giới thiệu thương hiệu](../images/test-evidence/homepage/home-about.png)

![Banner CTA và footer](../images/test-evidence/homepage/home-cta.png)

Minh chứng khả năng hiển thị nội dung và các nút điều hướng tại khu vực cuối trang chủ.

Test Case liên quan: TC-HOME-20, TC-HOME-21.

**Hình 13. Footer trang chủ**

![Footer trang chủ](../images/test-evidence/homepage/home-footer.png)

Test Case liên quan: TC-HOME-22, TC-HOME-23, TC-HOME-29.

**Hình 14. Giao diện responsive**

![Giao diện khi thu nhỏ cửa sổ](../images/test-evidence/homepage/home-responsive.png)

Test Case liên quan: TC-HOME-24. Ảnh minh chứng việc thu nhỏ cửa sổ trình duyệt; chưa có ảnh kiểm thử riêng trên điện thoại và máy tính bảng.

**Hình 15. Đối chiếu thiết kế Figma**

Kết quả đối chiếu được ghi nhận tại TC-HOME-25; chưa đính kèm ảnh Figma.

**Hình 16. Lỗi tìm kiếm theo từ khóa tại trang Khám phá trải nghiệm**

![Tìm kiếm theo từ khóa trả về 0 trải nghiệm](../images/test-evidence/explore/search-keyword-failed.png)

Hệ thống trả về kết quả “Tìm thấy 0 trải nghiệm” mặc dù tồn tại dữ liệu trải nghiệm phù hợp.

**Hình 17. Kết quả đối chứng bằng bộ lọc danh mục**

![Lọc danh mục trả về 5 trải nghiệm](../images/test-evidence/explore/search-category-result.png)

Hệ thống hiển thị 5 trải nghiệm thuộc danh mục Làng nghề tại Miền Bắc. Kết quả đối chứng cho thấy dữ liệu phù hợp tồn tại nhưng chưa được trả về khi thực hiện tìm kiếm bằng từ khóa tên danh mục.

Hình 16 và Hình 17 là minh chứng cho lỗi chức năng tìm kiếm tại trang Khám phá trải nghiệm, có liên quan đến luồng tìm kiếm từ trang chủ.

**Hình 18. Footer chưa thống nhất và thiếu danh mục trải nghiệm**

![Footer trang Khám phá trải nghiệm](../images/test-evidence/explore/explore-footer.png)

Minh chứng nhóm Khám phá tại Footer trang Khám phá trải nghiệm chỉ có Tất cả trải nghiệm, Làng nghề thủ công và Ẩm thực địa phương; nhóm Kết nối còn mục Câu hỏi thường gặp. Cần chuẩn hóa nội dung Footer trên toàn website.

Test Case liên quan: TC-HOME-29.

### 5.2. Minh chứng kết quả đã cải thiện

| **Mã lỗi liên quan trong BUG_REPORT.md** | **Nội dung lỗi** | **Minh chứng trước khắc phục** | **Minh chứng sau khắc phục** |
| --- | --- | --- | --- |
| BUG-HOME-001 | Trạng thái thanh menu chưa rõ ràng | Hình 2 | Chưa cập nhật |
| BUG-HOME-002 | Bố cục khung tìm kiếm chưa hợp lý | Hình 4 | Chưa cập nhật |
| BUG-HOME-003 | Hình ảnh không phù hợp với nội dung trải nghiệm | Hình 8 | Chưa cập nhật |
| BUG-HOME-004 | Điều hướng sai trang chi tiết trải nghiệm | Hình 10 | Chưa cập nhật |
| BUG-HOME-005 | Không tìm thấy trải nghiệm làm gốm Bát Tràng | Hình 11 | Chưa cập nhật |
| BUG-HOME-006 | Biểu tượng yêu thích không hoạt động | Hình 8; cần bổ sung minh chứng thao tác | Chưa cập nhật |
| BUG-HOME-007 | Thiếu biểu tượng quản lý tài khoản | Hình 2 | Chưa cập nhật |
| BUG-HOME-008 | Khoảng cách chữ trong khung tìm kiếm chưa hợp lý | Hình 4 | Chưa cập nhật |
| BUG-HOME-009 | Nội dung mô tả banner quá sát khung tìm kiếm | Hình 3 | Chưa cập nhật |
| BUG-EXPLORE-001 | Tìm kiếm theo từ khóa không trả về trải nghiệm phù hợp | Hình 16, Hình 17 | Chưa cập nhật |
| BUG-HOME-010 | Nội dung Footer chưa thống nhất và thiếu liên kết danh mục, Chính sách | Hình 13, Hình 18 | Chưa cập nhật |

Tại thời điểm lập báo cáo, chưa có kết quả xác nhận các lỗi đã được khắc phục. Hình ảnh sau cải thiện sẽ được bổ sung sau khi người phụ trách Frontend hoàn thành chỉnh sửa và người kiểm thử thực hiện kiểm thử lại.

## 6. Tổng hợp kết quả

| **Chỉ tiêu** | **Số lượng** |
| --- | --- |
| Tổng số trường hợp kiểm thử | 29 |
| Pass | 16 |
| Fail | 12 |
| Blocked | 0 |
| Not Tested | 1 |
| Tổng số trường hợp đã kiểm thử | 28 |
| Tỷ lệ thực hiện kiểm thử | 96,55% |
| Tỷ lệ Pass trên tổng số trường hợp kiểm thử | 55,17% |
| Tỷ lệ Pass trên số trường hợp đã kiểm thử | 57,14% |
| Tỷ lệ Fail trên số trường hợp đã kiểm thử | 42,86% |

Trong tổng số 29 trường hợp kiểm thử, có 28 trường hợp được ghi nhận Pass hoặc Fail, đạt tỷ lệ 96,55%. Trong đó, 16 trường hợp đáp ứng kết quả mong đợi và 12 trường hợp chưa đáp ứng yêu cầu. Một trường hợp chưa được kiểm thử.

Lỗi tìm kiếm theo từ khóa được ghi nhận tại trang Khám phá trải nghiệm (BUG-EXPLORE-001) và phản ánh tại TC-HOME-09 theo báo cáo Word mới nhất; cần kiểm thử lại luồng tìm kiếm bắt đầu trực tiếp từ trang chủ để xác nhận đầy đủ phạm vi ảnh hưởng.

## 8. Kết luận kiểm thử

### 8.1. Kết quả kiểm thử tổng thể

Trang chủ Nét Việt đã xây dựng đầy đủ các thành phần giao diện chính theo yêu cầu Frontend, bao gồm thanh menu, banner, khu vực trải nghiệm nổi bật, footer và các liên kết điều hướng đến những trang liên quan. Bên cạnh đó, website còn cung cấp các khu vực tìm kiếm, danh mục trải nghiệm, giới thiệu hành trình, quy trình đặt trải nghiệm và các tiện ích hỗ trợ người dùng.

Giao diện có sự thống nhất về màu sắc, phong cách thiết kế và nhận diện thương hiệu. Các chức năng điều hướng thanh menu, điều hướng hành trình, phân loại trải nghiệm và các liên kết hiện có tại footer hoạt động đúng kết quả mong đợi. Giao diện không ghi nhận hiện tượng chồng lấn tại các kích thước màn hình đã kiểm tra và phù hợp với thiết kế Figma được phê duyệt.

Tuy nhiên, trang chủ vẫn tồn tại một số lỗi liên quan đến điều hướng trang chi tiết trải nghiệm, chức năng yêu thích, tính phù hợp của hình ảnh, bố cục khung tìm kiếm và khả năng truy cập chức năng quản lý tài khoản. Ngoài ra, chức năng tìm kiếm theo từ khóa tại trang Khám phá trải nghiệm chưa trả về dữ liệu phù hợp với nhu cầu tìm kiếm của người dùng. Nội dung Footer giữa các trang chưa thống nhất, thiếu danh mục và liên kết Chính sách theo yêu cầu.

Trong đó, lỗi xem chi tiết trải nghiệm là vấn đề cần ưu tiên xử lý do ảnh hưởng trực tiếp đến quá trình tìm hiểu, lựa chọn và đặt trải nghiệm của khách hàng.

### 8.2. Các chức năng đã hoạt động tốt

| **STT** | **Chức năng** | **Kết quả kiểm thử** |
| --- | --- | --- |
| 1 | Điều hướng thanh menu | Chuyển đến đúng các trang tương ứng với mục được chọn. |
| 2 | Điều hướng khu vực hành trình | Chuyển đến đúng các chức năng được giới thiệu. |
| 3 | Điều hướng danh mục trải nghiệm | Hiển thị đúng trải nghiệm thuộc danh mục tương ứng. |
| 4 | CTA Tìm hiểu về chúng tôi | Chuyển đến trang Về chúng tôi. |
| 5 | CTA Khám phá thêm trải nghiệm | Chuyển đến trang Khám phá trải nghiệm. |
| 6 | CTA Tìm trải nghiệm của bạn | Chuyển đến trang Khám phá trải nghiệm. |
| 7 | Điều hướng footer | Các liên kết chuyển đến đúng trang tương ứng. |
| 8 | Responsive | Không ghi nhận hiện tượng chồng lấn tại các kích thước màn hình đã kiểm tra. |
| 9 | Hiển thị giao diện theo Figma | Phù hợp với thiết kế được phê duyệt. |

### 8.3. Các lỗi cần khắc phục

#### 8.3.1. BUG-HOME-001 – Trạng thái thanh menu chưa rõ ràng

- **Loại lỗi:** UI/UX.

- **Mức độ nghiêm trọng:** Low.

- **Test Case liên quan:** TC-HOME-03.

- **Vị trí:** Header – Thanh menu điều hướng.

- **Hiện trạng:** Khi người dùng đang truy cập trang chủ, các mục Trang chủ, Cẩm nang và Chính sách cùng xuất hiện đường gạch chân màu vàng.

- **Kết quả mong đợi:** Trạng thái của trang hiện tại được phân biệt rõ ràng với các mục menu còn lại.

- **Ảnh hưởng:** Người dùng khó xác định vị trí hiện tại trên website, làm giảm tính trực quan của thanh điều hướng.

- **Hướng khắc phục:** Kiểm tra và điều chỉnh trạng thái active, hover và trạng thái mặc định của các mục menu. Đảm bảo dấu hiệu nhận diện trang hiện tại không gây nhầm lẫn với các thành phần khác.

#### 8.3.2. BUG-HOME-002 – Bố cục khung tìm kiếm chưa hợp lý

- **Loại lỗi:** UI/Layout.

- **Mức độ nghiêm trọng:** Medium.

- **Test Case liên quan:** TC-HOME-08.

- **Vị trí:** Khung tìm kiếm bên dưới banner chính.

- **Hiện trạng:** Các trường từ khóa, địa điểm, loại trải nghiệm và nút Tìm trải nghiệm được bố trí theo chiều dọc, tập trung ở phía bên trái. Phần lớn diện tích bên phải khung tìm kiếm bị bỏ trống.

- **Kết quả mong đợi:** Các trường tìm kiếm được bố trí cân đối, phù hợp với chiều rộng của khung và kích thước màn hình.

- **Ảnh hưởng:** Giao diện thiếu cân đối, không tận dụng hiệu quả không gian hiển thị và làm giảm tính trực quan của chức năng tìm kiếm.

- **Hướng khắc phục:** Bố trí các trường tìm kiếm theo chiều ngang trên giao diện Desktop và chuyển sang chiều dọc trên thiết bị di động. Có thể tham chiếu bố cục khung tìm kiếm tại trang Khám phá trải nghiệm để đảm bảo sự nhất quán giữa các trang.

#### 8.3.3. BUG-HOME-003 – Hình ảnh không phù hợp với nội dung trải nghiệm

- **Loại lỗi:** Content/Data.

- **Mức độ nghiêm trọng:** Medium.

- **Test Case liên quan:** TC-HOME-16.

- **Vị trí:** Khu vực Trải nghiệm nổi bật.

- **Hiện trạng:** Một số trải nghiệm sử dụng hình ảnh không phản ánh đúng hoạt động được giới thiệu.

| **Trải nghiệm** | **Hình ảnh hiện tại** | **Hình ảnh mong đợi** |
| --- | --- | --- |
| Khám phá hương vị phố cổ – Hội An | Hình ảnh biểu diễn nghệ thuật truyền thống. | Hình ảnh món ăn, ẩm thực hoặc hoạt động thưởng thức ẩm thực Hội An. |
| Lặn ngắm san hô và khám phá đảo hoang sơ – Côn Đảo | Hình ảnh du khách đi thuyền thúng tại khu vực có rừng dừa. | Hình ảnh lặn biển, san hô hoặc cảnh quan biển đảo Côn Đảo. |

- **Kết quả mong đợi:** Hình ảnh phản ánh đúng tên, danh mục, nội dung và hoạt động của từng trải nghiệm.

- **Ảnh hưởng:** Thông tin trực quan thiếu chính xác có thể gây hiểu nhầm cho khách hàng, ảnh hưởng đến quyết định lựa chọn trải nghiệm và mức độ tin cậy của website.

- **Hướng khắc phục:** Kiểm tra và thay thế hình ảnh phù hợp. Đồng thời đảm bảo sự đồng bộ của hình ảnh giữa trang chủ, trang danh sách và trang chi tiết trải nghiệm.

#### 8.3.4. BUG-HOME-004 – Điều hướng sai trang chi tiết trải nghiệm

- **Loại lỗi:** Functional/Navigation.

- **Mức độ nghiêm trọng:** High.

- **Test Case liên quan:** TC-HOME-18, TC-HOME-21.

- **Vị trí:** Nút Xem chi tiết tại khu vực Trải nghiệm nổi bật.

- **Hiện trạng:** Khi người dùng nhấn nút Xem chi tiết trên các thẻ trải nghiệm, hệ thống chuyển đến trang danh sách Khám phá trải nghiệm thay vì trang chi tiết của trải nghiệm được chọn.

- **Kết quả mong đợi:** Hệ thống chuyển trực tiếp đến trang chi tiết và hiển thị đúng thông tin của trải nghiệm tương ứng.

- **Ảnh hưởng:** Người dùng phải thực hiện thêm thao tác tìm kiếm lại trải nghiệm, làm gián đoạn quá trình tìm hiểu và đặt dịch vụ.

- **Hướng khắc phục:** Kiểm tra các liên kết điều hướng, ID hoặc slug của từng trải nghiệm và cơ chế định tuyến đến trang chi tiết. Đảm bảo mỗi nút Xem chi tiết được liên kết với đúng đối tượng dữ liệu.

#### 8.3.5. BUG-HOME-005 – Không tìm thấy trải nghiệm làm gốm Bát Tràng

- **Loại lỗi:** Functional/Data.

- **Mức độ nghiêm trọng:** High.

- **Test Case liên quan:** TC-HOME-18.

- **Vị trí:** Thẻ Khám phá nghệ thuật làm gốm Bát Tràng.

- **Hiện trạng:** Khi người dùng nhấn nút Xem chi tiết, hệ thống hiển thị thông báo “Không tìm thấy trải nghiệm!”.

- **Kết quả mong đợi:** Hệ thống hiển thị đầy đủ thông tin chi tiết của trải nghiệm làm gốm Bát Tràng.

- **Ảnh hưởng:** Người dùng không thể tiếp cận thông tin chi tiết của trải nghiệm và không thể tiếp tục quy trình lựa chọn hoặc đặt trải nghiệm từ thẻ tương ứng.

- **Hướng khắc phục:** Kiểm tra sự tồn tại của dữ liệu, sự đồng bộ ID hoặc slug giữa các trang, đường dẫn và cơ chế truy xuất dữ liệu của trải nghiệm.

#### 8.3.6. BUG-HOME-006 – Biểu tượng yêu thích không hoạt động

- **Loại lỗi:** Functional.

- **Mức độ nghiêm trọng:** Medium.

- **Test Case liên quan:** TC-HOME-19.

- **Vị trí:** Biểu tượng trái tim tại các thẻ trải nghiệm nổi bật.

- **Hiện trạng:** Biểu tượng trái tim được hiển thị trên thẻ trải nghiệm nhưng người dùng không thể thao tác để thêm trải nghiệm vào danh sách yêu thích.

- **Kết quả mong đợi:** Khi nhấn biểu tượng trái tim, hệ thống cập nhật trạng thái yêu thích và lưu trải nghiệm vào danh sách yêu thích. Trường hợp chức năng yêu cầu xác thực, hệ thống cần thông báo hoặc điều hướng đến trang đăng nhập.

- **Ảnh hưởng:** Người dùng không thể lưu lại những trải nghiệm quan tâm để xem xét và lựa chọn sau.

- **Hướng khắc phục:** Kiểm tra sự kiện click, trạng thái tương tác của biểu tượng, cơ chế cập nhật và lưu trữ dữ liệu yêu thích. Bổ sung phản hồi trực quan sau khi người dùng thực hiện thao tác.

#### 8.3.7. BUG-HOME-007 – Thiếu biểu tượng quản lý tài khoản

- **Loại lỗi:** Missing Feature.

- **Mức độ nghiêm trọng:** Medium.

- **Test Case liên quan:** TC-HOME-26.

- **Vị trí:** Header – Góc trên bên phải.

- **Hiện trạng:** Header chưa có biểu tượng tài khoản hoặc liên kết trực tiếp đến chức năng quản lý tài khoản cá nhân.

- **Kết quả mong đợi:** Người dùng có thể truy cập chức năng đăng nhập hoặc quản lý tài khoản từ header.

- **Ảnh hưởng:** Người dùng gặp khó khăn trong việc truy cập các chức năng cá nhân như thông tin tài khoản, lịch sử đặt trải nghiệm và danh sách yêu thích nếu hệ thống hỗ trợ các chức năng này.

- **Hướng khắc phục:** Bổ sung biểu tượng tài khoản tại góc trên bên phải header. Thiết lập chức năng điều hướng phù hợp với trạng thái đăng nhập của người dùng.

#### 8.3.8. BUG-HOME-008 – Khoảng cách chữ trong khung tìm kiếm chưa hợp lý

- **Loại lỗi:** UI/Typography.

- **Mức độ nghiêm trọng:** Low.

- **Test Case liên quan:** TC-HOME-27.

- **Vị trí:** Khung tìm kiếm trải nghiệm.

- **Hiện trạng:** Các dòng chữ, nhãn trường và giá trị lựa chọn của các trường từ khóa, địa điểm và loại trải nghiệm nằm quá sát nhau theo chiều dọc.

- **Kết quả mong đợi:** Các dòng chữ có khoảng cách hợp lý, giúp người dùng dễ dàng đọc và phân biệt từng trường tìm kiếm.

- **Ảnh hưởng:** Làm giảm khả năng đọc, khó nhận diện thông tin và khiến giao diện thiếu sự rõ ràng.

- **Hướng khắc phục:** Điều chỉnh khoảng cách dòng (line-height), khoảng cách giữa các thành phần (gap), khoảng cách bên trong (padding) và khoảng cách bên ngoài (margin) của các trường tìm kiếm.

#### 8.3.9. BUG-HOME-009 – Nội dung mô tả banner quá sát khung tìm kiếm

- **Loại lỗi:** UI/Layout.

- **Mức độ nghiêm trọng:** Medium.

- **Test Case liên quan:** TC-HOME-28.

- **Vị trí:** Banner chính, phía trên khung tìm kiếm.

- **Hiện trạng:** Đoạn mô tả “Không chỉ đi qua một vùng đất. Hãy gặp gỡ con người, tự tay trải nghiệm làng nghề và khám phá những câu chuyện làm nên văn hóa Việt Nam.” nằm quá sát mép trên của khung tìm kiếm.

- **Kết quả mong đợi:** Nội dung mô tả banner hiển thị đầy đủ, dễ đọc và có khoảng cách phù hợp với khung tìm kiếm.

- **Ảnh hưởng:** Làm giảm khả năng tiếp nhận thông điệp thương hiệu, gây khó khăn khi đọc nội dung và khiến bố cục banner thiếu cân đối.

- **Hướng khắc phục:** Điều chỉnh chiều cao banner, khoảng cách phía dưới đoạn mô tả và vị trí của khung tìm kiếm. Đảm bảo các thành phần không bị che khuất hoặc nằm quá sát nhau trên các kích thước màn hình khác nhau.

#### 8.3.10. BUG-EXPLORE-001 – Chức năng tìm kiếm theo từ khóa không trả về dữ liệu phù hợp

- **Loại lỗi:** Functional/Business Logic.

- **Mức độ nghiêm trọng:** High.

- **Vị trí:** Khung tìm kiếm tại trang Khám phá trải nghiệm.

- **Phạm vi ảnh hưởng:** Chức năng tìm kiếm và luồng khám phá trải nghiệm.

**Các bước tái hiện lỗi:**

1.  Truy cập trang Khám phá trải nghiệm.

2.  Nhập từ khóa “làng nghề” vào trường tìm kiếm.

3.  Chọn địa điểm Miền Bắc.

4.  Chọn Tất cả loại hình tại trường Loại trải nghiệm.

5.  Nhấn nút Tìm kiếm và quan sát kết quả.

6.  Xóa từ khóa, giữ nguyên địa điểm Miền Bắc và chọn loại trải nghiệm Làng nghề để đối chứng.

**Kết quả kiểm thử:**

| **Điều kiện** | **Trường hợp 1** | **Trường hợp 2** |
| --- | --- | --- |
| Từ khóa | làng nghề | Không nhập |
| Địa điểm | Miền Bắc | Miền Bắc |
| Loại trải nghiệm | Tất cả loại hình | Làng nghề |
| Kết quả thực tế | 0 trải nghiệm | 5 trải nghiệm |

- **Kết quả mong đợi:** Khi người dùng nhập từ khóa “làng nghề” và chọn địa điểm Miền Bắc, hệ thống cần hiển thị các trải nghiệm phù hợp với nội dung tìm kiếm.

- **Kết quả thực tế:** Hệ thống không trả về kết quả khi tìm kiếm bằng từ khóa “làng nghề”. Tuy nhiên, khi lựa chọn trực tiếp danh mục Làng nghề tại cùng địa điểm, hệ thống hiển thị 5 trải nghiệm.

- **Ảnh hưởng:** Người dùng không thể tìm thấy các trải nghiệm phù hợp mặc dù dữ liệu tồn tại trong hệ thống, làm giảm hiệu quả của chức năng tìm kiếm và khả năng tiếp cận dịch vụ.

- **Nguyên nhân dự kiến:** Phạm vi đối chiếu từ khóa có thể chưa bao gồm tên danh mục trải nghiệm hoặc logic kết hợp các điều kiện tìm kiếm chưa chính xác. Cần kiểm tra mã nguồn để xác định nguyên nhân cụ thể.

- **Hướng khắc phục:** Rà soát logic tìm kiếm và cơ chế kết hợp bộ lọc. Đảm bảo chức năng tìm kiếm có thể đối chiếu từ khóa với các thông tin liên quan như tên trải nghiệm, mô tả, danh mục và địa điểm. Đồng thời bổ sung thông báo và hướng dẫn điều chỉnh điều kiện tìm kiếm khi không có kết quả.

Lỗi này được ghi nhận tại trang Khám phá trải nghiệm và cần được kiểm thử hồi quy đối với chức năng tìm kiếm từ trang chủ sau khi hoàn thành khắc phục.

#### 8.3.11. BUG-HOME-010 – Nội dung Footer chưa thống nhất và thiếu liên kết cần thiết

- **Loại lỗi:** UI/UX – Content/Navigation.

- **Mức độ nghiêm trọng:** Medium.

- **Test Case liên quan:** TC-HOME-29.

- **Vị trí:** Footer trên toàn bộ website, đặc biệt nhóm Khám phá và nhóm hỗ trợ/Kết nối.

- **Hiện trạng:** Nội dung Footer chưa thống nhất giữa các trang. Nhóm Khám phá chỉ có Tất cả trải nghiệm, Làng nghề thủ công và Ẩm thực địa phương; thiếu Văn hóa và Thiên nhiên. Nhóm Kết nối tại trang Khám phá trải nghiệm đang hiển thị Câu hỏi thường gặp thay cho liên kết Chính sách theo yêu cầu.

- **Kết quả mong đợi:** Footer có cấu trúc và nội dung thống nhất trên tất cả các trang. Nhóm Khám phá gồm đúng 5 liên kết: Tất cả trải nghiệm, Làng nghề, Văn hóa, Thiên nhiên và Ẩm thực. Mục Chính sách thay cho Câu hỏi thường gặp và điều hướng đến trang Chính sách.

- **Ảnh hưởng:** Người dùng khó tiếp cận đầy đủ các danh mục trải nghiệm và thông tin chính sách từ Footer; trải nghiệm điều hướng giữa các trang thiếu nhất quán.

- **Hướng khắc phục:** Sử dụng một thành phần Footer dùng chung; chuẩn hóa tên, thứ tự và đường dẫn của 5 liên kết Khám phá. Đổi Câu hỏi thường gặp thành Chính sách, liên kết đến trang Chính sách hiện có. Kiểm tra từng liên kết danh mục và Chính sách sau khi chỉnh sửa.

### 8.4. Tổng hợp lỗi và mức độ ưu tiên khắc phục

| **Mã lỗi** | **Nội dung lỗi** | **Loại lỗi** | **Mức độ nghiêm trọng** | **Mức ưu tiên** |
| --- | --- | --- | --- | --- |
| BUG-HOME-004 | Điều hướng sai trang chi tiết trải nghiệm | Functional/Navigation | High | P1 |
| BUG-HOME-005 | Không tìm thấy trải nghiệm làm gốm Bát Tràng | Functional/Data | High | P1 |
| BUG-EXPLORE-001 | Tìm kiếm theo từ khóa không trả về dữ liệu phù hợp | Functional/Business Logic | High | P1 |
| BUG-HOME-006 | Biểu tượng yêu thích không hoạt động | Functional | Medium | P2 |
| BUG-HOME-007 | Thiếu biểu tượng quản lý tài khoản | Missing Feature | Medium | P2 |
| BUG-HOME-002 | Bố cục khung tìm kiếm chưa hợp lý | UI/Layout | Medium | P2 |
| BUG-HOME-003 | Hình ảnh không phù hợp với nội dung trải nghiệm | Content/Data | Medium | P2 |
| BUG-HOME-009 | Nội dung mô tả banner quá sát khung tìm kiếm | UI/Layout | Medium | P2 |
| BUG-HOME-001 | Trạng thái thanh menu chưa rõ ràng | UI/UX | Low | P3 |
| BUG-HOME-008 | Khoảng cách chữ trong khung tìm kiếm chưa hợp lý | UI/Typography | Low | P3 |
| BUG-HOME-010 | Nội dung Footer chưa thống nhất và thiếu liên kết cần thiết | UI/UX – Content/Navigation | Medium | P2 |

**Thống kê lỗi theo mức độ nghiêm trọng:**

| **Mức độ nghiêm trọng** | **Số lượng lỗi trang chủ** | **Số lượng lỗi tại trang liên quan** | **Tổng cộng** |
| --- | --- | --- | --- |
| Critical | 0 | 0 | 0 |
| High | 2 | 1 | 3 |
| Medium | 6 | 0 | 6 |
| Low | 2 | 0 | 2 |
| Tổng cộng | 10 | 1 | 11 |

Trong quá trình kiểm thử, ghi nhận 10 mã lỗi thuộc phạm vi trang chủ và 1 mã lỗi thuộc trang Khám phá trải nghiệm. Các lỗi có mức độ nghiêm trọng High cần được ưu tiên xử lý do ảnh hưởng trực tiếp đến quá trình tìm kiếm, lựa chọn và xem thông tin chi tiết của trải nghiệm.

Số lượng mã lỗi được thống kê theo từng biểu hiện lỗi thực tế, không nhất thiết tương ứng một-một với số lượng Test Case Fail.

### 8.5. Các nội dung còn thiếu và đề xuất cải thiện

Ngoài các lỗi đã được ghi nhận, trang chủ còn một số nội dung có thể bổ sung nhằm nâng cao mức độ hoàn thiện của website và hỗ trợ người dùng trong quá trình tìm kiếm, lựa chọn trải nghiệm.

| **STT** | **Nội dung còn thiếu hoặc hạn chế** | **Đề xuất cải thiện** | **Mức ưu tiên** |
| --- | --- | --- | --- |
| 1 | Các thẻ trải nghiệm chưa hiển thị thời lượng tham gia. | Bổ sung thông tin thời lượng trên thẻ trải nghiệm để người dùng dễ dàng lựa chọn và sắp xếp lịch trình. | Trung bình |
| 2 | Chưa hiển thị đánh giá của khách hàng trên các thẻ trải nghiệm. | Bổ sung điểm đánh giá và số lượt đánh giá khi có dữ liệu thực tế. | Trung bình |
| 3 | Footer trang chủ chưa hiển thị trực tiếp thông tin liên hệ cụ thể. | Thống nhất thông tin email hỗ trợ đã hiển thị tại trang Khám phá trải nghiệm; bổ sung số điện thoại nếu có. | Trung bình |
| 4 | Chưa có lối truy cập trực tiếp đến danh sách yêu thích. | Tích hợp chức năng quản lý danh sách yêu thích vào khu vực quản lý tài khoản. | Trung bình |
| 5 | Có thể phân tách chính sách bảo mật và điều khoản sử dụng nếu nội dung chính sách có nhiều nhóm. | Cân nhắc bổ sung liên kết riêng nếu cần; liên kết Chính sách chung được xử lý tại BUG-HOME-010. | Trung bình |
| 6 | Thứ tự danh mục giữa các khu vực chưa thống nhất. | Thống nhất thứ tự danh mục tại trang chủ, bộ lọc trải nghiệm nổi bật và trang Khám phá trải nghiệm. | Thấp |
| 7 | Hình ảnh tại khu vực giới thiệu thương hiệu có lớp phủ màu khá tối. | Điều chỉnh độ đậm của lớp phủ màu hoặc sử dụng hình ảnh rõ ràng hơn. | Thấp |
| 8 | Một số nội dung mô tả và thông tin phụ có kích thước chữ tương đối nhỏ. | Rà soát kích thước chữ, độ tương phản và khả năng đọc trên các thiết bị khác nhau. | Trung bình |
| 9 | Các thẻ trải nghiệm chưa cung cấp thông tin về lịch tổ chức hoặc tình trạng còn chỗ. | Cân nhắc bổ sung thông tin hỗ trợ quyết định đặt trải nghiệm nếu hệ thống có dữ liệu tương ứng. | Trung bình |
| 10 | Chưa có liên kết mạng xã hội tại footer. | Bổ sung liên kết đến các kênh mạng xã hội chính thức của Nét Việt nếu có. | Thấp |

Các nội dung trên được phân loại là đề xuất cải tiến (Enhancement), chưa được tính vào số lượng lỗi kiểm thử do cần đối chiếu với yêu cầu nghiệp vụ và phạm vi chức năng đã được phê duyệt.

### 8.6. Các nội dung cần kiểm thử lại

- Hoàn thành kiểm thử hoạt động của biểu tượng kính lúp và phong bì thư tại header (TC-HOME-06).

- Hoàn thành kiểm thử chức năng tìm kiếm bắt đầu trực tiếp từ trang chủ (TC-HOME-09).

- Xác định chính xác các nút CTA còn gặp lỗi điều hướng và bổ sung minh chứng tương ứng.

- Kiểm thử lại toàn bộ nút Xem chi tiết tại khu vực Trải nghiệm nổi bật sau khi khắc phục lỗi điều hướng.

- Kiểm tra lại khả năng truy cập trang chi tiết trải nghiệm làm gốm Bát Tràng.

- Kiểm thử chức năng thêm, xóa và lưu trữ trải nghiệm yêu thích sau khi hoàn thành khắc phục.

- Kiểm tra khả năng truy cập và quản lý tài khoản sau khi bổ sung biểu tượng tài khoản.

- Kiểm thử lại chức năng tìm kiếm theo từ khóa và khả năng kết hợp các bộ lọc.

- Kiểm tra lại bố cục khung tìm kiếm, khoảng cách giữa các dòng chữ và khoảng cách giữa banner với khung tìm kiếm.

- Kiểm tra lại trạng thái active của thanh menu trên các trang.

- Kiểm thử hồi quy (Regression Testing) các chức năng liên quan nhằm đảm bảo việc khắc phục lỗi không ảnh hưởng đến những chức năng đã hoạt động chính xác.

- Kiểm thử lại Footer trên các trang; xác nhận đầy đủ 5 liên kết Khám phá, tính chính xác của bộ lọc danh mục và liên kết Chính sách sau khi khắc phục BUG-HOME-010.

- Kiểm thử lại bộ lọc trải nghiệm nổi bật (TC-HOME-17) để xác nhận kết quả hiện tại.

- Bổ sung hình ảnh minh chứng sau khi các lỗi được khắc phục và xác nhận kết quả kiểm thử lại.

### 8.7. Đánh giá nghiệm thu

**Kết quả nghiệm thu: Chưa đạt điều kiện nghiệm thu toàn bộ chức năng Frontend.**

Trang chủ Nét Việt đã đáp ứng các yêu cầu cơ bản về xây dựng giao diện, hiển thị các thành phần và điều hướng giữa các trang. Tuy nhiên, một số chức năng quan trọng vẫn chưa hoạt động đúng kết quả mong đợi, đặc biệt là chức năng xem chi tiết trải nghiệm, lưu trải nghiệm yêu thích và tìm kiếm theo từ khóa.

Những lỗi này ảnh hưởng trực tiếp đến trải nghiệm người dùng và quy trình sử dụng dịch vụ trên website. Do đó, cần ưu tiên khắc phục các lỗi có mức độ nghiêm trọng cao, hoàn thiện các chức năng còn thiếu, thực hiện kiểm thử lại và kiểm thử hồi quy trước khi tiến hành nghiệm thu chính thức.

**Người kiểm thử:** Ngân

**Ngày hoàn thành đợt kiểm thử:** 04/12/2026

