const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createAuthController } = require("../controllers/authController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");

const JWT_SECRET = "test_only_secret_used_for_unit_tests_1234567890";

function makeFakePool() {
  const users = new Map();
  let nextId = 1;

  return {
    users,
    async execute(sql, params = []) {
      const query = sql.replace(/\s+/g, " ").trim();
      if (query === "SELECT user_id FROM users WHERE email = ? LIMIT 1") {
        return [[...users.values()].filter((user) => user.email === params[0]).map((user) => ({ user_id: user.user_id }))];
      }
      if (query.startsWith("INSERT INTO users (full_name, email, phone, password_hash, role)")) {
        const [full_name, email, phone, password_hash] = params;
        if ([...users.values()].some((user) => user.email === email)) {
          const error = new Error("duplicate");
          error.code = "ER_DUP_ENTRY";
          throw error;
        }
        const user_id = nextId++;
        users.set(user_id, { user_id, full_name, email, phone, password_hash, role: "customer", created_at: new Date(), account_status: "active" });
        return [{ insertId: user_id, affectedRows: 1 }];
      }
      if (query === "SELECT user_id, full_name, email, phone, role, created_at FROM users WHERE user_id = ? LIMIT 1") {
        const user = users.get(Number(params[0]));
        return [[user ? (({ user_id, full_name, email, phone, role, created_at }) => ({ user_id, full_name, email, phone, role, created_at }))(user) : null].filter(Boolean)];
      }
      if (query === "SELECT user_id, full_name, email, phone, password_hash, role, created_at, account_status FROM users WHERE email = ? LIMIT 1") {
        return [[...users.values()].filter((user) => user.email === params[0])];
      }
      if (query === "SELECT user_id, full_name, email, phone, role, account_status FROM users WHERE user_id = ? LIMIT 1") {
        const user = users.get(Number(params[0]));
        return [[user ? (({ user_id, full_name, email, phone, role, account_status }) => ({ user_id, full_name, email, phone, role, account_status }))(user) : null].filter(Boolean)];
      }
      if (query === "SELECT password_hash FROM users WHERE user_id = ? LIMIT 1") {
        const user = users.get(Number(params[0]));
        return [[user ? { password_hash: user.password_hash } : null].filter(Boolean)];
      }
      if (query === "UPDATE users SET password_hash = ? WHERE user_id = ?") {
        const user = users.get(Number(params[1]));
        if (!user) return [{ affectedRows: 0 }];
        user.password_hash = params[0];
        return [{ affectedRows: 1 }];
      }
      throw new Error(`Unexpected SQL in test fake: ${query}`);
    }
  };
}

function mockResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
}

async function invoke(handler, { body = {}, user, authorization } = {}) {
  const req = {
    body,
    user,
    get(name) { return name.toLowerCase() === "authorization" ? authorization || "" : undefined; }
  };
  const res = mockResponse();
  let nextCalled = false;
  await handler(req, res, () => { nextCalled = true; });
  return { req, res, nextCalled };
}

function createTestContext() {
  const pool = makeFakePool();
  const env = { JWT_SECRET, JWT_EXPIRES_IN: "2h" };
  return {
    pool,
    controller: createAuthController({ pool, env, jwt, bcrypt }),
    middleware: createAuthMiddleware({ pool, env, jwt })
  };
}

async function register(controller, overrides = {}) {
  return invoke(controller.register, {
    body: {
      full_name: "Nguyễn An",
      email: "an@example.com",
      phone: "0900000000",
      password: "Matkhau123",
      ...overrides
    }
  });
}

async function authenticate(middleware, token) {
  return invoke(middleware.authenticateToken, { authorization: token ? `Bearer ${token}` : "" });
}

test("registers a customer, normalizes email, hashes password, and returns safe user data", async () => {
  const { pool, controller } = createTestContext();
  const { res } = await register(controller, { email: "  AN@Example.com " });
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.data.user.email, "an@example.com");
  assert.equal(res.body.data.user.role, "customer");
  assert.equal("password_hash" in res.body.data.user, false);
  assert.ok(res.body.data.token);
  const stored = pool.users.get(res.body.data.user.user_id);
  assert.notEqual(stored.password_hash, "Matkhau123");
  assert.equal(await bcrypt.compare("Matkhau123", stored.password_hash), true);
});

test("rejects duplicate email and client-provided role/account_status", async () => {
  const { controller } = createTestContext();
  assert.equal((await register(controller)).res.statusCode, 201);
  const duplicate = await register(controller, { email: "AN@example.com" });
  assert.equal(duplicate.res.statusCode, 409);
  assert.equal((await register(controller, { role: "admin" })).res.statusCode, 400);
  assert.equal((await register(controller, { account_status: "active" })).res.statusCode, 400);
});

