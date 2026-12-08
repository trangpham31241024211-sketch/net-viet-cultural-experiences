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
const journeyRoutes = require('./routes/journeyRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');

const app = express();
const availabilityRoutes = require('./routes/availabilityRoutes');

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', scheduleRoutes);
app.use('/api/experiences', experienceRoutes);
app.use('/api/users', userRoutes);
app.use('/api/journeys', journeyRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);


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

// Khởi động server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
