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
  *   name: Payments
  *   description: Thanh toán VNPay Sandbox, lịch sử và mô phỏng giao dịch
  */
 /**
  * @swagger
  * /api/payment/vnpay/create-payment-url:
  *   post:
  *     summary: Tạo booking và URL thanh toán VNPay Sandbox
  *     tags: [Payments]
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
  *                 minItems: 1
  *                 items:
  *                   type: object
  *                   required: [experience_id, experience_date, quantity]
  *                   properties:
  *                     experience_id: { type: integer, example: 2 }
  *                     price_id: { type: integer, example: 2, description: ID hàng giá cụ thể trong experience_pricing }
  *                     schedule_id: { type: integer, nullable: true, example: 48 }
  *                     experience_date: { type: string, format: date, example: '2026-12-20' }
  *                     quantity: { type: integer, minimum: 1, example: 2 }
  *               coupon_code: { type: string, example: NETVIET10 }
  *               customer_note: { type: string, example: Khách đến sớm 15 phút }
  *               journey_id: { type: integer, nullable: true, example: 18, description: Liên kết booking chung với hành trình của chính người dùng }
  *               bank_code: { type: string, example: NCB }
  *           example:
  *             items:
  *               - experience_id: 2
  *                 price_id: 2
  *                 schedule_id: 48
  *                 experience_date: '2026-12-20'
  *                 quantity: 2
  *             coupon_code: NETVIET10
  *             customer_note: Khách đến sớm 15 phút
  *             journey_id: 18
  *             bank_code: NCB
  *     responses:
  *       200:
  *         description: Booking được tạo và đã có URL VNPay
  *         content:
  *           application/json:
  *             example:
  *               success: true
  *               message: Tạo link thanh toán VNPay thành công.
  *               data:
  *                 booking_id: 21
  *                 txn_ref: NV21_1760000000000
  *                 amount: 500000
  *                 payment_url: https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?...
  *       400:
  *         description: Dữ liệu booking, giá hoặc số tiền không hợp lệ
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: INVALID_AMOUNT
  *               message: VNPay yêu cầu số tiền thanh toán tối thiểu từ 5.000đ.
  *       401:
  *         description: Thiếu hoặc sai JWT Bearer token
  *         content:
  *           application/json:
  *             example: { success: false, code: AUTH_TOKEN_REQUIRED, message: Vui lòng đăng nhập để tiếp tục. }
  *       404:
  *         description: Không tìm thấy bảng giá mặc định
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               message: Không tìm thấy bảng giá cho trải nghiệm #2.
  *       409:
  *         description: Vượt sức chứa chỗ đã chọn (SLOT_CAPACITY_EXCEEDED)
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: SLOT_CAPACITY_EXCEEDED
  *               message: Khung giờ này chỉ còn 1 chỗ trống, không đủ cho 2 người.
  *       500:
  *         description: Cấu hình VNPay hoặc database không khả dụng
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: VNPAY_CONFIG_ERROR
  *               message: Máy chủ chưa cấu hình VNPay hợp lệ.
  */
 router.post("/vnpay/create-payment-url", middleware.authenticateToken, controller.createVnpayPaymentUrl);

 /**
  * @swagger
  * /api/payment/vnpay-return:
  *   get:
  *     summary: VNPay Return URL; xử lý kết quả và chuyển hướng về frontend
  *     description: Callback từ trình duyệt VNPay, xác thực chữ ký query VNPay rồi redirect về payment.html.
  *     tags: [Payments]
  *     parameters:
  *       - in: query
  *         name: vnp_TxnRef
  *         required: true
  *         schema: { type: string }
  *         example: NV21_1760000000000
  *       - in: query
  *         name: vnp_Amount
  *         required: true
  *         schema: { type: string }
  *         example: '50000000'
  *       - in: query
  *         name: vnp_ResponseCode
  *         schema: { type: string }
  *         example: '00'
  *       - in: query
  *         name: vnp_TransactionStatus
  *         schema: { type: string }
  *         example: '00'
  *       - in: query
  *         name: vnp_SecureHash
  *         required: true
  *         schema: { type: string }
  *     responses:
  *       302:
  *         description: Redirect về payment.html với trạng thái kết quả hoặc vnpay_status=failed nếu xử lý callback lỗi
  *         headers:
  *           Location:
  *             schema: { type: string }
  */
 router.get("/vnpay-return", controller.vnpayReturn);

 /**
  * @swagger
  * /api/payment/vnpay-ipn:
  *   get:
  *     summary: VNPay IPN callback (server-to-server)
  *     description: Endpoint công khai cho VNPay; không dùng bearerAuth. Query gồm các tham số chữ ký và kết quả do VNPay gửi.
  *     tags: [Payments]
  *     parameters:
  *       - in: query
  *         name: vnp_TxnRef
  *         required: true
  *         schema: { type: string }
  *       - in: query
  *         name: vnp_Amount
  *         required: true
  *         schema: { type: string }
  *       - in: query
  *         name: vnp_ResponseCode
  *         required: true
  *         schema: { type: string }
  *       - in: query
  *         name: vnp_TransactionStatus
  *         schema: { type: string }
  *       - in: query
  *         name: vnp_SecureHash
  *         required: true
  *         schema: { type: string }
  *     responses:
  *       200:
  *         description: Mã phản hồi theo giao thức IPN; lỗi xử lý cũng trả HTTP 200 với RspCode 99
  *         content:
  *           application/json:
  *             examples:
  *               success:
  *                 value: { RspCode: '00', Message: Confirm Success }
  *               invalidSignature:
  *                 value: { RspCode: '97', Message: Checksum failed }
  */
 router.get("/vnpay-ipn", controller.vnpayIpn);

 /**
  * @swagger
  * /api/payment/offline-booking:
  *   post:
  *     summary: Tạo booking chờ thanh toán offline/chuyển khoản
  *     tags: [Payments]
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
  *                 minItems: 1
  *                 items:
  *                   type: object
  *                   required: [experience_id, experience_date, quantity]
  *                   properties:
  *                     experience_id: { type: integer, example: 2 }
  *                     price_id: { type: integer, example: 2 }
  *                     schedule_id: { type: integer, nullable: true, example: 48 }
  *                     experience_date: { type: string, format: date, example: '2026-12-20' }
  *                     quantity: { type: integer, minimum: 1, example: 2 }
  *               coupon_code: { type: string, example: NETVIET10 }
  *               customer_note: { type: string, example: Khách đến sớm 15 phút }
  *               journey_id: { type: integer, nullable: true, example: 18, description: Liên kết booking chung với hành trình của chính người dùng }
  *               payment_method:
  *                 type: string
  *                 enum: [momo, bank, onsite]
  *                 default: bank
  *                 description: Phương thức offline đã chọn trên form; lưu vào booking_admin_meta.
  *           example:
  *             items:
  *               - experience_id: 2
  *                 price_id: 2
  *                 schedule_id: 48
  *                 experience_date: '2026-12-20'
  *                 quantity: 2
  *             coupon_code: ''
  *             customer_note: Khách đến sớm 15 phút
  *             journey_id: 18
  *             payment_method: bank
  *     responses:
  *       201:
  *         description: Booking được ghi nhận, payment_status unpaid
  *         content:
  *           application/json:
  *             example:
  *               success: true
  *               message: Ghi nhận đặt chỗ thành công.
  *               data: { booking_id: 21, total_amount: 500000, payment_status: unpaid, payment_method: Chuyển khoản ngân hàng }
  *       400:
  *         description: Thông tin item, giá, ngày, số lượng hoặc payment_method không hợp lệ
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: INVALID_PRICE_SELECTION
  *               message: 'price_id không hợp lệ cho trải nghiệm #2.'
  *       401:
  *         description: Thiếu hoặc sai JWT Bearer token
  *         content:
  *           application/json:
  *             example: { success: false, code: AUTH_TOKEN_REQUIRED, message: Vui lòng đăng nhập để tiếp tục. }
  *       404:
  *         description: Không tìm thấy trải nghiệm hoặc bảng giá
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               message: Không tìm thấy trải nghiệm.
  *       409:
  *         description: Không đủ sức chứa cho số khách (SLOT_CAPACITY_EXCEEDED)
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: SLOT_CAPACITY_EXCEEDED
  *               message: Khung giờ này chỉ còn 1 chỗ trống, không đủ cho 2 người.
  *       500:
  *         description: Không thể ghi nhận booking hoặc lỗi database
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               message: Không thể ghi nhận đặt chỗ.
  */
 router.post("/offline-booking", middleware.authenticateToken, controller.createOfflineBooking);

 /**
  * @swagger
  * /api/payment/transactions:
  *   get:
  *     summary: Lấy lịch sử thanh toán của user đang đăng nhập hoặc Admin
  *     description: Admin xem toàn hệ thống; user chỉ xem booking của mình. Booking offline chưa có giao dịch vẫn xuất hiện với payment_id rỗng. booking_code được tạo theo dạng NV + booking_id đệm 5 chữ số.
  *     tags: [Payments]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: query
  *         name: booking_id
  *         schema: { type: integer, minimum: 1 }
  *         example: 21
  *       - in: query
  *         name: booking_code
  *         description: Mã sinh từ booking_id, ví dụ NV00021
  *         schema: { type: string }
  *         example: NV00021
  *       - in: query
  *         name: transaction_code
  *         description: Tìm gần đúng theo txn_ref, gateway_txn_no hoặc booking_admin_meta.transaction_code
  *         schema: { type: string }
  *         example: NV21_1760000000000
  *       - in: query
  *         name: search
  *         description: Tìm theo mã đơn, mã giao dịch, tên hoặc email khách hàng.
  *         schema: { type: string }
  *         example: Nguyen Van An
  *       - in: query
  *         name: payment_status
  *         schema: { type: string, enum: [all, unpaid, pending, paid, failed, cancelled, refunded], default: all }
  *         example: paid
  *       - in: query
  *         name: page
  *         schema: { type: integer, minimum: 1, default: 1 }
  *       - in: query
  *         name: limit
  *         description: Giá trị lớn hơn 50 được giới hạn ở 50.
  *         schema: { type: integer, minimum: 1, default: 10 }
  *     responses:
  *       200:
  *         description: Lịch sử giao dịch có phân trang
  *         content:
  *           application/json:
  *             example:
  *               success: true
  *               data:
  *                 - payment_id: 5
  *                   booking_id: 21
  *                   booking_code: NV00021
  *                   booking_date: '2026-12-20T02:00:00.000Z'
  *                   booking_status: confirmed
  *                   booking_payment_status: paid
  *                   payment_method: VNPay QR
  *                   provider: vnpay
  *                   amount: 500000
  *                   txn_ref: NV21_1760000000000
  *                   transaction_code: NV21_1760000000000
  *                   gateway_txn_no: '14500001'
  *                   transaction_status: success
  *                   payment_status: paid
  *                   transaction_time: '2026-12-20T02:00:00.000Z'
  *                   paid_at: '2026-12-20T02:01:00.000Z'
  *               pagination: { page: 1, limit: 10, total: 1, total_pages: 1 }
  *       400:
  *         description: booking_id, payment_status hoặc page/limit không hợp lệ
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: INVALID_PAYMENT_STATUS
  *               message: 'payment_status phải là all, unpaid, pending, paid, failed, cancelled hoặc refunded.'
  *       401:
  *         description: Thiếu hoặc sai JWT Bearer token
  *         content:
  *           application/json:
  *             example: { success: false, code: AUTH_TOKEN_REQUIRED, message: Vui lòng đăng nhập để tiếp tục. }
  *       500:
  *         description: Không thể tải lịch sử thanh toán
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: PAYMENT_HISTORY_FAILED
  *               message: Không thể tải lịch sử thanh toán.
  */
 router.get("/transactions", middleware.authenticateToken, controller.getPaymentHistory);

 /**
  * @swagger
  * /api/payment/transactions/payment/{paymentId}:
  *   get:
  *     summary: Xem chi tiết giao dịch theo payment_id
  *     description: payment_id là alias API cho payment_transactions.transaction_id. Chỉ chủ booking hoặc admin được xem.
  *     tags: [Payments]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: paymentId
  *         required: true
  *         schema: { type: integer, minimum: 1 }
  *         example: 5
  *     responses:
  *       200:
  *         description: Chi tiết payment transaction
  *         content:
  *           application/json:
  *             example:
  *               success: true
  *               data:
  *                 payment_id: 5
  *                 booking_id: 21
  *                 booking_code: NV00021
  *                 booking_status: confirmed
  *                 booking_payment_status: paid
  *                 payment_method: VNPay QR
  *                 provider: vnpay
  *                 txn_ref: NV21_1760000000000
  *                 transaction_code: NV21_1760000000000
  *                 amount: 500000
  *                 gateway_txn_no: '14500001'
  *                 bank_code: NCB
  *                 response_code: '00'
  *                 transaction_status: success
  *                 payment_status: paid
  *       400:
  *         description: paymentId không hợp lệ
  *         content:
  *           application/json:
  *             example: { success: false, code: INVALID_PAYMENT_ID, message: Mã giao dịch thanh toán không hợp lệ. }
  *       401:
  *         description: Thiếu hoặc sai JWT Bearer token
  *         content:
  *           application/json:
  *             example: { success: false, code: AUTH_TOKEN_REQUIRED, message: Vui lòng đăng nhập để tiếp tục. }
  *       403:
  *         description: Không sở hữu booking và không phải admin
  *         content:
  *           application/json:
  *             example: { success: false, code: FORBIDDEN, message: Bạn không có quyền xem giao dịch này. }
  *       404:
  *         description: Không tìm thấy giao dịch
  *         content:
  *           application/json:
  *             example: { success: false, code: PAYMENT_NOT_FOUND, message: Không tìm thấy giao dịch thanh toán. }
  *       500:
  *         description: Không thể tải chi tiết giao dịch
  *         content:
  *           application/json:
  *             example: { success: false, code: PAYMENT_DETAIL_FAILED, message: Không thể tải chi tiết giao dịch. }
  */
 router.get("/transactions/payment/:paymentId", middleware.authenticateToken, controller.getPaymentTransaction);

 /**
  * @swagger
  * /api/payment/transactions/{bookingId}:
  *   get:
  *     summary: Xem booking và toàn bộ giao dịch theo booking_id
  *     tags: [Payments]
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: bookingId
  *         required: true
  *         schema: { type: integer, minimum: 1 }
  *         example: 21
  *     responses:
  *       200:
  *         description: Booking và danh sách payment_transactions
  *         content:
  *           application/json:
  *             example:
  *               success: true
  *               data:
  *                 booking: { booking_id: 21, total_amount: 500000, booking_status: confirmed, payment_status: paid }
  *                 transactions:
  *                   - transaction_id: 5
  *                     provider: vnpay
  *                     payment_method: VNPay QR
  *                     txn_ref: NV21_1760000000000
  *                     transaction_code: NV21_1760000000000
  *                     amount: 500000
  *                     transaction_status: success
  *                     created_at: '2026-12-20T02:00:00.000Z'
  *       400:
  *         description: bookingId không hợp lệ
  *         content:
  *           application/json:
  *             example: { success: false, message: Mã booking không hợp lệ. }
  *       401:
  *         description: Thiếu hoặc sai JWT Bearer token
  *         content:
  *           application/json:
  *             example: { success: false, code: AUTH_TOKEN_REQUIRED, message: Vui lòng đăng nhập để tiếp tục. }
  *       403:
  *         description: Không sở hữu booking và không phải admin
  *         content:
  *           application/json:
  *             example: { success: false, message: Bạn không có quyền xem giao dịch này. }
  *       404:
  *         description: Không tìm thấy booking
  *         content:
  *           application/json:
  *             example: { success: false, message: Không tìm thấy booking. }
  *       500:
  *         description: Không thể tải lịch sử giao dịch
  *         content:
  *           application/json:
  *             example: { success: false, message: Không thể tải lịch sử giao dịch. }
  */
 router.get("/transactions/:bookingId", middleware.authenticateToken, controller.getBookingTransactions);

 /**
  * @swagger
  * /api/payment/simulate:
  *   post:
  *     summary: Mô phỏng kết quả thanh toán cho booking (development/test only)
  *     description: Ghi payment_transactions với provider=simulation và outcome success/failed/cancelled. Bị tắt khi NODE_ENV=production. Chỉ chủ booking hoặc admin được dùng.
  *     tags: [Payments]
  *     security:
  *       - bearerAuth: []
  *     requestBody:
  *       required: true
  *       content:
  *         application/json:
  *           schema:
  *             type: object
  *             required: [booking_id, outcome]
  *             properties:
  *               booking_id: { type: integer, minimum: 1, example: 21 }
  *               outcome: { type: string, enum: [success, failed, cancelled], example: success }
  *           example:
  *             booking_id: 21
  *             outcome: success
  *     responses:
  *       201:
  *         description: Đã ghi nhận giao dịch mô phỏng
  *         content:
  *           application/json:
  *             example:
  *               success: true
  *               message: Đã ghi nhận kết quả mô phỏng thanh toán.
  *               data: { payment_id: 6, booking_id: 21, booking_code: NV00021, payment_status: paid, transaction_status: success, transaction_code: SIM21_1760000000000, amount: 500000 }
  *       400:
  *         description: booking_id hoặc outcome không hợp lệ
  *         content:
  *           application/json:
  *             example:
  *               success: false
  *               code: INVALID_SIMULATION_REQUEST
  *               message: 'Cần booking_id hợp lệ và outcome là success, failed hoặc cancelled.'
  *       401:
  *         description: Thiếu hoặc sai JWT Bearer token
  *         content:
  *           application/json:
  *             example: { success: false, code: AUTH_TOKEN_REQUIRED, message: Vui lòng đăng nhập để tiếp tục. }
  *       403:
  *         description: Không sở hữu booking, hoặc endpoint bị tắt trên production
  *         content:
  *           application/json:
  *             example: { success: false, code: FORBIDDEN, message: Bạn không có quyền thanh toán booking này. }
  *       404:
  *         description: Không tìm thấy booking
  *         content:
  *           application/json:
  *             example: { success: false, code: BOOKING_NOT_FOUND, message: Không tìm thấy booking. }
  *       409:
  *         description: Booking đã thanh toán, hủy hoặc hoàn tiền
  *         content:
  *           application/json:
  *             examples:
  *               alreadyPaid:
  *                 value: { success: false, code: BOOKING_ALREADY_PAID, message: Booking này đã được thanh toán. }
  *               notPayable:
  *                 value: { success: false, code: BOOKING_NOT_PAYABLE, message: Booking đã hủy hoặc hoàn tiền nên không thể mô phỏng thanh toán. }
  *       500:
  *         description: Không thể mô phỏng thanh toán
  *         content:
  *           application/json:
  *             example: { success: false, code: PAYMENT_SIMULATION_FAILED, message: Không thể mô phỏng thanh toán. }
  */
 router.post("/simulate", middleware.authenticateToken, controller.simulatePayment);

 return router;
}

const router = createPaymentRouter();
router.createPaymentRouter = createPaymentRouter;
module.exports = router;
