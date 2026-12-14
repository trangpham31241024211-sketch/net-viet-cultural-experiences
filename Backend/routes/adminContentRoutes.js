const express = require('express');
const router = express.Router();
const adminContentController = require('../controllers/adminContentController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');
router.use(authenticateToken, requireAdmin);
/**
 * @swagger
 * tags:
 *   name: Admin Contents
 *   description: Quản lý nội dung bằng JWT HS256 của tài khoản admin đang hoạt động.
 * components:
 *   schemas:
 *     AdminContentError:
 *       type: object
 *       required: [success, message]
 *       properties:
 *         success:
 *           type: boolean
 *           enum: [false]
 *         message:
 *           type: string
 *           example: Không tìm thấy banner.
 *         code:
 *           type: string
 *           description: Chỉ middleware xác thực và phân quyền trả mã này.
 *     AdminContentLog:
 *       type: object
 *       required: [log_id, content_type, target_id, item_title, action_name, actor_name, created_at]
 *       properties:
 *         log_id:
 *           type: integer
 *           example: 1
 *         content_type:
 *           type: string
 *           example: banner
 *         target_id:
 *           type: integer
 *           example: 1
 *           nullable: true
 *         item_title:
 *           type: string
 *           example: Huế
 *         action_name:
 *           type: string
 *           example: Thêm mới
 *         actor_name:
 *           type: string
 *           example: Admin
 *         created_at:
 *           type: string
 *           example: 14/12/2026 · 09:30
 *     AdminContentList:
 *       type: object
 *       required: [success, data]
 *       properties:
 *         success:
 *           type: boolean
 *           enum: [true]
 *         data:
 *           type: object
 *           required: [kpis, banners, articles, logs]
 *           properties:
 *             kpis:
 *               type: object
 *               required: [total_banners, active_banners, total_articles, latest_update]
 *               properties:
 *                 total_banners:
 *                   type: integer
 *                   example: 1
 *                 active_banners:
 *                   type: integer
 *                   example: 1
 *                 total_articles:
 *                   type: integer
 *                   example: 1
 *                 latest_update:
 *                   type: string
 *                   example: 14/12/2026
 *                   description: Nhãn của banner đầu, sau đó đến bài đầu, cuối cùng là dấu —.
 *             banners:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AdminContentBanner'
 *             articles:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AdminContentArticle'
 *             logs:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AdminContentLog'
 *               maxItems: 20
 *     AdminContentBannerInput:
 *       type: object
 *       required: [banner_name, target_page, title]
 *       properties:
 *         banner_name:
 *           type: string
 *           example: Huế
 *           pattern: \S
 *         target_page:
 *           type: string
 *           example: Cẩm nang
 *           pattern: \S
 *         status:
 *           type: string
 *           example: active
 *           enum: [active, draft, hidden]
 *           default: active
 *           description: Thiếu hoặc sai giá trị đều chuyển thành active, kể cả PUT.
 *         image_url:
 *           type: string
 *           example: images/lanha-1.jpg
 *           nullable: true
 *         alt_text:
 *           type: string
 *           example: Sông Hương
 *           nullable: true
 *         eyebrow:
 *           type: string
 *           example: Miền Trung
 *           nullable: true
 *         title:
 *           type: string
 *           example: Khám phá Huế
 *           pattern: \S
 *         description:
 *           type: string
 *           example: Một ngày ở Huế
 *           nullable: true
 *         btn_text:
 *           type: string
 *           example: Đọc thêm
 *           nullable: true
 *         btn_url:
 *           type: string
 *           example: guide.html
 *           nullable: true
 *         start_date:
 *           type: string
 *           example: '2026-12-01'
 *           nullable: true
 *         end_date:
 *           type: string
 *           example: '2026-12-31'
 *           nullable: true
 *         display_order:
 *           type: integer
 *           example: 1
 *           minimum: 1
 *           maximum: 9007199254740991
 *           default: 1
 *     AdminContentBanner:
 *       allOf:
 *         - $ref: '#/components/schemas/AdminContentBannerInput'
 *         - type: object
 *           required: [banner_id, updated_label]
 *           properties:
 *             banner_id:
 *               type: integer
 *               example: 1
 *             updated_label:
 *               type: string
 *               example: 14/12/2026
 *     AdminContentArticleInput:
 *       type: object
 *       required: [title, topic, region, excerpt, content_body]
 *       properties:
 *         title:
 *           type: string
 *           example: Gốm Thanh Hà
 *           pattern: \S
 *         subtitle:
 *           type: string
 *           example: Chuyện làng nghề
 *           nullable: true
 *         topic:
 *           type: string
 *           example: Làng nghề
 *           pattern: \S
 *         region:
 *           type: string
 *           example: Miền Trung
 *           pattern: \S
 *         read_time_minutes:
 *           type: integer
 *           example: 5
 *           minimum: 1
 *           maximum: 9007199254740991
 *           default: 5
 *         status:
 *           type: string
 *           example: active
 *           enum: [active, draft, hidden]
 *           default: active
 *           description: Thiếu hoặc sai giá trị đều chuyển thành active, kể cả PUT.
 *         is_featured:
 *           type: boolean
 *           default: false
 *           example: false
 *           description: Gửi boolean. Chuỗi không rỗng kể cả false được hiểu là true.
 *         excerpt:
 *           type: string
 *           example: Ghé thăm làng gốm.
 *           pattern: \S
 *         content_body:
 *           type: string
 *           example: Cùng nghệ nhân tìm hiểu cách tạo hình đất sét.
 *           pattern: \S
 *         cover_image:
 *           type: string
 *           example: images/thanhhahoian-1.jpg
 *           nullable: true
 *         image_alt:
 *           type: string
 *           example: Bàn xoay
 *           nullable: true
 *         link_url:
 *           type: string
 *           example: products.html
 *           default: products.html
 *           nullable: true
 *         keywords:
 *           type: string
 *           example: gốm, Hội An
 *           nullable: true
 *         seo_description:
 *           type: string
 *           example: Trải nghiệm làm gốm Thanh Hà
 *           nullable: true
 *     AdminContentArticle:
 *       allOf:
 *         - $ref: '#/components/schemas/AdminContentArticleInput'
 *         - type: object
 *           required: [article_id, author_name, updated_label]
 *           properties:
 *             article_id:
 *               type: integer
 *               example: 1
 *             author_name:
 *               type: string
 *               example: Admin
 *             updated_label:
 *               type: string
 *               example: 14/12/2026
 *   responses:
 *     AdminContent401:
 *       description: >-
 *         Thiếu Bearer, JWT sai hoặc hết hạn, tài khoản không tồn tại hoặc bị khóa. AUTH_TOKEN_REQUIRED,
 *         AUTH_TOKEN_INVALID, AUTH_TOKEN_EXPIRED hoặc ACCOUNT_INACTIVE.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentError'
 *           example:
 *             success: false
 *             message: Vui lòng đăng nhập để tiếp tục.
 *             code: AUTH_TOKEN_REQUIRED
 *     AdminContent403:
 *       description: Tài khoản không phải admin.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentError'
 *           example:
 *             success: false
 *             message: Bạn không có quyền thực hiện thao tác này.
 *             code: FORBIDDEN
 *     AdminContent500:
 *       description: >-
 *         Lỗi controller (không có code), AUTH_CONFIG_ERROR hoặc AUTH_LOOKUP_FAILED. Lỗi ghi lịch sử có thể xảy ra sau khi
 *         dữ liệu đã thay đổi.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentError'
 *           example:
 *             success: false
 *             message: Không thể xác thực tài khoản.
 *             code: AUTH_LOOKUP_FAILED
 *     AdminContent503:
 *       description: Không thể truy cập cơ sở dữ liệu khi xác thực.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentError'
 *           example:
 *             success: false
 *             message: Dịch vụ dữ liệu hiện chưa khả dụng.
 *             code: DATABASE_UNAVAILABLE
 */
