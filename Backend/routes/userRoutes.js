const express = require("express");
const { createUserController } = require("../controllers/userController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { uploadAvatar } = require("../middleware/uploadMiddleware");

const router = express.Router();
const userController = createUserController();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Hồ sơ và cài đặt tài khoản người dùng
 */

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Lấy hồ sơ của tài khoản đang đăng nhập
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Hồ sơ người dùng; các trường không có trong database được trả về null
 *       401:
 *         description: Thiếu hoặc token không hợp lệ
 *       404:
 *         description: Không tìm thấy tài khoản
 *       503:
 *         description: Database hoặc schema hồ sơ chưa khả dụng
 */
router.get("/profile", authenticateToken, userController.getMyProfile);

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Cập nhật các trường hồ sơ được phép
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               full_name:
 *                 type: string
 *                 maxLength: 100
 *               phone:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 20
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *               gender:
 *                 type: string
 *                 nullable: true
 *                 enum: [Nam, Nữ, Khác, male, female, other]
 *               address:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 255
 *               bio:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 200
 *             example:
 *               full_name: Nguyễn Văn An
 *               phone: "0901234567"
 *               date_of_birth: "2000-01-15"
 *               gender: Nam
 *               address: "Hà Nội"
 *     responses:
 *       200:
 *         description: Cập nhật hồ sơ thành công
 *       400:
 *         description: Dữ liệu không hợp lệ hoặc có trường không được phép
 *       401:
 *         description: Thiếu hoặc token không hợp lệ
 *       404:
 *         description: Không tìm thấy tài khoản
 *       501:
 *         description: Database chưa có cột cần thiết
 *       503:
 *         description: Database chưa khả dụng
 */
router.put("/profile", authenticateToken, userController.updateMyProfile);

/**
 * @swagger
 * /api/users/linked-accounts:
 *   patch:
 *     summary: Cập nhật trạng thái mô phỏng liên kết tài khoản
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [provider, linked]
 *             properties:
 *               provider:
 *                 type: string
 *                 enum: [google, facebook]
 *               linked:
 *                 type: boolean
 *             example:
 *               provider: google
 *               linked: true
 *     responses:
 *       200:
 *         description: Cập nhật trạng thái liên kết thành công
 *       400:
 *         description: Provider hoặc linked không hợp lệ
 *       401:
 *         description: Thiếu hoặc token không hợp lệ
 *       404:
 *         description: Không tìm thấy tài khoản
 *       501:
 *         description: Database chưa có cột trạng thái liên kết
 */
router.patch("/linked-accounts", authenticateToken, userController.toggleLinkedAccount);

/**
 * @swagger
 * /api/users/avatar:
 *   post:
 *     summary: Tải ảnh đại diện lên
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [avatar]
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Ảnh JPEG, PNG hoặc WebP, tối đa 2 MB
 *     responses:
 *       200:
 *         description: Tải ảnh đại diện thành công
 *       400:
 *         description: Thiếu file hoặc yêu cầu tải lên không hợp lệ
 *       401:
 *         description: Thiếu hoặc token không hợp lệ
 *       413:
 *         description: Ảnh vượt quá 2 MB
 *       415:
 *         description: File không phải ảnh JPEG, PNG hoặc WebP hợp lệ
 */
router.post("/avatar", authenticateToken, uploadAvatar, userController.updateAvatar);

module.exports = router;
