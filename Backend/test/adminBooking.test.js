
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createAdminBookingController,
} = require("../controllers/adminBookingController");

const controller = createAdminBookingController();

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

async function invoke(handler, { params = {}, body = {}, query = {} } = {}) {
  const req = { params, body, query };
  const res = makeResponse();

  await handler(req, res);

  return res;
}
function makeDetailPool({ bookingRows = [], itemRows = [], logRows = [] } = {}) {
  const calls = [];

  return {
    calls,

    async query(sql, params = []) {
      calls.push({ sql, params });

      if (sql.includes("FROM bookings b") && sql.includes("WHERE b.booking_id = ?")) {
        return [bookingRows];
      }

      if (sql.includes("FROM booking_details bd") && sql.includes("WHERE bd.booking_id = ?")) {
        return [itemRows];
      }

      if (sql.includes("FROM booking_logs")) {
        return [logRows];
      }

      throw new Error(`Unexpected SQL query: ${sql}`);
    },
  };
}
function makeListPool({ bookingRows = [], detailRows = [] } = {}) {
  const calls = [];

  return {
    calls,

    async query(sql, params = []) {
      calls.push({ sql, params });

      if (sql.includes("FROM bookings b") && sql.includes("ORDER BY b.booking_id DESC")) {
        return [bookingRows];
      }

      if (sql.includes("FROM booking_details bd") && sql.includes("WHERE bd.booking_id IN (?)")) {
        return [detailRows];
      }

      throw new Error(`Unexpected SQL query: ${sql}`);
    },
  };
}
function makeStatusPool({ bookingRows = [] } = {}) {
  const calls = [];
  const transaction = {
    began: false,
    committed: false,
    rolledBack: false,
    released: false,
  };

  const connection = {
    async beginTransaction() {
      transaction.began = true;
    },

    async commit() {
      transaction.committed = true;
    },

    async rollback() {
      transaction.rolledBack = true;
    },

    release() {
      transaction.released = true;
    },

    async query(sql, params = []) {
      calls.push({ sql, params });

      if (sql.includes("SELECT booking_id, booking_status")) {
        return [bookingRows];
      }

      if (sql.includes("UPDATE bookings")) {
        return [{ affectedRows: 1 }];
      }

      if (sql.includes("UPDATE booking_detail_tracking")) {
        return [{ affectedRows: 2 }];
      }

      if (sql.includes("INSERT INTO booking_detail_tracking")) {
        return [{ affectedRows: 0 }];
      }

      if (sql.includes("INSERT INTO booking_admin_meta")) {
        return [{ affectedRows: 1 }];
      }

      if (sql.includes("INSERT INTO booking_logs")) {
        return [{ insertId: 1 }];
      }

      throw new Error(`Unexpected SQL query: ${sql}`);
    },
  };

  return {
    calls,
    transaction,

    async getConnection() {
      return connection;
    },
  };
}
function makeNotePool({ bookingRows = [] } = {}) {
  const calls = [];
  const transaction = {
    began: false,
    committed: false,
    rolledBack: false,
    released: false,
  };

  const connection = {
    async beginTransaction() {
      transaction.began = true;
    },
    async commit() {
      transaction.committed = true;
    },
    async rollback() {
      transaction.rolledBack = true;
    },
    release() {
      transaction.released = true;
    },
    async query(sql, params = []) {
      calls.push({ sql, params });

      if (sql.includes("SELECT booking_id") && sql.includes("FROM bookings")) {
        return [bookingRows];
      }

      if (sql.includes("INSERT INTO booking_admin_meta")) {
        return [{ affectedRows: 1 }];
      }

      if (sql.includes("INSERT INTO booking_logs")) {
        return [{ insertId: 1 }];
      }

      throw new Error(`Unexpected SQL query: ${sql}`);
    },
  };

  return {
    calls,
    transaction,
    async getConnection() {
      return connection;
    },
  };
}
function makeItemPool({
  itemRows = [],
  totalRows = [{ total_amount: 100000, active_items: 1 }],
} = {}) {
  const calls = [];
  const transaction = {
    began: false,
    committed: false,
    rolledBack: false,
    released: false,
  };

  const connection = {
    async beginTransaction() {
      transaction.began = true;
    },
    async commit() {
      transaction.committed = true;
    },
    async rollback() {
      transaction.rolledBack = true;
    },
    release() {
      transaction.released = true;
    },
    async query(sql, params = []) {
      calls.push({ sql, params });

      if (sql.includes("FROM booking_details bd") && sql.includes("FOR UPDATE")) {
        return [itemRows];
      }

      if (sql.includes("SELECT COALESCE(SUM(")) {
        return [totalRows];
      }

      if (
        sql.includes("UPDATE booking_details") ||
        sql.includes("INSERT INTO booking_detail_tracking") ||
        sql.includes("UPDATE bookings") ||
        sql.includes("INSERT INTO booking_logs")
      ) {
        return [{ affectedRows: 1 }];
      }

      throw new Error(`Unexpected SQL query: ${sql}`);
    },
  };

  return {
    calls,
    transaction,
    async getConnection() {
      return connection;
    },
  };
}
function makeResendPool({ bookingRows = [] } = {}) {
  const calls = [];

  return {
    calls,
    async query(sql, params = []) {
      calls.push({ sql, params });

      if (sql.includes("FROM bookings b") && sql.includes("INNER JOIN users")) {
        return [bookingRows];
      }

      if (sql.includes("INSERT INTO booking_logs")) {
        return [{ insertId: 1 }];
      }

      throw new Error(`Unexpected SQL query: ${sql}`);
    },
  };
}
test("GET booking detail - rejects invalid booking ID", async () => {
  const res = await invoke(controller.getAdminBookingDetail, {
    params: { bookingId: "abc" },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "INVALID_BOOKING_ID");
});

test("POST create booking - rejects missing required fields", async () => {
  const res = await invoke(controller.createAdminBooking);

  assert.equal(res.statusCode, 400);
});

test("POST create booking - rejects malformed price_items", async () => {
  const res = await invoke(controller.createAdminBooking, {
    body: {
      customer_name: "Khách thử nghiệm",
      customer_phone: "0900000000",
      experience_id: 34,
      experience_date: "2026-12-20",
      price_items: [{ price_id: "invalid", quantity: 1 }],
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "VALIDATION_ERROR");
});

test("POST create booking - calculates each selected price_id separately", async () => {
  const detailInserts = [];
  const connection = {
    async beginTransaction() {},
    async commit() {},
    async rollback() {},
    release() {},
    async query(sql, params = []) {
      if (sql.includes("SELECT experience_id, experience_name")) {
        return [[{ experience_id: 34, experience_name: "Kayak" }]];
      }
      if (sql.includes("FROM experience_pricing")) {
        const prices = {
          101: { price_id: 101, price_from: "100000.00", price_to: "100000.00" },
          102: { price_id: 102, price_from: "50000.00", price_to: "50000.00" },
        };
        const row = prices[params[0]];
        return [row && params[1] === 34 ? [row] : []];
      }
      if (sql.includes("FROM users")) {
        return [[{ user_id: 5, role: "customer", account_status: "active" }]];
      }
      if (sql.includes("INSERT INTO bookings")) return [{ insertId: 88 }];
      if (sql.includes("INSERT INTO booking_details")) {
        detailInserts.push(params);
        return [{ insertId: detailInserts.length }];
      }
      return [{ insertId: 1, affectedRows: 1 }];
    },
  };
  const testController = createAdminBookingController({
    pool: { async getConnection() { return connection; } },
  });

  const res = await invoke(testController.createAdminBooking, {
    body: {
      customer_name: "Khách thử nghiệm",
      customer_phone: "0900000000",
      customer_email: "customer@example.com",
      experience_id: 34,
      experience_date: "2026-12-20",
      price_items: [
        { price_id: 101, quantity: 1 },
        { price_id: 102, quantity: 1 },
      ],
    },
  });

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.data.total_amount, 150000);
  assert.equal(detailInserts.length, 2);
  assert.deepEqual(detailInserts.map((row) => [row[2], row[5], row[6], row[7]]), [
    [101, 1, 100000, 100000],
    [102, 1, 50000, 50000],
  ]);
});

test("PATCH booking status - rejects invalid booking ID", async () => {
  const res = await invoke(controller.updateAdminBookingStatus, {
    params: { bookingId: "abc" },
    body: {
      booking_status: "confirmed",
      resolve_change_request: false,
    },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "VALIDATION_ERROR");
});

test("PATCH booking status - rejects invalid status", async () => {
  const res = await invoke(controller.updateAdminBookingStatus, {
    params: { bookingId: "1" },
    body: {
      booking_status: "processing",
      resolve_change_request: false,
    },
  });

  assert.equal(res.statusCode, 400);
});

test("PATCH booking note - rejects invalid note", async () => {
  const res = await invoke(controller.updateAdminBookingNote, {
    params: { bookingId: "1" },
    body: {
      internal_note: 123,
    },
  });

  assert.equal(res.statusCode, 400);
});

test("PATCH booking item - rejects invalid action", async () => {
  const res = await invoke(controller.updateAdminBookingItem, {
    params: {
      bookingId: "1",
      detailId: "1",
    },
    body: {
      action: "invalid_action",
    },
  });

  assert.equal(res.statusCode, 400);
});

test("POST resend confirmation - rejects invalid booking ID", async () => {
  const res = await invoke(controller.resendAdminBookingConfirmation, {
    params: { bookingId: "abc" },
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, "INVALID_BOOKING_ID");
});
test("GET booking detail - returns 404 when booking does not exist", async () => {
  const pool = makeDetailPool();
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.getAdminBookingDetail, {
    params: { bookingId: "999" },
  });

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.code, "BOOKING_NOT_FOUND");
  assert.equal(pool.calls.length, 1);
});

test("GET booking detail - calculates totals excluding cancelled items", async () => {
  const pool = makeDetailPool({
    bookingRows: [
      {
        booking_id: 12,
        user_id: 5,
        created_date: "2026-12-09",
        created_time: "10:30",
        total_amount: 100000,
        booking_status: "confirmed",
        payment_status: "paid",
        customer_note: "Gọi trước khi đến",
        customer_name: "Nguyen Van A",
        customer_email: "a@example.com",
        customer_phone: "0900000000",
        source: "Admin",
        payment_method: "Chuyển khoản",
        transaction_code: "TX001",
        discount_code: null,
        discount_amount: 0,
        change_request: null,
        internal_note: "Khách đã xác nhận",
      },
    ],

    itemRows: [
      {
        booking_detail_id: 101,
        experience_id: 1,
        schedule_id: null,
        experience_date: "2026-12-15",
        quantity: 2,
        unit_price: 50000,
        subtotal: 100000,
        experience_name: "Trải nghiệm làng nghề",
        location: "Hà Nội",
        capacity_note: "Vui lòng liên hệ trước",
        start_time: null,
        end_time: null,
        slot_label: null,
        item_status: "confirmed",
        attended: 0,
        image_url: null,
        booked_in_slot: 8,
      },
      {
        booking_detail_id: 102,
        experience_id: 2,
        schedule_id: null,
        experience_date: "2026-12-16",
        quantity: 3,
        unit_price: 50000,
        subtotal: 150000,
        experience_name: "Trải nghiệm đã hủy",
        location: "Bắc Ninh",
        capacity_note: null,
        start_time: null,
        end_time: null,
        slot_label: null,
        item_status: "cancelled",
        attended: 0,
        image_url: null,
        booked_in_slot: 0,
      },
    ],

    logRows: [
      {
        log_id: 1,
        action_title: "Tạo booking",
        actor_name: "Admin",
        created_at: "2026-12-09 10:30",
      },
    ],
  });

  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.getAdminBookingDetail, {
    params: { bookingId: "12" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const data = res.body.data;

  assert.equal(data.booking_code, "NV00012");
  assert.equal(data.subtotal_amount, 100000);
  assert.equal(data.total_guests, 2);
  assert.equal(data.items.length, 2);

  assert.equal(data.items[0].item_status, "confirmed");
  assert.equal(data.items[0].slot, null);
  assert.equal(data.items[0].capacity_note, "Vui lòng liên hệ trước");
  assert.equal(data.items[0].cap_in_slot, null);
  assert.equal(data.items[0].available_in_slot, null);

  assert.equal(data.items[1].item_status, "cancelled");
  assert.equal(data.history.length, 1);
  assert.equal(pool.calls.length, 3);
});
test("GET bookings - returns empty list with zero KPIs", async () => {
  const pool = makeListPool();
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.getAdminBookings);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const data = res.body.data;

  assert.equal(data.kpis.total_bookings, 0);
  assert.equal(data.kpis.pending_bookings, 0);
  assert.equal(data.kpis.upcoming_bookings, 0);
  assert.equal(data.kpis.change_requests, 0);
  assert.equal(data.counts.all, 0);
  assert.equal(data.pagination.page, 1);
  assert.equal(data.pagination.limit, 8);
  assert.equal(data.pagination.total, 0);
  assert.deepEqual(data.items, []);
  assert.equal(pool.calls.length, 1);
});

test("GET bookings - keeps KPIs based on all bookings when filtering", async () => {
  const pool = makeListPool({
    bookingRows: [
      {
        booking_id: 3,
        user_id: 1,
        created_date: "2026-12-09",
        created_time: "10:00",
        total_amount: 200000,
        booking_status: "pending",
        payment_status: "unpaid",
        customer_note: "",
        customer_name: "Nguyen Van A",
        customer_email: "a@example.com",
        customer_phone: "0900000001",
        source: "Website",
        payment_method: "Chuyển khoản",
        discount_amount: 0,
        change_request: null,
        internal_note: "",
      },
      {
        booking_id: 2,
        user_id: 2,
        created_date: "2026-12-08",
        created_time: "09:00",
        total_amount: 300000,
        booking_status: "confirmed",
        payment_status: "paid",
        customer_note: "",
        customer_name: "Tran Thi B",
        customer_email: "b@example.com",
        customer_phone: "0900000002",
        source: "Website",
        payment_method: "Chuyển khoản",
        discount_amount: 0,
        change_request: "Muốn đổi ngày",
        internal_note: "",
      },
    ],
  });

  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.getAdminBookings, {
    query: { tab: "pending" },
  });

  assert.equal(res.statusCode, 200);

  const data = res.body.data;

  assert.equal(data.kpis.total_bookings, 2);
  assert.equal(data.kpis.pending_bookings, 1);
  assert.equal(data.kpis.upcoming_bookings, 2);
  assert.equal(data.kpis.change_requests, 1);

  assert.equal(data.counts.all, 2);
  assert.equal(data.counts.confirmed, 1);
  assert.equal(data.pagination.total, 1);
  assert.equal(data.items.length, 1);
  assert.equal(data.items[0].booking_id, 3);
  assert.equal(pool.calls.length, 2);
});

test("GET bookings - sorts and paginates by booking ID", async () => {
  const pool = makeListPool({
    bookingRows: [3, 2, 1].map((id) => ({
      booking_id: id,
      user_id: id,
      created_date: "2026-12-09",
      created_time: "10:00",
      total_amount: id * 100000,
      booking_status: "confirmed",
      payment_status: "paid",
      customer_note: "",
      customer_name: `Customer ${id}`,
      customer_email: `customer${id}@example.com`,
      customer_phone: "",
      source: "Website",
      payment_method: "Chuyển khoản",
      discount_amount: 0,
      change_request: null,
      internal_note: "",
    })),
  });

  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.getAdminBookings, {
    query: {
      sort: "oldest",
      page: "2",
      limit: "1",
    },
  });

  assert.equal(res.statusCode, 200);

  const data = res.body.data;

  assert.equal(data.pagination.page, 2);
  assert.equal(data.pagination.limit, 1);
  assert.equal(data.pagination.total, 3);
  assert.equal(data.pagination.total_pages, 3);
  assert.equal(data.items.length, 1);
  assert.equal(data.items[0].booking_id, 2);
});
test("PATCH booking status - updates status and preserves cancelled items", async () => {
  const pool = makeStatusPool({
    bookingRows: [
      {
        booking_id: 12,
        booking_status: "pending",
      },
    ],
  });

  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingStatus, {
    params: { bookingId: "12" },
    body: {
      booking_status: "confirmed",
      resolve_change_request: true,
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  assert.equal(pool.transaction.began, true);
  assert.equal(pool.transaction.committed, true);
  assert.equal(pool.transaction.rolledBack, false);
  assert.equal(pool.transaction.released, true);

  const trackingUpdate = pool.calls.find((call) =>
    call.sql.includes("UPDATE booking_detail_tracking")
  );

  assert.ok(trackingUpdate);
  assert.match(trackingUpdate.sql, /bdt\.item_status <> 'cancelled'/);
  assert.deepEqual(trackingUpdate.params, ["confirmed", 12, "confirmed"]);

  assert.ok(
    pool.calls.some((call) =>
      call.sql.includes("INSERT INTO booking_admin_meta")
    )
  );

  assert.ok(
    pool.calls.some((call) =>
      call.sql.includes("INSERT INTO booking_logs")
    )
  );
});

test("PATCH booking status - rolls back when booking does not exist", async () => {
  const pool = makeStatusPool();
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingStatus, {
    params: { bookingId: "999" },
    body: {
      booking_status: "confirmed",
      resolve_change_request: false,
    },
  });

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, "BOOKING_NOT_FOUND");

  assert.equal(pool.transaction.began, true);
  assert.equal(pool.transaction.committed, false);
  assert.equal(pool.transaction.rolledBack, true);
  assert.equal(pool.transaction.released, true);

  assert.equal(pool.calls.length, 1);
});
test("PATCH booking note - saves trimmed internal note", async () => {
  const pool = makeNotePool({
    bookingRows: [{ booking_id: 12 }],
  });

  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingNote, {
    params: { bookingId: "12" },
    body: { internal_note: "  Khách cần gọi trước  " },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.internal_note, "Khách cần gọi trước");

  const metaCall = pool.calls.find((call) =>
    call.sql.includes("INSERT INTO booking_admin_meta")
  );

  assert.deepEqual(metaCall.params, [12, "Khách cần gọi trước"]);

  assert.equal(pool.transaction.committed, true);
  assert.equal(pool.transaction.rolledBack, false);
  assert.equal(pool.transaction.released, true);
});

test("PATCH booking note - clears note when input is empty", async () => {
  const pool = makeNotePool({
    bookingRows: [{ booking_id: 12 }],
  });

  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingNote, {
    params: { bookingId: "12" },
    body: { internal_note: "   " },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.internal_note, "");

  const metaCall = pool.calls.find((call) =>
    call.sql.includes("INSERT INTO booking_admin_meta")
  );

  assert.deepEqual(metaCall.params, [12, null]);

  const logCall = pool.calls.find((call) =>
    call.sql.includes("INSERT INTO booking_logs")
  );

  assert.match(logCall.params[1], /Xóa ghi chú nội bộ/i);
  assert.equal(pool.transaction.committed, true);
  assert.equal(pool.transaction.released, true);
});

test("PATCH booking note - returns 404 and rolls back for missing booking", async () => {
  const pool = makeNotePool();
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingNote, {
    params: { bookingId: "999" },
    body: { internal_note: "Test note" },
  });

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, "BOOKING_NOT_FOUND");
  assert.equal(pool.transaction.rolledBack, true);
  assert.equal(pool.transaction.committed, false);
  assert.equal(pool.transaction.released, true);
  assert.equal(pool.calls.length, 1);
});
const sampleBookingItem = {
  booking_detail_id: 5,
  booking_id: 12,
  experience_date: "2026-12-20",
  quantity: 2,
  unit_price: 50000,
  booking_status: "confirmed",
  item_status: "confirmed",
  attended: 0,
  slot_label: "09:00-11:00",
};