/**
 * @swagger
 * /api/admin/contents:
 *   get:
 *     tags:
 *       - Admin Contents
 *     security:
 *       - bearerAuth: []
 *     operationId: getAdminContents
 *     summary: Lấy KPI, banner, bài viết và 20 nhật ký gần nhất
 *     description: >-
 *       Lọc chính xác sau khi trim, all bỏ lọc. Tìm chuỗi con không phân biệt hoa thường. KPI và lịch sử không lọc. Banner
 *       theo display_order tăng rồi ID giảm. Bài nổi bật trước rồi ID giảm. Không phân trang.
 *     parameters:
 *       - in: query
 *         name: banner_page
 *         description: Trang hiển thị
 *         schema:
 *           type: string
 *           example: Cẩm nang
 *           default: all
 *       - in: query
 *         name: banner_status
 *         description: Trạng thái banner
 *         schema:
 *           type: string
 *           example: active
 *           default: all
 *       - in: query
 *         name: banner_search
 *         description: Tìm trong tên và tiêu đề banner
 *         schema:
 *           type: string
 *           example: Huế
 *           default: ''
 *       - in: query
 *         name: article_topic
 *         description: Chủ đề
 *         schema:
 *           type: string
 *           example: Làng nghề
 *           default: all
 *       - in: query
 *         name: article_region
 *         description: Vùng miền
 *         schema:
 *           type: string
 *           example: Miền Trung
 *           default: all
 *       - in: query
 *         name: article_status
 *         description: Trạng thái bài viết
 *         schema:
 *           type: string
 *           example: draft
 *           default: all
 *       - in: query
 *         name: article_search
 *         description: Tìm trong tiêu đề và mô tả ngắn
 *         schema:
 *           type: string
 *           example: gốm
 *           default: ''
 *     responses:
 *       '200':
 *         description: Danh sách nội dung
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentList'
 *       '401':
 *         $ref: '#/components/responses/AdminContent401'
 *       '403':
 *         $ref: '#/components/responses/AdminContent403'
 *       '500':
 *         $ref: '#/components/responses/AdminContent500'
 *       '503':
 *         $ref: '#/components/responses/AdminContent503'
 */
