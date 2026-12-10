
const poolDefault = require("../config/database");

const ALLOWED_DAYS = [7, 30, 90];

function calcGrowthPercent(current, previous) {
  const currentValue = Number(current) || 0;
  const previousValue = Number(previous) || 0;

  if (previousValue === 0) {
    return currentValue > 0 ? 100 : 0;
  }

  return Number(
    (((currentValue - previousValue) / previousValue) * 100).toFixed(2)
  );
}

function normalizeRegionName(name) {
  const value = String(name || "").toLowerCase();

  if (value.includes("bắc") || value.includes("north")) {
    return "Miền Bắc";
  }

  if (
    value.includes("trung") ||
    value.includes("central")
  ) {
    return "Miền Trung";
  }

  if (value.includes("nam") || value.includes("south")) {
    return "Miền Nam";
  }

  return null;
}

function createAdminDashboardController(dependencies = {}) {
  const pool = dependencies.pool || poolDefault;

  async function getDashboardOverview(req, res) {
    try {
      const requestedDays = Number(req.query.days || 30);
      const days = ALLOWED_DAYS.includes(requestedDays)
        ? requestedDays
        : 30;

      // 1. Booking and revenue KPIs
      const [kpiRows] = await pool.execute(
        `
        SELECT
          COALESCE(SUM(
            CASE
              WHEN booking_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
               AND payment_status = 'paid'
               AND booking_status <> 'cancelled'
              THEN total_amount ELSE 0
            END
          ), 0) AS current_revenue,

          COALESCE(SUM(
            CASE
              WHEN booking_date < DATE_SUB(NOW(), INTERVAL ? DAY)
               AND payment_status = 'paid'
               AND booking_status <> 'cancelled'
              THEN total_amount ELSE 0
            END
          ), 0) AS previous_revenue,

          COUNT(
            CASE
              WHEN booking_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
              THEN 1
            END
          ) AS current_bookings,

          COUNT(
            CASE
              WHEN booking_date < DATE_SUB(NOW(), INTERVAL ? DAY)
              THEN 1
            END
          ) AS previous_bookings

        FROM bookings
        WHERE booking_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
          AND booking_date < NOW()
        `,
        [days, days, days, days, days * 2]
      );

      const kpi = kpiRows[0] || {};
      const currentRevenue = Number(kpi.current_revenue || 0);
      const previousRevenue = Number(kpi.previous_revenue || 0);
      const currentBookings = Number(kpi.current_bookings || 0);
      const previousBookings = Number(kpi.previous_bookings || 0);

      // 2. Average rating and review count
      const [reviewRows] = await pool.execute(
        `
        SELECT
          COUNT(*) AS total_reviews,
          AVG(rating) AS average_rating
        FROM reviews
        `
      );

      const reviewData = reviewRows[0] || {};

      // 3. Revenue chart
      const [chartRows] = await pool.execute(
        `
        SELECT
          DATE(booking_date) AS date,
          COALESCE(SUM(total_amount), 0) AS revenue,
          COUNT(*) AS bookings
        FROM bookings
        WHERE booking_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
          AND booking_date < NOW()
          AND payment_status = 'paid'
          AND booking_status <> 'cancelled'
        GROUP BY DATE(booking_date)
        ORDER BY date ASC
        `,
        [days]
      );

      // 4. Booking status breakdown
      const [statusRows] = await pool.execute(
        `
        SELECT
          booking_status,
          COUNT(*) AS total
        FROM bookings
        WHERE booking_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
          AND booking_date < NOW()
        GROUP BY booking_status
        `,
        [days]
      );

      const statusMap = {
        confirmed: 0,
        completed: 0,
        pending: 0,
        cancelled: 0
      };

      for (const row of statusRows) {
        if (Object.prototype.hasOwnProperty.call(statusMap, row.booking_status)) {
          statusMap[row.booking_status] = Number(row.total || 0);
        }
      }

      // 5. Top 5 experiences
      const [topExperienceRows] = await pool.execute(
        `
        SELECT
          e.experience_id,
          e.experience_name,
          (
            SELECT ei.image_url
            FROM experience_images ei
            WHERE ei.experience_id = e.experience_id
              AND ei.is_main = 1
            ORDER BY ei.image_id ASC
            LIMIT 1
          ) AS image_url,
          COUNT(DISTINCT b.booking_id) AS total_bookings,
          COALESCE(SUM(bd.quantity), 0) AS total_guests
        FROM booking_details bd
        INNER JOIN bookings b ON b.booking_id = bd.booking_id
        INNER JOIN experiences e ON e.experience_id = bd.experience_id
        WHERE b.booking_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
          AND b.booking_date < NOW()
          AND b.booking_status <> 'cancelled'
        GROUP BY e.experience_id, e.experience_name
        ORDER BY total_bookings DESC, total_guests DESC
        LIMIT 5
        `,
        [days]
      );

      // 6. Regional breakdown
      const [regionRows] = await pool.execute(
        `
        SELECT
          r.region_name,
          COUNT(DISTINCT b.booking_id) AS total_bookings
        FROM bookings b
        INNER JOIN booking_details bd ON bd.booking_id = b.booking_id
        INNER JOIN experiences e ON e.experience_id = bd.experience_id
        INNER JOIN locations l ON l.location_id = e.location_id
        INNER JOIN regions r ON r.region_id = l.region_id
        WHERE b.booking_date >= DATE_SUB(NOW(), INTERVAL ? DAY)
          AND b.booking_date < NOW()
          AND b.booking_status <> 'cancelled'
        GROUP BY r.region_id, r.region_name
        `,
        [days]
      );

      const regionMap = {
        "Miền Bắc": 0,
        "Miền Trung": 0,
        "Miền Nam": 0
      };

      for (const row of regionRows) {
        const regionName = normalizeRegionName(row.region_name);

        if (regionName) {
          regionMap[regionName] += Number(row.total_bookings || 0);
        }
      }

      // 7. Content summary
      const [contentRows] = await pool.execute(
        `
        SELECT
          (SELECT COUNT(*)
           FROM experiences
           WHERE status = 'draft') AS draft_experiences,
          (SELECT COUNT(*) FROM reviews) AS total_reviews
        `
      );

      const content = contentRows[0] || {};

      // 8. Top 5 configured schedules
      // Schema has recurring operating_days, not actual schedule dates.
      const [scheduleRows] = await pool.execute(
        `
        SELECT
          es.schedule_id,
          es.experience_id,
          e.experience_name,
          es.operating_days,
          es.start_time,
          es.end_time,
          COALESCE(booked.booked_guests, 0) AS booked_guests,
          (
            SELECT ei.image_url
            FROM experience_images ei
            WHERE ei.experience_id = e.experience_id
              AND ei.is_main = 1
            ORDER BY ei.image_id ASC
            LIMIT 1
          ) AS image_url
        FROM experience_schedules es
        INNER JOIN experiences e ON e.experience_id = es.experience_id
        LEFT JOIN (
          SELECT
            bd.schedule_id,
            SUM(bd.quantity) AS booked_guests
          FROM booking_details bd
          INNER JOIN bookings b ON b.booking_id = bd.booking_id
          WHERE b.booking_status <> 'cancelled'
          GROUP BY bd.schedule_id
        ) booked ON booked.schedule_id = es.schedule_id
        ORDER BY booked_guests DESC, es.schedule_id ASC
        LIMIT 5
        `
      );

      return res.status(200).json({
        success: true,
        data: {
          period_days: days,
          kpis: {
            revenue: currentRevenue,
            revenue_growth: calcGrowthPercent(
              currentRevenue,
              previousRevenue
            ),
            total_bookings: currentBookings,
            bookings_growth: calcGrowthPercent(
              currentBookings,
              previousBookings
            ),
            average_daily_revenue: Number(
              (currentRevenue / days).toFixed(2)
            ),
            average_rating: Number(
              Number(reviewData.average_rating || 0).toFixed(2)
            )
          },
          revenue_chart: chartRows.map((row) => ({
            date: row.date,
            revenue: Number(row.revenue || 0),
            bookings: Number(row.bookings || 0)
          })),
          booking_status_breakdown: Object.entries(statusMap).map(
            ([status, total]) => ({
              status,
              total
            })
          ),
          top_experiences: topExperienceRows.map((row) => ({
            ...row,
            total_bookings: Number(row.total_bookings || 0),
            total_guests: Number(row.total_guests || 0)
          })),
          region_breakdown: Object.entries(regionMap).map(
            ([region_name, total_bookings]) => ({
              region_name,
              total_bookings
            })
          ),
          content_summary: {
            draft_experiences: Number(content.draft_experiences || 0),
            total_reviews: Number(content.total_reviews || 0)
          },
          upcoming_schedules: scheduleRows.map((row) => ({
            ...row,
            booked_guests: Number(row.booked_guests || 0)
          })),
          coupons: [],
          journey_performance: null
        }
      });
    } catch (error) {
      console.error("Admin dashboard error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve admin dashboard data"
      });
    }
  }

  return { getDashboardOverview };
}

module.exports = {
  createAdminDashboardController,
  calcGrowthPercent,
  normalizeRegionName
};
