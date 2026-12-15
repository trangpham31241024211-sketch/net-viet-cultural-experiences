
const VALID_BOOKING_STATUSES = new Set([
  "pending",
  "confirmed",
  "completed",
  "cancelled",
]);

const VALID_PAYMENT_STATUSES = new Set([
  "unpaid",
  "paid",
  "refunded",
]);

function getDatabase(pool) {
  return pool || require("../config/database");
}

function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function formatBookingCode(bookingId) {
  return `NV${String(bookingId).padStart(5, "0")}`;
}

function handleError(res, error, operation) {
  console.error(operation, error.code || error.message);

  if (
    [
      "ECONNREFUSED",
      "ENOTFOUND",
      "ETIMEDOUT",
      "PROTOCOL_CONNECTION_LOST",
    ].includes(error.code)
  ) {
    return res.status(503).json({
      success: false,
      code: "DATABASE_UNAVAILABLE",
      message: "Dịch vụ dữ liệu hiện chưa khả dụng.",
    });
  }

  return res.status(500).json({
    success: false,
    code: "ADMIN_BOOKING_FAILED",
    message: "Không thể xử lý yêu cầu booking.",
  });
}

function createAdminBookingController(dependencies = {}) {
  const pool = dependencies.pool;

  // 1. GET /api/admin/bookings
  async function getAdminBookings(req, res) {
    try {
      const db = getDatabase(pool);

      const tab = typeof req.query.tab === "string"
        ? req.query.tab.trim()
        : "all";

      const search = typeof req.query.search === "string"
        ? req.query.search.trim().toLowerCase()
        : "";

      const experienceDate = typeof req.query.experience_date === "string"
        ? req.query.experience_date.trim()
        : "";

      const expId = parsePositiveInt(req.query.experience_id);

      const paymentStatus = typeof req.query.payment_status === "string"
        ? req.query.payment_status.trim()
        : "all";

      const createdFrom = typeof req.query.created_from === "string"
        ? req.query.created_from.trim()
        : "";

      const createdTo = typeof req.query.created_to === "string"
        ? req.query.created_to.trim()
        : "";

      const region = typeof req.query.region === "string"
        ? req.query.region.trim()
        : "all";

      const statusFilter = typeof req.query.status === "string"
        ? req.query.status.trim()
        : "all";

      const sort = typeof req.query.sort === "string"
        ? req.query.sort.trim()
        : "newest";

      const page = parsePositiveInt(req.query.page) || 1;
      const limit = Math.min(
        parsePositiveInt(req.query.limit) || 8,
        50
      );

      const [bookingRows] = await db.query(
        `SELECT
          b.booking_id,
          b.user_id,
          DATE_FORMAT(b.booking_date, '%Y-%m-%d') AS created_date,
          DATE_FORMAT(b.booking_date, '%H:%i') AS created_time,
          b.total_amount,
          b.booking_status,
          b.payment_status,
          b.customer_note,
          u.full_name AS customer_name,
          u.email AS customer_email,
          u.phone AS customer_phone,
          COALESCE(m.source, 'Website Nét Việt') AS source,
          COALESCE(m.payment_method, 'Chuyển khoản') AS payment_method,
          m.transaction_code,
          m.discount_code,
          COALESCE(m.discount_amount, 0) AS discount_amount,
          m.change_request,
          m.internal_note
        FROM bookings b
        INNER JOIN users u ON u.user_id = b.user_id
        LEFT JOIN booking_admin_meta m ON m.booking_id = b.booking_id
        ORDER BY b.booking_id DESC`
      );

      const detailsByBooking = {};

      if (bookingRows.length > 0) {
        const ids = bookingRows.map((row) => row.booking_id);

        const [detailRows] = await db.query(
          `SELECT
            bd.booking_detail_id,
            bd.booking_id,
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
            COALESCE(NULLIF(l.address, ''), l.location_name) AS location,
            r.region_name,
            TIME_FORMAT(es.start_time, '%H:%i') AS start_time,
            TIME_FORMAT(es.end_time, '%H:%i') AS end_time,
            bdt.slot_label,
            COALESCE(bdt.item_status, b.booking_status) AS item_status,
            COALESCE(bdt.attended, 0) AS attended,
            (
              SELECT ei.image_url
              FROM experience_images ei
              WHERE ei.experience_id = e.experience_id
              ORDER BY ei.is_main DESC, ei.image_id ASC
              LIMIT 1
            ) AS image_url
          FROM booking_details bd
          INNER JOIN bookings b ON b.booking_id = bd.booking_id
          INNER JOIN experiences e ON e.experience_id = bd.experience_id
          INNER JOIN locations l ON l.location_id = e.location_id
          INNER JOIN regions r ON r.region_id = l.region_id
          LEFT JOIN experience_pricing ep ON ep.price_id = bd.price_id
          LEFT JOIN experience_schedules es ON es.schedule_id = bd.schedule_id
          LEFT JOIN booking_detail_tracking bdt
            ON bdt.booking_detail_id = bd.booking_detail_id
          WHERE bd.booking_id IN (?)
          ORDER BY bd.experience_date ASC, bd.booking_detail_id ASC`,
          [ids]
        );

        for (const detail of detailRows) {
          if (!detailsByBooking[detail.booking_id]) {
            detailsByBooking[detail.booking_id] = [];
          }

          const slot = detail.slot_label ||
            (detail.start_time && detail.end_time
              ? `${detail.start_time} - ${detail.end_time}`
              : null);

          detailsByBooking[detail.booking_id].push({
            booking_detail_id: detail.booking_detail_id,
            experience_id: detail.experience_id,
            price_id: detail.price_id,
            age_group: detail.age_group,
            price_label: detail.price_label,
            experience_name: detail.experience_name,
            location: detail.location,
            region_name: detail.region_name,
            image_url: detail.image_url,
            experience_date: detail.experience_date,
            slot,
            quantity: Number(detail.quantity),
            unit_price: Number(detail.unit_price),
            subtotal: Number(detail.subtotal),
            item_status: detail.item_status,
            attended: Number(detail.attended) === 1,
          });
        }
      }

      const enriched = bookingRows.map((booking) => {
        const items = detailsByBooking[booking.booking_id] || [];

        const activeItems = items.filter(
          (item) => item.item_status !== "cancelled"
        );

        const totalGuests = activeItems.reduce(
          (sum, item) => sum + item.quantity,
          0
        );

        return {
          booking_id: booking.booking_id,
          booking_code: formatBookingCode(booking.booking_id),
          created_date: booking.created_date,
          created_time: booking.created_time,
          source: booking.source,
          customer: {
            user_id: booking.user_id,
            full_name: booking.customer_name,
            email: booking.customer_email,
            phone: booking.customer_phone || "",
            note: booking.customer_note || "",
          },
          region: items[0]?.region_name || null,
          booking_status: booking.booking_status,
          payment_status: booking.payment_status,
          payment_method: booking.payment_method,
          transaction_code: booking.transaction_code,
          discount_code: booking.discount_code,
          discount_amount: Number(booking.discount_amount || 0),
          change_request: booking.change_request,
          internal_note: booking.internal_note || "",
          total_amount: Number(booking.total_amount || 0),
          total_guests: totalGuests,
          items_count: items.length,
          items,
        };
      });

      // KPI và tab counts tính trên toàn bộ booking,
      // không bị ảnh hưởng bởi bộ lọc đang chọn.
      const counts = {
        all: enriched.length,
        pending: enriched.filter(
          (item) => item.booking_status === "pending"
        ).length,
        confirmed: enriched.filter(
          (item) => item.booking_status === "confirmed"
        ).length,
        completed: enriched.filter(
          (item) => item.booking_status === "completed"
        ).length,
        cancelled: enriched.filter(
          (item) => item.booking_status === "cancelled"
        ).length,
        change_request: enriched.filter(
          (item) => Boolean(item.change_request)
        ).length,
      };

      const kpis = {
        total_bookings: counts.all,
        pending_bookings: counts.pending,
        upcoming_bookings: counts.pending + counts.confirmed,
        change_requests: counts.change_request,
      };

      if (
        !["all", "pending", "confirmed", "completed", "cancelled", "change_request"].includes(tab)
      ) {
        return res.status(400).json({
          success: false,
          code: "INVALID_TAB",
          message: "Tab lọc không hợp lệ.",
        });
      }

      if (
        paymentStatus !== "all" &&
        !VALID_PAYMENT_STATUSES.has(paymentStatus)
      ) {
        return res.status(400).json({
          success: false,
          code: "INVALID_PAYMENT_STATUS",
          message: "Trạng thái thanh toán không hợp lệ.",
        });
      }

      if (
        statusFilter !== "all" &&
        !VALID_BOOKING_STATUSES.has(statusFilter)
      ) {
        return res.status(400).json({
          success: false,
          code: "INVALID_BOOKING_STATUS",
          message: "Trạng thái booking không hợp lệ.",
        });
      }

      const filtered = enriched.filter((booking) => {
        if (search) {
          const haystack = [
            booking.booking_code,
            booking.customer.full_name,
            booking.customer.email,
            booking.customer.phone,
          ].join(" ").toLowerCase();

          if (!haystack.includes(search)) return false;
        }

        if (
          experienceDate &&
          !booking.items.some(
            (item) => item.experience_date === experienceDate
          )
        ) return false;

        if (
          expId &&
          !booking.items.some((item) => item.experience_id === expId)
        ) return false;

        if (
          paymentStatus !== "all" &&
          booking.payment_status !== paymentStatus
        ) return false;

        if (createdFrom && booking.created_date < createdFrom) {
          return false;
        }

        if (createdTo && booking.created_date > createdTo) {
          return false;
        }

        if (
          region !== "all" &&
          !booking.items.some((item) => item.region_name === region)
        ) return false;

        if (
          statusFilter !== "all" &&
          booking.booking_status !== statusFilter
        ) return false;

        if (tab === "change_request") {
          return Boolean(booking.change_request);
        }

        if (tab !== "all" && booking.booking_status !== tab) {
          return false;
        }

        return true;
      });

      filtered.sort((a, b) => {
        if (sort === "oldest") return a.booking_id - b.booking_id;
        if (sort === "amount_desc") {
          return b.total_amount - a.total_amount;
        }
        return b.booking_id - a.booking_id;
      });

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);
      const offset = (safePage - 1) * limit;

      return res.status(200).json({
        success: true,
        data: {
          kpis,
          counts,
          pagination: {
            page: safePage,
            limit,
            total,
            total_pages: totalPages,
          },
          items: filtered.slice(offset, offset + limit),
        },
      });
    } catch (error) {
      return handleError(res, error, "ADMIN_BOOKINGS_LIST_FAILED");
    }
  }


  // 2. GET /api/admin/bookings/:bookingId
  async function getAdminBookingDetail(req, res) {
    const bookingId = parsePositiveInt(req.params.bookingId);

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        code: "INVALID_BOOKING_ID",
        message: "Mã booking không hợp lệ.",
      });
    }

    try {
      const db = getDatabase(pool);

      const [rows] = await db.query(
        `SELECT
          b.booking_id,
          b.user_id,
          DATE_FORMAT(b.booking_date, '%Y-%m-%d') AS created_date,
          DATE_FORMAT(b.booking_date, '%H:%i') AS created_time,
          b.total_amount,
          b.booking_status,
          b.payment_status,
          b.customer_note,
          u.full_name AS customer_name,
          u.email AS customer_email,
          u.phone AS customer_phone,
          COALESCE(m.source, 'Website Nét Việt') AS source,
          COALESCE(m.payment_method, 'Chuyển khoản') AS payment_method,
          m.transaction_code,
          m.discount_code,
          COALESCE(m.discount_amount, 0) AS discount_amount,
          m.change_request,
          m.internal_note
        FROM bookings b
        INNER JOIN users u ON u.user_id = b.user_id
        LEFT JOIN booking_admin_meta m ON m.booking_id = b.booking_id
        WHERE b.booking_id = ?
        LIMIT 1`,
        [bookingId]
      );

      if (!rows.length) {
        return res.status(404).json({
          success: false,
          code: "BOOKING_NOT_FOUND",
          message: "Không tìm thấy booking.",
        });
      }

      const booking = rows[0];

      const [itemRows] = await db.query(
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
          COALESCE(NULLIF(l.address, ''), l.location_name) AS location,
          e.capacity_note,
          TIME_FORMAT(es.start_time, '%H:%i') AS start_time,
          TIME_FORMAT(es.end_time, '%H:%i') AS end_time,
          bdt.slot_label,
          COALESCE(bdt.item_status, b.booking_status) AS item_status,
          COALESCE(bdt.attended, 0) AS attended,
          (
            SELECT ei.image_url
            FROM experience_images ei
            WHERE ei.experience_id = e.experience_id
            ORDER BY ei.is_main DESC, ei.image_id ASC
            LIMIT 1
          ) AS image_url,
          (
            SELECT COALESCE(SUM(bd2.quantity), 0)
            FROM booking_details bd2
            INNER JOIN bookings b2 ON b2.booking_id = bd2.booking_id
            LEFT JOIN booking_detail_tracking bdt2
              ON bdt2.booking_detail_id = bd2.booking_detail_id
            WHERE bd2.experience_id = bd.experience_id
              AND bd2.experience_date = bd.experience_date
              AND (
                bd.schedule_id IS NULL
                OR bd2.schedule_id = bd.schedule_id
              )
              AND b2.booking_status <> 'cancelled'
              AND COALESCE(bdt2.item_status, b2.booking_status) <> 'cancelled'
          ) AS booked_in_slot
        FROM booking_details bd
        INNER JOIN bookings b ON b.booking_id = bd.booking_id
        INNER JOIN experiences e ON e.experience_id = bd.experience_id
        INNER JOIN locations l ON l.location_id = e.location_id
        LEFT JOIN experience_pricing ep ON ep.price_id = bd.price_id
        LEFT JOIN experience_schedules es ON es.schedule_id = bd.schedule_id
        LEFT JOIN booking_detail_tracking bdt
          ON bdt.booking_detail_id = bd.booking_detail_id
        WHERE bd.booking_id = ?
        ORDER BY bd.booking_detail_id ASC`,
        [bookingId]
      );

      const [logRows] = await db.query(
        `SELECT
          log_id,
          action_title,
          actor_name,
          DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') AS created_at
        FROM booking_logs
        WHERE booking_id = ?
        ORDER BY log_id DESC`,
        [bookingId]
      );

      const items = itemRows.map((item) => ({
        booking_detail_id: item.booking_detail_id,
        experience_id: item.experience_id,
        price_id: item.price_id,
        age_group: item.age_group,
        price_label: item.price_label,
        schedule_id: item.schedule_id,
        experience_name: item.experience_name,
        location: item.location,
        image_url: item.image_url,
        experience_date: item.experience_date,
        slot: item.slot_label ||
          (item.start_time && item.end_time
            ? `${item.start_time} - ${item.end_time}`
            : null),
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: Number(item.subtotal),
        item_status: item.item_status,
        attended: Number(item.attended) === 1,
        capacity_note: item.capacity_note || null,
        booked_in_slot: Number(item.booked_in_slot || 0),
        cap_in_slot: null,
        available_in_slot: null,
      }));

      const activeItems = items.filter(
        (item) => item.item_status !== "cancelled"
      );

      const subtotalItems = activeItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );

      const totalGuests = activeItems.reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      return res.status(200).json({
        success: true,
        data: {
          booking_id: booking.booking_id,
          booking_code: formatBookingCode(booking.booking_id),
          created_date: booking.created_date,
          created_time: booking.created_time,
          source: booking.source,
          booking_status: booking.booking_status,
          payment_status: booking.payment_status,
          payment_method: booking.payment_method,
          transaction_code: booking.transaction_code,
          discount_code: booking.discount_code,
          discount_amount: Number(booking.discount_amount || 0),
          subtotal_amount: subtotalItems,
          total_amount: Number(booking.total_amount || 0),
          total_guests: totalGuests,
          change_request: booking.change_request,
          internal_note: booking.internal_note || "",
          customer: {
            user_id: booking.user_id,
            full_name: booking.customer_name,
            phone: booking.customer_phone || "",
            email: booking.customer_email,
            note: booking.customer_note || "",
          },
          items,
          history: logRows,
        },
      });
    } catch (error) {
      return handleError(res, error, "ADMIN_BOOKING_DETAIL_FAILED");
    }
  }


  // 3. POST /api/admin/bookings
  async function createAdminBooking(req, res) {
    const {
      customer_name,
      customer_phone,
      customer_email,
      experience_id,
      experience_date,
      schedule_id,
      slot_label,
      guests,
      price_items,
      payment_status = "unpaid",
      customer_note = "",
    } = req.body;

    const experienceId = parsePositiveInt(experience_id);
    const scheduleId = schedule_id
      ? parsePositiveInt(schedule_id)
      : null;
    const hasPriceItems = price_items !== undefined;
    const parsedPriceItems = Array.isArray(price_items)
      ? price_items.map((item) => ({
          priceId: parsePositiveInt(item?.price_id),
          quantity: parsePositiveInt(item?.quantity),
        }))
      : [];
    const guestCount = hasPriceItems
      ? parsedPriceItems.reduce((sum, item) => sum + (item.quantity || 0), 0)
      : parsePositiveInt(guests);

    const validDate =
      typeof experience_date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(experience_date) &&
      !Number.isNaN(Date.parse(`${experience_date}T00:00:00Z`)) &&
      new Date(`${experience_date}T00:00:00Z`)
        .toISOString()
        .slice(0, 10) === experience_date;

    const validPaymentStatuses = ["unpaid", "paid", "refunded"];

    if (
      typeof customer_name !== "string" ||
      !customer_name.trim() ||
      typeof customer_phone !== "string" ||
      !customer_phone.trim() ||
      !experienceId ||
      !guestCount ||
      (hasPriceItems &&
        (!Array.isArray(price_items) ||
          parsedPriceItems.length === 0 ||
          parsedPriceItems.some((item) => !item.priceId || !item.quantity))) ||
      !validDate ||
      !validPaymentStatuses.includes(payment_status) ||
      (schedule_id && !scheduleId) ||
      (slot_label !== undefined &&
        (typeof slot_label !== "string" || slot_label.length > 50)) ||
      (customer_email &&
        (typeof customer_email !== "string" ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email.trim())))
    ) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message:
          "Vui lòng nhập đầy đủ và hợp lệ tên khách, SĐT, trải nghiệm, ngày tham gia và số khách.",
      });
    }

    let connection;

    try {
      const db = getDatabase(pool);
      connection = await db.getConnection();
      await connection.beginTransaction();

      const bcrypt = dependencies.bcrypt || require("bcryptjs");
      const crypto = require("crypto");

      // Kiểm tra trải nghiệm
      const [experienceRows] = await connection.query(
        `SELECT experience_id, experience_name
         FROM experiences
         WHERE experience_id = ?
         LIMIT 1`,
        [experienceId]
      );

      if (!experienceRows.length) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          code: "EXPERIENCE_NOT_FOUND",
          message: "Không tìm thấy trải nghiệm.",
        });
      }

      // Kiểm tra lịch nếu người dùng có chọn
      let resolvedSlotLabel = slot_label?.trim() || null;

      if (scheduleId) {
        const [scheduleRows] = await connection.query(
          `SELECT schedule_id, start_time, end_time
           FROM experience_schedules
           WHERE schedule_id = ? AND experience_id = ?
           LIMIT 1`,
          [scheduleId, experienceId]
        );

        if (!scheduleRows.length) {
          await connection.rollback();
          return res.status(400).json({
            success: false,
            code: "INVALID_SCHEDULE",
            message: "Lịch tham gia không thuộc trải nghiệm đã chọn.",
          });
        }

        const schedule = scheduleRows[0];

        if (
          !resolvedSlotLabel &&
          schedule.start_time &&
          schedule.end_time
        ) {
          const start = String(schedule.start_time).slice(0, 5);
          const end = String(schedule.end_time).slice(0, 5);
          resolvedSlotLabel = `${start} - ${end}`;
        }
      }

      let bookingPriceItems;
      if (hasPriceItems) {
        bookingPriceItems = [];
        for (const item of parsedPriceItems) {
          const [priceRows] = await connection.query(
            `SELECT price_id, price_from, price_to
             FROM experience_pricing
             WHERE price_id = ?
               AND experience_id = ?
               AND (effective_from IS NULL OR effective_from <= ?)
               AND (effective_to IS NULL OR effective_to >= ?)
             LIMIT 1`,
            [item.priceId, experienceId, experience_date, experience_date]
          );
          if (!priceRows.length) {
            await connection.rollback();
            return res.status(400).json({
              success: false,
              code: "INVALID_PRICE_SELECTION",
              message: "Một mức giá đã chọn không thuộc trải nghiệm hoặc không còn hiệu lực.",
            });
          }
          const unitPrice = Number(priceRows[0].price_from);
          if (
            !Number.isFinite(unitPrice) ||
            unitPrice < 0 ||
            unitPrice !== Number(priceRows[0].price_to)
          ) {
            await connection.rollback();
            return res.status(400).json({
              success: false,
              code: "PRICE_SELECTION_REQUIRED",
              message: "Vui lòng chọn mức giá có số tiền cố định.",
            });
          }
          bookingPriceItems.push({
            priceId: priceRows[0].price_id,
            quantity: item.quantity,
            unitPrice,
            subtotal: unitPrice * item.quantity,
          });
        }
      } else {
        const [priceRows] = await connection.query(
          `SELECT price_id, price_from, price_to
           FROM experience_pricing
           WHERE experience_id = ?
             AND is_default = 1
             AND (effective_from IS NULL OR effective_from <= ?)
             AND (effective_to IS NULL OR effective_to >= ?)
           ORDER BY effective_from DESC, price_id DESC
           LIMIT 2`,
          [experienceId, experience_date, experience_date]
        );
        if (!priceRows.length) {
          await connection.rollback();
          return res.status(404).json({
            success: false,
            code: "EXPERIENCE_PRICE_NOT_FOUND",
            message: "Không tìm thấy mức giá phù hợp cho trải nghiệm.",
          });
        }
        if (
          priceRows.length !== 1 ||
          Number(priceRows[0].price_from) !== Number(priceRows[0].price_to)
        ) {
          await connection.rollback();
          return res.status(400).json({
            success: false,
            code: "PRICE_SELECTION_REQUIRED",
            message: "Vui lòng chọn một mức giá cụ thể cho trải nghiệm.",
          });
        }
        const unitPrice = Number(priceRows[0].price_from);
        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
          throw new Error("Invalid experience price.");
        }
        bookingPriceItems = [{
          priceId: priceRows[0].price_id,
          quantity: guestCount,
          unitPrice,
          subtotal: unitPrice * guestCount,
        }];
      }

      const totalAmount = bookingPriceItems.reduce((sum, item) => sum + item.subtotal, 0);

      // Tìm hoặc tạo tài khoản khách hàng
      let userId;
      const normalizedEmail = customer_email
        ? customer_email.trim().toLowerCase()
        : null;

      if (normalizedEmail) {
        const [userRows] = await connection.query(
          `SELECT user_id, role, account_status
           FROM users
           WHERE email = ?
           LIMIT 1`,
          [normalizedEmail]
        );

        if (userRows.length) {
          const existingUser = userRows[0];

          if (
            existingUser.role !== "customer" ||
            existingUser.account_status !== "active"
          ) {
            await connection.rollback();
            return res.status(409).json({
              success: false,
              code: "CUSTOMER_ACCOUNT_UNAVAILABLE",
              message: "Tài khoản khách hàng hiện không khả dụng.",
            });
          }

          userId = existingUser.user_id;
        }
      }

      if (!userId) {
        const email =
          normalizedEmail ||
          `guest.${crypto.randomBytes(12).toString("hex")}@netviet.local`;

        const temporaryPassword = crypto.randomBytes(24).toString("hex");
        const passwordHash = await bcrypt.hash(temporaryPassword, 12);

        const [userResult] = await connection.query(
          `INSERT INTO users
            (full_name, email, phone, password_hash, role, account_status)
           VALUES (?, ?, ?, ?, 'customer', 'active')`,
          [
            customer_name.trim(),
            email,
            customer_phone.trim(),
            passwordHash,
          ]
        );

        userId = userResult.insertId;
      }

      // Tạo booking
      const [bookingResult] = await connection.query(
        `INSERT INTO bookings
          (user_id, booking_date, total_amount, booking_status,
           payment_status, customer_note)
         VALUES (?, NOW(), ?, 'confirmed', ?, ?)`,
        [
          userId,
          totalAmount,
          payment_status,
          customer_note || null,
        ]
      );

      const bookingId = bookingResult.insertId;

      // Lưu mỗi mức giá đã chọn thành một dòng booking riêng.
      for (const item of bookingPriceItems) {
        const [detailResult] = await connection.query(
          `INSERT INTO booking_details
            (booking_id, experience_id, price_id, schedule_id, experience_date,
             quantity, unit_price, subtotal)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            bookingId,
            experienceId,
            item.priceId,
            scheduleId,
            experience_date,
            item.quantity,
            item.unitPrice,
            item.subtotal,
          ]
        );

        await connection.query(
          `INSERT INTO booking_detail_tracking
            (booking_detail_id, item_status, attended, slot_label)
           VALUES (?, 'confirmed', 0, ?)`,
          [detailResult.insertId, resolvedSlotLabel]
        );
      }

      // Lưu metadata quản trị
      await connection.query(
        `INSERT INTO booking_admin_meta
          (booking_id, source, payment_method)
         VALUES (?, 'Admin tạo thủ công', 'Chưa ghi nhận')`,
        [bookingId]
      );

      // Ghi lịch sử thao tác
      await connection.query(
        `INSERT INTO booking_logs
          (booking_id, action_title, actor_name)
         VALUES (?, 'Tạo booking thủ công', ?)`,
        [
          bookingId,
          req.user?.full_name || "Admin",
        ]
      );

      await connection.commit();

      return res.status(201).json({
        success: true,
        message: "Tạo booking thủ công thành công.",
        data: {
          booking_id: bookingId,
          booking_code: formatBookingCode(bookingId),
          booking_status: "confirmed",
          payment_status,
          total_amount: totalAmount,
        },
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          // Giữ lỗi gốc để xử lý bên dưới
        }
      }

      return handleError(res, error, "ADMIN_BOOKING_CREATE_FAILED");
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }


  // 4. PATCH /api/admin/bookings/:bookingId/status
  async function updateAdminBookingStatus(req, res) {
    const bookingId = parsePositiveInt(req.params.bookingId);
    const { booking_status, resolve_change_request = false } = req.body;

    if (
      !bookingId ||
      !VALID_BOOKING_STATUSES.has(booking_status) ||
      typeof resolve_change_request !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Thông tin trạng thái booking không hợp lệ.",
      });
    }

    let connection;

    try {
      const db = getDatabase(pool);
      connection = await db.getConnection();
      await connection.beginTransaction();

      const [bookingRows] = await connection.query(
        `SELECT booking_id, booking_status
         FROM bookings
         WHERE booking_id = ?
         LIMIT 1
         FOR UPDATE`,
        [bookingId]
      );

      if (!bookingRows.length) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          code: "BOOKING_NOT_FOUND",
          message: "Không tìm thấy booking.",
        });
      }

      const previousStatus = bookingRows[0].booking_status;
      if (booking_status === "cancelled") {
  await connection.query(
    `UPDATE user_vouchers
     SET status = 'available',
         used_at = NULL,
         booking_id = NULL
     WHERE booking_id = ?
       AND status = 'reserved'`,
    [bookingId]
  );
}

      await connection.query(
        `UPDATE bookings
         SET booking_status = ?
         WHERE booking_id = ?`,
        [booking_status, bookingId]
      );

      // Đồng bộ trạng thái các item, không ghi đè item đã bị hủy riêng lẻ.
      await connection.query(
        `UPDATE booking_detail_tracking bdt
         INNER JOIN booking_details bd
           ON bd.booking_detail_id = bdt.booking_detail_id
         SET bdt.item_status = ?,
             bdt.updated_at = CURRENT_TIMESTAMP
         WHERE bd.booking_id = ?
           AND (
             ? = 'cancelled'
             OR bdt.item_status <> 'cancelled'
           )`,
        [booking_status, bookingId, booking_status]
      );

      // Nếu booking bị hủy, các item chưa có tracking cũng cần được ghi nhận.
      if (booking_status === "cancelled") {
        await connection.query(
          `INSERT INTO booking_detail_tracking
            (booking_detail_id, item_status, attended)
           SELECT bd.booking_detail_id, 'cancelled', 0
           FROM booking_details bd
           LEFT JOIN booking_detail_tracking bdt
             ON bdt.booking_detail_id = bd.booking_detail_id
           WHERE bd.booking_id = ?
             AND bdt.booking_detail_id IS NULL`,
          [bookingId]
        );
      }

      if (resolve_change_request) {
        await connection.query(
          `INSERT INTO booking_admin_meta
            (booking_id, change_request)
           VALUES (?, NULL)
           ON DUPLICATE KEY UPDATE
             change_request = NULL`,
          [bookingId]
        );
      }

      const actionTitle =
        `Cập nhật trạng thái booking: ${previousStatus} → ${booking_status}`;

      await connection.query(
        `INSERT INTO booking_logs
          (booking_id, action_title, actor_name)
         VALUES (?, ?, ?)`,
        [
          bookingId,
          resolve_change_request
            ? `${actionTitle}; đã xử lý yêu cầu thay đổi`
            : actionTitle,
          req.user?.full_name || "Admin",
        ]
      );

      await connection.commit();

      return res.status(200).json({
        success: true,
        message: "Cập nhật trạng thái booking thành công.",
        data: {
          booking_id: bookingId,
          previous_status: previousStatus,
          booking_status,
          change_request_resolved: resolve_change_request,
        },
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          // Giữ lỗi gốc.
        }
      }

      return handleError(
        res,
        error,
        "ADMIN_BOOKING_STATUS_UPDATE_FAILED"
      );
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }


  // 5. PATCH /api/admin/bookings/:bookingId/note
  async function updateAdminBookingNote(req, res) {
    const bookingId = parsePositiveInt(req.params.bookingId);
    const { internal_note } = req.body;

    if (
      !bookingId ||
      typeof internal_note !== "string" ||
      internal_note.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Ghi chú không hợp lệ hoặc vượt quá 2000 ký tự.",
      });
    }

    let connection;

    try {
      const db = getDatabase(pool);
      connection = await db.getConnection();
      await connection.beginTransaction();

      const [bookingRows] = await connection.query(
        `SELECT booking_id
         FROM bookings
         WHERE booking_id = ?
         LIMIT 1`,
        [bookingId]
      );

      if (!bookingRows.length) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          code: "BOOKING_NOT_FOUND",
          message: "Không tìm thấy booking.",
        });
      }

      await connection.query(
        `INSERT INTO booking_admin_meta
          (booking_id, internal_note)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE
           internal_note = VALUES(internal_note)`,
        [bookingId, internal_note.trim() || null]
      );

      await connection.query(
        `INSERT INTO booking_logs
          (booking_id, action_title, actor_name)
         VALUES (?, ?, ?)`,
        [
          bookingId,
          internal_note.trim()
            ? "Cập nhật ghi chú nội bộ"
            : "Xóa ghi chú nội bộ",
          req.user?.full_name || "Admin",
        ]
      );

      await connection.commit();

      return res.status(200).json({
        success: true,
        message: "Cập nhật ghi chú nội bộ thành công.",
        data: {
          booking_id: bookingId,
          internal_note: internal_note.trim(),
        },
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          // Giữ lỗi gốc.
        }
      }

      return handleError(
        res,
        error,
        "ADMIN_BOOKING_NOTE_UPDATE_FAILED"
      );
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }


  // 6. PATCH /api/admin/bookings/:bookingId/items/:detailId
  async function updateAdminBookingItem(req, res) {
    const bookingId = parsePositiveInt(req.params.bookingId);
    const detailId = parsePositiveInt(req.params.detailId);

    const {
      action,
      experience_date,
      slot_label,
      attended,
    } = req.body;

    const validDate =
      typeof experience_date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(experience_date) &&
      !Number.isNaN(Date.parse(`${experience_date}T00:00:00Z`)) &&
      new Date(`${experience_date}T00:00:00Z`)
        .toISOString()
        .slice(0, 10) === experience_date;

    if (
      !bookingId ||
      !detailId ||
      !["reschedule", "toggle_attended", "cancel"].includes(action)
    ) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Thông tin thao tác không hợp lệ.",
      });
    }

    if (
      action === "reschedule" &&
      (
        !validDate ||
        (slot_label !== undefined &&
          (typeof slot_label !== "string" || slot_label.length > 50))
      )
    ) {
      return res.status(400).json({
        success: false,
        code: "INVALID_RESCHEDULE_DATA",
        message: "Ngày tham gia hoặc khung giờ không hợp lệ.",
      });
    }

    if (
      action === "toggle_attended" &&
      attended !== undefined &&
      typeof attended !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        code: "INVALID_ATTENDED_VALUE",
        message: "Trạng thái tham gia phải là true hoặc false.",
      });
    }

    let connection;

    try {
      const db = getDatabase(pool);
      connection = await db.getConnection();
      await connection.beginTransaction();

      const [itemRows] = await connection.query(
        `SELECT
           bd.booking_detail_id,
           bd.booking_id,
           bd.experience_date,
           bd.quantity,
           bd.unit_price,
           b.booking_status,
           COALESCE(bdt.item_status, b.booking_status) AS item_status,
           COALESCE(bdt.attended, 0) AS attended,
           bdt.slot_label
         FROM booking_details bd
         INNER JOIN bookings b ON b.booking_id = bd.booking_id
         LEFT JOIN booking_detail_tracking bdt
           ON bdt.booking_detail_id = bd.booking_detail_id
         WHERE bd.booking_id = ?
           AND bd.booking_detail_id = ?
         LIMIT 1
         FOR UPDATE`,
        [bookingId, detailId]
      );

      if (!itemRows.length) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          code: "BOOKING_ITEM_NOT_FOUND",
          message: "Không tìm thấy trải nghiệm trong booking.",
        });
      }

      const item = itemRows[0];

      if (item.item_status === "cancelled" && action !== "cancel") {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          code: "ITEM_ALREADY_CANCELLED",
          message: "Trải nghiệm này đã bị hủy.",
        });
      }

      if (action === "reschedule") {
        await connection.query(
          `UPDATE booking_details
           SET experience_date = ?
           WHERE booking_detail_id = ?`,
          [experience_date, detailId]
        );

        await connection.query(
          `INSERT INTO booking_detail_tracking
            (booking_detail_id, item_status, attended, slot_label)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             slot_label = VALUES(slot_label),
             updated_at = CURRENT_TIMESTAMP`,
          [
            detailId,
            item.item_status,
            Number(item.attended),
            slot_label === undefined
  ? item.slot_label || null
  : slot_label.trim() || null,
          ]
        );
      }

      if (action === "toggle_attended") {
        const nextAttended =
          attended === undefined
            ? Number(item.attended) !== 1
            : attended;

        await connection.query(
          `INSERT INTO booking_detail_tracking
            (booking_detail_id, item_status, attended, slot_label)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             attended = VALUES(attended),
             updated_at = CURRENT_TIMESTAMP`,
          [
            detailId,
            item.item_status,
            nextAttended ? 1 : 0,
            item.slot_label || null,
          ]
        );
      }

      if (action === "cancel") {
        await connection.query(
          `INSERT INTO booking_detail_tracking
            (booking_detail_id, item_status, attended, slot_label)
           VALUES (?, 'cancelled', 0, ?)
           ON DUPLICATE KEY UPDATE
             item_status = 'cancelled',
             attended = 0,
             updated_at = CURRENT_TIMESTAMP`,
          [detailId, item.slot_label || null]
        );

        // Tính lại tổng tiền từ các item chưa bị hủy.
        const [totalRows] = await connection.query(
          `SELECT COALESCE(SUM(
             CASE
               WHEN COALESCE(bdt.item_status, b.booking_status) <> 'cancelled'
               THEN bd.subtotal
               ELSE 0
             END
           ), 0) AS total_amount,
           SUM(
             CASE
               WHEN COALESCE(bdt.item_status, b.booking_status) <> 'cancelled'
               THEN 1
               ELSE 0
             END
           ) AS active_items
           FROM booking_details bd
           INNER JOIN bookings b ON b.booking_id = bd.booking_id
           LEFT JOIN booking_detail_tracking bdt
             ON bdt.booking_detail_id = bd.booking_detail_id
           WHERE bd.booking_id = ?`,
          [bookingId]
        );

        const newTotal = Number(totalRows[0].total_amount || 0);
        const activeItems = Number(totalRows[0].active_items || 0);

        await connection.query(
          `UPDATE bookings
           SET total_amount = ?,
               booking_status = CASE
                 WHEN ? = 0 THEN 'cancelled'
                 ELSE booking_status
               END
           WHERE booking_id = ?`,
          [newTotal, activeItems, bookingId]
        );
      }

      const actionTitles = {
        reschedule: "Thay đổi lịch trải nghiệm",
        toggle_attended: "Cập nhật trạng thái tham gia",
        cancel: "Hủy trải nghiệm trong booking",
      };

      await connection.query(
        `INSERT INTO booking_logs
          (booking_id, action_title, actor_name)
         VALUES (?, ?, ?)`,
        [
          bookingId,
          actionTitles[action],
          req.user?.full_name || "Admin",
        ]
      );

      await connection.commit();

      return res.status(200).json({
        success: true,
        message: "Cập nhật trải nghiệm trong booking thành công.",
        data: {
          booking_id: bookingId,
          booking_detail_id: detailId,
          action,
        },
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          // Giữ lỗi gốc.
        }
      }

      return handleError(
        res,
        error,
        "ADMIN_BOOKING_ITEM_UPDATE_FAILED"
      );
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }


  // 7. POST /api/admin/bookings/:bookingId/resend-confirmation
  async function resendAdminBookingConfirmation(req, res) {
    const bookingId = parsePositiveInt(req.params.bookingId);

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        code: "INVALID_BOOKING_ID",
        message: "Mã booking không hợp lệ.",
      });
    }

    try {
      const db = getDatabase(pool);

      const [bookingRows] = await db.query(
        `SELECT
           b.booking_id,
           u.email,
           u.full_name
         FROM bookings b
         INNER JOIN users u ON u.user_id = b.user_id
         WHERE b.booking_id = ?
         LIMIT 1`,
        [bookingId]
      );

      if (!bookingRows.length) {
        return res.status(404).json({
          success: false,
          code: "BOOKING_NOT_FOUND",
          message: "Không tìm thấy booking.",
        });
      }

      const booking = bookingRows[0];

      await db.query(
        `INSERT INTO booking_logs
          (booking_id, action_title, actor_name)
         VALUES (?, ?, ?)`,
        [
          bookingId,
          `Ghi nhận yêu cầu gửi lại xác nhận cho ${booking.email}`,
          req.user?.full_name || "Admin",
        ]
      );

      return res.status(200).json({
        success: true,
        message: "Đã ghi nhận yêu cầu gửi lại xác nhận.",
        data: {
          booking_id: booking.booking_id,
          customer_name: booking.full_name,
          customer_email: booking.email,
          email_sent: false,
          note: "Hệ thống hiện chỉ ghi nhận lịch sử, chưa tích hợp gửi email thật.",
        },
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "ADMIN_BOOKING_RESEND_CONFIRMATION_FAILED"
      );
    }
  }

  return {
    getAdminBookings,
    getAdminBookingDetail,
    createAdminBooking,
    updateAdminBookingStatus,
    updateAdminBookingNote,
    updateAdminBookingItem,
    resendAdminBookingConfirmation,
  };
}

module.exports = { createAdminBookingController };
