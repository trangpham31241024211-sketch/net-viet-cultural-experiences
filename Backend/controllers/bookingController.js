const DATABASE_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'PROTOCOL_CONNECTION_LOST',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR'
]);

const WEEKDAY_TOKENS = [
  { regex: /(?:chủ\s*nhật|(?:^|[\s,;])cn(?=$|[\s,;]))/i, day: 0 },
  { regex: /thứ\s*(?:hai|2)(?=$|[\s,;–-])/i, day: 1 },
  { regex: /thứ\s*(?:ba|3)(?=$|[\s,;–-])/i, day: 2 },
  { regex: /thứ\s*(?:tư|4)(?=$|[\s,;–-])/i, day: 3 },
  { regex: /thứ\s*(?:năm|5)(?=$|[\s,;–-])/i, day: 4 },
  { regex: /thứ\s*(?:sáu|6)(?=$|[\s,;–-])/i, day: 5 },
  { regex: /thứ\s*(?:bảy|7)(?=$|[\s,;–-])/i, day: 6 }
];

function getDatabase(pool) {
  return pool || require('../config/database');
}

function parsePositiveInt(val) {
  if (typeof val === 'number') {
    return Number.isSafeInteger(val) && val > 0 ? val : null;
  }
  if (typeof val === 'string' && /^[1-9]\d*$/.test(val.trim())) {
    const n = Number(val.trim());
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  return null;
}

function emptyToNull(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed === '' ? null : trimmed;
}

function formatBookingCode(id) {
  return `NV${String(id).padStart(5, '0')}`;
}

function isValidDateString(val) {
  if (typeof val !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const d = new Date(`${val}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === val;
}

function getTodayVN() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

/**
 * Kiểm tra ngày đặt có phù hợp quy tắc operating_days khi chuỗi có cấu trúc thứ rõ ràng.
 */
function isDateAllowedByOperatingDays(operatingDays, dateStr) {
  if (typeof operatingDays !== 'string' || !operatingDays.trim()) return true;

  const text = operatingDays.trim();
  const dayOfWeek = new Date(`${dateStr}T00:00:00.000Z`).getUTCDay();

  if (/^hằng\s*ngày\s+trừ\s+/i.test(text)) {
    const excludedText = text.replace(/^hằng\s*ngày\s+trừ\s+/i, '');
    const excludedDays = new Set();
    for (const token of WEEKDAY_TOKENS) {
      if (token.regex.test(excludedText)) excludedDays.add(token.day);
    }
    if (excludedDays.size > 0) {
      return !excludedDays.has(dayOfWeek);
    }
    return true;
  }

  if (/hằng\s*ngày/i.test(text) || /thứ\s*hai\s*[–-]\s*chủ\s*nhật/i.test(text)) {
    return true;
  }

  const parts = text.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length > 0) {
    const matchedDays = [];
    let allPartsAreWeekdays = true;

    for (const part of parts) {
      const matched = WEEKDAY_TOKENS.find((token) => token.regex.test(part));
      if (!matched) {
        allPartsAreWeekdays = false;
        break;
      }
      matchedDays.push(matched.day);
    }

    if (allPartsAreWeekdays && matchedDays.length > 0) {
      return matchedDays.includes(dayOfWeek);
    }
  }

  return true;
}

function handleError(res, error, op) {
  console.error(op, error.code || error.message);

  if (DATABASE_UNAVAILABLE_CODES.has(error.code)) {
    return res.status(503).json({
      success: false,
      code: 'DATABASE_UNAVAILABLE',
      message: 'Dịch vụ dữ liệu hiện chưa khả dụng.'
    });
  }

  return res.status(500).json({
    success: false,
    code: 'BOOKING_FAILED',
    message: 'Không thể xử lý yêu cầu đặt trải nghiệm.'
  });
}

function validateBookingRequest(body, todayVN) {
  const rawItems = body && body.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: 'Danh sách trải nghiệm đặt không được để trống.' };
  }

  const normalizedItems = [];

  for (const item of rawItems) {
    const experienceId = parsePositiveInt(item && item.experience_id);
    const scheduleId = parsePositiveInt(item && item.schedule_id);
    const experienceDate =
      typeof item?.experience_date === 'string' ? item.experience_date.trim() : '';
    const participants = item && item.participants;

    if (!experienceId || !scheduleId || !isValidDateString(experienceDate)) {
      return {
        error:
          'Mỗi mục đặt chỗ cần experience_id, schedule_id hợp lệ và experience_date dạng YYYY-MM-DD.'
      };
    }

    if (experienceDate < todayVN) {
      return { error: 'Ngày trải nghiệm không được nằm trong quá khứ.' };
    }

    if (!Array.isArray(participants) || participants.length === 0) {
      return { error: 'Vui lòng chọn ít nhất một nhóm giá và số lượng khách.' };
    }

    const parsedParticipants = [];
    for (const p of participants) {
      const priceId = parsePositiveInt(p && p.price_id);
      const quantity = parsePositiveInt(p && p.quantity);
      if (!priceId || !quantity) {
        return { error: 'price_id và quantity phải là số nguyên dương.' };
      }
      parsedParticipants.push({ price_id: priceId, quantity });
    }

    normalizedItems.push({
      experience_id: experienceId,
      schedule_id: scheduleId,
      experience_date: experienceDate,
      participants: parsedParticipants
    });
  }

  return { normalizedItems };
}

/**
 * Resolve effective slot capacity from schedule_shifts (date-specific) first,
 * falling back to experience_schedules.max_capacity if configured.
 */
async function resolveSlotCapacity(connection, schedule, experienceDate) {
  const [shiftRows] = await connection.query(
    `SELECT shift_id, max_capacity, is_closed
     FROM schedule_shifts
     WHERE experience_id = ?
       AND shift_date = ?
       AND (schedule_id = ? OR schedule_id IS NULL)
     ORDER BY schedule_id DESC, shift_id ASC
     LIMIT 1
     FOR UPDATE`,
    [schedule.experience_id, experienceDate, schedule.schedule_id]
  );

  if (shiftRows.length > 0) {
    const shift = shiftRows[0];
    if (Number(shift.is_closed) === 1) {
      return {
        status: 409,
        message: `Khung giờ #${schedule.schedule_id} ngày ${experienceDate} hiện đã đóng nhận khách.`
      };
    }
    const shiftCap = Number(shift.max_capacity);
    if (!Number.isFinite(shiftCap) || shiftCap <= 0) {
      return {
        status: 409,
        message: `Khung giờ #${schedule.schedule_id} ngày ${experienceDate} chưa cấu hình sức chứa nhận khách.`
      };
    }
    return { maxCapacity: shiftCap };
  }

  if (schedule.max_capacity !== undefined && schedule.max_capacity !== null) {
    const schedCap = Number(schedule.max_capacity);
    if (Number.isFinite(schedCap) && schedCap > 0) {
      return { maxCapacity: schedCap };
    }
  }

  return {
    status: 409,
    message: `Khung giờ #${schedule.schedule_id} chưa cấu hình sức chứa nhận khách.`
  };
}

