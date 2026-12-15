const crypto = require("crypto");
function getDatabase(pool) {
 return pool || require("../config/database");
}
function sortAndEncodeParams(obj) {
 const sorted = {};
 const keys = Object.keys(obj).sort();
 for (const key of keys) {
   if (obj[key] === undefined || obj[key] === null || obj[key] === "") continue;
   const encodedKey = encodeURIComponent(key);
   const encodedVal = encodeURIComponent(String(obj[key])).replace(/%20/g, "+");
   sorted[encodedKey] = encodedVal;
 }
 return sorted;
}
function buildSignData(sortedEncodedObj) {
 return Object.keys(sortedEncodedObj)
   .map((k) => `${k}=${sortedEncodedObj[k]}`)
   .join("&");
}
function signVnpayParams(params, secret) {
 const sortedEncoded = sortAndEncodeParams(params);
 const signData = buildSignData(sortedEncoded);
 const secureHash = crypto
   .createHmac("sha512", secret)
   .update(Buffer.from(signData, "utf-8"))
   .digest("hex");
 return { signData, secureHash };
}
function formatVnDate(date = new Date()) {
 // VNPay bắt buộc thời gian theo múi giờ Việt Nam (UTC+7)
 const vnTime = new Date(date.getTime() + 7 * 60 * 60 * 1000);
 const yyyy = vnTime.getUTCFullYear();
 const mm = String(vnTime.getUTCMonth() + 1).padStart(2, "0");
 const dd = String(vnTime.getUTCDate()).padStart(2, "0");
 const hh = String(vnTime.getUTCHours()).padStart(2, "0");
 const mi = String(vnTime.getUTCMinutes()).padStart(2, "0");
 const ss = String(vnTime.getUTCSeconds()).padStart(2, "0");
 return `${yyyy}${mm}${dd}${hh}${mi}${ss}`;
}
function getClientIp(req) {
 const forwarded = req.headers && req.headers["x-forwarded-for"];
 const raw = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "") || req.socket?.remoteAddress || "127.0.0.1";
 if (raw === "::1" || raw.startsWith("::ffff:")) return "127.0.0.1";
 return raw;
}
function safeEqualHex(a, b) {
 if (typeof a !== "string" || typeof b !== "string") return false;
 const bufA = Buffer.from(a.toLowerCase(), "utf8");
 const bufB = Buffer.from(b.toLowerCase(), "utf8");
 if (bufA.length !== bufB.length) return false;
 return crypto.timingSafeEqual(bufA, bufB);
}
const PAYMENT_HISTORY_STATUSES = new Set([
 "all", "unpaid", "pending", "paid", "failed", "cancelled", "refunded"
]);
function parsePositiveInteger(value) {
 const parsed = Number(value);
 return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}
