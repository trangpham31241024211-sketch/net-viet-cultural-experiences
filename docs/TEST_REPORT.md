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


---

# BÁO CÁO KIỂM THỬ TRANG KHÁM PHÁ TRẢI NGHIỆM (EXPLORE PAGE)

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-EXPLORE-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Khám phá trải nghiệm (Explore Page) |
| Người kiểm thử | Ngân |
| Người phụ trách Frontend | Ngọc |
| Người phụ trách thiết kế Figma | Sương |
| Ngày kiểm thử | 07–08/12/2026 |
| Phương pháp kiểm thử | Kiểm thử thủ công (Manual Testing); đối chiếu ảnh minh chứng và kết quả thao tác. |

## 2. Mục tiêu kiểm thử

- Kiểm tra khả năng hiển thị banner, khung tìm kiếm, danh sách trải nghiệm, khu vực gợi ý và các nút điều hướng.

- Kiểm tra tìm kiếm theo từ khóa, địa điểm, loại hình và kết hợp nhiều điều kiện; kiểm tra sự đồng bộ giữa hai khu vực bộ lọc.

- Kiểm tra chức năng Xem thêm, số lượng dữ liệu và điều hướng đến trang chi tiết; đối chiếu dữ liệu giữa danh sách và trang chi tiết.

- Kiểm tra khả năng hiển thị trên desktop, tablet, mobile và đối chiếu Figma.

- Phát hiện lỗi mới; kiểm thử lại BUG-EXPLORE-001, không ghi nhận trùng lặp lỗi dùng chung đã có trong báo cáo trang chủ.

## 3. Phạm vi kiểm thử

| **STT** | **Thành phần** | **Nội dung kiểm tra** |
| --- | --- | --- |
| 1 | Hero Banner – Banner chính | Hình ảnh, tiêu đề, nội dung và hai CTA. |
| 2 | Search Form – Khung tìm kiếm | Từ khóa, địa điểm, loại hình, kết hợp điều kiện. |
| 3 | Category Filter – Bộ lọc danh mục | Lọc danh mục, khôi phục Tất cả, đồng bộ bộ lọc. |
| 4 | Experience Listing – Danh sách | Dữ liệu thẻ, căn chỉnh, giá, thời lượng, Xem chi tiết. |
| 5 | Pagination – Phân trang | Chuyển trang, số lượng, điều hướng trước/sau, trạng thái trang và dữ liệu trùng. |
| 6 | Recommended Experiences – Gợi ý | Bốn thẻ gợi ý, Tìm hiểu trải nghiệm và liên kết hành trình. |
| 7 | CTA Banner – Banner cuối trang | Hiển thị và điều hướng. |
| 8 | Responsive và Console | Desktop, tablet, mobile; lỗi JavaScript. |
| 9 | Thiết kế Figma | Đối chiếu bản thiết kế được phê duyệt. |

Header, Footer và lỗi hình ảnh dùng chung được tham chiếu từ TEST-HOME-001; không lặp lại đánh giá hoặc tạo mã lỗi trùng. Kiểm thử trang chi tiết chỉ giới hạn ở điều hướng và tính nhất quán dữ liệu, không bao gồm quy trình đặt chỗ/thanh toán.

## 4. Các trường hợp kiểm thử

Pass/Fail được ghi theo tiêu chí của từng trường hợp. Phương án hiển thị danh sách được lựa chọn là phân trang (Pagination), mỗi trang tối đa 8 trải nghiệm. Tiêu chí hỗ trợ tìm kiếm không dấu là tiêu chí UX cần thống nhất với yêu cầu nghiệp vụ khi nghiệm thu.

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** | **Trạng thái** |
| --- | --- | --- | --- | --- | --- |
| TC-EXPLORE-01 | CTA Khám phá ngay | Nhấn nút tại banner. | Cuộn đến danh sách trải nghiệm. | Cuộn đến khu vực Theo dấu những di sản trên cùng trang. | Pass |
| TC-EXPLORE-02 | CTA Tìm cảm hứng cho chuyến đi | Nhấn nút tại banner. | Mở khu vực gợi ý phù hợp. | Cuộn đến khu vực Những hành trình đáng thử trên cùng trang. | Pass |
| TC-EXPLORE-03 | Xem hành trình gợi ý | Nhấn liên kết trên danh sách. | Đến khu vực hành trình gợi ý. | Cuộn đến Những hành trình đáng thử (cùng trang). | Pass |
| TC-EXPLORE-04 | Tìm kiếm không nhập điều kiện | Để trống từ khóa, chọn tất cả, nhấn Tìm kiếm. | Hiển thị danh sách toàn bộ trải nghiệm. | Hiển thị đủ 40 trải nghiệm qua 5 lượt, mỗi lượt 8 thẻ; chưa có thanh điều hướng phân trang (BUG-EXPLORE-008). | Pass |
| TC-EXPLORE-05 | Tìm theo tên | Nhập Bát Tràng; chọn tất cả địa điểm, loại hình. | Hiển thị trải nghiệm liên quan. | Hiển thị hai thẻ làm gốm tại Bát Tràng (Hình 3). | Pass |
| TC-EXPLORE-06 | Tìm theo tên danh mục | Nhập Làng Nghề; chọn Miền Bắc, tất cả loại hình. | Trả về trải nghiệm làng nghề phù hợp. | Trả về 0 kết quả; lỗi BUG-EXPLORE-001 vẫn xuất hiện (Hình 5). | Fail |
| TC-EXPLORE-07 | Tìm kiếm không dấu | Nhập Bat Trang với cùng bộ lọc như TC-05. | Kết quả tương đương từ khóa có dấu. | Chỉ thấy một thẻ làm gốm truyền thống, trong khi từ khóa có dấu có hai thẻ (Hình 3–4). | Fail |
| TC-EXPLORE-08 | Không phân biệt hoa thường | So sánh BÁT TRÀNG và bát tràng. | Hai truy vấn trả về kết quả tương đương. | Hai từ khóa BÁT TRÀNG và bát tràng trả về kết quả tương đương theo xác nhận của người kiểm thử. | Pass |
| TC-EXPLORE-09 | Khoảng trắng thừa | Nhập Bát Tràng có khoảng trắng đầu/cuối. | Loại bỏ khoảng trắng thừa. | Từ khóa có khoảng trắng thừa trả về kết quả tương đương từ khóa bình thường. | Pass |
| TC-EXPLORE-10 | Từ khóa không tồn tại | Nhập abcxyz123. | Trả về 0 kết quả, có thông báo số lượng. | Hiển thị Tìm thấy 0 trải nghiệm; không có hướng dẫn tiếp theo (Hình 6). | Pass |
| TC-EXPLORE-11 | Lọc theo địa điểm | Thử từng miền khi không nhập từ khóa. | Chỉ có kết quả thuộc miền được chọn. | Bộ lọc hiển thị đúng trải nghiệm theo từng miền được chọn. | Pass |
| TC-EXPLORE-12 | Lọc loại hình tại khung tìm kiếm | Chọn lần lượt bốn loại hình, nhấn Tìm kiếm. | Kết quả đúng loại hình. | Bốn loại hình tại khung tìm kiếm trả về kết quả đúng loại hình. | Pass |
| TC-EXPLORE-13 | Kết hợp ba điều kiện | Bát Tràng + Miền Bắc + Làng nghề. | Kết quả đáp ứng cả ba điều kiện. | Hiển thị hai thẻ làm gốm tại Hà Nội, thuộc Làng nghề (Hình 7). | Pass |
| TC-EXPLORE-14 | Điều kiện không phù hợp | Bát Tràng + Miền Nam + Làng nghề. | Không trả về kết quả sai điều kiện. | Hiển thị 0 trải nghiệm (Hình 8). | Pass |
| TC-EXPLORE-15 | Khôi phục toàn bộ điều kiện | Xóa từ khóa, chọn tất cả địa điểm và loại hình. | Trở về danh sách ban đầu. | Khôi phục danh sách ban đầu khi xóa từ khóa và đặt lại hai bộ lọc. | Pass |
| TC-EXPLORE-16 | Tìm kiếm bằng Enter | Nhập từ khóa rồi nhấn Enter. | Thực hiện tìm kiếm bằng bàn phím. | Nhấn Enter thực hiện tìm kiếm đúng. | Pass |
| TC-EXPLORE-17 | Bộ lọc danh mục | Nhấn từng nút danh mục phía dưới tiêu đề. | Chỉ hiện trải nghiệm thuộc danh mục chọn. | Người kiểm thử xác nhận hoạt động đúng; ví dụ Hình 9. | Pass |
| TC-EXPLORE-18 | Bộ lọc Tất cả | Chọn một danh mục rồi nhấn Tất cả. | Khôi phục danh sách theo điều kiện còn hiệu lực. | Người kiểm thử xác nhận hoạt động đúng. | Pass |
| TC-EXPLORE-19 | Đồng bộ hai bộ lọc | Thay đổi loại hình ở khung tìm kiếm và nút danh mục. | Trạng thái và dữ liệu nhất quán. | Không có mâu thuẫn theo kết quả kiểm thử; Hình 9–10. | Pass |
| TC-EXPLORE-20 | Kết hợp danh mục và địa điểm | Chọn Miền Bắc rồi lọc Ẩm thực. | Chỉ hiện trải nghiệm ẩm thực tại Miền Bắc. | Hiển thị 3 trải nghiệm tại Hà Nội và Sa Pa (Hình 10). | Pass |
| TC-EXPLORE-21 | Điều hướng Xem chi tiết | Nhấn lần lượt nút Xem chi tiết trên 8 thẻ đầu. | Mở đúng chi tiết từng trải nghiệm. | Cả 8 nút Xem chi tiết điều hướng đúng trải nghiệm theo xác nhận của người kiểm thử; tính nhất quán dữ liệu được đánh giá riêng tại TC-EXPLORE-22. | Pass |
| TC-EXPLORE-22 | Nhất quán dữ liệu chi tiết | Đối chiếu tên, danh mục, địa điểm, thời lượng và giá. | Mỗi trang chi tiết chỉ hiện dữ liệu đúng trải nghiệm. | Trang chi tiết lẫn dữ liệu Bát Tràng và Hang E, hai giá và hai thời lượng (Hình 14). | Fail |
| TC-EXPLORE-23 | Điều hướng phân trang | Nhấn Xem thêm từ danh sách ban đầu; kiểm tra điều hướng giữa các trang. | Mỗi trang tối đa 8 thẻ; có số trang hiện tại, tổng số trang và điều hướng trang trước/sau. | Danh sách chuyển sang 8 thẻ tiếp theo nhưng không có thanh phân trang, số trang hay nút quay lại trang trước (Hình 2, 11, 19). | Fail |
| TC-EXPLORE-24 | Dữ liệu không trùng lặp | Kiểm tra toàn bộ lượt tải. | Không lặp bản ghi do tải thêm. | Không ghi nhận trải nghiệm trùng lặp giữa các lượt hiển thị. | Pass |
| TC-EXPLORE-25 | Đối chiếu tổng số thẻ | Tải đến cuối và đối chiếu số lượng với bộ đếm. | Có thể tiếp cận đủ 40 trải nghiệm. | Người kiểm thử xác nhận tiếp cận đủ 40 trải nghiệm qua 5 lượt, mỗi lượt 8 thẻ. | Pass |
| TC-EXPLORE-26 | Trạng thái nút ở lượt cuối | Quan sát cuối danh sách sau các lượt tải. | Không còn nút tải thêm nếu đã hết dữ liệu. | Nút Xem thêm không còn ở lượt cuối; đã xác nhận đủ 40 trải nghiệm qua 5 lượt. | Pass |
| TC-EXPLORE-27 | Xem thêm theo danh mục | Chọn Thiên nhiên rồi nhấn Xem thêm. | Dữ liệu tải thêm đúng danh mục. | Lượt tiếp theo hiện 2 thẻ Thiên nhiên; bộ đếm 10 (Hình 12). | Pass |
| TC-EXPLORE-28 | Đổi lọc sau khi tải thêm | Tải thêm, sau đó đổi danh mục. | Không giữ dữ liệu sai danh mục. | Danh sách cập nhật đúng danh mục mới sau khi chuyển bộ lọc. | Pass |
| TC-EXPLORE-29 | Quay lại danh sách | Chọn Thiên nhiên, nhấn Xem thêm để chuyển nhóm kết quả, sau đó nhấn Back của trình duyệt. | Khôi phục nhóm kết quả trước, điều kiện lọc và vị trí cuộn tương ứng. | Nhấn Back của trình duyệt không khôi phục nhóm kết quả trước; chỉ thay đổi vị trí cuộn trong cùng trang (Hình 19). | Fail |
| TC-EXPLORE-30 | Tìm hiểu trải nghiệm gợi ý | Nhấn liên kết tại Những hành trình đáng thử. | Đến đúng trải nghiệm tương ứng. | Chuyển về danh sách Theo dấu những di sản; không mở đúng chi tiết (Hình 15). | Fail |
| TC-EXPLORE-31 | Tìm hành trình của bạn | Nhấn liên kết trên khu vực gợi ý. | Cuộn về danh sách lựa chọn trải nghiệm. | Cuộn đến Theo dấu những di sản trên cùng trang. | Pass |
| TC-EXPLORE-32 | CTA cuối trang | Nhấn Tìm trải nghiệm của bạn. | Cuộn hoặc mở khu vực tìm kiếm phù hợp. | Cuộn đến khu vực Theo dấu những di sản trên cùng trang. | Pass |
| TC-EXPLORE-33 | Responsive Tablet | Quan sát banner, tìm kiếm và danh sách trên tablet. | Không tràn ngang hoặc mất nội dung. | Ảnh tablet bị cắt phía phải tại khung tìm kiếm và thẻ trải nghiệm (Hình 17). | Fail |
| TC-EXPLORE-34 | Responsive Mobile | Kiểm tra phần đầu, danh sách và cuối trang. | Nội dung nằm trong khung nhìn; thẻ cân đối. | Chữ, bộ lọc và thẻ bị cắt bên phải; giá/nút lệch hàng trên 440 × 956 px (Hình 16, 18). | Fail |
| TC-EXPLORE-35 | Lỗi Console | Mở F12, thực hiện các chức năng. | Không có lỗi ảnh hưởng chức năng. | Người kiểm thử xác nhận không có lỗi Console ảnh hưởng đến chức năng trong các thao tác kiểm thử. | Pass |
| TC-EXPLORE-36 | Đối chiếu Figma | So sánh với thiết kế đã phê duyệt. | Giao diện phù hợp thiết kế. | Người kiểm thử xác nhận giao diện phù hợp với thiết kế Figma đã phê duyệt; không có ảnh Figma đối chứng kèm theo. | Pass |
| TC-EXPLORE-37 | Hiển thị banner chính | Quan sát desktop. | Hình ảnh, tiêu đề, mô tả và hai CTA hiện rõ. | Các thành phần hiện đầy đủ (Hình 1). | Pass |
| TC-EXPLORE-38 | Bố cục khung tìm kiếm desktop | Quan sát các trường và nút Tìm kiếm. | Các trường cân đối, phân biệt rõ. | Ba trường và nút được bố trí ngang, không có khoảng trống bất hợp lý (Hình 1). | Pass |
| TC-EXPLORE-39 | Hiển thị thẻ trải nghiệm | Quan sát danh sách ban đầu. | Có ảnh, loại hình, địa điểm, thời lượng, tên, mô tả, giá và CTA. | 8 thẻ ban đầu có đủ thành phần cơ bản (Hình 2). | Pass |
| TC-EXPLORE-40 | Căn chỉnh thẻ | So sánh vị trí giá và CTA trên các thẻ cùng hàng. | Giá và CTA được căn đồng đều. | Giá và CTA ở độ cao khác nhau trên desktop và mobile (Hình 2, 18). | Fail |
| TC-EXPLORE-41 | Hiển thị thời lượng | Quan sát thẻ Hạ Long. | Số và đơn vị thời lượng không bị tách rời. | 4 và giờ bị ngắt dòng ở thẻ Ngắm bình minh trên vịnh Hạ Long (Hình 2). | Fail |
| TC-EXPLORE-42 | Hiển thị giá và CTA | Lọc Miền Bắc + Ẩm thực, quan sát giá dài. | Giá và đơn vị tiền tệ liền nhau; CTA không ngắt bất hợp lý. | 1.150.000 đ, 1.200.000 đ và mũi tên CTA bị xuống dòng (Hình 10, 13). | Fail |
| TC-EXPLORE-43 | Hiển thị khu vực gợi ý và CTA cuối | Quan sát bốn thẻ gợi ý và banner cuối. | Có tên, mô tả, hình ảnh và liên kết. | Đủ bốn thẻ và CTA cuối trang; lỗi hình ảnh đã ghi ở BUG-HOME-003, không lập lại (Hình 15, 18). | Pass |

## 5. Hình ảnh minh chứng

### 5.1. Minh chứng kiểm thử chức năng

#### Hình 1. Giao diện tổng thể và banner chính

![Giao diện tổng thể trang Khám phá tại một lượt hiển thị](../images/test-evidence/explore/t%E1%BA%A3i%20th%C3%AAm_kh%C3%A1m%20ph%C3%A1.jpeg)

Ảnh tổng thể tại một lượt hiển thị sau khi nhấn Xem thêm; banner, khung tìm kiếm theo chiều ngang, danh sách, khu vực gợi ý và CTA cuối trang được thể hiện trên cùng trang.

Test Case liên quan: TC-EXPLORE-37, 38.

#### Hình 2. Danh sách trải nghiệm và bố cục thẻ

![Hàng đầu danh sách trải nghiệm](../images/test-evidence/explore/sau%20khi%20nh%E1%BA%A5n%20t%C3%ACm%20hi%E1%BB%83u%20tr%E1%BA%A3i%20nghi%E1%BB%87m.png)

![Bố cục thẻ và thời lượng tại danh mục Thiên nhiên](../images/test-evidence/explore/thi%C3%AAn%20nhi%C3%AAn_1.png)

Ảnh thứ nhất thể hiện hàng đầu của danh sách khi quay về khu vực Theo dấu những di sản; ảnh thứ hai cho thấy giá/nút CTA lệch hàng và thời lượng 4 giờ bị tách dòng tại thẻ Hạ Long. Số lượng 8 thẻ ban đầu và tổng 40 trải nghiệm được ghi theo kết quả kiểm thử đã xác nhận; ảnh tổng thể ban đầu không có trong thư mục hiện tại.

Test Case liên quan: TC-EXPLORE-39, 40, 41, 23.

#### Hình 3. Tìm kiếm theo từ khóa có dấu

![Tìm kiếm Bát Tràng](../images/test-evidence/explore/Search%20B%C3%A1t%20Tr%C3%A0ng.png)

Từ khóa Bát Tràng trả về hai thẻ làm gốm.

Test Case liên quan: TC-EXPLORE-05, 07.

#### Hình 4. Tìm kiếm theo từ khóa không dấu

![Tìm kiếm Bat Trang](../images/test-evidence/explore/Bat%20Trang%20khong%20dau.png)

Bat Trang chỉ hiện một thẻ làm gốm truyền thống; kết quả không tương đương Hình 3.

Test Case liên quan: TC-EXPLORE-07.

#### Hình 5. Kiểm thử lại tìm kiếm theo tên danh mục

![Tìm kiếm theo từ khóa Làng Nghề](../images/test-evidence/explore/L%C3%A0ng%20Ngh%E1%BB%81.png)

Làng Nghề + Miền Bắc + Tất cả loại hình: 0 trải nghiệm. Lỗi BUG-EXPLORE-001 đã được ghi tại báo cáo trang chủ vẫn tái hiện. Ảnh đối chứng của đợt trước đã được ghi trong TEST-HOME-001, không chèn lại.

Test Case liên quan: TC-EXPLORE-06.

#### Hình 6. Từ khóa không tồn tại

![Tìm kiếm abcxyz123](../images/test-evidence/explore/abcxyz123.png)

abcxyz123 trả về 0; chưa có hướng dẫn thay đổi từ khóa hoặc xóa bộ lọc.

Test Case liên quan: TC-EXPLORE-10.

#### Hình 7. Kết hợp ba điều kiện tìm kiếm

![Kết hợp từ khóa, địa điểm và loại hình](../images/test-evidence/explore/k%E1%BA%BFt%20h%E1%BB%A3p%203%20%C4%91k.png)

Bát Tràng + Miền Bắc + Làng nghề: hai trải nghiệm phù hợp.

Test Case liên quan: TC-EXPLORE-13.

#### Hình 8. Kết hợp điều kiện không phù hợp

![Kết hợp ba điều kiện không phù hợp](../images/test-evidence/explore/3%20%C4%91i%E1%BB%81u%20ki%E1%BB%87n%20%282%29.png)

Bát Tràng + Miền Nam + Làng nghề: 0 trải nghiệm.

Test Case liên quan: TC-EXPLORE-14.

#### Hình 9. Bộ lọc danh mục Làng nghề

Tham chiếu Hình 7: kết quả thuộc Làng nghề khi kết hợp các điều kiện. Người kiểm thử xác nhận bộ lọc danh mục hoạt động đúng và hai khu vực bộ lọc không mâu thuẫn. Ảnh riêng của thao tác đồng bộ không có trong thư mục hiện tại.

Test Case liên quan: TC-EXPLORE-17, 19.

#### Hình 10. Kết hợp Miền Bắc và Ẩm thực; lỗi hiển thị giá

Theo kết quả kiểm thử đã cung cấp, hệ thống hiển thị ba trải nghiệm ẩm thực tại Miền Bắc. Hai giá 1.150.000 đ và 1.200.000 đ bị ngắt dòng cùng đơn vị tiền tệ và mũi tên CTA. Ảnh riêng Miền Bắc – Ẩm thực không có trong thư mục hiện tại; lỗi hiển thị giá tương tự được minh chứng tại Hình 13.

Test Case liên quan: TC-EXPLORE-20, 42.

#### Hình 11. Danh sách sau khi nhấn Xem thêm

Tham chiếu ảnh toàn trang tại Hình 1. Sau thao tác, 8 thẻ khác thay thế các thẻ ban đầu, bộ đếm vẫn là 40.

Test Case liên quan: TC-EXPLORE-23.

#### Hình 12. Xem thêm theo danh mục Thiên nhiên

![Danh mục Thiên nhiên trước khi nhấn Xem thêm](../images/test-evidence/explore/danh%20m%E1%BB%A5c%20thi%C3%AAn%20nhi%C3%AAn.png)

![Danh mục Thiên nhiên sau khi nhấn Xem thêm](../images/test-evidence/explore/danh%20m%E1%BB%A5c%20thi%C3%AAn%20nhi%C3%AAn%20xem%20th%C3%AAm.png)

Trước thao tác có 8 thẻ Thiên nhiên; lượt tiếp theo hiển thị 2 thẻ Thiên nhiên và bộ đếm 10.

Test Case liên quan: TC-EXPLORE-27, 23.

#### Hình 13. Danh sách tại lượt cuối

![Danh sách tại lượt cuối](../images/test-evidence/explore/full%20tr%E1%BA%A3i%20nghi%E1%BB%87m.jpeg)

Ảnh lượt cuối hiển thị 8 thẻ, bộ đếm 40 và không còn nút Xem thêm. Người kiểm thử xác nhận tổng cộng 40 trải nghiệm qua 5 lượt, không trùng lặp. Chưa có thanh điều hướng giữa các trang; các giá dài và mũi tên CTA bị ngắt dòng.

Test Case liên quan: TC-EXPLORE-23, 24, 25, 26, 42.

#### Hình 14. Dữ liệu trang chi tiết không nhất quán

![Dữ liệu trang chi tiết trải nghiệm](../images/test-evidence/explore/chi%20ti%E1%BA%BFt%20tr%E1%BA%A3i%20nghi%E1%BB%87m.jpeg)

Tên Làm gốm Bát Tràng xuất hiện cùng tên Trekking thung lũng Sinh Tồn & Hang E; địa điểm, thời lượng và giá của hai trải nghiệm bị lẫn.

Test Case liên quan: TC-EXPLORE-22.

#### Hình 15. Điều hướng tại khu vực Những hành trình đáng thử

Tham chiếu khu vực bốn thẻ gợi ý trong Hình 1 và ảnh kết quả sau khi nhấn Tìm hiểu trải nghiệm tại Hình 2 (ảnh thứ nhất). Hệ thống chuyển về danh sách Theo dấu những di sản thay vì trang chi tiết tương ứng.

Test Case liên quan: TC-EXPLORE-30, 43.

#### Hình 16. Responsive trên thiết bị di động

![Giao diện Mobile – đầu trang](../images/test-evidence/explore/phone-1.png)

![Giao diện Mobile – danh sách](../images/test-evidence/explore/phone-2.png)

![Giao diện Mobile – cuối trang](../images/test-evidence/explore/phone-3.png)

Nội dung phía phải của banner, khung tìm kiếm, bộ lọc, thẻ và banner cuối bị cắt tại khung nhìn mobile.

Test Case liên quan: TC-EXPLORE-34.

#### Hình 17. Responsive trên máy tính bảng

![Giao diện Tablet – đầu trang](../images/test-evidence/explore/tablet-1.png)

![Giao diện Tablet – danh sách](../images/test-evidence/explore/tablet-2.png)

Khung tìm kiếm và danh sách có nội dung bị cắt phía phải. Ảnh không thể hiện thông số viewport chính xác.

Test Case liên quan: TC-EXPLORE-33.

#### Hình 18. Banner CTA cuối trang và căn chỉnh thẻ mobile

![Banner CTA cuối trang](../images/test-evidence/explore/explore-footer.png)

Ảnh minh chứng hiển thị CTA cuối trang (đã sử dụng trong đợt kiểm thử trước; không ghi lại lỗi Footer). Tham chiếu Hình 16 cho bố cục mobile. Kết quả kiểm thử trước đó tại 440 × 956 px ghi nhận giá và CTA chưa đồng đều; ảnh DevTools riêng không có trong thư mục hiện tại. TC-EXPLORE-35 Pass theo xác nhận của người kiểm thử, chưa có ảnh Console riêng kèm theo.

Test Case liên quan: TC-EXPLORE-34, 35, 40, 43.

#### Hình 19. Minh chứng lỗi khôi phục trạng thái phân trang khi nhấn Back

![Nhóm kết quả Thiên nhiên trước khi chuyển trang](../images/test-evidence/explore/thi%C3%AAn%20nhi%C3%AAn_1.png)

![Nhóm kết quả Thiên nhiên sau khi nhấn Xem thêm](../images/test-evidence/explore/thi%C3%AAn%20nhi%C3%AAn_2.png)

![Kết quả sau khi nhấn Back của trình duyệt](../images/test-evidence/explore/thi%C3%AAn%20nhi%C3%AAn_back3.png)

Sau khi chuyển sang nhóm kết quả tiếp theo, thao tác Back của trình duyệt chỉ làm thay đổi vị trí cuộn, không khôi phục nhóm kết quả ban đầu. Mã lỗi: BUG-EXPLORE-008, BUG-EXPLORE-010.

Test Case liên quan: TC-EXPLORE-23, 29.

