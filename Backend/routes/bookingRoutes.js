const express = require('express');
const { createBookingController } = require('../controllers/bookingController');
const { createMyExperienceController } = require('../controllers/myExperienceController');
const { createAuthMiddleware } = require('../middleware/authMiddleware');

function createBookingRouter(dependencies = {}) {
    const router = express.Router();
    const bookingController = createBookingController(dependencies);
    const historyController = createMyExperienceController(dependencies);
    const middleware = createAuthMiddleware(dependencies);

    /**
     * @swagger
     * tags:
     *   name: Bookings
     *   description: API đặt chỗ, xem lịch sử booking và hủy booking của khách hàng
     */

    /**
     * @swagger
     * /api/bookings:
     *   get:
     *     summary: Lấy danh sách lịch sử booking và trạng thái đơn của tài khoản hiện tại
     *     tags: [Bookings]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: status
     *         schema:
     *           type: string
     *           enum: [all, upcoming, ongoing, completed, cancelled]
     *           default: all
     *         description: Lọc theo trạng thái đơn đặt
     *     responses:
     *       200:
     *         description: Danh sách đơn đặt và số lượng theo từng trạng thái
     *       400:
     *         description: Trạng thái lọc không hợp lệ
     *       401:
     *         description: Chưa đăng nhập hoặc JWT không hợp lệ
     */
    router.get('/', middleware.authenticateToken, historyController.getMyExperiences);

    /**
     * @swagger
     * /api/bookings/{bookingId}:
     *   get:
     *     summary: Xem chi tiết đơn đặt, thông tin người đặt và trạng thái đơn
     *     tags: [Bookings]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: bookingId
     *         required: true
     *         schema:
     *           type: integer
     *           minimum: 1
     *     responses:
     *       200:
     *         description: Chi tiết booking, thông tin người đặt và các trải nghiệm
     *       400:
     *         description: Mã booking không hợp lệ
     *       401:
     *         description: Chưa đăng nhập hoặc JWT không hợp lệ
     *       404:
     *         description: Không tìm thấy booking thuộc tài khoản
     */
    router.get('/:bookingId', middleware.authenticateToken, historyController.getMyExperienceDetail);

    /**
     * @swagger
     * /api/bookings:
     *   post:
     *     summary: Tạo booking trải nghiệm mới (kiểm tra lịch, chỗ trống, người đặt, tổng tiền)
     *     tags: [Bookings]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required: [items]
     *             properties:
     *               items:
     *                 type: array
     *                 items:
     *                   type: object
     *                   required: [experience_id, schedule_id, experience_date, participants]
     *                   properties:
     *                     experience_id:
     *                       type: integer
     *                       example: 9
     *                     schedule_id:
     *                       type: integer
     *                       example: 1
     *                     experience_date:
     *                       type: string
     *                       example: 2026-12-20
     *                     participants:
     *                       type: array
     *                       items:
     *                         type: object
     *                         required: [price_id, quantity]
     *                         properties:
     *                           price_id:
     *                             type: integer
     *                             example: 9
     *                           quantity:
     *                             type: integer
     *                             example: 2
     *               customer_note:
     *                 type: string
     *                 example: Vui lòng gọi trước khi đến.
     *     responses:
     *       201:
     *         description: Đã tiếp nhận booking; đơn đang chờ thanh toán
     *       400:
     *         description: Dữ liệu đầu vào hoặc hồ sơ người đặt không hợp lệ
     *       401:
     *         description: Chưa đăng nhập hoặc JWT không hợp lệ
     *       404:
     *         description: Không tìm thấy experience, schedule hoặc price
     *       409:
     *         description: Không đủ chỗ trống, lịch không hoạt động, chưa cấu hình sức chứa hoặc giá hết hiệu lực
     */
    router.post('/', middleware.authenticateToken, bookingController.createBooking);

    /**
     * @swagger
     * /api/bookings/{bookingId}/cancel:
     *   patch:
     *     summary: Hủy booking theo điều kiện (trạng thái hợp lệ và trước giờ bắt đầu >= 48 giờ)
     *     tags: [Bookings]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: bookingId
     *         required: true
     *         schema:
     *           type: integer
     *           minimum: 1
     *     responses:
     *       200:
     *         description: Hủy booking thành công
     *       400:
     *         description: Mã booking không hợp lệ
     *       401:
     *         description: Chưa đăng nhập hoặc JWT không hợp lệ
     *       404:
     *         description: Không tìm thấy booking thuộc tài khoản
     *       409:
     *         description: Booking đã hủy, đã hoàn thành hoặc không đủ điều kiện hủy (>= 48 giờ)
     */
    router.patch('/:bookingId/cancel', middleware.authenticateToken, historyController.cancelMyExperience);

    return router;
}

const router = createBookingRouter();
router.createBookingRouter = createBookingRouter;
module.exports = router;
