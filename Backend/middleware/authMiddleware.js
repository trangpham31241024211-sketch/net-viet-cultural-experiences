const jwt = require("jsonwebtoken");

function readUserIdClaim(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;

  const claims = [];
  for (const key of ["sub", "user_id"]) {
    if (!Object.prototype.hasOwnProperty.call(payload, key)) continue;
    const value = payload[key];
    if (typeof value === "string" && !/^[1-9]\d*$/.test(value)) return null;
    const userId = typeof value === "number" ? value : Number(value);
    if (!Number.isSafeInteger(userId) || userId <= 0) return null;
    claims.push(userId);
  }

  if (!claims.length || claims.some((userId) => userId !== claims[0])) return null;
  return claims[0];
}

function getDatabase(pool) {
  return pool || require("../config/database");
}

function createAuthMiddleware(dependencies = {}) {
  const pool = dependencies.pool;
  const tokenLibrary = dependencies.jwt || jwt;
  const env = dependencies.env || process.env;

  async function authenticateToken(req, res, next) {
    const authorization = req.get("authorization") || "";
    const match = authorization.match(/^Bearer\s+(\S+)$/i);
    if (!match) {
      return res.status(401).json({ success: false, code: "AUTH_TOKEN_REQUIRED", message: "Vui lòng đăng nhập để tiếp tục." });
    }

    const secret = env.JWT_SECRET;
    if (typeof secret !== "string" || secret.startsWith("replace_") || Buffer.byteLength(secret, "utf8") < 32) {
      return res.status(500).json({ success: false, code: "AUTH_CONFIG_ERROR", message: "Máy chủ chưa cấu hình JWT_SECRET hợp lệ." });
    }

    let payload;
    try {
      payload = tokenLibrary.verify(match[1], secret, { algorithms: ["HS256"] });
    } catch (error) {
      const expired = error.name === "TokenExpiredError";
      return res.status(401).json({
        success: false,
        code: expired ? "AUTH_TOKEN_EXPIRED" : "AUTH_TOKEN_INVALID",
        message: expired ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." : "Token đăng nhập không hợp lệ."
      });
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload) || !Object.prototype.hasOwnProperty.call(payload, "exp") || !Number.isSafeInteger(payload.exp)) {
      return res.status(401).json({ success: false, code: "AUTH_TOKEN_INVALID", message: "Token đăng nhập không hợp lệ." });
    }

    const userId = readUserIdClaim(payload);
    if (userId === null) {
      return res.status(401).json({ success: false, code: "AUTH_TOKEN_INVALID", message: "Token đăng nhập không hợp lệ." });
    }

    try {
      const db = getDatabase(pool);
      const [rows] = await db.execute(
        "SELECT user_id, full_name, email, phone, role, account_status FROM users WHERE user_id = ? LIMIT 1",
        [userId]
      );
      const user = rows[0];
      if (!user || user.account_status !== "active") {
        return res.status(401).json({ success: false, code: "ACCOUNT_INACTIVE", message: "Tài khoản không còn khả dụng. Vui lòng đăng nhập lại." });
      }

      req.user = {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role
      };
      return next();
    } catch (error) {
      console.error("AUTH_TOKEN_USER_LOOKUP_FAILED", error.code || error.name || "UNKNOWN_ERROR");
      if (["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "PROTOCOL_CONNECTION_LOST", "ER_ACCESS_DENIED_ERROR", "ER_BAD_DB_ERROR"].includes(error.code)) {
        return res.status(503).json({ success: false, code: "DATABASE_UNAVAILABLE", message: "Dịch vụ dữ liệu hiện chưa khả dụng." });
      }
      return res.status(500).json({ success: false, code: "AUTH_LOOKUP_FAILED", message: "Không thể xác thực tài khoản." });
    }
  }

  function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ success: false, code: "FORBIDDEN", message: "Bạn không có quyền thực hiện thao tác này." });
    }
    return next();
  }

  function requireRole(...allowedRoles) {
    return function roleAuthorization(req, res, next) {
      if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ success: false, code: "FORBIDDEN", message: "Bạn không có quyền thực hiện thao tác này." });
      }
      return next();
    };
  }

  return { authenticateToken, requireAdmin, requireRole };
}

const defaultMiddleware = createAuthMiddleware();

module.exports = {
  ...defaultMiddleware,
  createAuthMiddleware,
  readUserIdClaim
};
