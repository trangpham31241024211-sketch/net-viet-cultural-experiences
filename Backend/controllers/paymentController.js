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
     if (
       !Number.isSafeInteger(expId) ||
       expId <= 0 ||
       (requestedPriceId !== null && (!Number.isSafeInteger(requestedPriceId) || requestedPriceId <= 0)) ||
       !Number.isSafeInteger(qty) ||
       qty <= 0 ||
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
         "SELECT schedule_id, max_capacity FROM experience_schedules WHERE schedule_id = ? AND experience_id = ? LIMIT 1 FOR UPDATE",
         [scheduleId, expId]
       );
       if (!schedRows.length) {
         const err = new Error("Khung giờ không thuộc trải nghiệm đã chọn.");
         err.status = 400;
         throw err;
       }
       const slotKey = `${expId}:${expDate}:${scheduleId}`;
       const slot = requestedSlots.get(slotKey) || {
         experience_id: expId,
         experience_date: expDate,
         schedule_id: scheduleId,
         max_capacity: Number(schedRows[0].max_capacity) || 15,
         requested_quantity: 0
       };
       slot.requested_quantity += qty;
       requestedSlots.set(slotKey, slot);
     } else {
       const slotKey = `${expId}:${expDate}:null`;
       const slot = requestedSlots.get(slotKey) || {
         experience_id: expId,
         experience_date: expDate,
         schedule_id: null,
         max_capacity: 15,
         requested_quantity: 0
       };
       slot.requested_quantity += qty;
       requestedSlots.set(slotKey, slot);
     }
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
       experience_date: expDate,
       quantity: qty,
       unit_price: unitPrice,
       subtotal
     });
   }

   for (const slot of requestedSlots.values()) {
     const [bookedRows] = await connection.query(
       `SELECT COALESCE(SUM(bd.quantity), 0) AS booked
        FROM booking_details bd
        JOIN bookings b ON b.booking_id = bd.booking_id
        WHERE bd.experience_id = ?
          AND (? IS NULL OR bd.schedule_id = ?)
          AND bd.experience_date = ?
          AND b.booking_status <> 'cancelled'`,
       [
         slot.experience_id,
         slot.schedule_id,
         slot.schedule_id,
         slot.experience_date
       ]
     );
     const booked = Number(bookedRows[0]?.booked) || 0;
     const remaining = Math.max(0, slot.max_capacity - booked);
     if (slot.requested_quantity > remaining) {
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
   if (typeof couponCode === "string" && couponCode.trim().toUpperCase() === "NETVIET10") {
     discountAmount = Math.round(subtotalAll * 0.1);
   }
   const totalAmount = Math.max(0, subtotalAll - discountAmount);
   const [bookingRes] = await connection.query(
     "INSERT INTO bookings (user_id, total_amount, booking_status, payment_status, customer_note) VALUES (?, ?, 'pending', 'unpaid', ?)",
     [userId, totalAmount, customerNote ? String(customerNote).trim() : null]
   );
   const bookingId = bookingRes.insertId;
   for (const it of normalizedItems) {
     await connection.query(
       `INSERT INTO booking_details (booking_id, experience_id, price_id, schedule_id, experience_date, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
       [bookingId, it.experience_id, it.price_id, it.schedule_id, it.experience_date, it.quantity, it.unit_price, it.subtotal]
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
   const { items, coupon_code = "", customer_note = "", bank_code = "" } = req.body || {};
   const db = getDatabase(pool);
   const connection = await db.getConnection();
   try {
     await connection.beginTransaction();
     const { bookingId, totalAmount } = await createBookingInDb(
       connection,
       req.user.user_id,
       items,
       coupon_code,
       customer_note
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
   const { secureHash: expectedHash } = signVnpayParams(receivedParams, hashSecret);
   if (!safeEqualHex(secureHash, expectedHash)) {
     return { rspCode: "97", status: "invalid_signature", message: "Checksum failed" };
   }
   const txnRef = receivedParams.vnp_TxnRef;
   const responseCode = receivedParams.vnp_ResponseCode || "";
   const txnStatus = receivedParams.vnp_TransactionStatus || "";
   const amountFromVnp = Number(receivedParams.vnp_Amount || 0) / 100;
   const db = getDatabase(pool);
   const [txRows] = await db.query(
     "SELECT transaction_id, booking_id, amount, transaction_status FROM payment_transactions WHERE txn_ref = ? LIMIT 1",
     [txnRef]
   );
   if (!txRows.length) {
     return { rspCode: "01", status: "not_found", message: "Order not found" };
   }
   const tx = txRows[0];
   if (Math.round(Number(tx.amount)) !== Math.round(amountFromVnp)) {
     return { rspCode: "04", status: "invalid_amount", message: "Invalid amount" };
   }
   // Chống xử lý trùng lặp nếu Return URL & IPN gọi 2 lần
   if (tx.transaction_status !== "pending") {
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
   const nextTxStatus = isSuccess ? "success" : isCancelled ? "cancelled" : "failed";
   await db.query(
     `UPDATE payment_transactions
      SET transaction_status = ?, response_code = ?, gateway_txn_no = ?, bank_code = ?, raw_response = ?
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
     await db.query(
       "UPDATE bookings SET payment_status = 'paid', booking_status = 'confirmed' WHERE booking_id = ?",
       [tx.booking_id]
     );
   }
   return {
     rspCode: "00",
     status: nextTxStatus,
     booking_id: tx.booking_id,
     txn_ref: txnRef,
     amount: Number(tx.amount),
     response_code: responseCode,
     message: "Confirm Success"
   };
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
   const { items, coupon_code = "", customer_note = "" } = req.body || {};
   const db = getDatabase(pool);
   const connection = await db.getConnection();
   try {
     await connection.beginTransaction();
     const { bookingId, totalAmount } = await createBookingInDb(
       connection,
       req.user.user_id,
       items,
       coupon_code,
       customer_note
     );
     await connection.commit();
     return res.status(201).json({
       success: true,
       message: "Ghi nhận đặt chỗ thành công.",
       data: { booking_id: bookingId, total_amount: totalAmount, payment_status: "unpaid" }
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
       "SELECT booking_id, user_id, total_amount, booking_status, payment_status FROM bookings WHERE booking_id = ? LIMIT 1",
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
       `SELECT transaction_id, provider, txn_ref, amount, gateway_txn_no, bank_code, response_code, transaction_status, created_at
        FROM payment_transactions WHERE booking_id = ? ORDER BY transaction_id DESC`,
       [bookingId]
     );
     return res.status(200).json({ success: true, data: { booking, transactions: txRows } });
   } catch (error) {
     console.error("GET_BOOKING_TX_ERROR", error.code || error.message);
     return res.status(500).json({ success: false, message: "Không thể tải lịch sử giao dịch." });
   }
 }
 return {
   createVnpayPaymentUrl,
   vnpayReturn,
   vnpayIpn,
   createOfflineBooking,
   getBookingTransactions,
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