test("PATCH booking item - reschedules and preserves slot when omitted", async () => {
  const pool = makeItemPool({
    itemRows: [sampleBookingItem],
  });
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingItem, {
    params: { bookingId: "12", detailId: "5" },
    body: {
      action: "reschedule",
      experience_date: "2026-12-25",
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.action, "reschedule");

  const dateCall = pool.calls.find((call) =>
    call.sql.includes("UPDATE booking_details")
  );
  assert.deepEqual(dateCall.params, ["2026-12-25", 5]);

  const trackingCall = pool.calls.find((call) =>
    call.sql.includes("INSERT INTO booking_detail_tracking")
  );
  assert.equal(trackingCall.params[3], "09:00-11:00");

  assert.equal(pool.transaction.committed, true);
  assert.equal(pool.transaction.released, true);
});

test("PATCH booking item - toggles attended status", async () => {
  const pool = makeItemPool({
    itemRows: [sampleBookingItem],
  });
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingItem, {
    params: { bookingId: "12", detailId: "5" },
    body: { action: "toggle_attended" },
  });

  assert.equal(res.statusCode, 200);

  const trackingCall = pool.calls.find((call) =>
    call.sql.includes("INSERT INTO booking_detail_tracking")
  );

  assert.equal(trackingCall.params[2], 1);
  assert.equal(pool.transaction.committed, true);
});

