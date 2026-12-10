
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
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]]),
  });

  const { res } = await invoke(controller.getMyExperiences, {
    query: { status: "all" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.deepEqual(res.body.data, []);
  assert.deepEqual(res.body.counts, {
    all: 0,
    upcoming: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
  });
});

test("GET my experience detail - returns 404 when booking does not belong to user", async () => {
  const controller = createMyExperienceController({
    pool: makePool(async () => [[]]),
  });

  const { res } = await invoke(controller.getMyExperienceDetail, {
    params: { bookingId: "100" },
    userId: 7,
  });

  assert.equal(res.statusCode, 404);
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

test("PATCH cancel - changes paid booking to refunded", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        booking_status: "confirmed",
        payment_status: "paid",
      }]];
    }

    if (sql.includes("COUNT(*)")) {
      return [[{
        total_items: 1,
        past_items: 0,
        started_items: 0,
      }]];
    }

    if (sql.includes("UPDATE bookings")) {
      return [{ affectedRows: 1 }];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createMyExperienceController({
    pool: makePool(async () => [[]], connection),
  });

  const { res } = await invoke(controller.cancelMyExperience, {
    params: { bookingId: "100" },
  });

  assert.equal(res.statusCode, 200);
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

test("PATCH cancel - rejects booking that has already started", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        booking_status: "confirmed",
        payment_status: "paid",
      }]];
    }

    if (sql.includes("COUNT(*)")) {
      return [[{
        total_items: 1,
        past_items: 0,
        started_items: 1,
      }]];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createMyExperienceController({
    pool: makePool(async () => [[]], connection),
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
