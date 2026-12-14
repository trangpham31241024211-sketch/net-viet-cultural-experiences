const fs = require("node:fs");
const path = require("node:path");

const DEFAULT_AVATAR_DIRECTORY = path.join(__dirname, "..", "uploads", "avatars");

const PROFILE_OUTPUT_FIELDS = Object.freeze([
  "user_id",
  "full_name",
  "email",
  "phone",
  "date_of_birth",
  "gender",
  "address",
  "bio",
  "avatar_url",
  "google_linked",
  "facebook_linked",
  "role",
  "created_at"
]);

const EDITABLE_PROFILE_FIELDS = Object.freeze([
  "full_name",
  "phone",
  "date_of_birth",
  "gender",
  "address",
  "bio"
]);

const GENDER_VALUES = new Set(["Nam", "Nữ", "Khác", "male", "female", "other"]);
const LINKED_ACCOUNT_COLUMNS = Object.freeze({ google: "google_linked", facebook: "facebook_linked" });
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

function getAuthenticatedUserId(req) {
  const value = req.user && req.user.user_id;
  const userId = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

function sendError(res, status, code, message, errors) {
  const response = { success: false, code, message };
  if (errors) response.errors = errors;
  return res.status(status).json(response);
}

function sendValidationError(res, errors) {
  return sendError(res, 400, "VALIDATION_ERROR", "Thông tin hồ sơ chưa hợp lệ.", errors);
}

function logDatabaseError(error, operation) {
  console.error(operation, error && (error.code || error.name) || "UNKNOWN_ERROR");
}

function sendDatabaseError(res, error, operation) {
  logDatabaseError(error, operation);
  if (DATABASE_UNAVAILABLE_CODES.has(error && error.code)) {
    return sendError(res, 503, "DATABASE_UNAVAILABLE", "Dịch vụ dữ liệu hiện chưa khả dụng.");
  }
  if (error && (error.code === "ER_BAD_FIELD_ERROR" || error.code === "ER_NO_SUCH_TABLE")) {
    return sendError(res, 503, "DATABASE_SCHEMA_UNAVAILABLE", "Cấu trúc dữ liệu hồ sơ chưa sẵn sàng.");
  }
  return sendError(res, 500, "USER_PROFILE_OPERATION_FAILED", "Không thể hoàn tất yêu cầu hồ sơ.");
}

async function getUserColumns(pool) {
  const [rows] = await pool.query("SHOW COLUMNS FROM `users`");
  return new Set(rows.map((row) => row.Field).filter((field) => typeof field === "string"));
}

function getMissingColumns(columns, fields) {
  return fields.filter((field) => !columns.has(field));
}

function createProfileSelect(columns) {
  const availableFields = PROFILE_OUTPUT_FIELDS.filter((field) => columns.has(field));
  if (!columns.has("user_id")) {
    const error = new Error("Required users column is unavailable.");
    error.code = "ER_BAD_FIELD_ERROR";
    throw error;
  }
  return availableFields.map((field) => `\`${field}\``).join(", ");
}

function buildProfile(row) {
  const profile = {};
  for (const field of PROFILE_OUTPUT_FIELDS) {
    if (field === "google_linked" || field === "facebook_linked") {
      const linkedValue = row[field];
      profile[field] = linkedValue === undefined || linkedValue === null
        ? null
        : linkedValue === true || linkedValue === 1 || linkedValue === "1";
    } else {
      profile[field] = row[field] === undefined ? null : row[field];
    }
  }
  return profile;
}

async function readProfile(pool, userId, columns) {
  const selectFields = createProfileSelect(columns);
  const [rows] = await pool.execute(
    `SELECT ${selectFields} FROM \`users\` WHERE \`user_id\` = ? LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

function validateDateOfBirth(value) {
  if (value === null) return null;
  if (typeof value !== "string") return "Ngày sinh phải có định dạng YYYY-MM-DD hoặc null để xóa.";

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "Ngày sinh phải có định dạng YYYY-MM-DD.";

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12) return "Ngày sinh không hợp lệ.";

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > daysInMonth[month - 1]) return "Ngày sinh không hợp lệ.";

  const todayUtc = new Date().toISOString().slice(0, 10);
  if (value > todayUtc) return "Ngày sinh không được ở tương lai.";
  return null;
}

function validateProfileUpdates(body) {
  const errors = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Dữ liệu hồ sơ phải là một object JSON." } };
  }

  const allowedFields = new Set(EDITABLE_PROFILE_FIELDS);
  for (const field of Object.keys(body)) {
    if (!allowedFields.has(field)) errors[field] = "Trường này không được phép cập nhật.";
  }

  const updates = {};
  for (const field of EDITABLE_PROFILE_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
    const value = body[field];

    if (field === "full_name") {
      if (typeof value !== "string" || !value.trim()) errors[field] = "Họ tên không được để trống hoặc null.";
      else if (value.trim().length > 100) errors[field] = "Họ tên không được vượt quá 100 ký tự.";
      else updates[field] = value.trim();
      continue;
    }

    if (value === null) {
      updates[field] = null;
      continue;
    }

    if (field === "date_of_birth") {
      const dateError = validateDateOfBirth(value);
      if (dateError) errors[field] = dateError;
      else updates[field] = value;
      continue;
    }

    if (field === "gender") {
      if (typeof value !== "string" || !GENDER_VALUES.has(value)) errors[field] = "Giới tính không hợp lệ.";
      else updates[field] = value;
      continue;
    }

    if (field === "phone") {
      if (typeof value !== "string") errors[field] = "Số điện thoại phải là văn bản hoặc null.";
      else if (value.trim().length > 20) errors[field] = "Số điện thoại không được vượt quá 20 ký tự.";
      else updates[field] = value.trim() === "" ? null : value.trim();
      continue;
    }

    const maxLength = field === "address" ? 255 : 200;
    if (typeof value !== "string") errors[field] = "Giá trị phải là văn bản hoặc null.";
    else if (value.trim().length > maxLength) errors[field] = `Giá trị không được vượt quá ${maxLength} ký tự.`;
    else updates[field] = value.trim();
  }

  if (!Object.keys(body).some((field) => allowedFields.has(field))) {
    errors.body = "Hãy gửi ít nhất một trường hồ sơ được phép cập nhật.";
  }

  return Object.keys(errors).length ? { errors } : { updates };
}

function validateAvatarFilename(filename, userId) {
  if (typeof filename !== "string" || path.basename(filename) !== filename) return false;
  return new RegExp(`^${userId}-\\d+-[a-f0-9]{24}\\.(jpg|png|webp)$`).test(filename);
}

function getOwnedAvatarFilename(avatarUrl, userId) {
  const prefix = "/uploads/avatars/";
  if (typeof avatarUrl !== "string" || !avatarUrl.startsWith(prefix)) return null;
  const filename = avatarUrl.slice(prefix.length);
  return validateAvatarFilename(filename, userId) ? filename : null;
}

async function removeAvatarFile(filename, userId, avatarDirectory) {
  if (!validateAvatarFilename(filename, userId)) return;
  const safeDirectory = path.resolve(avatarDirectory);
  const avatarPath = path.resolve(safeDirectory, filename);
  if (path.dirname(avatarPath) !== safeDirectory) return;
  try {
    await fs.promises.unlink(avatarPath);
  } catch (error) {
    // Cleanup is best-effort; do not expose filesystem details to the client.
  }
}

function createUserController(dependencies = {}) {
  const pool = dependencies.pool;
  const avatarDirectory = dependencies.avatarDirectory || DEFAULT_AVATAR_DIRECTORY;

  async function getMyProfile(req, res) {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để xem hồ sơ.");

    try {
      const db = getDatabase(pool);
      const columns = await getUserColumns(db);
      const row = await readProfile(db, userId, columns);
      if (!row) return sendError(res, 404, "USER_NOT_FOUND", "Không tìm thấy hồ sơ tài khoản.");

      return res.status(200).json({
        success: true,
        data: buildProfile(row),
        meta: { unavailable_fields: getMissingColumns(columns, PROFILE_OUTPUT_FIELDS) }
      });
    } catch (error) {
      return sendDatabaseError(res, error, "USER_GET_PROFILE_FAILED");
    }
  }

  async function updateMyProfile(req, res) {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để cập nhật hồ sơ.");

    const validation = validateProfileUpdates(req.body);
    if (validation.errors) return sendValidationError(res, validation.errors);

    try {
      const db = getDatabase(pool);
      const columns = await getUserColumns(db);
      const missingColumns = getMissingColumns(columns, Object.keys(validation.updates));
      if (missingColumns.length) {
        return sendError(res, 501, "PROFILE_SCHEMA_MISSING_COLUMNS", "Database chưa có các cột cần thiết cho một số trường được gửi.", {
          missing_columns: missingColumns
        });
      }

      const fields = Object.keys(validation.updates);
      const assignments = fields.map((field) => `\`${field}\` = ?`).join(", ");
      const values = fields.map((field) => validation.updates[field]);
      await db.execute(`UPDATE \`users\` SET ${assignments} WHERE \`user_id\` = ?`, [...values, userId]);

      const row = await readProfile(db, userId, columns);
      if (!row) return sendError(res, 404, "USER_NOT_FOUND", "Không tìm thấy hồ sơ tài khoản.");
      return res.status(200).json({ success: true, message: "Cập nhật hồ sơ thành công.", data: buildProfile(row) });
    } catch (error) {
      return sendDatabaseError(res, error, "USER_UPDATE_PROFILE_FAILED");
    }
  }

  async function toggleLinkedAccount(req, res) {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để cập nhật trạng thái liên kết.");

    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return sendValidationError(res, { body: "Dữ liệu phải là một object JSON." });
    }

    const errors = {};
    for (const field of Object.keys(body)) {
      if (field !== "provider" && field !== "linked") errors[field] = "Trường này không được phép gửi.";
    }
    if (!Object.prototype.hasOwnProperty.call(LINKED_ACCOUNT_COLUMNS, body.provider)) {
      errors.provider = "Provider chỉ được là google hoặc facebook.";
    }
    if (typeof body.linked !== "boolean") errors.linked = "linked phải là boolean.";
    if (Object.keys(errors).length) return sendValidationError(res, errors);

    try {
      const db = getDatabase(pool);
      const column = LINKED_ACCOUNT_COLUMNS[body.provider];
      const columns = await getUserColumns(db);
      if (!columns.has(column)) {
        return sendError(res, 501, "PROFILE_SCHEMA_MISSING_COLUMNS", "Database chưa có cột lưu trạng thái liên kết này.", {
          missing_columns: [column]
        });
      }

      await db.execute(`UPDATE \`users\` SET \`${column}\` = ? WHERE \`user_id\` = ?`, [body.linked, userId]);
      const [users] = await db.execute("SELECT `user_id` FROM `users` WHERE `user_id` = ? LIMIT 1", [userId]);
      if (!users.length) return sendError(res, 404, "USER_NOT_FOUND", "Không tìm thấy hồ sơ tài khoản.");

      return res.status(200).json({
        success: true,
        message: "Đã cập nhật trạng thái liên kết mô phỏng.",
        data: { provider: body.provider, linked: body.linked }
      });
    } catch (error) {
      return sendDatabaseError(res, error, "USER_TOGGLE_LINKED_ACCOUNT_FAILED");
    }
  }

  async function updateAvatar(req, res) {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để cập nhật ảnh đại diện.");
    if (!req.file || !validateAvatarFilename(req.file.filename, userId)) {
      return sendError(res, 400, "AVATAR_FILE_REQUIRED", "Vui lòng tải lên một ảnh đại diện hợp lệ.");
    }

    try {
      const db = getDatabase(pool);
      const columns = await getUserColumns(db);
      if (!columns.has("avatar_url")) {
        await removeAvatarFile(req.file.filename, userId, avatarDirectory);
        return sendError(res, 501, "PROFILE_SCHEMA_MISSING_COLUMNS", "Database chưa có cột lưu ảnh đại diện.", {
          missing_columns: ["avatar_url"]
        });
      }

      const [users] = await db.execute("SELECT `user_id`, `avatar_url` FROM `users` WHERE `user_id` = ? LIMIT 1", [userId]);
      if (!users.length) {
        await removeAvatarFile(req.file.filename, userId, avatarDirectory);
        return sendError(res, 404, "USER_NOT_FOUND", "Không tìm thấy hồ sơ tài khoản.");
      }

      const currentAvatarUrl = users[0].avatar_url;
      const avatarUrl = `/uploads/avatars/${req.file.filename}`;
      await db.execute("UPDATE `users` SET `avatar_url` = ? WHERE `user_id` = ?", [avatarUrl, userId]);

      const oldAvatarFilename = getOwnedAvatarFilename(currentAvatarUrl, userId);
      if (oldAvatarFilename && currentAvatarUrl !== avatarUrl) {
        await removeAvatarFile(oldAvatarFilename, userId, avatarDirectory);
      }
      return res.status(200).json({ success: true, message: "Cập nhật ảnh đại diện thành công.", data: { avatar_url: avatarUrl } });
    } catch (error) {
      await removeAvatarFile(req.file.filename, userId, avatarDirectory);
      return sendDatabaseError(res, error, "USER_UPDATE_AVATAR_FAILED");
    }
  }

  return { getMyProfile, updateMyProfile, toggleLinkedAccount, updateAvatar };
}

const defaultController = createUserController();

module.exports = {
  ...defaultController,
  createUserController,
  validateDateOfBirth,
  validateProfileUpdates
};
