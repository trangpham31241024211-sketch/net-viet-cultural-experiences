const express = require('express');
const router = express.Router();
const controller = require('../controllers/adminExperienceController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

router.use(authenticateToken, requireAdmin);

/**
 * @swagger
 * tags:
 *   name: Admin Experiences
 *   description: Quản lý trải nghiệm, mức giá và trạng thái dành cho Admin
 */

/**
 * @swagger
 * /api/admin/experiences/meta/options:
 *   get:
 *     summary: Lấy danh mục và địa điểm cho biểu mẫu trải nghiệm
 *     tags: [Admin Experiences]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Danh sách categories và locations
 *         content:
 *           application/json:
 *             example: { success: true, data: { categories: [{ category_id: 1, category_name: "Làng nghề" }], locations: [{ location_id: 2, location_name: "Làng Chuông", province: "Hà Nội", region_name: "Miền Bắc" }] } }
 *       401: { description: Token thiếu hoặc không hợp lệ }
 *       403: { description: Tài khoản không có quyền Admin }
 */
router.get('/meta/options', controller.getFormOptions);

/**
 * @swagger
 * /api/admin/experiences:
 *   get:
 *     summary: Danh sách trải nghiệm quản trị, KPI và phân trang
 *     tags: [Admin Experiences]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Tìm tên, mã trải nghiệm, địa điểm hoặc tỉnh
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         description: Tên danh mục hoặc all
 *       - in: query
 *         name: region
 *         schema: { type: string }
 *         description: Tên vùng hoặc all
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [all, active, draft, hidden] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 10 }
 *     responses:
 *       200:
 *         description: Danh sách, KPI và pagination
 *         content:
 *           application/json:
 *             example: { success: true, kpi: { total: 40, active: 30, draft: 5, hidden: 5 }, pagination: { page: 1, limit: 10, total_items: 40 }, data: [{ experience_id: 2, experience_code: "TN002", experience_name: "Workshop nón lá", price: 280000, status: "active" }] }
 *       401: { description: Token thiếu hoặc không hợp lệ }
 *       403: { description: Tài khoản không có quyền Admin }
 *   post:
 *     summary: Tạo trải nghiệm và một hoặc nhiều mức giá
 *     description: Gửi prices để khai báo nhiều mức. Mỗi mức có thể có price_id khi cập nhật. Để tương thích payload cũ, có thể chỉ gửi price; API sẽ tạo mức mặc định age_group all.
 *     tags: [Admin Experiences]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [experience_code, experience_name, category_id, location_id]
 *             properties:
 *               experience_code: { type: string, maxLength: 10, example: "TN041" }
 *               experience_name: { type: string, example: "Workshop làm nón lá làng Chuông" }
 *               category_id: { type: integer, example: 1 }
 *               location_id: { type: integer, example: 2 }
 *               description: { type: string, example: "Tự tay chằm nón lá truyền thống cùng nghệ nhân." }
 *               detail: { type: string, example: "Trải nghiệm các công đoạn chọn lá, là phẳng và khâu nón." }
 *               duration_text: { type: string, example: "2,5 giờ" }
 *               target_audience: { type: string, example: "Mọi lứa tuổi" }
 *               capacity_note: { type: string, example: "Tối đa 12 khách mỗi lớp" }
 *               price: { type: number, minimum: 0, example: 280000, description: Mức mặc định cũ; dùng thay cho prices nếu chỉ có một giá }
 *               price_unit: { type: string, example: "người" }
 *               prices:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required: [price_from]
 *                   properties:
 *                     price_id: { type: integer, example: 101, description: Chỉ gửi khi cập nhật giá đã tồn tại }
 *                     price_from: { type: number, minimum: 0, example: 280000 }
 *                     price_to: { type: number, minimum: 0, example: 280000 }
 *                     price_unit: { type: string, example: "người" }
 *                     price_note: { type: string, nullable: true, example: "Đã gồm nguyên liệu" }
 *                     price_label: { type: string, example: "Người lớn" }
 *                     age_group: { type: string, example: "adult" }
 *                     is_default: { type: boolean, example: true }
 *               main_image: { type: string, example: "images/workshop-non-la.jpg" }
 *               status: { type: string, enum: [active, draft, hidden], example: active }
 *               operating_days: { type: string, example: "Thứ 3 - Chủ nhật" }
 *               start_time: { type: string, example: "08:00:00" }
 *               end_time: { type: string, example: "17:00:00" }
 *               schedule_note: { type: string, example: "Đặt trước ít nhất một ngày" }
 *           example:
 *             experience_code: "TN041"
 *             experience_name: "Workshop làm nón lá làng Chuông"
 *             category_id: 1
 *             location_id: 2
 *             description: "Tự tay chằm nón lá truyền thống cùng nghệ nhân."
 *             duration_text: "2,5 giờ"
 *             prices:
 *               - { price_from: 280000, price_to: 280000, price_unit: "người", price_label: "Người lớn", age_group: "adult", is_default: true }
 *               - { price_from: 180000, price_to: 180000, price_unit: "người", price_label: "Trẻ em", age_group: "child", is_default: false }
 *             status: active
 *     responses:
 *       201:
 *         description: Tạo trải nghiệm thành công
 *         content:
 *           application/json:
 *             example: { success: true, message: "Thêm trải nghiệm mới thành công!", data: { experience_id: 41, experience_code: "TN041" } }
 *       400: { description: Dữ liệu đầu vào hoặc khóa ngoại không hợp lệ }
 *       401: { description: Token thiếu hoặc không hợp lệ }
 *       403: { description: Tài khoản không có quyền Admin }
 *       404: { description: Không tìm thấy tài nguyên tham chiếu }
 */
router.get('/', controller.getAdminExperiences);
router.post('/', controller.createExperience);

/**
 * @swagger
 * /api/admin/experiences/{id}:
 *   get:
 *     summary: Chi tiết trải nghiệm, lịch và số liệu hoạt động
 *     tags: [Admin Experiences]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Chi tiết trải nghiệm
 *         content:
 *           application/json:
 *             example: { success: true, data: { experience_id: 2, experience_code: "TN002", experience_name: "Workshop nón lá", price: 280000, schedules: [], performance: { total_bookings: 12, estimated_revenue: 3360000 } } }
 *       400: { description: ID không hợp lệ }
 *       401: { description: Token thiếu hoặc không hợp lệ }
 *       403: { description: Tài khoản không có quyền Admin }
 *       404: { description: Không tìm thấy trải nghiệm }
 *   put:
 *     summary: Cập nhật thông tin trải nghiệm và các mức giá
 *     description: Nếu gửi prices, mỗi phần tử có thể cập nhật theo price_id thuộc trải nghiệm hoặc thêm mức mới. Không xóa các dòng giá cũ để giữ nguyên tham chiếu booking. Nếu dùng payload cũ price, API cập nhật/tạo mức mặc định all.
 *     tags: [Admin Experiences]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               experience_name: { type: string, example: "Workshop nón lá làng Chuông" }
 *               category_id: { type: integer, example: 1 }
 *               location_id: { type: integer, example: 2 }
 *               description: { type: string, example: "Cập nhật nội dung trải nghiệm." }
 *               detail: { type: string, example: "Hướng dẫn bởi nghệ nhân địa phương." }
 *               duration_text: { type: string, example: "3 giờ" }
 *               target_audience: { type: string, example: "Từ 8 tuổi" }
 *               capacity_note: { type: string, example: "Tối đa 12 khách" }
 *               price: { type: number, minimum: 0, example: 300000, description: Tương thích payload một giá cũ }
 *               prices:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required: [price_from]
 *                   properties:
 *                     price_id: { type: integer, example: 101 }
 *                     price_from: { type: number, minimum: 0, example: 300000 }
 *                     price_to: { type: number, minimum: 0, example: 300000 }
 *                     price_unit: { type: string, example: "người" }
 *                     price_note: { type: string, nullable: true, example: "Bao gồm nguyên liệu" }
 *                     price_label: { type: string, example: "Người lớn" }
 *                     age_group: { type: string, example: "adult" }
 *                     is_default: { type: boolean, example: true }
 *               main_image: { type: string, example: "images/workshop-non-la.jpg" }
 *               status: { type: string, enum: [active, draft, hidden], example: active }
 *               operating_days: { type: string, example: "Thứ 3 - Chủ nhật" }
 *               start_time: { type: string, example: "08:00:00" }
 *               end_time: { type: string, example: "17:00:00" }
 *           example:
 *             experience_name: "Workshop nón lá làng Chuông"
 *             prices:
 *               - { price_id: 101, price_from: 300000, price_to: 300000, price_unit: "người", price_label: "Người lớn", age_group: "adult", is_default: true }
 *               - { price_from: 200000, price_to: 200000, price_unit: "người", price_label: "Trẻ em", age_group: "child", is_default: false }
 *             status: active
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *         content:
 *           application/json:
 *             example: { success: true, message: "Cập nhật thông tin trải nghiệm thành công!" }
 *       400: { description: ID, giá, trạng thái hoặc dữ liệu đầu vào không hợp lệ }
 *       401: { description: Token thiếu hoặc không hợp lệ }
 *       403: { description: Tài khoản không có quyền Admin }
 *       404: { description: Không tìm thấy trải nghiệm }
 *   delete:
 *     summary: Xóa vĩnh viễn trải nghiệm chưa có booking
 *     tags: [Admin Experiences]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Đã xóa trải nghiệm
 *         content:
 *           application/json:
 *             example: { success: true, message: "Đã xóa trải nghiệm khỏi hệ thống!" }
 *       400: { description: ID không hợp lệ }
 *       401: { description: Token thiếu hoặc không hợp lệ }
 *       403: { description: Tài khoản không có quyền Admin }
 *       404: { description: Không tìm thấy trải nghiệm }
 *       409: { description: Trải nghiệm đã có booking nên không thể xóa }
 */
router.get('/:id', controller.getAdminExperienceById);
router.put('/:id', controller.updateExperience);
router.delete('/:id', controller.deleteExperience);

/**
 * @swagger
 * /api/admin/experiences/{id}/status:
 *   patch:
 *     summary: Đổi trạng thái trải nghiệm
 *     description: Gửi active để hiện, hidden để ẩn hoặc draft để lưu nháp.
 *     tags: [Admin Experiences]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [active, draft, hidden], example: hidden }
 *           example: { status: hidden }
 *     responses:
 *       200:
 *         description: Đã đổi trạng thái
 *         content:
 *           application/json:
 *             example: { success: true, message: "Đã chuyển trạng thái trải nghiệm sang \"hidden\".", data: { experience_id: 41, status: "hidden" } }
 *       400: { description: ID hoặc trạng thái không hợp lệ }
 *       401: { description: Token thiếu hoặc không hợp lệ }
 *       403: { description: Tài khoản không có quyền Admin }
 *       404: { description: Không tìm thấy trải nghiệm }
 */
router.patch('/:id/status', controller.toggleExperienceStatus);

module.exports = router;
