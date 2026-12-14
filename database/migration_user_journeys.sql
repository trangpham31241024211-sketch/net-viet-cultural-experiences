
CREATE TABLE IF NOT EXISTS user_journeys (
    journey_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    experience_id INT NULL,
    title VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    duration_label VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    guests INT NOT NULL DEFAULT 1,
    price_per_person DECIMAL(12,2) NOT NULL DEFAULT 0,
    route_summary TEXT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'planned',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_user_journeys_user (user_id),
    INDEX idx_user_journeys_experience (experience_id),

    CONSTRAINT fk_user_journeys_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_user_journeys_experience
        FOREIGN KEY (experience_id)
        REFERENCES experiences(experience_id)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS user_journey_stops (
    stop_id INT AUTO_INCREMENT PRIMARY KEY,
    journey_id INT NOT NULL,
    stop_order INT NOT NULL DEFAULT 1,
    stop_time TIME NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    stop_status VARCHAR(50) NOT NULL DEFAULT 'Đã lên lịch',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_journey_stops_journey (journey_id),

    CONSTRAINT fk_journey_stops_journey
        FOREIGN KEY (journey_id)
        REFERENCES user_journeys(journey_id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
