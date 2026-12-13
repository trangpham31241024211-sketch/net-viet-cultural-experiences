const test = require("node:test");
const assert = require("node:assert/strict");
const { createAdminPuzzleController } = require("../controllers/adminPuzzleController");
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
const SAMPLE_PUZZLE_ROW = {
 puzzle_id: 1,
 experience_id: 2,
 journey_key: "bat-trang",
 puzzle_order: 1,
 kicker: "THỬ THÁCH QUAN SÁT",
 title: "Đi tìm bí mật của đất sét",
 subtitle: "Quan sát nguyên liệu",
 question: "Đất sét cần xử lý thế nào?",
 hint: "Hỏi nghệ nhân về xử lý đất.",
 puzzle_type: "mcq",
 options_json: [{ key: "A", label: "Phơi khô" }, { key: "B", label: "Nhào lọc" }],
 answer_config_json: { correctOption: "B", successMessage: "Chuẩn!" },
 shard_code: "MANH MỐI 01",
 shard_mark: "ĐẤT",
 shard_label: "Đất sét dẻo mịn",
 reward_voucher_code: "PUZZLE10",
 status: "active",
 is_active: 1,
 solved_users_count: 14
};
test("GET /api/admin/puzzles - trả về danh sách hành trình và KPI", async () => {
 const controller = createAdminPuzzleController({
   pool: {
     execute: async () => [[{
       experience_id: 2,
       journey_key: "bat-trang",
       experience_name: "Tự tay làm gốm ở Bát Tràng",
       total_puzzles: 3,
       active_puzzles: 3,
       hidden_puzzles: 0,
       draft_puzzles: 0,
       reward_voucher_code: "PUZZLE10",
       participants_count: 20,
       total_solved_submissions: 45,
       updated_at: "2026-12-11"
     }]]
   }
 });
 const res = makeResponse();
 await controller.getAdminPuzzleJourneys({ query: {} }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.kpi.total_journeys, 1);
 assert.equal(res.body.kpi.total_puzzles, 3);
 assert.equal(res.body.data[0].status, "active");
});
test("GET /api/admin/puzzles/experience/:id - trả đầy đủ gợi ý và đáp án đúng cho Admin", async () => {
 const controller = createAdminPuzzleController({
   pool: {
     execute: async (sql) => {
       if (sql.includes("FROM experiences")) return [[{ experience_id: 2, experience_name: "Bát Tràng" }]];
       return [[SAMPLE_PUZZLE_ROW]];
     }
   }
 });
 const res = makeResponse();
 await controller.getAdminPuzzleJourneyDetail({ params: { experienceId: "2" } }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.data[0].hint, "Hỏi nghệ nhân về xử lý đất.");
 assert.equal(res.body.data[0].answer_config.correctOption, "B");
});
test("POST /api/admin/puzzles - chặn 400 nếu đáp án đúng không khớp lựa chọn mcq", async () => {
 const controller = createAdminPuzzleController({ pool: { execute: async () => [[]] } });
 const res = makeResponse();
 await controller.createAdminPuzzle({
   body: {
     experience_id: 2,
     journey_key: "bat-trang",
     puzzle_order: 4,
     title: "Thử thách mới",
     question: "Câu hỏi?",
     hint: "Gợi ý",
     puzzle_type: "mcq",
     options: [{ key: "A", label: "Đáp án A" }, { key: "B", label: "Đáp án B" }],
     correct_option: "Z",
     shard_mark: "MEN",
     shard_label: "Men gốm cổ"
   }
 }, res);
 assert.equal(res.statusCode, 400);
 assert.equal(res.body.code, "VALIDATION_ERROR");
 assert.ok(res.body.errors.answer_config);
});
test("POST /api/admin/puzzles - tạo câu đố keyword_text thành công trả về 201", async () => {
 const controller = createAdminPuzzleController({
   pool: {
     execute: async (sql) => {
       if (sql.includes("FROM experiences")) return [[{ experience_id: 2 }]];
       if (sql.includes("AND puzzle_order = ?")) return [[]];
       if (sql.startsWith("INSERT INTO puzzles")) return [{ insertId: 10 }];
       return [[{ ...SAMPLE_PUZZLE_ROW, puzzle_id: 10, puzzle_order: 4, puzzle_type: "keyword_text" }]];
     }
   }
 });
 const res = makeResponse();
 await controller.createAdminPuzzle({
   body: {
     experience_id: 2,
     journey_key: "bat-trang",
     puzzle_order: 4,
     title: "Bí mật men lam",
     question: "Men lam có nguồn gốc từ đâu?",
     hint: "Nghĩ về màu xanh truyền thống",
     puzzle_type: "keyword_text",
     keywords: ["men lam", "co truyen"],
     shard_mark: "MEN",
     shard_label: "Màu men lam đặc trưng"
   }
 }, res);
 assert.equal(res.statusCode, 201);
 assert.equal(res.body.data.puzzle_id, 10);
});
test("PATCH /api/admin/puzzles/:id/status - bật/tắt active <-> hidden", async () => {
 const controller = createAdminPuzzleController({
   pool: {
     execute: async (sql) => {
       if (sql.startsWith("SELECT puzzle_id")) return [[{ puzzle_id: 1, status: "active", is_active: 1 }]];
       return [{ affectedRows: 1 }];
     }
   }
 });
 const res = makeResponse();
 await controller.updateAdminPuzzleStatus({ params: { puzzleId: "1" }, body: {} }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.data.status, "hidden");
 assert.equal(res.body.data.is_active, false);
});
test("DELETE /api/admin/puzzles/:id - chặn 409 nếu đã có người dùng giải câu đố", async () => {
 const controller = createAdminPuzzleController({
   pool: {
     execute: async (sql) => {
       if (sql.includes("FROM puzzles")) return [[{ puzzle_id: 1, title: "Đi tìm đất sét" }]];
       if (sql.includes("FROM user_puzzle_progress")) return [[{ total: 5 }]];
       return [{ affectedRows: 1 }];
     }
   }
 });
 const res = makeResponse();
 await controller.deleteAdminPuzzle({ params: { puzzleId: "1" } }, res);
 assert.equal(res.statusCode, 409);
 assert.equal(res.body.code, "PUZZLE_HAS_PROGRESS");
});
