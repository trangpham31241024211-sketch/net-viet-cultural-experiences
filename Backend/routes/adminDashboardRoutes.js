
const express = require("express");
const router = express.Router();

const {
  createAuthMiddleware
} = require("../middleware/authMiddleware");

const {
  createAdminDashboardController
} = require("../controllers/adminDashboardController");

const {
  authenticateToken,
  requireAdmin
} = createAuthMiddleware();

const dashboardController = createAdminDashboardController();

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard overview
 *     description: Returns dashboard KPIs, revenue chart, booking statistics, top experiences, regional breakdown and schedules.
 *     tags:
 *       - Admin Dashboard
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           enum: [7, 30, 90]
 *           default: 30
 *         description: Reporting period in days
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 *       500:
 *         description: Internal server error
 */
router.get(
  "/dashboard",
  authenticateToken,
  requireAdmin,
  dashboardController.getDashboardOverview
);

module.exports = router;
