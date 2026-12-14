const pool = require('../config/database');

const REQUIRED_COLUMNS = {
  cart_items: [
    'cart_item_id', 'user_id', 'experience_id', 'schedule_id',
    'experience_date', 'quantity', 'is_selected', 'created_at', 'updated_at'
  ],
  experience_schedules: [
    'schedule_id', 'experience_id', 'operating_days', 'start_time',
    'end_time', 'schedule_note', 'max_capacity'
  ],
  experience_pricing: [
    'price_id', 'experience_id', 'price_from', 'price_to', 'price_unit',
    'price_note', 'price_label', 'age_group', 'is_default',
    'effective_from', 'effective_to'
  ],
  experiences: [
    'experience_id', 'experience_name', 'status', 'duration_text',
    'category_id', 'location_id'
  ],
  categories: ['category_id', 'category_name'],
  locations: ['location_id', 'location_name', 'province'],
  experience_images: ['experience_id', 'is_main', 'image_url'],
  booking_details: [
    'booking_id', 'experience_id', 'schedule_id', 'experience_date', 'quantity'
  ],
  bookings: ['booking_id', 'booking_status']
};

function indexColumns(indexes, name) {
  return indexes
    .filter((index) => index.INDEX_NAME === name)
    .sort((a, b) => a.SEQ_IN_INDEX - b.SEQ_IN_INDEX)
    .map((index) => index.COLUMN_NAME);
}

async function runMigration() {
  const tableNames = Object.keys(REQUIRED_COLUMNS);
  const placeholders = tableNames.map(() => '?').join(', ');
  const [columnRows] = await pool.query(
    `SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME IN (${placeholders})`,
    tableNames
  );
  const actual = new Map();
  for (const row of columnRows) {
    if (!actual.has(row.TABLE_NAME)) actual.set(row.TABLE_NAME, new Map());
    actual.get(row.TABLE_NAME).set(row.COLUMN_NAME, row);
  }

  const missing = [];
  for (const [table, columns] of Object.entries(REQUIRED_COLUMNS)) {
    for (const column of columns) {
      if (table === 'cart_items' && column === 'price_id') continue;
      if (!actual.get(table)?.has(column)) missing.push(`${table}.${column}`);
    }
  }
  if (missing.length) {
    throw new Error(`Cart schema is missing required columns: ${missing.join(', ')}`);
  }

  const priceColumn = actual.get('cart_items').get('price_id');
  if (!priceColumn) {
    await pool.query(
      'ALTER TABLE cart_items ADD COLUMN price_id INT NULL AFTER experience_id'
    );
    console.log('Added cart_items.price_id.');
  } else if (priceColumn.COLUMN_TYPE !== 'int' || priceColumn.IS_NULLABLE !== 'YES') {
    throw new Error('cart_items.price_id exists but is not a nullable INT; manual review is required.');
  } else {
    console.log('cart_items.price_id already exists.');
  }

  // Keep existing cart rows and associate them with the applicable default price.
  await pool.query(
    `UPDATE cart_items ci
     SET ci.price_id = (
       SELECT ep.price_id
       FROM experience_pricing ep
       WHERE ep.experience_id = ci.experience_id
         AND ep.is_default = 1
         AND (ep.effective_from IS NULL OR ep.effective_from <= ci.experience_date)
         AND (ep.effective_to IS NULL OR ep.effective_to >= ci.experience_date)
       ORDER BY ep.effective_from DESC, ep.price_id DESC
       LIMIT 1
     )
     WHERE ci.price_id IS NULL`
  );

  const [indexRows] = await pool.query(
    `SELECT INDEX_NAME, NON_UNIQUE, SEQ_IN_INDEX, COLUMN_NAME
     FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'cart_items'
     ORDER BY INDEX_NAME, SEQ_IN_INDEX`
  );
  const targetColumns = indexColumns(indexRows, 'uq_user_exp_price_sched_date');
  const targetKey = ['user_id', 'experience_id', 'price_id', 'schedule_id', 'experience_date'];
  const targetExists = targetColumns.length > 0;
  if (targetExists && targetColumns.join(',') !== targetKey.join(',')) {
    throw new Error('uq_user_exp_price_sched_date exists with unexpected columns; manual review is required.');
  }

  const oldColumns = indexColumns(indexRows, 'uq_user_exp_sched_date');
  if (!targetExists) {
    const [duplicateRows] = await pool.query(
      `SELECT COUNT(*) AS duplicate_groups
       FROM (
         SELECT user_id, experience_id, price_id, schedule_id, experience_date
         FROM cart_items
         GROUP BY user_id, experience_id, price_id, schedule_id, experience_date
         HAVING COUNT(*) > 1
       ) duplicate_cart_slots`
    );
    if (Number(duplicateRows[0]?.duplicate_groups || 0) > 0) {
      throw new Error('Duplicate cart slots prevent the new unique index; no cart rows were deleted or merged.');
    }
    if (oldColumns.length) {
      await pool.query(
        `ALTER TABLE cart_items
         DROP INDEX uq_user_exp_sched_date,
         ADD UNIQUE KEY uq_user_exp_price_sched_date
           (user_id, experience_id, price_id, schedule_id, experience_date)`
      );
    } else {
      await pool.query(
        `ALTER TABLE cart_items
         ADD UNIQUE KEY uq_user_exp_price_sched_date
           (user_id, experience_id, price_id, schedule_id, experience_date)`
      );
    }
    console.log('Replaced the legacy cart unique key with the price-aware key.');
  } else if (oldColumns.length) {
    await pool.query('ALTER TABLE cart_items DROP INDEX uq_user_exp_sched_date');
    console.log('Removed the legacy cart unique key.');
  }

  const hasPriceIndex = indexRows.some(
    (index) => index.INDEX_NAME === 'fk_cart_price' && index.COLUMN_NAME === 'price_id'
  );
  if (!hasPriceIndex) {
    await pool.query('ALTER TABLE cart_items ADD KEY fk_cart_price (price_id)');
  }

  const [foreignKeys] = await pool.query(
    `SELECT CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
     FROM information_schema.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'cart_items'
       AND CONSTRAINT_NAME = 'fk_cart_price'`
  );
  if (foreignKeys.length) {
    const fk = foreignKeys[0];
    if (fk.COLUMN_NAME !== 'price_id' || fk.REFERENCED_TABLE_NAME !== 'experience_pricing' || fk.REFERENCED_COLUMN_NAME !== 'price_id') {
      throw new Error('fk_cart_price exists but does not reference experience_pricing.price_id.');
    }
  } else {
    const [orphanRows] = await pool.query(
      `SELECT COUNT(*) AS orphan_count
       FROM cart_items ci
       LEFT JOIN experience_pricing ep ON ep.price_id = ci.price_id
       WHERE ci.price_id IS NOT NULL AND ep.price_id IS NULL`
    );
    if (Number(orphanRows[0]?.orphan_count || 0) > 0) {
      throw new Error('Orphan cart_items.price_id values prevent adding the foreign key.');
    }
    try {
      await pool.query(
        `ALTER TABLE cart_items
         ADD CONSTRAINT fk_cart_price
         FOREIGN KEY (price_id) REFERENCES experience_pricing (price_id)
         ON DELETE SET NULL`
      );
    } catch (error) {
      if (error.code !== 'ER_TABLEACCESS_DENIED_ERROR' && !error.message.includes('REFERENCES command denied')) {
        throw error;
      }
      console.warn('The database role cannot add the optional price foreign key; Cart queries do not require it.');
    }
  }

  console.log('Cart price migration completed.');
}

if (require.main === module) {
  runMigration()
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { runMigration };
