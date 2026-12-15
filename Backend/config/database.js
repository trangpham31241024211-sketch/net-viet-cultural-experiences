
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const caPath = path.resolve(__dirname, '..', process.env.DB_SSL_CA_PATH);
// Kiểm tra các thông tin kết nối bắt buộc
const requiredEnv = [
    'DB_HOST',
    'DB_USER',
    'DB_PASSWORD',
    'DB_NAME',
    'DB_PORT',
    'DB_SSL_CA_PATH'
];

const missingEnv = requiredEnv.filter(
    (key) => !process.env[key]
);

if (missingEnv.length > 0) {
    throw new Error(
        `Missing database environment variables: ${missingEnv.join(', ')}`
    );
}

// Đọc CA Certificate của Aiven
const caPath = path.resolve(
    __dirname,
    '..',
    process.env.DB_SSL_CA_PATH
);

const ca = fs.readFileSync(caPath);

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    ssl: {
        ca: fs.readFileSync(caPath),
        rejectUnauthorized: true
    },

    ssl: {
        ca,
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
