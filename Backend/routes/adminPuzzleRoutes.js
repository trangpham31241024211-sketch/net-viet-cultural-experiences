const express = require("express");
const { createAdminPuzzleController } = require("../controllers/adminPuzzleController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");
function createAdminPuzzleRouter(dependencies = {}) {
 const router = express.Router();
 const controller = createAdminPuzzleController(dependencies);
 const middleware = createAuthMiddleware(dependencies);
 // Tất cả API quản lý Hành trình giải mã đều yêu cầu quyền Admin
 router.use(middleware.authenticateToken, middleware.requireAdmin);

 /**
  * @swagger
  * tags:
  *   name: Admin Puzzles
  *   description: Quản lý hành trình giải mã, câu đố, đáp án, gợi ý và trạng thái hiển thị (Admin)
  */

 /**
  * @swagger
  * components:
  *   schemas:
  *     AdminPuzzleWritePayload:
  *       type: object
  *       required:
  *         - experience_id
  *         - journey_key
  *         - puzzle_order
  *         - title
  *         - question
  *         - puzzle_type
  *         - shard_mark
  *         - shard_label
  *       properties:
  *         experience_id:
  *           type: integer
  *           minimum: 1
  *           description: ID trải nghiệm tồn tại trong database.
  *           example: 2
  *         journey_key:
  *           type: string
  *           pattern: '^[a-z0-9-]+$'
  *           description: Khóa hành trình, chỉ gồm chữ thường không dấu, số và dấu gạch ngang.
  *           example: bat-trang
  *         puzzle_order:
  *           type: integer
  *           minimum: 1
  *           description: Thứ tự câu đố, không được trùng trong cùng trải nghiệm.
  *           example: 4
  *         kicker:
  *           type: string
  *           description: Nhãn nhỏ phía trên tiêu đề; mặc định là THỬ THÁCH GIẢI MÃ.
  *         title:
  *           type: string
  *           maxLength: 255
  *           example: Bí mật men lam
  *         subtitle:
  *           type: string
  *           nullable: true
  *         question:
  *           type: string
  *           example: Men lam truyền thống có màu sắc đặc trưng nào?
  *         hint:
  *           type: string
  *           nullable: true
  *           example: Nghĩ đến màu gắn với tên loại men.
  *         puzzle_type:
  *           type: string
  *           enum: [mcq, keyword_text, order]
  *           description: Loại câu đố; cấu trúc options và answer_config phụ thuộc loại.
  *         options:
  *           type: array
  *           nullable: true
  *           description: mcq cần key/label; order cần stepId/title. Không dùng cho keyword_text.
  *           items:
  *             type: object
  *             properties:
  *               key:
  *                 type: string
  *                 example: A
  *               label:
  *                 type: string
  *                 example: Màu xanh lam
  *               stepId:
  *                 type: string
  *                 example: prepare-clay
  *               title:
  *                 type: string
  *                 example: Chuẩn bị đất
  *               desc:
  *                 type: string
  *         answer_config:
  *           type: object
  *           description: mcq dùng correctOption; keyword_text dùng keywords và tùy chọn minLength; order dùng correctOrder gồm đủ stepId.
  *           properties:
  *             correctOption:
  *               type: string
  *               example: A
  *             keywords:
  *               type: array
  *               items:
  *                 type: string
  *               example: [men lam, mau xanh]
  *             minLength:
  *               type: integer
  *               minimum: 1
  *               example: 3
  *             correctOrder:
  *               type: array
  *               items:
  *                 type: string
  *               example: [prepare-clay, shape, fire]
  *             successMessage:
  *               type: string
  *             wrongHint:
  *               type: string
  *         shard_code:
  *           type: string
  *           description: Mã hiển thị của mảnh manh mối; nếu bỏ trống sẽ được tạo mặc định.
  *           example: MANH MỐI 04
  *         shard_mark:
  *           type: string
  *           description: Từ khóa/mảnh ghép nhận được sau câu đố.
  *           example: MEN
  *         shard_label:
  *           type: string
  *           description: Mô tả mảnh manh mối.
  *           example: Sắc men lam truyền thống
  *         reward_voucher_code:
  *           type: string
  *           nullable: true
  *           example: PUZZLE10
  *         status:
  *           type: string
  *           enum: [active, hidden, draft]
  *           default: active
  *       example:
  *         experience_id: 2
  *         journey_key: bat-trang
  *         puzzle_order: 4
  *         kicker: THỬ THÁCH GIẢI MÃ
  *         title: Bí mật men lam
  *         question: Men lam truyền thống có màu sắc đặc trưng nào?
  *         hint: Nghĩ đến màu gắn với tên loại men.
  *         puzzle_type: mcq
  *         options:
  *           - key: A
  *             label: Màu xanh lam
  *           - key: B
  *             label: Màu đỏ
  *         answer_config:
  *           correctOption: A
  *           successMessage: Chính xác!
  *           wrongHint: Hãy nghĩ đến tên loại men.
  *         shard_mark: MEN
  *         shard_label: Sắc men lam truyền thống
  *         status: draft
  *     AdminPuzzle:
  *       type: object
  *       properties:
  *         puzzle_id:
  *           type: integer
  *         experience_id:
  *           type: integer
  *         journey_key:
  *           type: string
  *         puzzle_order:
  *           type: integer
  *         kicker:
  *           type: string
  *         title:
  *           type: string
  *         subtitle:
  *           type: string
  *           nullable: true
  *         question:
  *           type: string
  *         hint:
  *           type: string
  *           nullable: true
  *         puzzle_type:
  *           type: string
  *           enum: [mcq, keyword_text, order]
  *         options:
  *           type: array
  *           nullable: true
  *           items:
  *             type: object
  *         answer_config:
  *           type: object
  *         shard:
  *           type: object
  *           properties:
  *             code:
  *               type: string
  *             mark:
  *               type: string
  *             label:
  *               type: string
  *         reward_voucher_code:
  *           type: string
  *           nullable: true
  *         status:
  *           type: string
  *           enum: [active, hidden, draft]
  *         is_active:
  *           type: boolean
  *         solved_users_count:
  *           type: integer
  *         created_at:
  *           type: string
  *           nullable: true
  *         updated_at:
  *           type: string
  *           nullable: true
  */

 /**
  * @swagger
  * /api/admin/puzzles:
  *   get:
  *     summary: Lấy danh sách hành trình giải mã và KPI
  *     tags: [Admin Puzzles]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: query
  *         name: search
  *         schema:
  *           type: string
  *         description: Tìm theo tên trải nghiệm hoặc journey_key.
  *       - in: query
  *         name: status
  *         schema:
  *           type: string
  *           enum: [all, active, hidden, draft]
  *           default: all
  *         description: Lọc theo trạng thái tổng hợp của hành trình.
  *     responses:
  *       200:
  *         description: Danh sách hành trình, số lượng theo trạng thái và KPI.
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 success:
  *                   type: boolean
  *                 kpi:
  *                   type: object
  *                   properties:
  *                     total_journeys:
  *                       type: integer
  *                     active_journeys:
  *                       type: integer
  *                     total_puzzles:
  *                       type: integer
  *                     total_participants:
  *                       type: integer
  *                 counts:
  *                   type: object
  *                   properties:
  *                     all:
  *                       type: integer
  *                     active:
  *                       type: integer
  *                     hidden:
  *                       type: integer
  *                     draft:
  *                       type: integer
  *                 data:
  *                   type: array
  *                   items:
  *                     type: object
  *                     properties:
  *                       experience_id:
  *                         type: integer
  *                       journey_key:
  *                         type: string
  *                       experience_name:
  *                         type: string
  *                       total_puzzles:
  *                         type: integer
  *                       active_puzzles:
  *                         type: integer
  *                       hidden_puzzles:
  *                         type: integer
  *                       draft_puzzles:
  *                         type: integer
  *                       participants_count:
  *                         type: integer
  *                       total_solved_submissions:
  *                         type: integer
  *                       reward_voucher_code:
  *                         type: string
  *                         nullable: true
  *                       status:
  *                         type: string
  *                         enum: [active, hidden, draft]
  *                       updated_at:
  *                         type: string
  *                         nullable: true
  *       401:
  *         description: Thiếu hoặc token không hợp lệ.
  *       403:
  *         description: Tài khoản không có quyền Admin.
  *       503:
  *         description: Database chưa khả dụng.
  *       500:
  *         description: Lỗi khi lấy danh sách.
  */
 router.get("/", controller.getAdminPuzzleJourneys);

 /**
  * @swagger
  * /api/admin/puzzles/experience/{experienceId}:
  *   get:
  *     summary: Lấy chi tiết hành trình gồm câu đố, đáp án và gợi ý
  *     tags: [Admin Puzzles]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: experienceId
  *         required: true
  *         schema:
  *           type: integer
  *           minimum: 1
  *     responses:
  *       200:
  *         description: Chi tiết trải nghiệm và danh sách câu đố theo thứ tự.
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 success:
  *                   type: boolean
  *                 experience:
  *                   type: object
  *                   properties:
  *                     experience_id:
  *                       type: integer
  *                     experience_name:
  *                       type: string
  *                 total_puzzles:
  *                   type: integer
  *                 data:
  *                   type: array
  *                   items:
  *                     $ref: '#/components/schemas/AdminPuzzle'
  *       400:
  *         description: ID trải nghiệm không hợp lệ.
  *       404:
  *         description: Không tìm thấy trải nghiệm.
  *       401:
  *         description: Thiếu hoặc token không hợp lệ.
  *       403:
  *         description: Tài khoản không có quyền Admin.
  *       503:
  *         description: Database chưa khả dụng.
  *       500:
  *         description: Lỗi khi lấy chi tiết.
  */
 router.get("/experience/:experienceId", controller.getAdminPuzzleJourneyDetail);

 /**
  * @swagger
  * /api/admin/puzzles/experience/{experienceId}/status:
  *   patch:
  *     summary: Đổi trạng thái hiển thị của toàn bộ câu đố trong một hành trình
  *     description: Cập nhật tất cả câu đố thuộc trải nghiệm này; chỉ dùng trên hành trình phù hợp vì không chỉ đổi một câu đố.
  *     tags: [Admin Puzzles]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: experienceId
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
  *             required: [status]
  *             properties:
  *               status:
  *                 type: string
  *                 enum: [active, hidden, draft]
  *           example:
  *             status: hidden
  *     responses:
  *       200:
  *         description: Đã cập nhật trạng thái cho các câu đố trong hành trình.
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 success:
  *                   type: boolean
  *                 message:
  *                   type: string
  *                 data:
  *                   type: object
  *                   properties:
  *                     experience_id:
  *                       type: integer
  *                     status:
  *                       type: string
  *                     updated_puzzles:
  *                       type: integer
  *       400:
  *         description: ID hoặc status không hợp lệ.
  *       404:
  *         description: Không tìm thấy câu đố thuộc trải nghiệm.
  *       401:
  *         description: Thiếu hoặc token không hợp lệ.
  *       403:
  *         description: Tài khoản không có quyền Admin.
  *       503:
  *         description: Database chưa khả dụng.
  *       500:
  *         description: Lỗi khi cập nhật trạng thái.
  */
 router.patch("/experience/:experienceId/status", controller.updateAdminJourneyPuzzleStatus);

 /**
  * @swagger
  * /api/admin/puzzles:
  *   post:
  *     summary: Tạo câu đố mới kèm đáp án, gợi ý và manh mối
  *     description: Với mcq cần options có key/label và answer_config.correctOption; keyword_text cần answer_config.keywords; order cần options có stepId/title và answer_config.correctOrder.
  *     tags: [Admin Puzzles]
  *     security:
  *       - bearerAuth: []
  *     requestBody:
  *       required: true
  *       content:
  *         application/json:
  *           schema:
  *             $ref: '#/components/schemas/AdminPuzzleWritePayload'
  *     responses:
  *       201:
  *         description: Tạo câu đố thành công.
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 success:
  *                   type: boolean
  *                 message:
  *                   type: string
  *                 data:
  *                   $ref: '#/components/schemas/AdminPuzzle'
  *       400:
  *         description: Payload không hợp lệ; response có errors theo trường.
  *       404:
  *         description: Không tìm thấy trải nghiệm.
  *       409:
  *         description: Thứ tự câu đố đã tồn tại trong trải nghiệm.
  *       401:
  *         description: Thiếu hoặc token không hợp lệ.
  *       403:
  *         description: Tài khoản không có quyền Admin.
  *       503:
  *         description: Database chưa khả dụng.
  *       500:
  *         description: Lỗi khi tạo câu đố.
  */
 router.post("/", controller.createAdminPuzzle);

 /**
  * @swagger
  * /api/admin/puzzles/{puzzleId}:
  *   put:
  *     summary: Cập nhật toàn bộ nội dung câu đố, đáp án, gợi ý và manh mối
  *     description: PUT yêu cầu gửi lại đầy đủ payload hợp lệ như khi tạo, không phải cập nhật từng trường riêng lẻ.
  *     tags: [Admin Puzzles]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: puzzleId
  *         required: true
  *         schema:
  *           type: integer
  *           minimum: 1
  *     requestBody:
  *       required: true
  *       content:
  *         application/json:
  *           schema:
  *             $ref: '#/components/schemas/AdminPuzzleWritePayload'
  *     responses:
  *       200:
  *         description: Cập nhật thành công.
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 success:
  *                   type: boolean
  *                 message:
  *                   type: string
  *                 data:
  *                   $ref: '#/components/schemas/AdminPuzzle'
  *       400:
  *         description: ID hoặc payload không hợp lệ.
  *       404:
  *         description: Không tìm thấy câu đố.
  *       409:
  *         description: Thứ tự câu đố đã thuộc về câu khác trong hành trình.
  *       401:
  *         description: Thiếu hoặc token không hợp lệ.
  *       403:
  *         description: Tài khoản không có quyền Admin.
  *       503:
  *         description: Database chưa khả dụng.
  *       500:
  *         description: Lỗi khi cập nhật câu đố.
  */
 router.put("/:puzzleId", controller.updateAdminPuzzle);

 /**
  * @swagger
  * /api/admin/puzzles/{puzzleId}/status:
  *   patch:
  *     summary: Đổi trạng thái hiển thị của một câu đố
  *     description: Có thể gửi status active, hidden hoặc draft. Nếu bỏ body/status, API tự chuyển active sang hidden và trạng thái khác sang active.
  *     tags: [Admin Puzzles]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: puzzleId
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
  *                 enum: [active, hidden, draft]
  *           example:
  *             status: hidden
  *     responses:
  *       200:
  *         description: Trạng thái câu đố đã được cập nhật.
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 success:
  *                   type: boolean
  *                 message:
  *                   type: string
  *                 data:
  *                   type: object
  *                   properties:
  *                     puzzle_id:
  *                       type: integer
  *                     status:
  *                       type: string
  *                       enum: [active, hidden, draft]
  *                     is_active:
  *                       type: boolean
  *       400:
  *         description: ID hoặc status không hợp lệ.
  *       404:
  *         description: Không tìm thấy câu đố.
  *       401:
  *         description: Thiếu hoặc token không hợp lệ.
  *       403:
  *         description: Tài khoản không có quyền Admin.
  *       503:
  *         description: Database chưa khả dụng.
  *       500:
  *         description: Lỗi khi cập nhật trạng thái.
  */
 router.patch("/:puzzleId/status", controller.updateAdminPuzzleStatus);

 /**
  * @swagger
  * /api/admin/puzzles/{puzzleId}:
  *   delete:
  *     summary: Xóa một câu đố chưa có tiến độ người dùng
  *     description: Nếu đã có bất kỳ bản ghi tiến độ nào, API từ chối xóa với 409 và đề nghị ẩn câu đố.
  *     tags: [Admin Puzzles]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: puzzleId
  *         required: true
  *         schema:
  *           type: integer
  *           minimum: 1
  *     responses:
  *       200:
  *         description: Xóa câu đố thành công.
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 success:
  *                   type: boolean
  *                 message:
  *                   type: string
  *       400:
  *         description: ID câu đố không hợp lệ.
  *       404:
  *         description: Không tìm thấy câu đố.
  *       409:
  *         description: Không thể xóa vì câu đố đã có tiến độ; hãy ẩn thay vì xóa.
  *       401:
  *         description: Thiếu hoặc token không hợp lệ.
  *       403:
  *         description: Tài khoản không có quyền Admin.
  *       503:
  *         description: Database chưa khả dụng.
  *       500:
  *         description: Lỗi khi xóa câu đố.
  */
 router.delete("/:puzzleId", controller.deleteAdminPuzzle);
 return router;
}
const router = createAdminPuzzleRouter();
router.createAdminPuzzleRouter = createAdminPuzzleRouter;
module.exports = router;
