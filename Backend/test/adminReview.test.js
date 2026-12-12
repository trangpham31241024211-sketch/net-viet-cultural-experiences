const test = require("node:test");
const assert = require("node:assert/strict");
const { createAdminReviewController } = require("../controllers/adminReviewController");
function makeResponse() {
 return {
   statusCode: 200,
   body: undefined,
   status(code) {
     this.statusCode = code;
     return this;
   },
   json(body) {
     this.body = body;
     return this;
   }
 };
}
function makeConnection(executeImpl) {
 const calls = [];
 return {
   calls,
   async beginTransaction() { calls.push("BEGIN"); },
   async commit() { calls.push("COMMIT"); },
   async rollback() { calls.push("ROLLBACK"); },
   release() { calls.push("RELEASE"); },
   async execute(sql, params = []) {
     calls.push({ sql, params });
     return executeImpl(sql, params);
   }
 };
}
function makePool(executeImpl, connection) {
 return {
   execute: executeImpl,
   async getConnection() {
     return connection;
   }
 };
}
test("GET /api/admin/reviews - trả về danh sách, KPI, counts và pagination", async () => {
 const controller = createAdminReviewController({
   pool: makePool(async (sql) => {
     if (sql.includes("visible_count")) {
       return [[{ total: 4, visible_count: 2, hidden_count: 1, flagged_count: 1, rejected_count: 0, visible_avg_rating: 4.5 }]];
     }
     if (sql.includes("filtered_total")) return [[{ filtered_total: 1 }]];
     if (sql.includes("FROM reviews r")) {
       return [[{
         review_id: 11,
         user_id: 5,
         experience_id: 2,
         booking_detail_id: 20,
         rating: 5,
         comment: "Trải nghiệm làm gốm rất thú vị!",
         moderation_status: "visible",
         violation_reason: null,
         admin_note: null,
         author_name: "Nguyễn Văn An",
         author_email: "an@example.com",
         experience_name: "Tự tay làm gốm ở Bát Tràng",
         experience_date: "2026-12-01",
         booking_id: 12,
         moderator_name: null
       }]];
     }
     return [[]];
   })
 });
 const res = makeResponse();
 await controller.getAdminReviews({ user: { user_id: 1, role: "admin" }, query: { status: "visible" } }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.kpi.total, 4);
 assert.equal(res.body.kpi.average_rating, 4.5);
 assert.equal(res.body.data[0].booking_code, "NV00012");
});
test("PATCH /api/admin/reviews/:id/visibility - ẩn đánh giá và tính lại rating trải nghiệm", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("FROM reviews WHERE review_id")) {
     return [[{ review_id: 11, experience_id: 2, moderation_status: "visible" }]];
   }
   return [{ affectedRows: 1 }];
 });
 const controller = createAdminReviewController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.toggleReviewVisibility({
   user: { user_id: 1, role: "admin" },
   params: { reviewId: "11" },
   body: { note: "Tạm ẩn kiểm tra nội dung" }
 }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.data.moderation_status, "hidden");
 assert.ok(conn.calls.some((c) => typeof c === "object" && c.sql.includes("UPDATE experiences")));
 assert.ok(conn.calls.includes("COMMIT"));
});
test("PATCH /api/admin/reviews/:id/moderate - bắt buộc nhập lý do khi xử lý vi phạm", async () => {
 const controller = createAdminReviewController({ pool: makePool(async () => [[]]) });
 const res = makeResponse();
 await controller.moderateReview({
   user: { user_id: 1, role: "admin" },
   params: { reviewId: "11" },
   body: { action: "reject_violation", reason: "" }
 }, res);
 assert.equal(res.statusCode, 400);
 assert.equal(res.body.code, "VIOLATION_REASON_REQUIRED");
});
test("PATCH /api/admin/reviews/:id/moderate - xử lý vi phạm hợp lệ chuyển sang rejected & ghi log", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("FROM reviews WHERE review_id")) {
     return [[{ review_id: 11, experience_id: 2 }]];
   }
   return [{ affectedRows: 1 }];
 });
 const controller = createAdminReviewController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.moderateReview({
   user: { user_id: 1, role: "admin" },
   params: { reviewId: "11" },
   body: { action: "reject_violation", reason: "Nội dung spam quảng cáo", note: "Đã xử lý theo quy định" }
 }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.data.moderation_status, "rejected");
 assert.equal(res.body.data.violation_reason, "Nội dung spam quảng cáo");
 assert.ok(conn.calls.some((c) => typeof c === "object" && c.sql.includes("INSERT INTO review_moderation_logs")));
 assert.ok(conn.calls.includes("COMMIT"));
});
test("DELETE /api/admin/reviews/:id - xóa đánh giá và cập nhật lại điểm trải nghiệm", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("FROM reviews WHERE review_id")) {
     return [[{ review_id: 11, experience_id: 2 }]];
   }
   return [{ affectedRows: 1 }];
 });
 const controller = createAdminReviewController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.deleteAdminReview({
   user: { user_id: 1, role: "admin" },
   params: { reviewId: "11" }
 }, res);
 assert.equal(res.statusCode, 200);
 assert.ok(conn.calls.some((c) => typeof c === "object" && c.sql.includes("DELETE FROM reviews")));
 assert.ok(conn.calls.some((c) => typeof c === "object" && c.sql.includes("UPDATE experiences")));
 assert.ok(conn.calls.includes("COMMIT"));
});
