const pool = require('../config/database');
const VALID_STATUSES = new Set(['planned', 'ongoing', 'completed']);
function parsePositiveInt(value) {
   const num = Number(value);
   return Number.isSafeInteger(num) && num > 0 ? num : null;
}
function isValidIsoDate(value) {
   if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
   const [year, month, day] = value.split('-').map(Number);
   const date = new Date(Date.UTC(year, month - 1, day));
   return date.getUTCFullYear() === year &&
       date.getUTCMonth() === month - 1 &&
       date.getUTCDate() === day;
}
// 1. GET /api/my-journeys?status=all&page=1&limit=2
exports.getMyJourneys = async (req, res) => {
   try {
       const userId = req.user.user_id;
       const rawStatus = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : 'all';
       const statusFilter = rawStatus === 'all' || VALID_STATUSES.has(rawStatus) ? rawStatus : 'all';
       const page = parsePositiveInt(req.query.page) || 1;
       const limit = Math.min(parsePositiveInt(req.query.limit) || 2, 20);
       // Lấy toàn bộ hành trình của user
       const [journeys] = await pool.query(
           `SELECT
               journey_id,
               user_id,
               experience_id,
               title,
               destination,
               duration_label,
               DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
               DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date,
               guests,
               price_per_person,
               route_summary,
               status,
               created_at,
               updated_at
            FROM user_journeys
            WHERE user_id = ?
            ORDER BY start_date ASC, journey_id ASC`,
           [userId]
       );
       const counts = { all: journeys.length, planned: 0, ongoing: 0, completed: 0 };
       for (const j of journeys) {
           if (Object.prototype.hasOwnProperty.call(counts, j.status)) {
               counts[j.status] += 1;
           }
       }
       const filtered = statusFilter === 'all'
           ? journeys
           : journeys.filter((j) => j.status === statusFilter);
       const total = filtered.length;
       const totalPages = Math.max(1, Math.ceil(total / limit));
       const safePage = Math.min(page, totalPages);
       const offset = (safePage - 1) * limit;
       const pagedJourneys = filtered.slice(offset, offset + limit);
       // Lấy danh sách điểm dừng cho các hành trình ở trang hiện tại
       let stopsByJourney = {};
       let latestBookingsByJourney = {};
       if (pagedJourneys.length > 0) {
           const ids = pagedJourneys.map((j) => j.journey_id);
           const [stops] = await pool.query(
               `SELECT stop_id, journey_id, stop_order, experience_id,
                       DATE_FORMAT(experience_date, '%Y-%m-%d') AS experience_date,
                       estimated_unit_price,
                       stop_time, title, description, stop_status
                FROM user_journey_stops
                WHERE journey_id IN (?)
                ORDER BY stop_order ASC, stop_id ASC`,
               [ids]
           );
           for (const stop of stops) {
               if (!stopsByJourney[stop.journey_id]) {
                   stopsByJourney[stop.journey_id] = [];
               }
               stopsByJourney[stop.journey_id].push(stop);
           }
           const [bookings] = await pool.query(
               `SELECT journey_id, booking_id, total_amount, booking_status, payment_status
                FROM bookings
                WHERE user_id = ? AND journey_id IN (?)
                ORDER BY booking_id DESC`,
               [userId, ids]
           );
           for (const booking of bookings) {
               if (!latestBookingsByJourney[booking.journey_id]) {
                   latestBookingsByJourney[booking.journey_id] = booking;
               }
           }
       }
       const items = pagedJourneys.map((j) => ({
           ...j,
           guests: Number(j.guests),
           price_per_person: Number(j.price_per_person),
           stops: stopsByJourney[j.journey_id] || [],
           latest_booking: latestBookingsByJourney[j.journey_id] || null
       }));
       return res.status(200).json({
           success: true,
           data: {
               counts,
               pagination: {
                   page: safePage,
                   limit,
                   total,
                   total_pages: totalPages
               },
               items
           }
       });
   } catch (error) {
       console.error('GET_MY_JOURNEYS_ERROR:', error.message);
       return res.status(500).json({
           success: false,
           message: 'Không thể tải danh sách hành trình của bạn.',
           debug: error.message
       });
   }
};
// 2. GET /api/my-journeys/:journeyId
exports.getMyJourneyById = async (req, res) => {
   const journeyId = parsePositiveInt(req.params.journeyId);
   if (!journeyId) {
       return res.status(400).json({ success: false, message: 'Mã hành trình không hợp lệ.' });
   }
   try {
       const [rows] = await pool.query(
           `SELECT
               journey_id, user_id, experience_id, title, destination, duration_label,
               DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
               DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date,
               guests, price_per_person, route_summary, status, created_at, updated_at
            FROM user_journeys
            WHERE journey_id = ? AND user_id = ?
            LIMIT 1`,
           [journeyId, req.user.user_id]
       );
       if (rows.length === 0) {
           return res.status(404).json({ success: false, message: 'Không tìm thấy hành trình.' });
       }
       const [stops] = await pool.query(
           `SELECT stop_id, journey_id, stop_order, experience_id,
                   DATE_FORMAT(experience_date, '%Y-%m-%d') AS experience_date,
                   estimated_unit_price,
                   stop_time, title, description, stop_status
            FROM user_journey_stops
            WHERE journey_id = ?
            ORDER BY stop_order ASC, stop_id ASC`,
           [journeyId]
       );
       const [bookings] = await pool.query(
           `SELECT journey_id, booking_id, total_amount, booking_status, payment_status
            FROM bookings
            WHERE journey_id = ? AND user_id = ?
            ORDER BY booking_id DESC`,
           [journeyId, req.user.user_id]
       );
       return res.status(200).json({
           success: true,
           data: {
               ...rows[0],
               guests: Number(rows[0].guests),
               price_per_person: Number(rows[0].price_per_person),
               stops,
               latest_booking: bookings[0] || null
           }
       });
   } catch (error) {
       console.error('GET_MY_JOURNEY_DETAIL_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể tải chi tiết hành trình.' });
   }
};
// 3. POST /api/my-journeys — Tạo hành trình mới kèm danh sách điểm dừng
exports.createMyJourney = async (req, res) => {
   const {
       experience_id = null,
       title,
       destination,
       duration_label,
       start_date,
       end_date,
       guests = 1,
       price_per_person = 0,
       route_summary = null,
       status = 'planned',
       stops = []
   } = req.body || {};
   if (!title || !destination || !duration_label || !start_date || !end_date) {
       return res.status(400).json({
           success: false,
           message: 'Vui lòng nhập đầy đủ tiêu đề, điểm đến, thời lượng và ngày đi/về.'
       });
   }
   if (!VALID_STATUSES.has(status)) {
       return res.status(400).json({ success: false, message: 'Trạng thái hành trình không hợp lệ.' });
   }
   const guestCount = parsePositiveInt(guests);
   if (!guestCount) {
       return res.status(400).json({ success: false, message: 'Số lượng người phải lớn hơn 0.' });
   }
   if (Array.isArray(stops) && stops.some((stop) => {
       const hasExperienceId = stop.experience_id !== undefined &&
           stop.experience_id !== null && stop.experience_id !== '';
       const hasExperienceDate = stop.experience_date !== undefined &&
           stop.experience_date !== null && stop.experience_date !== '';
       const estimatedPrice = stop.estimated_unit_price;
       return (hasExperienceId && !parsePositiveInt(stop.experience_id)) ||
           (hasExperienceDate && !isValidIsoDate(stop.experience_date)) ||
           (estimatedPrice !== undefined && estimatedPrice !== null &&
               (!Number.isFinite(Number(estimatedPrice)) || Number(estimatedPrice) < 0));
   })) {
       return res.status(400).json({
           success: false,
           message: 'Thông tin trải nghiệm, ngày hoặc giá ước tính của điểm dừng không hợp lệ.'
       });
   }
   const connection = await pool.getConnection();
   try {
       await connection.beginTransaction();
       const [result] = await connection.query(
           `INSERT INTO user_journeys
            (user_id, experience_id, title, destination, duration_label, start_date, end_date, guests, price_per_person, route_summary, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
           [
               req.user.user_id,
               experience_id || null,
               String(title).trim(),
               String(destination).trim(),
               String(duration_label).trim(),
               start_date,
               end_date,
               guestCount,
               Number(price_per_person) || 0,
               route_summary ? String(route_summary).trim() : null,
               status
           ]
       );
       const newJourneyId = result.insertId;
       if (Array.isArray(stops) && stops.length > 0) {
           const stopValues = stops.map((s, idx) => [
               newJourneyId,
               parsePositiveInt(s.stop_order) || idx + 1,
               parsePositiveInt(s.experience_id),
               s.experience_date ? String(s.experience_date).trim() : null,
               Number.isFinite(Number(s.estimated_unit_price))
                   ? Number(s.estimated_unit_price)
                   : null,
               s.stop_time ? String(s.stop_time).trim() : null,
               String(s.title || `Điểm dừng ${idx + 1}`).trim(),
               s.description ? String(s.description).trim() : null,
               s.stop_status ? String(s.stop_status).trim() : 'Đã lên lịch'
           ]);
           await connection.query(
               `INSERT INTO user_journey_stops
                (journey_id, stop_order, experience_id, experience_date, estimated_unit_price,
                 stop_time, title, description, stop_status)
                VALUES ?`,
               [stopValues]
           );
       }
       await connection.commit();
       return res.status(201).json({
           success: true,
           message: 'Tạo hành trình thành công.',
           data: { journey_id: newJourneyId }
       });
   } catch (error) {
       await connection.rollback();
       console.error('CREATE_MY_JOURNEY_ERROR:', error.message);
       return res.status(500).json({
    success: false,
    message: 'Không thể tạo hành trình.',
    debug: error.message
});
   } finally {
       connection.release();
   }
};
// 4. PATCH /api/my-journeys/:journeyId/status — Đổi trạng thái hành trình
exports.updateMyJourneyStatus = async (req, res) => {
   const journeyId = parsePositiveInt(req.params.journeyId);
   const status = typeof req.body?.status === 'string' ? req.body.status.trim().toLowerCase() : '';
   if (!journeyId || !VALID_STATUSES.has(status)) {
       return res.status(400).json({ success: false, message: 'Mã hành trình hoặc trạng thái không hợp lệ.' });
   }
   try {
       const [result] = await pool.query(
           `UPDATE user_journeys SET status = ? WHERE journey_id = ? AND user_id = ?`,
           [status, journeyId, req.user.user_id]
       );
       if (result.affectedRows === 0) {
           return res.status(404).json({ success: false, message: 'Không tìm thấy hành trình.' });
       }
       return res.status(200).json({
           success: true,
           message: 'Cập nhật trạng thái hành trình thành công.',
           data: { journey_id: journeyId, status }
       });
   } catch (error) {
       console.error('UPDATE_JOURNEY_STATUS_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể cập nhật trạng thái.' });
   }
};
// 5. PATCH /api/my-journeys/:journeyId/stops/:stopId — Cập nhật trạng thái từng điểm dừng
exports.updateJourneyStopStatus = async (req, res) => {
   const journeyId = parsePositiveInt(req.params.journeyId);
   const stopId = parsePositiveInt(req.params.stopId);
   const stopStatus = typeof req.body?.stop_status === 'string' ? req.body.stop_status.trim() : '';
   if (!journeyId || !stopId || !stopStatus) {
       return res.status(400).json({ success: false, message: 'Thông tin điểm dừng không hợp lệ.' });
   }
   try {
       const [ownerRows] = await pool.query(
           `SELECT journey_id FROM user_journeys WHERE journey_id = ? AND user_id = ? LIMIT 1`,
           [journeyId, req.user.user_id]
       );
       if (ownerRows.length === 0) {
           return res.status(404).json({ success: false, message: 'Không tìm thấy hành trình.' });
       }
       const [result] = await pool.query(
           `UPDATE user_journey_stops SET stop_status = ? WHERE stop_id = ? AND journey_id = ?`,
           [stopStatus, stopId, journeyId]
       );
       if (result.affectedRows === 0) {
           return res.status(404).json({ success: false, message: 'Không tìm thấy điểm dừng.' });
       }
       // Cập nhật lại thời gian updated_at trên thẻ hành trình
       await pool.query(`UPDATE user_journeys SET updated_at = NOW() WHERE journey_id = ?`, [journeyId]);
       return res.status(200).json({
           success: true,
           message: 'Cập nhật trạng thái điểm dừng thành công.',
           data: { journey_id: journeyId, stop_id: stopId, stop_status: stopStatus }
       });
   } catch (error) {
       console.error('UPDATE_STOP_STATUS_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể cập nhật điểm dừng.' });
   }
};
// 6. DELETE /api/my-journeys/:journeyId — Xóa hành trình
exports.deleteMyJourney = async (req, res) => {
   const journeyId = parsePositiveInt(req.params.journeyId);
   if (!journeyId) {
       return res.status(400).json({ success: false, message: 'Mã hành trình không hợp lệ.' });
   }
   try {
       const [result] = await pool.query(
           `DELETE FROM user_journeys WHERE journey_id = ? AND user_id = ?`,
           [journeyId, req.user.user_id]
       );
       if (result.affectedRows === 0) {
           return res.status(404).json({ success: false, message: 'Không tìm thấy hành trình.' });
       }
       return res.status(200).json({ success: true, message: 'Đã xóa hành trình.' });
   } catch (error) {
       console.error('DELETE_MY_JOURNEY_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể xóa hành trình.' });
   }
};
