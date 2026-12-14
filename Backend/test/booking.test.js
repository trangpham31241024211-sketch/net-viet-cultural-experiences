const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createBookingController,
  isDateAllowedByOperatingDays
} = require('../controllers/bookingController');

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
    }
  };
}

function makeConnection(queryHandler) {
  const calls = [];
  return {
    calls,
    async beginTransaction() {
      calls.push('BEGIN');
    },
    async commit() {
      calls.push('COMMIT');
    },
    async rollback() {
      calls.push('ROLLBACK');
    },
    release() {
      calls.push('RELEASE');
    },
    async query(sql, params = []) {
      calls.push({ sql, params });
      return queryHandler(sql, params);
    }
  };
}

function makePool(connection) {
  return {
    async getConnection() {
      return connection;
    }
  };
}

const ACTIVE_USER = {
  user_id: 7,
  full_name: 'Nguyen Phuc Nhu',
  email: 'nhu@example.com',
  phone: '0901234567',
  account_status: 'active'
};

test('isDateAllowedByOperatingDays - validates explicit weekday lists and exclusions', () => {
  // 2026-12-15 is Tuesday (Thứ Ba)
  assert.equal(isDateAllowedByOperatingDays('Hằng ngày trừ Thứ Ba', '2026-12-15'), false);
  assert.equal(isDateAllowedByOperatingDays('Hằng ngày trừ Thứ Ba', '2026-12-16'), true);
  // 2026-12-16 is Wednesday (Thứ Tư), 2026-12-14 is Monday (Thứ Hai)
  assert.equal(isDateAllowedByOperatingDays('Thứ Tư, Thứ Bảy, Chủ Nhật', '2026-12-16'), true);
  assert.equal(isDateAllowedByOperatingDays('Thứ Tư, Thứ Bảy, Chủ Nhật', '2026-12-14'), false);
  assert.equal(isDateAllowedByOperatingDays('Hằng ngày', '2026-12-15'), true);
  assert.equal(isDateAllowedByOperatingDays('Theo lịch hẹn', '2026-12-15'), true);
});

test('POST createBooking - rejects missing user', async () => {
  const controller = createBookingController({
    pool: makePool(makeConnection(async () => [[]])),
    getTodayVN: () => '2026-12-10'
  });

  const res = makeResponse();
  await controller.createBooking({ user: null, body: {} }, res);

  assert.equal(res.statusCode, 401);
});

test('POST createBooking - rejects empty items or past date', async () => {
  const controller = createBookingController({
    pool: makePool(makeConnection(async () => [[]])),
    getTodayVN: () => '2026-12-10'
  });

  const resEmpty = makeResponse();
  await controller.createBooking({ user: { user_id: 7 }, body: { items: [] } }, resEmpty);
  assert.equal(resEmpty.statusCode, 400);

  const resPast = makeResponse();
  await controller.createBooking(
    {
      user: { user_id: 7 },
      body: {
        items: [
          {
            experience_id: 9,
            schedule_id: 1,
            experience_date: '2026-12-09',
            participants: [{ price_id: 9, quantity: 2 }]
          }
        ]
      }
    },
    resPast
  );
  assert.equal(resPast.statusCode, 400);
});

test('POST createBooking - rejects inactive or incomplete customer profile', async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes('FROM users')) {
      return [[{ ...ACTIVE_USER, full_name: '' }]];
    }
    throw new Error('Unexpected SQL: ' + sql);
  });

  const controller = createBookingController({
    pool: makePool(connection),
    getTodayVN: () => '2026-12-10'
  });

  const res = makeResponse();
  await controller.createBooking(
    {
      user: { user_id: 7 },
      body: {
        items: [
          {
            experience_id: 9,
            schedule_id: 1,
            experience_date: '2026-12-15',
            participants: [{ price_id: 9, quantity: 1 }]
          }
        ]
      }
    },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, 'INCOMPLETE_USER_PROFILE');
  assert.ok(connection.calls.includes('ROLLBACK'));
  assert.ok(connection.calls.includes('RELEASE'));
});

