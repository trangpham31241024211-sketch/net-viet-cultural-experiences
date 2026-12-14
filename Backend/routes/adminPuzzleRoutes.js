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
 router.get("/", controller.getAdminPuzzleJourneys);
 router.get("/experience/:experienceId", controller.getAdminPuzzleJourneyDetail);
 router.patch("/experience/:experienceId/status", controller.updateAdminJourneyPuzzleStatus);
 router.post("/", controller.createAdminPuzzle);
 router.put("/:puzzleId", controller.updateAdminPuzzle);
 router.patch("/:puzzleId/status", controller.updateAdminPuzzleStatus);
 router.delete("/:puzzleId", controller.deleteAdminPuzzle);
 return router;
}
const router = createAdminPuzzleRouter();
router.createAdminPuzzleRouter = createAdminPuzzleRouter;
module.exports = router;
