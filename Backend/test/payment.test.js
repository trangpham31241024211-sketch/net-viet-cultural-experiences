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

test("offline booking tính riêng từng price_id và lưu từng dòng giá", async () => {
 const details = [];
 const connection = {
   async beginTransaction() {},
   async commit() {},
   async rollback() {},
   release() {},
   async query(sql, params = []) {
     if (sql.includes("FROM schedule_shifts")) return [[{ shift_id: 12, max_capacity: 5, is_closed: 0 }]];
     if (sql.includes("FROM experience_pricing")) {
       const prices = {
         101: { price_id: 101, price_from: "100000.00", price_to: "100000.00" },
         102: { price_id: 102, price_from: "50000.00", price_to: "50000.00" }
       };
       const row = prices[params[0]];
       return [row && row.experience_id !== 999 ? [row] : []];
     }
     if (sql.includes("FROM booking_details bd")) return [[{ booked: 0 }]];
     if (sql.includes("INSERT INTO booking_admin_meta")) return [{ affectedRows: 1 }];
     if (sql.includes("INSERT INTO bookings")) return [{ insertId: 77 }];
     if (sql.includes("INSERT INTO booking_details")) {
       details.push(params);
       return [{ insertId: details.length }];
     }
     throw new Error(`Unexpected SQL query: ${sql}`);
   }
 };
 const pool = { async getConnection() { return connection; } };
 const controller = createPaymentController({ pool, env: TEST_ENV });
 const res = createMockRes();

 await controller.createOfflineBooking({
   user: { user_id: 5 },
   body: {
     items: [
       { experience_id: 34, price_id: 101, schedule_id: 9, experience_date: "2026-12-20", quantity: 1 },
       { experience_id: 34, price_id: 102, schedule_id: 9, experience_date: "2026-12-20", quantity: 1 }
     ]
   }
 }, res);

 assert.equal(res.statusCode, 201);
 assert.equal(res.body.data.total_amount, 150000);
 assert.equal(details.length, 2);
 assert.deepEqual(details.map((row) => [row[2], row[6], row[7]]), [
   [101, 100000, 100000],
   [102, 50000, 50000]
 ]);
});

test("offline booking rejects a price_id that belongs to another experience", async () => {
 let committed = false;
 const connection = {
   async beginTransaction() {},
   async commit() { committed = true; },
   async rollback() {},
   release() {},
   async query(sql) {
     if (sql.includes("FROM schedule_shifts")) return [[{ shift_id: 12, max_capacity: 5, is_closed: 0 }]];
     if (sql.includes("FROM experience_pricing")) return [[]];
     throw new Error(`Unexpected SQL query: ${sql}`);
   }
 };
 const controller = createPaymentController({
   pool: { async getConnection() { return connection; } },
   env: TEST_ENV
 });
 const res = createMockRes();

 await controller.createOfflineBooking({
   user: { user_id: 5 },
   body: {
     items: [
       { experience_id: 34, price_id: 999, schedule_id: 9, experience_date: "2026-12-20", quantity: 1 }
     ]
   }
 }, res);

 assert.equal(res.statusCode, 400);
 assert.equal(res.body.code, "INVALID_PRICE_SELECTION");
 assert.equal(committed, false);
});

test("offline booking rejects a selected price range instead of guessing its amount", async () => {
 const connection = {
   async beginTransaction() {},
   async commit() {},
   async rollback() {},
   release() {},
   async query(sql) {
     if (sql.includes("FROM schedule_shifts")) return [[{ shift_id: 12, max_capacity: 5, is_closed: 0 }]];
     if (sql.includes("FROM experience_pricing")) {
       return [[{ price_id: 103, price_from: "50000.00", price_to: "100000.00" }]];
     }
     throw new Error(`Unexpected SQL query: ${sql}`);
   }
 };
 const controller = createPaymentController({
   pool: { async getConnection() { return connection; } },
   env: TEST_ENV
 });
 const res = createMockRes();

 await controller.createOfflineBooking({
   user: { user_id: 5 },
   body: {
     items: [
       { experience_id: 34, price_id: 103, schedule_id: 9, experience_date: "2026-12-20", quantity: 1 }
     ]
   }
 }, res);

 assert.equal(res.statusCode, 400);
 assert.equal(res.body.code, "PRICE_SELECTION_REQUIRED");
});

test("offline booking checks capacity against all selected price lines", async () => {
 const connection = {
   async beginTransaction() {},
   async commit() {},
   async rollback() {},
   release() {},
   async query(sql, params = []) {
     if (sql.includes("FROM schedule_shifts")) {
       return [[{ shift_id: 12, is_closed: 0, max_capacity: 1 }]];
     }
     if (sql.includes("FROM experience_pricing")) {
       const prices = {
         101: { price_id: 101, price_from: "100000.00", price_to: "100000.00" },
         102: { price_id: 102, price_from: "50000.00", price_to: "50000.00" }
       };
       return [prices[params[0]] ? [prices[params[0]]] : []];
     }
     if (sql.includes("FROM booking_details bd")) return [[{ booked: 0 }]];
     throw new Error(`Unexpected SQL query: ${sql}`);
   }
 };
 const controller = createPaymentController({
   pool: { async getConnection() { return connection; } },
   env: TEST_ENV
 });
 const res = createMockRes();

 await controller.createOfflineBooking({
   user: { user_id: 5 },
   body: {
     items: [
       { experience_id: 34, price_id: 101, schedule_id: 9, experience_date: "2026-12-20", quantity: 1 },
       { experience_id: 34, price_id: 102, schedule_id: 9, experience_date: "2026-12-20", quantity: 1 }
     ]
   }
 }, res);

 assert.equal(res.statusCode, 409);
 assert.equal(res.body.code, "SLOT_CAPACITY_EXCEEDED");
});