test('POST createBooking - rejects date disallowed by operating_days', async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes('FROM users')) return [[ACTIVE_USER]];
    if (sql.includes('FROM experience_schedules')) {
      return [[{
        schedule_id: 32,
        experience_id: 32,
        operating_days: 'Hằng ngày trừ Thứ Ba',
        max_capacity: 15,
        experience_status: 'active'
      }]];
    }
    throw new Error('Unexpected SQL: ' + sql);
  });

  const controller = createBookingController({
    pool: makePool(connection),
    getTodayVN: () => '2026-12-10'
  });

  const res = makeResponse();
  await controller.createBooking(
    {
      user: { user_id: 7 },
      body: {
        items: [
          {
            experience_id: 32,
            schedule_id: 32,
            experience_date: '2026-12-15', // Tuesday
            participants: [{ price_id: 40, quantity: 1 }]
          }
        ]
      }
    },
    res
  );

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'SCHEDULE_NOT_OPERATING_ON_DATE');
  assert.ok(connection.calls.includes('ROLLBACK'));
});

test('POST createBooking - rejects non-fixed range pricing', async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes('FROM users')) return [[ACTIVE_USER]];
    if (sql.includes('FROM experience_schedules')) {
      return [[{ schedule_id: 1, experience_id: 9, operating_days: 'Hằng ngày', max_capacity: 15, experience_status: 'active' }]];
    }
    if (sql.includes('FROM schedule_shifts')) return [[]];
    if (sql.includes('FROM experience_pricing')) {
      return [[{ price_id: 30, experience_id: 9, price_from: '450000.00', price_to: '900000.00', effective_from: null, effective_to: null }]];
    }
    throw new Error('Unexpected SQL: ' + sql);
  });

  const controller = createBookingController({
    pool: makePool(connection),
    getTodayVN: () => '2026-12-10'
  });

  const res = makeResponse();
  await controller.createBooking(
    {
      user: { user_id: 7 },
      body: {
        items: [
          {
            experience_id: 9,
            schedule_id: 1,
            experience_date: '2026-12-15',
            participants: [{ price_id: 30, quantity: 2 }]
          }
        ]
      }
    },
    res
  );

  assert.equal(res.statusCode, 409);
  assert.ok(connection.calls.includes('ROLLBACK'));
  assert.ok(connection.calls.includes('RELEASE'));
});

test('POST createBooking - rejects when remaining capacity is insufficient', async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes('FROM users')) return [[ACTIVE_USER]];
    if (sql.includes('FROM experience_schedules')) {
      return [[{ schedule_id: 1, experience_id: 9, operating_days: 'Hằng ngày', max_capacity: null, experience_status: 'active' }]];
    }
    if (sql.includes('FROM schedule_shifts')) {
      return [[{ shift_id: 10, max_capacity: 10, is_closed: 0 }]];
    }
    if (sql.includes('FROM experience_pricing')) {
      return [[{ price_id: 9, experience_id: 9, price_from: '290000.00', price_to: '290000.00', effective_from: null, effective_to: null }]];
    }
    if (sql.includes('COALESCE(SUM(bd.quantity), 0)')) {
      return [[{ booked_count: 9 }]];
    }
    throw new Error('Unexpected SQL: ' + sql);
  });

  const controller = createBookingController({
    pool: makePool(connection),
    getTodayVN: () => '2026-12-10'
  });

  const res = makeResponse();
  await controller.createBooking(
    {
      user: { user_id: 7 },
      body: {
        items: [
          {
            experience_id: 9,
            schedule_id: 1,
            experience_date: '2026-12-15',
            participants: [{ price_id: 9, quantity: 2 }]
          }
        ]
      }
    },
    res
  );

  assert.equal(res.statusCode, 409);
  assert.ok(connection.calls.includes('ROLLBACK'));
  assert.ok(connection.calls.includes('RELEASE'));
});

