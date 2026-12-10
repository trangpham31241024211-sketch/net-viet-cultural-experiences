
const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const {
  createAdminDashboardController,
  calcGrowthPercent
} = require("../controllers/adminDashboardController");

const {
  createAuthMiddleware
} = require("../middleware/authMiddleware");

const JWT_SECRET = "test_only_secret_used_for_dashboard_tests_123456";

function makeDashboardPool() {
  const calls = [];

  const responses = [
    [{
      current_revenue: 3000000,
      previous_revenue: 2000000,
      current_bookings: 15,
      previous_bookings: 10
    }],
    [{
      total_reviews: 20,
      average_rating: 4.5
    }],
    [
      { date: "2026-12-01", revenue: 1000000, bookings: 5 },
      { date: "2026-12-02", revenue: 2000000, bookings: 10 }
    ],
    [
      { booking_status: "confirmed", total: 5 },
      { booking_status: "completed", total: 7 },
      { booking_status: "pending", total: 2 },
      { booking_status: "cancelled", total: 1 }
    ],
    [{
      experience_id: 1,
      experience_name: "Làng nghề Đông Hồ",
      total_bookings: 8,
      total_guests: 20
    }],
    [
      { region_name: "Miền Bắc", total_bookings: 8 },
      { region_name: "Miền Trung", total_bookings: 4 },
      { region_name: "Miền Nam", total_bookings: 3 }
    ],
    [{
      draft_experiences: 3,
      total_reviews: 20
    }],
    [{
      schedule_id: 1,
      experience_id: 1,
      experience_name: "Làng nghề Đông Hồ",
      operating_days: "Monday",
      start_time: "08:00:00",
      end_time: "11:00:00",
      booked_guests: 12
    }]
  ];

  return {
    calls,

    async execute(sql, params = []) {
      calls.push({ sql, params });

      const index = calls.length - 1;

      if (index >= responses.length) {
        throw new Error("Unexpected dashboard SQL query");
      }

      return [responses[index]];
    }
  };
}

function mockResponse() {
  return {
    statusCode: 200,
    body: undefined,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(value) {
      this.body = value;
      return this;
    }
  };
}

async function invokeDashboard(controller, days) {
  const req = {
    query: days === undefined ? {} : { days: String(days) }
  };

  const res = mockResponse();

  await controller.getDashboardOverview(req, res);

  return { req, res };
}

function makeAuthPool(role = "admin", accountStatus = "active") {
  return {
    async execute(sql, params) {
      assert.match(sql, /FROM users WHERE user_id = \? LIMIT 1/);
      assert.deepEqual(params, [1]);

      return [[{
        user_id: 1,
        full_name: "Admin Test",
        email: "admin@example.com",
        phone: "0900000000",
        role,
        account_status: accountStatus
      }]];
    }
  };
}

async function invokeMiddleware(handler, authorization) {
  const req = {
    get(name) {
      return name.toLowerCase() === "authorization"
        ? authorization || ""
        : undefined;
    }
  };

  const res = mockResponse();
  let nextCalled = false;

  await handler(req, res, () => {
    nextCalled = true;
  });

  return { req, res, nextCalled };
}

// 1. Growth calculation
test("calculates growth percentage correctly", () => {
  assert.equal(calcGrowthPercent(300, 200), 50);
  assert.equal(calcGrowthPercent(100, 200), -50);
  assert.equal(calcGrowthPercent(0, 0), 0);
  assert.equal(calcGrowthPercent(100, 0), 100);
});

