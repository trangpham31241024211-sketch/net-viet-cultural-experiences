const express = require("express");
const { createPaymentController } = require("../controllers/paymentController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");
function createPaymentRouter(dependencies = {}) {
 const router = express.Router();
 const controller = createPaymentController(dependencies);
 const middleware = createAuthMiddleware(dependencies);
 /**
  * @swagger
  * tags:
  *   name: Payment
  *   description: API thanh toán VNPay Sandbox và kiểm tra trạng thái giao dịch
  */
 /**
  * @swagger
  * /api/payment/vnpay/create-payment-url:
  *   post:
  *     summary: Tạo booking và lấy link thanh toán VNPay Sandbox
  *     tags: [Payment]
  *     security:
  *       - bearerAuth: []
  *     requestBody:
  *       required: true
  *       content:
  *         application/json:
  *           schema:
  *             type: object
  *             required: [items]
  *             properties:
  *               items:
  *                 type: array
  *                 items:
  *                   type: object
  *                   properties:
  *                     experience_id:
  *                       type: integer
  *                       example: 2
  *                     price_id:
  *                       type: integer
  *                       description: Selected exact price row returned by GET /api/pricing/{experienceId}
  *                       example: 47
  *                     schedule_id:
  *                       type: integer
  *                       nullable: true
  *                       example: 34
  *                     experience_date:
  *                       type: string
  *                       example: "2026-12-20"
  *                     quantity:
  *                       type: integer
  *                       example: 2
  *               coupon_code:
  *                 type: string
  *                 example: NETVIET10
  *               customer_note:
  *                 type: string
  *                 example: Khách đến sớm 15 phút
  *     responses:
  *       200:
  *         description: Trả về payment_url của VNPay Sandbox
  *       400:
  *         description: Dữ liệu hoặc số tiền không hợp lệ
  *       401:
  *         description: Chưa đăng nhập
  */
 router.post("/vnpay/create-payment-url", middleware.authenticateToken, controller.createVnpayPaymentUrl);
 /**
  * @swagger
  * /api/payment/vnpay-return:
  *   get:
  *     summary: Return URL nhận kết quả từ VNPay và chuyển hướng về Frontend
  *     tags: [Payment]
  *     responses:
  *       302:
  *         description: Chuyển hướng về payment.html kèm vnpay_status
  */
 router.get("/vnpay-return", controller.vnpayReturn);
 /**
  * @swagger
  * /api/payment/vnpay-ipn:
  *   get:
  *     summary: IPN Callback từ cổng VNPay (server-to-server)
  *     tags: [Payment]
  *     responses:
  *       200:
  *         description: Trả JSON RspCode theo chuẩn VNPay
  */
 router.get("/vnpay-ipn", controller.vnpayIpn);
 /**
  * @swagger
  * /api/payment/offline-booking:
  *   post:
  *     summary: Tạo đặt chỗ thanh toán sau / chuyển khoản
  *     tags: [Payment]
  *     security:
  *       - bearerAuth: []
  *     responses:
  *       201:
  *         description: Tạo booking unpaid thành công
  */
 router.post("/offline-booking", middleware.authenticateToken, controller.createOfflineBooking);
 /**
  * @swagger
  * /api/payment/transactions/{bookingId}:
  *   get:
  *     summary: Xem trạng thái và lịch sử giao dịch của một booking
  *     tags: [Payment]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: bookingId
  *         required: true
  *         schema:
  *           type: integer
  *     responses:
  *       200:
  *         description: Thành công
  */
 router.get("/transactions/:bookingId", middleware.authenticateToken, controller.getBookingTransactions);
 return router;
}
const router = createPaymentRouter();
router.createPaymentRouter = createPaymentRouter;
module.exports = router;