test('POST createBooking - creates pending/unpaid booking using server-side DB prices and user info', async () => {
  const connection = makeConnection(async (sql, params) => {
    if (sql.includes('FROM users')) return [[ACTIVE_USER]];
    if (sql.includes('FROM experience_schedules')) {
      return [[{ schedule_id: 1, experience_id: 32, operating_days: 'Hằng ngày', max_capacity: 15, experience_status: 'active' }]];
    }
    if (sql.includes('FROM schedule_shifts')) return [[]];
    if (sql.includes('FROM experience_pricing')) {
      if (params[0] === 40) {
        return [[{ price_id: 40, experience_id: 32, price_from: '600000.00', price_to: '600000.00', effective_from: null, effective_to: null }]];
      }
      return [[{ price_id: 43, experience_id: 32, price_from: '300000.00', price_to: '300000.00', effective_from: null, effective_to: null }]];
    }
    if (sql.includes('COALESCE(SUM(bd.quantity), 0)')) {
      return [[{ booked_count: 4 }]];
    }
    if (sql.includes('INSERT INTO bookings')) {
      return [{ insertId: 125 }];
    }
    if (sql.includes('INSERT INTO booking_details')) {
      return [{ insertId: 501 }];
    }
    throw new Error('Unexpected SQL: ' + sql);
  });

  const controller = createBookingController({
    pool: makePool(connection),
    getTodayVN: () => '2026-12-10'
  });

  const res = makeResponse();
  await controller.createBooking(
    {
      user: { user_id: 7 },
      body: {
        user_id: 999,
        booking_status: 'confirmed',
        payment_status: 'paid',
        total_amount: 1,
        items: [
          {
            experience_id: 32,
            schedule_id: 1,
            experience_date: '2026-12-15',
            participants: [
              { price_id: 40, quantity: 2, unit_price: 100 },
              { price_id: 43, quantity: 1, unit_price: 100 }
            ]
          }
        ],
        customer_note: 'Gọi trước khi đến'
      }
    },
    res
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.booking_id, 125);
  assert.equal(res.body.data.booking_code, 'NV00125');
  assert.equal(res.body.data.booking_status, 'pending');
  assert.equal(res.body.data.payment_status, 'unpaid');
  assert.equal(res.body.data.total_amount, '1500000.00');
  assert.deepEqual(res.body.data.customer, {
    user_id: 7,
    full_name: 'Nguyen Phuc Nhu',
    email: 'nhu@example.com',
    phone: '0901234567'
  });
  assert.equal(res.body.data.items.length, 2);

  const insertBookingCall = connection.calls.find(
    (c) => typeof c === 'object' && c.sql.includes('INSERT INTO bookings')
  );
  assert.equal(insertBookingCall.params[0], 7);
  assert.equal(insertBookingCall.params[1], '1500000.00');
  assert.ok(connection.calls.includes('COMMIT'));
  assert.ok(connection.calls.includes('RELEASE'));
});

test('POST createBooking - rolls back header if detail insert fails', async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.includes('FROM users')) return [[ACTIVE_USER]];
    if (sql.includes('FROM experience_schedules')) {
      return [[{ schedule_id: 1, experience_id: 9, operating_days: 'Hằng ngày', max_capacity: 15, experience_status: 'active' }]];
    }
    if (sql.includes('FROM schedule_shifts')) return [[]];
    if (sql.includes('FROM experience_pricing')) {
      return [[{ price_id: 9, experience_id: 9, price_from: '290000.00', price_to: '290000.00', effective_from: null, effective_to: null }]];
    }
    if (sql.includes('COALESCE(SUM(bd.quantity), 0)')) {
      return [[{ booked_count: 0 }]];
    }
    if (sql.includes('INSERT INTO bookings')) {
      return [{ insertId: 126 }];
    }
    if (sql.includes('INSERT INTO booking_details')) {
      throw new Error('DB_WRITE_ERROR');
    }
    throw new Error('Unexpected SQL: ' + sql);
  });

  const controller = createBookingController({
    pool: makePool(connection),
    getTodayVN: () => '2026-12-10'
  });

  const res = makeResponse();
  await controller.createBooking(
    {
      user: { user_id: 7 },
      body: {
        items: [
          {
            experience_id: 9,
            schedule_id: 1,
            experience_date: '2026-12-15',
            participants: [{ price_id: 9, quantity: 2 }]
          }
        ]
      }
    },
    res
  );

  assert.equal(res.statusCode, 500);
  assert.ok(connection.calls.includes('ROLLBACK'));
  assert.ok(connection.calls.includes('RELEASE'));
  assert.ok(!connection.calls.includes('COMMIT'));
});
