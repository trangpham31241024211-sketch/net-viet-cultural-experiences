const VALID_MODERATION_STATUSES = new Set(["all", "visible", "hidden", "flagged", "rejected"]);
const VALID_ACTIONS = new Set(["flag", "reject_violation", "approve", "hide", "show"]);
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
function getAdminId(req) {
 const value = req.user && req.user.user_id;
 const id = typeof value === "number" ? value : Number(value);
 return Number.isSafeInteger(id) && id > 0 ? id : null;
}
function parsePositiveInt(value) {
 if (typeof value === "number") {
   return Number.isSafeInteger(value) && value > 0 ? value : null;
 }
 if (typeof value !== "string" || !/^[1-9]\d*$/.test(value.trim())) {
   return null;
 }
 const num = Number(value.trim());
 return Number.isSafeInteger(num) && num > 0 ? num : null;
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
   message: "Không thể xử lý yêu cầu kiểm duyệt đánh giá."
 });
}
// Tính lại rating_avg và review_count trên bảng experiences CHỈ tính đánh giá đang hiển thị ('visible')
async function recalculateExperienceRating(connection, experienceId) {
 await connection.execute(
   `UPDATE experiences
    SET
      rating_avg = (
        SELECT ROUND(AVG(rating), 1)
        FROM reviews
        WHERE experience_id = ? AND moderation_status = 'visible'
      ),
      review_count = (
        SELECT COUNT(*)
        FROM reviews
        WHERE experience_id = ? AND moderation_status = 'visible'
      )
    WHERE experience_id = ?`,
   [experienceId, experienceId, experienceId]
 );
}
// Lấy ảnh đính kèm (tương thích an toàn ngay cả khi DB chưa chạy bảng review_images)
async function fetchReviewImagesMap(db, reviewIds) {
 const photosMap = new Map();
 if (!reviewIds.length) return photosMap;
 try {
   const placeholders = reviewIds.map(() => "?").join(", ");
   const [photoRows] = await db.execute(
     `SELECT image_id, review_id, image_url, sort_order
      FROM review_images
      WHERE review_id IN (${placeholders})
      ORDER BY sort_order ASC, image_id ASC`,
     reviewIds
   );
   for (const row of photoRows) {
     if (!photosMap.has(row.review_id)) photosMap.set(row.review_id, []);
     photosMap.get(row.review_id).push({
       image_id: row.image_id,
       image_url: row.image_url,
       sort_order: row.sort_order
     });
   }
 } catch (err) {
   if (!["ER_NO_SUCH_TABLE", "ER_BAD_FIELD_ERROR"].includes(err?.code)) {
     throw err;
   }
 }
 return photosMap;
}
function createAdminReviewController(dependencies = {}) {
 const pool = dependencies.pool;
 // 1. GET /api/admin/reviews — Danh sách đánh giá, KPI, bộ lọc và phân trang
 async function getAdminReviews(req, res) {
   const search = typeof req.query?.search === "string" ? req.query.search.trim() : "";
   const statusFilter = typeof req.query?.status === "string" ? req.query.status.trim().toLowerCase() : "all";
   const ratingParam = req.query?.rating !== undefined && req.query.rating !== "" ? String(req.query.rating).trim() : "all";
   const experienceId = req.query?.experience_id ? parsePositiveInt(req.query.experience_id) : null;
   const sortKey = typeof req.query?.sort === "string" ? req.query.sort.trim() : "newest";
   if (!VALID_MODERATION_STATUSES.has(statusFilter)) {
     return res.status(400).json({
       success: false,
       code: "INVALID_STATUS_FILTER",
       message: "Trạng thái lọc chỉ nhận: all, visible, hidden, flagged hoặc rejected."
     });
   }
   let ratingFilter = null;
   if (ratingParam !== "all") {
     const r = Number(ratingParam);
     if (!Number.isInteger(r) || r < 1 || r > 5) {
       return res.status(400).json({
         success: false,
         code: "INVALID_RATING_FILTER",
         message: "Số sao lọc phải từ 1 đến 5."
       });
     }
     ratingFilter = r;
   }
   const page = parsePositiveInt(req.query?.page) || 1;
   const rawLimit = parsePositiveInt(req.query?.limit) || 10;
   const limit = Math.min(rawLimit, 50);
   const offset = (page - 1) * limit;
   const sortMap = {
     newest: "r.created_at DESC, r.review_id DESC",
     lowest_rating: "r.rating ASC, r.created_at DESC",
     highest_rating: "r.rating DESC, r.created_at DESC"
   };
   const orderBy = sortMap[sortKey] || sortMap.newest;
   try {
     const db = getDatabase(pool);
     // Lấy thống kê KPI & đếm theo từng tab trạng thái trên toàn bộ bảng reviews
     const [kpiRows] = await db.execute(
       `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN moderation_status = 'visible' THEN 1 ELSE 0 END) AS visible_count,
         SUM(CASE WHEN moderation_status = 'hidden' THEN 1 ELSE 0 END) AS hidden_count,
         SUM(CASE WHEN moderation_status = 'flagged' THEN 1 ELSE 0 END) AS flagged_count,
         SUM(CASE WHEN moderation_status = 'rejected' THEN 1 ELSE 0 END) AS rejected_count,
         ROUND(AVG(CASE WHEN moderation_status = 'visible' THEN rating END), 1) AS visible_avg_rating,
         SUM(CASE WHEN moderation_status = 'visible' AND rating = 1 THEN 1 ELSE 0 END) AS visible_rating_1,
         SUM(CASE WHEN moderation_status = 'visible' AND rating = 2 THEN 1 ELSE 0 END) AS visible_rating_2,
         SUM(CASE WHEN moderation_status = 'visible' AND rating = 3 THEN 1 ELSE 0 END) AS visible_rating_3,
         SUM(CASE WHEN moderation_status = 'visible' AND rating = 4 THEN 1 ELSE 0 END) AS visible_rating_4,
         SUM(CASE WHEN moderation_status = 'visible' AND rating = 5 THEN 1 ELSE 0 END) AS visible_rating_5
       FROM reviews`
     );
     const kpiRaw = kpiRows[0] || {};
     let whereSql = " WHERE 1 = 1";
     const params = [];
     if (statusFilter !== "all") {
       whereSql += " AND r.moderation_status = ?";
       params.push(statusFilter);
     }
     if (ratingFilter !== null) {
       whereSql += " AND r.rating = ?";
       params.push(ratingFilter);
     }
     if (experienceId) {
       whereSql += " AND r.experience_id = ?";
       params.push(experienceId);
     }
     if (search) {
       whereSql += ` AND (
         u.full_name LIKE ?
         OR u.email LIKE ?
         OR e.experience_name LIKE ?
         OR r.comment LIKE ?
       )`;
       const kw = `%${search}%`;
       params.push(kw, kw, kw, kw);
     }
     const [countRows] = await db.execute(
       `SELECT COUNT(*) AS filtered_total
        FROM reviews r
        INNER JOIN users u ON u.user_id = r.user_id
        INNER JOIN experiences e ON e.experience_id = r.experience_id
        ${whereSql}`,
       params
     );
     const filteredTotal = Number(countRows[0]?.filtered_total || 0);
     const [rows] = await db.execute(
       `SELECT
         r.review_id,
         r.user_id,
         r.experience_id,
         r.booking_detail_id,
         r.rating,
         r.comment,
         r.moderation_status,
         r.violation_reason,
         r.admin_note,
         r.moderated_by,
         r.moderated_at,
         r.created_at,
         u.full_name AS author_name,
         u.email AS author_email,
         e.experience_name,
         DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
         bd.booking_id,
         adm.full_name AS moderator_name
       FROM reviews r
       INNER JOIN users u ON u.user_id = r.user_id
       INNER JOIN experiences e ON e.experience_id = r.experience_id
       LEFT JOIN booking_details bd ON bd.booking_detail_id = r.booking_detail_id
       LEFT JOIN users adm ON adm.user_id = r.moderated_by
       ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ${limit} OFFSET ${offset}`,
       params
     );
     const photosMap = await fetchReviewImagesMap(db, rows.map((row) => row.review_id));
     const data = rows.map((row) => ({
       ...row,
       booking_code: row.booking_id ? `NV${String(row.booking_id).padStart(5, "0")}` : null,
       photos: photosMap.get(row.review_id) || []
     }));
     const counts = {
       all: Number(kpiRaw.total || 0),
       visible: Number(kpiRaw.visible_count || 0),
       hidden: Number(kpiRaw.hidden_count || 0),
       flagged: Number(kpiRaw.flagged_count || 0),
       rejected: Number(kpiRaw.rejected_count || 0)
     };
     return res.status(200).json({
       success: true,
       kpi: {
         total: counts.all,
         visible: counts.visible,
         hidden: counts.hidden,
         flagged_or_rejected: counts.flagged + counts.rejected,
         average_rating: kpiRaw.visible_avg_rating !== null && kpiRaw.visible_avg_rating !== undefined
           ? Number(kpiRaw.visible_avg_rating)
           : null,
         rating_distribution: {
           1: Number(kpiRaw.visible_rating_1 || 0),
           2: Number(kpiRaw.visible_rating_2 || 0),
           3: Number(kpiRaw.visible_rating_3 || 0),
           4: Number(kpiRaw.visible_rating_4 || 0),
           5: Number(kpiRaw.visible_rating_5 || 0)
         }
       },
       counts,
       pagination: {
         page,
         limit,
         total: filteredTotal,
         total_pages: Math.ceil(filteredTotal / limit) || 1
       },
       data
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_GET_REVIEWS_FAILED");
   }
 }
 // 2. GET /api/admin/reviews/:reviewId — Chi tiết đánh giá & lịch sử kiểm duyệt
 async function getAdminReviewDetail(req, res) {
   const reviewId = parsePositiveInt(req.params.reviewId);
   if (!reviewId) {
     return res.status(400).json({ success: false, code: "INVALID_REVIEW_ID", message: "Mã đánh giá không hợp lệ." });
   }
   try {
     const db = getDatabase(pool);
     const [rows] = await db.execute(
       `SELECT
         r.*,
         u.full_name AS author_name,
         u.email AS author_email,
         u.phone AS author_phone,
         e.experience_name,
         DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
         bd.booking_id,
         adm.full_name AS moderator_name
       FROM reviews r
       INNER JOIN users u ON u.user_id = r.user_id
       INNER JOIN experiences e ON e.experience_id = r.experience_id
       LEFT JOIN booking_details bd ON bd.booking_detail_id = r.booking_detail_id
       LEFT JOIN users adm ON adm.user_id = r.moderated_by
       WHERE r.review_id = ?
       LIMIT 1`,
       [reviewId]
     );
     if (!rows.length) {
       return res.status(404).json({ success: false, code: "REVIEW_NOT_FOUND", message: "Không tìm thấy đánh giá." });
     }
     const photosMap = await fetchReviewImagesMap(db, [reviewId]);
     const [logs] = await db.execute(
       `SELECT l.log_id, l.action, l.reason, l.note, l.created_at, u.full_name AS admin_name
        FROM review_moderation_logs l
        LEFT JOIN users u ON u.user_id = l.admin_id
        WHERE l.review_id = ?
        ORDER BY l.created_at DESC, l.log_id DESC`,
       [reviewId]
     );
     return res.status(200).json({
       success: true,
       data: {
         ...rows[0],
         booking_code: rows[0].booking_id ? `NV${String(rows[0].booking_id).padStart(5, "0")}` : null,
         photos: photosMap.get(reviewId) || [],
         moderation_logs: logs
       }
     });
   } catch (error) {
     return sendDatabaseError(res, error, "ADMIN_GET_REVIEW_DETAIL_FAILED");
   }
 }
 // 3. PATCH /api/admin/reviews/:reviewId/visibility — Ẩn / Hiện nhanh đánh giá
 async function toggleReviewVisibility(req, res) {
   const reviewId = parsePositiveInt(req.params.reviewId);
   const adminId = getAdminId(req);
   if (!reviewId) {
     return res.status(400).json({ success: false, code: "INVALID_REVIEW_ID", message: "Mã đánh giá không hợp lệ." });
   }
   const requestedStatus = typeof req.body?.status === "string" ? req.body.status.trim().toLowerCase() : null;
   if (requestedStatus && requestedStatus !== "visible" && requestedStatus !== "hidden") {
     return res.status(400).json({
       success: false,
       code: "INVALID_VISIBILITY_STATUS",
       message: "Trạng thái ẩn/hiện chỉ nhận 'visible' hoặc 'hidden'."
     });
   }
   const reason = typeof req.body?.reason === "string" && req.body.reason.trim() ? req.body.reason.trim() : null;
   const note = typeof req.body?.note === "string" && req.body.note.trim() ? req.body.note.trim() : null;
   let connection;
   try {
     const db = getDatabase(pool);
     connection = await db.getConnection();
     await connection.beginTransaction();
     const [rows] = await connection.execute(
       `SELECT review_id, experience_id, moderation_status FROM reviews WHERE review_id = ? LIMIT 1 FOR UPDATE`,
       [reviewId]
     );
     if (!rows.length) {
       await connection.rollback();
       return res.status(404).json({ success: false, code: "REVIEW_NOT_FOUND", message: "Không tìm thấy đánh giá." });
     }
     const current = rows[0];
     const nextStatus = requestedStatus || (current.moderation_status === "visible" ? "hidden" : "visible");
     const actionName = nextStatus === "visible" ? "show" : "hide";
     await connection.execute(
       `UPDATE reviews
        SET moderation_status = ?,
            violation_reason = IF(? = 'visible', NULL, COALESCE(?, violation_reason)),
            admin_note = COALESCE(?, admin_note),
            moderated_by = ?,
            moderated_at = NOW()
        WHERE review_id = ?`,
       [nextStatus, nextStatus, reason, note, adminId, reviewId]
     );
     await connection.execute(
       `INSERT INTO review_moderation_logs (review_id, admin_id, action, reason, note)
        VALUES (?, ?, ?, ?, ?)`,
       [reviewId, adminId, actionName, reason, note]
     );
     await recalculateExperienceRating(connection, current.experience_id);
     await connection.commit();
     return res.status(200).json({
       success: true,
       message: nextStatus === "hidden" ? "Đã ẩn đánh giá khỏi trang trải nghiệm." : "Đã hiển thị lại đánh giá.",
       data: {
         review_id: reviewId,
         moderation_status: nextStatus
       }
     });
   } catch (error) {
     if (connection) {
       try { await connection.rollback(); } catch (_) {}
     }
     return sendDatabaseError(res, error, "ADMIN_TOGGLE_REVIEW_FAILED");
   } finally {
     if (connection) connection.release();
   }
 }
 // 4. PATCH /api/admin/reviews/:reviewId/moderate — Xử lý đánh giá vi phạm (flag / reject_violation / approve)
 async function moderateReview(req, res) {
   const reviewId = parsePositiveInt(req.params.reviewId);
   const adminId = getAdminId(req);
   if (!reviewId) {
     return res.status(400).json({ success: false, code: "INVALID_REVIEW_ID", message: "Mã đánh giá không hợp lệ." });
   }
   const action = typeof req.body?.action === "string" ? req.body.action.trim().toLowerCase() : "";
   if (!VALID_ACTIONS.has(action)) {
     return res.status(400).json({
       success: false,
       code: "INVALID_MODERATION_ACTION",
       message: "Hành động chỉ nhận: flag, reject_violation, approve, hide hoặc show."
     });
   }
   const reason = typeof req.body?.reason === "string" ? req.body.reason.trim() : "";
   const note = typeof req.body?.note === "string" && req.body.note.trim() ? req.body.note.trim() : null;
   if ((action === "reject_violation" || action === "flag") && !reason) {
     return res.status(400).json({
       success: false,
       code: "VIOLATION_REASON_REQUIRED",
       message: "Vui lòng nhập lý do vi phạm khi gắn cờ hoặc xử lý vi phạm."
     });
   }
   const statusByAction = {
     flag: "flagged",
     reject_violation: "rejected",
     approve: "visible",
     hide: "hidden",
     show: "visible"
   };
   const nextStatus = statusByAction[action];
   let connection;
   try {
     const db = getDatabase(pool);
     connection = await db.getConnection();
     await connection.beginTransaction();
     const [rows] = await connection.execute(
       `SELECT review_id, experience_id FROM reviews WHERE review_id = ? LIMIT 1 FOR UPDATE`,
       [reviewId]
     );
     if (!rows.length) {
       await connection.rollback();
       return res.status(404).json({ success: false, code: "REVIEW_NOT_FOUND", message: "Không tìm thấy đánh giá." });
     }
     await connection.execute(
       `UPDATE reviews
        SET moderation_status = ?,
            violation_reason = ?,
            admin_note = COALESCE(?, admin_note),
            moderated_by = ?,
            moderated_at = NOW()
        WHERE review_id = ?`,
       [nextStatus, nextStatus === "visible" ? null : (reason || null), note, adminId, reviewId]
     );
     await connection.execute(
       `INSERT INTO review_moderation_logs (review_id, admin_id, action, reason, note)
        VALUES (?, ?, ?, ?, ?)`,
       [reviewId, adminId, action, reason || null, note]
     );
     await recalculateExperienceRating(connection, rows[0].experience_id);
     await connection.commit();
     return res.status(200).json({
       success: true,
       message:
         action === "reject_violation"
           ? "Đã xử lý đánh giá vi phạm và ẩn khỏi hiển thị công khai."
           : action === "flag"
             ? "Đã gắn cờ đánh giá để tiếp tục rà soát."
             : "Đã cập nhật trạng thái kiểm duyệt đánh giá.",
       data: {
         review_id: reviewId,
         moderation_status: nextStatus,
         violation_reason: nextStatus === "visible" ? null : (reason || null)
       }
     });
   } catch (error) {
     if (connection) {
       try { await connection.rollback(); } catch (_) {}
     }
     return sendDatabaseError(res, error, "ADMIN_MODERATE_REVIEW_FAILED");
   } finally {
     if (connection) connection.release();
   }
 }
 // 5. DELETE /api/admin/reviews/:reviewId — Xóa đánh giá spam và cập nhật lại điểm trải nghiệm
 async function deleteAdminReview(req, res) {
   const reviewId = parsePositiveInt(req.params.reviewId);
   if (!reviewId) {
     return res.status(400).json({ success: false, code: "INVALID_REVIEW_ID", message: "Mã đánh giá không hợp lệ." });
   }
   let connection;
   try {
     const db = getDatabase(pool);
     connection = await db.getConnection();
     await connection.beginTransaction();
     const [rows] = await connection.execute(
       `SELECT review_id, experience_id FROM reviews WHERE review_id = ? LIMIT 1 FOR UPDATE`,
       [reviewId]
     );
     if (!rows.length) {
       await connection.rollback();
       return res.status(404).json({ success: false, code: "REVIEW_NOT_FOUND", message: "Không tìm thấy đánh giá." });
     }
     const experienceId = rows[0].experience_id;
     await connection.execute("DELETE FROM reviews WHERE review_id = ?", [reviewId]);
     await recalculateExperienceRating(connection, experienceId);
     await connection.commit();
     return res.status(200).json({
       success: true,
       message: "Đã xóa đánh giá và cập nhật lại điểm trung bình trải nghiệm."
     });
   } catch (error) {
     if (connection) {
       try { await connection.rollback(); } catch (_) {}
     }
     return sendDatabaseError(res, error, "ADMIN_DELETE_REVIEW_FAILED");
   } finally {
     if (connection) connection.release();
   }
 }
 return {
   getAdminReviews,
   getAdminReviewDetail,
   toggleReviewVisibility,
   moderateReview,
   deleteAdminReview
 };
}
const defaultController = createAdminReviewController();
module.exports = {
 ...defaultController,
 createAdminReviewController,
 recalculateExperienceRating
};
