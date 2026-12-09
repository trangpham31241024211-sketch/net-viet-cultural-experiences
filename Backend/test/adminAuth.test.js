
const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  createAdminAuthController
} = require("../controllers/adminAuthController");

const {
  createAuthMiddleware
} = require("../middleware/authMiddleware");

const JWT_SECRET = "test_only_admin_secret_12345678901234567890";

const adminPasswordHash = bcrypt.hashSync("AdminPass123!", 4);

function makeUser(overrides = {}) {
  return {
    user_id: 1,
    full_name: "Admin Nét Việt",
    email: "admin@netviet.vn",
    phone: "0901234236",
    password_hash: adminPasswordHash,
    role: "admin",
    account_status: "active",
    created_at: new Date(),
    ...overrides
  };
}

function makePool(users) {
  return {
    async execute(sql, params) {
      if (sql.includes("WHERE email = ?")) {
        return [users.filter(user => user.email === params[0])];
      }

      if (sql.includes("WHERE user_id = ?")) {
        return [users.filter(user => user.user_id === Number(params[0]))];
      }

      throw new Error(`Unexpected SQL: ${sql}`);
    }
  };
}

function makeResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    }
  };
}

async function invoke(handler, options = {}) {
  const req = {
    body: options.body || {},
    headers: options.headers || {},
    user: options.user
  };

  const res = makeResponse();

  await handler(req, res);

  return { req, res };
}

function makeDependencies(users) {
  return {
    pool: makePool(users),
    env: {
      JWT_SECRET,
      JWT_EXPIRES_IN: "2h",
      ADMIN_2FA_CODE: "123456"
    }
  };
}

test("Admin login succeeds and returns a JWT with safe user data", async () => {
  const users = [makeUser()];
  const controller = createAdminAuthController(makeDependencies(users));

  const { res } = await invoke(controller.login, {
    body: {
      email: "ADMIN@NETVIET.VN",
      password: "AdminPass123!"
    }
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.user.role, "admin");
  assert.equal(res.body.data.user.email, "admin@netviet.vn");
  assert.ok(res.body.data.token);

  assert.equal(res.body.data.user.password_hash, undefined);

  const decoded = jwt.verify(res.body.data.token, JWT_SECRET, {
    algorithms: ["HS256"]
  });

  assert.equal(decoded.sub, "1");
});

test("Admin login rejects customer accounts with 403", async () => {
  const users = [
    makeUser({
      role: "customer",
      email: "customer@netviet.vn"
    })
  ];

  const controller = createAdminAuthController(makeDependencies(users));

  const { res } = await invoke(controller.login, {
    body: {
      email: "customer@netviet.vn",
      password: "AdminPass123!"
    }
  });

  assert.equal(res.statusCode, 403);
  assert.equal(res.body.code, "ADMIN_ACCESS_REQUIRED");
});

test("Admin login rejects inactive Admin accounts", async () => {
  const users = [
    makeUser({ account_status: "locked" })
  ];

  const controller = createAdminAuthController(makeDependencies(users));

  const { res } = await invoke(controller.login, {
    body: {
      email: "admin@netviet.vn",
      password: "AdminPass123!"
    }
  });

  assert.equal(res.statusCode, 403);
  assert.equal(res.body.code, "ACCOUNT_INACTIVE");
});

test("Admin login rejects incorrect passwords", async () => {
  const users = [makeUser()];
  const controller = createAdminAuthController(makeDependencies(users));

  const { res } = await invoke(controller.login, {
    body: {
      email: "admin@netviet.vn",
      password: "WrongPassword123!"
    }
  });

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.code, "INVALID_CREDENTIALS");
});

test("Admin /me requires a valid token and returns current Admin", async () => {
  const users = [makeUser()];
  const dependencies = makeDependencies(users);

  const controller = createAdminAuthController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  const token = jwt.sign(
    { sub: "1" },
    JWT_SECRET,
    { expiresIn: "1h", algorithm: "HS256" }
  );

  const req = {
  headers: { authorization: `Bearer ${token}` },
  body: {},
  get(name) {
    return this.headers[name.toLowerCase()];
  }
};

  const res = makeResponse();
  let nextCalled = false;

  await middleware.authenticateToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);

  await middleware.requireAdmin(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);

  controller.me(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.user.user_id, 1);
  assert.equal(res.body.data.user.role, "admin");
});

test("Admin middleware rejects customers and missing tokens", async () => {
  const users = [
    makeUser({
      role: "customer",
      email: "customer@netviet.vn"
    })
  ];

  const dependencies = makeDependencies(users);
  const middleware = createAuthMiddleware(dependencies);

  const customerToken = jwt.sign(
    { sub: "1" },
    JWT_SECRET,
    { expiresIn: "1h", algorithm: "HS256" }
  );

  const customerReq = {
  headers: { authorization: `Bearer ${customerToken}` },
  get(name) {
    return this.headers[name.toLowerCase()];
  }
};

  const customerRes = makeResponse();
  let customerNextCalled = false;

  await middleware.authenticateToken(customerReq, customerRes, () => {
    customerNextCalled = true;
  });

  assert.equal(customerNextCalled, true);

  await middleware.requireAdmin(customerReq, customerRes, () => {
    assert.fail("Customer must not pass Admin middleware");
  });

  assert.equal(customerRes.statusCode, 403);

  const missingTokenReq = {
  headers: {},
  get(name) {
    return this.headers[name.toLowerCase()];
  }
};
  const missingTokenRes = makeResponse();

  await middleware.authenticateToken(
    missingTokenReq,
    missingTokenRes,
    () => assert.fail("Missing token must not pass authentication")
  );

  assert.equal(missingTokenRes.statusCode, 401);
});

test("Admin OTP verification accepts the configured demo code and rejects wrong codes", async () => {
  const controller = createAdminAuthController(makeDependencies([]));

  const success = await invoke(controller.verify2FA, {
    body: { code: "123456" }
  });

  assert.equal(success.res.statusCode, 200);
  assert.equal(success.res.body.success, true);

  const failure = await invoke(controller.verify2FA, {
    body: { code: "000000" }
  });

  assert.equal(failure.res.statusCode, 401);
  assert.equal(failure.res.body.code, "INVALID_2FA_CODE");

  const invalidFormat = await invoke(controller.verify2FA, {
    body: { code: "12AB" }
  });

  assert.equal(invalidFormat.res.statusCode, 400);
});