router.get('/', adminContentController.getAdminContents);
/**
 * @swagger
 * /api/admin/contents/banners:
 *   post:
 *     tags:
 *       - Admin Contents
 *     security:
 *       - bearerAuth: []
 *     operationId: createBanner
 *     summary: Thêm banner
 *     requestBody:
 *       required: true
 *       description: >-
 *         Chuỗi bắt buộc phải còn nội dung sau trim. Chuỗi tùy chọn trống hoặc sai kiểu thành null nếu không có mặc định.
 *         Số không hợp lệ dùng mặc định. Ảnh mặc định là images/lanha-1.jpg. Ngày dạng YYYY-MM-DD, controller không kiểm
 *         tra khoảng ngày.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentBannerInput'
 *     responses:
 *       '201':
 *         description: Thêm banner thành công.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message, data]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   enum: [true]
 *                 message:
 *                   type: string
 *                   example: Thêm banner thành công.
 *                 data:
 *                   type: object
 *                   required: [banner_id]
 *                   properties:
 *                     banner_id:
 *                       type: integer
 *                       example: 1
 *       '400':
 *         description: Thiếu trường bắt buộc
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Vui lòng nhập Tên banner, Trang hiển thị và Tiêu đề chính.
 *       '401':
 *         $ref: '#/components/responses/AdminContent401'
 *       '403':
 *         $ref: '#/components/responses/AdminContent403'
 *       '500':
 *         $ref: '#/components/responses/AdminContent500'
 *       '503':
 *         $ref: '#/components/responses/AdminContent503'
 */
