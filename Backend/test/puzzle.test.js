const test = require("node:test");
const assert = require("node:assert/strict");
const {
 createPuzzleController,
 evaluateAnswer,
 buildPuzzleStatePayload
} = require("../controllers/puzzleController");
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
const SAMPLE_PUZZLES = [
 {
   puzzle_id: 1,
   experience_id: 2,
   journey_key: "bat-trang",
   status: "active",
   is_active: 1,
   puzzle_order: 1,
   kicker: "THỬ THÁCH QUAN SÁT",
   title: "Đi tìm bí mật của đất sét",
   subtitle: "Quan sát nguyên liệu",
   question: "Đất sét cần xử lý như thế nào?",
   hint: "Hỏi nghệ nhân",
   puzzle_type: "mcq",
   options_json: [{ key: "A", label: "A" }, { key: "B", label: "B" }],
   answer_config_json: { correctOption: "B", successMessage: "Chuẩn!", wrongHint: "Sai rồi!" },
   shard_code: "MANH MỐI 01",
   shard_mark: "ĐẤT",
   shard_label: "Đất sét dẻo mịn",
   reward_voucher_code: "PUZZLE10"
 },
 {
   puzzle_id: 2,
   experience_id: 2,
   journey_key: "bat-trang",
   status: "active",
   is_active: 1,
   puzzle_order: 2,
   kicker: "THỬ THÁCH KIẾN THỨC",
   title: "Bí mật phía sau bàn xoay",
   subtitle: "Nhớ lại thao tác",
   question: "Giữ tay thế nào?",
   hint: "Hai tay đều lực",
   puzzle_type: "keyword_text",
   options_json: null,
   answer_config_json: { minLength: 4, keywords: ["hai tay", "deu"], successMessage: "Đúng!", wrongHint: "Gợi ý!" },
   shard_code: "MANH MỐI 02",
   shard_mark: "XOAY",
   shard_label: "Tay giữ nhịp đều",
   reward_voucher_code: "PUZZLE10"
 },
 {
   puzzle_id: 3,
   experience_id: 2,
   journey_key: "bat-trang",
   status: "active",
   is_active: 1,
   puzzle_order: 3,
   kicker: "THỬ THÁCH SẮP XẾP",
   title: "Hành trình của một món gốm",
   subtitle: "Sắp xếp công đoạn",
   question: "Sắp xếp thứ tự",
   hint: "Phơi -> Tạo hình -> Men -> Nung",
   puzzle_type: "order",
   options_json: [{ stepId: "clay" }, { stepId: "shape" }, { stepId: "glaze" }, { stepId: "kiln" }],
   answer_config_json: { correctOrder: ["clay", "shape", "glaze", "kiln"], successMessage: "Xuất sắc!" },
   shard_code: "MANH MỐI 03",
   shard_mark: "LỬA",
   shard_label: "Nhiệt lửa lò gốm",
   reward_voucher_code: "PUZZLE10"
 }
];
test("GET /api/puzzles/experience/:id - chặn 403 nếu user chưa đặt/thanh toán trải nghiệm", async () => {
 const controller = createPuzzleController({
   pool: makePool(async () => [[]])
 });
 const res = makeResponse();
 await controller.getExperiencePuzzles({ user: { user_id: 7 }, params: { experienceId: "2" } }, res);
 assert.equal(res.statusCode, 403);
 assert.equal(res.body.code, "PUZZLE_ACCESS_DENIED");
});
test("GET /api/puzzles/progress - chỉ liệt kê hành trình có câu đố đang công khai", async () => {
 let query;
 const controller = createPuzzleController({
   pool: makePool(async (sql) => {
     query = sql;
     return [[{
       experience_id: 2,
       journey_key: "bat-trang",
       experience_name: "Bát Tràng",
       total_puzzles: 3,
       solved_puzzles: 1
     }]];
   })
 });
 const res = makeResponse();
 await controller.getMyPuzzleProgress({ user: { user_id: 7 } }, res);
 assert.equal(res.statusCode, 200);
 assert.match(query, /p\.status = 'active' AND p\.is_active = 1/);
 assert.deepEqual(res.body.data[0], {
   experience_id: 2,
   journey_key: "bat-trang",
   experience_name: "Bát Tràng",
   solved_count: 1,
   total_count: 3,
   percent: 33,
   all_completed: false
 });
});
test("GET /api/puzzles/experience/:id - chỉ mở câu 1, khóa câu 2-3 và không lộ đáp án đúng", async () => {
 const puzzleQueries = [];
 const controller = createPuzzleController({
   pool: makePool(async (sql) => {
     if (sql.includes("FROM booking_details")) {
       return [[{ booking_id: 9, experience_name: "Bát Tràng", experience_date: "2026-12-15" }]];
     }
     if (sql.includes("FROM puzzles")) {
       puzzleQueries.push(sql);
       return [SAMPLE_PUZZLES];
     }
     if (sql.includes("FROM user_puzzle_progress")) return [[]];
     return [[]];
   })
 });
 const res = makeResponse();
 await controller.getExperiencePuzzles({ user: { user_id: 7 }, params: { experienceId: "2" } }, res);
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.puzzles[0].is_unlocked, true);
 assert.equal(res.body.puzzles[0].answer_config_json, undefined);
 assert.equal(res.body.puzzles[1].is_unlocked, false);
 assert.equal(res.body.puzzles[1].question, undefined);
 assert.equal(res.body.puzzles[2].is_unlocked, false);
 assert.match(puzzleQueries[0], /status = 'active' AND is_active = 1/);
});
test("POST /api/puzzles/:id/submit - không nhận câu đố chưa được công khai", async () => {
 const hiddenPuzzle = { ...SAMPLE_PUZZLES[0], status: "hidden", is_active: 0 };
 const conn = makeConnection(async (sql) => {
   if (sql.includes("WHERE puzzle_id = ?")) return [[hiddenPuzzle]];
   return [[]];
 });
 const controller = createPuzzleController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.submitPuzzleAnswer(
   { user: { user_id: 7 }, params: { puzzleId: "1" }, body: { answer: "B" } },
   res
 );
 assert.equal(res.statusCode, 404);
 assert.equal(res.body.code, "PUZZLE_NOT_FOUND");
 assert.ok(conn.calls.includes("ROLLBACK"));
});
test("POST /api/puzzles/:id/submit - từ chối câu trả lời chính thức lần thứ hai", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("WHERE puzzle_id = ?")) return [[SAMPLE_PUZZLES[0]]];
   if (sql.includes("FROM booking_details")) return [[{ booking_id: 9, experience_name: "Bát Tràng" }]];
   if (sql.includes("FROM user_puzzle_progress") && sql.includes("LIMIT 1")) {
     return [[{ puzzle_id: 1 }]];
   }
   return [[]];
 });
 const controller = createPuzzleController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.submitPuzzleAnswer(
   { user: { user_id: 7 }, params: { puzzleId: "1" }, body: { answer: "A" } },
   res
 );
 assert.equal(res.statusCode, 409);
 assert.equal(res.body.code, "PUZZLE_ALREADY_ANSWERED");
 assert.equal(conn.calls.some((call) => typeof call === "object" && call.sql.includes("INSERT INTO user_puzzle_progress")), false);
 assert.ok(conn.calls.includes("ROLLBACK"));
});
test("POST /api/puzzles/:id/submit - từ chối submit đồng thời trùng khóa", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("WHERE puzzle_id = ?")) return [[SAMPLE_PUZZLES[0]]];
   if (sql.includes("FROM booking_details")) return [[{ booking_id: 9, experience_name: "Bát Tràng" }]];
   if (sql.includes("FROM user_puzzle_progress") && sql.includes("LIMIT 1")) return [[]];
   if (/FROM puzzles\s+WHERE experience_id/.test(sql)) return [SAMPLE_PUZZLES];
   if (sql.includes("INSERT INTO user_puzzle_progress")) {
     const error = new Error("duplicate progress row");
     error.code = "ER_DUP_ENTRY";
     throw error;
   }
   return [[]];
 });
 const controller = createPuzzleController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.submitPuzzleAnswer(
   { user: { user_id: 7 }, params: { puzzleId: "1" }, body: { answer: "B" } },
   res
 );
 assert.equal(res.statusCode, 409);
 assert.equal(res.body.code, "PUZZLE_ALREADY_ANSWERED");
 assert.ok(conn.calls.includes("ROLLBACK"));
});
test("POST /api/puzzles/:id/submit - đáp án sai vẫn được ghi nhận là lượt chính thức duy nhất", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("WHERE puzzle_id = ?")) return [[SAMPLE_PUZZLES[0]]];
   if (sql.includes("FROM booking_details")) return [[{ booking_id: 9, experience_name: "Bát Tràng" }]];
   if (sql.includes("FROM user_puzzle_progress") && sql.includes("LIMIT 1")) return [[]];
   if (/FROM puzzles\s+WHERE experience_id/.test(sql)) return [SAMPLE_PUZZLES];
   if (sql.includes("INSERT INTO user_puzzle_progress")) return [{ affectedRows: 1 }];
   if (sql.includes("FROM user_puzzle_progress")) {
     return [[{ puzzle_id: 1, is_solved: 0, attempts: 1, last_answer_json: '"A"', solved_at: null }]];
   }
   return [[]];
 });
 const controller = createPuzzleController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.submitPuzzleAnswer(
   { user: { user_id: 7 }, params: { puzzleId: "1" }, body: { answer: "A" } },
   res
 );
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.is_correct, false);
 assert.equal(res.body.puzzles[0].has_answered, true);
 assert.equal(res.body.puzzles[0].is_solved, false);
 assert.equal(res.body.puzzles[1].is_unlocked, false);
});
test("POST /api/puzzles/:id/submit - chặn 403 PUZZLE_LOCKED nếu chưa giải câu trước mà nhảy cóc", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("WHERE puzzle_id = ?")) return [[SAMPLE_PUZZLES[1]]];
   if (sql.includes("FROM booking_details")) return [[{ booking_id: 9, experience_name: "Bát Tràng" }]];
   if (/FROM puzzles\s+WHERE experience_id/.test(sql)) return [SAMPLE_PUZZLES];
   if (sql.includes("COUNT(DISTINCT puzzle_id)")) return [[{ solved_prev: 0 }]];
   return [[]];
 });
 const controller = createPuzzleController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.submitPuzzleAnswer(
   { user: { user_id: 7 }, params: { puzzleId: "2" }, body: { answer: "hai tay đều lực" } },
   res
 );
 assert.equal(res.statusCode, 403);
 assert.equal(res.body.code, "PUZZLE_LOCKED");
});
test("POST /api/puzzles/:id/submit - giải đúng câu 1 sẽ lưu tiến độ và mở khóa câu 2", async () => {
 const conn = makeConnection(async (sql) => {
   if (sql.includes("WHERE puzzle_id = ?")) return [[SAMPLE_PUZZLES[0]]];
   if (sql.includes("FROM booking_details")) return [[{ booking_id: 9, experience_name: "Bát Tràng" }]];
   if (sql.includes("FROM user_puzzle_progress") && sql.includes("LIMIT 1")) return [[]];
   if (/FROM puzzles\s+WHERE experience_id/.test(sql)) return [SAMPLE_PUZZLES];
   if (sql.includes("COUNT(DISTINCT puzzle_id)")) return [[]];
   if (sql.includes("INSERT INTO user_puzzle_progress")) return [{ affectedRows: 1 }];
   if (sql.includes("FROM user_puzzle_progress")) {
     return [[{ puzzle_id: 1, is_solved: 1, attempts: 1, last_answer_json: '"B"', solved_at: "2026-12-11" }]];
   }
   return [[]];
 });
 const controller = createPuzzleController({ pool: makePool(async () => [[]], conn) });
 const res = makeResponse();
 await controller.submitPuzzleAnswer(
   { user: { user_id: 7 }, params: { puzzleId: "1" }, body: { answer: "B" } },
   res
 );
 assert.equal(res.statusCode, 200);
 assert.equal(res.body.is_correct, true);
 assert.equal(res.body.unlocked_shard.mark, "ĐẤT");
 assert.equal(res.body.next_puzzle_unlocked, 2);
 assert.equal(res.body.puzzles[1].is_unlocked, true);
 assert.equal(res.body.puzzles[2].is_unlocked, false);
 assert.ok(conn.calls.includes("COMMIT"));
});
test("evaluateAnswer - kiểm tra đúng cả keyword_text (tiếng Việt không dấu) và order", () => {
 const kwRes = evaluateAnswer(SAMPLE_PUZZLES[1], "Giữ hai tay đều lực");
 assert.equal(kwRes.isCorrect, true);
 const ordRes = evaluateAnswer(SAMPLE_PUZZLES[2], ["clay", "shape", "glaze", "kiln"]);
 assert.equal(ordRes.isCorrect, true);
 const state = buildPuzzleStatePayload(SAMPLE_PUZZLES, [
   { puzzle_id: 1, is_solved: 1 },
   { puzzle_id: 2, is_solved: 1 }
 ]);
 assert.equal(state.progress.solved_count, 2);
 assert.equal(state.puzzles[2].is_unlocked, true);
});
