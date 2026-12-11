
const express = require("express");
const reviewController = require("../controllers/reviewController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { uploadReviewPhotos } = require("../middleware/uploadReviewMiddleware");

const router = express.Router();

/**
 * @swagger
 * /api/reviews/eligibility:
 *   get:
 *     summary: Kiểm tra quyền đánh giá trải nghiệm
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: booking_detail_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Kết quả kiểm tra điều kiện đánh giá
 *       401:
 *         description: Chưa đăng nhập hoặc JWT không hợp lệ
 */
router.get("/eligibility", authenticateToken, reviewController.checkEligibility);

/**
 * @swagger
 * /api/reviews/me:
 *   get:
 *     summary: Lấy danh sách đánh giá của tài khoản hiện tại
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách đánh giá của người dùng
 *       401:
 *         description: Chưa đăng nhập hoặc JWT không hợp lệ
 */
router.get("/me", authenticateToken, reviewController.getMyReviews);

/**
 * @swagger
 * /api/reviews/{experienceId}:
 *   get:
 *     summary: Lấy danh sách đánh giá của một trải nghiệm
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: experienceId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Danh sách đánh giá
 *       400:
 *         description: experienceId không hợp lệ
 */
router.get("/:experienceId", reviewController.getReviewsByExperience);

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Tạo đánh giá trải nghiệm
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [booking_detail_id, rating]
 *             properties:
 *               booking_detail_id:
 *                 type: integer
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               guide_rating:
 *                 type: integer
 *               culture_rating:
 *                 type: integer
 *               organization_rating:
 *                 type: integer
 *               value_rating:
 *                 type: integer
 *               comment:
 *                 type: string
 *               cultural_moment:
 *                 type: string
 *               is_public_name:
 *                 type: boolean
 *               review_images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Đánh giá đã được tạo
 *       401:
 *         description: Chưa đăng nhập hoặc JWT không hợp lệ
 *       409:
 *         description: Đã đánh giá đơn đặt chỗ này
 */
router.post(
  "/",
  authenticateToken,
  uploadReviewPhotos,
  reviewController.createReview
);

module.exports = router;
