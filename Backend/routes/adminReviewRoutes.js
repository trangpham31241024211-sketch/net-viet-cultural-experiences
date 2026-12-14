const express = require("express");
const { createAdminReviewController } = require("../controllers/adminReviewController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");
function createAdminReviewRouter(dependencies = {}) {
 const router = express.Router();
 const controller = createAdminReviewController(dependencies);
 const middleware = createAuthMiddleware(dependencies);
 // Tất cả API kiểm duyệt đánh giá đều yêu cầu đăng nhập và có quyền Admin
 router.use(middleware.authenticateToken, middleware.requireAdmin);
 /**
  * @swagger
  * tags:
  *   name: Admin Reviews
  *   description: Kiểm duyệt đánh giá, ẩn/hiện và xử lý đánh giá vi phạm (Admin)
  */
 /**
  * @swagger
  * /api/admin/reviews:
  *   get:
  *     summary: Lấy danh sách đánh giá kèm KPI, bộ lọc trạng thái/số sao và phân trang
  *     tags: [Admin Reviews]
  *     security: [{ bearerAuth: [] }]
  *     parameters:
  *       - in: query
  *         name: search
  *         schema: { type: string }
  *       - in: query
  *         name: status
  *         schema: { type: string, enum: [all, visible, hidden, flagged, rejected], default: all }
  *       - in: query
  *         name: rating
  *         schema: { type: string, default: all }
  *       - in: query
  *         name: experience_id
  *         schema: { type: integer, minimum: 1 }
  *       - in: query
  *         name: sort
  *         schema: { type: string, enum: [newest, lowest_rating, highest_rating], default: newest }
  *       - in: query
  *         name: page
  *         schema: { type: integer, minimum: 1, default: 1 }
  *       - in: query
  *         name: limit
  *         schema: { type: integer, minimum: 1, maximum: 50, default: 10 }
  *     responses:
  *       200: { description: Danh sách đánh giá và thống kê kiểm duyệt }
  *       401: { description: Chưa đăng nhập }
  *       403: { description: Không có quyền Admin }
  */
 router.get("/", controller.getAdminReviews);
 /**
  * @swagger
  * /api/admin/reviews/{reviewId}:
  *   get:
  *     summary: Xem chi tiết đánh giá và lịch sử kiểm duyệt
  *     tags: [Admin Reviews]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: reviewId
  *         required: true
  *         schema:
  *           type: integer
  *           minimum: 1
  *     responses:
  *       200:
  *         description: Chi tiết đánh giá, ảnh và moderation_logs
  *       400:
  *         description: Mã đánh giá không hợp lệ
  *       401:
  *         description: Chưa đăng nhập hoặc JWT không hợp lệ
  *       403:
  *         description: Không có quyền Admin
  *       404:
  *         description: Không tìm thấy đánh giá
  */
 router.get("/:reviewId", controller.getAdminReviewDetail);
 /**
  * @swagger
  * /api/admin/reviews/{reviewId}/visibility:
  *   patch:
  *     summary: Ẩn hoặc hiện một đánh giá
  *     description: Nếu bỏ status, API tự đảo trạng thái hiện tại. Khi truyền status, chỉ nhận visible hoặc hidden.
  *     tags: [Admin Reviews]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: reviewId
  *         required: true
  *         schema:
  *           type: integer
  *           minimum: 1
  *     requestBody:
  *       required: false
  *       content:
  *         application/json:
  *           schema:
  *             type: object
  *             properties:
  *               status:
  *                 type: string
  *                 enum: [visible, hidden]
  *               reason:
  *                 type: string
  *               note:
  *                 type: string
  *           example:
  *             status: hidden
  *             reason: Nội dung cần rà soát
  *             note: Ẩn tạm thời trong khi kiểm tra
  *     responses:
  *       200:
  *         description: Đã cập nhật trạng thái hiển thị
  *       400:
  *         description: Mã đánh giá hoặc trạng thái không hợp lệ
  *       401:
  *         description: Chưa đăng nhập hoặc JWT không hợp lệ
  *       403:
  *         description: Không có quyền Admin
  *       404:
  *         description: Không tìm thấy đánh giá
  */
 router.patch("/:reviewId/visibility", controller.toggleReviewVisibility);
 /**
  * @swagger
  * /api/admin/reviews/{reviewId}/moderate:
  *   patch:
  *     summary: Xử lý đánh giá vi phạm, gắn cờ hoặc duyệt đánh giá
  *     description: reason bắt buộc khi action là flag hoặc reject_violation.
  *     tags: [Admin Reviews]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: reviewId
  *         required: true
  *         schema:
  *           type: integer
  *           minimum: 1
  *     requestBody:
  *       required: true
  *       content:
  *         application/json:
  *           schema:
  *             type: object
  *             required: [action]
  *             properties:
  *               action:
  *                 type: string
  *                 enum: [flag, reject_violation, approve, hide, show]
  *               reason:
  *                 type: string
  *                 description: Bắt buộc với flag và reject_violation
  *               note:
  *                 type: string
  *           examples:
  *             flag:
  *               summary: Gắn cờ để rà soát
  *               value:
  *                 action: flag
  *                 reason: Nội dung có dấu hiệu spam
  *                 note: Chuyển cho người kiểm duyệt rà soát
  *             rejectViolation:
  *               summary: Xác nhận vi phạm và ẩn đánh giá
  *               value:
  *                 action: reject_violation
  *                 reason: Nội dung quảng cáo không liên quan
  *             approve:
  *               summary: Duyệt hoặc hiện lại đánh giá
  *               value:
  *                 action: approve
  *                 note: Nội dung phù hợp
  *     responses:
  *       200:
  *         description: Đã cập nhật trạng thái kiểm duyệt
  *       400:
  *         description: Hành động không hợp lệ hoặc thiếu lý do (VIOLATION_REASON_REQUIRED)
  *       401:
  *         description: Chưa đăng nhập hoặc JWT không hợp lệ
  *       403:
  *         description: Không có quyền Admin
  *       404:
  *         description: Không tìm thấy đánh giá
  */
 router.patch("/:reviewId/moderate", controller.moderateReview);
 /**
  * @swagger
  * /api/admin/reviews/{reviewId}:
  *   delete:
  *     summary: Xóa đánh giá
  *     tags: [Admin Reviews]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: reviewId
  *         required: true
  *         schema:
  *           type: integer
  *           minimum: 1
  *     responses:
  *       200:
  *         description: Đã xóa đánh giá và tính lại điểm trải nghiệm
  *       400:
  *         description: Mã đánh giá không hợp lệ
  *       401:
  *         description: Chưa đăng nhập hoặc JWT không hợp lệ
  *       403:
  *         description: Không có quyền Admin
  *       404:
  *         description: Không tìm thấy đánh giá
  */
 router.delete("/:reviewId", controller.deleteAdminReview);
 return router;
}
const router = createAdminReviewRouter();
router.createAdminReviewRouter = createAdminReviewRouter;
module.exports = router;