Thiết kế Figma tham chiếu: [Nét Việt – Khám phá trải nghiệm](https://www.figma.com/design/neHuyEKmTsssN5zQGqSp70/N%C3%A9t-Vi%E1%BB%87t?node-id=102-72&m=dev). Người kiểm thử xác nhận TC-EXPLORE-36 đạt yêu cầu; chưa có ảnh Figma đối chứng đính kèm.

### 5.2. Minh chứng kết quả đã cải thiện

| **Mã lỗi liên quan trong BUG_REPORT.md** | **Nội dung lỗi** | **Minh chứng trước khắc phục** | **Minh chứng sau khắc phục** |
| --- | --- | --- | --- |
| BUG-EXPLORE-002 | Giá và nút Xem chi tiết lệch hàng | Hình 2, 18 | Chưa cập nhật |
| BUG-EXPLORE-003 | Số và đơn vị thời lượng bị ngắt dòng | Hình 2 | Chưa cập nhật |
| BUG-EXPLORE-005 | Tràn/cắt nội dung trên Mobile và Tablet | Hình 16, 17 | Chưa cập nhật |
| BUG-EXPLORE-006 | Giá và mũi tên CTA bị ngắt dòng | Hình 10, 13 | Chưa cập nhật |
| BUG-EXPLORE-007 | Dữ liệu hai trải nghiệm bị lẫn trên trang chi tiết | Hình 14 | Chưa cập nhật |
| BUG-EXPLORE-008 | Cơ chế phân trang chưa hoàn thiện | Hình 2, 11–13, 19 | Chưa cập nhật |
| BUG-EXPLORE-010 | Không khôi phục nhóm kết quả khi nhấn Back | Hình 19 | Chưa cập nhật |
| BUG-EXPLORE-009 | Tìm kiếm không dấu trả về thiếu kết quả | Hình 3, 4 | Chưa cập nhật |
| BUG-EXPLORE-001 | Tìm kiếm theo tên danh mục | Hình 5; đối chiếu TEST-HOME-001 | Chưa khắc phục theo ảnh kiểm thử lại |
| BUG-HOME-004 | Điều hướng sai tại thẻ gợi ý (mở rộng phạm vi) | Hình 15 | Chưa cập nhật |

Chưa có ảnh sau khắc phục cho các lỗi mới. Các mã lỗi và mức ưu tiên cần được đồng bộ với BUG_REPORT.md; không tạo thêm mã cho các lỗi dùng chung đã ghi nhận.

## 6. Tổng hợp kết quả

| **Chỉ tiêu** | **Số lượng** |
| --- | --- |
| Tổng số trường hợp kiểm thử | 43 |
| Pass | 32 |
| Fail | 11 |
| Blocked | 0 |
| Not Tested | 0 |
| Tổng số trường hợp đã kiểm thử | 43 |
| Tỷ lệ thực hiện kiểm thử | 100% |
| Tỷ lệ Pass trên tổng số trường hợp | 74,42% |
| Tỷ lệ Pass trên số trường hợp đã kiểm thử | 74,42% |
| Tỷ lệ Fail trên số trường hợp đã kiểm thử | 25,58% |

Toàn bộ 43 trường hợp đã có kết quả kiểm thử, gồm 32 Pass và 11 Fail. Số Test Case Fail không đồng nhất với số mã lỗi do một lỗi có thể ảnh hưởng nhiều trường hợp.

## 8. Kết luận kiểm thử

### 8.1. Kết quả kiểm thử tổng thể

Trang Khám phá trải nghiệm đã có các thành phần chính cần thiết cho quá trình tìm kiếm và lựa chọn trải nghiệm. Các bộ lọc danh mục, kết hợp điều kiện và điều hướng nội trang đã cho kết quả phù hợp trong các trường hợp có minh chứng. Tuy nhiên, khả năng tìm kiếm theo danh mục và từ khóa không dấu, cơ chế phân trang và khôi phục trạng thái khi nhấn Back, tính nhất quán dữ liệu trang chi tiết và khả năng hiển thị trên màn hình nhỏ còn hạn chế.

### 8.2. Các chức năng đã hoạt động tốt

| **STT** | **Chức năng** | **Kết quả kiểm thử** |
| --- | --- | --- |
| 1 | Xem hành trình gợi ý | Cuộn đến Những hành trình đáng thử. |
| 2 | Tìm theo từ khóa có dấu | Trả về trải nghiệm Bát Tràng phù hợp. |
| 3 | Kết hợp ba điều kiện | Hiển thị đúng trải nghiệm hoặc 0 kết quả khi không phù hợp. |
| 4 | Bộ lọc danh mục và Tất cả | Người kiểm thử xác nhận hoạt động đúng. |
| 5 | Đồng bộ loại hình | Khung tìm kiếm và bộ lọc danh mục không mâu thuẫn. |
| 6 | Tải theo danh mục Thiên nhiên | Lượt tiếp theo vẫn đúng danh mục. |
| 7 | Tìm hành trình của bạn | Cuộn về danh sách Theo dấu những di sản theo tiêu chí điều hướng nội trang. |
| 8 | Các CTA đầu và cuối trang | Điều hướng đúng khu vực danh sách hoặc hành trình gợi ý. |
| 9 | Tìm kiếm và bộ lọc | Xử lý chữ hoa/thường, khoảng trắng, Enter, lọc từng miền và loại hình, khôi phục điều kiện. |
| 10 | Số lượng và tính duy nhất của dữ liệu | Đủ 40 trải nghiệm qua 5 lượt, không trùng lặp; đổi bộ lọc hoạt động đúng. |
| 11 | Điều hướng Xem chi tiết | 8 nút điều hướng đúng; lỗi dữ liệu chi tiết được quản lý riêng. |
| 12 | Console và Figma | Người kiểm thử xác nhận không có lỗi Console ảnh hưởng chức năng và giao diện phù hợp thiết kế. |

### 8.3. Các lỗi cần khắc phục

#### 8.3.1. BUG-EXPLORE-002 – Giá và nút Xem chi tiết lệch hàng

- **Loại lỗi:** UI/Layout

- **Mức độ nghiêm trọng:** Low

- **Mức ưu tiên:** P3

- **Test Case liên quan:** TC-EXPLORE-40, 34

- **Vị trí:** Danh sách trải nghiệm trên desktop và mobile

- **Hiện trạng:** Các nhóm giá và CTA trên thẻ cùng hàng ở vị trí khác nhau; độ dài nội dung làm thay đổi vị trí hiển thị.

- **Kết quả mong đợi:** Căn nhóm giá và CTA về cuối thẻ; các thẻ cùng hàng có bố cục tương ứng.

- **Ảnh hưởng:** Khó so sánh giá, giao diện thiếu đồng nhất.

- **Hướng khắc phục:** Chuẩn hóa chiều cao vùng nội dung; dùng flex theo cột và margin-top: auto cho nhóm giá/CTA.

- **Minh chứng:** Hình 2, 18

#### 8.3.2. BUG-EXPLORE-003 – Số và đơn vị thời lượng bị ngắt dòng

- **Loại lỗi:** UI/Typography

- **Mức độ nghiêm trọng:** Low

- **Mức ưu tiên:** P3

- **Test Case liên quan:** TC-EXPLORE-41

- **Vị trí:** Thẻ Ngắm bình minh trên vịnh Hạ Long

- **Hiện trạng:** Chữ giờ nằm riêng ở dòng sau số 4.

- **Kết quả mong đợi:** Giá trị 4 giờ hiển thị như một cụm, có thể xuống dòng cả cụm.

- **Ảnh hưởng:** Giảm khả năng đọc nhanh thông tin.

- **Hướng khắc phục:** Tách cụm thời lượng khỏi địa điểm; dùng white-space: nowrap cho số và đơn vị.

- **Minh chứng:** Hình 2

#### 8.3.3. BUG-EXPLORE-005 – Tràn/cắt nội dung trên Mobile và Tablet

- **Loại lỗi:** UI/Responsive

- **Mức độ nghiêm trọng:** High

- **Mức ưu tiên:** P1

- **Test Case liên quan:** TC-EXPLORE-33, 34

- **Vị trí:** Banner, khung tìm kiếm, bộ lọc, danh sách, banner cuối

- **Hiện trạng:** Nhiều thành phần bị cắt phía phải khung nhìn; ảnh mobile/tablet không hiển thị đầy đủ trường tìm kiếm và thẻ.

- **Kết quả mong đợi:** Nội dung chính nằm trong viewport, điều khiển tìm kiếm và CTA có thể tiếp cận đầy đủ.

- **Ảnh hưởng:** Có thể cản trở tìm kiếm, đọc dữ liệu và thao tác trên thiết bị nhỏ.

- **Hướng khắc phục:** Rà soát breakpoint, min-width, grid, flex-wrap, max-width và overflow; kiểm thử lại ở 390px, 440px, 768px.

- **Minh chứng:** Hình 16, 17

#### 8.3.4. BUG-EXPLORE-006 – Giá và mũi tên CTA bị ngắt dòng

- **Loại lỗi:** UI/Layout

- **Mức độ nghiêm trọng:** Low

- **Mức ưu tiên:** P3

- **Test Case liên quan:** TC-EXPLORE-42

- **Vị trí:** Thẻ có giá từ một triệu đồng

- **Hiện trạng:** Giá 1.150.000 đ, 1.200.000 đ, 1.886.000 đ, 1.750.000 đ bị tách ký hiệu đ; mũi tên CTA xuống dòng.

- **Kết quả mong đợi:** Giá và đơn vị tiền tệ liền nhau; CTA rõ ràng.

- **Ảnh hưởng:** Giảm tính nhất quán và khả năng đọc giá.

- **Hướng khắc phục:** Cho phép nhóm giá/CTA chuyển sang hai hàng khi thiếu chiều rộng; tránh ngắt trong cụm giá và nút.

- **Minh chứng:** Hình 10, 13

#### 8.3.5. BUG-EXPLORE-007 – Dữ liệu hai trải nghiệm bị lẫn trên trang chi tiết

- **Loại lỗi:** Functional/Data

- **Mức độ nghiêm trọng:** High

- **Mức ưu tiên:** P1

- **Test Case liên quan:** TC-EXPLORE-22

- **Vị trí:** Trang chi tiết trải nghiệm

- **Hiện trạng:** Ảnh cho thấy hai tên, hai danh mục, hai địa điểm, thời lượng khoảng 9,5 giờ và 2–3 tiếng, hai giá 1.750.000 đ và 250.000 đ/người; ảnh chính là hang động.

- **Kết quả mong đợi:** Chỉ hiển thị dữ liệu của trải nghiệm đã chọn, thống nhất với danh sách.

- **Ảnh hưởng:** Người dùng có thể hiểu sai giá, địa điểm, thời lượng và lựa chọn sai dịch vụ.

- **Hướng khắc phục:** Rà soát dữ liệu theo ID/slug, trạng thái dữ liệu cũ, template tĩnh và dữ liệu API; chưa xác định nguyên nhân kỹ thuật.

- **Minh chứng:** Hình 14

#### 8.3.6. BUG-EXPLORE-008 – Cơ chế phân trang chưa hoàn thiện

- **Loại lỗi:** UI/UX – Pagination/Navigation
- **Mức độ nghiêm trọng:** Medium
- **Mức ưu tiên:** P2
- **Test Case liên quan:** TC-EXPLORE-23, TC-EXPLORE-29
- **Vị trí:** Danh sách Theo dấu những di sản
- **Hiện trạng:** Hệ thống chia 40 trải nghiệm thành 5 lượt, mỗi lượt 8 thẻ. Khi nhấn Xem thêm, các thẻ đang hiển thị được thay thế bởi nhóm tiếp theo; không có số trang, thanh phân trang hoặc nút chuyển về nhóm trước. Với danh mục Thiên nhiên có 10 trải nghiệm, lượt thứ hai chỉ còn 2 thẻ.
- **Kết quả mong đợi:** Áp dụng Pagination, mỗi trang tối đa 8 trải nghiệm; hiển thị số trang hiện tại, tổng số trang và điều hướng Trang trước/Trang sau hoặc các nút số trang. Người dùng có thể truy cập lại các nhóm kết quả mà không cần thực hiện lại tìm kiếm.
- **Ảnh hưởng:** Khó xác định vị trí trong danh sách, xem lại và so sánh trải nghiệm giữa các trang.
- **Hướng khắc phục:** Thay nút Xem thêm bằng thanh Pagination; tính số trang theo tổng kết quả và kích thước trang (8); đánh dấu trang hiện tại, vô hiệu hóa nút trước/sau tại biên, đặt lại trang 1 khi đổi điều kiện lọc và giữ các bộ lọc đang áp dụng khi chuyển trang. Hiển thị chỉ báo như “Trang 2/5” hoặc “9–16/40 trải nghiệm”.
- **Minh chứng:** Hình 2, 11–13, 19.

#### 8.3.7. BUG-EXPLORE-009 – Tìm kiếm không dấu trả về thiếu kết quả

- **Loại lỗi:** Functional/Search

- **Mức độ nghiêm trọng:** Medium

- **Mức ưu tiên:** P2

- **Test Case liên quan:** TC-EXPLORE-07

- **Vị trí:** Khung tìm kiếm

- **Hiện trạng:** Bát Tràng hiện hai thẻ; Bat Trang hiện một thẻ với cùng bộ lọc.

- **Kết quả mong đợi:** Tìm kiếm có dấu và không dấu trả về kết quả tương đương theo tiêu chí hỗ trợ tiếng Việt.

- **Ảnh hưởng:** Bỏ sót trải nghiệm phù hợp khi người dùng nhập không dấu.

- **Hướng khắc phục:** Chuẩn hóa Unicode và dấu tiếng Việt ở từ khóa lẫn dữ liệu tìm kiếm; xác nhận yêu cầu hỗ trợ không dấu và kiểm thử hồi quy.

- **Minh chứng:** Hình 3, 4

#### 8.3.8. BUG-EXPLORE-010 – Không khôi phục trạng thái phân trang khi nhấn Back của trình duyệt

- **Loại lỗi:** Functional/Navigation – State Management
- **Mức độ nghiêm trọng:** Medium
- **Mức ưu tiên:** P2
- **Test Case liên quan:** TC-EXPLORE-29
- **Vị trí:** Danh sách trải nghiệm, lịch sử điều hướng trình duyệt.
- **Các bước tái hiện:** (1) Truy cập trang Khám phá trải nghiệm; (2) chọn danh mục Thiên nhiên; (3) nhấn Xem thêm để chuyển sang nhóm tiếp theo; (4) nhấn nút Back của trình duyệt và quan sát danh sách.
- **Hiện trạng:** Trình duyệt chỉ thay đổi vị trí cuộn trong cùng trang; nhóm trải nghiệm trước đó không được khôi phục.
- **Kết quả mong đợi:** Back khôi phục đúng nhóm kết quả trước, số trang, từ khóa, địa điểm, loại hình và vị trí cuộn tương ứng.
- **Ảnh hưởng:** Người dùng không thể quay lại thuận tiện để xem hoặc so sánh trải nghiệm đã xem.
- **Hướng khắc phục:** Đồng bộ số trang và điều kiện lọc với URL query parameters; cập nhật lịch sử điều hướng khi chuyển trang và xử lý khôi phục trạng thái khi nhấn Back/Forward. Kiểm thử cả luồng chuyển trang và luồng quay lại từ trang chi tiết.
- **Minh chứng:** Hình 19.

#### 8.3.9. Các lỗi đã ghi nhận tại trang chủ (tham chiếu)

BUG-EXPLORE-001: vẫn tái hiện khi nhập tên danh mục Làng Nghề và chọn Miền Bắc (TC-EXPLORE-06, Hình 5). Sử dụng mã hiện có, không lập lại hồ sơ lỗi.

BUG-HOME-004: mở rộng phạm vi điều hướng sai sang liên kết Tìm hiểu trải nghiệm tại khu vực gợi ý (TC-EXPLORE-30, Hình 15); cần kiểm tra nguyên nhân kỹ thuật trước khi quyết định tách lỗi. BUG-EXPLORE-004 đã được đề xuất trước đó nhưng không sử dụng để tránh trùng mã.

BUG-HOME-003: ảnh biểu diễn nghệ thuật cung đình tại thẻ Khám phá căn bếp xứ Huế là biểu hiện tương tự lỗi hình ảnh không phù hợp. Không tạo mã mới. Header, Footer và tài khoản tiếp tục được quản lý trong TEST-HOME-001, không đánh giá lại trong báo cáo này.

### 8.4. Tổng hợp lỗi và mức độ ưu tiên khắc phục

| **Mã lỗi** | **Nội dung lỗi** | **Loại lỗi** | **Mức độ** | **Ưu tiên** |
| --- | --- | --- | --- | --- |
| BUG-EXPLORE-005 | Tràn/cắt nội dung trên Mobile và Tablet | UI/Responsive | High | P1 |
| BUG-EXPLORE-007 | Dữ liệu hai trải nghiệm bị lẫn trên trang chi tiết | Functional/Data | High | P1 |
| BUG-EXPLORE-008 | Cơ chế phân trang chưa hoàn thiện | UI/UX – Pagination/Navigation | Medium | P2 |
| BUG-EXPLORE-010 | Không khôi phục trạng thái phân trang khi nhấn Back | Functional/Navigation | Medium | P2 |
| BUG-EXPLORE-009 | Tìm kiếm không dấu trả về thiếu kết quả | Functional/Search | Medium | P2 |
| BUG-EXPLORE-002 | Giá và nút Xem chi tiết lệch hàng | UI/Layout | Low | P3 |
| BUG-EXPLORE-003 | Số và đơn vị thời lượng bị ngắt dòng | UI/Typography | Low | P3 |
| BUG-EXPLORE-006 | Giá và mũi tên CTA bị ngắt dòng | UI/Layout | Low | P3 |

| **Mức độ nghiêm trọng** | **Số lỗi mới** |
| --- | --- |
| Critical | 0 |
| High | 2 |
| Medium | 3 |
| Low | 3 |
| Tổng cộng | 8 |

Ghi nhận 8 mã lỗi mới, trong đó 2 High, 3 Medium và 3 Low. Hai mã đã tồn tại BUG-EXPLORE-001 và BUG-HOME-004 có kết quả Fail trong phạm vi kiểm thử này nhưng không tính vào số lỗi mới. BUG-HOME-003 chỉ được tham chiếu để tránh trùng lặp.

### 8.5. Các nội dung còn thiếu và đề xuất cải thiện

| **STT** | **Nội dung còn thiếu hoặc hạn chế** | **Đề xuất cải thiện** | **Mức ưu tiên** |
| --- | --- | --- | --- |
| 1 | Khi không có kết quả chỉ hiện số lượng 0. | Thêm thông báo không có kết quả, nút xóa bộ lọc và hướng dẫn đổi từ khóa. | Trung bình |
| 2 | Chưa thấy tùy chọn sắp xếp. | Cân nhắc sắp xếp theo giá, độ phổ biến hoặc thời lượng theo yêu cầu nghiệp vụ. | Trung bình |
| 3 | Chưa có chỉ báo phạm vi kết quả đang hiển thị. | Bổ sung trong thanh Pagination theo BUG-EXPLORE-008, ví dụ “9–16/40 trải nghiệm”; không tính thêm lỗi. | Trung bình |
| 4 | Mô tả bị rút gọn trên thẻ. | Giữ bản tóm tắt ngắn, đảm bảo trang chi tiết có nội dung đầy đủ. | Thấp |

Các nội dung này là đề xuất cải tiến (Enhancement), không tính vào số lỗi mới khi chưa có yêu cầu bắt buộc.

### 8.6. Các nội dung cần kiểm thử lại

- Kiểm thử hồi quy tìm kiếm theo tên danh mục, có dấu/không dấu và các tổ hợp bộ lọc sau khắc phục.

- Kiểm tra đủ tám nút Xem chi tiết ban đầu; đối chiếu dữ liệu theo từng trải nghiệm, không lẫn tên, giá hoặc địa điểm.

- Kiểm thử Pagination sau khi khắc phục: đủ 5 trang với 40 trải nghiệm, không trùng lặp, điều hướng trước/sau và chọn số trang đúng; kiểm tra trường hợp danh mục có ít hơn hoặc nhiều hơn 8 kết quả.

- Kiểm thử lại Back/Forward của trình duyệt khi chuyển trang và khi quay lại từ trang chi tiết; xác nhận khôi phục bộ lọc, số trang và vị trí cuộn. Kiểm thử hồi quy các CTA, Enter, chữ hoa/thường và khoảng trắng thừa.

- Kiểm thử lại responsive ở kích thước xác định, kiểm tra tràn ngang và căn chỉnh thẻ; theo dõi Console trong suốt các thao tác.

- Bổ sung ảnh Figma đối chứng nếu cần; đối chiếu lại thiết kế sau chỉnh sửa và bổ sung hình ảnh sau khắc phục.

### 8.7. Đánh giá nghiệm thu

Kết quả nghiệm thu: Chưa đạt điều kiện nghiệm thu toàn bộ chức năng Frontend.

Cần ưu tiên xử lý dữ liệu chi tiết không nhất quán, lỗi tìm kiếm và lỗi responsive ảnh hưởng đến thao tác; đồng thời hoàn thiện Pagination và khôi phục trạng thái điều hướng; kiểm thử lại các trường hợp Fail và kiểm thử hồi quy trước khi nghiệm thu.

Người kiểm thử: Ngân

Ngày lập báo cáo: 08/12/2026


---

# BÁO CÁO KIỂM THỬ TRANG TÀI KHOẢN (ACCOUNT PAGE) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
|---|---|
| Mã báo cáo | TEST-ACCOUNT-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Account – Đăng nhập, Tạo tài khoản, Quản trị |
| Người kiểm thử | Ngân |
| Người phụ trách Frontend | |
| Người phụ trách thiết kế Figma | |
| Ngày kiểm thử | 10/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu kiểm thử

- Kiểm tra bố cục, biểu mẫu và trạng thái hiển thị của ba giao diện tài khoản.
- Kiểm tra khả năng tương tác của các nút bấm, tab, checkbox, biểu tượng hiện/ẩn mật khẩu và liên kết điều hướng.
- Kiểm tra cơ chế kiểm tra dữ liệu đầu vào và thông báo lỗi trên Frontend.
- Kiểm tra khả năng hiển thị trên Desktop, Mobile và Tablet, đối chiếu với thiết kế Figma.
- Ghi nhận các hạn chế về trải nghiệm người dùng và đề xuất hướng cải thiện.

## 3. Phạm vi kiểm thử

| **STT** | **Thành phần** | **Nội dung kiểm tra** |
|---:|---|---|
| 1 | Giao diện tổng thể và thanh chuyển đổi | Hiển thị ba biểu mẫu, biểu tượng tài khoản, trạng thái tab. |
| 2 | Đăng nhập khách hàng | Trường nhập liệu, nút Đăng nhập, checkbox, hiện/ẩn mật khẩu, kiểm tra dữ liệu. |
| 3 | Tạo tài khoản | Trường bắt buộc, định dạng email và số điện thoại, mật khẩu, xác nhận thông tin, nút gửi. |
| 4 | Đăng nhập quản trị | Nhập liệu, nút bấm, checkbox, liên kết hỗ trợ và phản hồi 2FA. |
| 5 | Khôi phục mật khẩu và liên kết hỗ trợ | Hộp thoại, phản hồi giao diện, Google, Facebook, liên hệ quản trị. |
| 6 | Điều hướng và thao tác bàn phím | Chuyển đổi biểu mẫu, Tab, Enter và CTA cuối trang. |
| 7 | Responsive và Figma | Bố cục trên các thiết bị và mức độ phù hợp thiết kế. |

**Giới hạn phạm vi:** Không kiểm thử API, cơ sở dữ liệu, xác thực tài khoản, gửi email khôi phục thực tế, OAuth, xác thực 2FA thực tế, phiên đăng nhập hoặc phân quyền Backend. Các nút Google, Facebook và 2FA chỉ được đánh giá về phản hồi giao diện. Không ghi nhận lại các lỗi dùng chung của Header/Footer đã có trong các báo cáo trước.

## 4. Các trường hợp kiểm thử

### 4.1. Giao diện và điều hướng chung

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** | **Trạng thái** |
|---|---|---|---|---|---|
| TC-ACCOUNT-01 | Hiển thị các giao diện Account | Mở ba giao diện Đăng nhập, Tạo tài khoản, Quản trị. | Hiển thị đầy đủ tiêu đề, banner, biểu mẫu và nút chức năng. | Ba biểu mẫu hiển thị đầy đủ các thành phần chính. | Pass |
| TC-ACCOUNT-02 | Biểu tượng tài khoản | Nhấn biểu tượng tài khoản trên Header. | Mở giao diện Account. | Điều hướng đúng theo xác nhận kiểm thử. | Pass |
| TC-ACCOUNT-03 | Tab Đăng nhập | Nhấn tab Đăng nhập. | Hiển thị biểu mẫu đăng nhập và trạng thái tab tương ứng. | Hiển thị đúng biểu mẫu. | Pass |
| TC-ACCOUNT-04 | Tab Tạo tài khoản | Nhấn tab Tạo tài khoản. | Hiển thị biểu mẫu đăng ký và trạng thái tab tương ứng. | Hiển thị đúng biểu mẫu. | Pass |
| TC-ACCOUNT-05 | Tab Quản trị | Nhấn tab Quản trị. | Hiển thị biểu mẫu đăng nhập quản trị. | Hiển thị đúng biểu mẫu. | Pass |
| TC-ACCOUNT-06 | Nội dung giới thiệu | Quan sát banner và tiêu đề ở từng tab. | Nội dung phù hợp với từng chức năng. | Banner khách hàng và quản trị có nội dung tương ứng. | Pass |

### 4.2. Đăng nhập khách hàng

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** | **Trạng thái** |
|---|---|---|---|---|---|
| TC-ACCOUNT-07 | Nhập liệu | Nhập email và mật khẩu thử nghiệm. | Các trường cho phép nhập và chỉnh sửa dữ liệu. | Hoạt động bình thường theo xác nhận kiểm thử. | Pass |
| TC-ACCOUNT-08 | Hiện/ẩn mật khẩu | Nhấn biểu tượng con mắt hai lần. | Chuyển đổi giữa trạng thái hiển thị và che mật khẩu. | Biểu tượng hoạt động tốt. | Pass |
| TC-ACCOUNT-09 | Checkbox Ghi nhớ email | Tích và bỏ tích checkbox. | Trạng thái checkbox thay đổi đúng thao tác. | Hoạt động bình thường. | Pass |
| TC-ACCOUNT-10 | Bỏ trống thông tin | Để trống email, mật khẩu và nhấn Đăng nhập. | Hiển thị cảnh báo trường bắt buộc. | Trình duyệt hiển thị “Please fill out this field”. | Pass |
| TC-ACCOUNT-11 | Email sai định dạng | Nhập email thiếu ký tự @ và gửi biểu mẫu. | Hiển thị cảnh báo định dạng email không hợp lệ. | Trình duyệt hiển thị cảnh báo thiếu ký tự @. | Pass |
| TC-ACCOUNT-12 | Nút Đăng nhập | Nhập dữ liệu thử nghiệm và nhấn nút. | Nút tiếp nhận thao tác và giao diện có phản hồi. | Tester xác nhận nút hoạt động; không đánh giá kết quả xác thực. | Pass |
| TC-ACCOUNT-13 | Liên kết Quên mật khẩu | Nhấn Quên mật khẩu. | Mở hộp thoại khôi phục mật khẩu. | Hộp thoại hiển thị trường email và hai nút Đóng, Gửi yêu cầu. | Pass |
| TC-ACCOUNT-14 | Hộp thoại khôi phục | Thử nút Đóng và Gửi yêu cầu với dữ liệu thử nghiệm. | Nút Đóng đóng hộp thoại; nút gửi có phản hồi trên giao diện. | Tester xác nhận có phản hồi thông báo và các nút hoạt động; không xác minh email thực tế. | Pass |
| TC-ACCOUNT-15 | Nút Google | Nhấn nút Google. | Giao diện phản hồi khi người dùng thao tác. | Hiển thị “Cổng đăng nhập Google chưa được kích hoạt trong bản xem trước.” | Pass |
| TC-ACCOUNT-16 | Nút Facebook | Nhấn nút Facebook. | Giao diện phản hồi khi người dùng thao tác. | Hiển thị thông báo tương tự Google về việc chưa kích hoạt. | Pass |
| TC-ACCOUNT-17 | Liên kết Tạo tài khoản mới | Nhấn liên kết cuối biểu mẫu đăng nhập. | Chuyển sang biểu mẫu đăng ký. | Điều hướng đúng theo xác nhận kiểm thử. | Pass |

### 4.3. Tạo tài khoản

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** | **Trạng thái** |
|---|---|---|---|---|---|
| TC-ACCOUNT-18 | Nhập liệu đăng ký | Nhập họ tên, email, số điện thoại và mật khẩu. | Các trường cho phép nhập, sửa dữ liệu. | Các trường nhận dữ liệu. | Pass |
| TC-ACCOUNT-19 | Bỏ trống trường bắt buộc | Để trống các trường có dấu * và gửi biểu mẫu. | Hiển thị cảnh báo phù hợp. | Tester xác nhận có cảnh báo trường bắt buộc. | Pass |
| TC-ACCOUNT-20 | Email sai định dạng | Nhập email không có định dạng hợp lệ. | Hiển thị cảnh báo tại trường email. | Viền trường chuyển đỏ, xuất hiện “Vui lòng nhập địa chỉ email hợp lệ.” | Pass |
| TC-ACCOUNT-21 | Cảnh báo số điện thoại sai định dạng | Nhập số điện thoại chứa chữ cái và thực hiện kiểm tra biểu mẫu. | Trường không hợp lệ được đánh dấu hoặc có hướng dẫn sửa. | Trường nhận chữ cái và không hiển thị cảnh báo số điện thoại trong ảnh, trong khi email và mật khẩu có cảnh báo. Chưa xác minh trường hợp chỉ sai số điện thoại. | Fail |
| TC-ACCOUNT-22 | Mật khẩu dưới 8 ký tự | Nhập mật khẩu ngắn hơn 8 ký tự. | Hiển thị cảnh báo về độ dài tối thiểu. | Có cảnh báo “Mật khẩu cần có ít nhất 8 ký tự”; trường hợp mật khẩu ngắn được tester xác nhận. | Pass |
| TC-ACCOUNT-23 | Xác nhận mật khẩu | Thử bỏ trống và nhập mật khẩu xác nhận khác mật khẩu chính. | Hiển thị cảnh báo tương ứng. | Hiển thị “Vui lòng nhập lại mật khẩu” hoặc “Mật khẩu nhập lại chưa khớp.” | Pass |
| TC-ACCOUNT-24 | Hiện/ẩn hai trường mật khẩu | Nhấn biểu tượng con mắt ở từng trường. | Mỗi trường có thể chuyển đổi trạng thái độc lập. | Ảnh thể hiện trạng thái che và hiện mật khẩu; tester xác nhận thao tác hoạt động. | Pass |
| TC-ACCOUNT-25 | Checkbox xác nhận | Tích và bỏ tích checkbox xác nhận thông tin. | Checkbox thay đổi trạng thái. | Hiển thị đúng trạng thái đã tích và chưa tích. | Pass |
| TC-ACCOUNT-26 | Không xác nhận thông tin | Điền dữ liệu phù hợp nhưng không tích checkbox; nhấn Tạo tài khoản. | Hiển thị cảnh báo yêu cầu xác nhận. | Hiển thị “Vui lòng xác nhận thông tin đăng ký trước khi tiếp tục.” | Pass |
| TC-ACCOUNT-27 | Nút Tạo tài khoản | Nhập thông tin thử nghiệm, tích xác nhận và nhấn nút. | Nút tiếp nhận thao tác và hiển thị phản hồi. | Giao diện phản hồi “Failed to fetch”; không đánh giá việc tạo tài khoản trong Backend. | Pass |
| TC-ACCOUNT-28 | Trình bày thông báo lỗi khi gửi form | Quan sát thông báo sau thao tác tạo tài khoản gặp lỗi. | Thông báo tiếng Việt dễ hiểu, nhận diện rõ trạng thái lỗi và hướng dẫn xử lý. | Hiển thị “Failed to fetch” bằng tiếng Anh trên nền xanh nhạt, không có hướng dẫn xử lý. | Fail |
| TC-ACCOUNT-29 | Liên kết Đăng nhập | Nhấn Đăng nhập ở cuối biểu mẫu đăng ký. | Chuyển sang biểu mẫu đăng nhập. | Điều hướng đúng theo xác nhận kiểm thử. | Pass |

### 4.4. Đăng nhập quản trị

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** | **Trạng thái** |
|---|---|---|---|---|---|
| TC-ACCOUNT-30 | Nhập liệu và hiện/ẩn mật khẩu | Nhập tên người dùng, mật khẩu; nhấn biểu tượng con mắt. | Nhập liệu và chuyển đổi trạng thái mật khẩu bình thường. | Tester xác nhận hoạt động đúng. | Pass |
| TC-ACCOUNT-31 | Checkbox Ghi nhớ đăng nhập | Tích và bỏ tích checkbox. | Trạng thái thay đổi đúng. | Hoạt động bình thường theo xác nhận kiểm thử. | Pass |
| TC-ACCOUNT-32 | Bỏ trống thông tin | Để trống tên người dùng và mật khẩu; nhấn Đăng nhập. | Hiển thị cảnh báo trường bắt buộc. | Hiển thị cảnh báo tương tự biểu mẫu đăng nhập khách hàng. | Pass |
| TC-ACCOUNT-33 | Nút Đăng nhập quản trị | Nhập dữ liệu thử nghiệm và nhấn nút. | Nút tiếp nhận thao tác và có phản hồi giao diện. | Tester xác nhận nút hoạt động; không kiểm tra xác thực hay phân quyền. | Pass |
| TC-ACCOUNT-34 | Quên mật khẩu quản trị | Nhấn Quên mật khẩu. | Hiển thị hộp thoại hoặc giao diện khôi phục. | Hiển thị tương tự chức năng khôi phục mật khẩu của khách hàng. | Pass |
| TC-ACCOUNT-35 | Nút xác thực hai bước (2FA) | Nhấn nút 2FA. | Có phản hồi giao diện. | Hiển thị “Tính năng xác thực hai bước (2FA) đang ở chế độ mô phỏng bảo mật.” | Pass |
| TC-ACCOUNT-36 | Liên hệ quản trị hệ thống | Nhấn liên kết hỗ trợ cuối biểu mẫu. | Điều hướng đến khu vực có thông tin và biểu mẫu liên hệ. | Chuyển đến khu vực liên hệ trên trang Về chúng tôi. | Pass |

### 4.5. Tương tác, responsive và thiết kế

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** | **Trạng thái** |
|---|---|---|---|---|---|
| TC-ACCOUNT-37 | Điều hướng bằng phím Tab | Nhấn Tab qua các thành phần tương tác. | Có thể di chuyển giữa các trường và nút. | Tester xác nhận hoạt động bình thường. | Pass |
| TC-ACCOUNT-38 | Gửi biểu mẫu bằng Enter | Nhấn Enter khi nhập liệu. | Biểu mẫu phản hồi thao tác theo quy tắc kiểm tra dữ liệu. | Tester xác nhận hoạt động bình thường. | Pass |
| TC-ACCOUNT-39 | CTA cuối trang | Nhấn Tìm trải nghiệm của bạn. | Điều hướng đến chức năng khám phá trải nghiệm. | Tester xác nhận điều hướng đúng. | Pass |
| TC-ACCOUNT-40 | Responsive Mobile | Kiểm tra các biểu mẫu trên điện thoại, cuộn để xem toàn bộ. | Biểu mẫu điều chỉnh theo chiều rộng, các trường và nút có thể tiếp cận. | Ảnh đăng ký thể hiện bố cục một cột; tester xác nhận các trường hợp Mobile còn lại hoạt động đúng. | Pass |
| TC-ACCOUNT-41 | Responsive Tablet | Kiểm tra các biểu mẫu ở kích thước Tablet. | Bố cục phù hợp, không tràn hoặc chồng lấn. | Tester xác nhận Pass; chưa có ảnh Tablet riêng. | Pass |
| TC-ACCOUNT-42 | Đối chiếu thiết kế Figma | So sánh ba biểu mẫu với thiết kế được phê duyệt. | Bố cục và thành phần phù hợp thiết kế. | Tester xác nhận Pass; chưa có ảnh Figma đối chứng. | Pass |
| TC-ACCOUNT-43 | Căn chỉnh trường Email và Số điện thoại | Quan sát hai trường trên Desktop ở trạng thái thường và khi email báo lỗi. | Hai trường cùng hàng được căn chỉnh nhất quán, thông báo lỗi không làm lệch trường bên cạnh. | Hai ô nhập có vị trí dọc và chiều cao chưa đồng đều, rõ hơn khi email xuất hiện cảnh báo. | Fail |

**Quy ước:** Pass tại các nút Google, Facebook, 2FA và các nút gửi biểu mẫu chỉ xác nhận khả năng tương tác, không đồng nghĩa chức năng xác thực hoàn chỉnh. Những trường hợp không có ảnh riêng được ghi nhận theo xác nhận của người kiểm thử.

## 5. Hình ảnh minh chứng

### 5.1. Minh chứng kiểm thử giao diện và chức năng

**Hình 1. Giao diện đăng nhập khách hàng (TC-ACCOUNT-01, 03)**

![Giao diện đăng nhập](../images/test-evidence/account/%C4%91%C4%83ng%20nh%E1%BA%ADp.jpeg)

**Hình 2. Giao diện tạo tài khoản (TC-ACCOUNT-01, 04)**

![Giao diện tạo tài khoản](../images/test-evidence/account/t%E1%BA%A1o%20t%C3%A0i%20kho%E1%BA%A3n.jpeg)

**Hình 3. Giao diện đăng nhập quản trị (TC-ACCOUNT-01, 05)**

![Giao diện quản trị](../images/test-evidence/account/qu%E1%BA%A3n%20tr%E1%BB%8B_admin.jpeg)

**Hình 4. Cảnh báo email sai định dạng tại biểu mẫu đăng nhập (TC-ACCOUNT-11)**

![Cảnh báo email](../images/test-evidence/account/%C4%91i%E1%BB%81n%20mail%20sai.png)

**Hình 5. Hộp thoại khôi phục mật khẩu (TC-ACCOUNT-13, 14, 34)**

![Khôi phục mật khẩu](../images/test-evidence/account/kh%C3%B4i%20ph%E1%BB%A5c.png)

Hình minh họa hộp thoại chung; phản hồi khi gửi yêu cầu được ghi nhận theo xác nhận của tester.

**Hình 6. Kiểm tra dữ liệu không hợp lệ tại biểu mẫu đăng ký (TC-ACCOUNT-20, 22, 23)**

![Cảnh báo dữ liệu đăng ký](../images/test-evidence/account/%C4%91i%E1%BB%81n%20sai%20th%C3%B4ng%20tin.png)

**Hình 7. Cảnh báo mật khẩu xác nhận không khớp (TC-ACCOUNT-23, 24)**

![Kiểm tra mật khẩu](../images/test-evidence/account/ki%E1%BB%83m%20tra%20m%E1%BA%ADt%20kh%E1%BA%A9u.png)

**Hình 8. Cảnh báo khi chưa xác nhận thông tin đăng ký (TC-ACCOUNT-25, 26)**

![Cảnh báo checkbox](../images/test-evidence/account/checkbox.png)

**Hình 9. Trang đích của liên kết Liên hệ quản trị hệ thống (TC-ACCOUNT-36)**

![Liên hệ quản trị](../images/test-evidence/account/after%20lien%20h%E1%BB%87%20qu%E1%BA%A3n%20tr%E1%BB%8B.png)

**Hình 10. Giao diện đăng ký trên Mobile (TC-ACCOUNT-40)**

![Responsive Mobile](../images/test-evidence/account/mobile_responsive.png)

### 5.2. Minh chứng lỗi cần khắc phục

**Hình 11. Trường số điện thoại chứa chữ cái nhưng chưa hiển thị cảnh báo (TC-ACCOUNT-21, BUG-ACCOUNT-001)**

![Số điện thoại sai định dạng](../images/test-evidence/account/sdt%20sai.png)

**Hình 12. Thông báo Failed to fetch sau khi gửi biểu mẫu (TC-ACCOUNT-28, BUG-ACCOUNT-002)**

![Thông báo lỗi khi tạo tài khoản](../images/test-evidence/account/t%E1%BA%A1o%20t%C3%A0i%20kho%E1%BA%A3n_test.png)

**Hình 13. Căn chỉnh trường Email và Số điện thoại chưa đồng nhất (TC-ACCOUNT-43, BUG-ACCOUNT-003)**

Sử dụng lại Hình 6, Hình 11 và Hình 12 để đối chiếu trạng thái có lỗi và trạng thái nhập liệu thông thường; không chèn lại ảnh trùng lặp.

### 5.3. Minh chứng kết quả đã cải thiện

Chưa có minh chứng sau khắc phục cho ba lỗi mới. Cập nhật ảnh và kết quả kiểm thử hồi quy sau khi Frontend hoàn thành chỉnh sửa. Các mã lỗi dưới đây có thể được bổ sung vào BUG_REPORT.md.

## 6. Tổng hợp kết quả

| **Chỉ tiêu** | **Số lượng** | **Tỷ lệ** |
|---|---:|---:|
| Tổng số trường hợp kiểm thử | 43 | 100% |
| Pass | 40 | 93,02% |
| Fail | 3 | 6,98% |
| Blocked | 0 | 0% |
| Not Tested | 0 | 0% |
| Tổng số trường hợp đã thực hiện | 43 | 100% |

Kết quả chỉ phản ánh phạm vi Frontend đã xác định; không đại diện cho kết quả kiểm thử Backend hay tích hợp hệ thống.

## 8. Kết luận kiểm thử

### 8.1. Tổng quan

Giao diện Account đã hiển thị đầy đủ ba biểu mẫu. Các thành phần tương tác chính, chuyển đổi tab, hiện/ẩn mật khẩu, checkbox, cảnh báo trường bắt buộc và các liên kết hỗ trợ cơ bản có phản hồi. Còn ba vấn đề cần cải thiện liên quan đến kiểm tra định dạng số điện thoại, cách hiển thị thông báo lỗi và căn chỉnh biểu mẫu.

### 8.2. Danh sách lỗi

| **Mã lỗi** | **Test Case** | **Nội dung lỗi** | **Loại lỗi** | **Severity** | **Priority** |
|---|---|---|---|---|---|
| BUG-ACCOUNT-001 | TC-ACCOUNT-21 | Chưa hiển thị cảnh báo số điện thoại sai định dạng | Frontend Validation | Medium | P2 |
| BUG-ACCOUNT-002 | TC-ACCOUNT-28 | Thông báo lỗi gửi biểu mẫu chưa thân thiện | UI/UX – Error Handling | Medium | P2 |
| BUG-ACCOUNT-003 | TC-ACCOUNT-43 | Căn chỉnh Email và Số điện thoại chưa đồng nhất | UI/Layout | Low | P3 |

### 8.3. Chi tiết lỗi và hướng khắc phục

#### BUG-ACCOUNT-001 – Chưa hiển thị cảnh báo số điện thoại sai định dạng

| **Nội dung** | **Chi tiết** |
|---|---|
| Vị trí | Biểu mẫu Tạo tài khoản – trường Số điện thoại. |
| Bước tái hiện | Nhập số điện thoại chứa chữ cái; thực hiện kiểm tra biểu mẫu. |
| Kết quả thực tế | Ảnh thể hiện trường chứa chữ cái nhưng không có viền đỏ hoặc thông báo riêng, trong khi các trường không hợp lệ khác có cảnh báo. |
| Kết quả mong đợi | Số điện thoại là trường tùy chọn; nếu được nhập thì cần có cảnh báo phù hợp khi sai định dạng theo quy tắc nghiệp vụ. |
| Ảnh hưởng | Người dùng có thể không nhận biết dữ liệu số điện thoại cần chỉnh sửa. |
| Hướng khắc phục | Bổ sung kiểm tra định dạng phía Frontend, hiển thị thông báo ngay tại trường nhập. Sử dụng kiểu nhập phù hợp với số điện thoại; giữ khả năng nhập dấu + hoặc định dạng quốc tế nếu được hỗ trợ. |
| Kiểm thử lại | Nhập dữ liệu hợp lệ ở tất cả trường khác, chỉ để sai số điện thoại; kiểm tra phản hồi. Thử thêm trường hợp bỏ trống số điện thoại. |
| Minh chứng | Hình 11. |

Không kết luận rằng Backend chấp nhận hoặc lưu số điện thoại không hợp lệ.

#### BUG-ACCOUNT-002 – Thông báo lỗi gửi biểu mẫu chưa thân thiện

| **Nội dung** | **Chi tiết** |
|---|---|
| Vị trí | Dưới nút Tạo tài khoản. |
| Bước tái hiện | Gửi biểu mẫu đăng ký với dữ liệu thử nghiệm và quan sát phản hồi khi xảy ra lỗi. |
| Kết quả thực tế | Hiển thị chuỗi kỹ thuật “Failed to fetch” bằng tiếng Anh trên nền xanh nhạt, không có hướng dẫn xử lý. |
| Kết quả mong đợi | Hiển thị thông báo tiếng Việt, trạng thái lỗi rõ ràng, có hướng dẫn thử lại hoặc liên hệ hỗ trợ. |
| Ảnh hưởng | Người dùng khó hiểu nguyên nhân và không biết nên thực hiện thao tác nào tiếp theo. |
| Hướng khắc phục | Chuẩn hóa thông báo lỗi Frontend, sử dụng màu cảnh báo nhất quán và nội dung phù hợp, ví dụ: “Không thể gửi yêu cầu. Vui lòng thử lại sau.” |
| Minh chứng | Hình 12. |

Không xác định nguyên nhân kỹ thuật của Failed to fetch trong phạm vi báo cáo này.

#### BUG-ACCOUNT-003 – Căn chỉnh Email và Số điện thoại chưa đồng nhất

| **Nội dung** | **Chi tiết** |
|---|---|
| Vị trí | Biểu mẫu Tạo tài khoản trên Desktop. |
| Bước tái hiện | Quan sát hai trường Email và Số điện thoại trước và sau khi email xuất hiện thông báo lỗi. |
| Kết quả thực tế | Hai trường có vị trí dọc và chiều cao chưa đồng đều; khi email có thông báo lỗi, độ lệch rõ hơn. |
| Kết quả mong đợi | Hai ô nhập cùng hàng được căn chỉnh theo cùng vị trí và chiều cao; vùng thông báo lỗi không làm dịch chuyển ô nhập bên cạnh. |
| Ảnh hưởng | Làm giảm tính nhất quán và thẩm mỹ của biểu mẫu. |
| Hướng khắc phục | Chuẩn hóa chiều cao input, căn các nhóm trường theo đầu hàng và bố trí vùng thông báo lỗi độc lập phía dưới. |
| Minh chứng | Hình 6, Hình 11, Hình 12. |

### 8.4. Các chức năng chưa tích hợp hoàn chỉnh và đề xuất cải tiến

| **Nội dung** | **Hiện trạng** | **Đề xuất** |
|---|---|---|
| Google và Facebook | Nút có phản hồi nhưng thông báo chưa kích hoạt trong bản xem trước. | Khi chưa tích hợp, ghi rõ trạng thái chưa khả dụng; kiểm thử luồng OAuth trong đợt tích hợp riêng nếu thuộc yêu cầu. |
| Xác thực hai bước (2FA) | Nút hiển thị thông báo mô phỏng. | Không mô tả là xác thực bảo mật đã hoàn thiện; kiểm thử luồng 2FA riêng khi được triển khai. |
| Ngôn ngữ cảnh báo biểu mẫu | Một số cảnh báo mặc định của trình duyệt hiển thị tiếng Anh, trong khi form đăng ký sử dụng tiếng Việt. | Thống nhất thông báo tiếng Việt nếu yêu cầu UX quy định; lưu ý cảnh báo mặc định có thể phụ thuộc ngôn ngữ trình duyệt. |
| Liên hệ quản trị | Điều hướng đến khu vực liên hệ chung. | Có thể bổ sung hướng dẫn dành riêng cho nhân sự quản trị nếu nghiệp vụ yêu cầu. |

Các mục trên không được tính thành lỗi Backend hoặc lỗi mới trong thống kê Frontend.

### 8.5. Kiểm thử hồi quy và đánh giá nghiệm thu

- Kiểm thử lại TC-ACCOUNT-21, TC-ACCOUNT-28 và TC-ACCOUNT-43 sau khi khắc phục.
- Kiểm tra các cảnh báo email, mật khẩu và checkbox để bảo đảm các thay đổi không làm ảnh hưởng chức năng đang hoạt động tốt.
- Kiểm tra lại bố cục biểu mẫu sau khi bổ sung thông báo lỗi trên Desktop, Mobile và Tablet.
- Kiểm tra các nút và liên kết hỗ trợ sau khi có thay đổi về giao diện.

**Kết luận:** Frontend trang Account đáp ứng phần lớn các yêu cầu giao diện và tương tác trong phạm vi kiểm thử, với tỷ lệ Pass 93,02%. Đề xuất nghiệm thu có điều kiện sau khi ba lỗi Frontend được xử lý và kiểm thử lại; không sử dụng kết quả này để xác nhận nghiệm thu Backend hoặc các luồng xác thực hoàn chỉnh.

**Người kiểm thử:** Ngân

**Ngày hoàn thành:** 10/12/2026

## 9. Kiểm thử trang Chi tiết trải nghiệm

### 9.1. Thông tin chung

| Hạng mục | Thông tin |
|----------|-----------|
| Trang được kiểm thử | Chi tiết trải nghiệm |
| Người kiểm thử | Ngân |
| Người phụ trách Frontend | An |
| Người phụ trách thiết kế Figma | Sương |
| Phạm vi kiểm thử | Kiểm thử frontend: điều hướng, tương tác nút bấm, hiển thị gallery ảnh, khu vực đặt trải nghiệm, khu vực trải nghiệm liên quan, CTA cuối trang và responsive |

---

### 9.2. Kết quả kiểm thử chức năng frontend

| Mã TC | Nội dung kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|------|--------------------|------------------|-----------------|------------|
| TC-DETAIL-01 | Mở trang Chi tiết trải nghiệm | Trang hiển thị đầy đủ thông tin trải nghiệm, hình ảnh, giá, khu vực đặt trải nghiệm và trải nghiệm liên quan | Trang hiển thị đúng bố cục tổng quan, có hình ảnh, thông tin trải nghiệm, giá, khu vực đặt trải nghiệm và trải nghiệm liên quan | PASS |
| TC-DETAIL-02 | Nhấn nút **Xem tất cả** tại khu vực gallery ảnh | Mở popup/lightbox hiển thị ảnh trải nghiệm | Popup ảnh được mở thành công | PASS |
| TC-DETAIL-03 | Trong popup ảnh, thử chuyển sang ảnh tiếp theo | Có thể chuyển qua các ảnh khác trong gallery | Không xem/chuyển được ảnh tiếp theo sau khi mở popup | FAIL |
| TC-DETAIL-04 | Khu vực **Đặt trải nghiệm ngay** | Các thành phần như chọn ngày, số lượng, nút thao tác hiển thị và hoạt động bình thường | Khu vực đặt trải nghiệm hoạt động bình thường | PASS |
| TC-DETAIL-05 | Nhấn **Thêm vào giỏ** | Nút hoạt động, giao diện phản hồi bình thường | Sau khi nhấn, thao tác vẫn ổn định; người dùng vẫn có thể tiếp tục chọn ngày | PASS |
| TC-DETAIL-06 | Nhấn **Đặt trải nghiệm ngay** | Nút hoạt động, giao diện phản hồi bình thường | Sau khi nhấn, thao tác vẫn ổn định; người dùng vẫn có thể tiếp tục chọn ngày | PASS |
| TC-DETAIL-07 | Kiểm tra validation/thông báo giao diện sau thao tác đặt trải nghiệm | Giao diện phản hồi ổn định, không phát sinh lỗi hiển thị bất thường | Sau khi nhấn **Thêm vào giỏ/Đặt trải nghiệm ngay**, giao diện vẫn hoạt động ổn định | PASS |
| TC-DETAIL-08 | Nhấn vào một thẻ tại khu vực **Có thể bạn cũng sẽ thích** | Điều hướng sang trang chi tiết của trải nghiệm tương ứng | Điều hướng sang một thẻ/trang trải nghiệm khác, hoạt động bình thường | PASS |
| TC-DETAIL-09 | Kiểm tra khu vực **Có thể bạn cũng sẽ thích** | Danh sách hiển thị đúng, thao tác được | Khu vực hoạt động ổn định | PASS |
| TC-DETAIL-10 | Nhấn CTA ở footer **Tìm trải nghiệm của bạn** | Điều hướng tới trang khám phá trải nghiệm | Điều hướng tới trang **Khám phá trải nghiệm** | PASS |
| TC-DETAIL-11 | Kiểm tra responsive trên thiết bị Mobile | Bố cục hình ảnh và nội dung co giãn hợp lý, căn chỉnh đúng | Hình ảnh và nội dung chưa căn chỉnh đúng theo responsive | FAIL |
| TC-DETAIL-12 | Kiểm tra responsive tổng thể theo thiết kế Figma | Bố cục responsive bám sát thiết kế | Một số thành phần chưa căn chỉnh phù hợp với responsive/Figma | FAIL |

---

### 9.3. Hình ảnh minh chứng

**Hình 1. Giao diện tổng quan trang Chi tiết trải nghiệm**

![Giao diện tổng quan](../images/test-evidence/experience%20details/chi%20tiet_1.jpeg)

**Hình 2. Khu vực ảnh chính và ảnh thu nhỏ**

![Ảnh chính và ảnh thu nhỏ](../images/test-evidence/experience%20details/%E1%BA%A3nh%20mini.png)

**Hình 3. Popup gallery sau khi nhấn Xem tất cả**

![Popup gallery](../images/test-evidence/experience%20details/xem%20t%E1%BA%A5t%20c%E1%BA%A3_after.png)

Popup được mở nhưng không thể chuyển sang ảnh tiếp theo.

**Hình 4. Khu vực Có thể bạn cũng sẽ thích**

![Trải nghiệm liên quan](../images/test-evidence/experience%20details/if%20you%20like_1.png)

**Hình 5. Điều hướng sang trang chi tiết trải nghiệm liên quan**

![Điều hướng trải nghiệm liên quan](../images/test-evidence/experience%20details/if%20you%20like_2.png)

**Hình 6. Khu vực lựa chọn số lượng người tham gia và tạm tính**

![Số lượng tham gia](../images/test-evidence/experience%20details/s%E1%BB%91%20l%C6%B0%C6%A1ng%20tham%20gia.png)

**Hình 7. Lỗi Responsive trên Mobile**

![Responsive Mobile](../images/test-evidence/experience%20details/mobile.png)

Hình ảnh, tiêu đề và một số thành phần giao diện bị cắt do bố cục chưa phù hợp với chiều rộng màn hình.

**Hình 8. Lỗi Responsive trên Tablet**

![Responsive Tablet](../images/test-evidence/experience%20details/tablet.png)

Hình ảnh và nút Xem tất cả chưa được căn chỉnh phù hợp với kích thước màn hình.

### 9.4. Bug ghi nhận

#### BUG-DETAIL-001 – Không chuyển được ảnh tiếp theo trong popup gallery

- **Liên quan test case:** TC-DETAIL-03  
- **Mô tả lỗi:**  
  Khi người dùng nhấn **Xem tất cả**, popup gallery được mở nhưng không thể xem/chuyển sang ảnh tiếp theo trong bộ ảnh.
- **Kết quả mong đợi:**  
  Người dùng có thể duyệt toàn bộ ảnh trong gallery bằng nút điều hướng hoặc thao tác tương ứng.
- **Kết quả thực tế:**  
  Popup chỉ hiển thị ảnh hiện tại, không chuyển được sang ảnh tiếp theo.
- **Mức độ ưu tiên:** Trung bình  
- **Mức độ nghiêm trọng:** Trung bình

---

#### BUG-DETAIL-002 – Giao diện responsive chưa căn chỉnh đúng

- **Liên quan test case:** TC-DETAIL-11, TC-DETAIL-12  
- **Mô tả lỗi:**  
  Trên giao diện responsive, hình ảnh và nội dung chưa co giãn/căn chỉnh hợp lý, chưa bám sát thiết kế Figma.
- **Kết quả mong đợi:**  
  Bố cục mobile/tablet hiển thị cân đối, hình ảnh và nội dung không bị lệch hoặc vỡ bố cục.
- **Kết quả thực tế:**  
  Hình ảnh và nội dung hiển thị chưa đúng căn chỉnh responsive.
- **Mức độ ưu tiên:** Cao  
- **Mức độ nghiêm trọng:** Trung bình

---

### 9.5. Đánh giá nghiệm thu

Kết quả kiểm thử cho thấy trang **Chi tiết trải nghiệm** đã hoạt động tốt ở nhiều chức năng frontend cơ bản như:
- hiển thị thông tin trải nghiệm,
- thao tác tại khu vực đặt trải nghiệm,
- điều hướng tại phần trải nghiệm liên quan,
- CTA cuối trang.

Tuy nhiên, trang vẫn còn một số lỗi cần khắc phục trước khi nghiệm thu hoàn chỉnh:
- chức năng xem ảnh trong popup gallery chưa cho phép chuyển qua ảnh tiếp theo;
- giao diện responsive chưa căn chỉnh đúng theo thiết kế.

**Kết luận nghiệm thu:** Chưa đạt điều kiện nghiệm thu hoàn toàn cho frontend trang Chi tiết trải nghiệm.

**Khuyến nghị xử lý:**
- kiểm tra lại logic điều hướng ảnh trong popup gallery;
- rà soát CSS responsive trên mobile/tablet;
- đối chiếu lại bố cục với thiết kế Figma để điều chỉnh khoảng cách, kích thước ảnh và căn lề nội dung.


---

# BÁO CÁO KIỂM THỬ BỔ SUNG FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-SUP-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Người kiểm thử | Ngân |
| Ngày kiểm thử bổ sung | 11/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Testing) |

