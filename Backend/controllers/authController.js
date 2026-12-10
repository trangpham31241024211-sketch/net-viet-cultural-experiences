const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const BCRYPT_ROUNDS = 12;
const DEFAULT_JWT_EXPIRES_IN = "2h";
const MIN_JWT_EXPIRES_IN_SECONDS = 60;
const MAX_JWT_EXPIRES_IN_SECONDS = 24 * 60 * 60;
const JWT_ALGORITHM = "HS256";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getDatabase(pool) {
  return pool || require("../config/database");
}

function getJwtSettings(env) {
  const secret = env.JWT_SECRET;
  if (typeof secret !== "string" || secret.startsWith("replace_") || Buffer.byteLength(secret, "utf8") < 32) {
    const error = new Error("JWT_SECRET chưa được cấu hình hoặc ngắn hơn 32 byte.");
    error.code = "AUTH_CONFIG_ERROR";
    throw error;
  }

  const configuredExpiry = env.JWT_EXPIRES_IN === undefined || env.JWT_EXPIRES_IN === null
    ? DEFAULT_JWT_EXPIRES_IN
    : env.JWT_EXPIRES_IN;
  let expiresInSeconds;
  if (typeof configuredExpiry === "number" && Number.isSafeInteger(configuredExpiry)) {
    expiresInSeconds = configuredExpiry;
  } else if (typeof configuredExpiry === "string") {
    const match = configuredExpiry.match(/^(\d+)(s|m|h|d)$/);
    if (match) {
      const unitsInSeconds = { s: 1, m: 60, h: 60 * 60, d: 24 * 60 * 60 };
      expiresInSeconds = Number(match[1]) * unitsInSeconds[match[2]];
    }
  }

  if (!Number.isSafeInteger(expiresInSeconds) || expiresInSeconds < MIN_JWT_EXPIRES_IN_SECONDS || expiresInSeconds > MAX_JWT_EXPIRES_IN_SECONDS) {
    const error = new Error("JWT_EXPIRES_IN phải nằm trong khoảng 60 giây đến 24 giờ.");
    error.code = "AUTH_CONFIG_ERROR";
    throw error;
  }

  return { secret, expiresIn: expiresInSeconds, algorithm: JWT_ALGORITHM };
}

function validatePassword(password) {
  if (typeof password !== "string" || Array.from(password).length < 8) {
    return "Mật khẩu phải có ít nhất 8 ký tự.";
  }
  if (!/\p{L}/u.test(password)) {
    return "Mật khẩu phải có ít nhất 1 chữ cái.";
  }
  if (!/\d/.test(password)) {
    return "Mật khẩu phải có ít nhất 1 chữ số.";
  }
  // bcrypt uses only the first 72 UTF-8 bytes; reject longer values to avoid
  // treating two different passwords as the same after truncation.
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Mật khẩu không được vượt quá 72 byte khi mã hóa.";
  }
  return null;
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validateRegistration(body) {
  const errors = {};
  const input = body && typeof body === "object" && !Array.isArray(body) ? body : {};

  if (Object.prototype.hasOwnProperty.call(input, "role") || Object.prototype.hasOwnProperty.call(input, "account_status")) {
    errors.authorization = "Không được gửi role hoặc account_status khi đăng ký.";
  }

  const fullName = typeof input.full_name === "string" ? input.full_name.trim() : "";
  if (!fullName) errors.full_name = "Vui lòng nhập họ tên.";
  else if (fullName.length > 100) errors.full_name = "Họ tên không được vượt quá 100 ký tự.";

  const email = normalizeEmail(input.email);
  if (!email) errors.email = "Vui lòng nhập email.";
  else if (email.length > 150 || !EMAIL_PATTERN.test(email)) errors.email = "Email không hợp lệ.";

  let phone = null;
  if (input.phone !== undefined && input.phone !== null && input.phone !== "") {
    if (typeof input.phone !== "string") errors.phone = "Số điện thoại phải là văn bản.";
    else if (input.phone.trim().length > 20) errors.phone = "Số điện thoại không được vượt quá 20 ký tự.";
    else phone = input.phone.trim();
  }

  const passwordError = validatePassword(input.password);
  if (passwordError) errors.password = passwordError;

  return Object.keys(errors).length
    ? { errors }
    : { value: { full_name: fullName, email, phone, password: input.password } };
}

function validateLogin(body) {
  const input = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const email = normalizeEmail(input.email);
  if (!email || email.length > 150 || !EMAIL_PATTERN.test(email) || typeof input.password !== "string" || !input.password || Buffer.byteLength(input.password, "utf8") > 72) {
    return null;
  }
  return { email, password: input.password };
}

function safeUser(row) {
  return {
    user_id: row.user_id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    created_at: row.created_at
  };
}

function sendDatabaseError(res, error, operation) {
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({ success: false, code: "EMAIL_ALREADY_EXISTS", message: "Email này đã được đăng ký." });
  }
  if (error.code === "AUTH_CONFIG_ERROR") {
    return res.status(500).json({ success: false, code: error.code, message: "Cấu hình xác thực của máy chủ chưa hợp lệ." });
  }

  // Log only a stable error code; never log request bodies, passwords, tokens,
  // SQL parameters, or JWT configuration.
  console.error(operation, error.code || error.name || "UNKNOWN_ERROR");
  if (["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "PROTOCOL_CONNECTION_LOST", "ER_ACCESS_DENIED_ERROR", "ER_BAD_DB_ERROR"].includes(error.code)) {
    return res.status(503).json({ success: false, code: "DATABASE_UNAVAILABLE", message: "Dịch vụ dữ liệu hiện chưa khả dụng." });
  }
  return res.status(500).json({ success: false, code: "AUTH_OPERATION_FAILED", message: "Không thể hoàn tất yêu cầu tài khoản." });
}

