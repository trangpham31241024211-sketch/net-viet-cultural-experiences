const express = require("express");
const {
  createAdminVoucherController,
} = require("../controllers/adminVoucherController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");

function createAdminVoucherRouter(dependencies = {}) {
  const router = express.Router();

  const controller = createAdminVoucherController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  router.use(
    middleware.authenticateToken,
    middleware.requireAdmin
  );

  // Danh sách và KPI voucher
  router.get("/", controller.getAdminVouchers);

  // Lịch sử sử dụng - đặt trước route detail
  router.get("/:voucherId/history", controller.getAdminVoucherHistory);

  // Chi tiết voucher
  router.get("/:voucherId", controller.getAdminVoucherDetail);

  // Tạo voucher
  router.post("/", controller.createAdminVoucher);

  // Cập nhật voucher
  router.put("/:voucherId", controller.updateAdminVoucher);

  // Bật / tạm dừng voucher
  router.patch("/:voucherId/toggle", controller.toggleAdminVoucher);

  // Xóa voucher
  router.delete("/:voucherId", controller.deleteAdminVoucher);

  return router;
}

const router = createAdminVoucherRouter();
router.createAdminVoucherRouter = createAdminVoucherRouter;

module.exports = router;