| **Trang** | **Frontend** | **Figma** |
| --- | --- | --- |
| Trang chủ | An | Châu |
| Khám phá trải nghiệm | Ngọc | Sương |
| Chi tiết trải nghiệm | An | Sương |
| Giỏ trải nghiệm | Trang | Sương |

## 2. Mục tiêu kiểm thử

- Kiểm tra khả năng hiển thị thông tin ưu đãi, các thuộc tính lọc và chức năng sắp xếp trải nghiệm.
- Kiểm tra khả năng tiếp cận thông tin đánh giá của khách hàng tại trang Chi tiết trải nghiệm.
- Kiểm tra các thao tác lựa chọn, thay đổi lịch tham gia, số lượng, xóa, chỉnh sửa trải nghiệm và tính nhất quán của số tiền hiển thị trong giỏ.
- Đề xuất hoàn thiện các thành phần còn thiếu nhằm hỗ trợ quá trình tìm kiếm, lựa chọn và quản lý trải nghiệm.

## 3. Phạm vi kiểm thử

| **STT** | **Thành phần** | **Nội dung kiểm tra** |
| --- | --- | --- |
| 1 | Trang chủ | Khu vực khuyến mãi, giá gốc, giá ưu đãi và tỷ lệ giảm giá. |
| 2 | Khám phá trải nghiệm | Các thuộc tính lọc độc lập, lọc giá và sắp xếp danh sách. |
| 3 | Chi tiết trải nghiệm | Điểm đánh giá, danh sách nhận xét và thành phần tương tác với đánh giá. |
| 4 | Giỏ trải nghiệm | Hiển thị thông tin, chọn/bỏ chọn, ngày tham gia, khung giờ, số lượng, thành tiền, xóa, chỉnh sửa, điều hướng và khu vực gợi ý. |