function createPaymentController(dependencies = {}) {
 const pool = dependencies.pool;
 const env = dependencies.env || process.env;

async function createBookingInDb(connection, userId, items, couponCode, customerNote) {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error("Danh sách trải nghiệm thanh toán không được trống.");
    err.status = 400;
    throw err;
  }

  const normalizedItems = [];
  let subtotalAll = 0;

  for (const item of items) {
    const expId = Number(item?.experience_id);
    const qty = Number(item?.quantity);
    const expDate = String(item?.experience_date || "").trim();
    const scheduleId = item?.schedule_id ? Number(item.schedule_id) : null;

    if (
      !Number.isSafeInteger(expId) || expId <= 0 ||
      !Number.isSafeInteger(qty) || qty <= 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(expDate)
    ) {
      const err = new Error("Thông tin trải nghiệm, số lượng hoặc ngày tham gia không hợp lệ.");
      err.status = 400;
      throw err;
    }

    if (scheduleId !== null) {
  if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) {
    const err = new Error("Mã khung giờ không hợp lệ.");
    err.status = 400;
    throw err;
  }

  const [schedRows] = await connection.query(
    "SELECT schedule_id FROM experience_schedules WHERE schedule_id = ? AND experience_id = ? LIMIT 1",
    [scheduleId, expId]
  );

  if (!schedRows.length) {
    const err = new Error("Khung giờ không thuộc trải nghiệm đã chọn.");
    err.status = 400;
    throw err;
  }
}

    const [priceRows] = await connection.query(
      `SELECT price_id, price_from
       FROM experience_pricing
       WHERE experience_id = ?
       ORDER BY is_default DESC, price_id ASC
       LIMIT 1`,
      [expId]
    );

    if (!priceRows.length) {
      const err = new Error(`Không tìm thấy bảng giá cho trải nghiệm #${expId}.`);
      err.status = 404;
      throw err;
    }

    const unitPrice = Number(priceRows[0].price_from || 0);
    const subtotal = unitPrice * qty;

    subtotalAll += subtotal;

    normalizedItems.push({
      experience_id: expId,
      price_id: priceRows[0].price_id,
      schedule_id: scheduleId,
      experience_date: expDate,
      quantity: qty,
      unit_price: unitPrice,
      subtotal
    });
  }

  let discountAmount = 0;
  let voucher = null;
  const normalizedCode = String(couponCode || "").trim().toUpperCase();

  // Kiểm tra và khóa voucher trong transaction.
  if (normalizedCode) {
    const [voucherRows] = await connection.query(
      `SELECT
          uv.user_voucher_id,
          uv.status AS user_voucher_status,
          v.*
       FROM user_vouchers uv
       JOIN vouchers v ON v.voucher_id = uv.voucher_id
       WHERE uv.user_id = ?
         AND UPPER(v.code) = ?
       LIMIT 1
       FOR UPDATE`,
      [userId, normalizedCode]
    );

    if (!voucherRows.length) {
      const err = new Error("Bạn không sở hữu voucher này.");
      err.status = 400;
      throw err;
    }

    voucher = voucherRows[0];

    if (voucher.user_voucher_status !== "available") {
      const err = new Error(
        voucher.user_voucher_status === "used"
          ? "Voucher này đã được sử dụng."
          : voucher.user_voucher_status === "reserved"
            ? "Voucher đang được giữ cho một đơn hàng khác."
            : "Voucher không còn khả dụng."
      );
      err.status = 400;
      throw err;
    }

    const now = new Date();
    const startAt = voucher.start_at ? new Date(voucher.start_at) : null;
    const expiresAt = new Date(voucher.expires_at);

    if (
      !voucher.is_active ||
      (startAt && now < startAt) ||
      now > expiresAt
    ) {
      const err = new Error("Voucher đã hết hạn hoặc chưa đến thời gian sử dụng.");
      err.status = 400;
      throw err;
    }

    if (subtotalAll < Number(voucher.min_order_amount || 0)) {
      const err = new Error("Đơn hàng chưa đạt giá trị tối thiểu để sử dụng voucher.");
      err.status = 400;
      throw err;
    }

    if (voucher.discount_type === "percent") {
      discountAmount = subtotalAll * Number(voucher.discount_value) / 100;

      if (voucher.max_discount_amount !== null) {
        discountAmount = Math.min(
          discountAmount,
          Number(voucher.max_discount_amount)
        );
      }
    } else if (voucher.discount_type === "fixed") {
      discountAmount = Number(voucher.discount_value);
    }

    discountAmount = Math.max(
      0,
      Math.min(subtotalAll, Math.round(discountAmount))
    );
  }

  const totalAmount = Math.max(0, subtotalAll - discountAmount);

  const [bookingRes] = await connection.query(
    `INSERT INTO bookings
      (user_id, total_amount, booking_status, payment_status, customer_note)
     VALUES (?, ?, 'pending', 'unpaid', ?)`,
    [userId, totalAmount, customerNote ? String(customerNote).trim() : null]
  );

  const bookingId = bookingRes.insertId;

  for (const it of normalizedItems) {
    await connection.query(
      `INSERT INTO booking_details
        (booking_id, experience_id, price_id, schedule_id,
         experience_date, quantity, unit_price, subtotal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        bookingId,
        it.experience_id,
        it.price_id,
        it.schedule_id,
        it.experience_date,
        it.quantity,
        it.unit_price,
        it.subtotal
      ]
    );
  }

  if (voucher) {
    const [reserveResult] = await connection.query(
      `UPDATE user_vouchers
       SET status = 'reserved', booking_id = ?
       WHERE user_voucher_id = ? AND status = 'available'`,
      [bookingId, voucher.user_voucher_id]
    );

    if (reserveResult.affectedRows !== 1) {
      const err = new Error("Không thể giữ voucher. Vui lòng thử lại.");
      err.status = 409;
      throw err;
    }

    await connection.query(
      `INSERT INTO booking_admin_meta
        (booking_id, discount_code, discount_amount)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         discount_code = VALUES(discount_code),
         discount_amount = VALUES(discount_amount)`,
      [bookingId, voucher.code, discountAmount]
    );
  }

  return { bookingId, subtotalAll, discountAmount, totalAmount };
}

  
 async function createBookingInDb(connection, userId, items, couponCode, customerNote, journeyIdRaw = null) {
   if (!Array.isArray(items) || items.length === 0) {
     const err = new Error("Danh sách trải nghiệm thanh toán không được trống.");
     err.status = 400;
     throw err;
   }
   const journeyId = journeyIdRaw === undefined || journeyIdRaw === null || journeyIdRaw === ""
     ? null
     : Number(journeyIdRaw);
   if (journeyId !== null && (!Number.isSafeInteger(journeyId) || journeyId <= 0)) {
     const err = new Error("Mã hành trình không hợp lệ.");
     err.status = 400;
     err.code = "INVALID_JOURNEY_ID";
     throw err;
   }
   const normalizedItems = [];
   const requestedSlots = new Map();
   let subtotalAll = 0;
   for (const item of items) {
     const expId = Number(item?.experience_id);
     const requestedPriceId = item?.price_id === undefined || item?.price_id === null || item?.price_id === ""
       ? null
       : Number(item.price_id);
     const qty = Number(item?.quantity);
     const expDate = String(item?.experience_date || "").trim();
     const scheduleId = item?.schedule_id ? Number(item.schedule_id) : null;
     const journeyStopId = item?.journey_stop_id ? Number(item.journey_stop_id) : null;
     if (
       !Number.isSafeInteger(expId) ||
       expId <= 0 ||
       (requestedPriceId !== null && (!Number.isSafeInteger(requestedPriceId) || requestedPriceId <= 0)) ||
       !Number.isSafeInteger(qty) ||
       qty <= 0 ||
       !/^\d{4}-\d{2}-\d{2}$/.test(expDate) ||
       (journeyId !== null &&
         (!Number.isSafeInteger(journeyStopId) || journeyStopId <= 0 || scheduleId === null))
     ) {
       const err = new Error("Thông tin trải nghiệm, số lượng hoặc ngày tham gia không hợp lệ.");
       err.status = 400;
       throw err;
     }
     if (scheduleId !== null && (!Number.isSafeInteger(scheduleId) || scheduleId <= 0)) {
       const err = new Error("Mã khung giờ không hợp lệ.");
       err.status = 400;
       throw err;
     }
     const slotKey = `${expId}:${expDate}:${scheduleId}`;
     let slot = requestedSlots.get(slotKey);
     if (!slot) {
       const [shiftRows] = await connection.query(
         `SELECT shift_id, max_capacity, is_closed
          FROM schedule_shifts
          WHERE experience_id = ? AND schedule_id = ? AND shift_date = ?
          FOR UPDATE`,
         [expId, scheduleId, expDate]
       );
       if (!shiftRows.length) {
         const err = new Error("Khung giờ này không được mở vào ngày đã chọn.");
         err.status = 409;
         err.code = "SLOT_NOT_AVAILABLE";
         throw err;
       }
       if (Number(shiftRows[0].is_closed) === 1) {
         const err = new Error("Khung giờ này đã đóng và không nhận đặt chỗ.");
         err.status = 409;
         err.code = "SLOT_CLOSED";
         throw err;
       }
       slot = {
         experience_id: expId,
         experience_date: expDate,
         schedule_id: scheduleId,
         shift_id: shiftRows[0].shift_id,
         max_capacity: Number(shiftRows[0].max_capacity),
         requested_quantity: 0
       };
       requestedSlots.set(slotKey, slot);
     }
     slot.requested_quantity += qty;
     const priceQuery = requestedPriceId === null
       ? `SELECT price_id, price_from, price_to
          FROM experience_pricing
          WHERE experience_id = ?
            AND is_default = 1
            AND (effective_from IS NULL OR effective_from <= ?)
            AND (effective_to IS NULL OR effective_to >= ?)
          ORDER BY effective_from DESC, price_id DESC
          LIMIT 2`
       : `SELECT price_id, price_from, price_to
          FROM experience_pricing
          WHERE price_id = ?
            AND experience_id = ?
            AND (effective_from IS NULL OR effective_from <= ?)
            AND (effective_to IS NULL OR effective_to >= ?)
          LIMIT 1`;
     const priceParams = requestedPriceId === null
       ? [expId, expDate, expDate]
       : [requestedPriceId, expId, expDate, expDate];
     const [priceRows] = await connection.query(priceQuery, priceParams);
     if (!priceRows.length) {
       const err = new Error(
         requestedPriceId === null
           ? `Không tìm thấy bảng giá cho trải nghiệm #${expId}.`
           : `price_id không hợp lệ cho trải nghiệm #${expId}.`
       );
       err.status = requestedPriceId === null ? 404 : 400;
       if (requestedPriceId !== null) err.code = "INVALID_PRICE_SELECTION";
       throw err;
     }
     if (requestedPriceId === null && priceRows.length !== 1) {
       const err = new Error(`Trải nghiệm #${expId} có nhiều giá mặc định; vui lòng gửi price_id.`);
       err.status = 400;
       err.code = "PRICE_SELECTION_REQUIRED";
       throw err;
     }
     if (Number(priceRows[0].price_from) !== Number(priceRows[0].price_to)) {
       const err = new Error(`Vui lòng chọn mức giá cụ thể cho trải nghiệm #${expId}.`);
       err.status = 400;
       err.code = "PRICE_SELECTION_REQUIRED";
       throw err;
     }
     const unitPrice = Number(priceRows[0].price_from || 0);
     const subtotal = unitPrice * qty;
     subtotalAll += subtotal;
     normalizedItems.push({
       experience_id: expId,
       price_id: priceRows[0].price_id,
       schedule_id: scheduleId,
       journey_stop_id: journeyStopId,
       experience_date: expDate,
       quantity: qty,
       unit_price: unitPrice,
       subtotal
     });
   }

   if (journeyId !== null) {
     const [journeyRows] = await connection.query(
       `SELECT journey_id,
               DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
               DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date,
               guests
        FROM user_journeys
        WHERE journey_id = ? AND user_id = ?
        LIMIT 1
        FOR UPDATE`,
       [journeyId, userId]
     );
     if (!journeyRows.length) {
       const err = new Error("Không tìm thấy hành trình của bạn.");
       err.status = 404;
       err.code = "JOURNEY_NOT_FOUND";
       throw err;
     }

     const journeyStart = String(journeyRows[0].start_date).slice(0, 10);
     const journeyEnd = String(journeyRows[0].end_date).slice(0, 10);
     const [stops] = await connection.query(
       `SELECT stop_id, experience_id
        FROM user_journey_stops
        WHERE journey_id = ?
        FOR UPDATE`,
       [journeyId]
     );
     const stopsById = new Map(stops.map((stop) => [Number(stop.stop_id), stop]));
     const selectedStops = new Map();
     for (const item of normalizedItems) {
       const selected = selectedStops.get(item.journey_stop_id);
       if (!selected) {
         selectedStops.set(item.journey_stop_id, {
           experience_id: item.experience_id,
           experience_date: item.experience_date,
           schedule_id: item.schedule_id,
           quantity: item.quantity,
           valid: true
         });
         continue;
       }
       if (
         selected.experience_id !== item.experience_id ||
         selected.experience_date !== item.experience_date ||
         selected.schedule_id !== item.schedule_id
       ) {
         selected.valid = false;
       } else {
         selected.quantity += item.quantity;
       }
     }
     if (
       !stops.length ||
       stops.some((stop) => !Number(stop.stop_id) || !Number(stop.experience_id)) ||
       [...selectedStops].some(([stopId, selected]) => {
         const stop = stopsById.get(stopId);
         return !stop ||
           !selected.valid ||
           Number(stop.experience_id) !== selected.experience_id ||
           selected.experience_date < journeyStart ||
           selected.experience_date > journeyEnd ||
           selected.quantity !== Number(journeyRows[0].guests);
       })
     ) {
       const err = new Error("Các trải nghiệm và ngày đặt phải khớp với hành trình đã lưu.");
       err.status = 400;
       err.code = "JOURNEY_ITEMS_MISMATCH";
       throw err;
     }
     for (const [stopId, selected] of selectedStops) {
       await connection.query(
         `UPDATE user_journey_stops
          SET experience_date = ?
          WHERE stop_id = ? AND journey_id = ?`,
         [selected.experience_date, stopId, journeyId]
       );
     }
   }

   for (const slot of requestedSlots.values()) {
     const [bookedRows] = await connection.query(
       `SELECT COALESCE(SUM(bd.quantity), 0) AS booked
        FROM booking_details bd
        JOIN bookings b ON b.booking_id = bd.booking_id
        WHERE bd.experience_id = ?
          AND bd.schedule_id = ?
          AND bd.experience_date = ?
          AND b.booking_status <> 'cancelled'`,
       [
         slot.experience_id,
       slot.schedule_id,
         slot.experience_date
       ]
     );
     const booked = Number(bookedRows[0]?.booked) || 0;
    if (booked + slot.requested_quantity > slot.max_capacity) {
      const remaining = Math.max(0, slot.max_capacity - booked);
       const err = new Error(
         remaining === 0
           ? "Khung giờ và ngày đã chọn hiện đã hết chỗ."
           : `Khung giờ này chỉ còn ${remaining} chỗ trống, không đủ cho ${slot.requested_quantity} người.`
       );
       err.status = 409;
      err.code = "SLOT_CAPACITY_EXCEEDED";
       throw err;
     }
   }

   let discountAmount = 0;
   let voucher = null;
   const normalizedCode = String(couponCode || "").trim().toUpperCase();
   if (normalizedCode) {
     const [voucherRows] = await connection.query(
       `SELECT
          uv.user_voucher_id,
          uv.status AS user_voucher_status,
          v.*
        FROM user_vouchers uv
        JOIN vouchers v ON v.voucher_id = uv.voucher_id
        WHERE uv.user_id = ? AND UPPER(v.code) = ?
        LIMIT 1
        FOR UPDATE`,
       [userId, normalizedCode]
     );
     if (!voucherRows.length) {
       const err = new Error("Bạn chưa được cấp voucher này.");
       err.status = 400;
       err.code = "VOUCHER_NOT_FOUND";
       throw err;
     }
     voucher = voucherRows[0];
     if (voucher.user_voucher_status !== "available") {
       const err = new Error(
         voucher.user_voucher_status === "used"
           ? "Voucher này đã được sử dụng."
           : voucher.user_voucher_status === "reserved"
             ? "Voucher đang được giữ cho một đơn hàng khác."
             : "Voucher không còn khả dụng."
       );
       err.status = 400;
       err.code = "VOUCHER_NOT_AVAILABLE";
       throw err;
     }

     const now = new Date();
     const startsAt = voucher.start_at ? new Date(voucher.start_at) : null;
     const expiresAt = voucher.expires_at ? new Date(voucher.expires_at) : null;
     if (
       !voucher.is_active ||
       voucher.status !== "active" ||
       (startsAt && now < startsAt) ||
       (expiresAt && now > expiresAt)
     ) {
       const err = new Error("Voucher chưa đến thời gian sử dụng hoặc đã hết hạn.");
       err.status = 400;
       err.code = "VOUCHER_EXPIRED";
       throw err;
     }
     if (journeyId !== null ? !voucher.apply_journeys : !voucher.apply_experiences) {
       const err = new Error("Voucher không áp dụng cho loại đặt chỗ này.");
       err.status = 400;
       err.code = "VOUCHER_SCOPE_NOT_APPLICABLE";
       throw err;
     }
     if (subtotalAll < Number(voucher.min_order_amount || 0)) {
       const err = new Error("Đơn hàng chưa đạt giá trị tối thiểu để sử dụng voucher.");
       err.status = 400;
       err.code = "MIN_ORDER_NOT_MET";
       throw err;
     }

     const [lockedVoucherRows] = await connection.query(
       "SELECT voucher_id, max_uses, used_count FROM vouchers WHERE voucher_id = ? LIMIT 1 FOR UPDATE",
       [voucher.voucher_id]
     );
     if (!lockedVoucherRows.length) {
       const err = new Error("Không tìm thấy voucher.");
       err.status = 404;
       err.code = "VOUCHER_NOT_FOUND";
       throw err;
     }
     const maxUses = lockedVoucherRows[0].max_uses === null
       ? null
       : Number(lockedVoucherRows[0].max_uses);
     if (maxUses !== null) {
       const [usageRows] = await connection.query(
         `SELECT COUNT(*) AS reserved_or_used
          FROM user_vouchers
          WHERE voucher_id = ? AND status IN ('reserved', 'used')`,
         [voucher.voucher_id]
       );
       const reservedOrUsed = Math.max(
         Number(lockedVoucherRows[0].used_count || 0),
         Number(usageRows[0]?.reserved_or_used || 0)
       );
       if (reservedOrUsed >= maxUses) {
         const err = new Error("Voucher đã hết lượt sử dụng.");
         err.status = 400;
         err.code = "VOUCHER_USAGE_LIMIT_REACHED";
         throw err;
       }
     }

     if (voucher.discount_type === "percent") {
       discountAmount = subtotalAll * Number(voucher.discount_value) / 100;
       if (voucher.max_discount_amount !== null) {
         discountAmount = Math.min(discountAmount, Number(voucher.max_discount_amount));
       }
     } else if (voucher.discount_type === "fixed") {
       discountAmount = Number(voucher.discount_value);
     }
     discountAmount = Math.max(0, Math.min(subtotalAll, Math.round(discountAmount)));
   }
   const totalAmount = Math.max(0, subtotalAll - discountAmount);
   const [bookingRes] = await connection.query(
     "INSERT INTO bookings (user_id, journey_id, total_amount, booking_status, payment_status, customer_note) VALUES (?, ?, ?, 'pending', 'unpaid', ?)",
     [userId, journeyId, totalAmount, customerNote ? String(customerNote).trim() : null]
   );
   const bookingId = bookingRes.insertId;
   for (const it of normalizedItems) {
     await connection.query(
       `INSERT INTO booking_details (booking_id, experience_id, price_id, schedule_id, experience_date, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
       [bookingId, it.experience_id, it.price_id, it.schedule_id, it.experience_date, it.quantity, it.unit_price, it.subtotal]
     );
   }
   if (voucher) {
     const [reserveResult] = await connection.query(
       `UPDATE user_vouchers
        SET status = 'reserved', booking_id = ?
        WHERE user_voucher_id = ? AND status = 'available'`,
       [bookingId, voucher.user_voucher_id]
     );
     if (reserveResult.affectedRows !== 1) {
       const err = new Error("Không thể giữ voucher. Vui lòng thử lại.");
       err.status = 409;
       err.code = "VOUCHER_RESERVATION_FAILED";
       throw err;
     }
     await connection.query(
       `INSERT INTO booking_admin_meta
          (booking_id, discount_code, discount_amount)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE
          discount_code = VALUES(discount_code),
          discount_amount = VALUES(discount_amount)`,
       [bookingId, voucher.code, discountAmount]
     );
   }
   return { bookingId, subtotalAll, discountAmount, totalAmount };
 }
 // 1. POST /api/payment/vnpay/create-payment-url
 async function createVnpayPaymentUrl(req, res) {
   const tmnCode = env.VNP_TMNCODE;
   const hashSecret = env.VNP_HASHSECRET;
   const vnpUrl = env.VNP_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
   const returnUrl = env.VNP_RETURN_URL || "http://localhost:3000/api/payment/vnpay-return";
   if (!tmnCode || !hashSecret || String(tmnCode).startsWith("your_") || String(hashSecret).startsWith("your_")) {
     return res.status(500).json({
       success: false,
       code: "VNPAY_CONFIG_ERROR",
       message: "Máy chủ chưa cấu hình VNP_TMNCODE hoặc VNP_HASHSECRET hợp lệ trong .env."
     });
   }
   const { items, coupon_code = "", customer_note = "", bank_code = "", journey_id = null } = req.body || {};
   const db = getDatabase(pool);
   const connection = await db.getConnection();
   try {
     await connection.beginTransaction();
     const { bookingId, totalAmount } = await createBookingInDb(
       connection,
       req.user.user_id,
       items,
       coupon_code,
       customer_note,
       journey_id
     );
     if (totalAmount < 5000) {
       await connection.rollback();
       return res.status(400).json({
         success: false,
         code: "INVALID_AMOUNT",
         message: "VNPay yêu cầu số tiền thanh toán tối thiểu từ 5.000đ."
       });
     }
     const txnRef = `NV${bookingId}_${Date.now()}`;
     await connection.query(
       "INSERT INTO payment_transactions (booking_id, provider, txn_ref, amount, transaction_status) VALUES (?, 'vnpay', ?, ?, 'pending')",
       [bookingId, txnRef, totalAmount]
     );
     await connection.commit();
     const now = new Date();
     const expire = new Date(now.getTime() + 15 * 60 * 1000);
     const vnpParams = {
       vnp_Version: "2.1.0",
       vnp_Command: "pay",
       vnp_TmnCode: tmnCode,
       vnp_Locale: "vn",
       vnp_CurrCode: "VND",
       vnp_TxnRef: txnRef,
       vnp_OrderInfo: `Thanh toan booking Net Viet #${bookingId}`,
       vnp_OrderType: "other",
       vnp_Amount: Math.round(totalAmount) * 100,
       vnp_ReturnUrl: returnUrl,
       vnp_IpAddr: getClientIp(req),
       vnp_CreateDate: formatVnDate(now),
       vnp_ExpireDate: formatVnDate(expire)
     };
     if (bank_code) vnpParams.vnp_BankCode = String(bank_code).trim();
     const { signData, secureHash } = signVnpayParams(vnpParams, hashSecret);
     const paymentUrl = `${vnpUrl}?${signData}&vnp_SecureHash=${secureHash}`;
     return res.status(200).json({
       success: true,
       message: "Tạo link thanh toán VNPay thành công.",
       data: {
         booking_id: bookingId,
         txn_ref: txnRef,
         amount: totalAmount,
         payment_url: paymentUrl
       }
     });
   } catch (error) {
     await connection.rollback();
     console.error("VNPAY_CREATE_URL_ERROR", error.code || error.message);
     return res.status(error.status || 500).json({
       success: false,
       code: error.code,
       message: error.message || "Không thể khởi tạo giao dịch VNPay."
     });
   } finally {
     connection.release();
   }
 }

