
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createVoucherController,
} = require("../controllers/voucherController");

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

function makeConnection(queryHandler) {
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
    async query(sql, params = []) {
      calls.push({ sql, params });
      return queryHandler(sql, params);
    },
  };
}

function makePool(query, connection) {
  return {
    query,
    async getConnection() {
      return connection;
    },
  };
}

const futureDate = "2026-12-31 23:59:59";

function makeVoucher(overrides = {}) {
  return {
    user_voucher_id: 1,
    voucher_id: 10,
    code: "NETVIET20",
    eyebrow: "ƯU ĐÃI THÀNH VIÊN",
    title: "Giảm 20%",
    description: "Voucher kiểm thử",
    discount_type: "percent",
    discount_value: 20,
    max_discount_amount: 200000,
    min_order_amount: 500000,
    max_uses: null,
    used_count: 0,
    apply_experiences: 1,
    apply_journeys: 1,
    start_at: null,
    expires_at: futureDate,
    is_active: 1,
    user_voucher_status: "available",
    assigned_at: "2026-12-01 10:00:00",
    used_at: null,
    booking_id: null,
    ...overrides,
  };
}

const fixedNow = () => new Date("2026-12-11T10:00:00");

test("GET vouchers - rejects missing user", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.getMyVouchers, {
    userId: null,
  });

  assert.equal(res.statusCode, 401);
});

test("GET vouchers - returns wallet and status counts", async () => {
  const rows = [
    makeVoucher(),
    makeVoucher({
      user_voucher_id: 2,
      code: "USED",
      user_voucher_status: "used",
    }),
    makeVoucher({
      user_voucher_id: 3,
      code: "EXPIRED",
      expires_at: "2026-09-30 23:59:59",
    }),
  ];

  const controller = createVoucherController({
    pool: makePool(async () => [rows]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.getMyVouchers);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.total, 3);
  assert.deepEqual(res.body.counts, {
    all: 3,
    available: 1,
    reserved: 0,
    used: 1,
    expired: 1,
  });
});

test("GET vouchers - rejects invalid status filter", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.getMyVouchers, {
    query: { status: "invalid" },
  });

  assert.equal(res.statusCode, 400);
});

