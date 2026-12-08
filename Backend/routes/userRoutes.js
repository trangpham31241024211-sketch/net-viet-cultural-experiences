const express = require("express");
const { createUserController } = require("../controllers/userController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { uploadAvatar } = require("../middleware/uploadMiddleware");

const router = express.Router();
const userController = createUserController();

router.get("/profile", authenticateToken, userController.getMyProfile);
router.put("/profile", authenticateToken, userController.updateMyProfile);
router.patch("/linked-accounts", authenticateToken, userController.toggleLinkedAccount);
router.post("/avatar", authenticateToken, uploadAvatar, userController.updateAvatar);

module.exports = router;
