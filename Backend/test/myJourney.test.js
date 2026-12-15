const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createMyJourneyCancellationController,
  createMyJourneyDetailController,
  createMyJourneyListController,
} = require("../controllers/myJourneyController");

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

function makeController(connection, now) {
  return createMyJourneyCancellationController({
    pool: {
      async getConnection() {
        return connection;
      },
    },
    now: () => new Date(now),
  });
}

async function invoke(handler, { userId = 7, journeyId = "12" } = {}) {
  const req = {
    user: userId === null ? undefined : { user_id: userId },
    params: { journeyId },
  };
  const res = makeResponse();
  await handler(req, res);
  return res;
}

test("GET my journeys filters unbooked plans and exposes cancelled booking status", async () => {
  const calls = [];
  const oldJourney = {
    journey_id: 11,
    user_id: 7,
    status: "planned",
  };
  const bookedJourney = {
    journey_id: 12,
    user_id: 7,
    status: "planned",
    guests: 2,
    price_per_person: 100000,
  };
  const cancelledJourney = {
    journey_id: 13,
    user_id: 7,
    status: "planned",
    guests: 1,
    price_per_person: 50000,
  };
  const controller = createMyJourneyListController({
    pool: {
      async query(sql, params = []) {
        calls.push({ sql, params });
        if (sql.includes("FROM user_journeys")) {
          return [/EXISTS\s*\(\s*SELECT 1\s+FROM bookings/i.test(sql)
            ? [bookedJourney, cancelledJourney]
            : [oldJourney, bookedJourney, cancelledJourney]];
        }
        if (sql.includes("FROM user_journey_stops")) return [[
          { stop_id: 1, journey_id: 12, stop_order: 1, experience_id: 91, title: "Đã đặt 1" },
          { stop_id: 2, journey_id: 12, stop_order: 2, experience_id: 92, title: "Không có lịch 1" },
          { stop_id: 3, journey_id: 12, stop_order: 3, experience_id: 93, title: "Đã đặt 2" },
          { stop_id: 4, journey_id: 12, stop_order: 4, experience_id: 94, title: "Không có lịch 2" },
          { stop_id: 5, journey_id: 13, stop_order: 1, experience_id: 101, title: "Đã hủy" },
        ]];
        if (sql.includes("FROM booking_details")) return [[
          { booking_id: 101, experience_id: 91 },
          { booking_id: 101, experience_id: 93 },
          { booking_id: 102, experience_id: 101 },
        ]];
        if (sql.includes("FROM bookings")) {
          return [[{
            journey_id: 12,
            booking_id: 101,
            total_amount: 200000,
            booking_status: "confirmed",
            payment_status: "paid",
          }, {
            journey_id: 13,
            booking_id: 102,
            total_amount: 50000,
            booking_status: "cancelled",
            payment_status: "unpaid",
          }]];
        }
        throw new Error("Unexpected SQL: " + sql);
      },
    },
  });
  const res = makeResponse();

  await controller({
    user: { user_id: 7 },
    query: { status: "all", page: "1", limit: "20" },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data.items.map((journey) => journey.journey_id), [12, 13]);
  assert.deepEqual(res.body.data.items.map((journey) => journey.status), ["planned", "cancelled"]);
  assert.equal(res.body.data.items[0].latest_booking.booking_id, 101);
  assert.deepEqual(
    res.body.data.items[0].stops.map((stop) => stop.experience_id),
    [91, 93]
  );
  assert.equal(res.body.data.pagination.total, 2);
  assert.equal(res.body.data.counts.cancelled, 1);

  const cancelledRes = makeResponse();
  await controller({
    user: { user_id: 7 },
    query: { status: "cancelled", page: "1", limit: "20" },
  }, cancelledRes);

  assert.equal(cancelledRes.statusCode, 200);
  assert.deepEqual(cancelledRes.body.data.items.map((journey) => journey.journey_id), [13]);
  assert.equal(cancelledRes.body.data.counts.planned, 1);
  assert.equal(cancelledRes.body.data.counts.cancelled, 1);
  assert.equal(calls.length, 8);
});

test("GET my journey detail preserves saved stops and separates the latest booking stops", async () => {
  const controller = createMyJourneyDetailController({
    pool: {
      async query(sql) {
        if (sql.includes("FROM user_journeys")) {
          return [[{
            journey_id: 12,
            guests: 2,
            price_per_person: 100000,
          }]];
        }
        if (sql.includes("FROM user_journey_stops")) {
          return [[
            { stop_id: 1, experience_id: 91, title: "Đã đặt 1" },
            { stop_id: 2, experience_id: 92, title: "Gợi ý chưa đặt 1" },
            { stop_id: 3, experience_id: 93, title: "Đã đặt 2" },
            { stop_id: 4, experience_id: 94, title: "Gợi ý chưa đặt 2" },
          ]];
        }
        if (sql.includes("FROM bookings")) {
          return [[{
            journey_id: 12,
            booking_id: 101,
            booking_status: "confirmed",
            payment_status: "paid",
          }]];
        }
        if (sql.includes("FROM booking_details")) {
          return [[{ experience_id: 91 }, { experience_id: 93 }]];
        }
        throw new Error("Unexpected SQL: " + sql);
      },
    },
  });

  const res = await invoke(controller);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data.stops.map((stop) => stop.experience_id), [91, 92, 93, 94]);
  assert.deepEqual(res.body.data.booked_stops.map((stop) => stop.experience_id), [91, 93]);
});

test("PATCH cancel journey - cancels paid booking at the 48-hour boundary", async () => {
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
        experience_date: "2026-12-20",
        start_time: "08:30:00",
      }]];
    }
    if (sql.includes("UPDATE bookings")) return [{ affectedRows: 1 }];
    throw new Error("Unexpected SQL: " + sql);
  });
  const handler = makeController(connection, "2026-12-18T08:30:00+07:00");

  const res = await invoke(handler);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.booking_status, "cancelled");
  assert.equal(res.body.data.payment_status, "refunded");
  assert.ok(connection.calls.includes("COMMIT"));
  assert.ok(connection.calls.includes("RELEASE"));
});

test("PATCH cancel journey - rejects cancellation inside the 48-hour window", async () => {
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
    throw new Error("Unexpected SQL: " + sql);
  });
  const handler = makeController(connection, "2026-12-18T08:31:00+07:00");

  const res = await invoke(handler);

  assert.equal(res.statusCode, 409);
  assert.ok(connection.calls.includes("ROLLBACK"));
  assert.ok(!connection.calls.some(
    (call) => typeof call === "object" && call.sql.includes("UPDATE bookings")
  ));
});

test("PATCH cancel journey - returns not found when the user has no booking", async () => {
  const connection = makeConnection(async () => [[]]);
  const handler = makeController(connection, "2026-12-18T08:30:00+07:00");

  const res = await invoke(handler);

  assert.equal(res.statusCode, 404);
  assert.ok(connection.calls.includes("ROLLBACK"));
});

test("PATCH cancel journey - rejects unauthenticated requests", async () => {
  const connection = makeConnection(async () => [[]]);
  const handler = makeController(connection, "2026-12-18T08:30:00+07:00");

  const res = await invoke(handler, { userId: null });

  assert.equal(res.statusCode, 401);
  assert.deepEqual(connection.calls, []);
});
