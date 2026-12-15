const VALID_STATUSES = new Set([
  "active",
  "upcoming",
  "paused",
  "expired",
]);

const VALID_DISCOUNT_TYPES = new Set([
  "percent",
  "fixed",
]);

function getDatabase(pool) {
  return pool || require("../config/database");
}

function parsePositiveInt(value) {
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function parseBoolean(value, defaultValue = false) {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  return value === true || value === 1 ||
    value === "1" || value === "true";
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
    code: "ADMIN_VOUCHER_FAILED",
    message: "Không thể xử lý yêu cầu voucher.",
  });
}

function resolveVoucherStatus(voucher) {
  if (voucher.expires_at && new Date(voucher.expires_at) < new Date()) {
    return "expired";
  }

  if (!voucher.is_active || voucher.status === "paused") {
    return "paused";
  }

  if (voucher.start_at && new Date(voucher.start_at) > new Date()) {
    return "upcoming";
  }

  return voucher.status || "active";
}

function mapVoucher(row) {
  return {
    ...row,
    discount_value: Number(row.discount_value),
    max_discount_amount: row.max_discount_amount === null
      ? null
      : Number(row.max_discount_amount),
    min_order_amount: Number(row.min_order_amount),
    max_uses: row.max_uses === null ? null : Number(row.max_uses),
    used_count: Number(row.used_count),
    is_active: Boolean(row.is_active),
    apply_experiences: Boolean(row.apply_experiences),
    apply_journeys: Boolean(row.apply_journeys),
    status: resolveVoucherStatus(row),
  };
}

function parseRecipientEmails(value, required = false) {
  if (value === undefined || value === null || value === "") {
    if (required) {
      const error = new Error("Nhập ít nhất một email tài khoản cần nhận voucher.");
      error.status = 400;
      error.code = "VOUCHER_RECIPIENTS_REQUIRED";
      throw error;
    }
    return [];
  }

  if (!Array.isArray(value)) {
    const error = new Error("Danh sách email nhận voucher không hợp lệ.");
    error.status = 400;
    error.code = "INVALID_VOUCHER_RECIPIENTS";
    throw error;
  }

  const emails = [...new Set(
    value.map((email) => String(email).trim().toLowerCase()).filter(Boolean)
  )];
  if (
    emails.some((email) =>
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    )
  ) {
    const error = new Error("Một hoặc nhiều email nhận voucher không hợp lệ.");
    error.status = 400;
    error.code = "INVALID_VOUCHER_RECIPIENTS";
    throw error;
  }
  if (required && !emails.length) {
    const error = new Error("Nhập ít nhất một email tài khoản cần nhận voucher.");
    error.status = 400;
    error.code = "VOUCHER_RECIPIENTS_REQUIRED";
    throw error;
  }
  return emails;
}

async function findVoucherRecipientIds(connection, emails) {
  if (!emails.length) return [];

  const placeholders = emails.map(() => "?").join(", ");
  const [rows] = await connection.execute(
    `SELECT user_id, email
     FROM users
     WHERE LOWER(email) IN (${placeholders})`,
    emails
  );
  const usersByEmail = new Map(
    rows.map((row) => [String(row.email).trim().toLowerCase(), Number(row.user_id)])
  );
  const missingEmails = emails.filter((email) => !usersByEmail.has(email));
  if (missingEmails.length) {
    const error = new Error(`Không tìm thấy tài khoản với email: ${missingEmails.join(", ")}.`);
    error.status = 400;
    error.code = "VOUCHER_RECIPIENT_NOT_FOUND";
    throw error;
  }
  return [...new Set(usersByEmail.values())];
}

async function assignVoucherRecipients(connection, voucherId, userIds) {
  let assignedCount = 0;
  for (const userId of userIds) {
    const [result] = await connection.execute(
      `INSERT IGNORE INTO user_vouchers (user_id, voucher_id, status)
       VALUES (?, ?, 'available')`,
      [userId, voucherId]
    );
    assignedCount += Number(result.affectedRows || 0);
  }
  return assignedCount;
}

