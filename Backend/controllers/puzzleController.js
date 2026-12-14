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
function getUserId(req) {
 const value = req.user && req.user.user_id;
 const id = typeof value === "number" ? value : Number(value);
 return Number.isSafeInteger(id) && id > 0 ? id : null;
}
function parsePositiveInteger(value) {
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
function normalizeVietnameseText(str) {
 return String(str || "")
   .toLowerCase()
   .normalize("NFD")
   .replace(/[\u0300-\u036f]/g, "")
   .replace(/đ/g, "d")
   .replace(/\s+/g, " ")
   .trim();
}
function sendDatabaseError(res, error, code) {
 console.error(code, error && (error.code || error.message));
 if (DATABASE_UNAVAILABLE_CODES.has(error && error.code)) {
   return res.status(503).json({
     success: false,
     code: "DATABASE_UNAVAILABLE",
     message: "Dịch vụ dữ liệu hiện không khả dụng."
   });
 }
 return res.status(500).json({
   success: false,
   code,
   message: "Đã xảy ra lỗi khi xử lý câu đố hành trình."
 });
}
// Kiểm tra user đã đặt & thanh toán/xác nhận trải nghiệm này chưa
async function checkPuzzleEligibility(db, userId, experienceId) {
 const [rows] = await db.execute(
   `SELECT
     bd.booking_detail_id,
     bd.booking_id,
     DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
     b.booking_status,
     b.payment_status,
     e.experience_name,
     l.location_name,
     l.province
   FROM booking_details bd
   INNER JOIN bookings b ON b.booking_id = bd.booking_id
   INNER JOIN experiences e ON e.experience_id = bd.experience_id
   LEFT JOIN locations l ON l.location_id = e.location_id
   WHERE b.user_id = ?
     AND bd.experience_id = ?
     AND b.booking_status IN ('confirmed', 'completed')
     AND b.payment_status = 'paid'
   ORDER BY bd.experience_date DESC, bd.booking_detail_id DESC
   LIMIT 1`,
   [userId, experienceId]
 );
 return rows[0] || null;
}
// Hàm chấm đáp án cho cả 3 loại: mcq | keyword_text | order
function evaluateAnswer(puzzle, rawAnswer) {
 const config = parseJsonField(puzzle.answer_config_json, {});
 if (puzzle.puzzle_type === "mcq") {
   const selected = typeof rawAnswer === "string" ? rawAnswer.trim().toUpperCase() : "";
   if (!selected) {
     return {
       validInput: false,
       message: "Bạn hãy chọn một đáp án A, B, C hoặc D trước khi gửi."
     };
   }
   const isCorrect = selected === String(config.correctOption || "").trim().toUpperCase();
   return {
     validInput: true,
     isCorrect,
     normalizedAnswer: selected,
     message: isCorrect
       ? (config.successMessage || "Chính xác!")
       : (config.wrongHint || puzzle.hint || "Đáp án chưa chính xác.")
   };
 }
 if (puzzle.puzzle_type === "keyword_text") {
   const text = typeof rawAnswer === "string" ? rawAnswer.trim() : "";
   if (!text) {
     return {
       validInput: false,
       message: "Bạn hãy nhập câu trả lời ngắn trước khi gửi."
     };
   }
   const norm = normalizeVietnameseText(text);
   const minLen = Number(config.minLength) || 4;
   const keywords = Array.isArray(config.keywords) ? config.keywords : [];
   const isCorrect = norm.length >= minLen && keywords.some((kw) => norm.includes(normalizeVietnameseText(kw)));
   return {
     validInput: true,
     isCorrect,
     normalizedAnswer: text,
     message: isCorrect
       ? (config.successMessage || "Rất chuẩn!")
       : (config.wrongHint || puzzle.hint || "Câu trả lời chưa khớp gợi ý.")
   };
 }
 if (puzzle.puzzle_type === "order") {
   const orderSelection = Array.isArray(rawAnswer) ? rawAnswer.map(String) : [];
   const correctOrder = Array.isArray(config.correctOrder) ? config.correctOrder.map(String) : [];
   if (orderSelection.length < correctOrder.length) {
     return {
       validInput: false,
       message: `Bạn mới chọn ${orderSelection.length}/${correctOrder.length} công đoạn. Hãy chọn đủ các bước nhé.`
     };
   }
   const isCorrect =
     orderSelection.length === correctOrder.length &&
     correctOrder.every((step, idx) => orderSelection[idx] === step);
   return {
     validInput: true,
     isCorrect,
     normalizedAnswer: orderSelection,
     message: isCorrect
       ? (config.successMessage || "Chính xác!")
       : (config.wrongHint || puzzle.hint || "Thứ tự các bước chưa khớp.")
   };
 }
 return {
   validInput: false,
   message: "Loại câu đố không được hỗ trợ."
 };
}
// Xây dựng danh sách câu đố kèm trạng thái mở khóa tuần tự (KHÔNG trả đáp án đúng)
function buildPuzzleStatePayload(puzzleRows, progressRows) {
 const progressMap = new Map();
 for (const row of progressRows) {
   progressMap.set(row.puzzle_id, row);
 }
 const ordered = [...puzzleRows].sort((a, b) => Number(a.puzzle_order) - Number(b.puzzle_order));
 let previousSolved = true;
 let solvedCount = 0;
 const puzzles = ordered.map((p) => {
   const prog = progressMap.get(p.puzzle_id);
   const isSolved = Boolean(prog && Number(prog.is_solved) === 1);
   const isUnlocked = previousSolved;
   if (isSolved) solvedCount += 1;
   // Câu kế tiếp chỉ mở khi câu hiện tại đã giải xong
   previousSolved = isSolved;
   // Nếu câu chưa mở khóa -> ẩn nội dung câu hỏi/gợi ý/options để chống xem trước
   if (!isUnlocked) {
     return {
       puzzle_id: p.puzzle_id,
       puzzle_order: Number(p.puzzle_order),
       kicker: p.kicker,
       title: p.title,
       is_unlocked: false,
       is_solved: false,
       lock_reason: `Hoàn thành thử thách 0${Number(p.puzzle_order) - 1} để mở khóa câu này.`,
       shard: {
         code: p.shard_code,
         unlocked: false,
         mark: "?",
         label: `Hoàn thành thử thách 0${p.puzzle_order}`
       }
     };
   }
   return {
     puzzle_id: p.puzzle_id,
     puzzle_order: Number(p.puzzle_order),
     kicker: p.kicker,
     title: p.title,
     subtitle: p.subtitle,
     question: p.question,
     hint: p.hint,
     puzzle_type: p.puzzle_type,
     options: parseJsonField(p.options_json, null),
     is_unlocked: true,
     is_solved: isSolved,
     has_answered: Boolean(prog),
     attempts: prog ? Number(prog.attempts || 0) : 0,
     last_answer: prog ? parseJsonField(prog.last_answer_json, null) : null,
     solved_at: prog ? prog.solved_at : null,
     shard: {
       code: p.shard_code,
       unlocked: isSolved,
       mark: isSolved ? p.shard_mark : "?",
       label: isSolved ? p.shard_label : `Hoàn thành thử thách 0${p.puzzle_order}`
     }
   };
 });
 const totalCount = puzzles.length;
 const allCompleted = totalCount > 0 && solvedCount === totalCount;
 return {
   puzzles,
   progress: {
     solved_count: solvedCount,
     total_count: totalCount,
     percent: totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0,
     all_completed: allCompleted
   }
 };
}
function createPuzzleController(dependencies = {}) {
 const pool = dependencies.pool;
 // 1. GET /api/puzzles/experience/:experienceId — Lấy bộ câu đố, gợi ý & tiến độ cho người đủ điều kiện
 async function getExperiencePuzzles(req, res) {
   const userId = getUserId(req);
   if (!userId) {
     return res.status(401).json({
       success: false,
       code: "UNAUTHORIZED",
       message: "Vui lòng đăng nhập để tham gia Hành trình Giải Mã."
     });
   }
   const experienceId = parsePositiveInteger(req.params.experienceId);
   if (!experienceId) {
     return res.status(400).json({
       success: false,
       code: "INVALID_EXPERIENCE_ID",
       message: "ID trải nghiệm không hợp lệ."
     });
   }
   try {
     const db = getDatabase(pool);
     // Chỉ cho phép người đã đặt & đã thanh toán / xác nhận trải nghiệm truy cập
     const eligibleBooking = await checkPuzzleEligibility(db, userId, experienceId);
     if (!eligibleBooking) {
       return res.status(403).json({
         success: false,
         code: "PUZZLE_ACCESS_DENIED",
         message: "Bạn cần đặt và thanh toán xác nhận trải nghiệm này để mở khóa Hành trình Giải Mã."
       });
     }
     const [puzzleRows] = await db.execute(
       `SELECT * FROM puzzles
        WHERE experience_id = ? AND status = 'active' AND is_active = 1
        ORDER BY puzzle_order ASC`,
       [experienceId]
     );
     if (!puzzleRows.length) {
       return res.status(404).json({
         success: false,
         code: "PUZZLES_NOT_FOUND",
         message: "Trải nghiệm này chưa có bộ câu đố giải mã."
       });
     }
     const puzzleIds = puzzleRows.map((p) => p.puzzle_id);
     const placeholders = puzzleIds.map(() => "?").join(", ");
     const [progressRows] = await db.execute(
       `SELECT puzzle_id, is_solved, attempts, last_answer_json, solved_at
        FROM user_puzzle_progress
        WHERE user_id = ? AND puzzle_id IN (${placeholders})`,
       [userId, ...puzzleIds]
     );
     const state = buildPuzzleStatePayload(puzzleRows, progressRows);
     return res.status(200).json({
       success: true,
       experience: {
         experience_id: experienceId,
         experience_name: eligibleBooking.experience_name,
         location: [eligibleBooking.location_name, eligibleBooking.province].filter(Boolean).join(", "),
         booking_id: eligibleBooking.booking_id,
         experience_date: eligibleBooking.experience_date,
         journey_key: puzzleRows[0].journey_key
       },
       ...state
     });
   } catch (error) {
     return sendDatabaseError(res, error, "GET_PUZZLES_FAILED");
   }
 }
 // 2. POST /api/puzzles/:puzzleId/submit — Kiểm tra đáp án, lưu tiến độ & mở khóa câu tiếp theo
 async function submitPuzzleAnswer(req, res) {
   const userId = getUserId(req);
   if (!userId) {
     return res.status(401).json({
       success: false,
       code: "UNAUTHORIZED",
       message: "Vui lòng đăng nhập để gửi câu trả lời."
     });
   }
   const puzzleId = parsePositiveInteger(req.params.puzzleId);
   if (!puzzleId) {
     return res.status(400).json({
       success: false,
       code: "INVALID_PUZZLE_ID",
       message: "Mã câu đố không hợp lệ."
     });
   }
   let connection;
   try {
     const db = getDatabase(pool);
     connection = await db.getConnection();
     await connection.beginTransaction();
     // Lấy toàn bộ câu đố thuộc cùng experience để kiểm tra thứ tự mở khóa
     const [targetRows] = await connection.execute(
       "SELECT * FROM puzzles WHERE puzzle_id = ? LIMIT 1",
       [puzzleId]
     );
     if (!targetRows.length) {
       await connection.rollback();
       return res.status(404).json({
         success: false,
         code: "PUZZLE_NOT_FOUND",
         message: "Không tìm thấy câu đố."
       });
     }
     const targetPuzzle = targetRows[0];
     if (targetPuzzle.status !== "active" || Number(targetPuzzle.is_active) !== 1) {
       await connection.rollback();
       return res.status(404).json({
         success: false,
         code: "PUZZLE_NOT_FOUND",
         message: "Không tìm thấy câu đố."
       });
     }
     // Kiểm tra lại điều kiện truy cập trên chính connection transaction
     const eligibleBooking = await checkPuzzleEligibility(connection, userId, targetPuzzle.experience_id);
     if (!eligibleBooking) {
       await connection.rollback();
       return res.status(403).json({
         success: false,
         code: "PUZZLE_ACCESS_DENIED",
         message: "Bạn chưa đủ điều kiện truy cập câu đố của trải nghiệm này."
       });
     }
     const [existingProgressRows] = await connection.execute(
       `SELECT puzzle_id
        FROM user_puzzle_progress
        WHERE user_id = ? AND puzzle_id = ?
        LIMIT 1`,
       [userId, puzzleId]
     );
     if (existingProgressRows.length) {
       await connection.rollback();
       return res.status(409).json({
         success: false,
         code: "PUZZLE_ALREADY_ANSWERED",
         message: "Bạn đã gửi câu trả lời chính thức cho thử thách này và không thể gửi lại."
       });
     }
     const [allPuzzles] = await connection.execute(
       `SELECT * FROM puzzles
        WHERE experience_id = ? AND status = 'active' AND is_active = 1
        ORDER BY puzzle_order ASC`,
       [targetPuzzle.experience_id]
     );
     // Kiểm tra các câu trước đã giải xong hết chưa (chống nhảy cóc gửi API câu 2/3 trước)
     const previousPuzzleIds = allPuzzles
       .filter((p) => Number(p.puzzle_order) < Number(targetPuzzle.puzzle_order))
       .map((p) => p.puzzle_id);
     if (previousPuzzleIds.length > 0) {
       const prevPlaceholders = previousPuzzleIds.map(() => "?").join(", ");
       const [prevSolvedRows] = await connection.execute(
         `SELECT COUNT(DISTINCT puzzle_id) AS solved_prev
          FROM user_puzzle_progress
          WHERE user_id = ? AND is_solved = 1 AND puzzle_id IN (${prevPlaceholders})`,
         [userId, ...previousPuzzleIds]
       );
       if (Number(prevSolvedRows[0]?.solved_prev || 0) < previousPuzzleIds.length) {
         await connection.rollback();
         return res.status(403).json({
           success: false,
           code: "PUZZLE_LOCKED",
           message: `Bạn cần hoàn thành thử thách 0${Number(targetPuzzle.puzzle_order) - 1} trước khi trả lời câu này.`
         });
       }
     }
     // Chấm đáp án
     const evaluation = evaluateAnswer(targetPuzzle, req.body?.answer);
     if (!evaluation.validInput) {
       await connection.rollback();
       return res.status(400).json({
         success: false,
         code: "INVALID_PUZZLE_ANSWER",
         message: evaluation.message
       });
     }
     const answerJson = JSON.stringify(evaluation.normalizedAnswer);
     // Ghi nhận câu trả lời chính thức duy nhất cho người dùng và thử thách này.
     try {
       await connection.execute(
         `INSERT INTO user_puzzle_progress (user_id, puzzle_id, is_solved, attempts, last_answer_json, solved_at)
          VALUES (?, ?, ?, 1, ?, ?)`,
         [
           userId,
           puzzleId,
           evaluation.isCorrect ? 1 : 0,
           answerJson,
           evaluation.isCorrect ? new Date() : null
         ]
       );
     } catch (error) {
       if (error && error.code === "ER_DUP_ENTRY") {
         await connection.rollback();
         return res.status(409).json({
           success: false,
           code: "PUZZLE_ALREADY_ANSWERED",
           message: "Bạn đã gửi câu trả lời chính thức cho thử thách này và không thể gửi lại."
         });
       }
       throw error;
     }
     // Tính lại toàn bộ tiến độ & manh mối mới nhất sau khi nộp bài
     const allIds = allPuzzles.map((p) => p.puzzle_id);
     const allPlaceholders = allIds.map(() => "?").join(", ");
     const [progressRows] = await connection.execute(
       `SELECT puzzle_id, is_solved, attempts, last_answer_json, solved_at
        FROM user_puzzle_progress
        WHERE user_id = ? AND puzzle_id IN (${allPlaceholders})`,
       [userId, ...allIds]
     );
     const updatedState = buildPuzzleStatePayload(allPuzzles, progressRows);
     // Nếu đã hoàn thành 100% câu đố và có bảng vouchers của Khoa -> tự động cấp voucher thưởng (an toàn nếu chưa chạy migration voucher)
     let rewardVoucherGranted = false;
     let rewardVoucherCode = targetPuzzle.reward_voucher_code || null;
     if (updatedState.progress.all_completed && rewardVoucherCode) {
       try {
         const [vRows] = await connection.execute(
           `SELECT voucher_id FROM vouchers WHERE code = ? AND is_active = 1 AND expires_at >= NOW() LIMIT 1`,
           [rewardVoucherCode]
         );
         if (vRows.length) {
           const [grantRes] = await connection.execute(
             `INSERT IGNORE INTO user_vouchers (user_id, voucher_id, status) VALUES (?, ?, 'available')`,
             [userId, vRows[0].voucher_id]
           );
           rewardVoucherGranted = Number(grantRes.affectedRows || 0) > 0;
         }
       } catch (voucherErr) {
         if (!["ER_NO_SUCH_TABLE", "ER_BAD_FIELD_ERROR"].includes(voucherErr?.code)) {
           throw voucherErr;
         }
       }
     }
     await connection.commit();
     const targetIndex = allPuzzles.findIndex((p) => Number(p.puzzle_id) === puzzleId);
     const nextUnlockedPuzzle = updatedState.puzzles[targetIndex + 1]?.is_unlocked
       ? updatedState.puzzles[targetIndex + 1]
       : null;
     return res.status(200).json({
       success: true,
       is_correct: evaluation.isCorrect,
       message: evaluation.message,
       unlocked_shard: evaluation.isCorrect
         ? {
             code: targetPuzzle.shard_code,
             mark: targetPuzzle.shard_mark,
             label: targetPuzzle.shard_label
           }
         : null,
       next_puzzle_unlocked: nextUnlockedPuzzle ? nextUnlockedPuzzle.puzzle_order : null,
       reward: updatedState.progress.all_completed
         ? {
             unlocked: true,
             voucher_code: rewardVoucherCode,
             newly_granted: rewardVoucherGranted
           }
         : { unlocked: false },
       ...updatedState
     });
   } catch (error) {
     if (connection) {
       try { await connection.rollback(); } catch (_) {}
     }
     return sendDatabaseError(res, error, "SUBMIT_PUZZLE_ANSWER_FAILED");
   } finally {
     if (connection) connection.release();
   }
 }
 // 3. GET /api/puzzles/progress — Tổng hợp tiến độ giải mã các hành trình của tài khoản hiện tại
 async function getMyPuzzleProgress(req, res) {
   const userId = getUserId(req);
   if (!userId) {
     return res.status(401).json({
       success: false,
       code: "UNAUTHORIZED",
       message: "Vui lòng đăng nhập để xem tiến độ giải mã."
     });
   }
   try {
     const db = getDatabase(pool);
     const [rows] = await db.execute(
       `SELECT
         p.experience_id,
         p.journey_key,
         e.experience_name,
         COUNT(p.puzzle_id) AS total_puzzles,
         SUM(CASE WHEN upp.is_solved = 1 THEN 1 ELSE 0 END) AS solved_puzzles
       FROM puzzles p
       INNER JOIN experiences e ON e.experience_id = p.experience_id
       LEFT JOIN user_puzzle_progress upp ON upp.puzzle_id = p.puzzle_id AND upp.user_id = ?
       WHERE p.status = 'active' AND p.is_active = 1
       GROUP BY p.experience_id, p.journey_key, e.experience_name
       ORDER BY p.experience_id ASC`,
       [userId]
     );
     const data = rows.map((row) => {
       const total = Number(row.total_puzzles || 0);
       const solved = Number(row.solved_puzzles || 0);
       return {
         experience_id: row.experience_id,
         journey_key: row.journey_key,
         experience_name: row.experience_name,
         solved_count: solved,
         total_count: total,
         percent: total > 0 ? Math.round((solved / total) * 100) : 0,
         all_completed: total > 0 && solved >= total
       };
     });
     return res.status(200).json({
       success: true,
       data
     });
   } catch (error) {
     return sendDatabaseError(res, error, "GET_PUZZLE_PROGRESS_FAILED");
   }
 }
 return {
   getExperiencePuzzles,
   submitPuzzleAnswer,
   getMyPuzzleProgress
 };
}
const defaultController = createPuzzleController();
module.exports = {
 ...defaultController,
 createPuzzleController,
 evaluateAnswer,
 buildPuzzleStatePayload,
 normalizeVietnameseText
};
