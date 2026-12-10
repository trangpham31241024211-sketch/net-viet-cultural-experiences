const express = require('express');
const router = express.Router();
const journeyController = require('../controllers/journeyController');
const { authenticateToken } = require('../middleware/authMiddleware');
/**
* @swagger
* /api/journeys/suggest:
*   post:
*     summary: Gợi ý hành trình thông minh kèm chi phí dự kiến và tọa độ bản đồ
*     tags: [Journeys]
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             properties:
*               region:
*                 type: string
*                 example: Miền Bắc
*               departure:
*                 type: string
*                 example: Trung tâm Hà Nội
*               destination:
*                 type: string
*                 example: Bát Tràng, Gia Lâm, Hà Nội
*               start_date:
*                 type: string
*                 example: "2026-12-07"
*               end_date:
*                 type: string
*                 example: "2026-12-07"
*               interests:
*                 type: array
*                 items:
*                   type: string
*                 example: ["Làng nghề", "Ẩm thực"]
*               travel_style:
*                 type: string
*                 example: Khám phá
*               keyword:
*                 type: string
*                 example: Bát Tràng
*               budget_max:
*                 type: number
*                 example: 1000000
*               guests:
*                 type: integer
*                 example: 2
*     responses:
*       200:
*         description: Danh sách hành trình đề xuất, chi phí và tọa độ bản đồ
*/
router.post('/suggest', journeyController.suggestJourney);
/**
* @swagger
* /api/journeys/calculate-cost:
*   post:
*     summary: Tính tổng chi phí dự kiến khi điều chỉnh danh sách trải nghiệm hoặc số người
*     tags: [Journeys]
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [experience_ids]
*             properties:
*               experience_ids:
*                 type: array
*                 items:
*                   type: integer
*                 example: [13, 18]
*               guests:
*                 type: integer
*                 example: 2
*               budget_max:
*                 type: number
*                 example: 2000000
*     responses:
*       200:
*         description: Chi tiết chi phí ước tính và tọa độ bản đồ
*/
router.post('/calculate-cost', journeyController.calculateJourneyCost);
/**
* @swagger
* /api/journeys/map:
*   get:
*     summary: Lấy địa điểm và tọa độ bản đồ theo danh sách ID trải nghiệm
*     tags: [Journeys]
*     parameters:
*       - in: query
*         name: ids
*         required: true
*         schema:
*           type: string
*         example: "9,13,16"
*     responses:
*       200:
*         description: Danh sách địa điểm kèm latitude và longitude
*/
router.get('/map', journeyController.getMapByExperienceIds);
// Các API lưu và quản lý Hành trình cá nhân (Bắt buộc đăng nhập)
/**
* @swagger
* /api/journeys:
*   get:
*     summary: Lấy danh sách hành trình của tôi
*     tags: [Journeys]
*     security:
*       - bearerAuth: []
*     responses:
*       200:
*         description: Danh sách hành trình đã lưu
*   post:
*     summary: Xác nhận lưu hành trình đã lập
*     tags: [Journeys]
*     security:
*       - bearerAuth: []
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [title, start_date, end_date, items]
*             properties:
*               title:
*                 type: string
*                 example: Khám phá làng gốm Bát Tràng 1 ngày
*               region_name:
*                 type: string
*                 example: Miền Bắc
*               departure:
*                 type: string
*                 example: Trung tâm Hà Nội
*               destination:
*                 type: string
*                 example: Bát Tràng, Gia Lâm, Hà Nội
*               start_date:
*                 type: string
*                 example: "2026-12-07"
*               end_date:
*                 type: string
*                 example: "2026-12-07"
*               guests:
*                 type: integer
*                 example: 2
*               budget_max:
*                 type: number
*                 example: 1500000
*               items:
*                 type: array
*                 items:
*                   type: object
*                   properties:
*                     experience_id:
*                       type: integer
*                     day_number:
*                       type: integer
*                     scheduled_time:
*                       type: string
*                 example:
*                   - experience_id: 13
*                     day_number: 1
*                     scheduled_time: "08:30"
*     responses:
*       201:
*         description: Đã lưu hành trình thành công
*/
router.get('/', authenticateToken, journeyController.getMyJourneys);
router.post('/', authenticateToken, journeyController.createJourney);
/**
* @swagger
* /api/journeys/{journeyId}:
*   get:
*     summary: Lấy chi tiết hành trình kèm tọa độ bản đồ các điểm dừng
*     tags: [Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: journeyId
*         required: true
*         schema:
*           type: integer
*     responses:
*       200:
*         description: Chi tiết hành trình và bản đồ
*/
router.get('/:journeyId', authenticateToken, journeyController.getJourneyDetail);
/**
* @swagger
* /api/journeys/{journeyId}/items:
*   put:
*     summary: Điều chỉnh danh sách trải nghiệm trong hành trình và tính lại chi phí
*     tags: [Journeys]
*     security:
*       - bearerAuth: []
*     parameters:
*       - in: path
*         name: journeyId
*         required: true
*         schema:
*           type: integer
*     requestBody:
*       required: true
*       content:
*         application/json:
*           schema:
*             type: object
*             required: [items]
*             properties:
*               guests:
*                 type: integer
*                 example: 2
*               items:
*                 type: array
*                 items:
*                   type: object
*                 example:
*                   - experience_id: 13
*                     day_number: 1
*                     scheduled_time: "08:30"
*                   - experience_id: 18
*                     day_number: 1
*                     scheduled_time: "13:30"
*     responses:
*       200:
*         description: Đã cập nhật và tính lại tổng chi phí
*/
router.put('/:journeyId/items', authenticateToken, journeyController.updateJourneyItems);
module.exports = router;
