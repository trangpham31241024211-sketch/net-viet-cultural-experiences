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
 router.get("/:reviewId", controller.getAdminReviewDetail);
 router.patch("/:reviewId/visibility", controller.toggleReviewVisibility);
 router.patch("/:reviewId/moderate", controller.moderateReview);
 router.delete("/:reviewId", controller.deleteAdminReview);
 return router;
}
const router = createAdminReviewRouter();
router.createAdminReviewRouter = createAdminReviewRouter;
module.exports = router;
