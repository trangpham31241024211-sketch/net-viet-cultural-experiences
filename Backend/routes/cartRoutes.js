const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticateToken } = require('../middleware/authMiddleware');
// Tất cả API giỏ hàng đều yêu cầu đăng nhập (có JWT Bearer token)
router.use(authenticateToken);
/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Quản lý giỏ trải nghiệm của tài khoản đã đăng nhập
 */
/**
 * @swagger
 * /api/cart:
 *   get:
 *     summary: Xem giỏ trải nghiệm, chỗ trống và tổng tiền
 *     description: Chỉ tính selected_count, total_guests và subtotal_amount từ các mục is_selected = true. available_slots được tính từ sức chứa lịch và booking chưa hủy.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Giỏ hàng và tổng quan
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 items:
 *                   - cart_item_id: 12
 *                     experience_id: 2
 *                     price_id: 2
 *                     age_group: all
 *                     price_label: 250.000 VND
 *                     experience_name: Trải nghiệm văn hóa
 *                     category_name: Làng nghề
 *                     location: Hà Nội
 *                     duration_text: 2 giờ
 *                     main_image: /images/experience-2.jpg
 *                     unit_price: 250000
 *                     price_unit: người
 *                     experience_date: '2026-12-20'
 *                     schedule_id: 48
 *                     time_slot: '09:00 - 11:00'
 *                     quantity: 2
 *                     subtotal: 500000
 *                     is_selected: true
 *                     available_slots: 4
 *                     is_enough_slots: true
 *                 summary:
 *                   total_items_in_cart: 1
 *                   selected_count: 1
 *                   total_guests: 2
 *                   subtotal_amount: 500000
 *       401:
 *         description: Thiếu hoặc token không hợp lệ/hết hạn (AUTH_TOKEN_REQUIRED, AUTH_TOKEN_INVALID, AUTH_TOKEN_EXPIRED, ACCOUNT_INACTIVE)
 *       500:
 *         description: Không thể lấy giỏ trải nghiệm hoặc cấu hình JWT chưa hợp lệ
 *       503:
 *         description: Cơ sở dữ liệu xác thực tạm thời không khả dụng (DATABASE_UNAVAILABLE)
 *   post:
 *     summary: Thêm trải nghiệm vào giỏ hoặc cộng dồn số lượng
 *     description: price_id có thể bỏ trống nếu trải nghiệm chỉ có đúng một mức giá mặc định áp dụng cho ngày đã chọn. Nếu cùng user, experience, price, date và schedule đã có trong giỏ thì API cộng dồn và trả 200; mục mới trả 201. Kiểm tra số chỗ hiện trả 400 khi vượt sức chứa.
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [experience_id, experience_date]
 *             properties:
 *               experience_id:
 *                 type: integer
 *                 example: 2
 *               price_id:
 *                 type: integer
 *                 nullable: true
 *                 description: ID trong experience_pricing; có thể bỏ trống để dùng giá mặc định duy nhất.
 *                 example: 2
 *               schedule_id:
 *                 type: integer
 *                 nullable: true
 *                 description: ID khung giờ trong experience_schedules; gửi null nếu trải nghiệm không chọn khung giờ.
 *                 example: 48
 *               experience_date:
 *                 type: string
 *                 format: date
 *                 example: '2026-12-20'
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *                 example: 2
 *           example:
 *             experience_id: 2
 *             price_id: 2
 *             schedule_id: 48
 *             experience_date: '2026-12-20'
 *             quantity: 2
 *     responses:
 *       200:
 *         description: Mục trùng lịch/ngày đã được cộng dồn
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Đã cập nhật cộng dồn số lượng trong giỏ trải nghiệm!
 *               data:
 *                 cart_item_id: 12
 *                 price_id: 2
 *                 quantity: 4
 *                 available_slots: 8
 *       201:
 *         description: Đã thêm mục mới vào giỏ
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Đã thêm trải nghiệm vào giỏ thành công!
 *               data:
 *                 cart_item_id: 13
 *                 price_id: 2
 *                 quantity: 2
 *                 available_slots: 8
 *       400:
 *         description: Dữ liệu không hợp lệ, cần chọn giá cụ thể, lịch không thuộc trải nghiệm hoặc không đủ chỗ. Các code có thể có là INVALID_PRICE_SELECTION và PRICE_SELECTION_REQUIRED; nhiều lỗi nghiệp vụ chỉ trả message.
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Khung giờ này chỉ còn 1 chỗ trống, không đủ cho 2 người.
 *       401:
 *         description: Chưa xác thực bằng JWT Bearer
 *       404:
 *         description: Không tìm thấy trải nghiệm hoặc mức giá mặc định
 *       500:
 *         description: Không thể thêm vào giỏ trải nghiệm
 *       503:
 *         description: Cơ sở dữ liệu xác thực tạm thời không khả dụng
 */