// 2. Dashboard returns complete data
test("returns complete admin dashboard overview", async () => {
  const pool = makeDashboardPool();
  const controller = createAdminDashboardController({ pool });

  const { res } = await invokeDashboard(controller, 30);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const data = res.body.data;

  assert.equal(data.period_days, 30);
  assert.equal(data.kpis.revenue, 3000000);
  assert.equal(data.kpis.revenue_growth, 50);
  assert.equal(data.kpis.total_bookings, 15);
  assert.equal(data.kpis.bookings_growth, 50);
  assert.equal(data.kpis.average_daily_revenue, 100000);
  assert.equal(data.kpis.average_rating, 4.5);

  assert.equal(data.revenue_chart.length, 2);
  assert.equal(data.booking_status_breakdown.length, 4);
  assert.equal(data.top_experiences.length, 1);
  assert.equal(data.region_breakdown.length, 3);

  assert.deepEqual(data.content_summary, {
    draft_experiences: 3,
    total_reviews: 20
  });

  assert.equal(data.upcoming_schedules.length, 1);
  assert.deepEqual(data.coupons, []);
  assert.equal(data.journey_performance, null);

  assert.equal(pool.calls.length, 8);
});

// 3. Default period
test("uses 30 days when days is not provided", async () => {
  const pool = makeDashboardPool();
  const controller = createAdminDashboardController({ pool });

  const { res } = await invokeDashboard(controller);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.period_days, 30);
  assert.deepEqual(pool.calls[0].params, [30, 30, 30, 30, 60]);
});

// 4. Allowed periods
test("accepts 7, 30 and 90 day periods", async () => {
  for (const days of [7, 30, 90]) {
    const pool = makeDashboardPool();
    const controller = createAdminDashboardController({ pool });

    const { res } = await invokeDashboard(controller, days);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.period_days, days);
    assert.deepEqual(
      pool.calls[0].params,
      [days, days, days, days, days * 2]
    );
  }
});

// 5. Invalid period falls back to 30 days
test("falls back to 30 days for invalid days", async () => {
  const pool = makeDashboardPool();
  const controller = createAdminDashboardController({ pool });

  const { res } = await invokeDashboard(controller, 14);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.period_days, 30);
});

// 6. Admin authentication
// 6. Admin authentication
test("allows an active admin with a valid JWT", async () => {
  const pool = makeAuthPool("admin");
  const env = { JWT_SECRET };

  const middleware = createAuthMiddleware({ pool, env, jwt });

  const token = jwt.sign(
    { sub: 1 },
    JWT_SECRET,
    { algorithm: "HS256", expiresIn: "2h" }
  );

  const authResult = await invokeMiddleware(
    middleware.authenticateToken,
    `Bearer ${token}`
  );

  assert.equal(authResult.nextCalled, true);
  assert.equal(authResult.req.user.role, "admin");

  let adminNextCalled = false;
  const adminRes = mockResponse();

  middleware.requireAdmin(
    authResult.req,
    adminRes,
    () => {
      adminNextCalled = true;
    }
  );

  assert.equal(adminNextCalled, true);
});

// 7. Customer cannot access admin functions
test("rejects a customer from admin authorization", async () => {
  const middleware = createAuthMiddleware();

  const req = {
    user: { user_id: 2, role: "customer" }
  };

  const res = mockResponse();
  let nextCalled = false;

  middleware.requireAdmin(req, res, () => {
    nextCalled = true;
  });

  assert.equal(res.statusCode, 403);
  assert.equal(res.body.code, "FORBIDDEN");
  assert.equal(nextCalled, false);
});

// 8. Missing token
test("rejects requests without a JWT", async () => {
  const middleware = createAuthMiddleware({
    pool: makeAuthPool(),
    env: { JWT_SECRET },
    jwt
  });

  const { res, nextCalled } = await invokeMiddleware(
    middleware.authenticateToken,
    ""
  );

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.code, "AUTH_TOKEN_REQUIRED");
  assert.equal(nextCalled, false);
});

// 9. Database error
test("returns 500 when dashboard query fails", async () => {
  const pool = {
    async execute() {
      throw new Error("Database query failed");
    }
  };

  const controller = createAdminDashboardController({ pool });
  const { res } = await invokeDashboard(controller, 30);

  assert.equal(res.statusCode, 500);
  assert.equal(res.body.success, false);
});
