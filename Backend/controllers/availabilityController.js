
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
            `SELECT experience_id, experience_name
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

        // Lấy ca cụ thể trong ngày; schedule_shifts là nguồn chuẩn về sức chứa/trạng thái.
        const [schedules] = await pool.query(
            `SELECT
                ss.shift_id,
                ss.schedule_id,
                ss.start_time,
                ss.end_time,
                ss.max_capacity,
                ss.is_closed,
                COALESCE(booked.booked_count, 0) AS booked_count
             FROM schedule_shifts ss
             LEFT JOIN (
                SELECT
                    bd.experience_id,
                    bd.schedule_id,
                    bd.experience_date,
                    SUM(bd.quantity) AS booked_count
                FROM booking_details bd
                INNER JOIN bookings b
                    ON bd.booking_id = b.booking_id
                WHERE bd.experience_id = ?
                    AND bd.experience_date = ?
                    AND b.booking_status <> 'cancelled'
                GROUP BY bd.experience_id, bd.schedule_id, bd.experience_date
             ) booked
                ON ss.experience_id = booked.experience_id
                AND ss.schedule_id <=> booked.schedule_id
                AND ss.shift_date = booked.experience_date
             WHERE ss.experience_id = ? AND ss.shift_date = ?
             ORDER BY ss.start_time ASC, ss.shift_id ASC`,
            [id, date, id, date]
        );

        const data = schedules.map(schedule => {
            const maxCapacity = Number(schedule.max_capacity) || 0;
            const bookedCount = Number(schedule.booked_count) || 0;
            const remaining = Math.max(0, maxCapacity - bookedCount);

            return {
                shift_id: schedule.shift_id,
                schedule_id: schedule.schedule_id,
                start_time: schedule.start_time,
                end_time: schedule.end_time,
                max_capacity: maxCapacity,
                booked_count: bookedCount,
                remaining,
                is_closed: Number(schedule.is_closed) === 1,
                is_full: remaining === 0
            };
        });

        return res.status(200).json({
            success: true,
            experience: {
                experience_id: experience.experience_id,
                experience_name: experience.experience_name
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
