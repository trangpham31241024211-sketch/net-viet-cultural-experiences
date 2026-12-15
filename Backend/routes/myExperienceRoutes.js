
const express = require("express");
const myExperienceController = require("../controllers/myExperienceController");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: My Experiences
 *   description: Quản lý trải nghiệm đã đặt của người dùng
 */

/**
 * @swagger
 * /api/my-experiences:
 *   get:
 *     summary: Lấy danh sách trải nghiệm đã đặt của tài khoản hiện tại
 *     tags: [My Experiences]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, upcoming, ongoing, completed, cancelled]
 *           default: all
 *         description: Lọc theo trạng thái trải nghiệm
 *       - in: query
 *         name: include_journey_bookings
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Bao gồm booking gắn với hành trình; dùng để hiển thị đánh giá trong tab hành trình
 *     responses:
 *       200:
 *         description: Danh sách booking và số lượng theo từng tab
 *       400:
 *         description: Trạng thái lọc không hợp lệ
 *       401:
 *         description: Thiếu hoặc JWT không hợp lệ
 *       500:
 *         description: Lỗi xử lý dữ liệu
 */
router.get("/", authenticateToken, myExperienceController.getMyExperiences);

/**
 * @swagger
 * /api/my-experiences/{bookingId}:
 *   get:
 *     summary: Xem chi tiết booking thuộc tài khoản hiện tại
 *     tags: [My Experiences]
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
 *         description: Chi tiết booking và các trải nghiệm
 *       400:
 *         description: Mã booking không hợp lệ
 *       401:
 *         description: Thiếu hoặc JWT không hợp lệ
 *       404:
 *         description: Không tìm thấy booking thuộc tài khoản
 */
router.get("/:bookingId", authenticateToken, myExperienceController.getMyExperienceDetail);

/**
 * @swagger
 * /api/my-experiences/{bookingId}/cancel:
 *   patch:
 *     summary: Hủy booking sắp diễn ra
 *     tags: [My Experiences]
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
 *         description: Hủy booking thành công; payment paid chuyển thành refunded
 *       400:
 *         description: Mã booking không hợp lệ
 *       401:
 *         description: Thiếu hoặc JWT không hợp lệ
 *       404:
 *         description: Không tìm thấy booking thuộc tài khoản
 *       409:
 *         description: Booking đã hủy, đã hoàn thành hoặc không đủ điều kiện hủy
 */
router.patch("/:bookingId/cancel", authenticateToken, myExperienceController.cancelMyExperience);

module.exports = router;
