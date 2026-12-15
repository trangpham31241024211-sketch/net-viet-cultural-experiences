const express = require('express');
const router = express.Router();
const myJourneyController = require('../controllers/myJourneyController');
const { authenticateToken } = require('../middleware/authMiddleware');
router.use(authenticateToken);
/**
* @swagger
* tags:
*   name: My Journeys
*   description: API quản lý hành trình cá nhân và các điểm dừng (Hành trình của tôi)
*/
/**
* @swagger
* /api/my-journeys:
*   get:
*     summary: Lấy danh sách hành trình của tôi (có lọc & phân trang)
*     description: Chỉ trả về hành trình có booking được liên kết bằng journey_id; hành trình đã lưu nhưng chưa đặt không xuất hiện.
*     tags: [My Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: query
*         name: status
*         schema:
*           type: string
*           enum: [all, planned, ongoing, completed, cancelled]
*           default: all
*       - in: query
*         name: page
*         schema:
*           type: integer
*           default: 1
*       - in: query
*         name: limit
*         schema:
*           type: integer
*           default: 2
*     responses:
*       200:
*         description: Thành công, trả về counts, pagination và danh sách hành trình kèm stops
*/
router.get('/', myJourneyController.getMyJourneys);
/**
* @swagger
* /api/my-journeys/{journeyId}:
*   get:
*     summary: Lấy chi tiết hành trình, điểm dừng đã lưu và điểm dừng đã booking
*     tags: [My Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: journeyId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Trả về `stops` cho lịch trình gốc và `booked_stops` theo booking mới nhất (nếu có)
*       404:
*         description: Không tìm thấy hành trình
*/
router.get('/:journeyId', myJourneyController.getMyJourneyById);
/**
* @swagger
* /api/my-journeys:
*   post:
*     summary: Tạo hành trình cá nhân mới
*     tags: [My Journeys]
*     security:
*       - bearerAuth: []
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [title, destination, duration_label, start_date, end_date]
*             properties:
*               experience_id:
*                 type: integer
*                 example: 2
*               title:
*                 type: string
*                 example: Hành trình Bát Tràng
*               destination:
*                 type: string
*                 example: HÀ NỘI
*               duration_label:
*                 type: string
*                 example: 2 NGÀY 1 ĐÊM
*               start_date:
*                 type: string
*                 example: "2026-11-16"
*               end_date:
*                 type: string
*                 example: "2026-11-17"
*               guests:
*                 type: integer
*                 example: 2
*               price_per_person:
*                 type: number
*                 example: 850000
*               route_summary:
*                 type: string
*                 example: "Chợ gốm → Làm gốm thủ công → Ăn trưa tại Bát Tràng → Bảo tàng Bát Tràng"
*               status:
*                 type: string
*                 enum: [planned, ongoing, completed]
*                 example: planned
*               stops:
*                 type: array
*                 items:
*                   type: object
*                   properties:
*                     stop_order:
*                       type: integer
*                     experience_id:
*                       type: integer
*                     experience_date:
*                       type: string
*                       format: date
*                     estimated_unit_price:
*                       type: number
*                     stop_time:
*                       type: string
*                     title:
*                       type: string
*                     description:
*                       type: string
*                     stop_status:
*                       type: string
*     responses:
*       201:
*         description: Tạo hành trình thành công
*/
router.post('/', myJourneyController.createMyJourney);
/**
* @swagger
* /api/my-journeys/{journeyId}/status:
*   patch:
*     summary: Cập nhật trạng thái hành trình
*     tags: [My Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: journeyId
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
*                 enum: [planned, ongoing, completed]
*     responses:
*       200:
*         description: Cập nhật thành công
*/
router.patch('/:journeyId/status', myJourneyController.updateMyJourneyStatus);
/**
* @swagger
* /api/my-journeys/{journeyId}/stops/{stopId}:
*   patch:
*     summary: Cập nhật trạng thái điểm dừng trong hành trình
*     tags: [My Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: journeyId
*         required: true
*         schema:
*           type: integer
*       - in: path
*         name: stopId
*         required: true
*         schema:
*           type: integer
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [stop_status]
*             properties:
*               stop_status:
*                 type: string
*                 example: Đã hoàn thành
*     responses:
*       200:
*         description: Cập nhật thành công
*/
router.patch('/:journeyId/stops/:stopId', myJourneyController.updateJourneyStopStatus);
/**
* @swagger
* /api/my-journeys/{journeyId}/cancel:
*   patch:
*     summary: Hủy booking của hành trình trước giờ khởi hành tối thiểu 48 giờ
*     tags: [My Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: journeyId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Booking hành trình đã được hủy
*       404:
*         description: Không tìm thấy booking của hành trình
*       409:
*         description: Booking không đủ điều kiện hủy
*/
router.patch('/:journeyId/cancel', myJourneyController.cancelMyJourneyBooking);
/**
* @swagger
* /api/my-journeys/{journeyId}:
*   delete:
*     summary: Xóa hành trình cá nhân
*     tags: [My Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: journeyId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Đã xóa hành trình
*/
router.delete('/:journeyId', myJourneyController.deleteMyJourney);
module.exports = router;
