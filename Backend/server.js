const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const express = require('express');
const path = require('path');
const cors = require('cors');
const pool = require('./config/database');
const experienceRoutes = require('./routes/experienceRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const adminExperienceRoutes = require('./routes/adminExperienceRoutes');
const adminBookingRoutes = require('./routes/adminBookingRoutes');
const adminVoucherRoutes = require('./routes/adminVoucherRoutes');
const diaryRoutes = require('./routes/diaryRoutes');
const myExperienceRoutes = require('./routes/myExperienceRoutes');
const journeyRoutes = require('./routes/journeyRoutes');
const cartRoutes = require('./routes/cartRoutes');
const availabilityRoutes = require('./routes/availabilityRoutes');
const adminScheduleRoutes = require('./routes/adminScheduleRoutes');
const adminContentRoutes = require('./routes/adminContentRoutes');
const adminContentController = require('./controllers/adminContentController');
const paymentRoutes = require('./routes/paymentRoutes');
const adminReviewRoutes = require('./routes/adminReviewRoutes');
const adminDashboardRoutes = require('./routes/adminDashboardRoutes');
const myJourneyRoutes = require('./routes/myJourneyRoutes');
const voucherRoutes = require('./routes/voucherRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminPuzzleRoutes = require('./routes/adminPuzzleRoutes');
const puzzleRoutes = require('./models/puzzleRoutes');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Chỉ public avatar và ảnh review.
// Ảnh Diary được truy cập qua API có xác thực.
app.use(
    '/uploads/avatars',
    express.static(path.join(__dirname, 'uploads', 'avatars'))
);
app.use(
    '/uploads/reviews',
    express.static(path.join(__dirname, 'uploads', 'reviews'))
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api', scheduleRoutes);
app.use('/api/experiences', experienceRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin/experiences', adminExperienceRoutes);
app.use('/api/admin/schedules', adminScheduleRoutes);

app.use('/api/admin/vouchers', adminVoucherRoutes);
app.use('/api/diaries', diaryRoutes);
app.use('/api/my-experiences', myExperienceRoutes);
app.use('/api/journeys', journeyRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/admin/schedules', adminScheduleRoutes);
app.use('/api/admin/bookings', adminBookingRoutes);
app.use('/api/admin/contents', adminContentRoutes);
app.get('/api/guides', adminContentController.getPublicGuideArticles);
app.use('/api/vouchers', voucherRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/vouchers', voucherRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin/bookings', adminBookingRoutes);
app.use('/api/admin', adminDashboardRoutes);
app.use('/api/my-journeys', myJourneyRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin/puzzles', adminPuzzleRoutes);
app.use('/api/puzzles', puzzleRoutes);
// Kiểm tra Backend
app.get('/', (req, res) => {
    res.json({
        message: 'Net Viet Backend API is running!'
    });
});

// Kiểm tra kết nối MySQL
app.get('/api/test-db', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 AS result');
        res.json({
            success: true,
            message: 'MySQL connected successfully!',
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'MySQL connection failed!',
            error: error.message
        });
    }
});

// Chỉ khởi động server khi chạy trực tiếp file này.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
}

module.exports = app;
