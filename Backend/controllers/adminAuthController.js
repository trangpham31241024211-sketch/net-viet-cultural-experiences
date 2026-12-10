
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const {
  validateLogin,
  safeUser
} = require("./authController");

function getDatabase(pool) {
  return pool || require("../config/database");
}

function getJwtSettings(env) {
  const secret = env.JWT_SECRET;

  if (
    typeof secret !== "string" ||
    secret.startsWith("replace_") ||
    Buffer.byteLength(secret, "utf8") < 32
  ) {
    const error = new Error("JWT_SECRET không hợp lệ.");
    error.code = "AUTH_CONFIG_ERROR";
    throw error;
  }

  const configuredExpiry = env.JWT_EXPIRES_IN || "2h";
  let seconds;

  if (
    typeof configuredExpiry === "number" &&
    Number.isSafeInteger(configuredExpiry)
  ) {
    seconds = configuredExpiry;
  } else if (typeof configuredExpiry === "string") {
    const match = configuredExpiry.match(/^(\d+)(s|m|h|d)$/);
    if (match) {
      const units = { s: 1, m: 60, h: 3600, d: 86400 };
      seconds = Number(match[1]) * units[match[2]];
    }
  }

  if (
    !Number.isSafeInteger(seconds) ||
    seconds < 60 ||
    seconds > 86400
  ) {
    const error = new Error("JWT_EXPIRES_IN không hợp lệ.");
    error.code = "AUTH_CONFIG_ERROR";
    throw error;
  }

  return { secret, expiresIn: seconds };
}

function createAdminAuthController(dependencies = {}) {
  const pool = dependencies.pool;
  const passwordHasher = dependencies.bcrypt || bcrypt;
  const tokenLibrary = dependencies.jwt || jwt;
  const env = dependencies.env || process.env;

  async function login(req, res) {
    const credentials = validateLogin(req.body);

    if (!credentials) {
      return res.status(401).json({
        success: false,
        code: "INVALID_CREDENTIALS",
        message: "Email hoặc mật khẩu không chính xác."
      });
    }

    try {
      const db = getDatabase(pool);
      const settings = getJwtSettings(env);

      const [rows] = await db.execute(
        `SELECT user_id, full_name, email, phone,
                password_hash, role, created_at, account_status
         FROM users
         WHERE email = ?
         LIMIT 1`,
        [credentials.email]
      );

      const account = rows[0];

      if (!account) {
        return res.status(401).json({
          success: false,
          code: "INVALID_CREDENTIALS",
          message: "Email hoặc mật khẩu không chính xác."
        });
      }

      const passwordMatches = await passwordHasher.compare(
        credentials.password,
        account.password_hash
      );

      if (!passwordMatches) {
        return res.status(401).json({
          success: false,
          code: "INVALID_CREDENTIALS",
          message: "Email hoặc mật khẩu không chính xác."
        });
      }

      if (account.account_status !== "active") {
        return res.status(403).json({
          success: false,
          code: "ACCOUNT_INACTIVE",
          message: "Tài khoản Admin không còn hoạt động."
        });
      }

      if (account.role !== "admin") {
        return res.status(403).json({
          success: false,
          code: "ADMIN_ACCESS_REQUIRED",
          message: "Tài khoản không có quyền Admin."
        });
      }

      const user = safeUser(account);
      const token = tokenLibrary.sign(
        { sub: String(user.user_id) },
        settings.secret,
        {
          expiresIn: settings.expiresIn,
          algorithm: "HS256"
        }
      );

      return res.status(200).json({
        success: true,
        message: "Đăng nhập Admin thành công.",
        data: { user, token }
      });
    } catch (error) {
      console.error(
        "ADMIN_AUTH_LOGIN_FAILED",
        error.code || error.name || "UNKNOWN_ERROR"
      );

      if (error.code === "AUTH_CONFIG_ERROR") {
        return res.status(500).json({
          success: false,
          code: error.code,
          message: "Cấu hình xác thực của máy chủ chưa hợp lệ."
        });
      }

      if (
        [
          "ECONNREFUSED",
          "ENOTFOUND",
          "ETIMEDOUT",
          "PROTOCOL_CONNECTION_LOST",
          "ER_ACCESS_DENIED_ERROR",
          "ER_BAD_DB_ERROR"
        ].includes(error.code)
      ) {
        return res.status(503).json({
          success: false,
          code: "DATABASE_UNAVAILABLE",
          message: "Dịch vụ dữ liệu hiện chưa khả dụng."
        });
      }

      return res.status(500).json({
        success: false,
        code: "ADMIN_AUTH_FAILED",
        message: "Không thể đăng nhập Admin."
      });
    }
  }

  function me(req, res) {
    return res.status(200).json({
      success: true,
      data: { user: req.user }
    });
  }

  function verify2FA(req, res) {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {};

    const code = body.code;
    const expectedCode = env.ADMIN_2FA_CODE || "123456";

    if (
      typeof code !== "string" ||
      !/^\d{6}$/.test(code) ||
      typeof expectedCode !== "string" ||
      !/^\d{6}$/.test(expectedCode)
    ) {
      return res.status(400).json({
        success: false,
        code: "INVALID_2FA_CODE",
        message: "Mã xác thực phải gồm 6 chữ số."
      });
    }

    const codeMatches = crypto.timingSafeEqual(
      Buffer.from(code),
      Buffer.from(expectedCode)
    );

    if (!codeMatches) {
      return res.status(401).json({
        success: false,
        code: "INVALID_2FA_CODE",
        message: "Mã xác thực không chính xác."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Xác minh Admin thành công."
    });
  }

  return { login, me, verify2FA };
}

module.exports = { createAdminAuthController };