router.post('/banners', adminContentController.createBanner);
/**
 * @swagger
 * /api/admin/contents/banners/{bannerId}:
 *   put:
 *     tags:
 *       - Admin Contents
 *     security:
 *       - bearerAuth: []
 *     operationId: updateBanner
 *     summary: Cập nhật banner
 *     parameters:
 *       - in: path
 *         name: bannerId
 *         required: true
 *         description: ID nguyên dương an toàn sau khi chuyển bằng Number.
 *         schema:
 *           type: integer
 *           example: 1
 *           minimum: 1
 *           maximum: 9007199254740991
 *     requestBody:
 *       required: true
 *       description: >-
 *         Chuỗi bắt buộc phải còn nội dung sau trim. Chuỗi tùy chọn trống hoặc sai kiểu thành null nếu không có mặc định.
 *         Số không hợp lệ dùng mặc định. Gửi đủ trường. Chỉ ảnh được giữ khi bỏ qua hoặc để trống. Ngày dạng YYYY-MM-DD,
 *         controller không kiểm tra khoảng ngày.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentBannerInput'
 *     responses:
 *       '200':
 *         description: Cập nhật banner thành công.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   enum: [true]
 *                 message:
 *                   type: string
 *                   example: Cập nhật banner thành công.
 *       '400':
 *         description: ID sai hoặc thiếu trường bắt buộc
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Mã banner không hợp lệ.
 *       '401':
 *         $ref: '#/components/responses/AdminContent401'
 *       '403':
 *         $ref: '#/components/responses/AdminContent403'
 *       '404':
 *         description: Không tìm thấy banner
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Không tìm thấy banner.
 *       '500':
 *         $ref: '#/components/responses/AdminContent500'
 *       '503':
 *         $ref: '#/components/responses/AdminContent503'
 */
router.put('/banners/:bannerId', adminContentController.updateBanner);
/**
 * @swagger
 * /api/admin/contents/banners/{bannerId}:
 *   delete:
 *     tags:
 *       - Admin Contents
 *     security:
 *       - bearerAuth: []
 *     operationId: deleteBanner
 *     summary: Xóa banner
 *     parameters:
 *       - in: path
 *         name: bannerId
 *         required: true
 *         description: ID nguyên dương an toàn sau khi chuyển bằng Number.
 *         schema:
 *           type: integer
 *           example: 1
 *           minimum: 1
 *           maximum: 9007199254740991
 *     responses:
 *       '200':
 *         description: Đã xóa banner.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   enum: [true]
 *                 message:
 *                   type: string
 *                   example: Đã xóa banner.
 *       '400':
 *         description: ID sai
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Mã banner không hợp lệ.
 *       '401':
 *         $ref: '#/components/responses/AdminContent401'
 *       '403':
 *         $ref: '#/components/responses/AdminContent403'
 *       '404':
 *         description: Không tìm thấy banner
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Không tìm thấy banner.
 *       '500':
 *         $ref: '#/components/responses/AdminContent500'
 *       '503':
 *         $ref: '#/components/responses/AdminContent503'
 */
router.delete('/banners/:bannerId', adminContentController.deleteBanner);
/**
 * @swagger
 * /api/admin/contents/articles:
 *   post:
 *     tags:
 *       - Admin Contents
 *     security:
 *       - bearerAuth: []
 *     operationId: createArticle
 *     summary: Thêm bài viết
 *     requestBody:
 *       required: true
 *       description: >-
 *         Chuỗi bắt buộc phải còn nội dung sau trim. Chuỗi tùy chọn trống hoặc sai kiểu thành null nếu không có mặc định.
 *         Số không hợp lệ dùng mặc định. Ảnh mặc định là images/thanhhahoian-1.jpg. Tác giả lấy từ tài khoản khi tạo và
 *         giữ nguyên khi sửa.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentArticleInput'
 *     responses:
 *       '201':
 *         description: Thêm bài viết Cẩm nang thành công.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message, data]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   enum: [true]
 *                 message:
 *                   type: string
 *                   example: Thêm bài viết Cẩm nang thành công.
 *                 data:
 *                   type: object
 *                   required: [article_id]
 *                   properties:
 *                     article_id:
 *                       type: integer
 *                       example: 1
 *       '400':
 *         description: Thiếu trường bắt buộc
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Vui lòng nhập đầy đủ Tiêu đề, Chủ đề, Vùng miền, Mô tả ngắn và Nội dung chi tiết.
 *       '401':
 *         $ref: '#/components/responses/AdminContent401'
 *       '403':
 *         $ref: '#/components/responses/AdminContent403'
 *       '500':
 *         $ref: '#/components/responses/AdminContent500'
 *       '503':
 *         $ref: '#/components/responses/AdminContent503'
 */
