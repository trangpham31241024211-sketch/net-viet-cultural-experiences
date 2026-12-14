const pool = require('../config/database');
const ALLOWED_STATUSES = ['active', 'draft', 'hidden'];
function formatVndLabel(price) {
 return Number(price || 0).toLocaleString('vi-VN') + ' VND';
}
function normalizePrices(body) {
 const submitted = body.prices;
 const prices = submitted === undefined
   ? (body.price !== undefined ? [{ price_from: body.price, price_to: body.price, price_unit: body.price_unit || 'người', price_label: formatVndLabel(body.price), age_group: 'all', is_default: true }] : null)
   : submitted;
 if (!Array.isArray(prices) || prices.length === 0) return null;
 if (prices.some((price) => !price || typeof price !== 'object' || Array.isArray(price))) return null;
 const normalized = prices.map((price) => {
   const from = Number(price.price_from);
   const to = price.price_to === undefined ? from : Number(price.price_to);
   const group = typeof price.age_group === 'string' ? price.age_group.trim() : 'all';
   const unit = typeof price.price_unit === 'string' && price.price_unit.trim() ? price.price_unit.trim() : 'người';
   const label = typeof price.price_label === 'string' && price.price_label.trim() ? price.price_label.trim() : `${formatVndLabel(from)}${to !== from ? ` – ${formatVndLabel(to)}` : ''}`;
   const priceId = price.price_id === undefined ? null : Number(price.price_id);
   const note = price.price_note == null ? null : String(price.price_note).trim();
   if (!Number.isFinite(from) || from < 0 || from > 9999999999.99 || !Number.isFinite(to) || to < from || to > 9999999999.99 || !group || group.length > 20 || unit.length > 50 || label.length > 255 || (note && note.length > 500) || (priceId !== null && (!Number.isInteger(priceId) || priceId <= 0))) return null;
   return { price_id: priceId, price_from: from, price_to: to, price_unit: unit, price_note: note, price_label: label, age_group: group, is_default: price.is_default === true || price.is_default === 1 };
 });
 if (normalized.some((price) => price === null) || normalized.filter((price) => price.is_default).length > 1) return null;
 if (!normalized.some((price) => price.is_default)) normalized[0].is_default = true;
 return normalized;
}

