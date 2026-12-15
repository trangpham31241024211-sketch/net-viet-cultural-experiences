
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createAdminVoucherController,
} = require("../controllers/adminVoucherController");

function makeResponse() {
  return {
    statusCode: 200,
    body: undefined,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    },
  };
}

async function invoke(handler, {
  params = {},
  body = {},
  query = {},
} = {}) {
  const req = { params, body, query };
  const res = makeResponse();

  await handler(req, res);

  return res;
}

const validVoucherPayload = {
  code: "TEST2026",
  title: "Voucher kiểm thử",
  eyebrow: "ƯU ĐÃI THÀNH VIÊN",
  description: "Voucher dùng để kiểm thử",
  discount_type: "percent",
  discount_value: 20,
  max_discount_amount: 100000,
  min_order_amount: 50000,
  max_uses: 100,
  status: "active",
  audience: "Tất cả khách hàng",
  apply_experiences: true,
  apply_journeys: true,
  start_at: null,
  expires_at: "2099-12-31 23:59:59",
};

function makePool(executeHandler) {
  const calls = [];

  return {
    calls,

    async execute(sql, params = []) {
      calls.push({ sql, params });

      if (typeof executeHandler === "function") {
        return executeHandler(sql, params);
      }

      throw new Error(`Unexpected SQL: ${sql}`);
    },

    async getConnection() {
      return {
        beginTransaction: async () => {},
        commit: async () => {},
        rollback: async () => {},
        release: () => {},
        execute: this.execute.bind(this),
      };
    },
  };
}

// 1. GET danh sách voucher và KPI
test("GET vouchers - returns list and KPI counts", async () => {
  const voucherRows = [{
    voucher_id: 1,
    code: "TEST2026",
    eyebrow: "ƯU ĐÃI THÀNH VIÊN",
    title: "Voucher kiểm thử",
    description: null,
    discount_type: "percent",
    discount_value: 20,
    max_discount_amount: 100000,
    min_order_amount: 50000,
    max_uses: 100,
    used_count: 5,
    status: "active",
    is_active: 1,
    audience: "Tất cả khách hàng",
    apply_experiences: 1,
    apply_journeys: 1,
    start_at: null,
    expires_at: "2099-12-31 23:59:59",
    created_at: "2026-12-01",
    updated_at: null,
  }];

  const pool = makePool((sql) => {
    if (sql.includes("FROM vouchers v")) {
      return [voucherRows];
    }

    if (sql.includes("COUNT(*) AS total")) {
    return [[{
    total: 5,
    active: 3,
    upcoming: 1,
    paused: 0,
    expired: 1,
    exhausted: 0,
  }]];
}

    throw new Error(`Unexpected SQL: ${sql}`);
  });

  const controller = createAdminVoucherController({ pool });
  const res = await invoke(controller.getAdminVouchers);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.vouchers.length, 1);
  assert.equal(res.body.data.vouchers[0].code, "TEST2026");
  assert.equal(res.body.data.vouchers[0].used_count, 5);
  assert.equal(res.body.data.kpis.total, 5);
  assert.equal(res.body.data.kpis.active, 3);
  assert.equal(res.body.data.tabs.all, 5);
  assert.equal(pool.calls.length, 2);
});

// 2. POST từ chối dữ liệu không hợp lệ
test("POST create voucher - rejects invalid payload", async () => {
  const pool = makePool();
  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.createAdminVoucher, {
    body: {
      code: "!",
      title: "",
      discount_type: "invalid",
      discount_value: -10,
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.ok(Array.isArray(res.body.errors));
  assert.ok(res.body.errors.length > 0);
  assert.equal(pool.calls.length, 0);
});

// 3. POST phát hiện mã voucher trùng
test("POST create voucher - rejects duplicate code", async () => {
  const pool = makePool((sql) => {
    if (sql.includes("FROM users")) {
      return [[{ user_id: 7, email: "customer@example.invalid" }]];
    }

    if (sql.includes("SELECT voucher_id FROM vouchers WHERE code")) {
      return [[{ voucher_id: 1 }]];
    }

    throw new Error(`Unexpected SQL: ${sql}`);
  });

  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.createAdminVoucher, {
    body: {
      ...validVoucherPayload,
      recipient_emails: ["customer@example.invalid"],
    },
  });

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
  assert.equal(res.body.code, "VOUCHER_CODE_EXISTS");
  assert.equal(pool.calls.length, 2);
});

test("POST create voucher - assigns it to the selected email addresses", async () => {
  const pool = makePool((sql, params) => {
    if (sql.includes("FROM users")) {
      assert.deepEqual(params, ["customer@example.invalid", "second@example.invalid"]);
      return [[
        { user_id: 7, email: "customer@example.invalid" },
        { user_id: 8, email: "second@example.invalid" },
      ]];
    }
    if (sql.includes("SELECT voucher_id FROM vouchers WHERE code")) return [[]];
    if (sql.includes("INSERT INTO vouchers")) return [{ insertId: 25 }];
    if (sql.includes("INSERT IGNORE INTO user_vouchers")) return [{ affectedRows: 1 }];
    throw new Error(`Unexpected SQL: ${sql}`);
  });
  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.createAdminVoucher, {
    body: {
      ...validVoucherPayload,
      max_uses: null,
      recipient_emails: ["customer@example.invalid", "second@example.invalid"],
    },
  });

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.data.voucher_id, 25);
  assert.equal(res.body.data.assigned_count, 2);
  assert.equal(pool.calls.filter((call) => call.sql.includes("INSERT IGNORE INTO user_vouchers")).length, 2);
});