## 4. Các trường hợp kiểm thử bổ sung

### 4.1. Trang chủ

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-SUP-01 | Khu vực khuyến mãi | Quan sát banner và các khu vực nội dung trên trang chủ. | Có vị trí giới thiệu sự kiện hoặc chương trình ưu đãi khi được triển khai. | Giao diện không thay đổi ở khu vực này; chưa có banner hoặc khu vực khuyến mãi riêng. |
| TC-SUP-02 | Hiển thị giá ưu đãi | Quan sát thông tin giá trên các thẻ trải nghiệm nổi bật. | Khi có ưu đãi, hiển thị rõ giá gốc, giá sau giảm và tỷ lệ giảm tương ứng. | Các thẻ hiện hiển thị giá thông thường; chưa có giá khuyến mãi hoặc tỷ lệ giảm giá. |

### 4.2. Trang Khám phá trải nghiệm

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-SUP-03 | Các thuộc tính lọc độc lập | Mở danh sách lựa chọn Địa điểm, Loại trải nghiệm và quan sát các nút danh mục bên dưới. | Có ít nhất 5 thuộc tính lọc độc lập để thu hẹp phạm vi kết quả. | Có 2 thuộc tính lọc độc lập: địa điểm và loại trải nghiệm. Các nút danh mục bên dưới sử dụng cùng thuộc tính loại trải nghiệm; trường từ khóa là chức năng tìm kiếm. (Hình 1–3) |
| TC-SUP-04 | Lọc theo khoảng giá | Quan sát các thành phần lọc trong khu vực tìm kiếm và danh sách trải nghiệm. | Có tùy chọn thu hẹp kết quả theo khoảng giá phù hợp ngân sách. | Chưa có bộ lọc theo giá. (Hình 2–3) |
| TC-SUP-05 | Sắp xếp danh sách | Quan sát các điều khiển tại khu vực danh sách trải nghiệm. | Có tùy chọn sắp xếp kết quả, chẳng hạn giá tăng dần hoặc giảm dần. | Chưa có nút hoặc danh sách lựa chọn sắp xếp. |

### 4.3. Trang Chi tiết trải nghiệm

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-SUP-06 | Hiển thị danh sách đánh giá | Mở trang chi tiết và quan sát các khu vực thông tin từ đầu đến cuối trang. | Hiển thị điểm đánh giá tổng hợp và khu vực nhận xét của khách hàng, có thông báo phù hợp khi chưa có đánh giá. | Trang chi tiết có hiển thị điểm đánh giá (4.9 ở trải nghiệm Làm tranh dân gian Đông Hồ), nhưng chưa có danh sách nhận xét của khách hàng. |
| TC-SUP-07 | Thành phần tương tác với đánh giá | Quan sát khu vực thông tin đánh giá trên trang chi tiết. | Người dùng có thể tiếp cận nội dung đánh giá và các điều khiển phù hợp khi khu vực này được triển khai. | Chưa có khu vực danh sách đánh giá và các thành phần tương tác tương ứng. |

### 4.4. Trang Giỏ trải nghiệm

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-SUP-08 | Hiển thị thông tin giỏ trải nghiệm | Mở giỏ hàng có trải nghiệm. | Mỗi mục hiển thị ảnh, tên, danh mục, địa điểm, thời lượng, đơn giá, ngày, khung giờ, số lượng và thành tiền. | Ba trải nghiệm trong giỏ hiển thị đầy đủ các thông tin trên. (Hình 4) |
| TC-SUP-09 | Chọn và bỏ chọn trải nghiệm | Tích và bỏ tích checkbox của từng trải nghiệm. | Số trải nghiệm đã chọn và tổng tiền cập nhật theo các mục được chọn. | Số trải nghiệm đã chọn và tổng tiền thay đổi tương ứng. |
| TC-SUP-10 | Thay đổi ngày tham gia | Nhấn ô Ngày tham gia và chọn ngày khác. | Ô chọn ngày hoạt động và hiển thị ngày được chọn. | Có thể lựa chọn và thay đổi ngày tham gia. |
| TC-SUP-11 | Thay đổi khung giờ | Mở danh sách Khung giờ và chọn một khung giờ khác. | Hiển thị đúng lựa chọn vừa thực hiện. | Danh sách lựa chọn khung giờ hoạt động bình thường. |
| TC-SUP-12 | Thay đổi số lượng người tham gia | Mở danh sách Số lượng và thay đổi số người. | Thành tiền cập nhật tương ứng với số lượng và đơn giá. | Thành tiền thay đổi theo số lượng người tham gia. |
| TC-SUP-13 | Xóa trải nghiệm | Nhấn Xóa tại một mục trong giỏ. | Mục được chọn bị loại khỏi giỏ hàng. | Có thể xóa trải nghiệm khỏi giỏ hàng. |
| TC-SUP-14 | Chỉnh sửa trải nghiệm | Nhấn Chỉnh sửa tại một mục trong giỏ. | Điều hướng đến trang cho phép xem và chỉnh sửa trải nghiệm tương ứng. | Điều hướng đến trang Chi tiết trải nghiệm. |
| TC-SUP-15 | Tính nhất quán của tổng tiền hiển thị | Tính thành tiền từng mục và cộng các mục đang được chọn. | Thành tiền và tổng tạm tính khớp với đơn giá và số lượng; tổng lượt tham gia đúng. | Ba trải nghiệm với 7 lượt tham gia có tổng tạm tính 2.450.000đ, khớp với phép tính đối chiếu bên dưới. (Hình 4) |
| TC-SUP-16 | Tiếp tục khám phá | Nhấn nút Tiếp tục khám phá. | Điều hướng đến trang Khám phá trải nghiệm. | Điều hướng đúng trang Khám phá trải nghiệm. |
| TC-SUP-17 | Đưa vào hành trình của tôi | Nhấn khu vực Đưa vào hành trình của tôi. | Điều hướng đến chức năng hành trình phù hợp. | Điều hướng đến trang Hành trình. |
| TC-SUP-18 | Gợi ý trải nghiệm bổ sung | Quan sát các khu vực nội dung trong giỏ và cuối trang. | Có thể xem các trải nghiệm gợi ý phù hợp với những mục trong giỏ. | Chưa có khu vực gợi ý trải nghiệm bổ sung; khu vực Đưa vào hành trình của tôi là chức năng điều hướng hành trình, không phải danh sách gợi ý. (Hình 4) |

**Đối chiếu số tiền hiển thị trong giỏ trải nghiệm (TC-SUP-15)**

| **Trải nghiệm** | **Đơn giá/người** | **Số người** | **Thành tiền** |
| --- | ---: | ---: | ---: |
| Tự tay làm gốm ở Bát Tràng | 250.000đ | 3 | 750.000đ |
| Làm tranh dân gian Đông Hồ | 350.000đ | 3 | 1.050.000đ |
| Ngắm bình minh trên vịnh Hạ Long | 650.000đ | 1 | 650.000đ |
| **Tổng cộng** | | **7** | **2.450.000đ** |

Tổng số trải nghiệm được chọn là 3; tổng lượt tham gia là 7; tổng tạm tính là 2.450.000đ. Các số liệu khớp với thông tin hiển thị trong ảnh giỏ hàng.

## 5. Hình ảnh minh chứng

**Hình 1. Bộ lọc theo địa điểm**

![Bộ lọc địa điểm](../images/test-evidence/b%E1%BB%95%20sung/l%E1%BB%8Dc%20%C4%91%E1%BB%8Ba%20%C4%91i%E1%BB%83m.png)

Bộ lọc địa điểm có các lựa chọn Tất cả địa điểm, Miền Bắc, Miền Trung và Miền Nam.

Test Case liên quan: TC-SUP-03.

**Hình 2. Bộ lọc theo loại trải nghiệm**

![Bộ lọc loại trải nghiệm](../images/test-evidence/b%E1%BB%95%20sung/l%E1%BB%8Dc%20lo%E1%BA%A1i%20tr%E1%BA%A3i%20nghi%E1%BB%87m.png)

Bộ lọc loại trải nghiệm có các lựa chọn Tất cả loại hình, Làng nghề, Ẩm thực, Văn hóa và Thiên nhiên. Khung tìm kiếm gồm trường từ khóa và hai thuộc tính lọc.

Test Case liên quan: TC-SUP-03, TC-SUP-04.

**Hình 3. Bộ lọc danh mục tại khu vực Theo dấu những di sản**

![Bộ lọc danh mục](../images/test-evidence/b%E1%BB%95%20sung/l%E1%BB%8Dc%20di%20s%E1%BA%A3n.png)

Các nút danh mục sử dụng cùng nhóm thuộc tính loại trải nghiệm, không tạo thêm một thuộc tính lọc độc lập.

Test Case liên quan: TC-SUP-03, TC-SUP-04.

**Hình 4. Giao diện giỏ trải nghiệm và thông tin tạm tính**

![Giao diện giỏ trải nghiệm](../images/test-evidence/b%E1%BB%95%20sung/cart.jpeg)

Giao diện hiển thị ba trải nghiệm đang được chọn, thông tin ngày tham gia, khung giờ, số lượng, thành tiền, tổng tạm tính và các nút chức năng. Ảnh minh chứng thể hiện giá trị tại thời điểm chụp; kết quả các thao tác thay đổi được ghi nhận theo xác nhận của người kiểm thử.

Test Case liên quan: TC-SUP-08 đến TC-SUP-18.

Các nội dung về trang chủ và trang chi tiết được ghi nhận theo kết quả quan sát và xác nhận của người kiểm thử; ảnh tổng quan đã được trình bày tại các phần tương ứng trong báo cáo.

## 6. Các hạn chế và đề xuất cải thiện

| **STT** | **Vị trí** | **Nội dung cần cải thiện** | **Hướng khắc phục đề xuất** | **Ưu tiên đề xuất** |
| --- | --- | --- | --- | --- |
| 1 | Trang chủ | Chưa có khu vực quảng bá chương trình khuyến mãi. | Bổ sung banner hoặc khu vực giới thiệu ưu đãi, có liên kết đến trải nghiệm áp dụng. | P2 |
| 2 | Trang chủ | Chưa hiển thị thông tin giá ưu đãi. | Khi có chương trình ưu đãi, phân biệt giá gốc, giá sau giảm và phần trăm giảm giá; bảo đảm giá hiển thị nhất quán giữa các trang. | P2 |
| 3 | Khám phá trải nghiệm | Chỉ có hai thuộc tính lọc độc lập. | Bổ sung ít nhất ba thuộc tính lọc, ví dụ khoảng giá, thời lượng và đối tượng tham gia; cho phép kết hợp các điều kiện phù hợp. | P1 |
| 4 | Khám phá trải nghiệm | Chưa có tùy chọn sắp xếp. | Bổ sung lựa chọn giá tăng dần, giảm dần hoặc điểm đánh giá khi có dữ liệu phù hợp; giữ các điều kiện lọc đang áp dụng. | P2 |
| 5 | Chi tiết trải nghiệm | Có điểm đánh giá nhưng thiếu danh sách nhận xét và điều khiển tương tác. | Bổ sung khu vực đánh giá ngay trên trang chi tiết, gồm điểm trung bình, số lượt đánh giá, nội dung nhận xét và các điều khiển phù hợp; hiển thị thông báo khi chưa có nhận xét. | P1 |
| 6 | Giỏ trải nghiệm | Chưa có danh sách gợi ý trải nghiệm bổ sung. | Bổ sung các thẻ gợi ý có liên quan theo địa điểm hoặc loại hình, kèm giá và liên kết xem chi tiết. | P2 |
| 7 | Hồ sơ cá nhân | Chưa có khu vực lịch sử trải nghiệm đã xem. | Bổ sung danh sách trải nghiệm đã xem gần đây, có liên kết mở lại trang chi tiết. | P2 |
| 8 | Hồ sơ cá nhân và các thẻ trải nghiệm | Chưa có khu vực quản lý danh sách yêu thích. | Bổ sung Wishlist trong khu vực tài khoản cá nhân, đồng bộ phản hồi của biểu tượng trái tim với danh sách yêu thích; hỗ trợ mở chi tiết và bỏ yêu thích. | P1 |

Đề xuất về Wishlist có liên quan đến TC-HOME-19 và BUG-HOME-006 đã ghi nhận tại báo cáo Trang chủ; không tạo thêm mã lỗi cho biểu hiện trùng lặp. Các đề xuất về Hồ sơ cá nhân chỉ giới hạn ở hai nội dung được người kiểm thử xác nhận, không đánh giá lại các biểu mẫu Account hoặc mở rộng sang những chức năng quản lý hồ sơ khác.

## 7. Kết luận kiểm thử bổ sung

Giỏ trải nghiệm hiển thị thông tin cần thiết để người dùng rà soát các lựa chọn trước khi tiếp tục hành trình. Các thao tác chọn và bỏ chọn, thay đổi ngày, khung giờ, số lượng, xóa, chỉnh sửa và điều hướng đã có phản hồi phù hợp theo kết quả kiểm thử. Tổng tạm tính trong trường hợp minh chứng khớp với đơn giá và số người tham gia.

Các nội dung cần ưu tiên hoàn thiện gồm mở rộng thuộc tính lọc, bổ sung khu vực đánh giá trên trang chi tiết và danh sách yêu thích. Các khu vực khuyến mãi, sắp xếp, gợi ý trải nghiệm bổ sung và lịch sử trải nghiệm đã xem cũng cần được phát triển để hỗ trợ quá trình lựa chọn và quản lý trải nghiệm của khách hàng. Sau khi bổ sung, thực hiện kiểm thử tương tác và kiểm thử hồi quy đối với các chức năng liên quan.

**Người kiểm thử:** Ngân

**Ngày lập báo cáo:** 11/12/2026

# BÁO CÁO KIỂM THỬ TRANG VỀ CHÚNG TÔI (ABOUT US PAGE) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-ABOUT-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Về chúng tôi (About Us) |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 11/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu kiểm thử

- Kiểm tra khả năng hiển thị nội dung giới thiệu thương hiệu, sứ mệnh, giá trị nổi bật và thông tin liên hệ.
- Kiểm tra điều hướng của các CTA và tương tác tại khu vực liên hệ.
- Kiểm tra nhập liệu, cảnh báo dữ liệu không hợp lệ, checkbox xác nhận và phản hồi của biểu mẫu liên hệ.
- Kiểm tra khả năng hiển thị và tương tác trên các kích thước màn hình.

## 3. Phạm vi kiểm thử

| **STT** | **Thành phần** | **Nội dung kiểm tra** |
| --- | --- | --- |
| 1 | Banner và nội dung giới thiệu | Hình ảnh, tiêu đề, mô tả, sứ mệnh và giá trị nổi bật. |
| 2 | Khu vực liên hệ | Email, số điện thoại, địa điểm và biểu mẫu. |
| 3 | Validation | Trường bắt buộc, định dạng email, checkbox xác nhận. |
| 4 | Tương tác và điều hướng | CTA, nút gửi, các thành phần liên hệ và phím Tab. |
| 5 | Responsive | Bố cục Mobile, Tablet và tính nhất quán giao diện. |

Phạm vi giới hạn ở hiển thị và thao tác trên Frontend. Không lặp lại kiểm thử các thành phần Header và Footer dùng chung đã được ghi nhận ở các báo cáo trước.

## 4. Các trường hợp kiểm thử

### 4.1. Hiển thị nội dung và biểu mẫu

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ABOUT-01 | Hiển thị giao diện tổng thể | Mở trang Về chúng tôi và cuộn từ đầu đến cuối. | Các khu vực nội dung chính hiển thị đầy đủ, bố cục rõ ràng. | Hiển thị banner, giới thiệu, sứ mệnh, giá trị nổi bật, liên hệ và CTA cuối trang. (Hình 1) |
| TC-ABOUT-02 | Hiển thị banner chính | Quan sát banner đầu trang. | Hình ảnh, tiêu đề, mô tả và CTA hiển thị rõ ràng. | Các thành phần banner hiển thị đầy đủ. (Hình 1) |
| TC-ABOUT-03 | Hiển thị khu vực Nét Việt là ai | Quan sát nội dung giới thiệu và hình ảnh. | Nội dung giới thiệu thương hiệu và hình ảnh hiển thị rõ. | Hiển thị tiêu đề, nội dung giới thiệu và hình ảnh minh họa. (Hình 1) |
| TC-ABOUT-04 | Hiển thị sứ mệnh | Quan sát khu vực sứ mệnh. | Hiển thị nội dung sứ mệnh và các định hướng. | Có hình ảnh, nội dung sứ mệnh và ba định hướng: Kết nối nhân văn, Khám phá bằng trải nghiệm, Lan tỏa giá trị bản địa. (Hình 1) |
| TC-ABOUT-05 | Hiển thị giá trị nổi bật | Quan sát các thẻ giá trị. | Các thẻ có biểu tượng, tiêu đề, mô tả dễ đọc. | Hiển thị bốn thẻ giá trị với đầy đủ thành phần. (Hình 1) |
| TC-ABOUT-06 | Hiển thị thông tin liên hệ | Quan sát khu vực Kết nối cùng Nét Việt. | Hiển thị thông tin liên hệ rõ ràng. | Có địa chỉ email, số điện thoại và địa điểm. (Hình 1) |
| TC-ABOUT-07 | Hiển thị biểu mẫu liên hệ | Quan sát khu vực Gửi lời nhắn đến chúng tôi. | Có các trường nhập, checkbox xác nhận và nút gửi. | Hiển thị họ và tên, email, chủ đề, nội dung lời nhắn, checkbox và nút Gửi tin nhắn. (Hình 1) |
| TC-ABOUT-08 | Nhập liệu biểu mẫu | Nhập và chỉnh sửa dữ liệu ở các trường. | Các trường tiếp nhận dữ liệu và cho phép chỉnh sửa. | Các trường tiếp nhận dữ liệu thử nghiệm. (Hình 2–5) |

### 4.2. Kiểm tra dữ liệu đầu vào

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ABOUT-09 | Email sai định dạng | Nhập email thiếu ký tự @ và nhấn Gửi tin nhắn. | Hiển thị cảnh báo định dạng email không hợp lệ. | Trình duyệt cảnh báo thiếu ký tự @. (Hình 2) |
| TC-ABOUT-10 | Bỏ trống chủ đề | Nhập họ tên và email hợp lệ, để trống chủ đề rồi nhấn gửi. | Hiển thị cảnh báo yêu cầu nhập chủ đề. | Trình duyệt hiển thị “Please fill out this field” tại trường Chủ đề. (Hình 3) |
| TC-ABOUT-11 | Bỏ trống nội dung lời nhắn | Nhập họ tên, email, chủ đề, tích checkbox; để trống lời nhắn và nhấn gửi. | Hiển thị cảnh báo tại trường nội dung. | Trình duyệt hiển thị “Please fill out this field” tại vùng nhập lời nhắn. (Hình 4) |
| TC-ABOUT-12 | Không tích checkbox đồng ý | Nhập đầy đủ thông tin nhưng không tích checkbox; nhấn gửi. | Yêu cầu người dùng đồng ý điều khoản trước khi tiếp tục. | Trình duyệt hiển thị “Please check this box if you want to proceed.” (Hình 5) |

### 4.3. Điều hướng và tương tác

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ABOUT-13 | CTA Khám phá trải nghiệm | Nhấn nút tại banner đầu trang. | Điều hướng tới trang Khám phá trải nghiệm. | Điều hướng đúng trang Khám phá trải nghiệm theo xác nhận kiểm thử. |
| TC-ABOUT-14 | CTA Tìm trải nghiệm của bạn | Nhấn nút tại banner cuối trang. | Điều hướng tới trang Khám phá trải nghiệm. | Điều hướng đúng theo xác nhận kiểm thử. |
| TC-ABOUT-15 | Tương tác với địa chỉ email | Thử nhấn địa chỉ email tại khu vực liên hệ. | Có phản hồi phù hợp với chức năng liên hệ nếu địa chỉ là liên kết. | Người kiểm thử xác nhận thao tác hoạt động phù hợp; không có mô tả riêng về ứng dụng được mở. |
| TC-ABOUT-16 | Tương tác với số điện thoại | Thử nhấn số điện thoại nếu được trình bày dưới dạng liên kết. | Có phản hồi phù hợp với chức năng liên hệ nếu là liên kết. | Người kiểm thử xác nhận không gặp vấn đề trong thao tác; không xác định thêm cơ chế liên kết. |
| TC-ABOUT-17 | Tương tác với nội dung điều khoản | Kiểm tra nội dung điều khoản cạnh checkbox. | Nội dung rõ ràng; liên kết chính sách, nếu có, có thể truy cập. | Người kiểm thử xác nhận không gặp vấn đề; chưa mô tả riêng đường dẫn chính sách. |

### 4.4. Kiểm tra bổ sung biểu mẫu

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ABOUT-18 | Bỏ trống họ và tên | Để trống họ và tên rồi nhấn gửi. | Hiển thị cảnh báo yêu cầu nhập họ và tên. | Có cảnh báo phù hợp theo xác nhận kiểm thử. |
| TC-ABOUT-19 | Bỏ trống email | Nhập họ tên nhưng để trống email rồi nhấn gửi. | Hiển thị cảnh báo yêu cầu nhập email. | Có cảnh báo phù hợp theo xác nhận kiểm thử. |
| TC-ABOUT-20 | Tích và bỏ tích checkbox | Nhấn checkbox để tích và bỏ tích. | Checkbox thay đổi tương ứng với thao tác. | Checkbox tương tác bình thường theo xác nhận kiểm thử. |
| TC-ABOUT-21 | Nút Gửi tin nhắn | Nhập đầy đủ dữ liệu hợp lệ, tích checkbox rồi nhấn gửi. | Nút tiếp nhận thao tác và có phản hồi giao diện phù hợp. | Người kiểm thử xác nhận nút hoạt động bình thường; chỉ ghi nhận tương tác trên giao diện. |
| TC-ABOUT-22 | Điều hướng bằng bàn phím | Dùng phím Tab để chuyển giữa các trường và nút. | Có thể di chuyển tiêu điểm qua các thành phần tương tác. | Thao tác bằng phím Tab hoạt động bình thường theo xác nhận kiểm thử. |

### 4.5. Responsive và tính nhất quán giao diện

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ABOUT-23 | Responsive Mobile | Kiểm tra bố cục toàn trang ở kích thước điện thoại. | Nội dung, hình ảnh, biểu mẫu và nút có thể tiếp cận, không bị cắt hoặc chồng lấn. | Người kiểm thử xác nhận giao diện hiển thị phù hợp trên Mobile. |
| TC-ABOUT-24 | Responsive Tablet | Kiểm tra toàn trang ở kích thước máy tính bảng. | Các khu vực nội dung và biểu mẫu được căn chỉnh phù hợp. | Người kiểm thử xác nhận giao diện hiển thị phù hợp trên Tablet. |
| TC-ABOUT-25 | Tính nhất quán giao diện | Quan sát bố cục và các thành phần giao diện. | Các thành phần giao diện được trình bày nhất quán. | Người kiểm thử xác nhận giao diện phù hợp với thiết kế đã thống nhất. |

## 5. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Về chúng tôi**

![Giao diện tổng thể trang Về chúng tôi](../images/test-evidence/about%20us/t%E1%BB%95ng%20quan%20about%20us.jpeg)

Trang hiển thị banner, giới thiệu thương hiệu, sứ mệnh, bốn giá trị nổi bật, thông tin liên hệ, biểu mẫu và CTA cuối trang.

Test Case liên quan: TC-ABOUT-01 đến TC-ABOUT-07.

**Hình 2. Cảnh báo email sai định dạng**

![Cảnh báo email sai định dạng](../images/test-evidence/about%20us/nh%E1%BA%ADp%20mail%20l%E1%BB%97i.png)

Khi nhập email thiếu ký tự @ và nhấn gửi, trình duyệt hiển thị cảnh báo định dạng email.

Test Case liên quan: TC-ABOUT-09.

**Hình 3. Cảnh báo khi bỏ trống chủ đề**

![Cảnh báo khi bỏ trống chủ đề](../images/test-evidence/about%20us/kh%C3%B4ng%20nh%E1%BA%ADp%20ch%E1%BB%A7%20%C4%91%E1%BB%81.png)

Trình duyệt yêu cầu điền trường Chủ đề trước khi tiếp tục.

Test Case liên quan: TC-ABOUT-10.

**Hình 4. Cảnh báo khi bỏ trống nội dung lời nhắn**

![Cảnh báo khi bỏ trống nội dung lời nhắn](../images/test-evidence/about%20us/%C4%91i%E1%BB%81n%20nh%E1%BA%AFn%20nh%E1%BB%A7.png)

Trình duyệt yêu cầu nhập nội dung lời nhắn trước khi tiếp tục.

Test Case liên quan: TC-ABOUT-11.

**Hình 5. Cảnh báo khi chưa đồng ý điều khoản**

![Cảnh báo khi chưa đồng ý điều khoản](../images/test-evidence/about%20us/kh%C3%B4ng%20tick.png)

Biểu mẫu yêu cầu tích checkbox đồng ý điều khoản bảo mật trước khi tiếp tục.

Test Case liên quan: TC-ABOUT-12.

Các kết quả thao tác không có ảnh riêng được ghi nhận theo xác nhận của người kiểm thử; hình ảnh trên phản ánh các tình huống được cung cấp.

## 6. Đề xuất cải thiện giao diện

| **STT** | **Vị trí** | **Nội dung cần cải thiện** | **Đề xuất** |
| --- | --- | --- | --- |
| 1 | Biểu mẫu liên hệ – checkbox và nút gửi | Nội dung đồng ý điều khoản nằm khá sát nút Gửi tin nhắn. | Tăng khoảng cách theo chiều dọc để phân biệt hai thành phần và hạn chế thao tác nhầm. |
| 2 | Các trường nhập liệu | Các trường sử dụng placeholder; khi nhập dữ liệu, tên trường không còn hiển thị trong ô. | Bổ sung nhãn cố định cho từng trường và dấu nhận diện trường bắt buộc. |
| 3 | Cảnh báo dữ liệu đầu vào | Một số cảnh báo mặc định của trình duyệt hiển thị tiếng Anh trong giao diện tiếng Việt. | Cân nhắc thống nhất nội dung cảnh báo bằng tiếng Việt, lưu ý ngôn ngữ cảnh báo mặc định có thể phụ thuộc vào trình duyệt. |
| 4 | Checkbox đồng ý điều khoản | Nội dung xác nhận đề cập điều khoản bảo mật. | Bảo đảm người dùng có lối truy cập trực tiếp tới nội dung chính sách trước khi xác nhận; bổ sung liên kết nếu chưa có. |