function createAuthController(dependencies = {}) {
  const pool = dependencies.pool;
  const passwordHasher = dependencies.bcrypt || bcrypt;
  const tokenLibrary = dependencies.jwt || jwt;
  const env = dependencies.env || process.env;

  async function register(req, res) {
    const validation = validateRegistration(req.body);
    if (validation.errors) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Thông tin đăng ký chưa hợp lệ.", errors: validation.errors });
    }

    try {
      const db = getDatabase(pool);
      const { full_name, email, phone, password } = validation.value;
      const settings = getJwtSettings(env);
      const [existing] = await db.execute("SELECT user_id FROM users WHERE email = ? LIMIT 1", [email]);
      if (existing.length) {
        return res.status(409).json({ success: false, code: "EMAIL_ALREADY_EXISTS", message: "Email này đã được đăng ký." });
      }

      const passwordHash = await passwordHasher.hash(password, BCRYPT_ROUNDS);
      const [insert] = await db.execute(
        "INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')",
        [full_name, email, phone, passwordHash]
      );
      const [rows] = await db.execute(
        "SELECT user_id, full_name, email, phone, role, created_at FROM users WHERE user_id = ? LIMIT 1",
        [insert.insertId]
      );
      if (!rows.length) {
        return res.status(500).json({ success: false, code: "USER_READ_AFTER_CREATE_FAILED", message: "Tài khoản đã tạo nhưng không thể đọc lại hồ sơ." });
      }

      const user = safeUser(rows[0]);
      const token = tokenLibrary.sign({ sub: String(user.user_id) }, settings.secret, {
        expiresIn: settings.expiresIn,
        algorithm: settings.algorithm
      });
      return res.status(201).json({ success: true, message: "Đăng ký tài khoản thành công.", data: { user, token } });
    } catch (error) {
      return sendDatabaseError(res, error, "AUTH_REGISTER_FAILED");
    }
  }

  async function login(req, res) {
    const credentials = validateLogin(req.body);
    if (!credentials) {
      return res.status(401).json({ success: false, code: "INVALID_CREDENTIALS", message: "Email hoặc mật khẩu không chính xác." });
    }

    try {
      const db = getDatabase(pool);
      const settings = getJwtSettings(env);
      const [rows] = await db.execute(
        "SELECT user_id, full_name, email, phone, password_hash, role, created_at, account_status FROM users WHERE email = ? LIMIT 1",
        [credentials.email]
      );
      const account = rows[0];
      if (!account) {
        return res.status(401).json({ success: false, code: "INVALID_CREDENTIALS", message: "Email hoặc mật khẩu không chính xác." });
      }

      const passwordMatches = await passwordHasher.compare(credentials.password, account.password_hash);
      if (!passwordMatches || account.account_status !== "active") {
        return res.status(401).json({ success: false, code: "INVALID_CREDENTIALS", message: "Email hoặc mật khẩu không chính xác." });
      }

      const user = safeUser(account);
      const token = tokenLibrary.sign({ sub: String(user.user_id) }, settings.secret, {
        expiresIn: settings.expiresIn,
        algorithm: settings.algorithm
      });
      return res.status(200).json({ success: true, message: "Đăng nhập thành công.", data: { user, token } });
    } catch (error) {
      return sendDatabaseError(res, error, "AUTH_LOGIN_FAILED");
    }
  }

  async function changePassword(req, res) {
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const currentPassword = body.current_password;
    const newPassword = body.new_password;
    if (typeof currentPassword !== "string" || !currentPassword || Buffer.byteLength(currentPassword, "utf8") > 72) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Vui lòng nhập mật khẩu hiện tại." });
    }
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: passwordError });
    }

    try {
      const db = getDatabase(pool);
      const [rows] = await db.execute("SELECT password_hash FROM users WHERE user_id = ? LIMIT 1", [req.user.user_id]);
      if (!rows.length) {
        return res.status(401).json({ success: false, code: "ACCOUNT_NOT_FOUND", message: "Tài khoản không còn khả dụng." });
      }
      const currentMatches = await passwordHasher.compare(currentPassword, rows[0].password_hash);
      if (!currentMatches) {
        return res.status(400).json({ success: false, code: "CURRENT_PASSWORD_INVALID", message: "Mật khẩu hiện tại không chính xác." });
      }
      if (await passwordHasher.compare(newPassword, rows[0].password_hash)) {
        return res.status(400).json({ success: false, code: "PASSWORD_UNCHANGED", message: "Mật khẩu mới phải khác mật khẩu hiện tại." });
      }

      const newPasswordHash = await passwordHasher.hash(newPassword, BCRYPT_ROUNDS);
      await db.execute("UPDATE users SET password_hash = ? WHERE user_id = ?", [newPasswordHash, req.user.user_id]);
      return res.status(200).json({ success: true, message: "Đổi mật khẩu thành công. Token hiện tại vẫn có hiệu lực cho đến khi hết hạn." });
    } catch (error) {
      return sendDatabaseError(res, error, "AUTH_CHANGE_PASSWORD_FAILED");
    }
  }

  return { register, login, changePassword };
}

module.exports = {
  createAuthController,
  validatePassword,
  validateRegistration,
  validateLogin,
  safeUser
};
