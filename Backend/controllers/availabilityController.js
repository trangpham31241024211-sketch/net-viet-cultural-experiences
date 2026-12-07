
const pool = require('../config/database');

// GET /api/availability/experiences/:id?date=YYYY-MM-DD
// Lấy tình trạng chỗ trống của từng ca trong một ngày
const getExperienceAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { date } = req.query;

        // Kiểm tra ID trải nghiệm
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID trải nghiệm không hợp lệ.'
            });
        }

        // Kiểm tra định dạng ngày
        if (
            typeof date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            new Date(`${date}T00:00:00.000Z`).toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ngày không hợp lệ. Vui lòng dùng định dạng YYYY-MM-DD.'
            });
        }

        // Lấy thông tin trải nghiệm
        const [experiences] = await pool.query(
            `SELECT experience_id, experience_name, max_capacity
             FROM experiences
             WHERE experience_id = ?`,
            [id]
        );

        if (experiences.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy trải nghiệm.'
            });
        }

        const experience = experiences[0];

        if (
            experience.max_capacity === null ||
            experience.max_capacity === undefined
        ) {
            return res.status(409).json({
                success: false,
                message: 'Trải nghiệm chưa được thiết lập sức chứa tối đa.'
            });
        }

        // Lấy các ca và số khách đã đặt của từng ca
        const [schedules] = await pool.query(
            `SELECT
                s.schedule_id,
                s.operating_days,
                s.start_time,
                s.end_time,
                s.schedule_note,
                COALESCE(booked.booked_count, 0) AS booked_count
             FROM experience_schedules s
             LEFT JOIN (
                SELECT
                    bd.schedule_id,
                    SUM(bd.quantity) AS booked_count
                FROM booking_details bd
                INNER JOIN bookings b
                    ON bd.booking_id = b.booking_id
                WHERE bd.experience_id = ?
                    AND bd.experience_date = ?
                    AND b.booking_status IN ('confirmed', 'completed')
                    AND b.payment_status = 'paid'
                GROUP BY bd.schedule_id
             ) booked
                ON s.schedule_id = booked.schedule_id
             WHERE s.experience_id = ?
             ORDER BY s.start_time ASC`,
            [id, date, id]
        );

        const data = schedules.map(schedule => {
            const maxCapacity = Number(experience.max_capacity);
            const bookedCount = Number(schedule.booked_count);
            const remaining = Math.max(0, maxCapacity - bookedCount);

            return {
                schedule_id: schedule.schedule_id,
                operating_days: schedule.operating_days,
                start_time: schedule.start_time,
                end_time: schedule.end_time,
                schedule_note: schedule.schedule_note,
                max_capacity: maxCapacity,
                booked_count: bookedCount,
                remaining,
                is_full: remaining === 0
            };
        });

        return res.status(200).json({
            success: true,
            experience: {
                experience_id: experience.experience_id,
                experience_name: experience.experience_name,
                max_capacity_per_schedule: Number(experience.max_capacity)
            },
            date,
            total_schedules: data.length,
            data
        });

    } catch (error) {
        console.error('Error getting experience availability:', error);

        return res.status(500).json({
            success: false,
            message: 'Không thể lấy tình trạng chỗ trống.',
            error: error.message
        });
    }
};

module.exports = {
    getExperienceAvailability
};