async function savePrices(connection, experienceId, prices) {
 // Keep old price rows because booking_details may reference their price_id.
 await connection.query('UPDATE experience_pricing SET is_default = 0 WHERE experience_id = ?', [experienceId]);
 for (const price of prices) {
   if (price.price_id) {
     const [result] = await connection.query(
       `UPDATE experience_pricing SET price_from = ?, price_to = ?, price_unit = ?, price_note = ?, price_label = ?, age_group = ?, is_default = ? WHERE price_id = ? AND experience_id = ?`,
       [price.price_from, price.price_to, price.price_unit, price.price_note, price.price_label, price.age_group, price.is_default ? 1 : 0, price.price_id, experienceId]
     );
     if (!result.affectedRows) throw Object.assign(new Error('price_id không thuộc trải nghiệm này.'), { validation: true });
   } else {
     await connection.query(
       `INSERT INTO experience_pricing (experience_id, price_from, price_to, price_unit, price_note, price_label, age_group, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
       [experienceId, price.price_from, price.price_to, price.price_unit, price.price_note, price.price_label, price.age_group, price.is_default ? 1 : 0]
     );
   }
 }
}
// 1. GET /api/admin/experiences/meta/options — Dữ liệu dropdown Danh mục & Địa điểm
exports.getFormOptions = async (req, res) => {
 try {
   const [categories] = await pool.query(
     'SELECT category_id, category_name FROM categories ORDER BY category_id ASC'
   );
   const [locations] = await pool.query(
     `SELECT l.location_id, l.location_name, l.province, r.region_name
      FROM locations l
      JOIN regions r ON l.region_id = r.region_id
      ORDER BY l.location_id ASC`
   );
   res.json({ success: true, data: { categories, locations } });
 } catch (error) {
   res.status(500).json({ success: false, message: 'Không thể lấy danh mục/địa điểm.', error: error.message });
 }
};
// 2. GET /api/admin/experiences — Danh sách + KPI + Lọc + Phân trang
exports.getAdminExperiences = async (req, res) => {
 try {
   const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
   const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
   const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
   const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
   const page = Math.max(1, parseInt(req.query.page, 10) || 1);
   const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
   const offset = (page - 1) * limit;
   // Thống kê 4 KPI tổng quan
   const [kpiRows] = await pool.query(`
     SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_count,
       SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_count,
       SUM(CASE WHEN status = 'hidden' THEN 1 ELSE 0 END) AS hidden_count
     FROM experiences
   `);
   let whereSql = 'WHERE 1 = 1';
   const params = [];
   if (search) {
     whereSql += ' AND (e.experience_name LIKE ? OR e.experience_code LIKE ? OR l.location_name LIKE ? OR l.province LIKE ?)';
     const kw = `%${search}%`;
     params.push(kw, kw, kw, kw);
   }
   if (category && category !== 'all') {
     whereSql += ' AND c.category_name = ?';
     params.push(category);
   }
   if (region && region !== 'all') {
     whereSql += ' AND r.region_name = ?';
     params.push(region);
   }
   if (status && status !== 'all') {
     whereSql += ' AND e.status = ?';
     params.push(status);
   }
   const [countRows] = await pool.query(
     `SELECT COUNT(*) AS filtered_total
      FROM experiences e
      LEFT JOIN categories c ON e.category_id = c.category_id
      LEFT JOIN locations l ON e.location_id = l.location_id
      LEFT JOIN regions r ON l.region_id = r.region_id
      ${whereSql}`,
     params
   );
   const [rows] = await pool.query(
     `SELECT
         e.experience_id, e.experience_code, e.experience_name, e.duration_text,
         e.rating_avg, e.review_count, e.status, e.created_at, e.updated_at,
         c.category_id, c.category_name,
         l.location_id, l.location_name, l.province, r.region_name,
         img.image_url AS main_image,
         COALESCE(pr.price_from, 0) AS price
      FROM experiences e
      LEFT JOIN categories c ON e.category_id = c.category_id
      LEFT JOIN locations l ON e.location_id = l.location_id
      LEFT JOIN regions r ON l.region_id = r.region_id
      LEFT JOIN experience_images img ON e.experience_id = img.experience_id AND img.is_main = 1
      LEFT JOIN experience_pricing pr ON e.experience_id = pr.experience_id AND pr.is_default = 1
      ${whereSql}
      ORDER BY e.experience_id DESC
      LIMIT ? OFFSET ?`,
     [...params, limit, offset]
   );
   res.json({
     success: true,
     kpi: {
       total: Number(kpiRows[0].total) || 0,
       active: Number(kpiRows[0].active_count) || 0,
       draft: Number(kpiRows[0].draft_count) || 0,
       hidden: Number(kpiRows[0].hidden_count) || 0
     },
     pagination: {
       page,
       limit,
       total_items: Number(countRows[0].filtered_total) || 0
     },
     data: rows
   });
 } catch (error) {
   res.status(500).json({ success: false, message: 'Không thể lấy danh sách trải nghiệm Admin.', error: error.message });
 }
};
// 3. GET /api/admin/experiences/:id — Chi tiết 1 trải nghiệm + Hiệu quả hoạt động
exports.getAdminExperienceById = async (req, res) => {
 try {
   const id = parseInt(req.params.id, 10);
   if (!Number.isInteger(id) || id <= 0) {
     return res.status(400).json({ success: false, message: 'ID trải nghiệm không hợp lệ.' });
   }
   const [rows] = await pool.query(
     `SELECT e.*, c.category_name, l.location_name, l.province, r.region_name,
             img.image_url AS main_image,
             COALESCE(pr.price_from, 0) AS price, pr.price_unit
      FROM experiences e
      LEFT JOIN categories c ON e.category_id = c.category_id
      LEFT JOIN locations l ON e.location_id = l.location_id
      LEFT JOIN regions r ON l.region_id = r.region_id
      LEFT JOIN experience_images img ON e.experience_id = img.experience_id AND img.is_main = 1
      LEFT JOIN experience_pricing pr ON e.experience_id = pr.experience_id AND pr.is_default = 1
      WHERE e.experience_id = ? LIMIT 1`,
     [id]
   );
   if (!rows.length) {
     return res.status(404).json({ success: false, message: 'Không tìm thấy trải nghiệm.' });
   }
   const [schedules] = await pool.query(
     'SELECT * FROM experience_schedules WHERE experience_id = ? ORDER BY schedule_id ASC',
     [id]
   );
   const [prices] = await pool.query(
     'SELECT price_id, price_from, price_to, price_unit, price_note, price_label, age_group, is_default, effective_from, effective_to FROM experience_pricing WHERE experience_id = ? ORDER BY is_default DESC, price_id ASC',
     [id]
   );
   const [statsRows] = await pool.query(
     `SELECT COALESCE(SUM(bd.quantity), 0) AS total_bookings,
             COALESCE(SUM(bd.subtotal), 0) AS estimated_revenue
      FROM booking_details bd
      JOIN bookings b ON bd.booking_id = b.booking_id
      WHERE bd.experience_id = ? AND b.booking_status <> 'cancelled'`,
     [id]
   );
   res.json({
     success: true,
     data: {
       ...rows[0],
       prices,
       schedules,
       performance: {
         total_bookings: Number(statsRows[0].total_bookings) || 0,
         estimated_revenue: Number(statsRows[0].estimated_revenue) || 0
       }
     }
   });
 } catch (error) {
   res.status(500).json({ success: false, message: 'Không thể lấy chi tiết trải nghiệm.', error: error.message });
 }
};
// 4. POST /api/admin/experiences — Thêm trải nghiệm mới (có kiểm tra dữ liệu + Transaction)
exports.createExperience = async (req, res) => {
 const connection = await pool.getConnection();
 try {
   const body = req.body || {};
   const experienceCode = typeof body.experience_code === 'string' ? body.experience_code.trim().toUpperCase() : '';
   const experienceName = typeof body.experience_name === 'string' ? body.experience_name.trim() : '';
   const categoryId = parseInt(body.category_id, 10);
   const locationId = parseInt(body.location_id, 10);
   const prices = normalizePrices(body);
   const status = body.status || 'active';
   // Validate dữ liệu bắt buộc
   if (!experienceCode || experienceCode.length > 10) {
     return res.status(400).json({ success: false, message: 'Mã trải nghiệm bắt buộc và tối đa 10 ký tự (vd: TN041).' });
   }
   if (!experienceName) {
     return res.status(400).json({ success: false, message: 'Tên trải nghiệm không được để trống.' });
   }
   if (!Number.isInteger(categoryId) || categoryId <= 0 || !Number.isInteger(locationId) || locationId <= 0) {
     return res.status(400).json({ success: false, message: 'Vui lòng chọn category_id và location_id hợp lệ.' });
   }
   if (body.prices && body.prices.some((price) => price && price.price_id !== undefined)) return res.status(400).json({ success: false, message: 'Không gửi price_id khi tạo trải nghiệm mới.' });
   if (!prices) {
     return res.status(400).json({ success: false, message: 'Cần gửi price hợp lệ hoặc prices gồm ít nhất một mức giá; mỗi mức cần price_from >= 0 và price_to >= price_from.' });
   }
   if (!ALLOWED_STATUSES.includes(status)) {
     return res.status(400).json({ success: false, message: 'Trạng thái chỉ nhận: active, draft hoặc hidden.' });
   }
   await connection.beginTransaction();
   // Kiểm tra trùng mã experience_code
   const [dup] = await connection.query('SELECT experience_id FROM experiences WHERE experience_code = ? LIMIT 1', [experienceCode]);
   if (dup.length) {
     await connection.rollback();
     return res.status(409).json({ success: false, message: `Mã trải nghiệm ${experienceCode} đã tồn tại.` });
   }
   // 4.1 Lưu vào bảng experiences
   const [insertExp] = await connection.query(
     `INSERT INTO experiences
      (experience_code, category_id, location_id, experience_name, description, detail, duration_text, target_audience, capacity_note, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
     [
       experienceCode,
       categoryId,
       locationId,
       experienceName,
       body.description || '',
       body.detail || '',
       body.duration_text || '2 giờ',
       body.target_audience || 'Mọi lứa tuổi',
       body.capacity_note || null,
       status
     ]
   );
   const newId = insertExp.insertId;
   // 4.2 Lưu giá mặc định vào experience_pricing
   await savePrices(connection, newId, prices);
   // 4.3 Lưu ảnh đại diện vào experience_images
   if (body.main_image) {
     await connection.query(
       'INSERT INTO experience_images (experience_id, image_url, is_main) VALUES (?, ?, 1)',
       [newId, String(body.main_image).trim()]
     );
   }
   // 4.4 Lưu lịch tổ chức vào experience_schedules (nếu có truyền)
   if (body.operating_days || body.start_time || body.end_time) {
     await connection.query(
       `INSERT INTO experience_schedules (experience_id, operating_days, start_time, end_time, schedule_note)
        VALUES (?, ?, ?, ?, ?)`,
       [newId, body.operating_days || 'Hằng ngày', body.start_time || '08:00:00', body.end_time || '17:00:00', body.schedule_note || null]
     );
   }
   await connection.commit();
   res.status(201).json({
     success: true,
     message: 'Thêm trải nghiệm mới thành công!',
     data: { experience_id: newId, experience_code: experienceCode }
   });
 } catch (error) {
   await connection.rollback();
   if (error.code === 'ER_NO_REFERENCED_ROW_2') {
     return res.status(400).json({ success: false, message: 'category_id hoặc location_id không tồn tại trong Database.' });
   }
   res.status(500).json({ success: false, message: 'Không thể thêm trải nghiệm mới.', error: error.message });
 } finally {
   connection.release();
 }
};
// 5. PUT /api/admin/experiences/:id — Cập nhật thông tin chi tiết trải nghiệm
exports.updateExperience = async (req, res) => {
 const connection = await pool.getConnection();
 try {
   const id = parseInt(req.params.id, 10);
   const body = req.body || {};
   if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ success: false, message: 'ID trải nghiệm không hợp lệ.' });
   const prices = body.prices !== undefined || body.price !== undefined ? normalizePrices(body) : null;
   if ((body.prices !== undefined || body.price !== undefined) && !prices) {
     return res.status(400).json({ success: false, message: 'Danh sách giá không hợp lệ; kiểm tra price_id, price_from, price_to và chỉ chọn tối đa một mức mặc định.' });
   }
   if (body.experience_name !== undefined && (typeof body.experience_name !== 'string' || !body.experience_name.trim())) return res.status(400).json({ success: false, message: 'Tên trải nghiệm không được để trống.' });
   for (const field of ['category_id', 'location_id']) {
     if (body[field] !== undefined && (!Number.isInteger(Number(body[field])) || Number(body[field]) <= 0)) return res.status(400).json({ success: false, message: `${field} phải là số nguyên dương.` });
   }
   const [existing] = await connection.query('SELECT * FROM experiences WHERE experience_id = ? LIMIT 1', [id]);
   if (!existing.length) {
     return res.status(404).json({ success: false, message: 'Không tìm thấy trải nghiệm.' });
   }
   const cur = existing[0];
   if (prices && body.prices === undefined && body.price !== undefined) {
     const [defaultRows] = await connection.query('SELECT price_id FROM experience_pricing WHERE experience_id = ? AND is_default = 1 LIMIT 1', [id]);
     if (defaultRows.length) prices[0].price_id = Number(defaultRows[0].price_id);
   }
   const nextStatus = body.status || cur.status;
   if (!ALLOWED_STATUSES.includes(nextStatus)) {
     return res.status(400).json({ success: false, message: 'Trạng thái chỉ nhận: active, draft hoặc hidden.' });
   }
   await connection.beginTransaction();
   await connection.query(
     `UPDATE experiences
      SET experience_name = ?, category_id = ?, location_id = ?,
          description = ?, detail = ?, duration_text = ?,
          target_audience = ?, capacity_note = ?, status = ?
      WHERE experience_id = ?`,
     [
       body.experience_name !== undefined ? String(body.experience_name).trim() : cur.experience_name,
       body.category_id !== undefined ? parseInt(body.category_id, 10) : cur.category_id,
       body.location_id !== undefined ? parseInt(body.location_id, 10) : cur.location_id,
       body.description !== undefined ? body.description : cur.description,
       body.detail !== undefined ? body.detail : cur.detail,
       body.duration_text !== undefined ? body.duration_text : cur.duration_text,
       body.target_audience !== undefined ? body.target_audience : cur.target_audience,
       body.capacity_note !== undefined ? body.capacity_note : cur.capacity_note,
       nextStatus,
       id
     ]
   );
   if (prices) await savePrices(connection, id, prices);
   if (body.main_image) {
     await connection.query('UPDATE experience_images SET is_main = 0 WHERE experience_id = ?', [id]);
     await connection.query(
       'INSERT INTO experience_images (experience_id, image_url, is_main) VALUES (?, ?, 1)',
       [id, String(body.main_image).trim()]
     );
   }
   if (body.operating_days !== undefined || body.start_time !== undefined || body.end_time !== undefined) {
     const [sched] = await connection.query('SELECT schedule_id FROM experience_schedules WHERE experience_id = ? LIMIT 1', [id]);
     if (sched.length) {
       await connection.query(
         'UPDATE experience_schedules SET operating_days = COALESCE(?, operating_days), start_time = COALESCE(?, start_time), end_time = COALESCE(?, end_time) WHERE schedule_id = ?',
         [body.operating_days || null, body.start_time || null, body.end_time || null, sched[0].schedule_id]
       );
     } else {
       await connection.query(
         'INSERT INTO experience_schedules (experience_id, operating_days, start_time, end_time) VALUES (?, ?, ?, ?)',
         [id, body.operating_days || 'Hằng ngày', body.start_time || '08:00:00', body.end_time || '17:00:00']
       );
     }
   }
   await connection.commit();
   res.json({ success: true, message: 'Cập nhật thông tin trải nghiệm thành công!' });
 } catch (error) {
   await connection.rollback();
   if (error.validation) return res.status(400).json({ success: false, message: error.message });
   if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ success: false, message: 'category_id hoặc location_id không tồn tại trong Database.' });
   res.status(500).json({ success: false, message: 'Không thể cập nhật trải nghiệm.', error: error.message });
 } finally {
   connection.release();
 }
};
// 6. PATCH /api/admin/experiences/:id/status — Ẩn/Hiện nhanh (Toggle Switch)
exports.toggleExperienceStatus = async (req, res) => {
 try {
   const id = parseInt(req.params.id, 10);
   if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ success: false, message: 'ID trải nghiệm không hợp lệ.' });
   const { status } = req.body || {};
   if (!ALLOWED_STATUSES.includes(status)) {
     return res.status(400).json({ success: false, message: 'status chỉ nhận giá trị: active, draft hoặc hidden.' });
   }
   const [result] = await pool.query('UPDATE experiences SET status = ? WHERE experience_id = ?', [status, id]);
   if (result.affectedRows === 0) {
     return res.status(404).json({ success: false, message: 'Không tìm thấy trải nghiệm.' });
   }
   res.json({ success: true, message: `Đã chuyển trạng thái trải nghiệm sang "${status}".`, data: { experience_id: id, status } });
 } catch (error) {
   res.status(500).json({ success: false, message: 'Không thể đổi trạng thái trải nghiệm.', error: error.message });
 }
};
// 7. DELETE /api/admin/experiences/:id — Xóa trải nghiệm (bảo vệ nếu đã có booking)
exports.deleteExperience = async (req, res) => {
 try {
   const id = parseInt(req.params.id, 10);
   if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ success: false, message: 'ID trải nghiệm không hợp lệ.' });
   // Kiểm tra xem trải nghiệm đã có trong đơn đặt booking_details chưa
   const [booked] = await pool.query('SELECT booking_detail_id FROM booking_details WHERE experience_id = ? LIMIT 1', [id]);
   if (booked.length) {
     return res.status(409).json({
       success: false,
       code: 'EXPERIENCE_HAS_BOOKINGS',
       message: 'Trải nghiệm này đã có đơn đặt của khách hàng, không thể xóa vĩnh viễn. Vui lòng chuyển sang trạng thái Ẩn (hidden).'
     });
   }
   const [result] = await pool.query('DELETE FROM experiences WHERE experience_id = ?', [id]);
   if (result.affectedRows === 0) {
     return res.status(404).json({ success: false, message: 'Không tìm thấy trải nghiệm để xóa.' });
   }
   res.json({ success: true, message: 'Đã xóa trải nghiệm khỏi hệ thống!' });
 } catch (error) {
   res.status(500).json({ success: false, message: 'Không thể xóa trải nghiệm.', error: error.message });
 }
};
