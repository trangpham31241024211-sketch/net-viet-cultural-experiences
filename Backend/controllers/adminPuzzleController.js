const VALID_PUZZLE_TYPES = new Set(["mcq", "keyword_text", "order"]);
const VALID_PUZZLE_STATUSES = new Set(["active", "hidden", "draft"]);
const DATABASE_UNAVAILABLE_CODES = new Set([
 "ECONNREFUSED",
 "ENOTFOUND",
 "ETIMEDOUT",
 "PROTOCOL_CONNECTION_LOST",
 "ER_ACCESS_DENIED_ERROR",
 "ER_BAD_DB_ERROR"
]);
function getDatabase(pool) {
 return pool || require("../config/database");
}
function parsePositiveInt(value) {
 if (typeof value === "number") {
   return Number.isSafeInteger(value) && value > 0 ? value : null;
 }
 if (typeof value !== "string" || !/^[1-9]\d*$/.test(value.trim())) {
   return null;
 }
 const parsed = Number(value.trim());
 return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}
function parseJsonField(value, fallback = null) {
 if (value === null || value === undefined) return fallback;
 if (typeof value === "object") return value;
 try {
   return JSON.parse(value);
 } catch {
   return fallback;
 }
}
function sendDatabaseError(res, error, code) {
 console.error(code, error && (error.code || error.message));
 if (DATABASE_UNAVAILABLE_CODES.has(error && error.code)) {
   return res.status(503).json({
     success: false,
     code: "DATABASE_UNAVAILABLE",
     message: "Dịch vụ dữ liệu hiện chưa khả dụng."
   });
 }
 return res.status(500).json({
   success: false,
   code,
   message: "Không thể xử lý yêu cầu quản lý câu đố hành trình."
 });
}
// Validate toàn bộ dữ liệu thêm/sửa câu đố, đáp án và gợi ý
function validatePuzzlePayload(rawBody) {
 const body = rawBody || {};
 const errors = {};
 const experienceId = parsePositiveInt(body.experience_id);
 if (!experienceId) {
   errors.experience_id = "experience_id phải là số nguyên dương hợp lệ.";
 }
 const journeyKey = String(body.journey_key || "").trim().toLowerCase();
 if (!journeyKey || !/^[a-z0-9-]+$/.test(journeyKey)) {
   errors.journey_key = "journey_key chỉ gồm chữ thường không dấu, số và dấu gạch ngang (vd: bat-trang).";
 }
 const puzzleOrder = parsePositiveInt(body.puzzle_order);
 if (!puzzleOrder) {
   errors.puzzle_order = "puzzle_order phải là số nguyên dương (1, 2, 3...).";
 }
 const kicker = String(body.kicker || "THỬ THÁCH GIẢI MÃ").trim();
 const title = String(body.title || "").trim();
 if (!title || title.length > 255) {
   errors.title = "Tiêu đề thử thách là bắt buộc và tối đa 255 ký tự.";
 }
 const subtitle = typeof body.subtitle === "string" ? body.subtitle.trim() : null;
 const question = String(body.question || "").trim();
 if (!question) {
   errors.question = "Nội dung câu hỏi là bắt buộc.";
 }
 const hint = typeof body.hint === "string" && body.hint.trim() !== "" ? body.hint.trim() : null;
 const puzzleType = String(body.puzzle_type || "").trim().toLowerCase();
 if (!VALID_PUZZLE_TYPES.has(puzzleType)) {
   errors.puzzle_type = "Loại câu đố chỉ nhận: mcq, keyword_text hoặc order.";
 }
 const status = String(body.status || "active").trim().toLowerCase();
 if (!VALID_PUZZLE_STATUSES.has(status)) {
   errors.status = "Trạng thái chỉ nhận: active, hidden hoặc draft.";
 }
 const shardCode = String(body.shard_code || `MANH MỐI 0${puzzleOrder || 1}`).trim();
 const shardMark = String(body.shard_mark || "").trim().toUpperCase();
 const shardLabel = String(body.shard_label || "").trim();
 if (!shardMark) {
   errors.shard_mark = "Từ khóa manh mối (shard_mark, vd: ĐẤT) là bắt buộc.";
 }
 if (!shardLabel) {
   errors.shard_label = "Mô tả manh mối (shard_label) là bắt buộc.";
 }
 const rewardVoucherCode = typeof body.reward_voucher_code === "string" && body.reward_voucher_code.trim()
   ? body.reward_voucher_code.trim().toUpperCase()
   : null;
 let optionsJson = null;
 let answerConfigJson = null;
 const rawOptions = body.options ?? body.options_json;
 const rawAnswer = body.answer_config ?? body.answer_config_json ?? {};
 if (puzzleType === "mcq") {
   if (!Array.isArray(rawOptions) || rawOptions.length < 2) {
     errors.options = "Câu hỏi trắc nghiệm (mcq) phải có ít nhất 2 lựa chọn.";
   } else {
     const normalizedOpts = rawOptions.map((opt) => ({
       key: String(opt?.key || "").trim().toUpperCase(),
       label: String(opt?.label || "").trim()
     }));
     if (normalizedOpts.some((o) => !o.key || !o.label)) {
       errors.options = "Mỗi lựa chọn trắc nghiệm phải có đủ key (A, B...) và label.";
     } else {
       optionsJson = normalizedOpts;
       const correctOption = String(rawAnswer.correctOption ?? body.correct_option ?? "").trim().toUpperCase();
       if (!correctOption || !normalizedOpts.some((o) => o.key === correctOption)) {
         errors.answer_config = "Đáp án đúng (correctOption) phải khớp với một key trong danh sách lựa chọn.";
       } else {
         answerConfigJson = {
           correctOption,
           successMessage: String(rawAnswer.successMessage || "Chính xác!").trim(),
           wrongHint: String(rawAnswer.wrongHint || hint || "Đáp án chưa chính xác.").trim()
         };
       }
     }
   }
 } else if (puzzleType === "keyword_text") {
   const rawKeywords = rawAnswer.keywords ?? body.keywords;
   const keywords = Array.isArray(rawKeywords)
     ? rawKeywords.map((k) => String(k).trim()).filter(Boolean)
     : [];
   if (!keywords.length) {
     errors.answer_config = "Câu hỏi tự luận (keyword_text) phải có ít nhất 1 từ khóa đáp án (keywords).";
   } else {
     const minLength = Math.max(1, Number(rawAnswer.minLength ?? 3) || 3);
     answerConfigJson = {
       minLength,
       keywords,
       successMessage: String(rawAnswer.successMessage || "Rất chuẩn!").trim(),
       wrongHint: String(rawAnswer.wrongHint || hint || "Câu trả lời chưa khớp gợi ý.").trim()
     };
   }
 } else if (puzzleType === "order") {
   if (!Array.isArray(rawOptions) || rawOptions.length < 2) {
     errors.options = "Câu hỏi sắp xếp (order) phải có ít nhất 2 bước.";
   } else {
     const normalizedSteps = rawOptions.map((step) => ({
       stepId: String(step?.stepId || "").trim(),
       title: String(step?.title || "").trim(),
       desc: String(step?.desc || "").trim()
     }));
     if (normalizedSteps.some((s) => !s.stepId || !s.title)) {
       errors.options = "Mỗi bước sắp xếp phải có đủ stepId và title.";
     } else {
       optionsJson = normalizedSteps;
       const correctOrder = Array.isArray(rawAnswer.correctOrder ?? body.correct_order)
         ? (rawAnswer.correctOrder ?? body.correct_order).map((s) => String(s).trim())
         : [];
       const validSet = new Set(normalizedSteps.map((s) => s.stepId));
       if (correctOrder.length !== normalizedSteps.length || correctOrder.some((id) => !validSet.has(id))) {
         errors.answer_config = "Thứ tự đáp án đúng (correctOrder) phải chứa đầy đủ stepId hợp lệ.";
       } else {
         answerConfigJson = {
           correctOrder,
           successMessage: String(rawAnswer.successMessage || "Chính xác!").trim(),
           wrongHint: String(rawAnswer.wrongHint || hint || "Thứ tự các bước chưa khớp.").trim()
         };
       }
     }
   }
 }
 if (Object.keys(errors).length) {
   return { errors };
 }
 return {
   data: {
     experienceId,
     journeyKey,
     puzzleOrder,
     kicker,
     title,
     subtitle,
     question,
     hint,
     puzzleType,
     optionsJson: optionsJson ? JSON.stringify(optionsJson) : null,
     answerConfigJson: JSON.stringify(answerConfigJson),
     shardCode,
     shardMark,
     shardLabel,
     rewardVoucherCode,
     status,
     isActive: status === "active" ? 1 : 0
   }
 };
}
function mapAdminPuzzleRow(row) {
 const status = row.status || (Number(row.is_active) === 1 ? "active" : "hidden");
 return {
   puzzle_id: row.puzzle_id,
   experience_id: row.experience_id,
   journey_key: row.journey_key,
   puzzle_order: Number(row.puzzle_order),
   kicker: row.kicker,
   title: row.title,
   subtitle: row.subtitle,
   question: row.question,
   hint: row.hint,
   puzzle_type: row.puzzle_type,
   options: parseJsonField(row.options_json, null),
   answer_config: parseJsonField(row.answer_config_json, {}),
   shard: {
     code: row.shard_code,
     mark: row.shard_mark,
     label: row.shard_label
   },
   reward_voucher_code: row.reward_voucher_code || null,
   status,
   is_active: status === "active",
   solved_users_count: Number(row.solved_users_count || 0),
   created_at: row.created_at || null,
   updated_at: row.updated_at || null
 };
}
function createAdminPuzzleController(dependencies = {}) {
 const pool = dependencies.pool;
 // 1. GET /api/admin/puzzles — Danh sách các Hành trình giải mã & KPI tổng quan
 async function getAdminPuzzleJourneys(req, res) {
   const search = typeof req.query?.search === "string" ? req.query.search.trim().toLowerCase() : "";
   const statusFilter = typeof req.query?.status === "string" ? req.query.status.trim().toLowerCase() : "all";
   try {
     const db = getDatabase(pool);
     const [rows] = await db.execute(
       `SELECT
         p.experience_id,
         p.journey_key,
         e.experience_name,
         COUNT(p.puzzle_id) AS total_puzzles,
         SUM(CASE WHEN p.status = 'active' AND p.is_active = 1 THEN 1 ELSE 0 END) AS active_puzzles,
         SUM(CASE WHEN p.status = 'hidden' OR p.is_active = 0 THEN 1 ELSE 0 END) AS hidden_puzzles,
         SUM(CASE WHEN p.status = 'draft' THEN 1 ELSE 0 END) AS draft_puzzles,
         MAX(p.reward_voucher_code) AS reward_voucher_code,
         COUNT(DISTINCT upp.user_id) AS participants_count,
         SUM(CASE WHEN upp.is_solved = 1 THEN 1 ELSE 0 END) AS total_solved_submissions,
         MAX(p.updated_at) AS updated_at
       FROM puzzles p
       INNER JOIN experiences e ON e.experience_id = p.experience_id
       LEFT JOIN user_puzzle_progress upp ON upp.puzzle_id = p.puzzle_id
       GROUP BY p.experience_id, p.journey_key, e.experience_name
       ORDER BY p.experience_id ASC`
     );
     const journeys = rows.map((r) => {
       const total = Number(r.total_puzzles || 0);
       const activeCount = Number(r.active_puzzles || 0);
       const draftCount = Number(r.draft_puzzles || 0);
       const derivedStatus = activeCount > 0 ? "active" : (draftCount === total ? "draft" : "hidden");
       return {
         experience_id: r.experience_id,
         journey_key: r.journey_key,
         experience_name: r.experience_name,
         total_puzzles: total,
         active_puzzles: activeCount,
         hidden_puzzles: Number(r.hidden_puzzles || 0),
         draft_puzzles: draftCount,
         reward_voucher_code: r.reward_voucher_code || null,
         participants_count: Number(r.participants_count || 0),
         total_solved_submissions: Number(r.total_solved_submissions || 0),
         status: derivedStatus,
         updated_at: r.updated_at || null
       };
     });
     const counts = {
       all: journeys.length,
       active: journeys.filter((j) => j.status === "active").length,
       hidden: journeys.filter((j) => j.status === "hidden").length,
       draft: journeys.filter((j) => j.status === "draft").length
     };
     const filtered = journeys.filter((j) => {
       const matchStatus = statusFilter === "all" || j.status === statusFilter;
       const matchSearch =
         !search ||
         j.experience_name.toLowerCase().includes(search) ||
         j.journey_key.toLowerCase().includes(search);
       return matchStatus && matchSearch;
     });
     return res.status(200).json({
       success: true,
       kpi: {
         total_journeys: journeys.length,
         active_journeys: counts.active,
         total_puzzles: journeys.reduce((sum, j) => sum + j.total_puzzles, 0),
         total_participants: journeys.reduce((sum, j) => sum + j.participants_count, 0)
       },
       counts,
       data: filtered
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_GET_PUZZLE_JOURNEYS_FAILED");
   }
 }
 // 2. GET /api/admin/puzzles/experience/:experienceId — Chi tiết hành trình kèm câu đố, gợi ý & đáp án
 async function getAdminPuzzleJourneyDetail(req, res) {
   const experienceId = parsePositiveInt(req.params.experienceId);
   if (!experienceId) {
     return res.status(400).json({ success: false, code: "INVALID_EXPERIENCE_ID", message: "ID trải nghiệm không hợp lệ." });
   }
   try {
     const db = getDatabase(pool);
     const [expRows] = await db.execute(
       `SELECT experience_id, experience_name FROM experiences WHERE experience_id = ? LIMIT 1`,
       [experienceId]
     );
     if (!expRows.length) {
       return res.status(404).json({ success: false, code: "EXPERIENCE_NOT_FOUND", message: "Không tìm thấy trải nghiệm." });
     }
     const [puzzleRows] = await db.execute(
       `SELECT
         p.*,
         COALESCE((SELECT COUNT(*) FROM user_puzzle_progress upp WHERE upp.puzzle_id = p.puzzle_id AND upp.is_solved = 1), 0) AS solved_users_count
        FROM puzzles p
        WHERE p.experience_id = ?
        ORDER BY p.puzzle_order ASC`,
       [experienceId]
     );
     return res.status(200).json({
       success: true,
       experience: expRows[0],
       total_puzzles: puzzleRows.length,
       data: puzzleRows.map(mapAdminPuzzleRow)
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_GET_PUZZLE_DETAIL_FAILED");
   }
 }
 // 3. POST /api/admin/puzzles — Thêm câu đố, đáp án và gợi ý mới
 async function createAdminPuzzle(req, res) {
   const parsed = validatePuzzlePayload(req.body);
   if (parsed.errors) {
     return res.status(400).json({
       success: false,
       code: "VALIDATION_ERROR",
       message: "Thông tin câu đố chưa hợp lệ.",
       errors: parsed.errors
     });
   }
   const d = parsed.data;
   try {
     const db = getDatabase(pool);
     const [expRows] = await db.execute("SELECT experience_id FROM experiences WHERE experience_id = ? LIMIT 1", [d.experienceId]);
     if (!expRows.length) {
       return res.status(404).json({ success: false, code: "EXPERIENCE_NOT_FOUND", message: "Không tìm thấy trải nghiệm gắn câu đố." });
     }
     const [dupRows] = await db.execute(
       "SELECT puzzle_id FROM puzzles WHERE experience_id = ? AND puzzle_order = ? LIMIT 1",
       [d.experienceId, d.puzzleOrder]
     );
     if (dupRows.length) {
       return res.status(409).json({
         success: false,
         code: "DUPLICATE_PUZZLE_ORDER",
         message: `Trải nghiệm này đã có thử thách thứ ${d.puzzleOrder}. Vui lòng chọn thứ tự khác.`
       });
     }
     const [insertRes] = await db.execute(
       `INSERT INTO puzzles (
         experience_id, journey_key, puzzle_order, kicker, title, subtitle,
         question, hint, puzzle_type, options_json, answer_config_json,
         shard_code, shard_mark, shard_label, reward_voucher_code, status, is_active
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
       [
         d.experienceId, d.journeyKey, d.puzzleOrder, d.kicker, d.title, d.subtitle,
         d.question, d.hint, d.puzzleType, d.optionsJson, d.answerConfigJson,
         d.shardCode, d.shardMark, d.shardLabel, d.rewardVoucherCode, d.status, d.isActive
       ]
     );
     const [rows] = await db.execute("SELECT *, 0 AS solved_users_count FROM puzzles WHERE puzzle_id = ? LIMIT 1", [insertRes.insertId]);
     return res.status(201).json({
       success: true,
       message: `Đã thêm thử thách 0${d.puzzleOrder} thành công.`,
       data: mapAdminPuzzleRow(rows[0])
     });
   } catch (error) {
     if (error && error.code === "ER_DUP_ENTRY") {
       return res.status(409).json({ success: false, code: "DUPLICATE_PUZZLE_ORDER", message: "Thứ tự câu đố bị trùng." });
     }
     return sendDatabaseError(res, error, "ADMIN_CREATE_PUZZLE_FAILED");
   }
 }
 // 4. PUT /api/admin/puzzles/:puzzleId — Sửa câu đố, đáp án, gợi ý và manh mối
 async function updateAdminPuzzle(req, res) {
   const puzzleId = parsePositiveInt(req.params.puzzleId);
   if (!puzzleId) {
     return res.status(400).json({ success: false, code: "INVALID_PUZZLE_ID", message: "Mã câu đố không hợp lệ." });
   }
   const parsed = validatePuzzlePayload(req.body);
   if (parsed.errors) {
     return res.status(400).json({
       success: false,
       code: "VALIDATION_ERROR",
       message: "Thông tin cập nhật câu đố chưa hợp lệ.",
       errors: parsed.errors
     });
   }
   const d = parsed.data;
   try {
     const db = getDatabase(pool);
     const [existingRows] = await db.execute("SELECT puzzle_id FROM puzzles WHERE puzzle_id = ? LIMIT 1", [puzzleId]);
     if (!existingRows.length) {
       return res.status(404).json({ success: false, code: "PUZZLE_NOT_FOUND", message: "Không tìm thấy câu đố." });
     }
     const [dupRows] = await db.execute(
       "SELECT puzzle_id FROM puzzles WHERE experience_id = ? AND puzzle_order = ? AND puzzle_id <> ? LIMIT 1",
       [d.experienceId, d.puzzleOrder, puzzleId]
     );
     if (dupRows.length) {
       return res.status(409).json({
         success: false,
         code: "DUPLICATE_PUZZLE_ORDER",
         message: `Thứ tự 0${d.puzzleOrder} đang thuộc về một câu đố khác trong cùng hành trình.`
       });
     }
     await db.execute(
       `UPDATE puzzles
        SET experience_id = ?, journey_key = ?, puzzle_order = ?, kicker = ?, title = ?, subtitle = ?,
            question = ?, hint = ?, puzzle_type = ?, options_json = ?, answer_config_json = ?,
            shard_code = ?, shard_mark = ?, shard_label = ?, reward_voucher_code = ?,
            status = ?, is_active = ?
        WHERE puzzle_id = ?`,
       [
         d.experienceId, d.journeyKey, d.puzzleOrder, d.kicker, d.title, d.subtitle,
         d.question, d.hint, d.puzzleType, d.optionsJson, d.answerConfigJson,
         d.shardCode, d.shardMark, d.shardLabel, d.rewardVoucherCode,
         d.status, d.isActive, puzzleId
       ]
     );
     const [updatedRows] = await db.execute(
       `SELECT p.*, COALESCE((SELECT COUNT(*) FROM user_puzzle_progress upp WHERE upp.puzzle_id = p.puzzle_id AND upp.is_solved = 1), 0) AS solved_users_count
        FROM puzzles p WHERE p.puzzle_id = ? LIMIT 1`,
       [puzzleId]
     );
     return res.status(200).json({
       success: true,
       message: "Đã cập nhật câu đố, đáp án và gợi ý thành công.",
       data: mapAdminPuzzleRow(updatedRows[0])
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_UPDATE_PUZZLE_FAILED");
   }
 }
 // 5. PATCH /api/admin/puzzles/:puzzleId/status — Bật/tắt trạng thái hiển thị 1 câu đố
 async function updateAdminPuzzleStatus(req, res) {
   const puzzleId = parsePositiveInt(req.params.puzzleId);
   if (!puzzleId) {
     return res.status(400).json({ success: false, code: "INVALID_PUZZLE_ID", message: "Mã câu đố không hợp lệ." });
   }
   const requestedStatus = typeof req.body?.status === "string" ? req.body.status.trim().toLowerCase() : null;
   if (requestedStatus && !VALID_PUZZLE_STATUSES.has(requestedStatus)) {
     return res.status(400).json({
       success: false,
       code: "INVALID_PUZZLE_STATUS",
       message: "Trạng thái chỉ nhận: active, hidden hoặc draft."
     });
   }
   try {
     const db = getDatabase(pool);
     const [rows] = await db.execute("SELECT puzzle_id, status, is_active FROM puzzles WHERE puzzle_id = ? LIMIT 1", [puzzleId]);
     if (!rows.length) {
       return res.status(404).json({ success: false, code: "PUZZLE_NOT_FOUND", message: "Không tìm thấy câu đố." });
     }
     const currentStatus = rows[0].status || (Number(rows[0].is_active) === 1 ? "active" : "hidden");
     const nextStatus = requestedStatus || (currentStatus === "active" ? "hidden" : "active");
     const nextIsActive = nextStatus === "active" ? 1 : 0;
     await db.execute("UPDATE puzzles SET status = ?, is_active = ? WHERE puzzle_id = ?", [nextStatus, nextIsActive, puzzleId]);
     return res.status(200).json({
       success: true,
       message: nextStatus === "active" ? "Đã bật hiển thị câu đố." : "Đã ẩn câu đố.",
       data: {
         puzzle_id: puzzleId,
         status: nextStatus,
         is_active: nextStatus === "active"
       }
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_UPDATE_PUZZLE_STATUS_FAILED");
   }
 }
 // 6. PATCH /api/admin/puzzles/experience/:experienceId/status — Bật/tắt hiển thị toàn bộ hành trình giải mã
 async function updateAdminJourneyPuzzleStatus(req, res) {
   const experienceId = parsePositiveInt(req.params.experienceId);
   if (!experienceId) {
     return res.status(400).json({ success: false, code: "INVALID_EXPERIENCE_ID", message: "ID trải nghiệm không hợp lệ." });
   }
   const nextStatus = typeof req.body?.status === "string" ? req.body.status.trim().toLowerCase() : "";
   if (!VALID_PUZZLE_STATUSES.has(nextStatus)) {
     return res.status(400).json({
       success: false,
       code: "INVALID_PUZZLE_STATUS",
       message: "Trạng thái chỉ nhận: active, hidden hoặc draft."
     });
   }
   try {
     const db = getDatabase(pool);
     const [result] = await db.execute(
       "UPDATE puzzles SET status = ?, is_active = ? WHERE experience_id = ?",
       [nextStatus, nextStatus === "active" ? 1 : 0, experienceId]
     );
     if (!result.affectedRows) {
       return res.status(404).json({
         success: false,
         code: "PUZZLES_NOT_FOUND",
         message: "Không tìm thấy bộ câu đố thuộc trải nghiệm này."
       });
     }
     return res.status(200).json({
       success: true,
       message: `Đã cập nhật trạng thái hiển thị Hành trình giải mã sang "${nextStatus}".`,
       data: {
         experience_id: experienceId,
         status: nextStatus,
         updated_puzzles: result.affectedRows
       }
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_UPDATE_JOURNEY_PUZZLE_STATUS_FAILED");
   }
 }
 // 7. DELETE /api/admin/puzzles/:puzzleId — Xóa câu đố (chặn xóa nếu đã có người dùng giải)
 async function deleteAdminPuzzle(req, res) {
   const puzzleId = parsePositiveInt(req.params.puzzleId);
   if (!puzzleId) {
     return res.status(400).json({ success: false, code: "INVALID_PUZZLE_ID", message: "Mã câu đố không hợp lệ." });
   }
   try {
     const db = getDatabase(pool);
     const [rows] = await db.execute("SELECT puzzle_id, title FROM puzzles WHERE puzzle_id = ? LIMIT 1", [puzzleId]);
     if (!rows.length) {
       return res.status(404).json({ success: false, code: "PUZZLE_NOT_FOUND", message: "Không tìm thấy câu đố." });
     }
     const [progRows] = await db.execute(
       "SELECT COUNT(*) AS total FROM user_puzzle_progress WHERE puzzle_id = ?",
       [puzzleId]
     );
     const progressCount = Number(progRows[0]?.total || 0);
     if (progressCount > 0) {
       return res.status(409).json({
         success: false,
         code: "PUZZLE_HAS_PROGRESS",
         message: `Câu đố này đã có ${progressCount} lượt người dùng tham gia nên không thể xóa hẳn. Vui lòng chuyển sang trạng thái "Ẩn".`
       });
     }
     await db.execute("DELETE FROM puzzles WHERE puzzle_id = ?", [puzzleId]);
     return res.status(200).json({
       success: true,
       message: `Đã xóa câu đố "${rows[0].title}".`
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_DELETE_PUZZLE_FAILED");
   }
 }
 return {
   getAdminPuzzleJourneys,
   getAdminPuzzleJourneyDetail,
   createAdminPuzzle,
   updateAdminPuzzle,
   updateAdminPuzzleStatus,
   updateAdminJourneyPuzzleStatus,
   deleteAdminPuzzle
 };
}
const defaultController = createAdminPuzzleController();
module.exports = {
 ...defaultController,
 createAdminPuzzleController,
 validatePuzzlePayload
};