Các nội dung trên là đề xuất cải thiện UI/UX, không lập mã lỗi mới vì chưa ghi nhận lỗi chức năng trong các thao tác đã kiểm thử.

## 7. Kết luận kiểm thử

Trang Về chúng tôi hiển thị các nội dung giới thiệu thương hiệu, sứ mệnh, giá trị nổi bật và thông tin liên hệ. Biểu mẫu tiếp nhận dữ liệu và hiển thị cảnh báo khi người dùng nhập email sai định dạng, bỏ trống trường bắt buộc hoặc chưa đồng ý điều khoản. Các CTA, nút chức năng và bố cục trên thiết bị Mobile, Tablet được người kiểm thử xác nhận hoạt động phù hợp.

Có thể nâng cao trải nghiệm sử dụng biểu mẫu bằng cách bổ sung nhãn trường, điều chỉnh khoảng cách giữa checkbox và nút gửi, thống nhất ngôn ngữ cảnh báo và bảo đảm khả năng truy cập thông tin chính sách.

**Người kiểm thử:** Ngân

**Ngày lập báo cáo:** 11/12/2026

---

# BÁO CÁO KIỂM THỬ TRANG CHÍNH SÁCH (POLICY PAGE) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-POLICY-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Chính sách (Policy) |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 11/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu kiểm thử

- Kiểm tra khả năng hiển thị banner, nội dung cam kết, danh mục và sáu nhóm chính sách.
- Kiểm tra điều hướng từ danh mục đến nội dung tương ứng, liên kết hỗ trợ và CTA cuối trang.

## 3. Phạm vi kiểm thử

Kiểm tra giao diện, khả năng đọc nội dung, điều hướng nội trang và các liên kết hỗ trợ. Các phương thức thanh toán chỉ được kiểm tra về hình thức hiển thị thông tin trên trang Chính sách. Không lặp lại kiểm thử Header và Footer dùng chung.

## 4. Các trường hợp kiểm thử

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-POLICY-01 | Giao diện tổng thể | Mở trang và cuộn từ đầu đến cuối. | Banner, nội dung cam kết, danh mục, nội dung chính sách và CTA hiển thị rõ. | Các khu vực chính hiển thị đầy đủ trên ảnh tổng quan. (Hình 1) |
| TC-POLICY-02 | Banner và nội dung cam kết | Quan sát phần đầu trang. | Tiêu đề, hình ảnh, mô tả và thông điệp cam kết hiển thị rõ. | Banner Chính sách của Nét Việt và khu vực cam kết với khách hàng hiển thị đầy đủ. (Hình 1) |
| TC-POLICY-03 | Danh mục và số lượng chính sách | Quan sát menu bên trái và các khối nội dung. | Danh mục tương ứng với các nội dung chính sách. | Có sáu mục danh mục và sáu khối nội dung được đánh số 01–06. (Hình 1) |
| TC-POLICY-04 | Điều hướng Chính sách đặt chỗ | Nhấn mục Chính sách đặt chỗ. | Đến khu vực quy trình đặt, xác nhận và thay đổi thông tin. | Điều hướng đến nội dung tương ứng theo xác nhận kiểm thử. |
| TC-POLICY-05 | Điều hướng Chính sách thanh toán | Nhấn mục Chính sách thanh toán. | Đến khu vực nội dung chính sách thanh toán. | Điều hướng đến nội dung tương ứng theo xác nhận kiểm thử. |
| TC-POLICY-06 | Điều hướng Chính sách hủy và hoàn tiền | Nhấn mục Chính sách hủy và hoàn tiền. | Đến khu vực nội dung hủy và hoàn tiền. | Điều hướng đến nội dung tương ứng theo xác nhận kiểm thử. |
| TC-POLICY-07 | Điều hướng Chính sách bảo mật | Nhấn mục Chính sách bảo mật. | Đến khu vực nội dung bảo mật thông tin. | Điều hướng đến nội dung tương ứng theo xác nhận kiểm thử. |
| TC-POLICY-08 | Điều hướng Điều khoản sử dụng | Nhấn mục Điều khoản sử dụng. | Đến khu vực điều khoản sử dụng. | Điều hướng đến nội dung tương ứng theo xác nhận kiểm thử. |
| TC-POLICY-09 | Điều hướng Giải quyết khiếu nại | Nhấn mục Giải quyết khiếu nại. | Đến khu vực tiếp nhận và giải quyết khiếu nại. | Điều hướng đến nội dung tương ứng theo xác nhận kiểm thử. |
| TC-POLICY-10 | Hiển thị phương thức thanh toán | Quan sát khu vực Chính sách thanh toán. | Tên và biểu tượng các phương thức hiển thị rõ. | Hiển thị MoMo, VNPay, Ngân hàng và Tại địa điểm. (Hình 1) |
| TC-POLICY-11 | Hiển thị nội dung chi tiết | Quan sát tiêu đề, mục nhỏ và đoạn mô tả trong sáu khối. | Nội dung được phân nhóm, có tiêu đề và dễ theo dõi. | Các khối có tiêu đề, mục nhỏ và nội dung mô tả được phân chia rõ. (Hình 1) |
| TC-POLICY-12 | Liên hệ Nét Việt | Nhấn liên kết tại khối Bạn cần hỗ trợ? | Điều hướng đến chức năng liên hệ phù hợp. | Liên kết hoạt động bình thường theo xác nhận kiểm thử. |
| TC-POLICY-13 | CTA Tìm trải nghiệm của bạn | Nhấn CTA cuối trang. | Điều hướng đến khu vực khám phá trải nghiệm. | CTA hoạt động bình thường theo xác nhận kiểm thử. |

## 5. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Chính sách**

![Giao diện tổng thể trang Chính sách](../images/test-evidence/about%20us/Ch%C3%ADnh%20s%C3%A1ch%20t%E1%BB%95ng%20quan.jpeg)

Ảnh thể hiện banner, cam kết với khách hàng, danh mục bên trái, sáu nhóm nội dung chính sách, liên kết hỗ trợ và CTA cuối trang. Kết quả thao tác được ghi nhận theo xác nhận của người kiểm thử.

Test Case liên quan: TC-POLICY-01 đến TC-POLICY-13.

## 6. Kết luận kiểm thử

Trang Chính sách hiển thị đầy đủ sáu nhóm nội dung, danh mục điều hướng và khu vực hỗ trợ. Các chức năng điều hướng được người kiểm thử xác nhận hoạt động bình thường. Không ghi nhận lỗi chức năng mới trong phạm vi kiểm thử này.

**Người kiểm thử:** Ngân

**Ngày lập báo cáo:** 11/12/2026


---

# BÁO CÁO KIỂM THỬ TRANG CẨM NANG (GUIDE PAGE) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-GUIDE-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Cẩm nang (Guide) |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 11/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu kiểm thử

- Kiểm tra khả năng hiển thị nội dung, bài viết nổi bật, danh sách bài viết mới và nhãn chủ đề.
- Kiểm tra tìm kiếm bài viết, lọc theo vùng miền và chủ đề.
- Kiểm tra điều hướng các liên kết đọc bài viết và CTA.
- Ghi nhận lỗi chức năng và giao diện ảnh hưởng đến quá trình tiếp cận bài viết.

## 3. Phạm vi kiểm thử

Kiểm tra banner, khung tìm kiếm, bộ lọc, các thẻ bài viết, nhãn chủ đề và liên kết điều hướng trên Frontend. Không lặp lại kiểm thử Header và Footer dùng chung.

## 4. Các trường hợp kiểm thử

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-GUIDE-01 | Hiển thị giao diện tổng thể | Mở trang Cẩm nang và quan sát các khu vực. | Hiển thị banner, tìm kiếm, chủ đề, bài nổi bật, bài mới và CTA. | Các khu vực chính hiển thị đầy đủ. (Hình 1) |
| TC-GUIDE-02 | Hiển thị banner chính | Quan sát hình ảnh, tiêu đề và nội dung giới thiệu. | Các thành phần hiển thị rõ ràng. | Banner Đọc chuyện đất Việt. Chạm vào hồn quê hiển thị đầy đủ. (Hình 1) |
| TC-GUIDE-03 | Hiển thị khung tìm kiếm | Quan sát trường nhập, danh sách vùng miền và nút Tìm bài viết. | Các điều khiển hiển thị rõ và có thể tiếp cận. | Có trường tìm bài viết, danh sách vùng miền và nút Tìm bài viết. (Hình 1, 3) |
| TC-GUIDE-04 | Hiển thị bộ lọc chủ đề | Quan sát nhóm nút chủ đề. | Các lựa chọn được hiển thị rõ ràng. | Có Tất cả, Làng nghề, Ẩm thực, Văn hóa, Thiên nhiên và Cẩm nang du lịch. (Hình 3) |
| TC-GUIDE-05 | Thực hiện tìm bài viết | Nhập từ khóa phù hợp và nhấn Tìm bài viết. | Hệ thống thực hiện tìm kiếm và hiển thị kết quả tương ứng. | Theo xác nhận kiểm thử, nút Tìm bài viết không thực hiện được luồng tìm kiếm/điều hướng mong đợi. (BUG-GUIDE-001; Hình 3) |
| TC-GUIDE-06 | Lọc theo vùng miền | Mở danh sách vùng miền, chọn một vùng và thực hiện lọc. | Danh sách kết quả được cập nhật theo vùng miền đã chọn. | Có thể mở danh sách và chọn Miền Trung; chức năng lọc không hoạt động theo xác nhận kiểm thử. (BUG-GUIDE-002; Hình 3) |
| TC-GUIDE-07 | Lọc theo chủ đề | Nhấn một chủ đề, ví dụ Làng nghề. | Danh sách bài viết phù hợp với chủ đề được chọn. | Nút Làng nghề có phản hồi hiển thị lựa chọn, nhưng chức năng lọc không hoạt động theo xác nhận kiểm thử. (BUG-GUIDE-002; Hình 3) |
| TC-GUIDE-08 | Hiển thị bài viết nổi bật | Quan sát khu vực Nổi bật từ Nét Việt. | Hiển thị hình ảnh, chủ đề, địa danh, tiêu đề, mô tả, thời gian đọc và CTA. | Hiển thị bài Làng lụa Vạn Phúc cùng các thông tin trên. (Hình 1) |
| TC-GUIDE-09 | Điều hướng Đọc bài viết | Nhấn CTA tại bài nổi bật. | Mở nội dung bài viết tương ứng. | Thao tác hoạt động bình thường theo xác nhận kiểm thử. |
| TC-GUIDE-10 | Hiển thị danh sách bài viết mới | Quan sát khu vực Những câu chuyện mới nhất. | Thẻ bài có ảnh, chủ đề, tiêu đề, mô tả, thời gian đọc và liên kết đọc tiếp. | Hiển thị ba thẻ bài về đèn lồng Hội An, ẩm thực Hội An và Cố đô Huế. (Hình 1, 2) |
| TC-GUIDE-11 | Hiển thị nhãn chủ đề trên ảnh | Quan sát nhãn Làng nghề, Ẩm thực, Văn hóa trên các thẻ bài mới. | Nhãn có kích thước vừa với chữ, không che diện tích ảnh bất hợp lý. | Nền nhãn màu xanh kéo dài theo chiều dọc, che một phần lớn hình ảnh. (BUG-GUIDE-003; Hình 2) |
| TC-GUIDE-12 | Điều hướng Đọc tiếp | Nhấn liên kết Đọc tiếp tại thẻ bài viết. | Mở nội dung bài viết tương ứng. | Thao tác hoạt động bình thường theo xác nhận kiểm thử. |
| TC-GUIDE-13 | Liên kết Tất cả bài viết | Nhấn liên kết tại khu vực bài viết mới nhất. | Điều hướng đến khu vực danh sách bài viết phù hợp. | Thao tác hoạt động bình thường theo xác nhận kiểm thử. |
| TC-GUIDE-14 | Hiển thị khu vực Góc nhìn Nét Việt | Quan sát nội dung phía dưới danh sách bài viết. | Hiển thị các thông điệp và nội dung mô tả. | Hiển thị Chọn lọc nội dung, Gắn với bản địa và Lan tỏa giá trị. (Hình 1) |
| TC-GUIDE-15 | CTA Tìm trải nghiệm của bạn | Nhấn CTA cuối trang. | Điều hướng đến khu vực khám phá trải nghiệm. | CTA hoạt động bình thường theo xác nhận kiểm thử. |

## 5. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Cẩm nang**

![Giao diện tổng thể trang Cẩm nang](../images/test-evidence/about%20us/c%E1%BA%A9m%20nang%20t%E1%BB%95ng%20quan.jpeg)

Ảnh thể hiện banner, tìm kiếm, bộ lọc, bài viết nổi bật, ba thẻ bài viết mới, khu vực Góc nhìn Nét Việt và CTA cuối trang.

**Hình 2. Nhãn chủ đề bị kéo dài trên ảnh bài viết**

![Nhãn chủ đề bị kéo dài trên ảnh bài viết](../images/test-evidence/about%20us/l%E1%BB%97i_1.png)

Nhãn Làng nghề, Ẩm thực và Văn hóa có nền xanh kéo dài theo chiều dọc, che một phần hình ảnh. Test Case liên quan: TC-GUIDE-11.

**Hình 3. Khu vực tìm kiếm và bộ lọc bài viết**

![Khung tìm kiếm và bộ lọc Cẩm nang](../images/test-evidence/about%20us/l%E1%BB%97i_2.png)

Ảnh thể hiện nút Tìm bài viết, danh sách vùng miền đang mở với lựa chọn Miền Trung và nút chủ đề Làng nghề được chọn. Người kiểm thử xác nhận chức năng tìm kiếm/điều hướng và bộ lọc không hoạt động. Ảnh tĩnh minh họa các điều khiển; kết quả thao tác được ghi nhận theo xác nhận của người kiểm thử.

Test Case liên quan: TC-GUIDE-05 đến TC-GUIDE-07.

## 6. Các lỗi cần khắc phục

### BUG-GUIDE-001 – Nút Tìm bài viết không thực hiện được luồng tìm kiếm

- **Loại lỗi:** Functional / Search.
- **Mức độ nghiêm trọng:** High.
- **Mức ưu tiên đề xuất:** P1.
- **Test Case liên quan:** TC-GUIDE-05.
- **Vị trí:** Khung tìm kiếm đầu trang Cẩm nang.
- **Các bước tái hiện:** Mở trang Cẩm nang, nhập từ khóa bài viết và nhấn Tìm bài viết; quan sát phản hồi.
- **Kết quả mong đợi:** Hệ thống thực hiện tìm kiếm và hiển thị danh sách bài viết phù hợp hoặc thông báo không có kết quả.
- **Kết quả thực tế:** Nút Tìm bài viết không thực hiện được chức năng tìm kiếm/điều hướng mong đợi theo xác nhận kiểm thử.
- **Ảnh hưởng:** Người dùng khó chủ động tìm bài viết theo nhu cầu.
- **Hướng khắc phục:** Rà soát xử lý sự kiện gửi biểu mẫu, cách nhận từ khóa và cập nhật khu vực kết quả. Bổ sung phản hồi phù hợp khi không có bài viết.
- **Minh chứng:** Hình 3.

### BUG-GUIDE-002 – Bộ lọc bài viết không hoạt động

- **Loại lỗi:** Functional / Filtering.
- **Mức độ nghiêm trọng:** High.
- **Mức ưu tiên đề xuất:** P1.
- **Test Case liên quan:** TC-GUIDE-06, TC-GUIDE-07.
- **Vị trí:** Bộ lọc vùng miền và nhóm nút chủ đề.
- **Các bước tái hiện:** Chọn vùng miền, chọn chủ đề, thực hiện thao tác lọc và quan sát danh sách bài viết.
- **Kết quả mong đợi:** Các lựa chọn lọc được áp dụng để hiển thị bài viết phù hợp; chọn Tất cả khôi phục điều kiện tương ứng.
- **Kết quả thực tế:** Có thể thao tác trên các điều khiển và nhận biết lựa chọn, nhưng chức năng lọc không hoạt động theo xác nhận kiểm thử. Chưa xác định chi tiết cơ chế xử lý của từng lựa chọn.
- **Ảnh hưởng:** Người dùng không thể thu hẹp danh sách bài viết theo vùng miền hoặc chủ đề.
- **Hướng khắc phục:** Kiểm tra sự kiện thay đổi bộ lọc, cách ánh xạ vùng miền/chủ đề vào dữ liệu bài viết và cập nhật danh sách. Kiểm thử lại từng bộ lọc và các tổ hợp điều kiện sau khi sửa.
- **Minh chứng:** Hình 3.

### BUG-GUIDE-003 – Nền nhãn chủ đề kéo dài che hình ảnh bài viết

- **Loại lỗi:** UI / Layout.
- **Mức độ nghiêm trọng:** Medium.
- **Mức ưu tiên đề xuất:** P2.
- **Test Case liên quan:** TC-GUIDE-11.
- **Vị trí:** Hình ảnh trong các thẻ thuộc khu vực Những câu chuyện mới nhất.
- **Kết quả mong đợi:** Nhãn chủ đề có chiều cao phù hợp với nội dung chữ, khoảng đệm cân đối và không che phần lớn ảnh.
- **Kết quả thực tế:** Nền màu xanh của nhãn Làng nghề, Ẩm thực và Văn hóa bị kéo dài thành khối dọc trên ảnh.
- **Ảnh hưởng:** Che khuất nội dung hình ảnh, giảm chất lượng trình bày thẻ bài viết.
- **Hướng khắc phục:** Rà soát CSS của nhãn chủ đề và vùng chứa ảnh, đặc biệt chiều cao, padding, thuộc tính căn chỉnh và cơ chế kéo giãn phần tử; giới hạn kích thước nhãn theo nội dung.
- **Minh chứng:** Hình 2.

## 7. Kết luận kiểm thử

Trang Cẩm nang hiển thị các khu vực nội dung chính và các thẻ bài viết. Các liên kết đọc bài và CTA được người kiểm thử xác nhận hoạt động bình thường. Cần ưu tiên khắc phục chức năng tìm bài viết và lọc theo vùng miền, chủ đề; đồng thời điều chỉnh kích thước nền nhãn chủ đề để không che khuất hình ảnh. Sau khi khắc phục, kiểm thử lại các thao tác tìm kiếm, lọc và hiển thị thẻ bài viết.

**Người kiểm thử:** Ngân

**Ngày lập báo cáo:** 11/12/2026

# BÁO CÁO KIỂM THỬ TRANG HÀNH TRÌNH (JOURNEY PAGE) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-JOURNEY-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Hành trình (Journey) |
| Người kiểm thử | Ngân |
| Ngày lập báo cáo | 13/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu và phạm vi kiểm thử

- Kiểm tra khả năng hiển thị các khu vực giới thiệu, biểu mẫu lập lịch trình, hành trình đề xuất và danh sách trải nghiệm gợi ý.
- Kiểm tra tương tác và điều hướng của các CTA đã được thực hiện trên trang.
- Kiểm tra tính nhất quán trong bố cục thẻ trải nghiệm, đặc biệt là vị trí hiển thị giá và liên kết Khám phá.

## 3. Các trường hợp kiểm thử

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-JOURNEY-01 | Hiển thị tổng thể trang | Mở trang Hành trình, quan sát các khu vực từ đầu đến cuối. | Hiển thị đầy đủ các khu vực chính của trang. | Hiển thị banner, khu vực giới thiệu, biểu mẫu lập lịch trình, hành trình đề xuất, các trải nghiệm gợi ý và CTA cuối trang. (Hình 1) |
| TC-JOURNEY-02 | Hiển thị banner | Quan sát banner đầu trang. | Hiển thị hình ảnh, tiêu đề, mô tả và hai CTA. | Hiển thị tiêu đề, nội dung giới thiệu và hai nút Lên lịch cho chuyến đi, Khám phá hành trình. (Hình 1) |
| TC-JOURNEY-03 | Hiển thị các lợi ích của chức năng hành trình | Quan sát khu vực Chuyến đi của bạn, được tạo nên từ điều bạn yêu thích. | Hiển thị các thẻ lợi ích với biểu tượng, tiêu đề và mô tả. | Hiển thị bốn thẻ Cá nhân hóa, Linh hoạt, Bản đồ và Lưu giữ. (Hình 1) |
| TC-JOURNEY-04 | Hiển thị thông tin điểm đi và thời gian | Quan sát phần Bạn muốn đi đâu? trong biểu mẫu. | Hiển thị các lựa chọn khu vực, điểm xuất phát, điểm đến, ngày bắt đầu và ngày kết thúc. | Các trường và lựa chọn trên được hiển thị. Ảnh thể hiện Miền Bắc, điểm xuất phát Trung tâm Hà Nội và điểm đến Bát Tràng, Gia Lâm, Hà Nội. (Hình 1) |
| TC-JOURNEY-05 | Hiển thị các tiêu chí sở thích | Quan sát phần Bạn yêu thích điều gì?. | Hiển thị các lựa chọn chủ đề, phong cách, địa điểm hoặc trải nghiệm mong muốn, ngân sách và số người tham gia. | Hiển thị các nhóm tiêu chí và nút Gợi ý hành trình của tôi. (Hình 1) |
| TC-JOURNEY-06 | Hiển thị thông tin hành trình đề xuất | Quan sát khu vực Hành trình đề xuất. | Hiển thị khu vực, thời gian, chi phí ước tính và số người tham gia. | Hiển thị một trải nghiệm phù hợp, mức chi phí ước tính 200.000đ/người, hai người tham gia và tổng dự kiến 400.000đ. (Hình 1) |
| TC-JOURNEY-07 | Hiển thị lịch trình chi tiết | Quan sát nội dung theo ngày trong hành trình đề xuất. | Hiển thị ngày, giờ, tên trải nghiệm, địa điểm, thời lượng, chi phí tham khảo và liên kết xem trải nghiệm. | Hiển thị lịch trình Thưởng thức ẩm thực cổ Bát Tràng cùng các thông tin và liên kết xem trải nghiệm. (Hình 1) |
| TC-JOURNEY-08 | Hiển thị bản đồ minh họa | Quan sát khu vực Bản đồ hành trình. | Hiển thị sơ đồ minh họa điểm xuất phát, điểm trải nghiệm và tuyến di chuyển gợi ý. | Hiển thị sơ đồ minh họa và chú giải; trang ghi rõ sơ đồ không phản ánh đường thực tế theo tọa độ. (Hình 1) |
| TC-JOURNEY-09 | Điều hướng các CTA trên trang | Nhấn các CTA điều hướng ở banner, hành trình đề xuất, thẻ trải nghiệm và cuối trang. | Các CTA đưa người dùng đến khu vực hoặc trang tương ứng. | Các CTA điều hướng hoạt động đúng theo kết quả kiểm thử của người kiểm thử. |
| TC-JOURNEY-10 | Hiển thị danh sách trải nghiệm gợi ý | Quan sát khu vực Khám phá theo cách riêng – Những miền văn hóa đang chờ bạn. | Mỗi thẻ hiển thị ảnh, vùng miền, tên, mô tả, giá và liên kết Khám phá. | Hiển thị bốn thẻ trải nghiệm với đầy đủ các thông tin trên. (Hình 2) |
| TC-JOURNEY-11 | Căn chỉnh giá và liên kết Khám phá | Quan sát đồng thời bốn thẻ trải nghiệm trong cùng một hàng. | Dòng giá và liên kết Khám phá của các thẻ được căn thẳng hàng theo chiều ngang, không phụ thuộc độ dài tên hoặc mô tả. | Các dòng giá và liên kết Khám phá nằm ở những cao độ khác nhau. Thẻ Bát Tràng hiển thị 250.000đ/người và Khám phá cao hơn các thẻ còn lại. (Hình 2; BUG-JOURNEY-001) |

## 4. Hình ảnh minh chứng
**Hình 1. Giao diện tổng thể trang Hành trình**

![Giao diện tổng thể trang Hành trình](../images/test-evidence/journey/t%E1%BB%95ng%20quan%20H%C3%A0nh%20tr%C3%ACnh.jpeg)

Minh chứng các khu vực hiển thị trên trang, biểu mẫu lập lịch trình, hành trình đề xuất, bản đồ minh họa và các CTA. Test Case liên quan: TC-JOURNEY-01 đến TC-JOURNEY-08.

**Hình 2. Giá và liên kết Khám phá giữa các thẻ trải nghiệm chưa thẳng hàng**

![Lỗi căn chỉnh giá và liên kết Khám phá](../images/test-evidence/journey/l%E1%BB%97i_1%281%29.png)

Các thẻ có cùng chiều cao tổng thể nhưng phần giá và liên kết Khám phá không nằm trên cùng một đường ngang do nội dung tên và mô tả có độ dài khác nhau. Test Case liên quan: TC-JOURNEY-10, TC-JOURNEY-11.

## 5. Lỗi ghi nhận và hướng khắc phục

### BUG-JOURNEY-001 – Giá và liên kết Khám phá không thẳng hàng giữa các thẻ trải nghiệm

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Khu vực Khám phá theo cách riêng – Những miền văn hóa đang chờ bạn |
| Test Case liên quan | TC-JOURNEY-11 |
| Loại lỗi | UI / Layout |
| Mức độ nghiêm trọng đề xuất | Low |
| Mức ưu tiên đề xuất | P3 |
| Các bước tái hiện | Mở trang Hành trình, cuộn đến khu vực trải nghiệm gợi ý, quan sát dòng giá và liên kết Khám phá của bốn thẻ trên cùng một hàng. |
| Kết quả mong đợi | Các dòng giá và liên kết Khám phá được căn thẳng hàng theo chiều ngang giữa các thẻ. |
| Kết quả thực tế | Dòng giá và liên kết Khám phá của mỗi thẻ nằm ở cao độ khác nhau; ví dụ, giá 250.000đ/người của thẻ Bát Tràng cao hơn các thẻ bên cạnh. |
| Ảnh hưởng | Bố cục thiếu nhất quán, gây khó khăn khi người dùng quét nhanh thông tin giá và nhận diện vị trí CTA. Không ghi nhận lỗi điều hướng của CTA này. |
| Hướng khắc phục | Chuẩn hóa bố cục phần nội dung thẻ bằng Flexbox hoặc Grid. Có thể dùng flex-direction: column, cho phần nội dung co giãn và đặt margin-top: auto cho hàng chứa giá và CTA để hàng này nằm ở đáy thẻ. Duy trì cùng khoảng cách và chiều cao trong một hàng thẻ, đồng thời kiểm tra lại khi tên hoặc mô tả dài ngắn khác nhau. |
| Minh chứng | Hình 2 |

## 6. Kết luận

Trang Hành trình hiển thị các khu vực lập lịch trình và hành trình đề xuất; các CTA điều hướng đã kiểm tra hoạt động đúng. Cần điều chỉnh bố cục thẻ trải nghiệm gợi ý để dòng giá và liên kết Khám phá được căn thẳng hàng, bảo đảm sự nhất quán về giao diện. Sau khi chỉnh sửa, kiểm tra lại cách căn hàng với các thẻ có độ dài nội dung khác nhau.

**Người kiểm thử:** Ngân

# BÁO CÁO KIỂM THỬ TRANG ĐẶT TRẢI NGHIỆM (BOOKING PAGE) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-BOOKING-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Đặt trải nghiệm (Booking) |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 13/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu và phạm vi kiểm thử

- Kiểm tra hiển thị thông tin trải nghiệm, lịch tham gia, số lượng người tham gia và thông tin trước khi tham gia.
- Kiểm tra tương tác chọn ngày, khung giờ, tăng giảm số lượng khách và phản hồi của khu vực thông tin đặt trải nghiệm.
- Kiểm tra tính đồng bộ giữa lịch được chọn và thông tin số chỗ trống.
- Kiểm tra hiển thị chi phí, tổng tạm tính và các nút điều hướng, thêm vào giỏ hàng.

Phạm vi kiểm thử tập trung vào giao diện và các thao tác của người dùng trên trang Đặt trải nghiệm; không đánh giá giao dịch thanh toán thực tế.

