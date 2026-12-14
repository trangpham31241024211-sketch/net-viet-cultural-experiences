
const express = require("express");
const { createAuthController } = require("../controllers/authController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");

function createAuthRouter(dependencies = {}) {
  const router = express.Router();
  const controller = createAuthController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  /**
   * @swagger
   * tags:
   *   name: Auth
   *   description: API đăng ký, đăng nhập và quản lý mật khẩu
   */

  /**
   * @swagger
   * /api/auth/register:
   *   post:
   *     summary: Đăng ký tài khoản mới
   *     tags: [Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - full_name
   *               - email
   *               - password
   *             properties:
   *               full_name:
   *                 type: string
   *                 example: Test User
   *               email:
   *                 type: string
   *                 example: test@example.com
   *               phone:
   *                 type: string
   *                 example: "0901234567"
   *               password:
   *                 type: string
   *                 example: Test123456
   *     responses:
   *       201:
   *         description: Đăng ký thành công
   *       400:
   *         description: Dữ liệu đăng ký không hợp lệ
   *       409:
   *         description: Email đã tồn tại
   *       500:
   *         description: Lỗi cấu hình xác thực hoặc máy chủ
   */
  router.post("/register", controller.register);

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     summary: Đăng nhập tài khoản
   *     tags: [Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *             properties:
   *               email:
   *                 type: string
   *                 example: test@example.com
   *               password:
   *                 type: string
   *                 example: Test123456
   *     responses:
   *       200:
   *         description: Đăng nhập thành công
   *       400:
   *         description: Dữ liệu không hợp lệ
   *       401:
   *         description: Email hoặc mật khẩu không chính xác
   *       500:
   *         description: Lỗi máy chủ
   */
  router.post("/login", controller.login);

  /**
   * @swagger
   * /api/auth/change-password:
   *   post:
   *     summary: Đổi mật khẩu
   *     tags: [Auth]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - current_password
   *               - new_password
   *             properties:
   *               current_password:
   *                 type: string
   *                 example: Test123456
   *               new_password:
   *                 type: string
   *                 example: NewPass123
   *     responses:
   *       200:
   *         description: Đổi mật khẩu thành công
   *       400:
   *         description: Dữ liệu không hợp lệ
   *       401:
   *         description: Token không hợp lệ hoặc mật khẩu hiện tại không đúng
   *       403:
   *         description: Không có quyền thực hiện
   */
  router.post(
    "/change-password",
    middleware.authenticateToken,
    controller.changePassword
  );

  return router;
}

const router = createAuthRouter();
router.createAuthRouter = createAuthRouter;

module.exports = router;
