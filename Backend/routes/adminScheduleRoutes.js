const express = require('express');
const router = express.Router();
const adminScheduleController = require('../controllers/adminScheduleController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');
router.use(authenticateToken, requireAdmin);
/**
* @swagger
* tags:
*   name: Admin Schedules
*   description: API quản lý lịch tổ chức và sức chứa cho Admin Center
*/
/**
* @swagger
* /api/admin/schedules:
*   get:
*     summary: Lấy dữ liệu lịch tuần, danh sách ca, KPI và sức chứa
*     tags: [Admin Schedules]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: query
*         name: month
*         schema:
*           type: string
*           example: "2026-12"
*       - in: query
*         name: category
*         schema:
*           type: string
*           example: all
*       - in: query
*         name: status
*         schema:
*           type: string
*           enum: [all, open, almost_full, full, closed]
*           default: all
*       - in: query
*         name: tab
*         schema:
*           type: string
*           enum: [all, open, almost_full, full, closed]
*           default: all
*       - in: query
*         name: search
*         schema:
*           type: string
*       - in: query
*         name: page
*         schema:
*           type: integer
*           default: 1
*       - in: query
*         name: limit
*         schema:
*           type: integer
*           default: 6
*     responses:
*       200:
*         description: Thành công
*       401:
*         description: Chưa đăng nhập
*       403:
*         description: Không có quyền admin
*/
router.get('/', adminScheduleController.getAdminSchedules);
/**
* @swagger
* /api/admin/schedules:
*   post:
*     summary: Tạo lịch tổ chức mới và tự động sinh các ca theo ngày
*     tags: [Admin Schedules]
*     security:
*       - bearerAuth: []
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [schedule_name, experience_id, start_date, end_date, weekdays, max_capacity, slots]
*             properties:
*               schedule_name:
*                 type: string
*                 example: Lịch tổ chức làm gốm tháng 12
*               experience_id:
*                 type: integer
*                 example: 2
*               description:
*                 type: string
*                 example: Lịch tổ chức các buổi trải nghiệm làm gốm Bát Tràng
*               start_date:
*                 type: string
*                 example: "2026-12-01"
*               end_date:
*                 type: string
*                 example: "2026-12-10"
*               weekdays:
*                 type: array
*                 items:
*                   type: integer
*                 example: [3, 5, 6, 0]
*               excluded_dates:
*                 type: string
*                 example: "25/12/2026"
*               min_guests:
*                 type: integer
*                 example: 2
*               max_capacity:
*                 type: integer
*                 example: 15
*               break_minutes:
*                 type: integer
*                 example: 30
*               status:
*                 type: string
*                 enum: [active, draft]
*                 example: active
*               slots:
*                 type: array
*                 items:
*                   type: object
*                   properties:
*                     start_time:
*                       type: string
*                       example: "08:00"
*                     end_time:
*                       type: string
*                       example: "10:00"
*     responses:
*       201:
*         description: Tạo lịch và sinh ca thành công
*/
router.post('/', adminScheduleController.createScheduleRule);
/**
* @swagger
* /api/admin/schedules/shifts/{shiftId}:
*   put:
*     summary: Chỉnh sửa thông tin một ca trải nghiệm
*     tags: [Admin Schedules]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: shiftId
*         required: true
*         schema:
*           type: integer
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [shift_date, start_time, end_time, max_capacity]
*             properties:
*               shift_date:
*                 type: string
*                 example: "2026-12-01"
*               start_time:
*                 type: string
*                 example: "08:30"
*               end_time:
*                 type: string
*                 example: "12:00"
*               max_capacity:
*                 type: integer
*                 example: 20
*               status:
*                 type: string
*                 enum: [open, closed]
*                 example: open
*     responses:
*       200:
*         description: Cập nhật ca thành công
*/
router.put('/shifts/:shiftId', adminScheduleController.updateScheduleShift);
module.exports = router;
