
const express = require("express");
const {
  createAdminBookingController,
} = require("../controllers/adminBookingController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");

function createAdminBookingRouter(dependencies = {}) {
  const router = express.Router();

  const controller = createAdminBookingController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  // Tất cả API quản lý booking đều yêu cầu quyền admin.
  router.use(
    middleware.authenticateToken,
    middleware.requireAdmin
  );

  // 1. Danh sách booking, KPI, bộ lọc và phân trang.
  router.get("/", controller.getAdminBookings);

  // 2. Chi tiết một booking.
  router.get("/:bookingId", controller.getAdminBookingDetail);

  // 3. Tạo booking thủ công.
  router.post("/", controller.createAdminBooking);

  // 4. Cập nhật trạng thái booking.
  router.patch(
    "/:bookingId/status",
    controller.updateAdminBookingStatus
  );

  // 5. Cập nhật ghi chú nội bộ.
  router.patch(
    "/:bookingId/note",
    controller.updateAdminBookingNote
  );

  // 6. Cập nhật từng trải nghiệm trong booking.
  router.patch(
    "/:bookingId/items/:detailId",
    controller.updateAdminBookingItem
  );

  // 7. Ghi nhận yêu cầu gửi lại xác nhận.
  router.post(
    "/:bookingId/resend-confirmation",
    controller.resendAdminBookingConfirmation
  );

  return router;
}

const router = createAdminBookingRouter();

router.createAdminBookingRouter = createAdminBookingRouter;

module.exports = router;