function createBookingController(dependencies = {}) {
  const pool = dependencies.pool;
  const getNowDate = dependencies.getTodayVN || getTodayVN;

  /**
   * POST /api/bookings — Tạo booking trải nghiệm mới (trạng thái pending/unpaid)
   */
  async function createBooking(req, res) {
    const userId = parsePositiveInt(req.user && req.user.user_id);
    if (!userId) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        message: 'Chưa xác thực người dùng.'
      });
    }

    const body = req.body || {};
    const customerNote = emptyToNull(body.customer_note);
    const { error: validationError, normalizedItems } = validateBookingRequest(
      body,
      getNowDate()
    );

    if (validationError) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_BOOKING_INPUT',
        message: validationError
      });
    }

    const db = getDatabase(pool);
    let connection;

    try {
      connection = await db.getConnection();
      await connection.beginTransaction();

      // Kiểm tra thông tin người đặt từ DB (không tin dữ liệu giả mạo từ client)
      const [userRows] = await connection.query(
        `SELECT user_id, full_name, email, phone, account_status
         FROM users
         WHERE user_id = ?
         LIMIT 1`,
        [userId]
      );

      if (!userRows.length || userRows[0].account_status !== 'active') {
        await connection.rollback();
        return res.status(401).json({
          success: false,
          code: 'ACCOUNT_INACTIVE',
          message: 'Tài khoản người đặt không tồn tại hoặc không còn hoạt động.'
        });
      }

      const customer = userRows[0];
      if (!emptyToNull(customer.full_name) || !emptyToNull(customer.email)) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          code: 'INCOMPLETE_USER_PROFILE',
          message: 'Vui lòng cập nhật đầy đủ họ tên và email trước khi đặt trải nghiệm.'
        });
      }

      // Khóa dòng schedule theo thứ tự tăng dần để chống overbooking và tránh deadlock
      const uniqueScheduleIds = [
        ...new Set(normalizedItems.map((i) => i.schedule_id))
      ].sort((a, b) => a - b);
      const placeholders = uniqueScheduleIds.map(() => '?').join(', ');

      const [scheduleRows] = await connection.query(
        `SELECT s.*, e.status AS experience_status
         FROM experience_schedules s
         INNER JOIN experiences e ON e.experience_id = s.experience_id
         WHERE s.schedule_id IN (${placeholders})
         ORDER BY s.schedule_id ASC
         FOR UPDATE`,
        uniqueScheduleIds
      );

      const scheduleMap = new Map(
        scheduleRows.map((row) => [Number(row.schedule_id), row])
      );

      const slotDemandMap = new Map();
      const detailLines = [];
      let totalAmountCents = 0;

      for (const item of normalizedItems) {
        const schedule = scheduleMap.get(item.schedule_id);
        if (!schedule) {
          await connection.rollback();
          return res.status(404).json({
            success: false,
            message: `Không tìm thấy khung giờ #${item.schedule_id}.`
          });
        }

        if (Number(schedule.experience_id) !== item.experience_id) {
          await connection.rollback();
          return res.status(404).json({
            success: false,
            message: `Khung giờ #${item.schedule_id} không thuộc trải nghiệm #${item.experience_id}.`
          });
        }

        if (schedule.experience_status && schedule.experience_status !== 'active') {
          await connection.rollback();
          return res.status(409).json({
            success: false,
            message: `Trải nghiệm #${item.experience_id} hiện chưa mở đặt.`
          });
        }

        if (!isDateAllowedByOperatingDays(schedule.operating_days, item.experience_date)) {
          await connection.rollback();
          return res.status(409).json({
            success: false,
            code: 'SCHEDULE_NOT_OPERATING_ON_DATE',
            message: `Khung giờ #${item.schedule_id} không hoạt động vào ngày ${item.experience_date} (${schedule.operating_days}).`
          });
        }

        const slotKey = `${item.experience_id}:${item.schedule_id}:${item.experience_date}`;
        let slotEntry = slotDemandMap.get(slotKey);

        if (!slotEntry) {
          const capResult = await resolveSlotCapacity(
            connection,
            schedule,
            item.experience_date
          );
          if (capResult.status) {
            await connection.rollback();
            return res.status(capResult.status).json({
              success: false,
              message: capResult.message
            });
          }

          slotEntry = {
            experience_id: item.experience_id,
            schedule_id: item.schedule_id,
            experience_date: item.experience_date,
            max_capacity: capResult.maxCapacity,
            requested: 0
          };
          slotDemandMap.set(slotKey, slotEntry);
        }

        for (const p of item.participants) {
          const [priceRows] = await connection.query(
            `SELECT price_id, experience_id, price_from, price_to,
                    DATE_FORMAT(effective_from, '%Y-%m-%d') AS effective_from,
                    DATE_FORMAT(effective_to, '%Y-%m-%d') AS effective_to
             FROM experience_pricing
             WHERE price_id = ?
             LIMIT 1`,
            [p.price_id]
          );

          if (
            !priceRows.length ||
            Number(priceRows[0].experience_id) !== item.experience_id
          ) {
            await connection.rollback();
            return res.status(404).json({
              success: false,
              message: `Không tìm thấy mức giá #${p.price_id} cho trải nghiệm #${item.experience_id}.`
            });
          }

          const priceRow = priceRows[0];
          if (
            (priceRow.effective_from &&
              item.experience_date < priceRow.effective_from) ||
            (priceRow.effective_to &&
              item.experience_date > priceRow.effective_to)
          ) {
            await connection.rollback();
            return res.status(409).json({
              success: false,
              message: `Mức giá #${p.price_id} không có hiệu lực vào ngày ${item.experience_date}.`
            });
          }

          const priceFrom = Number(priceRow.price_from);
          const priceTo =
            priceRow.price_to === null || priceRow.price_to === undefined
              ? priceFrom
              : Number(priceRow.price_to);

          if (!Number.isFinite(priceFrom) || priceFrom < 0 || priceFrom !== priceTo) {
            await connection.rollback();
            return res.status(409).json({
              success: false,
              message: `Mức giá #${p.price_id} chưa được chốt đơn giá cố định.`
            });
          }

          const unitPriceCents = Math.round(priceFrom * 100);
          const subtotalCents = unitPriceCents * p.quantity;
          totalAmountCents += subtotalCents;
          slotEntry.requested += p.quantity;

          detailLines.push({
            experience_id: item.experience_id,
            schedule_id: item.schedule_id,
            price_id: p.price_id,
            experience_date: item.experience_date,
            quantity: p.quantity,
            unit_price: (unitPriceCents / 100).toFixed(2),
            subtotal: (subtotalCents / 100).toFixed(2)
          });
        }
      }

      // Kiểm tra sức chứa cho từng (experience_id, schedule_id, experience_date)
      for (const slot of slotDemandMap.values()) {
        const [countRows] = await connection.query(
          `SELECT COALESCE(SUM(bd.quantity), 0) AS booked_count
           FROM booking_details bd
           INNER JOIN bookings b ON b.booking_id = bd.booking_id
           WHERE bd.experience_id = ?
             AND bd.schedule_id = ?
             AND bd.experience_date = ?
             AND b.booking_status IN ('confirmed', 'completed')
             AND b.payment_status = 'paid'`,
          [slot.experience_id, slot.schedule_id, slot.experience_date]
        );

        const bookedCount = Number(countRows[0]?.booked_count || 0);
        if (bookedCount + slot.requested > slot.max_capacity) {
          await connection.rollback();
          return res.status(409).json({
            success: false,
            message: `Khung giờ #${slot.schedule_id} ngày ${slot.experience_date} không đủ chỗ trống (còn ${Math.max(0, slot.max_capacity - bookedCount)} chỗ).`
          });
        }
      }

      const totalAmount = (totalAmountCents / 100).toFixed(2);

      const [bookingResult] = await connection.query(
        `INSERT INTO bookings (user_id, booking_status, payment_status, total_amount, customer_note)
         VALUES (?, 'pending', 'unpaid', ?, ?)`,
        [userId, totalAmount, customerNote]
      );
      const bookingId = bookingResult.insertId;

      for (const line of detailLines) {
        await connection.query(
          `INSERT INTO booking_details
           (booking_id, experience_id, schedule_id, price_id, experience_date, quantity, unit_price, subtotal)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            bookingId,
            line.experience_id,
            line.schedule_id,
            line.price_id,
            line.experience_date,
            line.quantity,
            line.unit_price,
            line.subtotal
          ]
        );
      }

      await connection.commit();

      return res.status(201).json({
        success: true,
        message: 'Đã tiếp nhận booking; đơn đang chờ thanh toán.',
        data: {
          booking_id: bookingId,
          booking_code: formatBookingCode(bookingId),
          booking_status: 'pending',
          payment_status: 'unpaid',
          total_amount: totalAmount,
          customer: {
            user_id: customer.user_id,
            full_name: customer.full_name,
            email: customer.email,
            phone: customer.phone || ''
          },
          items: detailLines
        }
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (_) {
          // Giữ lỗi gốc để trả phản hồi phù hợp
        }
      }
      return handleError(res, error, 'CREATE_BOOKING_ERROR');
    } finally {
      if (connection) connection.release();
    }
  }

  return { createBooking };
}

const defaultController = createBookingController();

module.exports = {
  ...defaultController,
  createBookingController,
  isDateAllowedByOperatingDays
};