async function verifyAndProcessVnpayCallback(query) {
  const hashSecret = env.VNP_HASHSECRET || "";
  const receivedParams = { ...(query || {}) };
  const secureHash = receivedParams.vnp_SecureHash;

  delete receivedParams.vnp_SecureHash;
  delete receivedParams.vnp_SecureHashType;

  const { secureHash: expectedHash } = signVnpayParams(
    receivedParams,
    hashSecret
  );

  if (!safeEqualHex(secureHash, expectedHash)) {
    return {
      rspCode: "97",
      status: "invalid_signature",
      message: "Checksum failed"
    };
  }

  const txnRef = receivedParams.vnp_TxnRef;
  const responseCode = receivedParams.vnp_ResponseCode || "";
  const txnStatus = receivedParams.vnp_TransactionStatus || "";
  const amountFromVnp = Number(receivedParams.vnp_Amount || 0) / 100;

  const db = getDatabase(pool);
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Khóa giao dịch để tránh Return URL và IPN xử lý đồng thời.
    const [txRows] = await connection.query(
      `SELECT transaction_id, booking_id, amount, transaction_status
       FROM payment_transactions
       WHERE txn_ref = ?
       LIMIT 1
       FOR UPDATE`,
      [txnRef]
    );

    if (!txRows.length) {
      await connection.rollback();
      return {
        rspCode: "01",
        status: "not_found",
        message: "Order not found"
      };
    }

    const tx = txRows[0];

    if (Math.round(Number(tx.amount)) !== Math.round(amountFromVnp)) {
      await connection.rollback();
      return {
        rspCode: "04",
        status: "invalid_amount",
        message: "Invalid amount"
      };
    }

    // Callback đã được xử lý trước đó.
    if (tx.transaction_status !== "pending") {
      await connection.commit();

      return {
        rspCode: "02",
        status: tx.transaction_status,
        booking_id: tx.booking_id,
        txn_ref: txnRef,
        amount: Number(tx.amount),
        response_code: responseCode,
        message: "Order already confirmed"
      };
    }

    const isSuccess = responseCode === "00" && txnStatus === "00";
    const isCancelled = responseCode === "24";

    const nextTxStatus = isSuccess
      ? "success"
      : isCancelled
        ? "cancelled"
        : "failed";

    await connection.query(
      `UPDATE payment_transactions
       SET transaction_status = ?,
           response_code = ?,
           gateway_txn_no = ?,
           bank_code = ?,
           raw_response = ?
       WHERE transaction_id = ?`,
      [
        nextTxStatus,
        responseCode || null,
        receivedParams.vnp_TransactionNo || null,
        receivedParams.vnp_BankCode || null,
        JSON.stringify(query),
        tx.transaction_id
      ]
    );

    if (isSuccess) {
      await connection.query(
        `UPDATE bookings
         SET payment_status = 'paid',
             booking_status = 'confirmed'
         WHERE booking_id = ?`,
        [tx.booking_id]
      );

      // Thanh toán thành công: voucher chuyển sang đã sử dụng.
      await connection.query(
        `UPDATE user_vouchers
         SET status = 'used',
             used_at = NOW()
         WHERE booking_id = ?
           AND status = 'reserved'`,
        [tx.booking_id]
      );
    } else {
      // Thanh toán thất bại hoặc bị hủy: trả voucher về kho người dùng.
      await connection.query(
        `UPDATE user_vouchers
         SET status = 'available',
             used_at = NULL,
             booking_id = NULL
         WHERE booking_id = ?
           AND status = 'reserved'`,
        [tx.booking_id]
      );
    }

    await connection.commit();

    return {
      rspCode: "00",
      status: nextTxStatus,
      booking_id: tx.booking_id,
      txn_ref: txnRef,
      amount: Number(tx.amount),
      response_code: responseCode,
      message: "Confirm Success"
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

 // 2. GET /api/payment/vnpay-return
 async function vnpayReturn(req, res) {
   const frontendBase = (env.FRONTEND_URL || "http://127.0.0.1:5500").replace(/\/$/, "");
   try {
     const result = await verifyAndProcessVnpayCallback(req.query);
     const qs = new URLSearchParams({
       vnpay_status: result.status,
       booking_id: String(result.booking_id || ""),
       txn_ref: String(result.txn_ref || ""),
       amount: String(result.amount || ""),
       code: String(result.response_code || result.rspCode || "")
     });
     return res.redirect(`${frontendBase}/payment.html?${qs.toString()}`);
   } catch (error) {
     console.error("VNPAY_RETURN_ERROR", error.code || error.message);
     return res.redirect(`${frontendBase}/payment.html?vnpay_status=failed`);
   }
 }
 // 3. GET /api/payment/vnpay-ipn
 async function vnpayIpn(req, res) {
   try {
     const result = await verifyAndProcessVnpayCallback(req.query);
     return res.status(200).json({ RspCode: result.rspCode, Message: result.message });
   } catch (error) {
     console.error("VNPAY_IPN_ERROR", error.code || error.message);
     return res.status(200).json({ RspCode: "99", Message: "Unknown error" });
   }
 }
 // 4. POST /api/payment/offline-booking
 async function createOfflineBooking(req, res) {
   const { items, coupon_code = "", customer_note = "", journey_id = null } = req.body || {};
   const paymentMethods = {
     momo: "Ví điện tử MoMo",
     bank: "Chuyển khoản ngân hàng",
     onsite: "Thanh toán tại địa điểm"
   };
   const paymentMethodKey = req.body?.payment_method || "bank";
   if (!Object.prototype.hasOwnProperty.call(paymentMethods, paymentMethodKey)) {
     return res.status(400).json({
       success: false,
       code: "INVALID_PAYMENT_METHOD",
       message: "payment_method phải là momo, bank hoặc onsite."
     });
   }
   const db = getDatabase(pool);
   const connection = await db.getConnection();
   try {
     await connection.beginTransaction();
     const { bookingId, totalAmount } = await createBookingInDb(
       connection,
       req.user.user_id,
       items,
       coupon_code,
       customer_note,
       journey_id
     );
     await connection.query(
       `INSERT INTO booking_admin_meta (booking_id, source, payment_method)
        VALUES (?, 'Website Nét Việt', ?)
        ON DUPLICATE KEY UPDATE
          source = VALUES(source),
          payment_method = VALUES(payment_method)`,
       [bookingId, paymentMethods[paymentMethodKey]]
     );
     await connection.commit();
     return res.status(201).json({
       success: true,
       message: "Ghi nhận đặt chỗ thành công.",
      data: {
        booking_id: bookingId,
        total_amount: totalAmount,
        payment_status: "unpaid",
        payment_method: paymentMethods[paymentMethodKey]
      }
     });
   } catch (error) {
     await connection.rollback();
     console.error("OFFLINE_BOOKING_ERROR", error.code || error.message);
     return res.status(error.status || 500).json({
       success: false,
       code: error.code,
       message: error.message || "Không thể ghi nhận đặt chỗ."
     });
   } finally {
     connection.release();
   }
 }
 // 5. GET /api/payment/transactions/:bookingId — Kiểm tra trạng thái giao dịch của 1 booking
 async function getBookingTransactions(req, res) {
   const bookingId = Number(req.params.bookingId);
   if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
     return res.status(400).json({ success: false, message: "Mã booking không hợp lệ." });
   }
   try {
     const db = getDatabase(pool);
     const [bookingRows] = await db.query(
       `SELECT
          b.booking_id,
          CONCAT('NV', LPAD(b.booking_id, 5, '0')) AS booking_code,
          b.user_id,
          b.journey_id,
          b.total_amount,
          b.total_amount AS amount,
          b.booking_status,
          b.payment_status,
          bm.payment_method
        FROM bookings b
        LEFT JOIN booking_admin_meta bm ON bm.booking_id = b.booking_id
        WHERE b.booking_id = ? LIMIT 1`,
       [bookingId]
     );
     if (!bookingRows.length) {
       return res.status(404).json({ success: false, message: "Không tìm thấy booking." });
     }
     const booking = bookingRows[0];
     if (booking.user_id !== req.user.user_id && req.user.role !== "admin") {
       return res.status(403).json({ success: false, message: "Bạn không có quyền xem giao dịch này." });
     }
     const [txRows] = await db.query(
       `SELECT
          pt.transaction_id,
          pt.transaction_id AS payment_id,
          pt.provider,
          CASE WHEN pt.provider = 'vnpay' THEN 'VNPay QR' WHEN bm.payment_method IS NOT NULL THEN bm.payment_method WHEN pt.provider = 'simulation' THEN 'Mô phỏng' ELSE NULL END AS payment_method,
          pt.txn_ref,
          COALESCE(pt.txn_ref, pt.gateway_txn_no, bm.transaction_code) AS transaction_code,
          pt.amount,
          pt.gateway_txn_no,
          pt.bank_code,
          pt.response_code,
          pt.transaction_status,
          pt.created_at,
          pt.updated_at,
          CASE
            WHEN pt.transaction_status = 'success' OR booking.payment_status = 'paid' THEN pt.updated_at
            ELSE NULL
          END AS paid_at,
          CASE
            WHEN booking.payment_status = 'refunded' THEN 'refunded'
            WHEN booking.payment_status = 'paid' OR pt.transaction_status = 'success' THEN 'paid'
            WHEN pt.transaction_status = 'failed' THEN 'failed'
            WHEN pt.transaction_status = 'cancelled' THEN 'cancelled'
            WHEN pt.transaction_status = 'pending' THEN 'pending'
            ELSE booking.payment_status
          END AS payment_status
        FROM payment_transactions pt
        LEFT JOIN booking_admin_meta bm ON bm.booking_id = pt.booking_id
        INNER JOIN bookings booking ON booking.booking_id = pt.booking_id
        WHERE pt.booking_id = ?
        ORDER BY pt.transaction_id DESC`,
       [bookingId]
     );
     return res.status(200).json({ success: true, data: { booking, transactions: txRows } });
   } catch (error) {
     console.error("GET_BOOKING_TX_ERROR", error.code || error.message);
     return res.status(500).json({ success: false, message: "Không thể tải lịch sử giao dịch." });
   }
 }

 // GET /api/payment/transactions — lịch sử của booking và giao dịch thuộc user hiện tại
 async function getPaymentHistory(req, res) {
   const bookingIdRaw = req.query?.booking_id;
   const bookingId = bookingIdRaw === undefined || bookingIdRaw === ""
     ? null
     : parsePositiveInteger(bookingIdRaw);
   if (bookingIdRaw !== undefined && bookingIdRaw !== "" && !bookingId) {
     return res.status(400).json({ success: false, code: "INVALID_BOOKING_ID", message: "Mã booking không hợp lệ." });
   }

   const bookingCode = typeof req.query?.booking_code === "string"
     ? req.query.booking_code.trim().toUpperCase()
     : "";
   const transactionCode = typeof req.query?.transaction_code === "string"
     ? req.query.transaction_code.trim()
     : "";
   const search = typeof req.query?.search === "string"
     ? req.query.search.trim()
     : "";
   const status = typeof req.query?.payment_status === "string"
     ? req.query.payment_status.trim().toLowerCase()
     : "all";
   if (!PAYMENT_HISTORY_STATUSES.has(status)) {
     return res.status(400).json({
       success: false,
       code: "INVALID_PAYMENT_STATUS",
       message: "payment_status phải là all, unpaid, pending, paid, failed, cancelled hoặc refunded."
     });
   }

   const pageRaw = req.query?.page === undefined ? 1 : Number(req.query.page);
   const limitRaw = req.query?.limit === undefined ? 10 : Number(req.query.limit);
   if (!Number.isSafeInteger(pageRaw) || pageRaw < 1 || !Number.isSafeInteger(limitRaw) || limitRaw < 1) {
     return res.status(400).json({ success: false, code: "INVALID_PAGINATION", message: "page và limit phải là số nguyên dương." });
   }
   const page = pageRaw;
   const limit = Math.min(limitRaw, 50);
   const offset = (page - 1) * limit;

   const isAdmin = req.user?.role === "admin";
   let whereSql = isAdmin ? " WHERE 1 = 1" : " WHERE b.user_id = ?";
   const params = isAdmin ? [] : [req.user.user_id];
   if (bookingId) {
     whereSql += " AND b.booking_id = ?";
     params.push(bookingId);
   }
   if (bookingCode) {
     whereSql += " AND CONCAT('NV', LPAD(b.booking_id, 5, '0')) = ?";
     params.push(bookingCode);
   }
   if (transactionCode) {
     whereSql += " AND (pt.txn_ref LIKE ? OR pt.gateway_txn_no LIKE ? OR bm.transaction_code LIKE ?)";
     const searchTerm = `%${transactionCode}%`;
     params.push(searchTerm, searchTerm, searchTerm);
   }
   if (search) {
     whereSql += ` AND (
       CONCAT('NV', LPAD(b.booking_id, 5, '0')) LIKE ?
       OR CAST(b.booking_id AS CHAR) LIKE ?
       OR pt.txn_ref LIKE ?
       OR pt.gateway_txn_no LIKE ?
       OR bm.transaction_code LIKE ?
       OR u.full_name LIKE ?
       OR u.email LIKE ?
     )`;
     const searchTerm = `%${search}%`;
     params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
   }

   const historySql = `
     SELECT
       pt.transaction_id AS payment_id,
       b.booking_id,
       CONCAT('NV', LPAD(b.booking_id, 5, '0')) AS booking_code,
       b.booking_date,
       b.booking_status,
       b.payment_status AS booking_payment_status,
       u.full_name AS customer_name,
       u.email AS customer_email,
       u.phone AS customer_phone,
       CASE WHEN pt.provider = 'vnpay' THEN 'VNPay QR' WHEN bm.payment_method IS NOT NULL THEN bm.payment_method WHEN pt.provider = 'simulation' THEN 'Mô phỏng' ELSE NULL END AS payment_method,
       pt.provider,
       COALESCE(pt.amount, b.total_amount) AS amount,
       pt.txn_ref,
       pt.gateway_txn_no,
       COALESCE(pt.txn_ref, pt.gateway_txn_no, bm.transaction_code) AS transaction_code,
       pt.bank_code,
       pt.response_code,
       pt.transaction_status,
       pt.created_at AS transaction_time,
       CASE
         WHEN pt.transaction_status = 'success' OR b.payment_status = 'paid' THEN pt.updated_at
         ELSE NULL
       END AS paid_at,
       CASE
         WHEN b.payment_status = 'refunded' THEN 'refunded'
         WHEN b.payment_status = 'paid' OR pt.transaction_status = 'success' THEN 'paid'
         WHEN pt.transaction_status = 'failed' THEN 'failed'
         WHEN pt.transaction_status = 'cancelled' THEN 'cancelled'
         WHEN pt.transaction_status = 'pending' THEN 'pending'
         ELSE b.payment_status
       END AS payment_status
     FROM bookings b
     LEFT JOIN users u ON u.user_id = b.user_id
     LEFT JOIN payment_transactions pt ON pt.booking_id = b.booking_id
     LEFT JOIN booking_admin_meta bm ON bm.booking_id = b.booking_id
     ${whereSql}`;
   const statusSql = status === "all" ? "" : " WHERE payment_status = ?";
   const statusParams = status === "all" ? [] : [status];

   try {
     const db = getDatabase(pool);
     const [countRows] = await db.query(
       `SELECT COUNT(*) AS total FROM (${historySql}) payment_history${statusSql}`,
       [...params, ...statusParams]
     );
     const [rows] = await db.query(
       `SELECT * FROM (${historySql}) payment_history${statusSql}
        ORDER BY COALESCE(paid_at, transaction_time, booking_date) DESC, booking_id DESC, payment_id DESC
        LIMIT ${limit} OFFSET ${offset}`,
       [...params, ...statusParams]
     );
     const total = Number(countRows[0]?.total || 0);
     return res.status(200).json({
       success: true,
       data: rows,
       pagination: {
         page,
         limit,
         total,
         total_pages: Math.ceil(total / limit) || 1
       }
     });
   } catch (error) {
     console.error("GET_PAYMENT_HISTORY_ERROR", error.code || error.message);
     return res.status(500).json({ success: false, code: "PAYMENT_HISTORY_FAILED", message: "Không thể tải lịch sử thanh toán." });
   }
 }

 // GET /api/payment/transactions/payment/:paymentId — chi tiết một payment_transactions row
 async function getPaymentTransaction(req, res) {
   const paymentId = parsePositiveInteger(req.params.paymentId);
   if (!paymentId) {
     return res.status(400).json({ success: false, code: "INVALID_PAYMENT_ID", message: "Mã giao dịch thanh toán không hợp lệ." });
   }
   try {
     const db = getDatabase(pool);
     const [rows] = await db.query(
       `SELECT
          pt.transaction_id AS payment_id,
          pt.booking_id,
          CONCAT('NV', LPAD(b.booking_id, 5, '0')) AS booking_code,
          b.user_id,
          b.total_amount,
          b.booking_status,
          b.payment_status AS booking_payment_status,
          CASE WHEN pt.provider = 'vnpay' THEN 'VNPay QR' WHEN bm.payment_method IS NOT NULL THEN bm.payment_method WHEN pt.provider = 'simulation' THEN 'Mô phỏng' ELSE NULL END AS payment_method,
          pt.provider,
          pt.txn_ref,
          COALESCE(pt.txn_ref, pt.gateway_txn_no, bm.transaction_code) AS transaction_code,
          pt.amount,
          pt.gateway_txn_no,
          pt.bank_code,
          pt.response_code,
          pt.transaction_status,
          pt.created_at AS transaction_time,
          pt.updated_at AS updated_at,
          CASE
            WHEN b.payment_status = 'refunded' THEN 'refunded'
            WHEN b.payment_status = 'paid' OR pt.transaction_status = 'success' THEN 'paid'
            WHEN pt.transaction_status = 'failed' THEN 'failed'
            WHEN pt.transaction_status = 'cancelled' THEN 'cancelled'
            ELSE pt.transaction_status
          END AS payment_status
        FROM payment_transactions pt
        INNER JOIN bookings b ON b.booking_id = pt.booking_id
        LEFT JOIN booking_admin_meta bm ON bm.booking_id = b.booking_id
        WHERE pt.transaction_id = ?
        LIMIT 1`,
       [paymentId]
     );
     if (!rows.length) {
       return res.status(404).json({ success: false, code: "PAYMENT_NOT_FOUND", message: "Không tìm thấy giao dịch thanh toán." });
     }
     const payment = rows[0];
     if (Number(payment.user_id) !== Number(req.user.user_id) && req.user.role !== "admin") {
       return res.status(403).json({ success: false, code: "FORBIDDEN", message: "Bạn không có quyền xem giao dịch này." });
     }
     delete payment.user_id;
     return res.status(200).json({ success: true, data: payment });
   } catch (error) {
     console.error("GET_PAYMENT_DETAIL_ERROR", error.code || error.message);
     return res.status(500).json({ success: false, code: "PAYMENT_DETAIL_FAILED", message: "Không thể tải chi tiết giao dịch." });
   }
 }

 // POST /api/payment/simulate — mô phỏng kết quả cho booking, chỉ bật ngoài production
 async function simulatePayment(req, res) {
   if (env.NODE_ENV === "production") {
     return res.status(403).json({ success: false, code: "SIMULATION_DISABLED", message: "Mô phỏng thanh toán đã bị tắt trên production." });
   }
   const bookingId = parsePositiveInteger(req.body?.booking_id);
   const outcome = typeof req.body?.outcome === "string" ? req.body.outcome.trim().toLowerCase() : "";
   if (!bookingId || !["success", "failed", "cancelled"].includes(outcome)) {
     return res.status(400).json({ success: false, code: "INVALID_SIMULATION_REQUEST", message: "Cần booking_id hợp lệ và outcome là success, failed hoặc cancelled." });
   }

   let connection;
   try {
     const db = getDatabase(pool);
     connection = await db.getConnection();
     await connection.beginTransaction();
     const [bookingRows] = await connection.query(
       "SELECT booking_id, user_id, total_amount, booking_status, payment_status FROM bookings WHERE booking_id = ? LIMIT 1 FOR UPDATE",
       [bookingId]
     );
     if (!bookingRows.length) {
       await connection.rollback();
       return res.status(404).json({ success: false, code: "BOOKING_NOT_FOUND", message: "Không tìm thấy booking." });
     }
     const booking = bookingRows[0];
     if (Number(booking.user_id) !== Number(req.user.user_id) && req.user.role !== "admin") {
       await connection.rollback();
       return res.status(403).json({ success: false, code: "FORBIDDEN", message: "Bạn không có quyền thanh toán booking này." });
     }
     if (booking.payment_status === "paid") {
       await connection.rollback();
       return res.status(409).json({ success: false, code: "BOOKING_ALREADY_PAID", message: "Booking này đã được thanh toán." });
     }
     if (booking.payment_status === "refunded" || booking.booking_status === "cancelled") {
       await connection.rollback();
       return res.status(409).json({ success: false, code: "BOOKING_NOT_PAYABLE", message: "Booking đã hủy hoặc hoàn tiền nên không thể mô phỏng thanh toán." });
     }
     const txnRef = `SIM${bookingId}_${Date.now()}`;
     const [transactionResult] = await connection.query(
       `INSERT INTO payment_transactions (booking_id, provider, txn_ref, amount, transaction_status)
        VALUES (?, 'simulation', ?, ?, ?)`,
       [bookingId, txnRef, booking.total_amount, outcome]
     );
     if (outcome === "success") {
       await connection.query(
         "UPDATE bookings SET payment_status = 'paid', booking_status = CASE WHEN booking_status = 'pending' THEN 'confirmed' ELSE booking_status END WHERE booking_id = ?",
         [bookingId]
       );
       await connection.query(
         `UPDATE user_vouchers
          SET status = 'used', used_at = NOW()
          WHERE booking_id = ? AND status = 'reserved'`,
         [bookingId]
       );
     } else {
       await connection.query(
         `UPDATE user_vouchers
          SET status = 'available', used_at = NULL, booking_id = NULL
          WHERE booking_id = ? AND status = 'reserved'`,
         [bookingId]
       );
     }
     await connection.commit();
     return res.status(201).json({
       success: true,
       message: "Đã ghi nhận kết quả mô phỏng thanh toán.",
       data: {
         payment_id: transactionResult.insertId,
         booking_id: bookingId,
         booking_code: `NV${String(bookingId).padStart(5, "0")}`,
         payment_status: outcome === "success" ? "paid" : outcome,
         transaction_status: outcome,
         transaction_code: txnRef,
         amount: Number(booking.total_amount)
       }
     });
   } catch (error) {
     if (connection) {
       try { await connection.rollback(); } catch (_) {}
     }
     console.error("SIMULATE_PAYMENT_ERROR", error.code || error.message);
     return res.status(500).json({ success: false, code: "PAYMENT_SIMULATION_FAILED", message: "Không thể mô phỏng thanh toán." });
   } finally {
     if (connection) connection.release();
   }
 }
 return {
   createVnpayPaymentUrl,
   vnpayReturn,
   vnpayIpn,
   createOfflineBooking,
   getBookingTransactions,
   getPaymentHistory,
   getPaymentTransaction,
   simulatePayment,
   verifyAndProcessVnpayCallback
 };
}
module.exports = {
 createPaymentController,
 sortAndEncodeParams,
 buildSignData,
 signVnpayParams,
 safeEqualHex
};