router.post('/articles', adminContentController.createArticle);
/**
 * @swagger
 * /api/admin/contents/articles/{articleId}:
 *   put:
 *     tags:
 *       - Admin Contents
 *     security:
 *       - bearerAuth: []
 *     operationId: updateArticle
 *     summary: Cập nhật bài viết
 *     parameters:
 *       - in: path
 *         name: articleId
 *         required: true
 *         description: ID nguyên dương an toàn sau khi chuyển bằng Number.
 *         schema:
 *           type: integer
 *           example: 1
 *           minimum: 1
 *           maximum: 9007199254740991
 *     requestBody:
 *       required: true
 *       description: >-
 *         Chuỗi bắt buộc phải còn nội dung sau trim. Chuỗi tùy chọn trống hoặc sai kiểu thành null nếu không có mặc định.
 *         Số không hợp lệ dùng mặc định. Gửi đủ trường. Chỉ ảnh được giữ khi bỏ qua hoặc để trống. Tác giả lấy từ tài
 *         khoản khi tạo và giữ nguyên khi sửa.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminContentArticleInput'
 *     responses:
 *       '200':
 *         description: Cập nhật bài viết Cẩm nang thành công.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   enum: [true]
 *                 message:
 *                   type: string
 *                   example: Cập nhật bài viết Cẩm nang thành công.
 *       '400':
 *         description: ID sai hoặc thiếu trường bắt buộc
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Mã bài viết không hợp lệ.
 *       '401':
 *         $ref: '#/components/responses/AdminContent401'
 *       '403':
 *         $ref: '#/components/responses/AdminContent403'
 *       '404':
 *         description: Không tìm thấy bài viết
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Không tìm thấy bài viết.
 *       '500':
 *         $ref: '#/components/responses/AdminContent500'
 *       '503':
 *         $ref: '#/components/responses/AdminContent503'
 */
router.put('/articles/:articleId', adminContentController.updateArticle);
/**
 * @swagger
 * /api/admin/contents/articles/{articleId}:
 *   delete:
 *     tags:
 *       - Admin Contents
 *     security:
 *       - bearerAuth: []
 *     operationId: deleteArticle
 *     summary: Xóa bài viết
 *     parameters:
 *       - in: path
 *         name: articleId
 *         required: true
 *         description: ID nguyên dương an toàn sau khi chuyển bằng Number.
 *         schema:
 *           type: integer
 *           example: 1
 *           minimum: 1
 *           maximum: 9007199254740991
 *     responses:
 *       '200':
 *         description: Đã xóa bài viết.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message]
 *               properties:
 *                 success:
 *                   type: boolean
 *                   enum: [true]
 *                 message:
 *                   type: string
 *                   example: Đã xóa bài viết.
 *       '400':
 *         description: ID sai
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Mã bài viết không hợp lệ.
 *       '401':
 *         $ref: '#/components/responses/AdminContent401'
 *       '403':
 *         $ref: '#/components/responses/AdminContent403'
 *       '404':
 *         description: Không tìm thấy bài viết
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AdminContentError'
 *             example:
 *               success: false
 *               message: Không tìm thấy bài viết.
 *       '500':
 *         $ref: '#/components/responses/AdminContent500'
 *       '503':
 *         $ref: '#/components/responses/AdminContent503'
 */
router.delete('/articles/:articleId', adminContentController.deleteArticle);
module.exports = router;
