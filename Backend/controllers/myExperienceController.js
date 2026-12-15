const DATABASE_UNAVAILABLE_CODES = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "PROTOCOL_CONNECTION_LOST",
  "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR"
]);

const VALID_STATUSES = new Set([
  "all",
  "upcoming",
  "ongoing",
  "completed",
  "cancelled"
]);

const MIN_CANCEL_LEAD_HOURS = 48;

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

  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function formatBookingCode(bookingId) {
  return `NV${String(bookingId).padStart(5, "0")}`;
}

function getNowVNMs(nowDate = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(nowDate);
  return Date.parse(parts.replace(" ", "T") + "Z");
}

function sendDatabaseError(res, error, code) {
  if (DATABASE_UNAVAILABLE_CODES.has(error.code)) {
    return res.status(503).json({
      success: false,
      code: "DATABASE_UNAVAILABLE",
      message: "Dịch vụ dữ liệu hiện không khả dụng."
    });
  }

  return res.status(500).json({
    success: false,
    code,
    message: "Đã xảy ra lỗi khi xử lý yêu cầu."
  });
}

function createMyExperienceController(dependencies = {}) {
  const pool = dependencies.pool;
  const getNow = dependencies.now || (() => new Date());

  async function getMyExperiences(req, res) {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        code: "UNAUTHORIZED",
        message: "Không xác định được tài khoản đăng nhập."
      });
    }

    const status = req.query?.status || "all";
    const includeJourneyBookings = req.query?.include_journey_bookings === "true";

    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_STATUS",
        message: "Trạng thái không hợp lệ."
      });
    }

    try {
      const db = getDatabase(pool);
      const journeyBookingFilter = includeJourneyBookings
        ? ""
        : "AND b.journey_id IS NULL";

      const [rows] = await db.execute(
        `SELECT
          b.booking_id,
          b.booking_date,
          b.total_amount,
          b.booking_status,
          b.payment_status,
          bd.booking_detail_id,
          bd.experience_id,
          bd.price_id,
          bd.schedule_id,
          DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
          bd.quantity,
          bd.unit_price,
          bd.subtotal,
          ep.age_group,
          ep.price_label,
          e.experience_name,
          e.duration_text,
          e.description,
          c.category_name,
          l.location_name,
          l.province,
          l.district,
          COALESCE(
            (
              SELECT ei.image_url
              FROM experience_images ei
              WHERE ei.experience_id = e.experience_id
              ORDER BY ei.is_main DESC, ei.image_id ASC
              LIMIT 1
            ),
            'images/pottery-main.jpg'
          ) AS main_image,
          es.operating_days,
          es.start_time,
          es.end_time,
          es.schedule_note,
          CASE
            WHEN b.booking_status = 'cancelled' THEN 'cancelled'
            WHEN b.booking_status = 'completed' THEN 'completed'
            WHEN bd.experience_date < CURDATE() THEN 'completed'
            WHEN bd.experience_date = CURDATE() THEN 'ongoing'
            ELSE 'upcoming'
          END AS experience_status
        FROM bookings b
        INNER JOIN booking_details bd ON bd.booking_id = b.booking_id
        INNER JOIN experiences e ON e.experience_id = bd.experience_id
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN locations l ON l.location_id = e.location_id
        LEFT JOIN experience_pricing ep ON ep.price_id = bd.price_id
        LEFT JOIN experience_schedules es ON es.schedule_id = bd.schedule_id
        WHERE b.user_id = ?
        ${journeyBookingFilter}
        ORDER BY bd.experience_date DESC, b.booking_date DESC, b.booking_id DESC`,
        [userId]
      );

      const grouped = new Map();

      for (const row of rows) {
        if (!grouped.has(row.booking_id)) {
          grouped.set(row.booking_id, {
            booking_id: row.booking_id,
            booking_code: formatBookingCode(row.booking_id),
            booking_date: row.booking_date,
            total_amount: row.total_amount,
            booking_status: row.booking_status,
            payment_status: row.payment_status,
            items: []
          });
        }

        const booking = grouped.get(row.booking_id);

        booking.items.push({
          booking_detail_id: row.booking_detail_id,
          experience_id: row.experience_id,
          price_id: row.price_id,
          age_group: row.age_group,
          price_label: row.price_label,
          experience_name: row.experience_name,
          description: row.description,
          duration_text: row.duration_text,
          category_name: row.category_name,
          location_name: row.location_name,
          province: row.province,
          district: row.district,
          main_image: row.main_image,
          schedule_id: row.schedule_id,
          operating_days: row.operating_days,
          start_time: row.start_time,
          end_time: row.end_time,
          schedule_note: row.schedule_note,
          experience_date: row.experience_date,
          quantity: row.quantity,
          unit_price: row.unit_price,
          subtotal: row.subtotal,
          status: row.experience_status
        });
      }

      const bookings = Array.from(grouped.values());

      const counts = {
        all: bookings.length,
        upcoming: 0,
        ongoing: 0,
        completed: 0,
        cancelled: 0
      };

      for (const booking of bookings) {
        const statuses = booking.items.map((item) => item.status);

        if (statuses.includes("cancelled")) {
          counts.cancelled += 1;
        } else if (statuses.includes("ongoing")) {
          counts.ongoing += 1;
        } else if (statuses.every((itemStatus) => itemStatus === "completed")) {
          counts.completed += 1;
        } else {
          counts.upcoming += 1;
        }
      }

      const filteredBookings = status === "all"
        ? bookings
        : bookings.filter((booking) => {
            const statuses = booking.items.map((item) => item.status);

            if (status === "cancelled") return statuses.includes("cancelled");
            if (status === "ongoing") return statuses.includes("ongoing");
            if (status === "completed") {
              return !statuses.includes("cancelled") &&
                statuses.every((itemStatus) => itemStatus === "completed");
            }

            return !statuses.includes("cancelled") &&
              statuses.includes("upcoming") &&
              !statuses.includes("ongoing");
          });

      return res.status(200).json({
        success: true,
        data: filteredBookings,
        counts
      });
    } catch (error) {
      return sendDatabaseError(res, error, "MY_EXPERIENCES_FAILED");
    }
  }

  async function getMyExperienceDetail(req, res) {
    const userId = getUserId(req);
    const bookingId = parsePositiveInteger(req.params.bookingId);

    if (!userId) {
      return res.status(401).json({
        success: false,
        code: "UNAUTHORIZED",
        message: "Không xác định được tài khoản đăng nhập."
      });
    }

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        code: "INVALID_BOOKING_ID",
        message: "Mã booking không hợp lệ."
      });
    }

    try {
      const db = getDatabase(pool);

      const [bookingRows] = await db.execute(
        `SELECT
          b.booking_id,
          b.user_id,
          b.booking_date,
          b.total_amount,
          b.booking_status,
          b.payment_status,
          b.customer_note,
          u.full_name AS customer_name,
          u.email AS customer_email,
          u.phone AS customer_phone
        FROM bookings b
        INNER JOIN users u ON u.user_id = b.user_id
        WHERE b.booking_id = ? AND b.user_id = ? AND b.journey_id IS NULL
        LIMIT 1`,
        [bookingId, userId]
      );

      if (!bookingRows.length) {
        return res.status(404).json({
          success: false,
          code: "BOOKING_NOT_FOUND",
          message: "Không tìm thấy đơn đặt trải nghiệm."
        });
      }

      const [itemRows] = await db.execute(
        `SELECT
          bd.booking_detail_id,
          bd.experience_id,
          bd.price_id,
          bd.schedule_id,
          DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
          bd.quantity,
          bd.unit_price,
          bd.subtotal,
          ep.age_group,
          ep.price_label,
          e.experience_name,
          e.description,
          e.duration_text,
          c.category_name,
          l.location_name,
          l.province,
          l.district,
          (
            SELECT ei.image_url
            FROM experience_images ei
            WHERE ei.experience_id = e.experience_id
            ORDER BY ei.is_main DESC, ei.image_id ASC
            LIMIT 1
          ) AS main_image,
          es.operating_days,
          es.start_time,
          es.end_time,
          es.schedule_note
        FROM booking_details bd
        INNER JOIN experiences e ON e.experience_id = bd.experience_id
        LEFT JOIN categories c ON c.category_id = e.category_id
        LEFT JOIN locations l ON l.location_id = e.location_id
        LEFT JOIN experience_pricing ep ON ep.price_id = bd.price_id
        LEFT JOIN experience_schedules es ON es.schedule_id = bd.schedule_id
        WHERE bd.booking_id = ?
        ORDER BY bd.experience_date ASC, bd.booking_detail_id ASC`,
        [bookingId]
      );

      const b = bookingRows[0];

      return res.status(200).json({
        success: true,
        data: {
          booking_id: b.booking_id,
          booking_code: formatBookingCode(b.booking_id),
          user_id: b.user_id,
          booking_date: b.booking_date,
          total_amount: b.total_amount,
          booking_status: b.booking_status,
          payment_status: b.payment_status,
          customer_note: b.customer_note,
          customer: {
            user_id: b.user_id,
            full_name: b.customer_name || "",
            email: b.customer_email || "",
            phone: b.customer_phone || ""
          },
          items: itemRows
        }
      });
    } catch (error) {
      return sendDatabaseError(res, error, "MY_EXPERIENCE_DETAIL_FAILED");
    }
  }

  async function cancelMyExperience(req, res) {
    const userId = getUserId(req);
    const bookingId = parsePositiveInteger(req.params.bookingId);

    if (!userId) {
      return res.status(401).json({
        success: false,
        code: "UNAUTHORIZED",
        message: "Không xác định được tài khoản đăng nhập."
      });
    }

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        code: "INVALID_BOOKING_ID",
        message: "Mã booking không hợp lệ."
      });
    }

    let connection;

    try {
      const db = getDatabase(pool);
      connection = await db.getConnection();
      await connection.beginTransaction();

      const [bookingRows] = await connection.execute(
        `SELECT
          booking_id,
          booking_status,
          payment_status
        FROM bookings
        WHERE booking_id = ? AND user_id = ?
        LIMIT 1
        FOR UPDATE`,
        [bookingId, userId]
      );

      if (!bookingRows.length) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          code: "BOOKING_NOT_FOUND",
          message: "Không tìm thấy đơn đặt trải nghiệm."
        });
      }

      const booking = bookingRows[0];

      if (booking.booking_status === "cancelled") {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          code: "BOOKING_ALREADY_CANCELLED",
          message: "Đơn đặt trải nghiệm đã được hủy."
        });
      }

      if (booking.booking_status === "completed") {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          code: "BOOKING_NOT_CANCELLABLE",
          message: "Không thể hủy đơn đã hoàn thành."
        });
      }

      const [itemRows] = await connection.execute(
        `SELECT
          bd.booking_detail_id,
          DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
          TIME_FORMAT(es.start_time, '%H:%i:%s') AS start_time
        FROM booking_details bd
        LEFT JOIN experience_schedules es ON es.schedule_id = bd.schedule_id
        WHERE bd.booking_id = ?`,
        [bookingId]
      );

      if (!itemRows.length) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          code: "BOOKING_NOT_CANCELLABLE",
          message: "Booking không có chi tiết lịch để xác minh điều kiện hủy."
        });
      }

      const nowVNMs = getNowVNMs(getNow());
      const minLeadMs = MIN_CANCEL_LEAD_HOURS * 60 * 60 * 1000;

      for (const item of itemRows) {
        if (!item.experience_date || !item.start_time) {
          await connection.rollback();
          return res.status(409).json({
            success: false,
            code: "BOOKING_NOT_CANCELLABLE",
            message: "Thiếu ngày hoặc giờ bắt đầu của trải nghiệm nên không thể xác minh điều kiện hủy."
          });
        }

        const startVNMs = Date.parse(`${item.experience_date}T${item.start_time}Z`);
        if (Number.isNaN(startVNMs) || startVNMs - nowVNMs < minLeadMs) {
          await connection.rollback();
          return res.status(409).json({
            success: false,
            code: "BOOKING_NOT_CANCELLABLE",
            message: `Chỉ có thể hủy đơn trước giờ bắt đầu tối thiểu ${MIN_CANCEL_LEAD_HOURS} giờ.`
          });
        }
      }

      const newPaymentStatus = booking.payment_status === "paid"
        ? "refunded"
        : booking.payment_status;

      await connection.execute(
        `UPDATE bookings
        SET booking_status = 'cancelled',
            payment_status = ?
        WHERE booking_id = ? AND user_id = ?`,
        [newPaymentStatus, bookingId, userId]
      );

      // Đồng bộ hủy giao dịch thanh toán đang pending (nếu bảng payment_transactions tồn tại)
      if (booking.payment_status === "unpaid") {
        try {
          await connection.execute(
            `UPDATE payment_transactions
            SET transaction_status = 'cancelled'
            WHERE booking_id = ? AND transaction_status = 'pending'`,
            [bookingId]
          );
        } catch (txErr) {
          if (txErr.code !== "ER_NO_SUCH_TABLE") {
            throw txErr;
          }
        }
      }

      await connection.commit();

      return res.status(200).json({
        success: true,
        message: "Đã hủy đơn đặt trải nghiệm thành công.",
        data: {
          booking_id: bookingId,
          booking_code: formatBookingCode(bookingId),
          booking_status: "cancelled",
          payment_status: newPaymentStatus
        }
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (_) {
          // Preserve the original error.
        }
      }

      return sendDatabaseError(res, error, "MY_EXPERIENCE_CANCEL_FAILED");
    } finally {
      if (connection) connection.release();
    }
  }

  return {
    getMyExperiences,
    getMyExperienceDetail,
    cancelMyExperience
  };
}

const defaultController = createMyExperienceController();

module.exports = {
  ...defaultController,
  createMyExperienceController,
  parsePositiveInteger
};