test("POST create voucher - rejects an email that is not a registered account", async () => {
  const pool = makePool((sql) => {
    if (sql.includes("FROM users")) return [[]];
    throw new Error(`Unexpected SQL: ${sql}`);
  });
  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.createAdminVoucher, {
    body: {
      ...validVoucherPayload,
      recipient_emails: ["missing@example.invalid"],
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "VOUCHER_RECIPIENT_NOT_FOUND");
  assert.equal(pool.calls.some((call) => call.sql.includes("INSERT INTO vouchers")), false);
});

// 4. PUT không cho giảm max_uses dưới số lượt đã sử dụng
test("PUT update voucher - rejects max uses below actual used count", async () => {
  const pool = makePool((sql) => {
    if (sql.includes("FROM vouchers v") && sql.includes("actual_used_count")) {
      return [[{
        voucher_id: 1,
        used_count: 3,
        actual_used_count: 5,
      }]];
    }

    throw new Error(`Unexpected SQL: ${sql}`);
  });

  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.updateAdminVoucher, {
    params: { voucherId: "1" },
    body: {
      ...validVoucherPayload,
      max_uses: 4,
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.code, "MAX_USES_BELOW_USED_COUNT");
  assert.equal(pool.calls.length, 1);
});

test("PUT update voucher - assigns it to additional selected accounts", async () => {
  const pool = makePool((sql) => {
    if (sql.includes("actual_used_count")) {
      return [[{ voucher_id: 1, used_count: 0, actual_used_count: 0 }]];
    }
    if (sql.includes("voucher_id <> ?")) return [[]];
    if (sql.includes("FROM users")) {
      return [[{ user_id: 9, email: "new-recipient@example.invalid" }]];
    }
    if (sql.includes("UPDATE vouchers SET")) return [{ affectedRows: 1 }];
    if (sql.includes("INSERT IGNORE INTO user_vouchers")) return [{ affectedRows: 1 }];
    throw new Error(`Unexpected SQL: ${sql}`);
  });
  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.updateAdminVoucher, {
    params: { voucherId: "1" },
    body: {
      ...validVoucherPayload,
      max_uses: null,
      recipient_emails: ["new-recipient@example.invalid"],
    },
  });

  assert.equal(res.statusCode, 200);
  assert.match(res.body.message, /cấp mới cho 1 tài khoản/);
  assert.equal(pool.calls.filter((call) => call.sql.includes("INSERT IGNORE INTO user_vouchers")).length, 1);
});

// 5. PATCH bật/tắt voucher
test("PATCH toggle voucher - pauses active voucher", async () => {
  const pool = makePool((sql) => {
    if (sql.includes("SELECT voucher_id, status, is_active")) {
      return [[{
        voucher_id: 1,
        status: "active",
        is_active: 1,
        expires_at: "2099-12-31 23:59:59",
      }]];
    }

    if (sql.includes("UPDATE vouchers SET status")) {
      return [{ affectedRows: 1 }];
    }

    throw new Error(`Unexpected SQL: ${sql}`);
  });

  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.toggleAdminVoucher, {
    params: { voucherId: "1" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.status, "paused");
  assert.equal(res.body.data.is_active, false);
  assert.equal(pool.calls.length, 2);
  assert.deepEqual(pool.calls[1].params, ["paused", 0, 1]);
});

// 6. DELETE từ chối voucher đã được sử dụng
test("DELETE voucher - rejects voucher that has been used", async () => {
  const pool = makePool((sql) => {
    if (sql.includes("FROM vouchers v") && sql.includes("used_total")) {
      return [[{
        voucher_id: 1,
        used_total: 2,
      }]];
    }

    throw new Error(`Unexpected SQL: ${sql}`);
  });

  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.deleteAdminVoucher, {
    params: { voucherId: "1" },
  });

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
  assert.equal(res.body.code, "VOUCHER_ALREADY_USED");
  assert.equal(pool.calls.length, 1);
});

// 7. GET lịch sử sử dụng voucher
test("GET voucher history - returns voucher and usage history", async () => {
  const historyRows = [{
    user_voucher_id: 10,
    user_id: 5,
    full_name: "Nguyen Van A",
    email: "a@example.com",
    usage_status: "used",
    assigned_at: "2026-12-01",
    used_at: "2026-12-05",
    booking_id: 20,
    booking_date: "2026-12-05",
    total_amount: 200000,
    booking_status: "completed",
    payment_status: "paid",
    discount_amount: 40000,
  }];

  const pool = makePool((sql) => {
    if (sql.includes("SELECT voucher_id, code, title FROM vouchers")) {
      return [[{
        voucher_id: 1,
        code: "TEST2026",
        title: "Voucher kiểm thử",
      }]];
    }

    if (sql.includes("FROM user_vouchers uv")) {
      return [historyRows];
    }

    throw new Error(`Unexpected SQL: ${sql}`);
  });

  const controller = createAdminVoucherController({ pool });

  const res = await invoke(controller.getAdminVoucherHistory, {
    params: { voucherId: "1" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.voucher.code, "TEST2026");
  assert.equal(res.body.data.total, 1);
  assert.equal(res.body.data.history[0].user_id, 5);
  assert.equal(res.body.data.history[0].discount_amount, 40000);
  assert.equal(pool.calls.length, 2);
});
