const pool = require('../config/database');
function parsePositiveInt(val) {
   const n = Number(val);
   return Number.isSafeInteger(n) && n > 0 ? n : null;
}
function computeShiftStatus(capacity, booked, isClosed) {
   if (isClosed) return 'closed';
   if (booked >= capacity) return 'full';
   if (capacity > 0 && booked / capacity >= 0.8) return 'almost_full';
   return 'open';
}
function normalizeExcludedDates(input) {
   if (!input) return new Set();
   const list = Array.isArray(input) ? input : String(input).split(',');
   const set = new Set();
   for (const raw of list) {
       const s = String(raw).trim();
       if (!s) continue;
       // Hỗ trợ cả DD/MM/YYYY lẫn YYYY-MM-DD
       const dmy = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
       if (dmy) {
           set.add(`${dmy[3]}-${dmy[2]}-${dmy[1]}`);
       } else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
           set.add(s);
       }
   }
   return set;
}
function formatWeekdaysLabel(dayNums) {
   const labels = { 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7', 0: 'CN' };
   return dayNums.map((d) => labels[d]).filter(Boolean).join(', ') || 'Theo lịch định kỳ';
}
// 1. GET /api/admin/schedules — Dữ liệu tổng quan lịch tuần, bảng ca, KPI & sức chứa
exports.getAdminSchedules = async (req, res) => {
   try {
       const month = typeof req.query.month === 'string' ? req.query.month.trim() : 'all';
       const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
       const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim() : 'all';
       const tab = typeof req.query.tab === 'string' ? req.query.tab.trim() : 'all';
       const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
       const page = parsePositiveInt(req.query.page) || 1;
       const limit = Math.min(parsePositiveInt(req.query.limit) || 6, 50);
       const [rows] = await pool.query(
           `SELECT
               ss.shift_id,
               ss.rule_id,
               ss.experience_id,
               ss.schedule_id,
               DATE_FORMAT(ss.shift_date, '%Y-%m-%d') AS shift_date,
               TIME_FORMAT(ss.start_time, '%H:%i') AS start_time,
               TIME_FORMAT(ss.end_time, '%H:%i') AS end_time,
               ss.max_capacity,
               ss.is_closed,
               ss.note,
               e.experience_code,
               e.experience_name,
               e.duration_text,
               c.category_name,
               COALESCE(NULLIF(l.address, ''), l.location_name) AS location,
               COALESCE(bk.booked_guests, 0) AS booked_guests
            FROM schedule_shifts ss
            INNER JOIN experiences e ON e.experience_id = ss.experience_id
            INNER JOIN categories c ON c.category_id = e.category_id
            INNER JOIN locations l ON l.location_id = e.location_id
            LEFT JOIN (
               SELECT
                   bd.experience_id,
                   bd.experience_date,
                   bd.schedule_id,
                   SUM(bd.quantity) AS booked_guests
               FROM booking_details bd
               INNER JOIN bookings b ON b.booking_id = bd.booking_id
               WHERE b.booking_status <> 'cancelled'
               GROUP BY bd.experience_id, bd.experience_date, bd.schedule_id
            ) bk ON bk.experience_id = ss.experience_id
                AND bk.experience_date = ss.shift_date
                AND (
                   (ss.schedule_id IS NOT NULL AND bk.schedule_id = ss.schedule_id)
                   OR (ss.schedule_id IS NULL AND bk.schedule_id IS NULL)
                )
            ORDER BY ss.shift_date ASC, ss.start_time ASC, ss.shift_id ASC`
       );
       const enriched = rows.map((r) => {
           const capacity = Number(r.max_capacity) || 0;
           const booked = Number(r.booked_guests) || 0;
           const remaining = Math.max(0, capacity - booked);
           const status = computeShiftStatus(capacity, booked, Number(r.is_closed) === 1);
           return {
               shift_id: r.shift_id,
               rule_id: r.rule_id,
               experience_id: r.experience_id,
               schedule_id: r.schedule_id,
               experience_code: r.experience_code,
               experience_name: r.experience_name,
               category_name: r.category_name,
               location: r.location,
               duration_text: r.duration_text,
               shift_date: r.shift_date,
               start_time: r.start_time,
               end_time: r.end_time,
               max_capacity: capacity,
               booked_guests: booked,
               remaining,
               status,
               note: r.note || 'Theo lịch tổ chức'
           };
       });
       // Áp dụng bộ lọc trên đầu trang
       const filtered = enriched.filter((item) => {
           if (month !== 'all' && /^\d{4}-\d{2}$/.test(month) && !item.shift_date.startsWith(month)) return false;
           if (category !== 'all' && item.category_name !== category) return false;
           if (statusFilter !== 'all' && item.status !== statusFilter) return false;
           if (search && !item.experience_name.toLowerCase().includes(search) && !item.location.toLowerCase().includes(search)) {
               return false;
           }
           return true;
       });
       // KPI tổng hợp
       const activeExpCount = new Set(filtered.filter((s) => s.status !== 'closed').map((s) => s.experience_id)).size;
       const totalBooked = filtered.reduce((sum, s) => sum + s.booked_guests, 0);
       const totalCapacity = filtered.reduce((sum, s) => sum + s.max_capacity, 0);
       const fillRate = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;
       // Đếm theo 5 tab trạng thái
       const counts = { all: filtered.length, open: 0, almost_full: 0, full: 0, closed: 0 };
       for (const s of filtered) {
           if (Object.prototype.hasOwnProperty.call(counts, s.status)) counts[s.status] += 1;
       }
       // Phân trang bảng danh sách ca theo tab đang chọn
       const tabFiltered = tab === 'all' ? filtered : filtered.filter((s) => s.status === tab);
       const total = tabFiltered.length;
       const totalPages = Math.max(1, Math.ceil(total / limit));
       const safePage = Math.min(page, totalPages);
       const offset = (safePage - 1) * limit;
       const pagedShifts = tabFiltered.slice(offset, offset + limit);
       // Gom theo trải nghiệm cho lưới "Theo dõi sức chứa theo trải nghiệm"
       const capMap = new Map();
       for (const s of filtered) {
           if (!capMap.has(s.experience_id)) {
               capMap.set(s.experience_id, {
                   experience_id: s.experience_id,
                   experience_name: s.experience_name,
                   location: s.location,
                   duration_text: s.duration_text,
                   schedule_note: s.note,
                   total_capacity: 0,
                   total_booked: 0
               });
           }
           const g = capMap.get(s.experience_id);
           g.total_capacity += s.max_capacity;
           g.total_booked += s.booked_guests;
       }
       const experienceCapacities = Array.from(capMap.values()).map((g) => {
           const remaining = Math.max(0, g.total_capacity - g.total_booked);
           const pct = g.total_capacity > 0 ? Math.round((g.total_booked / g.total_capacity) * 100) : 0;
           return {
               ...g,
               remaining,
               fill_rate: pct,
               status: pct >= 85 ? 'almost_full' : 'open'
           };
       });
       return res.status(200).json({
           success: true,
           data: {
               kpis: {
                   active_experiences: activeExpCount,
                   total_booked: totalBooked,
                   total_capacity: totalCapacity,
                   fill_rate: fillRate
               },
               counts,
               calendar_shifts: filtered,
               shifts: pagedShifts,
               pagination: {
                   page: safePage,
                   limit,
                   total,
                   total_pages: totalPages
               },
               experience_capacities: experienceCapacities
           }
       });
   } catch (error) {
       console.error('ADMIN_GET_SCHEDULES_ERROR:', error.message);
       return res.status(500).json({
           success: false,
           message: 'Không thể tải danh sách lịch và sức chứa.'
       });
   }
};
// 2. POST /api/admin/schedules — Lưu form "Thêm lịch mới" và tự động sinh ca theo ngày
exports.createScheduleRule = async (req, res) => {
   const {
       schedule_name,
       experience_id,
       description = null,
       start_date,
       end_date,
       weekdays,
       excluded_dates = '',
       min_guests = 2,
       max_capacity = 15,
       break_minutes = 30,
       status = 'active',
       slots
   } = req.body || {};
   const expId = parsePositiveInt(experience_id);
   const maxCap = parsePositiveInt(max_capacity);
   const minGuests = parsePositiveInt(min_guests) || 1;
   const breakMins = Math.max(0, Number(break_minutes) || 0);
   if (!schedule_name || !expId || !start_date || !end_date || !maxCap) {
       return res.status(400).json({
           success: false,
           message: 'Vui lòng nhập đầy đủ tên lịch, trải nghiệm, ngày bắt đầu, ngày kết thúc và sức chứa.'
       });
   }
   if (!/^\d{4}-\d{2}-\d{2}$/.test(start_date) || !/^\d{4}-\d{2}-\d{2}$/.test(end_date) || end_date < start_date) {
       return res.status(400).json({
           success: false,
           message: 'Khoảng thời gian áp dụng không hợp lệ (dùng YYYY-MM-DD).'
       });
   }
   if (!['active', 'draft'].includes(status)) {
       return res.status(400).json({ success: false, message: 'Trạng thái lịch phải là active hoặc draft.' });
   }
   const weekdayList = Array.isArray(weekdays)
       ? weekdays.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
       : String(weekdays || '').split(',').map((s) => Number(s.trim())).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
   if (weekdayList.length === 0) {
       return res.status(400).json({ success: false, message: 'Vui lòng chọn ít nhất 1 ngày hoạt động trong tuần.' });
   }
   if (!Array.isArray(slots) || slots.length === 0) {
       return res.status(400).json({ success: false, message: 'Vui lòng thêm ít nhất 1 khung giờ hoạt động.' });
   }
   for (const sl of slots) {
       if (!sl?.start_time || !sl?.end_time || sl.end_time <= sl.start_time) {
           return res.status(400).json({ success: false, message: 'Khung giờ bắt đầu phải nhỏ hơn giờ kết thúc.' });
       }
   }
   const excludedSet = normalizeExcludedDates(excluded_dates);
   const weekdaySet = new Set(weekdayList);
   const weekdayLabel = formatWeekdaysLabel(weekdayList);
   const connection = await pool.getConnection();
   try {
       await connection.beginTransaction();
       const [expRows] = await connection.query(
           `SELECT experience_id FROM experiences WHERE experience_id = ? LIMIT 1`,
           [expId]
       );
       if (expRows.length === 0) {
           await connection.rollback();
           return res.status(404).json({ success: false, message: 'Không tìm thấy trải nghiệm áp dụng.' });
       }
       // A. Lưu quy tắc lịch mới
       const [ruleRes] = await connection.query(
           `INSERT INTO schedule_rules
            (experience_id, schedule_name, description, start_date, end_date, weekdays, excluded_dates, min_guests, max_capacity, break_minutes, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
           [
               expId,
               String(schedule_name).trim(),
               description ? String(description).trim() : null,
               start_date,
               end_date,
               weekdayList.join(','),
               Array.from(excludedSet).join(',') || null,
               minGuests,
               maxCap,
               breakMins,
               status
           ]
       );
       const ruleId = ruleRes.insertId;
       // B. Lưu từng khung giờ vào experience_schedules để đồng bộ với trang đặt vé của khách
       const scheduleIds = [];
       for (const sl of slots) {
           const [schedRes] = await connection.query(
               `INSERT INTO experience_schedules (experience_id, operating_days, start_time, end_time, schedule_note)
                VALUES (?, ?, ?, ?, ?)`,
               [expId, weekdayLabel, sl.start_time, sl.end_time, String(schedule_name).trim()]
           );
           scheduleIds.push({ schedule_id: schedRes.insertId, start_time: sl.start_time, end_time: sl.end_time });
       }
       // C. Tự động sinh danh sách ca cụ thể theo từng ngày phù hợp (giới hạn an toàn tối đa 365 ngày)
       const shiftValues = [];
       const startObj = new Date(`${start_date}T00:00:00`);
       const endObj = new Date(`${end_date}T00:00:00`);
       const isClosed = status === 'draft' ? 1 : 0;
       let guardDays = 0;
       for (let d = new Date(startObj); d <= endObj && guardDays < 365; d.setDate(d.getDate() + 1), guardDays += 1) {
           if (!weekdaySet.has(d.getDay())) continue;
           const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
           if (excludedSet.has(iso)) continue;
           for (const sl of scheduleIds) {
               shiftValues.push([
                   ruleId,
                   expId,
                   sl.schedule_id,
                   iso,
                   sl.start_time,
                   sl.end_time,
                   maxCap,
                   isClosed,
                   String(schedule_name).trim()
               ]);
           }
       }
       if (shiftValues.length > 0) {
           await connection.query(
               `INSERT INTO schedule_shifts
                (rule_id, experience_id, schedule_id, shift_date, start_time, end_time, max_capacity, is_closed, note)
                VALUES ?`,
               [shiftValues]
           );
       }
       await connection.commit();
       return res.status(201).json({
           success: true,
           message: `Tạo lịch mới thành công và đã sinh ${shiftValues.length} ca trải nghiệm.`,
           data: {
               rule_id: ruleId,
               created_shifts: shiftValues.length
           }
       });
   } catch (error) {
       await connection.rollback();
       console.error('ADMIN_CREATE_SCHEDULE_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể lưu lịch mới.' });
   } finally {
       connection.release();
   }
};
// 3. PUT /api/admin/schedules/shifts/:shiftId — Chỉnh sửa 1 ca (ngày, giờ, sức chứa, đóng/mở)
exports.updateScheduleShift = async (req, res) => {
   const shiftId = parsePositiveInt(req.params.shiftId);
   if (!shiftId) {
       return res.status(400).json({ success: false, message: 'Mã ca không hợp lệ.' });
   }
   const { shift_date, start_time, end_time, max_capacity, status, note } = req.body || {};
   const maxCap = Number(max_capacity);
   if (!shift_date || !start_time || !end_time || !Number.isFinite(maxCap) ||
       (maxCap > 0 && !Number.isSafeInteger(maxCap)) || end_time <= start_time) {
       return res.status(400).json({
           success: false,
           message: 'Thông tin ngày, khung giờ hoặc sức chứa của ca không hợp lệ.'
       });
   }
   if (!['open', 'closed'].includes(status)) {
       return res.status(400).json({ success: false, message: 'Trạng thái ca phải là open hoặc closed.' });
   }
   const connection = await pool.getConnection();
   try {
       await connection.beginTransaction();
       const [existing] = await connection.query(
           `SELECT shift_id, experience_id, schedule_id, shift_date, start_time, end_time
            FROM schedule_shifts WHERE shift_id = ? LIMIT 1 FOR UPDATE`,
           [shiftId]
       );
       if (existing.length === 0) {
           await connection.rollback();
           return res.status(404).json({ success: false, message: 'Không tìm thấy ca trải nghiệm.' });
       }
       const shift = existing[0];
       const [bookedRows] = await connection.query(
           `SELECT COALESCE(SUM(bd.quantity), 0) AS booked_guests
            FROM booking_details bd
            INNER JOIN bookings b ON b.booking_id = bd.booking_id
            WHERE bd.experience_id = ? AND bd.schedule_id <=> ? AND bd.experience_date = ?
              AND b.booking_status <> 'cancelled'`,
           [shift.experience_id, shift.schedule_id, shift.shift_date]
       );
       const bookedGuests = Number(bookedRows[0]?.booked_guests) || 0;
       if (maxCap <= 0 || maxCap < bookedGuests) {
           await connection.rollback();
           return res.status(409).json({
               success: false,
               code: 'CAPACITY_BELOW_BOOKED',
               message: `Sức chứa không được nhỏ hơn số khách đã đặt (${bookedGuests}).`
           });
       }
       const dateOrTimeChanged = String(shift.shift_date).slice(0, 10) !== shift_date ||
           String(shift.start_time).slice(0, 5) !== start_time ||
           String(shift.end_time).slice(0, 5) !== end_time;
       if (bookedGuests > 0 && dateOrTimeChanged) {
           await connection.rollback();
           return res.status(409).json({
               success: false,
               code: 'SHIFT_HAS_BOOKINGS',
               message: 'Không thể đổi ngày hoặc giờ vì ca đã có booking.'
           });
       }
       const isClosed = status === 'closed' ? 1 : 0;
       await connection.query(
           `UPDATE schedule_shifts
            SET shift_date = ?, start_time = ?, end_time = ?, max_capacity = ?, is_closed = ?, note = COALESCE(?, note)
            WHERE shift_id = ?`,
           [shift_date, start_time, end_time, maxCap, isClosed, note || null, shiftId]
       );
       await connection.commit();
       return res.status(200).json({
           success: true,
           message: 'Cập nhật ca trải nghiệm thành công.',
           data: { shift_id: shiftId, shift_date, start_time, end_time, max_capacity: maxCap, is_closed: isClosed }
       });
   } catch (error) {
       await connection.rollback();
       console.error('ADMIN_UPDATE_SHIFT_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể cập nhật ca trải nghiệm.' });
   } finally {
       connection.release();
   }
};
