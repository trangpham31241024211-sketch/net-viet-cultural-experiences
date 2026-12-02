const express = require("express");
const { createAuthController } = require("../controllers/authController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");

function createAuthRouter(dependencies = {}) {
  const router = express.Router();
  const controller = createAuthController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  router.post("/register", controller.register);
  router.post("/login", controller.login);
  router.post("/change-password", middleware.authenticateToken, controller.changePassword);

  return router;
}

const router = createAuthRouter();
router.createAuthRouter = createAuthRouter;

module.exports = router;
