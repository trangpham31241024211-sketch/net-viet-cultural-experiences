const express = require("express");
const diaryController = require("../controllers/diaryController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { uploadDiaryPhoto } = require("../middleware/uploadDiaryMiddleware");

const router = express.Router();

/**
 * @swagger
 * /api/diaries/photos/{photoId}/image:
 *   get:
 *     summary: Tải ảnh nhật ký riêng tư
 *     description: Chỉ chủ sở hữu đã xác thực mới xem được ảnh. Ảnh không được phục vụ qua URL uploads công khai.
 *     tags: [Diaries]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: photoId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Nội dung ảnh Diary
 *         headers:
 *           Cache-Control: { schema: { type: string, example: "private, no-store, max-age=0" } }
 *         content:
 *           image/jpeg: { schema: { type: string, format: binary } }
 *           image/png: { schema: { type: string, format: binary } }
 *           image/webp: { schema: { type: string, format: binary } }
 *       401: { description: Thiếu hoặc JWT không hợp lệ/hết hạn }
 *       404: { description: Không tìm thấy ảnh hoặc người dùng không có quyền truy cập }
 */
router.get("/photos/:photoId/image", authenticateToken, diaryController.getDiaryPhotoImage);

/**
 * @swagger
 * /api/diaries/journey/{journeyId}:
 *   get:
 *     summary: Lấy nhật ký các điểm dừng của hành trình
 *     tags: [Diaries]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: journeyId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200: { description: Nhật ký, ảnh và tiến độ hành trình }
 *       401: { description: Thiếu hoặc không hợp lệ JWT }
 *       400: { description: journeyId không hợp lệ }
 */
router.get("/journey/:journeyId", authenticateToken, diaryController.getJourneyDiaries);

/**
 * @swagger
 * /api/diaries:
 *   post:
 *     summary: Tạo nhật ký cho một điểm dừng
 *     tags: [Diaries]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [journey_id, experience_id, stop_order]
 *             properties:
 *               journey_id: { type: integer, minimum: 1 }
 *               experience_id: { type: integer, minimum: 1 }
 *               stop_order: { type: integer, minimum: 1 }
 *               visit_date: { type: string, format: date, nullable: true }
 *               place_name: { type: string, maxLength: 150, nullable: true }
 *               caption: { type: string, maxLength: 100, nullable: true }
 *               story: { type: string }
 *               is_checked_in: { oneOf: [{ type: boolean }, { type: integer, enum: [0, 1] }] }
 *     responses:
 *       201: { description: Nhật ký đã được tạo }
 *       400: { description: Dữ liệu không hợp lệ }
 *       401: { description: Thiếu hoặc không hợp lệ JWT }
 */
router.post("/", authenticateToken, diaryController.createDiary);

/**
 * @swagger
 * /api/diaries/{diaryId}:
 *   put:
 *     summary: Cập nhật nhật ký thuộc tài khoản hiện tại
 *     tags: [Diaries]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: diaryId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, description: Chỉ nhận các trường nghiệp vụ của diary entry }
 *     responses:
 *       200: { description: Nhật ký đã được cập nhật }
 *       400: { description: Dữ liệu không hợp lệ }
 *       401: { description: Thiếu hoặc không hợp lệ JWT }
 *       404: { description: Không tìm thấy nhật ký thuộc user hiện tại }
 */
router.put("/:diaryId", authenticateToken, diaryController.updateDiary);

/**
 * @swagger
 * /api/diaries/{diaryId}:
 *   delete:
 *     summary: Xóa nhật ký và các ảnh của nhật ký
 *     tags: [Diaries]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: diaryId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200: { description: Nhật ký đã được xóa }
 *       401: { description: Thiếu hoặc không hợp lệ JWT }
 *       404: { description: Không tìm thấy nhật ký thuộc user hiện tại }
 */
router.delete("/:diaryId", authenticateToken, diaryController.deleteDiary);

/**
 * @swagger
 * /api/diaries/{diaryId}/photos:
 *   post:
 *     summary: Tải ảnh kỷ niệm lên điểm dừng
 *     tags: [Diaries]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: diaryId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [photo]
 *             properties:
 *               photo: { type: string, format: binary }
 *     responses:
 *       201: { description: Ảnh đã lưu và điểm dừng được check-in }
 *       401: { description: Thiếu hoặc không hợp lệ JWT }
 *       404: { description: Không tìm thấy nhật ký thuộc user hiện tại }
 *       413: { description: Ảnh vượt quá 5 MB }
 *       415: { description: MIME hoặc chữ ký file không được hỗ trợ }
 */
router.post(
  "/:diaryId/photos",
  authenticateToken,
  diaryController.ensureDiaryOwner,
  uploadDiaryPhoto,
  diaryController.addDiaryPhoto
);

/**
 * @swagger
 * /api/diaries/{diaryId}/photos/{photoId}:
 *   delete:
 *     summary: Xóa ảnh của một điểm dừng
 *     tags: [Diaries]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: diaryId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *       - in: path
 *         name: photoId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       200: { description: Ảnh đã xóa; cover được chuyển nếu cần }
 *       401: { description: Thiếu hoặc không hợp lệ JWT }
 *       404: { description: Không tìm thấy ảnh thuộc diary và user hiện tại }
 */
router.delete("/:diaryId/photos/:photoId", authenticateToken, diaryController.deleteDiaryPhoto);

module.exports = router;
