const express = require('express');
const router = express.Router();
const adminContentController = require('../controllers/adminContentController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');
router.use(authenticateToken, requireAdmin);
/**
* @swagger
* tags:
*   name: Admin Contents
*   description: API quản lý Banner, Bài viết Cẩm nang và Lịch sử cập nhật
*/
/**
* @swagger
* /api/admin/contents:
*   get:
*     summary: Lấy danh sách banner, bài viết Cẩm nang, KPI và lịch sử cập nhật
*     tags: [Admin Contents]
*     security:
*       - bearerAuth: []
*     responses:
*       200:
*         description: Thành công
*/
router.get('/', adminContentController.getAdminContents);
/**
* @swagger
* /api/admin/contents/banners:
*   post:
*     summary: Thêm banner mới
*     tags: [Admin Contents]
*     security:
*       - bearerAuth: []
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [banner_name, target_page, title]
*             properties:
*               banner_name:
*                 type: string
*                 example: Banner Cẩm nang mùa lễ hội
*               target_page:
*                 type: string
*                 example: Cẩm nang
*               status:
*                 type: string
*                 enum: [active, draft, hidden]
*                 example: active
*               title:
*                 type: string
*                 example: Đọc câu chuyện đất Việt
*               description:
*                 type: string
*                 example: Khám phá văn hóa ba miền qua từng trang viết
*               btn_text:
*                 type: string
*                 example: Khám phá ngay
*               btn_url:
*                 type: string
*                 example: guide.html
*     responses:
*       201:
*         description: Thêm banner thành công
*/
router.post('/banners', adminContentController.createBanner);
/**
* @swagger
* /api/admin/contents/banners/{bannerId}:
*   put:
*     summary: Cập nhật thông tin banner
*     tags: [Admin Contents]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: bannerId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Cập nhật banner thành công
*/
router.put('/banners/:bannerId', adminContentController.updateBanner);
/**
* @swagger
* /api/admin/contents/banners/{bannerId}:
*   delete:
*     summary: Xóa banner
*     tags: [Admin Contents]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: bannerId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Đã xóa banner
*/
router.delete('/banners/:bannerId', adminContentController.deleteBanner);
/**
* @swagger
* /api/admin/contents/articles:
*   post:
*     summary: Thêm bài viết Cẩm nang mới
*     tags: [Admin Contents]
*     security:
*       - bearerAuth: []
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [title, topic, region, excerpt, content_body]
*             properties:
*               title:
*                 type: string
*                 example: Sắc màu làng hương Thủy Xuân xứ Huế
*               subtitle:
*                 type: string
*                 example: CÂU CHUYỆN LÀNG NGHỀ
*               topic:
*                 type: string
*                 enum: [Làng nghề, Ẩm thực, Văn hóa, Thiên nhiên, Cẩm nang du lịch]
*                 example: Làng nghề
*               region:
*                 type: string
*                 enum: [Miền Bắc, Miền Trung, Miền Nam]
*                 example: Miền Trung
*               read_time_minutes:
*                 type: integer
*                 example: 5
*               status:
*                 type: string
*                 enum: [active, draft, hidden]
*                 example: active
*               is_featured:
*                 type: boolean
*                 example: false
*               excerpt:
*                 type: string
*                 example: Ghé thăm làng hương truyền thống hàng trăm năm tuổi tại cố đô Huế.
*               content_body:
*                 type: string
*                 example: Nằm cách trung tâm Huế khoảng 7km, làng hương Thủy Xuân rực rỡ sắc màu...
*               link_url:
*                 type: string
*                 example: product-detail.html?id=10
*     responses:
*       201:
*         description: Thêm bài viết thành công
*/
router.post('/articles', adminContentController.createArticle);
/**
* @swagger
* /api/admin/contents/articles/{articleId}:
*   put:
*     summary: Cập nhật bài viết Cẩm nang
*     tags: [Admin Contents]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: articleId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Cập nhật bài viết thành công
*/
router.put('/articles/:articleId', adminContentController.updateArticle);
/**
* @swagger
* /api/admin/contents/articles/{articleId}:
*   delete:
*     summary: Xóa bài viết Cẩm nang
*     tags: [Admin Contents]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: articleId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Đã xóa bài viết
*/
router.delete('/articles/:articleId', adminContentController.deleteArticle);
module.exports = router;
