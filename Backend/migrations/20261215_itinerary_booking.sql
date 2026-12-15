-- Back up the database before applying this migration.

ALTER TABLE user_journey_stops
    ADD COLUMN experience_id INT NULL AFTER stop_order,
    ADD COLUMN experience_date DATE NULL AFTER experience_id,
    ADD COLUMN estimated_unit_price DECIMAL(10, 2) NULL AFTER experience_date,
    ADD KEY idx_user_journey_stops_experience (experience_id),
    ADD CONSTRAINT fk_user_journey_stops_experience
        FOREIGN KEY (experience_id) REFERENCES experiences (experience_id)
        ON DELETE SET NULL;

ALTER TABLE bookings
    ADD COLUMN journey_id INT NULL AFTER user_id,
    ADD KEY idx_bookings_journey_id (journey_id),
    ADD CONSTRAINT fk_bookings_journey
        FOREIGN KEY (journey_id) REFERENCES user_journeys (journey_id)
        ON DELETE SET NULL;
