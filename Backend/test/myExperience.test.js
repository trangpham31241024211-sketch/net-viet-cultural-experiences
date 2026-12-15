const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createMyExperienceController,
} = require("../controllers/myExperienceController");

function makeResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function invoke(handler, options = {}) {
  const req = {
    user: options.userId === null
      ? undefined
      : { user_id: options.userId ?? 7 },
    params: options.params ?? {},
    query: options.query ?? {},
    body: options.body ?? {},
  };

  const res = makeResponse();
  await handler(req, res);

  return { req, res };
}

function makeConnection(execute) {
  const calls = [];

  return {
    calls,

    async beginTransaction() {
      calls.push("BEGIN");
    },

    async commit() {
      calls.push("COMMIT");
    },

    async rollback() {
      calls.push("ROLLBACK");
    },

    release() {
      calls.push("RELEASE");
    },

    async execute(sql, params = []) {
      calls.push({ sql, params });
      return execute(sql, params);
    },
  };
}

function makePool(execute, connection) {
  return {
    execute,
    async getConnection() {
      return connection;
    },
  };
}

test("GET my experiences - rejects missing user", async () => {
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]]),
  });

  const { res } = await invoke(controller.getMyExperiences, {
    userId: null,
  });

  assert.equal(res.statusCode, 401);
});

test("GET my experiences - rejects invalid status", async () => {
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]]),
  });

  const { res } = await invoke(controller.getMyExperiences, {
    query: { status: "invalid" },
  });

  assert.equal(res.statusCode, 400);
});

test("GET my experiences - returns empty list and counts", async () => {
  let query;
  const controller = createMyExperienceController({
    pool: makePool(async (sql) => {
      query = sql;
      return [[]];
    }),
  });

  const { res } = await invoke(controller.getMyExperiences, {
    query: { status: "all" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.deepEqual(res.body.data, []);
  assert.match(query, /b\.journey_id IS NULL/);
  assert.deepEqual(res.body.counts, {
    all: 0,
    upcoming: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
  });
});

test("GET my experiences - can include itinerary bookings for journey review links", async () => {
  let query;
  const controller = createMyExperienceController({
    pool: makePool(async (sql) => {
      query = sql;
      return [[]];
    }),
  });

  const { res } = await invoke(controller.getMyExperiences, {
    query: { status: "all", include_journey_bookings: "true" },
  });

  assert.equal(res.statusCode, 200);
  assert.doesNotMatch(query, /b\.journey_id IS NULL/);
});

test("GET my experience detail - returns 404 when booking does not belong to user", async () => {
  let query;
  const controller = createMyExperienceController({
    pool: makePool(async (sql) => {
      query = sql;
      return [[]];
    }),
  });

  const { res } = await invoke(controller.getMyExperienceDetail, {
    params: { bookingId: "100" },
    userId: 7,
  });

  assert.equal(res.statusCode, 404);
  assert.match(query, /b\.journey_id IS NULL/);
});

test("GET my experience detail - returns customer info and booking_code", async () => {
  const controller = createMyExperienceController({
    pool: makePool(async (sql) => {
      if (sql.includes("FROM bookings b")) {
        return [[{
          booking_id: 100,
          user_id: 7,
          booking_date: "2026-12-10 10:00:00",
          total_amount: "580000.00",
          booking_status: "pending",
          payment_status: "unpaid",
          customer_note: "Gọi trước",
          customer_name: "Nguyen Phuc Nhu",
          customer_email: "nhu@example.com",
          customer_phone: "0901234567",
        }]];
      }
      if (sql.includes("FROM booking_details bd")) {
        return [[{
          booking_detail_id: 1,
          experience_id: 9,
          schedule_id: 1,
          experience_date: "2026-12-20",
          quantity: 2,
          unit_price: "290000.00",
          subtotal: "580000.00",
          experience_name: "Làng gốm Thanh Hà",
        }]];
      }
      throw new Error("Unexpected SQL: " + sql);
    }),
  });

  const { res } = await invoke(controller.getMyExperienceDetail, {
    params: { bookingId: "100" },
    userId: 7,
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.booking_code, "NV00100");
  assert.deepEqual(res.body.data.customer, {
    user_id: 7,
    full_name: "Nguyen Phuc Nhu",
    email: "nhu@example.com",
    phone: "0901234567",
  });
  assert.equal(res.body.data.items.length, 1);
});

test("GET my experience detail - rejects invalid booking ID", async () => {
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]]),
  });

  const { res } = await invoke(controller.getMyExperienceDetail, {
    params: { bookingId: "abc" },
  });

  assert.equal(res.statusCode, 400);
});

