const express = require('express');
const router = express.Router();
const adminExpController = require('../controllers/adminExperienceController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');
// Bảo vệ toàn bộ API Admin bằng JWT + quyền Admin
router.use(authenticateToken, requireAdmin);
/**
* @swagger
* /api/admin/experiences/meta/options:
*   get:
*     summary: Lấy danh sách danh mục và địa điểm cho form Admin
*     tags: [Admin Experiences]
*     security:
*       - bearerAuth: []
*     responses:
*       200:
*         description: Thành công
*/
router.get('/meta/options', adminExpController.getFormOptions);
/**
* @swagger
* /api/admin/experiences:
*   get:
*     summary: Lấy danh sách trải nghiệm Admin (gồm KPI, lọc và phân trang)
*     tags: [Admin Experiences]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: query
*         name: search
*         schema:
*           type: string
*       - in: query
*         name: category
*         schema:
*           type: string
*       - in: query
*         name: region
*         schema:
*           type: string
*       - in: query
*         name: status
*         schema:
*           type: string
*           enum: [all, active, draft, hidden]
*     responses:
*       200:
*         description: Danh sách và thống kê KPI
*   post:
*     summary: Thêm trải nghiệm mới
*     tags: [Admin Experiences]
*     security:
*       - bearerAuth: []
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [experience_code, experience_name, category_id, location_id, price]
*             properties:
*               experience_code:
*                 type: string
*                 example: TN041
*               experience_name:
*                 type: string
*                 example: Workshop làm nón lá làng Chuông
*               category_id:
*                 type: integer
*                 example: 1
*               location_id:
*                 type: integer
*                 example: 2
*               price:
*                 type: number
*                 example: 280000
*               duration_text:
*                 type: string
*                 example: 2,5 giờ
*               description:
*                 type: string
*                 example: Tự tay chằm nón lá truyền thống cùng nghệ nhân.
*               main_image:
*                 type: string
*                 example: images/pottery-main.jpg
*               status:
*                 type: string
*                 enum: [active, draft, hidden]
*                 example: active
*     responses:
*       201:
*         description: Thêm thành công
*       409:
*         description: Trùng mã trải nghiệm
*/
router.get('/', adminExpController.getAdminExperiences);
router.post('/', adminExpController.createExperience);
/**
* @swagger
* /api/admin/experiences/{id}:
*   get:
*     summary: Lấy chi tiết trải nghiệm kèm hiệu quả hoạt động
*     tags: [Admin Experiences]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Chi tiết trải nghiệm
*   put:
*     summary: Cập nhật thông tin trải nghiệm
*     tags: [Admin Experiences]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: integer
*     requestBody:
*       content:
*         application/json:
*           schema:
*             type: object
*             properties:
*               experience_name:
*                 type: string
*               price:
*                 type: number
*               status:
*                 type: string
*                 enum: [active, draft, hidden]
*     responses:
*       200:
*         description: Cập nhật thành công
*   delete:
*     summary: Xóa trải nghiệm (chặn nếu đã có booking)
*     tags: [Admin Experiences]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Xóa thành công
*       409:
*         description: Không thể xóa vì đã có khách đặt
*/
router.get('/:id', adminExpController.getAdminExperienceById);
router.put('/:id', adminExpController.updateExperience);
router.delete('/:id', adminExpController.deleteExperience);
/**
* @swagger
* /api/admin/experiences/{id}/status:
*   patch:
*     summary: Ẩn/Hiện hoặc đổi trạng thái kiểm duyệt nhanh
*     tags: [Admin Experiences]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: integer
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [status]
*             properties:
*               status:
*                 type: string
*                 enum: [active, draft, hidden]
*                 example: hidden
*     responses:
*       200:
*         description: Đã cập nhật trạng thái
*/
router.patch('/:id/status', adminExpController.toggleExperienceStatus);
module.exports = router;