test("rejects weak passwords at registration", async () => {
  const { controller } = createTestContext();
  for (const password of ["abc123", "abcdefgh", "12345678"]) {
    const result = await register(controller, { password });
    assert.equal(result.res.statusCode, 400);
    assert.equal(result.res.body.code, "VALIDATION_ERROR");
  }
});

test("login succeeds; wrong password and locked account get the same generic response", async () => {
  const { pool, controller } = createTestContext();
  await register(controller);
  const success = await invoke(controller.login, { body: { email: "AN@example.com", password: "Matkhau123" } });
  assert.equal(success.res.statusCode, 200);
  assert.ok(success.res.body.data.token);
  assert.equal("password_hash" in success.res.body.data.user, false);

  const wrong = await invoke(controller.login, { body: { email: "an@example.com", password: "Wrongpass123" } });
  assert.equal(wrong.res.statusCode, 401);
  assert.equal(wrong.res.body.code, "INVALID_CREDENTIALS");

  pool.users.get(1).account_status = "locked";
  const locked = await invoke(controller.login, { body: { email: "an@example.com", password: "Matkhau123" } });
  assert.equal(locked.res.statusCode, 401);
  assert.deepEqual(locked.res.body, wrong.res.body);
});

test("rejects missing, malformed, and expired JWTs", async () => {
  const { middleware } = createTestContext();
  assert.equal((await authenticate(middleware)).res.statusCode, 401);
  assert.equal((await authenticate(middleware, "bad.token.value")).res.statusCode, 401);
  const expired = jwt.sign({ sub: "1" }, JWT_SECRET, { expiresIn: "-1s" });
  const expiredResult = await authenticate(middleware, expired);
  assert.equal(expiredResult.res.statusCode, 401);
  assert.equal(expiredResult.res.body.code, "AUTH_TOKEN_EXPIRED");
});

test("rejects JWTs with a wrong signature or a modified payload/signature", async () => {
  const { middleware, pool } = createTestContext();
  pool.users.set(1, { user_id: 1, full_name: "Khách", email: "customer@example.com", phone: null, role: "customer", account_status: "active" });

  const wrongSignature = jwt.sign({ sub: "1" }, "a_different_test_secret_with_more_than_32_bytes", { expiresIn: "5m", algorithm: "HS256" });
  assert.equal((await authenticate(middleware, wrongSignature)).res.body.code, "AUTH_TOKEN_INVALID");

  const original = jwt.sign({ sub: "1" }, JWT_SECRET, { expiresIn: "5m", algorithm: "HS256" });
  const parts = original.split(".");
  parts[1] = `${parts[1][0] === "a" ? "b" : "a"}${parts[1].slice(1)}`;
  assert.equal((await authenticate(middleware, parts.join("."))).res.body.code, "AUTH_TOKEN_INVALID");
});

test("requires exp and rejects JWT algorithms other than HS256", async () => {
  const { middleware } = createTestContext();
  const noExpiry = jwt.sign({ sub: "1" }, JWT_SECRET, { algorithm: "HS256" });
  const otherAlgorithm = jwt.sign({ sub: "1" }, JWT_SECRET, { expiresIn: "5m", algorithm: "HS384" });

  assert.equal((await authenticate(middleware, noExpiry)).res.body.code, "AUTH_TOKEN_INVALID");
  assert.equal((await authenticate(middleware, otherAlgorithm)).res.body.code, "AUTH_TOKEN_INVALID");
});

test("rejects invalid or conflicting user id claims and accepts the current valid sub claim", async () => {
  const { middleware, pool } = createTestContext();
  pool.users.set(1, { user_id: 1, full_name: "Khách", email: "customer@example.com", phone: null, role: "customer", account_status: "active" });

  for (const claims of [
    { sub: "0" },
    { sub: "-1" },
    { sub: "not-an-id" },
    { sub: 1.5 },
    { user_id: "9007199254740992" },
    { sub: "1", user_id: "2" }
  ]) {
    const token = jwt.sign(claims, JWT_SECRET, { expiresIn: "5m", algorithm: "HS256" });
    assert.equal((await authenticate(middleware, token)).res.body.code, "AUTH_TOKEN_INVALID");
  }

  const valid = jwt.sign({ sub: "1" }, JWT_SECRET, { expiresIn: "5m", algorithm: "HS256" });
  const accepted = await authenticate(middleware, valid);
  assert.equal(accepted.nextCalled, true);
  assert.equal(accepted.req.user.user_id, 1);
});

