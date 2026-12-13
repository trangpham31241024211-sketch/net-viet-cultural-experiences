const express = require("express");
const puzzleController = require("../controllers/puzzleController");
const { authenticateToken } = require("../middleware/authMiddleware");
const router = express.Router();
/**
* @swagger
* tags:
*   name: Puzzles
*   description: Hành trình giải mã, kiểm tra đáp án và tiến độ mở khóa câu tiếp theo
*/
/**
* @swagger
* /api/puzzles/progress:
*   get:
*     summary: Lấy tổng hợp tiến độ giải mã của tài khoản hiện tại
*     tags: [Puzzles]
*     security: [{ bearerAuth: [] }]
*     responses:
*       200: { description: Tiến độ giải mã theo từng trải nghiệm }
*       401: { description: Chưa đăng nhập }
*/
router.get("/progress", authenticateToken, puzzleController.getMyPuzzleProgress);
/**
* @swagger
* /api/puzzles/experience/{experienceId}:
*   get:
*     summary: Lấy câu đố, gợi ý và tiến độ hiện tại (chỉ người đã đặt & thanh toán trải nghiệm)
*     tags: [Puzzles]
*     security: [{ bearerAuth: [] }]
*     parameters:
*       - in: path
*         name: experienceId
*         required: true
*         schema: { type: integer, minimum: 1 }
*     responses:
*       200: { description: Bộ câu đố kèm trạng thái mở khóa từng câu }
*       401: { description: Chưa đăng nhập }
*       403: { description: Chưa đặt/thanh toán trải nghiệm nên không có quyền truy cập }
*       404: { description: Không tìm thấy bộ câu đố }
*/
router.get("/experience/:experienceId", authenticateToken, puzzleController.getExperiencePuzzles);
/**
* @swagger
* /api/puzzles/{puzzleId}/submit:
*   post:
*     summary: Gửi câu trả lời, kiểm tra đúng/sai, lưu tiến độ và mở khóa câu tiếp theo
*     tags: [Puzzles]
*     security: [{ bearerAuth: [] }]
*     parameters:
*       - in: path
*         name: puzzleId
*         required: true
*         schema: { type: integer, minimum: 1 }
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [answer]
*             properties:
*               answer:
*                 description: "'B' cho trắc nghiệm | chuỗi ngắn cho tự luận | mảng ['clay','shape','glaze','kiln'] cho sắp xếp"
*     responses:
*       200: { description: Kết quả đúng/sai, manh mối mở được và trạng thái mở câu tiếp theo }
*       400: { description: Thiếu hoặc sai định dạng câu trả lời }
*       401: { description: Chưa đăng nhập }
*       403: { description: Chưa đủ điều kiện trải nghiệm hoặc câu đố chưa được mở khóa }
*/
router.post("/:puzzleId/submit", authenticateToken, puzzleController.submitPuzzleAnswer);
module.exports = router;