function createAdminVoucherController(dependencies = {}) {
  const pool = dependencies.pool;

  const selectVoucherColumns = `
    SELECT
      v.voucher_id,
      v.code,
      v.eyebrow,
      v.title,
      v.description,
      v.discount_type,
      v.discount_value,
      v.max_discount_amount,
      v.min_order_amount,
      v.max_uses,
      GREATEST(
        v.used_count,
        COALESCE((
          SELECT COUNT(*)
          FROM user_vouchers uv
          WHERE uv.voucher_id = v.voucher_id
            AND (uv.used_at IS NOT NULL OR uv.status = 'used')
        ), 0)
      ) AS used_count,
      v.status,
      v.is_active,
      v.audience,
      v.apply_experiences,
      v.apply_journeys,
      v.start_at,
      v.expires_at,
      v.created_at,
      v.updated_at
    FROM vouchers v
  `;

  // 1. GET /api/admin/vouchers
  async function getAdminVouchers(req, res) {
    try {
      const db = getDatabase(pool);

      const search = typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

      const tab = typeof req.query.tab === "string"
        ? req.query.tab.trim()
        : "all";

      const status = typeof req.query.status === "string"
        ? req.query.status.trim()
        : "all";

      const discountType = typeof req.query.discount_type === "string"
        ? req.query.discount_type.trim()
        : "all";

      const conditions = [];
      const params = [];

      if (search) {
        conditions.push("(v.code LIKE ? OR v.title LIKE ?)");
        params.push(`%${search}%`, `%${search}%`);
      }

      if (status !== "all" && VALID_STATUSES.has(status)) {
        conditions.push("v.status = ?");
        params.push(status);
      }

      if (
        discountType !== "all" &&
        VALID_DISCOUNT_TYPES.has(discountType)
      ) {
        conditions.push("v.discount_type = ?");
        params.push(discountType);
      }

      if (tab === "active") {
        conditions.push("v.status = 'active' AND v.is_active = 1");
      } else if (tab === "upcoming") {
        conditions.push("v.status = 'upcoming'");
      } else if (tab === "paused") {
        conditions.push("v.status = 'paused'");
      } else if (tab === "expired") {
        conditions.push("v.status = 'expired'");
      } else if (tab === "exhausted") {
        conditions.push(
          "v.max_uses IS NOT NULL AND v.used_count >= v.max_uses"
        );
      }

      const where = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

      const [rows] = await db.execute(
        `${selectVoucherColumns} ${where} ORDER BY v.created_at DESC`,
        params
      );

      const [countRows] = await db.execute(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'active' AND is_active = 1 THEN 1 ELSE 0 END) AS active,
          SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) AS upcoming,
          SUM(CASE WHEN status = 'paused' THEN 1 ELSE 0 END) AS paused,
          SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) AS expired,
          SUM(CASE WHEN max_uses IS NOT NULL AND used_count >= max_uses THEN 1 ELSE 0 END) AS exhausted
        FROM vouchers
      `);

      const counts = countRows[0] || {};

      return res.status(200).json({
        success: true,
        data: {
          vouchers: rows.map(mapVoucher),
          kpis: {
            total: Number(counts.total || 0),
            active: Number(counts.active || 0),
            upcoming: Number(counts.upcoming || 0),
            paused: Number(counts.paused || 0),
            expired: Number(counts.expired || 0),
            exhausted: Number(counts.exhausted || 0),
          },
          tabs: {
            all: Number(counts.total || 0),
            active: Number(counts.active || 0),
            upcoming: Number(counts.upcoming || 0),
            paused: Number(counts.paused || 0),
            expired: Number(counts.expired || 0),
          },
        },
      });
    } catch (error) {
      return handleError(res, error, "ADMIN_VOUCHERS_LIST_FAILED");
    }
  }
  function validateVoucherPayload(body, isUpdate = false) {
    const errors = [];

    const code = String(body.code || "").trim().toUpperCase();
    const title = String(body.title || "").trim();
    const eyebrow = String(body.eyebrow || "ƯU ĐÃI THÀNH VIÊN").trim();
    const description = body.description == null
      ? null
      : String(body.description).trim();

    const discountType = String(body.discount_type || "").trim();
    const discountValue = Number(body.discount_value);
    const maxDiscountAmount = body.max_discount_amount == null ||
      body.max_discount_amount === ""
      ? null
      : Number(body.max_discount_amount);

    const minOrderAmount = body.min_order_amount === undefined
      ? 0
      : Number(body.min_order_amount);

    const maxUses = body.max_uses == null || body.max_uses === ""
      ? null
      : Number(body.max_uses);

    const status = String(body.status || "active").trim();
    const audience = String(
      body.audience || "Tài khoản được chọn"
    ).trim();

    const applyExperiences = parseBoolean(body.apply_experiences, true);
    const applyJourneys = parseBoolean(body.apply_journeys, true);

    const startAt = body.start_at || null;
    const expiresAt = body.expires_at || null;

    if (!/^[A-Z0-9_-]{3,50}$/.test(code)) {
      errors.push("Mã voucher phải có 3-50 ký tự, chỉ gồm chữ in hoa, số, _ hoặc -.");
    }

    if (!title) errors.push("Tên voucher không được để trống.");
    if (!eyebrow) errors.push("Nhãn voucher không được để trống.");

    if (!VALID_DISCOUNT_TYPES.has(discountType)) {
      errors.push("Loại giảm giá không hợp lệ.");
    }

    if (
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      (discountType === "percent" && discountValue > 100)
    ) {
      errors.push("Giá trị giảm giá không hợp lệ.");
    }

    if (
      maxDiscountAmount !== null &&
      (!Number.isFinite(maxDiscountAmount) || maxDiscountAmount <= 0)
    ) {
      errors.push("Mức giảm tối đa phải lớn hơn 0.");
    }

    if (!Number.isFinite(minOrderAmount) || minOrderAmount < 0) {
      errors.push("Giá trị đơn hàng tối thiểu không hợp lệ.");
    }

    if (
      maxUses !== null &&
      (!Number.isSafeInteger(maxUses) || maxUses < 1)
    ) {
      errors.push("Số lượt sử dụng tối đa phải là số nguyên từ 1 trở lên.");
    }

    if (!VALID_STATUSES.has(status)) {
      errors.push("Trạng thái voucher không hợp lệ.");
    }

    if (!audience) errors.push("Đối tượng áp dụng không được để trống.");

    if (!applyExperiences && !applyJourneys) {
      errors.push("Voucher phải áp dụng cho ít nhất một loại sản phẩm.");
    }

    const validDate = (value) =>
      !value || (
        !Number.isNaN(new Date(value).getTime()) &&
        /^\d{4}-\d{2}-\d{2}/.test(String(value))
      );

    if (!validDate(startAt) || !validDate(expiresAt)) {
      errors.push("Ngày bắt đầu hoặc ngày hết hạn không hợp lệ.");
    }

    if (
      startAt &&
      expiresAt &&
      new Date(expiresAt) < new Date(startAt)
    ) {
      errors.push("Ngày hết hạn phải sau hoặc bằng ngày bắt đầu.");
    }

    if (!expiresAt && !isUpdate) {
      errors.push("Ngày hết hạn không được để trống.");
    }

    return {
      errors,
      data: {
        code,
        title,
        eyebrow,
        description,
        discountType,
        discountValue,
        maxDiscountAmount,
        minOrderAmount,
        maxUses,
        status,
        audience,
        applyExperiences,
        applyJourneys,
        startAt,
        expiresAt,
        isActive: status === "active" || status === "upcoming" ? 1 : 0,
      },
    };
  }

  // 2. GET /api/admin/vouchers/:voucherId
  async function getAdminVoucherDetail(req, res) {
    try {
      const db = getDatabase(pool);
      const voucherId = parsePositiveInt(req.params.voucherId);

      if (!voucherId) {
        return res.status(400).json({
          success: false,
          message: "ID voucher không hợp lệ.",
        });
      }

      const [rows] = await db.execute(
        `${selectVoucherColumns} WHERE v.voucher_id = ?`,
        [voucherId]
      );

      if (!rows.length) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy voucher.",
        });
      }

      return res.status(200).json({
        success: true,
        data: mapVoucher(rows[0]),
      });
    } catch (error) {
      return handleError(res, error, "ADMIN_VOUCHER_DETAIL_FAILED");
    }
  }

  // 3. POST /api/admin/vouchers
  async function createAdminVoucher(req, res) {
    let connection;
    try {
      const db = getDatabase(pool);
      const { errors, data } = validateVoucherPayload(req.body || {});

      if (errors.length) {
        return res.status(400).json({
          success: false,
          message: "Dữ liệu voucher không hợp lệ.",
          errors,
        });
      }

      const recipientEmails = parseRecipientEmails(
        req.body?.recipient_emails,
        true
      );
      connection = await db.getConnection();
      await connection.beginTransaction();
      const recipientIds = await findVoucherRecipientIds(connection, recipientEmails);
      const [existing] = await connection.execute(
        "SELECT voucher_id FROM vouchers WHERE code = ? LIMIT 1",
        [data.code]
      );

      if (existing.length) {
        await connection.rollback();
        return res.status(409).json({
          success: false,
          code: "VOUCHER_CODE_EXISTS",
          message: "Mã voucher đã tồn tại.",
        });
      }

      const [result] = await connection.execute(
        `INSERT INTO vouchers (
          code, eyebrow, title, description,
          discount_type, discount_value,
          max_discount_amount, min_order_amount,
          max_uses, used_count, status, is_active,
          audience, apply_experiences, apply_journeys,
          start_at, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.code,
          data.eyebrow,
          data.title,
          data.description,
          data.discountType,
          data.discountValue,
          data.maxDiscountAmount,
          data.minOrderAmount,
          data.maxUses,
          data.status,
          data.isActive,
          data.audience,
          data.applyExperiences ? 1 : 0,
          data.applyJourneys ? 1 : 0,
          data.startAt,
          data.expiresAt,
        ]
      );
      const assignedCount = await assignVoucherRecipients(
        connection,
        result.insertId,
        recipientIds
      );
      await connection.commit();

      return res.status(201).json({
        success: true,
        message: `Tạo voucher và cấp cho ${assignedCount} tài khoản thành công.`,
        data: { voucher_id: result.insertId, assigned_count: assignedCount },
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error("ADMIN_VOUCHER_CREATE_ROLLBACK_FAILED", rollbackError.code || rollbackError.message);
        }
      }
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          code: "VOUCHER_CODE_EXISTS",
          message: "Mã voucher đã tồn tại.",
        });
      }
      if (error.status) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.message,
        });
      }

      return handleError(res, error, "ADMIN_VOUCHER_CREATE_FAILED");
    } finally {
      if (connection) connection.release();
    }
  }

  // 4. PUT /api/admin/vouchers/:voucherId
  async function updateAdminVoucher(req, res) {
    let connection;
    try {
      const db = getDatabase(pool);
      const voucherId = parsePositiveInt(req.params.voucherId);

      if (!voucherId) {
        return res.status(400).json({
          success: false,
          message: "ID voucher không hợp lệ.",
        });
      }

      const { errors, data } = validateVoucherPayload(req.body || {}, true);
      const recipientEmails = parseRecipientEmails(
        req.body?.recipient_emails
      );

      if (errors.length) {
        return res.status(400).json({
          success: false,
          message: "Dữ liệu voucher không hợp lệ.",
          errors,
        });
      }

      const [currentRows] = await db.execute(
        `SELECT
          v.voucher_id,
          v.used_count,
          GREATEST(
            v.used_count,
            COALESCE((
              SELECT COUNT(*)
              FROM user_vouchers uv
              WHERE uv.voucher_id = v.voucher_id
                AND (uv.used_at IS NOT NULL OR uv.status = 'used')
            ), 0)
          ) AS actual_used_count
        FROM vouchers v
        WHERE v.voucher_id = ?`,
        [voucherId]
      );

      if (!currentRows.length) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy voucher.",
        });
      }

      const current = currentRows[0];
      const usedCount = Number(current.actual_used_count || 0);

      if (data.maxUses !== null && data.maxUses < usedCount) {
        return res.status(400).json({
          success: false,
          code: "MAX_USES_BELOW_USED_COUNT",
          message: `Số lượt tối đa không thể nhỏ hơn ${usedCount} lượt đã sử dụng.`,
        });
      }

      const [duplicates] = await db.execute(
        "SELECT voucher_id FROM vouchers WHERE code = ? AND voucher_id <> ? LIMIT 1",
        [data.code, voucherId]
      );

      if (duplicates.length) {
        return res.status(409).json({
          success: false,
          code: "VOUCHER_CODE_EXISTS",
          message: "Mã voucher đã tồn tại.",
        });
      }

      connection = await db.getConnection();
      await connection.beginTransaction();
      const recipientIds = await findVoucherRecipientIds(connection, recipientEmails);
      await connection.execute(
        `UPDATE vouchers SET
          code = ?,
          eyebrow = ?,
          title = ?,
          description = ?,
          discount_type = ?,
          discount_value = ?,
          max_discount_amount = ?,
          min_order_amount = ?,
          max_uses = ?,
          used_count = ?,
          status = ?,
          is_active = ?,
          audience = ?,
          apply_experiences = ?,
          apply_journeys = ?,
          start_at = ?,
          expires_at = ?
        WHERE voucher_id = ?`,
        [
          data.code,
          data.eyebrow,
          data.title,
          data.description,
          data.discountType,
          data.discountValue,
          data.maxDiscountAmount,
          data.minOrderAmount,
          data.maxUses,
          usedCount,
          data.status,
          data.isActive,
          data.audience,
          data.applyExperiences ? 1 : 0,
          data.applyJourneys ? 1 : 0,
          data.startAt,
          data.expiresAt,
          voucherId,
        ]
      );
      const assignedCount = await assignVoucherRecipients(
        connection,
        voucherId,
        recipientIds
      );
      await connection.commit();

      return res.status(200).json({
        success: true,
        message: `Cập nhật voucher thành công; đã cấp mới cho ${assignedCount} tài khoản.`,
      });
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error("ADMIN_VOUCHER_UPDATE_ROLLBACK_FAILED", rollbackError.code || rollbackError.message);
        }
      }
      if (error.status) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.message,
        });
      }
      return handleError(res, error, "ADMIN_VOUCHER_UPDATE_FAILED");
    } finally {
      if (connection) connection.release();
    }
  }
  // 5. PATCH /api/admin/vouchers/:voucherId/toggle
  async function toggleAdminVoucher(req, res) {
    try {
      const db = getDatabase(pool);
      const voucherId = parsePositiveInt(req.params.voucherId);

      if (!voucherId) {
        return res.status(400).json({
          success: false,
          message: "ID voucher không hợp lệ.",
        });
      }

      const [rows] = await db.execute(
        "SELECT voucher_id, status, is_active, expires_at FROM vouchers WHERE voucher_id = ?",
        [voucherId]
      );

      if (!rows.length) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy voucher.",
        });
      }

      const voucher = rows[0];

      if (new Date(voucher.expires_at) < new Date()) {
        return res.status(400).json({
          success: false,
          code: "VOUCHER_EXPIRED",
          message: "Không thể kích hoạt voucher đã hết hạn.",
        });
      }

      const nextStatus = voucher.status === "paused" || !voucher.is_active
        ? "active"
        : "paused";

      await db.execute(
        "UPDATE vouchers SET status = ?, is_active = ? WHERE voucher_id = ?",
        [nextStatus, nextStatus === "active" ? 1 : 0, voucherId]
      );

      return res.status(200).json({
        success: true,
        message: nextStatus === "active"
          ? "Đã kích hoạt voucher."
          : "Đã tạm dừng voucher.",
        data: {
          voucher_id: voucherId,
          status: nextStatus,
          is_active: nextStatus === "active",
        },
      });
    } catch (error) {
      return handleError(res, error, "ADMIN_VOUCHER_TOGGLE_FAILED");
    }
  }

  // 6. DELETE /api/admin/vouchers/:voucherId
  async function deleteAdminVoucher(req, res) {
    try {
      const db = getDatabase(pool);
      const voucherId = parsePositiveInt(req.params.voucherId);

      if (!voucherId) {
        return res.status(400).json({
          success: false,
          message: "ID voucher không hợp lệ.",
        });
      }

      const [rows] = await db.execute(
        `SELECT
          v.voucher_id,
          GREATEST(
            v.used_count,
            COALESCE((
              SELECT COUNT(*)
              FROM user_vouchers uv
              WHERE uv.voucher_id = v.voucher_id
                AND (uv.used_at IS NOT NULL OR uv.status = 'used')
            ), 0)
          ) AS used_total
        FROM vouchers v
        WHERE v.voucher_id = ?`,
        [voucherId]
      );

      if (!rows.length) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy voucher.",
        });
      }

      if (Number(rows[0].used_total) > 0) {
        return res.status(409).json({
          success: false,
          code: "VOUCHER_ALREADY_USED",
          message: "Không thể xóa voucher đã có lượt sử dụng.",
        });
      }

      const [assignedRows] = await db.execute(
        "SELECT COUNT(*) AS total FROM user_vouchers WHERE voucher_id = ?",
        [voucherId]
      );

      if (Number(assignedRows[0].total) > 0) {
        return res.status(409).json({
          success: false,
          code: "VOUCHER_ALREADY_ASSIGNED",
          message: "Voucher đã được phân bổ cho khách hàng nên không thể xóa.",
        });
      }

      await db.execute(
        "DELETE FROM vouchers WHERE voucher_id = ?",
        [voucherId]
      );

      return res.status(200).json({
        success: true,
        message: "Xóa voucher thành công.",
      });
    } catch (error) {
      if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
          success: false,
          code: "VOUCHER_IN_USE",
          message: "Voucher đang được dữ liệu khác tham chiếu, không thể xóa.",
        });
      }

      return handleError(res, error, "ADMIN_VOUCHER_DELETE_FAILED");
    }
  }

  // 7. GET /api/admin/vouchers/:voucherId/history
  async function getAdminVoucherHistory(req, res) {
    try {
      const db = getDatabase(pool);
      const voucherId = parsePositiveInt(req.params.voucherId);

      if (!voucherId) {
        return res.status(400).json({
          success: false,
          message: "ID voucher không hợp lệ.",
        });
      }

      const [voucherRows] = await db.execute(
        "SELECT voucher_id, code, title FROM vouchers WHERE voucher_id = ?",
        [voucherId]
      );

      if (!voucherRows.length) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy voucher.",
        });
      }

      const [rows] = await db.execute(
        `SELECT
          uv.user_voucher_id,
          uv.user_id,
          u.full_name,
          u.email,
          uv.status AS usage_status,
          uv.assigned_at,
          uv.used_at,
          uv.booking_id,
          b.booking_date,
          b.total_amount,
          b.booking_status,
          b.payment_status,
          bam.discount_amount
        FROM user_vouchers uv
        LEFT JOIN users u ON u.user_id = uv.user_id
        LEFT JOIN bookings b ON b.booking_id = uv.booking_id
        LEFT JOIN booking_admin_meta bam ON bam.booking_id = b.booking_id
        WHERE uv.voucher_id = ?
        ORDER BY COALESCE(uv.used_at, uv.assigned_at) DESC`,
        [voucherId]
      );

      return res.status(200).json({
        success: true,
        data: {
          voucher: voucherRows[0],
          total: rows.length,
          history: rows,
        },
      });
    } catch (error) {
      return handleError(res, error, "ADMIN_VOUCHER_HISTORY_FAILED");
    }
  }

  return {
    getAdminVouchers,
    getAdminVoucherDetail,
    createAdminVoucher,
    updateAdminVoucher,
    toggleAdminVoucher,
    deleteAdminVoucher,
    getAdminVoucherHistory,
  };
}

module.exports = { createAdminVoucherController };