test("GET vouchers - filters available vouchers", async () => {
  const rows = [
    makeVoucher(),
    makeVoucher({
      user_voucher_id: 2,
      user_voucher_status: "used",
    }),
  ];

  const controller = createVoucherController({
    pool: makePool(async () => [rows]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.getMyVouchers, {
    query: { status: "available" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.total, 1);
  assert.equal(res.body.data[0].status, "available");
});

test("POST validate voucher - rejects missing user", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.validateVoucherCode, {
    userId: null,
  });

  assert.equal(res.statusCode, 401);
});

test("GET validate voucher - calculates percentage discount", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[makeVoucher()]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.validateVoucherCode, {
    query: {
      code: "netviet20",
      order_amount: "1000000",
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.discount_amount, 200000);
  assert.equal(res.body.data.final_amount, 800000);
});

test("GET validate voucher - rejects a voucher outside the requested scope", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[makeVoucher({ apply_experiences: 0 })]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.validateVoucherCode, {
    query: {
      code: "NETVIET20",
      order_amount: "1000000",
      apply_to: "experience",
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "VOUCHER_SCOPE_NOT_APPLICABLE");
});

test("GET validate voucher - rejects a voucher after its global usage limit", async () => {
  const controller = createVoucherController({
    pool: makePool(async (sql) => {
      if (sql.includes("COUNT(*) AS reserved_or_used")) {
        return [[{ reserved_or_used: 1 }]];
      }
      return [[makeVoucher({ max_uses: 1 })]];
    }),
    now: fixedNow,
  });

  const { res } = await invoke(controller.validateVoucherCode, {
    query: {
      code: "NETVIET20",
      order_amount: "1000000",
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "VOUCHER_USAGE_LIMIT_REACHED");
});

test("GET validate voucher - rejects order below minimum", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[makeVoucher()]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.validateVoucherCode, {
    query: {
      code: "NETVIET20",
      order_amount: "300000",
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "MIN_ORDER_NOT_MET");
});

test("GET validate voucher - returns 404 when user does not own code", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.validateVoucherCode, {
    query: {
      code: "UNKNOWN",
      order_amount: "500000",
    },
  });

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, "VOUCHER_NOT_FOUND");
});

test("POST solve puzzle - rejects missing user", async () => {
  const controller = createVoucherController({
    pool: makePool(async () => [[]]),
    now: fixedNow,
  });

  const { res } = await invoke(controller.solveJourneyPuzzle, {
    userId: null,
  });

  assert.equal(res.statusCode, 401);
});

test("POST solve puzzle - rejects incorrect answer", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM journey_puzzles")) {
      return [[
        {
          puzzle_id: 1,
          journey_key: "bat-trang",
          puzzle_order: 1,
          correct_answer: "DAT",
          reward_voucher_id: 20,
        },
      ]];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createVoucherController({
    pool: makePool(async () => [[]], connection),
    now: fixedNow,
  });

  const { res } = await invoke(controller.solveJourneyPuzzle, {
    body: {
      journey_key: "bat-trang",
      puzzle_order: 1,
      answer: "SAI",
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "INCORRECT_ANSWER");
  assert.ok(connection.calls.includes("ROLLBACK"));
  assert.ok(connection.calls.includes("RELEASE"));
});

test("POST solve puzzle - records correct answer", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM journey_puzzles")) {
      return [[
        {
          puzzle_id: 1,
          journey_key: "bat-trang",
          puzzle_order: 1,
          correct_answer: "DAT",
          reward_voucher_id: 20,
        },
        {
          puzzle_id: 2,
          journey_key: "bat-trang",
          puzzle_order: 2,
          correct_answer: "XOAY",
          reward_voucher_id: 20,
        },
        {
          puzzle_id: 3,
          journey_key: "bat-trang",
          puzzle_order: 3,
          correct_answer: "LUA",
          reward_voucher_id: 20,
        },
      ]];
    }

    if (sql.includes("COUNT(*)")) {
      return [[{ solved_count: 1 }]];
    }

    if (sql.includes("INSERT INTO user_puzzle_progress")) {
      return [{ affectedRows: 1 }];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createVoucherController({
    pool: makePool(async () => [[]], connection),
    now: fixedNow,
  });

  const { res } = await invoke(controller.solveJourneyPuzzle, {
    body: {
      journey_key: "bat-trang",
      puzzle_order: 1,
      answer: "B",
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.progress, 33);
  assert.equal(res.body.data.completed, false);
  assert.ok(connection.calls.includes("COMMIT"));
});

test("POST solve puzzle - assigns reward after all puzzles are solved", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM journey_puzzles")) {
      return [[
        {
          puzzle_id: 1,
          journey_key: "bat-trang",
          puzzle_order: 1,
          correct_answer: "DAT",
          reward_voucher_id: 20,
        },
        {
          puzzle_id: 2,
          journey_key: "bat-trang",
          puzzle_order: 2,
          correct_answer: "XOAY",
          reward_voucher_id: 20,
        },
        {
          puzzle_id: 3,
          journey_key: "bat-trang",
          puzzle_order: 3,
          correct_answer: "LUA",
          reward_voucher_id: 20,
        },
      ]];
    }

    if (sql.includes("COUNT(*)")) {
      return [[{ solved_count: 3 }]];
    }

    if (sql.includes("INSERT IGNORE INTO user_vouchers")) {
      return [{ affectedRows: 1 }];
    }

    if (sql.includes("INSERT INTO user_puzzle_progress")) {
      return [{ affectedRows: 1 }];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createVoucherController({
    pool: makePool(async () => [[]], connection),
    now: fixedNow,
  });

  const { res } = await invoke(controller.solveJourneyPuzzle, {
    body: {
      journey_key: "bat-trang",
      puzzle_order: 3,
      answer: "LUA",
      order: ["clay", "shape", "glaze", "kiln"],
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.completed, true);
  assert.equal(res.body.data.progress, 100);
  assert.equal(res.body.data.reward_assigned, true);
  assert.ok(connection.calls.includes("COMMIT"));
});

test("POST redeem voucher - rejects unpaid booking", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        user_id: 7,
        total_amount: 1000000,
        booking_status: "pending",
        payment_status: "unpaid",
      }]];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createVoucherController({
    pool: makePool(async () => [[]], connection),
    now: fixedNow,
  });

  const { res } = await invoke(controller.redeemVoucherAfterPayment, {
    body: {
      booking_id: 100,
      code: "NETVIET20",
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "BOOKING_NOT_PAID");
  assert.ok(connection.calls.includes("ROLLBACK"));
  assert.ok(connection.calls.includes("RELEASE"));
});

test("POST redeem voucher - marks voucher used after paid booking", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes("FROM bookings")) {
      return [[{
        booking_id: 100,
        user_id: 7,
        total_amount: 1000000,
        booking_status: "confirmed",
        payment_status: "paid",
      }]];
    }

    if (sql.includes("FROM user_vouchers")) {
      return [[makeVoucher()]];
    }

    if (sql.includes("UPDATE user_vouchers")) {
      return [{ affectedRows: 1 }];
    }

    if (sql.includes("INSERT INTO booking_admin_meta")) {
      return [{ affectedRows: 1 }];
    }

    throw new Error("Unexpected SQL: " + sql);
  });

  const controller = createVoucherController({
    pool: makePool(async () => [[]], connection),
    now: fixedNow,
  });

  const { res } = await invoke(controller.redeemVoucherAfterPayment, {
    body: {
      booking_id: 100,
      code: "NETVIET20",
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.discount_amount, 200000);
  assert.ok(connection.calls.includes("COMMIT"));
});