test("accepts a positive user_id claim when sub is absent", async () => {
  const { middleware, pool } = createTestContext();
  pool.users.set(1, { user_id: 1, full_name: "Khách", email: "customer@example.com", phone: null, role: "customer", account_status: "active" });
  const token = jwt.sign({ user_id: 1 }, JWT_SECRET, { expiresIn: "5m", algorithm: "HS256" });

  const accepted = await authenticate(middleware, token);
  assert.equal(accepted.nextCalled, true);
  assert.equal(accepted.req.user.user_id, 1);
});

test("rejects missing, malformed, and overlong JWT expiry configuration before registration", async () => {
  for (const expiresIn of ["", "30s", "25h", "365d", "7200", "1.5h", 0]) {
    const pool = makeFakePool();
    const controller = createAuthController({ pool, env: { JWT_SECRET, JWT_EXPIRES_IN: expiresIn }, jwt, bcrypt });
    const result = await register(controller);
    assert.equal(result.res.statusCode, 500, `JWT_EXPIRES_IN=${String(expiresIn)}`);
    assert.equal(result.res.body.code, "AUTH_CONFIG_ERROR");
    assert.equal(pool.users.size, 0);
  }

  const pool = makeFakePool();
  const controller = createAuthController({ pool, env: { JWT_SECRET }, jwt, bcrypt });
  assert.equal((await register(controller)).res.statusCode, 201);
});

test("loads current role from database and blocks customer from admin middleware", async () => {
  const { pool, middleware } = createTestContext();
  pool.users.set(1, { user_id: 1, full_name: "Khách", email: "customer@example.com", phone: null, role: "customer", account_status: "active" });
  pool.users.set(2, { user_id: 2, full_name: "Admin", email: "admin@example.com", phone: null, role: "admin", account_status: "active" });
  const customerToken = jwt.sign({ sub: "1", role: "admin" }, JWT_SECRET, { expiresIn: "2h" });
  const customer = await authenticate(middleware, customerToken);
  assert.equal(customer.nextCalled, true);
  assert.equal(customer.req.user.role, "customer");
  const denied = await invoke(middleware.requireAdmin, { user: customer.req.user });
  assert.equal(denied.res.statusCode, 403);

  const adminToken = jwt.sign({ sub: "2", role: "customer" }, JWT_SECRET, { expiresIn: "2h" });
  const admin = await authenticate(middleware, adminToken);
  assert.equal(admin.nextCalled, true);
  assert.equal(admin.req.user.role, "admin");
  assert.equal((await invoke(middleware.requireAdmin, { user: admin.req.user })).nextCalled, true);
});

test("checks active status from database on every authenticated request", async () => {
  const { pool, middleware } = createTestContext();
  pool.users.set(7, { user_id: 7, full_name: "Khách", email: "customer@example.com", phone: null, role: "customer", account_status: "active" });
  const token = jwt.sign({ sub: "7" }, JWT_SECRET, { expiresIn: "2h" });
  assert.equal((await authenticate(middleware, token)).nextCalled, true);
  pool.users.get(7).account_status = "locked";
  const locked = await authenticate(middleware, token);
  assert.equal(locked.res.statusCode, 401);
  assert.equal(locked.res.body.code, "ACCOUNT_INACTIVE");
});

test("changes password only after current-password verification and enforces new-password policy", async () => {
  const { pool, controller, middleware } = createTestContext();
  await register(controller);
  const login = await invoke(controller.login, { body: { email: "an@example.com", password: "Matkhau123" } });
  const authenticated = await authenticate(middleware, login.res.body.data.token);

  const wrongCurrent = await invoke(controller.changePassword, {
    user: authenticated.req.user,
    body: { current_password: "Wrongpass123", new_password: "Newpass123" }
  });
  assert.equal(wrongCurrent.res.statusCode, 400);
  assert.equal(wrongCurrent.res.body.code, "CURRENT_PASSWORD_INVALID");

  const weakNew = await invoke(controller.changePassword, {
    user: authenticated.req.user,
    body: { current_password: "Matkhau123", new_password: "weakpass" }
  });
  assert.equal(weakNew.res.statusCode, 400);

  const changed = await invoke(controller.changePassword, {
    user: authenticated.req.user,
    body: { current_password: "Matkhau123", new_password: "Newpass123" }
  });
  assert.equal(changed.res.statusCode, 200);
  assert.equal(await bcrypt.compare("Newpass123", pool.users.get(1).password_hash), true);
  assert.equal((await invoke(controller.login, { body: { email: "an@example.com", password: "Newpass123" } })).res.statusCode, 200);
  assert.equal((await invoke(controller.login, { body: { email: "an@example.com", password: "Matkhau123" } })).res.statusCode, 401);
});