test("PATCH cancel - changes paid booking to refunded when >= 48 hours before start", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        booking_status: "confirmed",
        payment_status: "paid",
      }]];
    }

    if (sql.includes("FROM booking_details")) {
      return [[{
        booking_detail_id: 1,
        experience_date: "2026-12-15",
        start_time: "08:30:00",
      }]];
    }

    if (sql.includes("UPDATE bookings")) {
      return [{ affectedRows: 1 }];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  // Exactly 48 hours before 2026-12-15 08:30:00+07:00 => 2026-12-13 08:30:00+07:00
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]], connection),
    now: () => new Date("2026-12-13T08:30:00+07:00"),
  });

  const { res } = await invoke(controller.cancelMyExperience, {
    params: { bookingId: "100" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.booking_code, "NV00100");
  assert.ok(connection.calls.includes("BEGIN"));
  assert.ok(connection.calls.includes("COMMIT"));
  assert.ok(connection.calls.includes("RELEASE"));

  const updateCall = connection.calls.find(
    (call) => typeof call === "object" &&
      call.sql.includes("UPDATE bookings")
  );

  assert.ok(updateCall);
  assert.ok(updateCall.params.includes("refunded"));
});

test("PATCH cancel - rejects cancellation less than 48 hours before start", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        booking_status: "confirmed",
        payment_status: "paid",
      }]];
    }

    if (sql.includes("FROM booking_details")) {
      return [[{
        booking_detail_id: 1,
        experience_date: "2026-12-15",
        start_time: "08:30:00",
      }]];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  // 47h 59m before start
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]], connection),
    now: () => new Date("2026-12-13T08:31:00+07:00"),
  });

  const { res } = await invoke(controller.cancelMyExperience, {
    params: { bookingId: "100" },
  });

  assert.equal(res.statusCode, 409);
  assert.ok(connection.calls.includes("ROLLBACK"));
  assert.ok(!connection.calls.some(
    (call) => typeof call === "object" &&
      call.sql.includes("UPDATE bookings")
  ));
});

test("PATCH cancel - rejects when schedule start_time is missing", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        booking_status: "pending",
        payment_status: "unpaid",
      }]];
    }

    if (sql.includes("FROM booking_details")) {
      return [[{
        booking_detail_id: 1,
        experience_date: "2026-12-20",
        start_time: null,
      }]];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createMyExperienceController({
    pool: makePool(async () => [[]], connection),
    now: () => new Date("2026-12-13T08:30:00+07:00"),
  });

  const { res } = await invoke(controller.cancelMyExperience, {
    params: { bookingId: "100" },
  });

  assert.equal(res.statusCode, 409);
  assert.ok(connection.calls.includes("ROLLBACK"));
});

test("PATCH cancel - cancels pending payment transactions for unpaid booking", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        booking_status: "pending",
        payment_status: "unpaid",
      }]];
    }

    if (sql.includes("FROM booking_details")) {
      return [[{
        booking_detail_id: 1,
        experience_date: "2026-12-20",
        start_time: "08:30:00",
      }]];
    }

    if (sql.includes("UPDATE bookings") || sql.includes("UPDATE payment_transactions")) {
      return [{ affectedRows: 1 }];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createMyExperienceController({
    pool: makePool(async () => [[]], connection),
    now: () => new Date("2026-12-13T08:30:00+07:00"),
  });

  const { res } = await invoke(controller.cancelMyExperience, {
    params: { bookingId: "100" },
  });

  assert.equal(res.statusCode, 200);
  assert.ok(connection.calls.some(
    (call) => typeof call === "object" && call.sql.includes("UPDATE payment_transactions")
  ));
  assert.ok(connection.calls.includes("COMMIT"));
});

test("PATCH cancel - returns 404 when booking does not belong to user", async () => {
  const connection = makeConnection(async () => [[]]);

  const controller = createMyExperienceController({
    pool: makePool(async () => [[]], connection),
  });

  const { res } = await invoke(controller.cancelMyExperience, {
    params: { bookingId: "100" },
  });

  assert.equal(res.statusCode, 404);
  assert.ok(connection.calls.includes("ROLLBACK"));
});

test("PATCH cancel - rejects invalid booking ID", async () => {
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]]),
  });

  const { res } = await invoke(controller.cancelMyExperience, {
    params: { bookingId: "abc" },
  });

  assert.equal(res.statusCode, 400);
});