test("PATCH booking item - cancels item and recalculates booking total", async () => {
  const pool = makeItemPool({
    itemRows: [sampleBookingItem],
    totalRows: [{ total_amount: 50000, active_items: 1 }],
  });
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingItem, {
    params: { bookingId: "12", detailId: "5" },
    body: { action: "cancel" },
  });

  assert.equal(res.statusCode, 200);

  const cancelCall = pool.calls.find((call) =>
    call.sql.includes("INSERT INTO booking_detail_tracking")
  );
  assert.match(cancelCall.sql, /item_status = 'cancelled'/);

  const updateBookingCall = pool.calls.find((call) =>
    call.sql.includes("UPDATE bookings")
  );
  assert.deepEqual(updateBookingCall.params, [50000, 1, 12]);

  assert.equal(pool.transaction.committed, true);
  assert.equal(pool.transaction.released, true);
});

test("PATCH booking item - rejects already cancelled item", async () => {
  const pool = makeItemPool({
    itemRows: [{
      ...sampleBookingItem,
      item_status: "cancelled",
    }],
  });
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingItem, {
    params: { bookingId: "12", detailId: "5" },
    body: {
      action: "toggle_attended",
    },
  });

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, "ITEM_ALREADY_CANCELLED");
  assert.equal(pool.transaction.rolledBack, true);
  assert.equal(pool.transaction.committed, false);
});