## 3. Các trường hợp kiểm thử

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-BOOKING-01 | Hiển thị giao diện tổng thể | Mở trang Đặt trải nghiệm và quan sát từ đầu đến cuối. | Hiển thị đầy đủ thông tin trải nghiệm, lịch tham gia, số lượng khách, thông tin trước khi tham gia và tóm tắt đặt chỗ. | Các khu vực chính hiển thị đầy đủ. (Hình 1) |
| TC-BOOKING-02 | Hiển thị thông tin trải nghiệm | Quan sát thẻ thông tin trải nghiệm đã chọn. | Hiển thị ảnh, tên, loại hình, địa điểm, thời lượng, quy mô đoàn, điểm đánh giá và thông tin phù hợp. | Thông tin trải nghiệm Tự tay làm gốm ở Bát Tràng hiển thị đầy đủ. (Hình 1) |
| TC-BOOKING-03 | Chọn ngày tham gia | Mở ô ngày tham gia và chọn ngày khác. | Có thể thay đổi ngày tham gia trên giao diện. | Ô chọn ngày hoạt động; ngày được chọn thay đổi theo thao tác. (Hình 1, Hình 2) |
| TC-BOOKING-04 | Chọn khung giờ | Mở danh sách khung giờ và chọn một khung giờ khác. | Có thể chọn khung giờ tham gia. | Có thể thao tác lựa chọn khung giờ theo xác nhận kiểm thử. |
| TC-BOOKING-05 | Cập nhật số chỗ trống theo lịch | Thay đổi ngày tham gia, sau đó thay đổi khung giờ và quan sát thông báo số chỗ còn lại. | Thông tin số chỗ trống được cập nhật tương ứng với ngày và khung giờ được chọn, phản ánh số chỗ còn lại của lịch đó. | Thông tin số chỗ trống không cập nhật tương ứng khi thay đổi ngày và khung giờ. Hai ảnh đều hiển thị còn 6 chỗ ở khung 09:00–11:00 dù ngày khác nhau (15/12 và 18/12/2026). (Hình 1, Hình 2; BUG-BOOKING-001) |
| TC-BOOKING-06 | Tăng giảm số lượng người lớn | Nhấn nút cộng và trừ tại dòng Người lớn. | Số lượng người lớn thay đổi theo thao tác và được phản ánh trong tóm tắt đặt trải nghiệm. | Các nút tăng giảm số lượng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-BOOKING-07 | Tăng giảm số lượng trẻ em | Nhấn nút cộng và trừ tại dòng Trẻ em. | Số lượng trẻ em thay đổi theo thao tác. | Các nút tăng giảm số lượng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-BOOKING-08 | Hiển thị đơn giá theo đối tượng | Quan sát đơn giá người lớn và trẻ em. | Đơn giá được hiển thị riêng theo từng đối tượng. | Hiển thị 250.000đ/người lớn và 150.000đ/trẻ em đối với trải nghiệm đang chọn. (Hình 1) |
| TC-BOOKING-09 | Đồng bộ thông tin tóm tắt | Thay đổi ngày, khung giờ và số lượng khách; quan sát khu vực Trải nghiệm của bạn. | Ngày, khung giờ và số lượng khách trong tóm tắt tương ứng với thông tin đã chọn. | Các thông tin tóm tắt cập nhật bình thường theo xác nhận kiểm thử; ảnh thể hiện ngày 15/12/2026, khung 09:00–11:00 và 2 người lớn. (Hình 1) |
| TC-BOOKING-10 | Tính thành tiền và tổng tạm tính | Thay đổi số lượng khách và quan sát chi tiết hóa đơn. | Thành tiền từng đối tượng bằng đơn giá nhân số lượng; tổng tạm tính bằng tổng các khoản thành tiền. | Số tiền cập nhật theo số lượng khách theo xác nhận kiểm thử. Trong Hình 1: 2 × 250.000đ + 0 × 150.000đ = 500.000đ, khớp tổng tạm tính. |
| TC-BOOKING-11 | Hiển thị thông tin trước khi tham gia | Quan sát khu vực Thông tin trước khi tham gia. | Hiển thị địa điểm tập trung, các khoản bao gồm và chưa bao gồm, nội dung cần chuẩn bị, điều kiện tham gia và chính sách thay đổi. | Hiển thị đầy đủ sáu nhóm thông tin. (Hình 1) |
| TC-BOOKING-12 | Tương tác liên kết Xem trên bản đồ | Nhấn liên kết Xem trên bản đồ tại thông tin địa điểm tập trung. | Liên kết phản hồi và điều hướng phù hợp. | Chức năng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-BOOKING-13 | Tương tác nút Đặt ngay | Nhấn nút Đặt ngay với thông tin đã chọn hợp lệ. | Nút phản hồi và thực hiện điều hướng đến bước tiếp theo trong quy trình đặt trải nghiệm. | Tương tác và điều hướng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-BOOKING-14 | Tương tác nút Thêm vào giỏ hàng | Nhấn nút Thêm vào giỏ hàng với thông tin đã chọn. | Giao diện phản hồi phù hợp khi thêm trải nghiệm vào giỏ. | Chức năng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-BOOKING-15 | Điều hướng CTA cuối trang | Nhấn nút Tìm trải nghiệm của bạn. | Điều hướng đến khu vực khám phá trải nghiệm tương ứng. | CTA hoạt động bình thường theo xác nhận kiểm thử. |

## 4. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Đặt trải nghiệm**

![Giao diện tổng thể trang Booking](../images/test-evidence/journey/booking_t%E1%BB%95ng%20quan.jpeg)

Trang hiển thị thông tin trải nghiệm, ngày 15/12/2026, khung giờ 09:00–11:00, thông báo còn 6 chỗ, số lượng 2 người lớn và tổng tạm tính 500.000đ.

**Hình 2. Thông tin số chỗ trống khi thay đổi ngày tham gia**

![Thông tin số chỗ trống khi thay đổi ngày tham gia](../images/test-evidence/journey/booking_l%E1%BB%97i1.png)

Sau khi đổi ngày sang 18/12/2026, giao diện vẫn hiển thị thông báo “Còn 6 chỗ cho khung giờ đã chọn” ở khung giờ 09:00–11:00. Người kiểm thử ghi nhận tình trạng không cập nhật số chỗ trống khi thay đổi ngày và khung giờ. Hai ảnh minh họa việc thay đổi ngày; kết quả khi thay đổi khung giờ được ghi nhận theo xác nhận của người kiểm thử. Test Case liên quan: TC-BOOKING-05.

## 5. Lỗi ghi nhận và hướng khắc phục

### BUG-BOOKING-001 – Số chỗ trống không cập nhật theo ngày và khung giờ tham gia

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Trang Đặt trải nghiệm – khu vực Chọn lịch tham gia |
| Test Case liên quan | TC-BOOKING-05 |
| Loại lỗi | Functional / Data display |
| Mức độ nghiêm trọng đề xuất | High |
| Mức ưu tiên đề xuất | P1 |
| Các bước tái hiện | Mở trang Đặt trải nghiệm, chọn ngày và khung giờ, quan sát số chỗ trống. Thay đổi ngày và lần lượt lựa chọn các khung giờ khác, kiểm tra thông báo số chỗ còn lại. |
| Kết quả mong đợi | Số chỗ trống được cập nhật theo lịch tham gia đang chọn, không sử dụng một giá trị cố định cho mọi ngày và khung giờ. |
| Kết quả thực tế | Thông báo số chỗ còn lại không cập nhật tương ứng khi người dùng thay đổi ngày và khung giờ. Ảnh minh chứng cho thấy hai ngày khác nhau cùng hiển thị 6 chỗ tại khung 09:00–11:00. |
| Ảnh hưởng | Người dùng có thể hiểu sai khả năng đáp ứng chỗ của lịch tham gia, lựa chọn lịch hoặc số lượng khách không phù hợp, ảnh hưởng đến quá trình đặt trải nghiệm. |
| Hướng khắc phục | Rà soát luồng cập nhật dữ liệu số chỗ trống mỗi khi ngày hoặc khung giờ thay đổi. Hiển thị số chỗ còn lại tương ứng với trải nghiệm, ngày và khung giờ hiện tại. Trong thời gian chờ cập nhật, hiển thị thông báo đang tải; khi không có chỗ hoặc chưa xác định được số chỗ, thông báo rõ và không tiếp tục hiển thị giá trị cũ như thông tin đã xác nhận. |
| Kiểm thử lại | Thử các ngày và khung giờ có số chỗ còn lại khác nhau, lịch hết chỗ và trường hợp chuyển đổi liên tục. Xác nhận giao diện hiển thị đúng số chỗ của lựa chọn hiện tại. Các lịch khác nhau có thể có số chỗ bằng nhau nếu dữ liệu thực tế giống nhau. |
| Minh chứng | Hình 1, Hình 2 |

## 6. Kết luận

Trang Đặt trải nghiệm hiển thị đầy đủ thông tin cần thiết và các thao tác đã kiểm thử khác hoạt động bình thường. Vấn đề cần khắc phục là khả năng cập nhật thông tin số chỗ trống theo ngày và khung giờ tham gia. Sau khi điều chỉnh, cần kiểm thử lại việc cập nhật số chỗ với các lịch tham gia khác nhau để bảo đảm tính chính xác của thông tin hiển thị.

**Người kiểm thử:** Ngân
<<<<<<< HEAD
=======

# BÁO CÁO KIỂM THỬ TRANG THANH TOÁN (PAYMENT PAGE) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-PAYMENT-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Thanh toán (Payment) |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 13/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu và phạm vi kiểm thử

- Kiểm tra hiển thị tiến trình đặt trải nghiệm, phương thức thanh toán, mã ưu đãi và thông tin đơn hàng.
- Kiểm tra thao tác lựa chọn phương thức, áp dụng và gỡ mã ưu đãi, cập nhật tổng thanh toán, điều hướng và phản hồi xác nhận đặt chỗ.
- Kiểm tra luồng điều hướng VNPay và phản hồi giao diện đối với các phương thức còn lại.
- Kiểm tra tính dễ đọc của CTA trong popup và khả năng hiển thị trên Mobile (393 × 852 px).

Website hiện tích hợp cổng thanh toán VNPay. MoMo và chuyển khoản ngân hàng được triển khai dưới dạng mô phỏng; thanh toán tại địa điểm ghi nhận đặt chỗ và chờ thanh toán. Các phương thức này không được đánh giá như giao dịch trực tuyến đã hoàn tất. Phạm vi giới hạn ở hiển thị, tương tác và điều hướng trên Frontend.

## 3. Các trường hợp kiểm thử

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-PAYMENT-01 | Hiển thị giao diện tổng thể | Mở trang Thanh toán, quan sát các khu vực nội dung trên Desktop. | Hiển thị phương thức thanh toán, mã ưu đãi và thông tin đơn hàng. | Các khu vực chính hiển thị đầy đủ. (Hình 1) |
| TC-PAYMENT-02 | Hiển thị tiến trình đặt trải nghiệm | Quan sát thanh tiến trình đầu trang. | Hiển thị ba bước và làm rõ bước hiện tại. | Hiển thị Đặt trải nghiệm, Thanh toán, Hoàn tất; bước Thanh toán được đánh dấu. (Hình 1) |
| TC-PAYMENT-03 | Hiển thị phương thức thanh toán | Quan sát danh sách phương thức. | Hiển thị tên, mô tả và thành phần lựa chọn từng phương thức. | Hiển thị MoMo, VNPay QR, chuyển khoản ngân hàng và thanh toán tại địa điểm. (Hình 1) |
| TC-PAYMENT-04 | Lựa chọn phương thức thanh toán | Lần lượt chọn các phương thức trong danh sách. | Phương thức được chọn có dấu hiệu nhận biết rõ ràng và thay đổi theo thao tác. | Thao tác lựa chọn hoạt động bình thường theo xác nhận kiểm thử. (Hình 1 minh họa lựa chọn MoMo) |
| TC-PAYMENT-05 | Điều hướng thanh toán qua VNPay | Chọn VNPay QR và nhấn Xác nhận đặt chỗ. | Điều hướng đến cổng thanh toán VNPay đã tích hợp. | Luồng điều hướng hoạt động bình thường theo xác nhận của người kiểm thử. Không kết luận về kết quả giao dịch thực tế. |
| TC-PAYMENT-06 | Phản hồi khi chọn MoMo | Chọn MoMo và nhấn Xác nhận đặt chỗ. | Hiển thị phản hồi ghi nhận đặt chỗ theo luồng mô phỏng. | Popup Đã ghi nhận đặt chỗ hiển thị mã #NV00016, phương thức Ví điện tử MoMo và tổng thanh toán 930.000đ; nội dung thông báo chờ thanh toán. (Hình 2) |
| TC-PAYMENT-07 | Phản hồi khi chọn chuyển khoản ngân hàng | Chọn chuyển khoản ngân hàng và nhấn Xác nhận đặt chỗ. | Hiển thị phản hồi ghi nhận đặt chỗ theo luồng mô phỏng. | Phản hồi ghi nhận đặt chỗ hoạt động bình thường theo xác nhận kiểm thử. |
| TC-PAYMENT-08 | Phản hồi khi chọn thanh toán tại địa điểm | Chọn Thanh toán tại địa điểm và nhấn Xác nhận đặt chỗ. | Hiển thị thông báo ghi nhận đặt chỗ, chờ thanh toán tại địa điểm. | Popup hiển thị mã #NV00017, phương thức Thanh toán tại địa điểm và tổng thanh toán 930.000đ. (Hình 3) |
| TC-PAYMENT-09 | Hiển thị thông tin đơn hàng | Quan sát danh sách trải nghiệm và thông tin tóm tắt; kiểm tra với lịch đã chọn. | Hiển thị trải nghiệm, số lượng khách, chi phí và thông tin lịch tương ứng với lựa chọn. | Danh sách và thông tin tóm tắt hoạt động bình thường theo xác nhận kiểm thử. Hình 1 minh họa hai trải nghiệm, ba khách; ngày và giờ đang hiển thị Chưa chọn. |
| TC-PAYMENT-10 | Áp dụng mã ưu đãi hợp lệ | Nhập NETVIET10 và áp dụng mã. | Hiển thị thông báo áp dụng thành công và cập nhật khoản giảm giá. | Hiển thị thông báo áp dụng thành công NETVIET10 (giảm 10%) và khoản giảm 82.000đ trên tạm tính 820.000đ. (Hình 1) |
| TC-PAYMENT-11 | Gỡ mã ưu đãi | Sau khi áp dụng mã, nhấn Gỡ mã. | Mã được gỡ và tổng thanh toán được cập nhật tương ứng. | Thao tác gỡ mã và cập nhật tổng thanh toán hoạt động bình thường theo xác nhận kiểm thử. |
| TC-PAYMENT-12 | Nhập mã ưu đãi không hợp lệ | Nhập một mã không hợp lệ và thực hiện áp dụng. | Hiển thị phản hồi không áp dụng được mã, không giảm giá sai. | Giao diện phản hồi phù hợp theo xác nhận kiểm thử. |
| TC-PAYMENT-13 | Tính tổng thanh toán | Quan sát tạm tính, giảm giá, phí dịch vụ và tổng thanh toán sau khi áp dụng mã. | Tổng thanh toán bằng tạm tính trừ giảm giá cộng phí dịch vụ. | Hình 1 hiển thị 820.000đ − 82.000đ + 0đ = 738.000đ, khớp tổng thanh toán. |
| TC-PAYMENT-14 | Chỉnh sửa đơn hàng | Nhấn Chỉnh sửa tại khu vực Đơn hàng của bạn. | Điều hướng đến chức năng chỉnh sửa đơn hàng phù hợp. | Điều hướng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-PAYMENT-15 | Hiển thị popup ghi nhận đặt chỗ | Xác nhận đặt chỗ bằng phương thức không chuyển đến cổng thanh toán. | Popup hiển thị thông báo, mã đặt chỗ, phương thức và tổng thanh toán. | Các thông tin trên được hiển thị đầy đủ trong popup; thông báo ghi rõ chờ thanh toán. (Hình 2, Hình 3) |
| TC-PAYMENT-16 | Đóng popup | Nhấn nút Đóng trên popup. | Popup đóng và người dùng có thể tiếp tục thao tác trên giao diện. | Nút Đóng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-PAYMENT-17 | Điều hướng Xem trải nghiệm của tôi | Nhấn nút Xem trải nghiệm của tôi trên popup. | Điều hướng đến khu vực trải nghiệm của người dùng. | Điều hướng hoạt động bình thường theo xác nhận kiểm thử. |
| TC-PAYMENT-18 | Khả năng đọc nội dung CTA trong popup | Quan sát nút Xem trải nghiệm của tôi sau khi xác nhận đặt chỗ. | Màu chữ tương phản rõ ràng với màu nền nút. | Chữ màu tối trên nền xanh đậm, khó đọc. (Hình 2, Hình 3; BUG-PAYMENT-002) |
| TC-PAYMENT-19 | Responsive trên Mobile | Mở trang ở kích thước 393 × 852 px và quan sát bố cục. | Các thành phần nằm trong chiều rộng màn hình, nội dung và điều khiển không bị cắt ngang. | Header, tiến trình và khu vực phương thức thanh toán bị tràn hoặc cắt ở bên phải. (Hình 4; BUG-PAYMENT-001) |

## 4. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Thanh toán và áp dụng mã ưu đãi**

![Giao diện tổng thể trang Thanh toán](../images/test-evidence/payment/payment_fullpage.jpeg)

Giao diện hiển thị bốn phương thức, thông tin đơn hàng và mã NETVIET10 giảm 10%. Tổng thanh toán 738.000đ khớp với tạm tính 820.000đ, khoản giảm 82.000đ và phí dịch vụ 0đ. Ngày và khung giờ trong ảnh đang hiển thị Chưa chọn; không ghi nhận lỗi riêng từ hình ảnh này. Test Case liên quan: TC-PAYMENT-01 đến TC-PAYMENT-04, TC-PAYMENT-09, TC-PAYMENT-10, TC-PAYMENT-13.

**Hình 2. Popup ghi nhận đặt chỗ khi chọn MoMo (mô phỏng)**

![Popup ghi nhận đặt chỗ MoMo](../images/test-evidence/payment/thanh-toan-momo-mo-phong.png)

Popup hiển thị mã #NV00016, phương thức Ví điện tử MoMo, tổng thanh toán 930.000đ và thông báo chờ thanh toán. Nút Xem trải nghiệm của tôi có màu chữ tối trên nền xanh đậm. Test Case liên quan: TC-PAYMENT-06, TC-PAYMENT-15, TC-PAYMENT-18.

**Hình 3. Popup ghi nhận đặt chỗ khi chọn thanh toán tại địa điểm**

![Popup ghi nhận đặt chỗ tại địa điểm](../images/test-evidence/payment/thanh-toan-sau.png)

Popup hiển thị mã #NV00017, phương thức Thanh toán tại địa điểm, tổng thanh toán 930.000đ và thông báo chờ thanh toán. Lỗi tương phản màu chữ của CTA tiếp tục xuất hiện. Test Case liên quan: TC-PAYMENT-08, TC-PAYMENT-15, TC-PAYMENT-18.

**Hình 4. Giao diện Thanh toán bị cắt trên Mobile**

![Lỗi responsive Mobile](../images/test-evidence/payment/payment_responsive%20mobile.png)

Tại kích thước 393 × 852 px, một phần Header, tiến trình và khu vực phương thức thanh toán nằm ngoài vùng hiển thị bên phải màn hình. Test Case liên quan: TC-PAYMENT-19.

## 5. Lỗi ghi nhận và hướng khắc phục

### BUG-PAYMENT-001 – Giao diện bị tràn ngang trên Mobile

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Trang Thanh toán trên Mobile |
| Test Case liên quan | TC-PAYMENT-19 |
| Loại lỗi | Responsive / Layout |
| Mức độ nghiêm trọng đề xuất | High |
| Mức ưu tiên đề xuất | P1 |
| Các bước tái hiện | Mở payment.html, bật chế độ mô phỏng thiết bị di động, đặt viewport 393 × 852 px và quan sát khu vực đầu trang, tiến trình và phương thức thanh toán. |
| Kết quả mong đợi | Bố cục co giãn theo chiều rộng màn hình; nội dung và các điều khiển hiển thị đầy đủ, không tràn ngang. |
| Kết quả thực tế | Một phần Header, tiến trình và nội dung lựa chọn phương thức thanh toán bị cắt ở cạnh phải viewport. |
| Ảnh hưởng | Người dùng điện thoại khó quan sát thông tin và có thể gặp trở ngại khi thao tác đặt chỗ. |
| Hướng khắc phục | Rà soát media query và các phần tử có chiều rộng hoặc min-width cố định; chuyển bố cục hai cột sang một cột ở màn hình nhỏ, cho phép thanh tiến trình và nội dung xuống dòng, thiết lập max-width: 100% và box-sizing phù hợp. Xử lý nguyên nhân tràn ngang thay vì chỉ ẩn phần nội dung vượt khung. |
| Kiểm thử lại | Kiểm tra tại viewport 393 × 852 px và các chiều rộng Mobile khác; cuộn trang, chọn phương thức, thao tác mã ưu đãi và xác nhận đặt chỗ để bảo đảm nội dung không bị cắt. |
| Minh chứng | Hình 4 |

### BUG-PAYMENT-002 – Màu chữ CTA Xem trải nghiệm của tôi khó đọc

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Popup Đã ghi nhận đặt chỗ |
| Test Case liên quan | TC-PAYMENT-18 |
| Loại lỗi | UI / Accessibility |
| Mức độ nghiêm trọng đề xuất | Low |
| Mức ưu tiên đề xuất | P3 |
| Các bước tái hiện | Chọn MoMo hoặc Thanh toán tại địa điểm, nhấn Xác nhận đặt chỗ, quan sát nút Xem trải nghiệm của tôi trong popup. |
| Kết quả mong đợi | Nội dung chữ trên nút có độ tương phản phù hợp với nền xanh đậm và dễ đọc. |
| Kết quả thực tế | Chữ màu tối trên nền xanh đậm khiến nội dung CTA khó đọc ở cả hai popup minh họa. |
| Ảnh hưởng | Giảm khả năng nhận diện CTA và tính dễ sử dụng của giao diện. Không ghi nhận lỗi điều hướng của nút. |
| Hướng khắc phục | Sử dụng màu chữ trắng hoặc màu sáng phù hợp với nền nút; kiểm tra độ tương phản và duy trì khả năng đọc ở các trạng thái tương tác của nút. |
| Kiểm thử lại | Mở lại popup với các phương thức đã kiểm tra, xác nhận chữ dễ đọc và CTA vẫn điều hướng đúng. |
| Minh chứng | Hình 2, Hình 3 |

## 6. Kết luận

Trang Thanh toán hiển thị các thông tin cần thiết, hỗ trợ lựa chọn phương thức thanh toán, sử dụng mã ưu đãi, cập nhật chi phí và điều hướng theo các thao tác đã kiểm thử. VNPay là phương thức đã tích hợp cổng thanh toán; các phương thức còn lại ghi nhận đặt chỗ theo phạm vi triển khai hiện tại. Cần ưu tiên khắc phục bố cục bị tràn ngang trên Mobile và điều chỉnh độ tương phản màu chữ của CTA trong popup. Sau khi sửa, kiểm thử lại hai lỗi để bảo đảm khả năng sử dụng và tính nhất quán của giao diện.

**Người kiểm thử:** Ngân

# BÁO CÁO KIỂM THỬ CHI TIẾT TRANG TÀI KHOẢN (ACCOUNT DETAIL) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-ACCOUNT-DETAIL-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Thông tin cá nhân, Hành trình của tôi, Trải nghiệm của tôi, Voucher của tôi, Cài đặt tài khoản |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 13/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu và phạm vi kiểm thử

- Kiểm tra bố cục hồ sơ cá nhân, các trường thông tin và thành phần phục vụ chỉnh sửa hồ sơ.
- Kiểm tra hiển thị hành trình, trải nghiệm đã đặt hoặc đã tham gia, tiến độ, trạng thái và các nút xem chi tiết.
- Kiểm tra hiển thị danh sách voucher, điều kiện, thời hạn, các nhóm trạng thái và khả năng nhận diện CTA sử dụng voucher.
- Kiểm tra giao diện cập nhật mật khẩu, tùy chọn tài khoản cơ bản và rà soát các chức năng không thuộc phạm vi triển khai.

Báo cáo tập trung vào giao diện Desktop và các vấn đề tương tác, điều hướng đã được ghi nhận. Các trường hợp chỉ quan sát được từ ảnh minh chứng được mô tả ở mức hiển thị; không xác nhận thao tác lưu, đồng bộ dữ liệu, lọc, phân trang hoặc xử lý phía máy chủ nếu chưa có kết quả kiểm thử tương ứng. Không đánh giá responsive trong đợt kiểm thử này.

## 3. Các trường hợp kiểm thử

### 3.1. Thông tin cá nhân

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ACCOUNT-DETAIL-01 | Giao diện tổng thể | Mở mục Thông tin cá nhân và quan sát bố cục. | Hiển thị khu vực hồ sơ và menu tài khoản; mục hiện tại được nhận diện rõ. | Hiển thị hồ sơ và menu bên trái, mục Thông tin cá nhân được đánh dấu. (Hình 1) |
| TC-ACCOUNT-DETAIL-02 | Hiển thị các trường hồ sơ | Quan sát biểu mẫu thông tin cá nhân. | Có các trường họ tên, email, số điện thoại, ngày sinh, giới tính, tỉnh/thành phố và địa chỉ. | Các trường thông tin được hiển thị trên biểu mẫu. (Hình 1) |
| TC-ACCOUNT-DETAIL-03 | Thành phần chỉnh sửa hồ sơ | Quan sát khu vực ảnh đại diện, các ô nhập và nút lưu. | Có điều khiển phù hợp để thay ảnh, nhập/chọn thông tin và lưu thay đổi. | Hiển thị nút Thay ảnh đại diện, các điều khiển nhập/chọn và nút Lưu thay đổi; chưa xác nhận kết quả lưu. (Hình 1) |
| TC-ACCOUNT-DETAIL-04 | Căn chỉnh trường giới tính và tỉnh/thành phố | Quan sát đồng thời hai trường trên cùng hàng. | Hai điều khiển có chiều cao và vị trí căn chỉnh nhất quán. | Ô Giới tính nằm thấp hơn và có chiều cao khác ô Tỉnh / Thành phố. (Hình 6; BUG-ACCOUNT-DETAIL-001) |
| TC-ACCOUNT-DETAIL-05 | Thông tin giới hạn lưu tỉnh/thành phố | Quan sát chú thích bên dưới trường Tỉnh / Thành phố. | Nếu trường chỉ lưu cục bộ, giao diện thông báo rõ phạm vi lưu. | Có chú thích trường chỉ lưu trên trình duyệt, chưa đồng bộ với tài khoản. (Hình 1, Hình 6) |

### 3.2. Hành trình của tôi

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ACCOUNT-DETAIL-06 | Hiển thị danh sách hành trình | Mở mục Hành trình của tôi và quan sát các thẻ. | Hiển thị tên, địa điểm, thời lượng, ngày, số khách, giá và trạng thái hành trình. | Hiển thị các thẻ Hành trình Bát Tràng và Khám phá Sa Pa cùng thông tin tóm tắt. (Hình 2) |
| TC-ACCOUNT-DETAIL-07 | Hiển thị nhóm trạng thái | Quan sát các bộ lọc đầu danh sách. | Có các nhóm Tất cả, Sắp diễn ra, Đang trải nghiệm, Đã hoàn thành và số lượng tương ứng. | Hiển thị Tất cả (3), Sắp diễn ra (1), Đang trải nghiệm (1), Đã hoàn thành (1); chưa xác nhận thao tác lọc. (Hình 2) |
| TC-ACCOUNT-DETAIL-08 | Hiển thị lộ trình và tiến độ | Quan sát các điểm dừng, thời gian và nhãn trạng thái trong thẻ. | Hiển thị các hoạt động theo thứ tự, thời gian và tiến độ để người dùng theo dõi. | Các thẻ có lộ trình, danh sách điểm dừng và nhãn Đã lên lịch, Đã hoàn thành, Hôm nay, Sắp tới. (Hình 2) |
| TC-ACCOUNT-DETAIL-09 | Hiển thị điều khiển phân trang | Quan sát cuối danh sách hành trình. | Hiển thị trang hiện tại, số trang và các nút điều hướng khi có nhiều trang. | Hiển thị trang 1, trang 2 và các nút trước/sau; chưa xác nhận thao tác chuyển trang. (Hình 2) |
| TC-ACCOUNT-DETAIL-10 | Điều hướng Xem trải nghiệm | Nhấn nút Xem trải nghiệm của hành trình. | Điều hướng đến trang chi tiết đúng hành trình tương ứng. | Nút dẫn đến trang Khám phá thay vì trang chi tiết hành trình theo ghi nhận kiểm thử. (Hình 7; BUG-ACCOUNT-DETAIL-002) |