router.get('/', cartController.getCart);
router.post('/', cartController.addToCart);
/**
 * @swagger
 * /api/cart/{cartItemId}:
 *   put:
 *     summary: Sửa ngày, lịch, mức giá, số lượng hoặc trạng thái chọn của mục giỏ
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cartItemId
 *         required: true
 *         description: ID của mục trong bảng cart_items
 *         schema:
 *           type: integer
 *           minimum: 1
 *         example: 12
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               price_id:
 *                 type: integer
 *                 nullable: true
 *                 description: ID mức giá; null dùng mức mặc định duy nhất nếu có.
 *               experience_date:
 *                 type: string
 *                 format: date
 *               schedule_id:
 *                 type: integer
 *                 nullable: true
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *               is_selected:
 *                 type: boolean
 *                 description: true chọn mục để tính tổng, false bỏ chọn.
 *           example:
 *             price_id: 2
 *             experience_date: '2026-12-20'
 *             schedule_id: 48
 *             quantity: 3
 *             is_selected: true
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Cập nhật giỏ trải nghiệm thành công!
 *       400:
 *         description: Ngày/số lượng không hợp lệ, mức giá/khung giờ không hợp lệ hoặc vượt chỗ trống
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Ngày tham gia hoặc số lượng không hợp lệ.
 *       401:
 *         description: Chưa xác thực bằng JWT Bearer
 *       404:
 *         description: Không tìm thấy mục giỏ hoặc mức giá mặc định
 *       409:
 *         description: Mục cùng lịch và ngày đã tồn tại trong giỏ (ER_DUP_ENTRY)
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               message: Ngày và khung giờ này đã có sẵn trong giỏ hàng của bạn.
 *       500:
 *         description: Không thể cập nhật mục giỏ hàng
 *       503:
 *         description: Cơ sở dữ liệu xác thực tạm thời không khả dụng
 *   delete:
 *     summary: Xóa một trải nghiệm khỏi giỏ
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cartItemId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         example: 12
 *     responses:
 *       200:
 *         description: Đã xóa mục khỏi giỏ
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Đã xóa trải nghiệm khỏi giỏ!
 *       401:
 *         description: Chưa xác thực bằng JWT Bearer
 *       404:
 *         description: Không tìm thấy mục cần xóa
 *       500:
 *         description: Không thể xóa mục giỏ hàng
 *       503:
 *         description: Cơ sở dữ liệu xác thực tạm thời không khả dụng
 */
router.put('/:cartItemId', cartController.updateCartItem);
router.delete('/:cartItemId', cartController.removeCartItem);
/**
 * @swagger
 * /api/cart:
 *   delete:
 *     summary: Xóa toàn bộ trải nghiệm trong giỏ của tài khoản
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Đã làm trống giỏ (kể cả khi giỏ vốn rỗng)
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Đã xóa toàn bộ trải nghiệm trong giỏ.
 *       401:
 *         description: Chưa xác thực bằng JWT Bearer
 *       500:
 *         description: Không thể làm trống giỏ hàng
 *       503:
 *         description: Cơ sở dữ liệu xác thực tạm thời không khả dụng
 */
router.delete('/', cartController.clearCart);
module.exports = router;