test("PATCH booking item - returns 404 when item does not exist", async () => {
  const pool = makeItemPool();
  const testController = createAdminBookingController({ pool });

  const res = await invoke(testController.updateAdminBookingItem, {
    params: { bookingId: "12", detailId: "999" },
    body: {
      action: "toggle_attended",
    },
  });

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, "BOOKING_ITEM_NOT_FOUND");
  assert.equal(pool.transaction.rolledBack, true);
  assert.equal(pool.transaction.released, true);
});
test("POST resend confirmation - records request without sending real email", async () => {
  const pool = makeResendPool({
    bookingRows: [{
      booking_id: 12,
      full_name: "Nguyen Van A",
      email: "customer@example.com",
    }],
  });

  const testController = createAdminBookingController({ pool });

  const res = await invoke(
    testController.resendAdminBookingConfirmation,
    {
      params: { bookingId: "12" },
    }
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.booking_id, 12);
  assert.equal(res.body.data.customer_name, "Nguyen Van A");
  assert.equal(res.body.data.customer_email, "customer@example.com");
  assert.equal(res.body.data.email_sent, false);

  const logCall = pool.calls.find((call) =>
    call.sql.includes("INSERT INTO booking_logs")
  );

  assert.ok(logCall);
  assert.equal(logCall.params[0], 12);
  assert.match(logCall.params[1], /customer@example\.com/);
  assert.equal(logCall.params[2], "Admin");
});

test("POST resend confirmation - returns 404 when booking does not exist", async () => {
  const pool = makeResendPool();
  const testController = createAdminBookingController({ pool });

  const res = await invoke(
    testController.resendAdminBookingConfirmation,
    {
      params: { bookingId: "999" },
    }
  );

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, "BOOKING_NOT_FOUND");
  assert.equal(pool.calls.length, 1);
});