### 3.3. Trải nghiệm của tôi

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ACCOUNT-DETAIL-11 | Hiển thị danh sách trải nghiệm | Mở mục Trải nghiệm của tôi và quan sát danh sách. | Hiển thị trải nghiệm đã đặt/đã tham gia, ảnh, tên, ngày, số khách, giá, địa điểm và trạng thái. | Hiển thị ba trải nghiệm Bát Tràng, Hội An và Huế cùng thông tin tóm tắt. (Hình 3) |
| TC-ACCOUNT-DETAIL-12 | Hiển thị nhóm trạng thái trải nghiệm | Quan sát các bộ lọc và nhãn trạng thái. | Có nhóm Tất cả, Sắp diễn ra, Đang trải nghiệm, Đã hoàn thành, Đã hủy và số lượng tương ứng. | Hiển thị năm nhóm trạng thái, lần lượt có số lượng 3, 1, 0, 1, 1; chưa xác nhận thao tác lọc. (Hình 3) |
| TC-ACCOUNT-DETAIL-13 | Hiển thị thao tác cho trải nghiệm sắp diễn ra | Quan sát thẻ có trạng thái Sắp diễn ra. | Hiển thị điều khiển xem thông tin đặt chỗ và hủy đặt chỗ phù hợp. | Thẻ Bát Tràng có nút Xem chi tiết và Hủy đặt chỗ; chưa xác nhận thao tác hủy. (Hình 3) |
| TC-ACCOUNT-DETAIL-14 | Điều hướng Xem chi tiết | Nhấn Xem chi tiết tại thẻ trải nghiệm đã đặt hoặc đã tham gia. | Hiển thị chi tiết bản ghi đặt trải nghiệm của người dùng, gồm thông tin đặt chỗ và trạng thái tương ứng. | Nút dẫn lại trang chi tiết trải nghiệm chung, không phải chi tiết bản ghi đặt chỗ cá nhân theo ghi nhận kiểm thử. (Hình 8; BUG-ACCOUNT-DETAIL-003) |
| TC-ACCOUNT-DETAIL-15 | Hiển thị CTA đánh giá | Quan sát các thao tác trên thẻ trải nghiệm đã hoàn thành và đã hủy. | Có CTA Đánh giá cho trải nghiệm đủ điều kiện đánh giá; thao tác phải phù hợp với trạng thái. | Thẻ đã hoàn thành và đã hủy đang hiển thị nút Hỗ trợ; người kiểm thử đề nghị thay bằng CTA Đánh giá phù hợp. (Hình 8; BUG-ACCOUNT-DETAIL-003) |

### 3.4. Voucher của tôi

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ACCOUNT-DETAIL-16 | Hiển thị danh sách voucher | Mở mục Voucher của tôi và quan sát các thẻ. | Hiển thị ưu đãi, mã voucher, mô tả, trạng thái và số voucher hiện có. | Hiển thị bốn thẻ voucher với hai voucher chưa sử dụng; khu vực tổng quan hiển thị 02 voucher hiện có. (Hình 4) |
| TC-ACCOUNT-DETAIL-17 | Hiển thị nhóm trạng thái voucher | Quan sát các tab phía trên danh sách. | Có Tất cả, Chưa sử dụng, Đã sử dụng, Hết hạn và số lượng tương ứng. | Hiển thị lần lượt 4, 2, 1, 1; chưa xác nhận kết quả lọc khi chuyển tab. (Hình 4) |
| TC-ACCOUNT-DETAIL-18 | Hiển thị điều kiện và thời hạn | Quan sát thông tin trên từng thẻ voucher. | Hiển thị mức giảm, mã, điều kiện đơn tối thiểu, hạn dùng hoặc thời điểm sử dụng và nhãn trạng thái phù hợp. | Các thẻ hiển thị điều kiện đơn tối thiểu, hạn sử dụng hoặc ngày đã sử dụng; voucher đã dùng và hết hạn có thông báo tương ứng. (Hình 4) |
| TC-ACCOUNT-DETAIL-19 | Khả năng nhận diện CTA Sử dụng ngay | Quan sát nút trên voucher chưa sử dụng. | CTA có màu sắc, độ tương phản và trạng thái nhận diện rõ, phân biệt với voucher không còn hiệu lực. | Nút Sử dụng ngay có chữ màu nhạt và nền trắng, chưa nổi bật, dễ bị hiểu là nút vô hiệu hóa. (Hình 9; BUG-ACCOUNT-DETAIL-004) |

### 3.5. Cài đặt tài khoản

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-ACCOUNT-DETAIL-20 | Giao diện tổng thể cài đặt | Mở mục Cài đặt tài khoản. | Hiển thị các tùy chọn tài khoản cần thiết và mục hiện tại được đánh dấu. | Hiển thị giao diện cài đặt và menu tài khoản với mục hiện tại được đánh dấu. (Hình 5) |
| TC-ACCOUNT-DETAIL-21 | Hiển thị tùy chọn tài khoản và bảo mật | Quan sát khu vực Tài khoản & bảo mật, tài khoản liên kết. | Có điều khiển cập nhật hồ sơ, đổi mật khẩu; nếu liên kết tài khoản chỉ mô phỏng, cần ghi rõ. | Có nút Cập nhật hồ sơ, Đổi mật khẩu và chú thích Google/Facebook chưa xác thực OAuth; chưa xác nhận luồng đổi mật khẩu hoặc liên kết. (Hình 5) |
| TC-ACCOUNT-DETAIL-22 | Hiển thị tùy chọn cơ bản | Quan sát cài đặt thông báo, tùy chọn tài khoản và nút lưu. | Hiển thị công tắc thông báo, tùy chọn cá nhân hóa và điều khiển lưu cài đặt. | Hiển thị các công tắc, lựa chọn khu vực yêu thích và nút Lưu cài đặt; chưa xác nhận thao tác lưu. (Hình 5) |
| TC-ACCOUNT-DETAIL-23 | Rà soát tùy chọn Ngôn ngữ hiển thị | Quan sát khu vực Tài khoản & bảo mật. | Không hiển thị tùy chọn đổi ngôn ngữ nếu chức năng không thuộc phạm vi. | Vẫn hiển thị danh sách chọn Ngôn ngữ hiển thị, mặc dù chức năng không thuộc phạm vi theo ghi nhận kiểm thử. (Hình 10; BUG-ACCOUNT-DETAIL-005) |
| TC-ACCOUNT-DETAIL-24 | Rà soát khu vực Quyền riêng tư | Quan sát nhóm Quyền riêng tư. | Không hiển thị các tùy chọn quyền riêng tư ngoài phạm vi triển khai. | Vẫn hiển thị Hiển thị hồ sơ, Chia sẻ hành trình và Lịch sử hoạt động. (Hình 11; BUG-ACCOUNT-DETAIL-006) |
| TC-ACCOUNT-DETAIL-25 | Rà soát chức năng Xóa tài khoản | Quan sát khu vực Quản lý tài khoản. | Không hiển thị chức năng yêu cầu xóa tài khoản nếu không thuộc phạm vi. | Vẫn hiển thị nhóm Quản lý tài khoản, mục Xóa tài khoản và nút Yêu cầu xóa. (Hình 12; BUG-ACCOUNT-DETAIL-007) |

## 4. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Thông tin cá nhân**

![Giao diện trang Thông tin cá nhân](../images/test-evidence/account_detail/trang-thong-tin-ca-nhan.jpeg)

Hiển thị khu vực hồ sơ, ảnh đại diện, các trường thông tin và nút lưu. Test Case liên quan: TC-ACCOUNT-DETAIL-01 đến TC-ACCOUNT-DETAIL-05.

**Hình 2. Giao diện tổng thể trang Hành trình của tôi**

![Giao diện trang Hành trình của tôi](../images/test-evidence/account_detail/trang-hanh-trinh-cua-toi.jpeg)

Hiển thị nhóm trạng thái, danh sách hành trình, lộ trình, tiến độ và điều khiển phân trang. Test Case liên quan: TC-ACCOUNT-DETAIL-06 đến TC-ACCOUNT-DETAIL-10.

**Hình 3. Giao diện tổng thể trang Trải nghiệm của tôi**

![Giao diện trang Trải nghiệm của tôi](../images/test-evidence/account_detail/trang-trai-nghiem-cua-toi.jpeg)

Hiển thị ba trải nghiệm với trạng thái và các CTA tương ứng. Test Case liên quan: TC-ACCOUNT-DETAIL-11 đến TC-ACCOUNT-DETAIL-15.

**Hình 4. Giao diện tổng thể trang Voucher của tôi**

![Giao diện trang Voucher của tôi](../images/test-evidence/account_detail/trang-voucher-cua-toi.jpeg)

Hiển thị các nhóm voucher, mức giảm, mã, điều kiện, hạn dùng và trạng thái. Test Case liên quan: TC-ACCOUNT-DETAIL-16 đến TC-ACCOUNT-DETAIL-19.

**Hình 5. Giao diện tổng thể trang Cài đặt tài khoản**

![Giao diện trang Cài đặt tài khoản](../images/test-evidence/account_detail/trang-cai-dat-tai-khoan.jpeg)

Hiển thị khu vực bảo mật, liên kết tài khoản mô phỏng, thông báo, tùy chọn và các nhóm chức năng cần rà soát phạm vi. Test Case liên quan: TC-ACCOUNT-DETAIL-20 đến TC-ACCOUNT-DETAIL-25.

**Hình 6. Ô Giới tính và Tỉnh / Thành phố bị lệch**

![Lỗi căn chỉnh trường giới tính và tỉnh thành phố](../images/test-evidence/account_detail/Loi-1.png)

Hai điều khiển trên cùng một hàng không đồng nhất về vị trí và chiều cao. Test Case liên quan: TC-ACCOUNT-DETAIL-04.

**Hình 7. Nút Xem trải nghiệm trên hành trình**

![Nút Xem trải nghiệm cần điều chỉnh đích điều hướng](../images/test-evidence/account_detail/Loi-2.png)

Ảnh xác định nút Xem trải nghiệm tại hành trình đã hoàn thành. Người kiểm thử ghi nhận nút dẫn sang trang Khám phá thay vì trang chi tiết hành trình. Test Case liên quan: TC-ACCOUNT-DETAIL-10.

**Hình 8. Nút Xem chi tiết và Hỗ trợ tại Trải nghiệm của tôi**

![Các CTA trên thẻ trải nghiệm](../images/test-evidence/account_detail/Loi-3.png)

Hai thẻ đã hoàn thành và đã hủy đều có nút Xem chi tiết, Hỗ trợ. Người kiểm thử ghi nhận đích đến của Xem chi tiết không phù hợp và đề nghị điều chỉnh CTA đánh giá. Test Case liên quan: TC-ACCOUNT-DETAIL-14, TC-ACCOUNT-DETAIL-15.

**Hình 9. Nút Sử dụng ngay chưa nổi bật**

![Lỗi màu sắc CTA voucher](../images/test-evidence/account_detail/Loi-4.png)

Nút sử dụng chữ màu nhạt trên nền trắng, làm giảm khả năng nhận diện. Test Case liên quan: TC-ACCOUNT-DETAIL-19.

**Hình 10. Tùy chọn Ngôn ngữ hiển thị ngoài phạm vi**

![Tùy chọn Ngôn ngữ hiển thị](../images/test-evidence/account_detail/Loi-5.png)

Giao diện còn hiển thị điều khiển chọn ngôn ngữ; đề nghị loại bỏ khỏi phạm vi giao diện hiện tại. Test Case liên quan: TC-ACCOUNT-DETAIL-23.

**Hình 11. Nhóm Quyền riêng tư ngoài phạm vi**

![Nhóm Quyền riêng tư](../images/test-evidence/account_detail/Loi-6.png)

Giao diện còn hiển thị các tùy chọn hồ sơ công khai, chia sẻ hành trình và lịch sử hoạt động; đề nghị loại bỏ nhóm này. Test Case liên quan: TC-ACCOUNT-DETAIL-24.

**Hình 12. Chức năng Xóa tài khoản ngoài phạm vi**

![Khu vực Quản lý tài khoản và Xóa tài khoản](../images/test-evidence/account_detail/Loi-7.png)

Giao diện còn hiển thị chức năng yêu cầu xóa tài khoản; đề nghị loại bỏ khỏi giao diện hiện tại. Test Case liên quan: TC-ACCOUNT-DETAIL-25.

## 5. Lỗi ghi nhận và hướng khắc phục

Các mã 001–004 là vấn đề giao diện, điều hướng hoặc thiết kế tương tác. Các mã 005–007 là điểm không phù hợp về phạm vi giao diện, không phải kết luận chức năng phía máy chủ bị lỗi. Mức độ và mức ưu tiên bên dưới là đề xuất xử lý.

### BUG-ACCOUNT-DETAIL-001 – Ô Giới tính và Tỉnh / Thành phố bị lệch

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Thông tin cá nhân – hàng Giới tính và Tỉnh / Thành phố |
| Test Case liên quan | TC-ACCOUNT-DETAIL-04 |
| Loại lỗi | UI / Layout |
| Mức độ nghiêm trọng đề xuất | Low |
| Mức ưu tiên đề xuất | P3 |
| Các bước tái hiện | Mở mục Thông tin cá nhân, quan sát hai điều khiển trên cùng một hàng. |
| Kết quả mong đợi | Nhãn và điều khiển căn chỉnh nhất quán, chiều cao ô nhập/chọn đồng đều. |
| Kết quả thực tế | Ô Giới tính thấp hơn và cao hơn về kích thước so với ô Tỉnh / Thành phố. |
| Ảnh hưởng | Giảm tính nhất quán và thẩm mỹ của biểu mẫu. |
| Hướng khắc phục | Căn các nhóm trường theo mép trên bằng grid hoặc flex; thống nhất chiều cao điều khiển, khoảng cách nhãn và ô nhập. Đặt chú thích dưới trường Tỉnh / Thành phố mà không làm lệch hàng điều khiển. |
| Kiểm thử lại | Quan sát hai trường sau khi chỉnh CSS, kiểm tra nhãn, mép trên và chiều cao của ô chọn/ô nhập. |
| Minh chứng | Hình 6 |

### BUG-ACCOUNT-DETAIL-002 – Nút Xem trải nghiệm điều hướng sai trang

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Hành trình của tôi – CTA Xem trải nghiệm |
| Test Case liên quan | TC-ACCOUNT-DETAIL-10 |
| Loại lỗi | Functional / Navigation |
| Mức độ nghiêm trọng đề xuất | Medium |
| Mức ưu tiên đề xuất | P2 |
| Các bước tái hiện | Mở Hành trình của tôi, nhấn Xem trải nghiệm tại hành trình cần xem. |
| Kết quả mong đợi | Điều hướng đến trang chi tiết của đúng hành trình đã chọn. |
| Kết quả thực tế | Điều hướng sang trang Khám phá theo ghi nhận kiểm thử. |
| Ảnh hưởng | Người dùng không truy cập trực tiếp được thông tin chi tiết hành trình từ danh sách cá nhân. |
| Hướng khắc phục | Sửa đích liên kết hoặc sự kiện điều hướng, truyền đúng mã hành trình tương ứng với thẻ; sử dụng trang chi tiết hành trình theo cấu trúc dự án. |
| Kiểm thử lại | Nhấn CTA trên các hành trình khác nhau, xác nhận đích đến và nội dung tương ứng với hành trình đã chọn. |
| Minh chứng | Hình 7 (vị trí CTA; đích điều hướng theo ghi nhận của người kiểm thử) |

### BUG-ACCOUNT-DETAIL-003 – CTA xem chi tiết và đánh giá trải nghiệm chưa phù hợp

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Trải nghiệm của tôi – các nút Xem chi tiết và Hỗ trợ |
| Test Case liên quan | TC-ACCOUNT-DETAIL-14, TC-ACCOUNT-DETAIL-15 |
| Loại lỗi | Functional / Navigation; UI / UX |
| Mức độ nghiêm trọng đề xuất | Medium |
| Mức ưu tiên đề xuất | P2 |
| Các bước tái hiện | Mở Trải nghiệm của tôi, nhấn Xem chi tiết và quan sát CTA trên thẻ đã hoàn thành, đã hủy. |
| Kết quả mong đợi | Xem chi tiết mở thông tin bản ghi đặt trải nghiệm cá nhân tương ứng; CTA Đánh giá xuất hiện với trải nghiệm đủ điều kiện đánh giá. |
| Kết quả thực tế | Xem chi tiết dẫn lại trang chi tiết trải nghiệm chung; thẻ đã hoàn thành và đã hủy hiển thị Hỗ trợ thay vì CTA đánh giá theo yêu cầu điều chỉnh của người kiểm thử. |
| Ảnh hưởng | Người dùng khó xem thông tin đặt chỗ riêng của mình; thao tác đánh giá sau trải nghiệm chưa được thể hiện phù hợp. |
| Hướng khắc phục | Điều hướng Xem chi tiết đến thông tin bản ghi đặt trải nghiệm, dùng đúng mã đặt chỗ. Đổi Hỗ trợ thành Đánh giá đối với trải nghiệm đã hoàn thành và đủ điều kiện; đề xuất không cho đánh giá trải nghiệm đã hủy, trừ khi có quy định khác. |
| Kiểm thử lại | Mở chi tiết các bản ghi có trạng thái khác nhau, xác nhận đúng thông tin đặt chỗ; kiểm tra CTA đánh giá theo trạng thái được thống nhất. |
| Minh chứng | Hình 8 (vị trí CTA; đích điều hướng theo ghi nhận của người kiểm thử) |

### BUG-ACCOUNT-DETAIL-004 – CTA Sử dụng ngay chưa nổi bật

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Voucher của tôi – voucher chưa sử dụng |
| Test Case liên quan | TC-ACCOUNT-DETAIL-19 |
| Loại lỗi | UI / UX |
| Mức độ nghiêm trọng đề xuất | Low |
| Mức ưu tiên đề xuất | P3 |
| Các bước tái hiện | Mở Voucher của tôi, quan sát nút Sử dụng ngay trên voucher chưa sử dụng. |
| Kết quả mong đợi | CTA có độ tương phản và màu sắc rõ, nhận diện được là thao tác khả dụng. |
| Kết quả thực tế | Chữ nhạt trên nền trắng, CTA chưa nổi bật và dễ bị hiểu là nút bị vô hiệu hóa. |
| Ảnh hưởng | Người dùng khó nhận biết hành động sử dụng voucher. |
| Hướng khắc phục | Áp dụng màu CTA chủ đạo của website hoặc phối màu có độ tương phản phù hợp; phân biệt rõ trạng thái khả dụng và không khả dụng. |
| Kiểm thử lại | Quan sát CTA trên voucher chưa sử dụng và đối chiếu với voucher đã sử dụng, hết hạn; kiểm tra các trạng thái tương tác của nút. |
| Minh chứng | Hình 9 |

### BUG-ACCOUNT-DETAIL-005 – Tùy chọn Ngôn ngữ hiển thị ngoài phạm vi

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Cài đặt tài khoản – Tài khoản & bảo mật |
| Test Case liên quan | TC-ACCOUNT-DETAIL-23 |
| Loại lỗi | Scope / UI |
| Mức độ nghiêm trọng đề xuất | Low |
| Mức ưu tiên đề xuất | P3 |
| Các bước tái hiện | Mở Cài đặt tài khoản và quan sát tùy chọn Ngôn ngữ hiển thị. |
| Kết quả mong đợi | Không hiển thị chức năng đổi ngôn ngữ ngoài phạm vi. |
| Kết quả thực tế | Có nhãn Ngôn ngữ hiển thị và danh sách chọn Tiếng Việt. |
| Ảnh hưởng | Gây kỳ vọng về khả năng thay đổi ngôn ngữ chưa thuộc phạm vi triển khai. |
| Hướng khắc phục | Loại bỏ cả nhãn, mô tả và danh sách chọn ngôn ngữ khỏi giao diện hiện tại; điều chỉnh khoảng cách các mục còn lại. |
| Kiểm thử lại | Xác nhận mục Ngôn ngữ hiển thị không còn xuất hiện và bố cục các tùy chọn bảo mật vẫn nhất quán. |
| Minh chứng | Hình 10 |

### BUG-ACCOUNT-DETAIL-006 – Nhóm Quyền riêng tư ngoài phạm vi

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Cài đặt tài khoản – Quyền riêng tư |
| Test Case liên quan | TC-ACCOUNT-DETAIL-24 |
| Loại lỗi | Scope / UI |
| Mức độ nghiêm trọng đề xuất | Medium |
| Mức ưu tiên đề xuất | P2 |
| Các bước tái hiện | Mở Cài đặt tài khoản và quan sát nhóm Quyền riêng tư. |
| Kết quả mong đợi | Không hiển thị nhóm chức năng quyền riêng tư ngoài phạm vi. |
| Kết quả thực tế | Có các công tắc Hiển thị hồ sơ, Chia sẻ hành trình và nút Xem cài đặt tại Lịch sử hoạt động. |
| Ảnh hưởng | Có thể khiến người dùng kỳ vọng các tùy chọn quyền riêng tư có hiệu lực trong khi chưa thuộc phạm vi triển khai. |
| Hướng khắc phục | Loại bỏ toàn bộ nhóm Quyền riêng tư cùng các điều khiển liên quan khỏi giao diện hiện tại, không thay đổi các tùy chọn cơ bản thuộc phạm vi. |
| Kiểm thử lại | Xác nhận nhóm không còn xuất hiện, các khu vực cài đặt còn lại hiển thị đúng và không để khoảng trống bất thường. |
| Minh chứng | Hình 11 |

### BUG-ACCOUNT-DETAIL-007 – Chức năng Xóa tài khoản ngoài phạm vi

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Cài đặt tài khoản – Quản lý tài khoản |
| Test Case liên quan | TC-ACCOUNT-DETAIL-25 |
| Loại lỗi | Scope / UI |
| Mức độ nghiêm trọng đề xuất | Medium |
| Mức ưu tiên đề xuất | P2 |
| Các bước tái hiện | Mở Cài đặt tài khoản, quan sát nhóm Quản lý tài khoản và nút Yêu cầu xóa; không thực hiện xóa tài khoản. |
| Kết quả mong đợi | Không hiển thị chức năng yêu cầu xóa tài khoản ngoài phạm vi. |
| Kết quả thực tế | Có nhóm Quản lý tài khoản, nội dung Xóa tài khoản và nút Yêu cầu xóa. |
| Ảnh hưởng | Tạo kỳ vọng về một thao tác tác động đến tài khoản và dữ liệu chưa thuộc phạm vi triển khai. |
| Hướng khắc phục | Loại bỏ khu vực Quản lý tài khoản chứa chức năng xóa và CTA Yêu cầu xóa khỏi giao diện hiện tại. Giữ nguyên nút Lưu cài đặt cho các tùy chọn còn lại. |
| Kiểm thử lại | Xác nhận chức năng yêu cầu xóa không còn hiển thị, nút Lưu cài đặt và các khu vực thuộc phạm vi vẫn được bố trí phù hợp. |
| Minh chứng | Hình 12 |

## 6. Kết luận

Năm khu vực chi tiết của trang Tài khoản đã hiển thị các thành phần chính phục vụ quản lý hồ sơ, theo dõi hành trình và trải nghiệm, quản lý voucher và cài đặt tài khoản. Đợt kiểm thử ghi nhận bốn nhóm vấn đề về căn chỉnh, điều hướng và nhận diện CTA, cùng ba nhóm chức năng ngoài phạm vi cần loại bỏ. Cần ưu tiên sửa điều hướng tại Hành trình của tôi và Trải nghiệm của tôi, rà soát CTA theo trạng thái và loại bỏ các nhóm cài đặt ngoài phạm vi. Sau khi điều chỉnh, kiểm thử lại bảy vấn đề theo các trường hợp tương ứng; các thao tác chưa được xác nhận trong đợt này cần được kiểm tra trực tiếp trước khi kết luận hoạt động ổn định.

**Người kiểm thử:** Ngân

# BÁO CÁO KIỂM THỬ CHI TIẾT TRANG ĐÁNH GIÁ TRẢI NGHIỆM (REVIEW) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-REVIEW-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Đánh giá trải nghiệm (Review) |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 13/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu và phạm vi kiểm thử

- Kiểm tra bố cục trang đánh giá và thông tin trải nghiệm của người dùng.
- Kiểm tra khả năng lựa chọn, thay đổi điểm đánh giá tổng thể và đánh giá theo từng tiêu chí.
- Kiểm tra thao tác nhập cảm nhận, chia sẻ khoảnh khắc văn hóa và thông báo xác thực biểu mẫu.
- Kiểm tra chức năng thêm hình ảnh, hiển thị ảnh xem trước và tùy chọn công khai tên người đánh giá.
- Kiểm tra thao tác gửi và hủy đánh giá trên giao diện.

Báo cáo tập trung vào giao diện Desktop và các chức năng tương tác thông thường. Kết quả được tổng hợp theo xác nhận của người kiểm thử rằng các chức năng hoạt động ổn định. Không mở rộng kết luận sang kiểm thử responsive, dữ liệu biên, phân quyền hoặc xử lý dữ liệu phía máy chủ.

## 3. Các trường hợp kiểm thử

### 3.1. Giao diện và thông tin trải nghiệm

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-REVIEW-01 | Giao diện tổng thể | Mở trang Đánh giá trải nghiệm và quan sát bố cục. | Hiển thị tiêu đề, thẻ thông tin trải nghiệm, biểu mẫu đánh giá và các nút thao tác. | Các khu vực hiển thị đầy đủ, bố cục rõ ràng. (Hình 1) |
| TC-REVIEW-02 | Hiển thị thông tin trải nghiệm | Quan sát thẻ thông tin bên trái biểu mẫu. | Hiển thị ảnh, tên, địa điểm, thời lượng, ngày tham gia, số lượng khách và trạng thái trải nghiệm. | Thẻ Tự tay làm gốm ở Bát Tràng hiển thị đầy đủ các thông tin và nhãn Đã hoàn thành. (Hình 1) |
| TC-REVIEW-03 | Hiển thị các thành phần biểu mẫu | Quan sát các mục đánh giá và hướng dẫn nhập liệu. | Phân biệt rõ trường bắt buộc và tùy chọn, có hướng dẫn tương ứng. | Hiển thị năm mục đánh giá, dấu sao tại các trường bắt buộc và chú thích tại các trường tùy chọn. (Hình 1) |

### 3.2. Đánh giá tổng thể và đánh giá chi tiết

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-REVIEW-04 | Điều chỉnh đánh giá tổng thể | Chọn và thay đổi mức sao tại mục Đánh giá tổng thể. | Số sao được cập nhật theo lựa chọn của người dùng. | Điều chỉnh mức sao thành công; giao diện phản ánh mức đánh giá đã chọn. (Hình 1) |
| TC-REVIEW-05 | Hiển thị mức độ hài lòng | Quan sát nhãn bên cạnh cụm sao đánh giá tổng thể. | Nhãn thể hiện mức độ hài lòng tương ứng với điểm đánh giá. | Hiển thị mức 3 sao kèm nhãn Bình thường. (Hình 1) |
| TC-REVIEW-06 | Đánh giá chất lượng hướng dẫn | Chọn và thay đổi số sao tại tiêu chí Chất lượng hướng dẫn. | Điểm đánh giá thay đổi theo lựa chọn. | Có thể lựa chọn và điều chỉnh điểm đánh giá. (Hình 1) |
| TC-REVIEW-07 | Đánh giá giá trị văn hóa | Chọn và thay đổi số sao tại tiêu chí Giá trị văn hóa. | Điểm đánh giá thay đổi theo lựa chọn. | Có thể lựa chọn và điều chỉnh điểm đánh giá. (Hình 1) |
| TC-REVIEW-08 | Đánh giá tổ chức trải nghiệm | Chọn và thay đổi số sao tại tiêu chí Tổ chức trải nghiệm. | Điểm đánh giá thay đổi theo lựa chọn. | Có thể lựa chọn và điều chỉnh điểm đánh giá. (Hình 1) |
| TC-REVIEW-09 | Đánh giá mức độ tương xứng với chi phí | Chọn và thay đổi số sao tại tiêu chí Mức độ tương xứng với chi phí. | Điểm đánh giá thay đổi theo lựa chọn. | Có thể lựa chọn và điều chỉnh điểm đánh giá. (Hình 1) |

