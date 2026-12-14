const express = require("express");

const {
  createAdminAuthController
} = require("../controllers/adminAuthController");

const {
  createAuthMiddleware
} = require("../middleware/authMiddleware");

function createAdminAuthRouter(dependencies = {}) {
  const router = express.Router();

  const controller = createAdminAuthController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  /**
   * @swagger
   * /api/admin/auth/login:
   *   post:
   *     summary: Admin login
   *     tags: [Admin Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [email, password]
   *             properties:
   *               email:
   *                 type: string
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: Admin login successful
   *       401:
   *         description: Invalid credentials
   *       403:
   *         description: Admin access denied
   */
  router.post("/login", controller.login);

  /**
   * @swagger
   * /api/admin/auth/me:
   *   get:
   *     summary: Get current Admin
   *     tags: [Admin Authentication]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Current Admin information
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Admin access required
   */
  router.get(
    "/me",
    middleware.authenticateToken,
    middleware.requireAdmin,
    controller.me
  );

  return router;
}

const router = createAdminAuthRouter();
router.createAdminAuthRouter = createAdminAuthRouter;

module.exports = router;