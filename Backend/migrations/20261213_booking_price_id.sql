-- One-time migration. Back up the database before applying.

-- Keep the generic card price as the only default for experiences 1 and 2.
UPDATE experience_pricing
SET is_default = 0
WHERE experience_id IN (1, 2)
  AND age_group = 'adult'
  AND is_default = 1;

-- Replace the approximate hourly kayak range with the agreed per-session adult rate.
UPDATE experience_pricing
SET price_from = 100000,
    price_to = 100000,
    price_unit = 'người/ca',
    price_note = NULL,
    price_label = 'Người lớn - 100.000 VND',
    age_group = 'adult',
    is_default = 1
WHERE experience_id = 34
  AND age_group = 'all';

-- Add the child session rate without duplicating it if already present.
INSERT INTO experience_pricing
    (experience_id, price_from, price_to, price_unit, price_note,
     price_label, age_group, is_default)
SELECT 34, 50000, 50000, 'người/ca', NULL,
       'Trẻ em - 50.000 VND', 'child', 0
WHERE NOT EXISTS (
    SELECT 1
    FROM experience_pricing
    WHERE experience_id = 34
      AND age_group = 'child'
);

-- Preserve existing cart rows by attaching their default price where available.
ALTER TABLE cart_items
    ADD COLUMN price_id INT NULL AFTER experience_id;

UPDATE cart_items ci
SET ci.price_id = (
    SELECT ep.price_id
    FROM experience_pricing ep
    WHERE ep.experience_id = ci.experience_id
      AND ep.is_default = 1
    ORDER BY ep.effective_from DESC, ep.price_id DESC
    LIMIT 1
)
WHERE ci.price_id IS NULL;

ALTER TABLE cart_items
    DROP INDEX uq_user_exp_sched_date,
    ADD UNIQUE KEY uq_user_exp_price_sched_date
        (user_id, experience_id, price_id, schedule_id, experience_date),
    ADD KEY fk_cart_price (price_id),
    ADD CONSTRAINT fk_cart_price
        FOREIGN KEY (price_id) REFERENCES experience_pricing (price_id)
        ON DELETE SET NULL;