### 3.3. Nhập nội dung đánh giá

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-REVIEW-10 | Nhập chia sẻ cảm nhận | Nhập và chỉnh sửa nội dung tại mục Chia sẻ cảm nhận. | Cho phép nhập và chỉnh sửa nội dung đánh giá trên giao diện. | Ô nhập cảm nhận hoạt động bình thường theo ghi nhận kiểm thử. (Hình 1) |
| TC-REVIEW-11 | Hiển thị cảnh báo trường bắt buộc | Để trống mục Chia sẻ cảm nhận và quan sát thông báo xác thực. | Hiển thị thông báo hướng dẫn bổ sung cảm nhận trước khi gửi. | Hiển thị cảnh báo màu đỏ: “Vui lòng nhập cảm nhận của bạn ở mục 3 trước khi gửi.” (Hình 1) |
| TC-REVIEW-12 | Nhập khoảnh khắc văn hóa đáng nhớ | Nhập và chỉnh sửa nội dung tại mục Khoảnh khắc văn hóa đáng nhớ. | Cho phép chia sẻ nội dung bổ sung; trường được thể hiện là tùy chọn. | Ô nhập hoạt động bình thường và có chú thích tùy chọn. (Hình 1) |
| TC-REVIEW-13 | Hiển thị giới hạn ký tự | Quan sát bộ đếm ký tự dưới hai ô nhập nội dung. | Hiển thị số ký tự và giới hạn 1.000 ký tự cho mỗi ô. | Cả hai ô hiển thị bộ đếm 0/1.000 khi chưa nhập nội dung. (Hình 1) |

### 3.4. Hình ảnh và tùy chọn công khai

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-REVIEW-14 | Thêm hình ảnh trải nghiệm | Nhấn khu vực thêm ảnh và chọn ảnh từ thiết bị. | Cho phép thêm hình ảnh hợp lệ vào biểu mẫu đánh giá. | Thêm hình ảnh thành công theo xác nhận của người kiểm thử. (Hình 1) |
| TC-REVIEW-15 | Hiển thị ảnh xem trước | Quan sát khu vực hình ảnh sau khi thêm ảnh. | Các hình ảnh đã chọn được hiển thị để người dùng kiểm tra trước khi gửi. | Hiển thị ba ảnh xem trước với nhãn ảnh_01, ảnh_02 và ảnh_03. (Hình 1) |
| TC-REVIEW-16 | Hiển thị hướng dẫn thêm ảnh | Quan sát vùng tải ảnh. | Hiển thị cách thêm ảnh, số lượng tối đa, định dạng và giới hạn dung lượng. | Hiển thị hướng dẫn kéo thả hoặc chọn từ thiết bị, tối đa 5 ảnh, định dạng JPG, PNG, WebP và dung lượng dưới 5 MB/ảnh. (Hình 1) |
| TC-REVIEW-17 | Tùy chọn hiển thị tên công khai | Chọn và bỏ chọn ô Hiển thị đánh giá công khai với tên của tôi. | Cho phép thay đổi trạng thái lựa chọn trên biểu mẫu. | Tùy chọn hoạt động bình thường trên giao diện theo ghi nhận kiểm thử. (Hình 1) |

### 3.5. Thao tác gửi và hủy đánh giá

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-REVIEW-18 | Thao tác gửi đánh giá | Chọn mức sao, nhập cảm nhận hợp lệ và nhấn Gửi đánh giá. | Biểu mẫu cho phép thực hiện thao tác gửi khi đáp ứng các yêu cầu bắt buộc. | Thao tác gửi đánh giá hoạt động bình thường trên giao diện theo xác nhận chung của người kiểm thử. (Hình 1) |
| TC-REVIEW-19 | Thao tác hủy đánh giá | Nhấn nút Hủy trên biểu mẫu. | Cho phép người dùng hủy thao tác đánh giá. | Nút Hủy hoạt động bình thường theo xác nhận chung của người kiểm thử. (Hình 1) |

## 4. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Đánh giá trải nghiệm**

![Giao diện tổng thể trang Đánh giá trải nghiệm](../images/test-evidence/review/review%20t%E1%BB%95ng%20quan.jpeg)

Giao diện hiển thị thông tin trải nghiệm, đánh giá tổng thể, bốn tiêu chí đánh giá chi tiết, các ô nhập nội dung, ba hình ảnh xem trước, tùy chọn công khai tên và các nút Hủy, Gửi đánh giá. Thông báo yêu cầu nhập cảm nhận cũng được thể hiện trên giao diện. Test Case liên quan: TC-REVIEW-01 đến TC-REVIEW-19. Hình ảnh minh chứng cho trạng thái giao diện; kết quả tương tác được tổng hợp từ ghi nhận của người kiểm thử.

## 5. Lỗi ghi nhận và hướng khắc phục

Không ghi nhận lỗi giao diện hoặc lỗi chức năng trong phạm vi kiểm thử. Các thành phần hiển thị và thao tác tương tác được người kiểm thử xác nhận hoạt động ổn định, đặc biệt là điều chỉnh điểm đánh giá và thêm hình ảnh. Không phát sinh mã BUG hoặc yêu cầu khắc phục trong đợt kiểm thử này.

## 6. Kết luận

| **Tiêu chí** | **Kết quả** |
| --- | --- |
| Tổng số Test Case | 19 |
| PASS | 19 |
| FAIL | 0 |
| Tỷ lệ đạt trong phạm vi báo cáo | 100% |
| Số lỗi ghi nhận | 0 |

Trang Đánh giá trải nghiệm đáp ứng các yêu cầu hiển thị và tương tác trên giao diện trong phạm vi kiểm thử. Người dùng có thể điều chỉnh điểm đánh giá tổng thể và chi tiết, nhập nội dung, thêm hình ảnh và thực hiện các thao tác trên biểu mẫu. Kết quả 19/19 Test Case đạt được tổng hợp từ xác nhận của người kiểm thử, không phát hiện lỗi cần chuyển cho Frontend xử lý trong đợt này. Kết luận giới hạn ở phạm vi kiểm thử giao diện nêu trên.

**Người kiểm thử:** Ngân

# BÁO CÁO KIỂM THỬ CHI TIẾT HÀNH TRÌNH VÀ NHẬT KÝ HÀNH TRÌNH (JOURNEY DETAIL & JOURNEY DIARY) – FRONTEND

## 1. Thông tin kiểm thử

| **Nội dung** | **Chi tiết** |
| --- | --- |
| Mã báo cáo | TEST-JOURNEY-DETAIL-001 |
| Dự án | Nét Việt – Trải nghiệm văn hóa bản địa Việt Nam |
| Trang kiểm thử | Chi tiết hành trình, Thông tin hành trình, Nhật ký hành trình |
| Người kiểm thử | Ngân |
| Ngày kiểm thử | 14/12/2026 |
| Phương pháp | Kiểm thử thủ công trên giao diện (Manual Frontend Testing) |

## 2. Mục tiêu và phạm vi kiểm thử

- Kiểm tra danh sách trải nghiệm trong hành trình, thứ tự tham quan, thời gian, địa điểm, trạng thái và tiến độ check-in.
- Kiểm tra hiển thị bản đồ tham khảo, chi phí dự kiến theo hạng mục, tổng ngân sách và thông tin chuẩn bị hành trình.
- Kiểm tra điều hướng giữa Chi tiết hành trình, Thông tin hành trình, Nhật ký hành trình và Giải mã văn hóa.
- Kiểm tra hiển thị nhật ký theo từng hành trình, các thành phần tạo/chỉnh sửa nội dung và tải ảnh kỷ niệm.
- Kiểm tra bố cục biểu mẫu chỉnh sửa và chức năng in sổ nhật ký PDF.

Báo cáo tập trung vào giao diện Desktop. Các thao tác điều hướng được ghi nhận đạt theo xác nhận của người kiểm thử. Các trường hợp quan sát giao diện được đánh giá theo tiêu chí hiển thị tương ứng, không đồng nghĩa với việc xác nhận lưu nội dung, tải ảnh thành công, đồng bộ dữ liệu hoặc xử lý phía máy chủ. Đợt kiểm thử ghi nhận ba vấn đề cụ thể liên quan đến chỉnh sửa nhật ký và in PDF. Không đánh giá responsive trong phạm vi báo cáo này.

## 3. Các trường hợp kiểm thử


### 3.1. Chi tiết hành trình

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-JOURNEY-DETAIL-01 | Giao diện tổng thể | Mở trang Chi tiết hành trình, quan sát phần đầu trang và các khu vực nội dung. | Hiển thị tên, ảnh, thông tin tóm tắt hành trình và hai nút chuyển nội dung. | PASS – Hiển thị hành trình Sapa – Theo dấu những mùa vàng, địa điểm, ngày, thời lượng, số người và hai nút chuyển nội dung. (Hình 1, 2) |
| TC-JOURNEY-DETAIL-02 | Chuyển giữa Chi tiết và Thông tin hành trình | Lần lượt nhấn Chi tiết hành trình và Thông tin hành trình. | Hiển thị đúng nội dung tương ứng và nhận diện được mục đang chọn. | PASS – Điều hướng đúng nội dung, nút đang chọn được tô màu chủ đạo. (Hình 1, 2) |
| TC-JOURNEY-DETAIL-03 | Hiển thị tiến độ check-in | Quan sát thẻ tổng quan hành trình. | Hiển thị số điểm đã check-in, tổng số điểm và thanh tiến độ tương ứng. | PASS – Hiển thị 3/4 điểm đã check-in cùng thanh tiến độ tương ứng. (Hình 1, 2) |
| TC-JOURNEY-DETAIL-04 | Danh sách và thứ tự tham quan | Quan sát danh sách điểm dừng theo từng ngày. | Các điểm được nhóm theo ngày, sắp xếp theo thứ tự tham quan. | PASS – Hiển thị 4 điểm dừng đánh số 01–04, được chia thành hai ngày. (Hình 1) |
| TC-JOURNEY-DETAIL-05 | Thông tin từng điểm dừng | Quan sát các thẻ trải nghiệm trong lịch trình. | Hiển thị ảnh, tên, khung giờ, địa điểm, chi phí, thời lượng và trạng thái phù hợp. | PASS – Các thẻ hiển thị đầy đủ thông tin tóm tắt và phân biệt điểm đã hoàn thành với điểm tiếp theo. (Hình 1) |
| TC-JOURNEY-DETAIL-06 | Điều hướng Nhật ký hành trình | Nhấn nút Nhật ký hành trình tại các điểm dừng. | Điều hướng đến khu vực nhật ký hành trình phù hợp. | PASS – Điều hướng hoạt động đúng theo ghi nhận của người kiểm thử. (Hình 1, 3) |
| TC-JOURNEY-DETAIL-07 | Điều hướng Giải mã văn hóa | Nhấn nút Giải mã văn hóa tại các điểm dừng. | Điều hướng đến nội dung giải mã văn hóa tương ứng. | PASS – Điều hướng hoạt động đúng theo ghi nhận của người kiểm thử. (Hình 1) |

### 3.2. Thông tin hành trình

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-JOURNEY-DETAIL-08 | Hiển thị bản đồ tham khảo | Mở Thông tin hành trình và quan sát khu vực Tuyến đường hành trình. | Hiển thị sơ đồ tuyến di chuyển và các điểm dừng được đánh số tương ứng. | PASS – Sơ đồ tham khảo hiển thị 4 điểm dừng, có đường nối và thứ tự tham quan. (Hình 2) |
| TC-JOURNEY-DETAIL-09 | Danh sách trải nghiệm trên tuyến | Quan sát danh sách bên cạnh bản đồ và khu vực thông tin điểm dừng. | Hiển thị thứ tự trải nghiệm, thời gian và thông tin của điểm được chọn. | PASS – Hiển thị đủ 4 trải nghiệm; khu vực chi tiết đang hiển thị Ruộng bậc thang Lao Chải. (Hình 2) |
| TC-JOURNEY-DETAIL-10 | Chi phí dự kiến theo hạng mục | Quan sát bảng chi tiết ngân sách. | Hiển thị chi phí theo từng hạng mục và tổng chi phí dự kiến nhất quán. | PASS – Hiển thị trải nghiệm 1.080.000đ, di chuyển 340.000đ, ăn uống 580.000đ, lưu trú 700.000đ và quà tặng 180.000đ; tổng cộng 2.880.000đ. (Hình 2) |
| TC-JOURNEY-DETAIL-11 | Đối chiếu ngân sách | Đối chiếu tổng chi phí dự kiến với ngân sách đề ra. | Hiển thị mức chênh lệch và thông báo ngân sách chính xác. | PASS – Ngân sách 3.000.000đ, chi phí dự kiến 2.880.000đ, còn 120.000đ; phép tính phù hợp. (Hình 2) |
| TC-JOURNEY-DETAIL-12 | Thông tin chuẩn bị hành trình | Quan sát mục Thông tin cần biết. | Hiển thị điểm tập trung, vật dụng, thời tiết và địa hình, lưu ý hành trình. | PASS – Hiển thị đủ bốn nhóm thông tin chuẩn bị. (Hình 2) |

### 3.3. Nhật ký hành trình

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-JOURNEY-DETAIL-13 | Thông tin tổng quan nhật ký | Mở trang Nhật ký hành trình từ trang Chi tiết hành trình. | Hiển thị tên hành trình, thông tin tóm tắt và tiến độ check-in. | PASS – Hiển thị hành trình Sapa và tiến độ 3/4 trong dữ liệu minh họa của nhật ký. (Hình 3) |
| TC-JOURNEY-DETAIL-14 | Hiển thị nội dung theo điểm dừng | Quan sát các trang sổ nhật ký. | Hiển thị nội dung kỷ niệm theo điểm dừng, gồm ảnh hoặc khung ảnh, tiêu đề, lời kể, ngày và địa điểm. | PASS – Các trang minh chứng hiển thị thông tin kỷ niệm theo điểm dừng, khung ảnh Polaroid và lời kể. (Hình 5, 6) |
| TC-JOURNEY-DETAIL-15 | Mở biểu mẫu chỉnh sửa | Mở chức năng Chỉnh sửa kỷ niệm hoặc khung ảnh nhật ký. | Mở biểu mẫu chỉnh sửa trang nhật ký. | PASS – Biểu mẫu Chỉnh sửa trang nhật ký được mở. Kết quả này chỉ xác nhận thao tác mở; lỗi bố cục được ghi nhận ở TC-JOURNEY-DETAIL-17. (Hình 4) |
| TC-JOURNEY-DETAIL-16 | Hiển thị điều khiển tạo và cập nhật kỷ niệm | Quan sát biểu mẫu chỉnh sửa trang nhật ký. | Có điều khiển chọn điểm dừng, chọn ảnh từ máy, nhập tiêu đề, lời kể và cập nhật trang sổ. | PASS – Hiển thị các trường và nút cập nhật theo yêu cầu. Kết quả này xác nhận thành phần giao diện, không xác nhận lưu ảnh hoặc dữ liệu sau tải lại. (Hình 4) |
| TC-JOURNEY-DETAIL-17 | Bố cục biểu mẫu chỉnh sửa | Mở biểu mẫu Chỉnh sửa trang nhật ký trên Desktop và quan sát phần đầu biểu mẫu. | Toàn bộ biểu mẫu, đặc biệt là tiêu đề, hiển thị rõ ràng, không bị menu che hoặc đè chữ. | FAIL – Thanh menu nằm đè lên phần đầu biểu mẫu, khiến tiêu đề Chỉnh sửa trang nhật ký bị khuất. (Hình 4; BUG-JOURNEY-DETAIL-002) |
| TC-JOURNEY-DETAIL-18 | Hiển thị thao tác check-in | Quan sát trang nhật ký có nút Chạm để check-in. | Hiển thị điều khiển check-in rõ ràng tại điểm dừng. | PASS – Nút Chạm để check-in hiển thị trên trang sổ. Chỉ xác nhận hiển thị, không xác nhận thay đổi trạng thái khi nhấn. (Hình 5, 6) |

### 3.4. In sổ nhật ký PDF

| **Mã** | **Nội dung kiểm thử** | **Các bước thực hiện** | **Kết quả mong đợi** | **Kết quả thực tế** |
| --- | --- | --- | --- | --- |
| TC-JOURNEY-DETAIL-19 | Mở chức năng in sổ | Nhấn nút in/xuất PDF của sổ nhật ký. | Mở giao diện xem trước bản in hoặc lưu PDF. | PASS – Hộp thoại Print của trình duyệt được mở, có tùy chọn Save as PDF. (Hình 3, 6) |
| TC-JOURNEY-DETAIL-20 | Bố cục thanh menu khi in | Nhấn in sổ PDF và quan sát bố cục trong bản xem trước. | Thanh menu website không xuất hiện chen giữa nội dung in. | FAIL – Thanh menu xuất hiện giữa thẻ tổng quan hành trình và tiêu đề Sổ nhật ký hành trình. (Hình 3; BUG-JOURNEY-DETAIL-001) |
| TC-JOURNEY-DETAIL-21 | Phạm vi nội dung in PDF | Nhấn in sổ PDF và kiểm tra các trang trong bản xem trước. | Chỉ in nội dung sổ nhật ký theo trình tự trang, không in giao diện website bao quanh. | FAIL – Chức năng đang in trang website hiển thị thay vì tách riêng nội dung sổ nhật ký. (Hình 3, 6; BUG-JOURNEY-DETAIL-003) |

### 3.5. Tổng hợp kết quả kiểm thử

| **Nhóm kiểm thử** | **Tổng Test Case** | **PASS** | **FAIL** |
| --- | ---: | ---: | ---: |
| Chi tiết hành trình | 7 | 7 | 0 |
| Thông tin hành trình | 5 | 5 | 0 |
| Nhật ký hành trình | 6 | 5 | 1 |
| In sổ nhật ký PDF | 3 | 1 | 2 |
| **Tổng cộng** | **21** | **18** | **3** |

Tỷ lệ đạt: 18/21 = 85,71%. Tỷ lệ chưa đạt: 3/21 = 14,29%. Các trạng thái PASS chỉ áp dụng cho tiêu chí cụ thể của từng Test Case.

## 4. Hình ảnh minh chứng

**Hình 1. Giao diện tổng thể trang Chi tiết hành trình**

![Giao diện tổng thể trang Chi tiết hành trình](../images/test-evidence/journey/journey_detail/chi%20ti%E1%BA%BFt%20h%C3%A0nh%20tr%C3%ACnh_t%E1%BB%95ng%20quan.jpeg)

Hiển thị thông tin hành trình, tiến độ, lịch trình hai ngày, bốn điểm dừng và các nút Nhật ký hành trình, Giải mã văn hóa. Test Case liên quan: TC-JOURNEY-DETAIL-01 đến TC-JOURNEY-DETAIL-07.

**Hình 2. Giao diện tổng thể trang Thông tin hành trình**

![Giao diện tổng thể trang Thông tin hành trình](../images/test-evidence/journey/journey_detail/th%C3%B4ng%20tin%20h%C3%A0nh%20tr%C3%ACnh.jpeg)

Hiển thị bản đồ tham khảo, danh sách trải nghiệm trên tuyến, chi phí theo hạng mục, ngân sách và thông tin cần biết. Test Case liên quan: TC-JOURNEY-DETAIL-01 đến TC-JOURNEY-DETAIL-03, TC-JOURNEY-DETAIL-08 đến TC-JOURNEY-DETAIL-12.

**Hình 3. Thanh menu xuất hiện giữa trang khi in**

![Thanh menu xuất hiện giữa trang khi in](../images/test-evidence/journey/journey_detail/journey_l%E1%BB%97i%202.png)

Bản xem trước in tại journey-diary.html hiển thị thanh menu giữa thẻ tổng quan và tiêu đề sổ nhật ký. Test Case liên quan: TC-JOURNEY-DETAIL-13, TC-JOURNEY-DETAIL-19 đến TC-JOURNEY-DETAIL-21.

**Hình 4. Biểu mẫu chỉnh sửa nhật ký bị thanh menu che**

![Biểu mẫu chỉnh sửa nhật ký bị thanh menu che](../images/test-evidence/journey/journey_detail/l%E1%BB%97i%20ch%E1%BB%89nh%20s%E1%BB%ADa.png)

Phần tiêu đề của biểu mẫu Chỉnh sửa trang nhật ký bị khuất do thanh menu đè lên. Các trường chỉnh sửa vẫn xuất hiện bên dưới. Test Case liên quan: TC-JOURNEY-DETAIL-15 đến TC-JOURNEY-DETAIL-17.

**Hình 5. Trang nhật ký kỷ niệm tại homestay bản địa**

![Trang nhật ký kỷ niệm tại homestay bản địa](../images/test-evidence/journey/journey_detail/l%E1%BB%97i%20font%20ch%E1%BB%AF.png)

Ảnh cận cảnh hiển thị khung ảnh Polaroid, tiêu đề và nút Chạm để check-in. Tệp minh chứng có tên lỗi font chữ.png, nhưng chưa có mô tả riêng về sai lệch font hoặc kiểu chữ nên không tách thành lỗi font độc lập. Test Case liên quan: TC-JOURNEY-DETAIL-14, TC-JOURNEY-DETAIL-18.

**Hình 6. Bản xem trước khi in sổ PDF**

![Bản xem trước khi in sổ PDF](../images/test-evidence/journey/journey_detail/l%E1%BB%97i%20in_1.png)

Hộp thoại Print hiển thị tổng số ba trang và tùy chọn Save as PDF; phần xem trước chứa trang sổ. Kết hợp Hình 3 và ghi nhận của người kiểm thử cho thấy bản in lấy cả giao diện trang web thay vì chỉ nội dung sổ. Test Case liên quan: TC-JOURNEY-DETAIL-14, TC-JOURNEY-DETAIL-18 đến TC-JOURNEY-DETAIL-21.

## 5. Lỗi ghi nhận và hướng khắc phục

Ba lỗi được ghi nhận từ kiểm thử thực tế và ảnh minh chứng. Mức độ nghiêm trọng và mức ưu tiên dưới đây là đề xuất xử lý. BUG-001 và BUG-003 cùng liên quan đến chức năng in nhưng được tách để phân biệt lỗi bố cục với lỗi phạm vi nội dung xuất PDF.

### BUG-JOURNEY-DETAIL-001 – Thanh menu xuất hiện giữa nội dung khi in PDF

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Nhật ký hành trình – bản xem trước in PDF |
| Test Case liên quan | TC-JOURNEY-DETAIL-20 |
| Loại lỗi | UI / Print Layout |
| Mức độ nghiêm trọng đề xuất | Medium |
| Mức ưu tiên đề xuất | P2 |
| Các bước tái hiện | Mở Nhật ký hành trình, nhấn in sổ PDF, quan sát vùng sau thẻ tổng quan và trước tiêu đề sổ nhật ký. |
| Kết quả mong đợi | Thanh menu và các điều khiển website không chen vào nội dung bản in. |
| Kết quả thực tế | Thanh menu Nét Việt xuất hiện giữa trang in, trước tiêu đề Sổ nhật ký hành trình. |
| Ảnh hưởng | Làm gián đoạn bố cục sổ, chiếm không gian in và giảm tính thẩm mỹ của PDF. |
| Hướng khắc phục | Rà soát CSS @media print; ẩn header, navigation, footer và các điều khiển không thuộc nội dung in. Vô hiệu hóa vị trí sticky/fixed của các thành phần bị giữ lại khi in. Kiểm tra ngắt trang bằng CSS break-inside và break-before phù hợp. |
| Kiểm thử lại | Mở bản xem trước sau khi sửa, kiểm tra tất cả trang và xác nhận thanh menu không xuất hiện chen giữa nội dung. |
| Minh chứng | Hình 3 |

### BUG-JOURNEY-DETAIL-002 – Khung chỉnh sửa nhật ký bị khuất và đè chữ

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Nhật ký hành trình – modal Chỉnh sửa trang nhật ký |
| Test Case liên quan | TC-JOURNEY-DETAIL-17 |
| Loại lỗi | UI / Layout / Modal |
| Mức độ nghiêm trọng đề xuất | Medium |
| Mức ưu tiên đề xuất | P2 |
| Các bước tái hiện | Mở Nhật ký hành trình, chọn chỉnh sửa kỷ niệm và quan sát phần đầu biểu mẫu. |
| Kết quả mong đợi | Modal hiển thị phía trên giao diện nền; tiêu đề và các trường không bị thanh menu che khuất. |
| Kết quả thực tế | Thanh menu hiển thị đè lên phần đầu modal; tiêu đề Chỉnh sửa trang nhật ký bị che một phần. |
| Ảnh hưởng | Giảm khả năng đọc và thao tác trên biểu mẫu, đặc biệt khi chiều cao màn hình hạn chế. |
| Hướng khắc phục | Rà soát stacking context và z-index của header, overlay và modal. Đặt modal ở lớp phù hợp, giới hạn chiều cao theo viewport, cho phép cuộn nội dung bên trong và giữ khoảng đệm để toàn bộ tiêu đề cùng các nút thao tác truy cập được. |
| Kiểm thử lại | Mở biểu mẫu ở các vị trí cuộn khác nhau trên Desktop; xác nhận tiêu đề, trường nhập, nút Đóng và Cập nhật trang sổ đều nhìn thấy hoặc cuộn tới được mà không bị menu che. |
| Minh chứng | Hình 4 |

### BUG-JOURNEY-DETAIL-003 – Chức năng in sổ PDF in cả trang website

| **Tiêu chí** | **Chi tiết** |
| --- | --- |
| Vị trí | Nhật ký hành trình – chức năng in/xuất PDF |
| Test Case liên quan | TC-JOURNEY-DETAIL-21 |
| Loại lỗi | Functional / PDF Export |
| Mức độ nghiêm trọng đề xuất | Medium |
| Mức ưu tiên đề xuất | P2 |
| Các bước tái hiện | Mở Nhật ký hành trình, nhấn in sổ PDF, kiểm tra phạm vi nội dung trong Print Preview. |
| Kết quả mong đợi | Bản PDF chứa riêng nội dung sổ nhật ký, các trang kỷ niệm được sắp xếp đúng thứ tự; không kèm header, menu, phần giới thiệu hay các điều khiển website. |
| Kết quả thực tế | Bản xem trước lấy nội dung của trang website hiện tại, bao gồm thành phần ngoài sổ nhật ký như thẻ tổng quan và thanh menu. |
| Ảnh hưởng | Người dùng không nhận được bản sổ nhật ký độc lập đúng với mục đích lưu giữ kỷ niệm. |
| Hướng khắc phục | Xác định vùng nội dung sổ cần xuất. Có thể tạo bố cục in riêng bằng @media print hoặc render riêng vùng sổ trước khi gọi window.print(); loại bỏ các thành phần ngoài phạm vi in. Bảo đảm ảnh, tiêu đề, lời kể, thứ tự trang và ngắt trang được giữ đúng. Không bắt buộc thay đổi cơ chế Save as PDF nếu cơ chế này xuất đúng nội dung sổ. |
| Kiểm thử lại | In sổ có nhiều điểm dừng, lưu PDF và mở file kết quả; xác nhận chỉ có nội dung sổ, đầy đủ các trang kỷ niệm và không có giao diện website chen vào. |
| Minh chứng | Hình 3, Hình 6 (bản xem trước; phạm vi in theo ghi nhận của người kiểm thử) |

## 6. Kết luận

Trang Chi tiết hành trình và Thông tin hành trình đã đáp ứng các tiêu chí hiển thị về danh sách điểm dừng, thứ tự tham quan, chi phí dự kiến, bản đồ tham khảo và các thông tin chuẩn bị. Các chức năng điều hướng giữa các khu vực và liên kết đến Nhật ký hành trình, Giải mã văn hóa hoạt động ổn định theo ghi nhận của người kiểm thử.

Đợt kiểm thử có 21 Test Case, trong đó 18 đạt và 3 chưa đạt. Ba lỗi tập trung ở trang Nhật ký hành trình: thanh menu chen giữa bản in, khung chỉnh sửa bị khuất và chức năng in PDF chưa giới hạn nội dung trong phạm vi sổ nhật ký. Cần ưu tiên khắc phục ba lỗi này và kiểm thử lại các trường hợp tương ứng. Việc đánh giá lưu nội dung, tải ảnh thành công và duy trì dữ liệu nhật ký sau tải lại cần có kết quả kiểm thử trực tiếp riêng nếu chưa được xác nhận.

**Người kiểm thử:** Ngân
