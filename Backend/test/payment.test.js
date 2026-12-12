const test = require("node:test");
const assert = require("node:assert/strict");
const { createPaymentController, signVnpayParams } = require("../controllers/paymentController");
function createMockRes() {
 return {
   statusCode: 200,
   body: null,
   redirectUrl: null,
   status(code) { this.statusCode = code; return this; },
   json(payload) { this.body = payload; return this; },
   redirect(url) { this.redirectUrl = url; return this; }
 };
}
const TEST_ENV = {
 VNP_TMNCODE: "TESTTMN1",
 VNP_HASHSECRET: "SECRETKEY123456789012345678901234",
 VNP_URL: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
 VNP_RETURN_URL: "http://localhost:3000/api/payment/vnpay-return",
 FRONTEND_URL: "http://127.0.0.1:5500"
};
test("vnpayIpn từ chối chữ ký bị giả mạo (RspCode 97)", async () => {
 const controller = createPaymentController({ pool: {}, env: TEST_ENV });
 const res = createMockRes();
 await controller.vnpayIpn({
   query: { vnp_TxnRef: "NV1_123", vnp_Amount: "50000000", vnp_ResponseCode: "00", vnp_SecureHash: "fake_hash" }
 }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.RspCode, "97");
});
test("vnpayIpn từ chối nếu số tiền trả về không khớp DB (RspCode 04)", async () => {
 const fakePool = {
   async query() {
     return [[{ transaction_id: 1, booking_id: 10, amount: "500000.00", transaction_status: "pending" }]];
   }
 };
 const controller = createPaymentController({ pool: fakePool, env: TEST_ENV });
 const params = { vnp_TxnRef: "NV10_123", vnp_Amount: "1000000", vnp_ResponseCode: "00", vnp_TransactionStatus: "00" };
 const { secureHash } = signVnpayParams(params, TEST_ENV.VNP_HASHSECRET);
 const res = createMockRes();
 await controller.vnpayIpn({ query: { ...params, vnp_SecureHash: secureHash } }, res);
 assert.equal(res.body.RspCode, "04");
});
test("vnpayIpn xác thực thành công và cập nhật đơn paid (RspCode 00)", async () => {
 const executedSql = [];
 const fakePool = {
   async query(sql) {
     executedSql.push(sql);
     if (sql.includes("FROM payment_transactions")) {
       return [[{ transaction_id: 5, booking_id: 10, amount: "500000.00", transaction_status: "pending" }]];
     }
     return [{ affectedRows: 1 }];
   }
 };
 const controller = createPaymentController({ pool: fakePool, env: TEST_ENV });
 const params = {
   vnp_TxnRef: "NV10_999",
   vnp_Amount: "50000000",
   vnp_ResponseCode: "00",
   vnp_TransactionStatus: "00",
   vnp_TransactionNo: "14500001",
   vnp_BankCode: "NCB"
 };
 const { secureHash } = signVnpayParams(params, TEST_ENV.VNP_HASHSECRET);
 const res = createMockRes();
 await controller.vnpayIpn({ query: { ...params, vnp_SecureHash: secureHash } }, res);
 assert.equal(res.body.RspCode, "00");
 assert.ok(executedSql.some((s) => s.includes("UPDATE bookings SET payment_status = 'paid'")));
});
