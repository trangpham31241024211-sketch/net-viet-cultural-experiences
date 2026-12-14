
const express = require("express");
const {
  createAdminBookingController,
} = require("../controllers/adminBookingController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Admin Bookings
 *   description: API quản lý danh sách, tìm kiếm, lọc, xem chi tiết, tạo và cập nhật booking theo quyền Admin.
 * components:
 *   schemas:
 *     AdminBookingStatus:
 *       type: string
 *       enum:
 *         - pending
 *         - confirmed
 *         - completed
 *         - cancelled
 *     AdminBookingPayment:
 *       type: string
 *       enum:
 *         - unpaid
 *         - paid
 *         - refunded
 *     AdminBookingItem:
 *       type: object
 *       required:
 *         - booking_detail_id
 *         - experience_id
 *         - price_id
 *         - age_group
 *         - price_label
 *         - experience_name
 *         - location
 *         - image_url
 *         - experience_date
 *         - slot
 *         - quantity
 *         - unit_price
 *         - subtotal
 *         - item_status
 *         - attended
 *       properties:
 *         booking_detail_id:
 *           type: integer
 *         experience_id:
 *           type: integer
 *         price_id:
 *           type: integer
 *           nullable: true
 *         age_group:
 *           type: string
 *           nullable: true
 *         price_label:
 *           type: string
 *           nullable: true
 *         experience_name:
 *           type: string
 *         location:
 *           type: string
 *           nullable: true
 *         image_url:
 *           type: string
 *           nullable: true
 *         experience_date:
 *           type: string
 *           format: date
 *         slot:
 *           type: string
 *           nullable: true
 *           description: Ưu tiên nhãn đã lưu, sau đó dùng giờ bắt đầu và kết thúc của lịch.
 *         quantity:
 *           type: integer
 *         unit_price:
 *           type: number
 *         subtotal:
 *           type: number
 *         item_status:
 *           $ref: '#/components/schemas/AdminBookingStatus'
 *         attended:
 *           type: boolean
 *     AdminBookingBase:
 *       type: object
 *       required:
 *         - booking_id
 *         - booking_code
 *         - created_date
 *         - created_time
 *         - source
 *         - customer
 *         - booking_status
 *         - payment_status
 *         - payment_method
 *         - transaction_code
 *         - discount_code
 *         - discount_amount
 *         - change_request
 *         - internal_note
 *         - total_amount
 *         - total_guests
 *       properties:
 *         booking_id:
 *           type: integer
 *         booking_code:
 *           type: string
 *           description: NV và ID đệm số 0 đến ít nhất 5 chữ số.
 *         created_date:
 *           type: string
 *           format: date
 *         created_time:
 *           type: string
 *           description: HH:mm
 *         source:
 *           type: string
 *         customer:
 *           type: object
 *           required:
 *             - user_id
 *             - full_name
 *             - email
 *             - phone
 *             - note
 *           properties:
 *             user_id:
 *               type: integer
 *             full_name:
 *               type: string
 *             email:
 *               type: string
 *             phone:
 *               type: string
 *             note:
 *               type: string
 *         booking_status:
 *           $ref: '#/components/schemas/AdminBookingStatus'
 *         payment_status:
 *           $ref: '#/components/schemas/AdminBookingPayment'
 *         payment_method:
 *           type: string
 *         transaction_code:
 *           type: string
 *           nullable: true
 *         discount_code:
 *           type: string
 *           nullable: true
 *         discount_amount:
 *           type: number
 *         change_request:
 *           type: string
 *           nullable: true
 *         internal_note:
 *           type: string
 *         total_amount:
 *           type: number
 *         total_guests:
 *           type: integer
 *           description: Tổng số khách của các dòng chưa hủy.
 *     AdminBookingRow:
 *       allOf:
 *         - $ref: '#/components/schemas/AdminBookingBase'
 *         - type: object
 *           required:
 *             - region
 *             - items_count
 *             - items
 *           properties:
 *             region:
 *               type: string
 *               nullable: true
 *               description: Vùng của dòng đầu tiên, kể cả dòng đã hủy.
 *             items_count:
 *               type: integer
 *               description: Bao gồm cả dòng đã hủy.
 *             items:
 *               type: array
 *               items:
 *                 allOf:
 *                   - $ref: '#/components/schemas/AdminBookingItem'
 *                   - type: object
 *                     required:
 *                       - region_name
 *                     properties:
 *                       region_name:
 *                         type: string
 *     AdminBookingDetail:
 *       allOf:
 *         - $ref: '#/components/schemas/AdminBookingBase'
 *         - type: object
 *           required:
 *             - subtotal_amount
 *             - items
 *             - history
 *           properties:
 *             subtotal_amount:
 *               type: number
 *               description: Tổng thành tiền các dòng chưa hủy.
 *             items:
 *               type: array
 *               items:
 *                 allOf:
 *                   - $ref: '#/components/schemas/AdminBookingItem'
 *                   - type: object
 *                     required:
 *                       - schedule_id
 *                       - capacity_note
 *                       - booked_in_slot
 *                       - cap_in_slot
 *                       - available_in_slot
 *                     properties:
 *                       schedule_id:
 *                         type: integer
 *                         nullable: true
 *                       capacity_note:
 *                         type: string
 *                         nullable: true
 *                       booked_in_slot:
 *                         type: integer
 *                         description: >-
 *                           Tổng khách cùng trải nghiệm và ngày, cùng lịch nếu có schedule_id. Loại booking
 *                           và dòng đã hủy.
 *                       cap_in_slot:
 *                         type: integer
 *                         nullable: true
 *                         enum:
 *                           - null
 *                         description: Hiện luôn trả null.
 *                       available_in_slot:
 *                         type: integer
 *                         nullable: true
 *                         enum:
 *                           - null
 *                         description: Hiện luôn trả null.
 *             history:
 *               type: array
 *               items:
 *                 type: object
 *                 required:
 *                   - log_id
 *                   - action_title
 *                   - actor_name
 *                   - created_at
 *                 properties:
 *                   log_id:
 *                     type: integer
 *                   action_title:
 *                     type: string
 *                   actor_name:
 *                     type: string
 *                   created_at:
 *                     type: string
 *                     description: YYYY-MM-DD HH:mm
 *     AdminBookingList:
 *       type: object
 *       required:
 *         - kpis
 *         - counts
 *         - pagination
 *         - items
 *       properties:
 *         kpis:
 *           type: object
 *           required:
 *             - total_bookings
 *             - pending_bookings
 *             - upcoming_bookings
 *             - change_requests
 *           properties:
 *             total_bookings:
 *               type: integer
 *             pending_bookings:
 *               type: integer
 *             upcoming_bookings:
 *               type: integer
 *               description: Số pending cộng confirmed, không kiểm tra ngày.
 *             change_requests:
 *               type: integer
 *         counts:
 *           type: object
 *           required:
 *             - all
 *             - pending
 *             - confirmed
 *             - completed
 *             - cancelled
 *             - change_request
 *           properties:
 *             all:
 *               type: integer
 *             pending:
 *               type: integer
 *             confirmed:
 *               type: integer
 *             completed:
 *               type: integer
 *             cancelled:
 *               type: integer
 *             change_request:
 *               type: integer
 *         pagination:
 *           type: object
 *           required:
 *             - page
 *             - limit
 *             - total
 *             - total_pages
 *           properties:
 *             page:
 *               type: integer
 *             limit:
 *               type: integer
 *             total:
 *               type: integer
 *               description: Số booking sau lọc.
 *             total_pages:
 *               type: integer
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AdminBookingRow'
 *     AdminBookingError:
 *       type: object
 *       required:
 *         - success
 *         - code
 *         - message
 *       properties:
 *         success:
 *           type: boolean
 *           enum:
 *             - false
 *         code:
 *           type: string
 *         message:
 *           type: string
 *     AdminBookingCreate:
 *       type: object
 *       required:
 *         - customer_name
 *         - customer_phone
 *         - experience_id
 *         - experience_date
 *       properties:
 *         customer_name:
 *           type: string
 *           pattern: \S
 *           description: Tên khách sau khi bỏ khoảng trắng hai đầu phải khác rỗng.
 *         customer_phone:
 *           type: string
 *           pattern: \S
 *           description: Số điện thoại sau khi bỏ khoảng trắng hai đầu phải khác rỗng.
 *         customer_email:
 *           type: string
 *           nullable: true
 *           pattern: ^$|^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$
 *           description: >-
 *             Bỏ trống để tạo tài khoản khách với email tự sinh. Email có giá trị được cắt khoảng trắng và
 *             chuyển thành chữ thường.
 *         experience_id:
 *           type: integer
 *           minimum: 1
 *           maximum: 9007199254740991
 *         experience_date:
 *           type: string
 *           format: date
 *           description: Ngày thực theo YYYY-MM-DD.
 *         schedule_id:
 *           type: integer
 *           minimum: 1
 *           maximum: 9007199254740991
 *           nullable: true
 *           description: Mặc định không chọn lịch. Lịch được chọn phải thuộc trải nghiệm.
 *         slot_label:
 *           type: string
 *           maxLength: 50
 *           description: Cắt khoảng trắng. Nhãn trống hoặc thiếu dùng giờ của lịch nếu có, nếu không lưu null.
 *         guests:
 *           type: integer
 *           minimum: 1
 *           maximum: 9007199254740991
 *           description: Bắt buộc khi thiếu price_items. Nếu có price_items thì bỏ qua guests.
 *         price_items:
 *           type: array
 *           items:
 *             type: object
 *             required:
 *               - price_id
 *               - quantity
 *             properties:
 *               price_id:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 9007199254740991
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 9007199254740991
 *           minItems: 1
 *           description: Mỗi phần tử tạo một dòng. Số khách bằng tổng quantity.
 *         payment_status:
 *           type: string
 *           enum:
 *             - unpaid
 *             - paid
 *             - refunded
 *           default: unpaid
 *         customer_note:
 *           type: string
 *           default: ''
 *           nullable: true
 *           description: Ghi chú khách hàng, rỗng lưu null.
 *       anyOf:
 *         - required:
 *             - guests
 *         - required:
 *             - price_items
 *     AdminBookingUpdateItem:
 *       oneOf:
 *         - type: object
 *           required:
 *             - action
 *             - experience_date
 *           properties:
 *             action:
 *               type: string
 *               enum:
 *                 - reschedule
 *             experience_date:
 *               type: string
 *               format: date
 *               description: Ngày thực theo YYYY-MM-DD.
 *             slot_label:
 *               type: string
 *               maxLength: 50
 *               description: Bỏ qua để giữ nhãn cũ. Chuỗi rỗng sau trim xóa nhãn.
 *         - type: object
 *           required:
 *             - action
 *           properties:
 *             action:
 *               type: string
 *               enum:
 *                 - toggle_attended
 *             attended:
 *               type: boolean
 *               description: Bỏ qua để đảo giá trị hiện tại.
 *         - type: object
 *           required:
 *             - action
 *           properties:
 *             action:
 *               type: string
 *               enum:
 *                 - cancel
 *   parameters:
 *     AdminBookingId:
 *       name: bookingId
 *       in: path
 *       required: true
 *       description: ID số của booking, không dùng mã có tiền tố NV.
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 9007199254740991
 *       example: 42
 *   responses:
 *     AdminBookingUnauthorized:
 *       description: >-
 *         Cần phiên đăng nhập hợp lệ. AUTH_TOKEN_REQUIRED — Vui lòng đăng nhập để tiếp tục.
 *         AUTH_TOKEN_EXPIRED — Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. AUTH_TOKEN_INVALID —
 *         Token đăng nhập không hợp lệ. ACCOUNT_INACTIVE — Tài khoản không còn khả dụng. Vui lòng đăng nhập
 *         lại.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminBookingError'
 *           examples:
 *             AUTH_TOKEN_REQUIRED:
 *               value:
 *                 success: false
 *                 code: AUTH_TOKEN_REQUIRED
 *                 message: Vui lòng đăng nhập để tiếp tục.
 *             AUTH_TOKEN_EXPIRED:
 *               value:
 *                 success: false
 *                 code: AUTH_TOKEN_EXPIRED
 *                 message: Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.
 *             AUTH_TOKEN_INVALID:
 *               value:
 *                 success: false
 *                 code: AUTH_TOKEN_INVALID
 *                 message: Token đăng nhập không hợp lệ.
 *             ACCOUNT_INACTIVE:
 *               value:
 *                 success: false
 *                 code: ACCOUNT_INACTIVE
 *                 message: Tài khoản không còn khả dụng. Vui lòng đăng nhập lại.
 *     AdminBookingForbidden:
 *       description: Thiếu quyền Admin. FORBIDDEN — Bạn không có quyền thực hiện thao tác này.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminBookingError'
 *           examples:
 *             FORBIDDEN:
 *               value:
 *                 success: false
 *                 code: FORBIDDEN
 *                 message: Bạn không có quyền thực hiện thao tác này.
 *     AdminBookingFailure:
 *       description: >-
 *         Lỗi máy chủ. AUTH_CONFIG_ERROR — Máy chủ chưa cấu hình JWT_SECRET hợp lệ. AUTH_LOOKUP_FAILED —
 *         Không thể xác thực tài khoản. ADMIN_BOOKING_FAILED — Không thể xử lý yêu cầu booking.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminBookingError'
 *           examples:
 *             AUTH_CONFIG_ERROR:
 *               value:
 *                 success: false
 *                 code: AUTH_CONFIG_ERROR
 *                 message: Máy chủ chưa cấu hình JWT_SECRET hợp lệ.
 *             AUTH_LOOKUP_FAILED:
 *               value:
 *                 success: false
 *                 code: AUTH_LOOKUP_FAILED
 *                 message: Không thể xác thực tài khoản.
 *             ADMIN_BOOKING_FAILED:
 *               value:
 *                 success: false
 *                 code: ADMIN_BOOKING_FAILED
 *                 message: Không thể xử lý yêu cầu booking.
 *     AdminBookingUnavailable:
 *       description: Lỗi kết nối dữ liệu. DATABASE_UNAVAILABLE — Dịch vụ dữ liệu hiện chưa khả dụng.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminBookingError'
 *           examples:
 *             DATABASE_UNAVAILABLE:
 *               value:
 *                 success: false
 *                 code: DATABASE_UNAVAILABLE
 *                 message: Dịch vụ dữ liệu hiện chưa khả dụng.
 *     AdminBookingMissing:
 *       description: Booking không tồn tại. BOOKING_NOT_FOUND — Không tìm thấy booking.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminBookingError'
 *           examples:
 *             BOOKING_NOT_FOUND:
 *               value:
 *                 success: false
 *                 code: BOOKING_NOT_FOUND
 *                 message: Không tìm thấy booking.
 *     AdminBookingInvalidId:
 *       description: ID không phải số nguyên dương an toàn. INVALID_BOOKING_ID — Mã booking không hợp lệ.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminBookingError'
 *           examples:
 *             INVALID_BOOKING_ID:
 *               value:
 *                 success: false
 *                 code: INVALID_BOOKING_ID
 *                 message: Mã booking không hợp lệ.
 */

function createAdminBookingRouter(dependencies = {}) {
  const router = express.Router();

  const controller = createAdminBookingController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  // Tất cả API quản lý booking đều yêu cầu quyền admin.
  router.use(
    middleware.authenticateToken,
    middleware.requireAdmin
  );

  /**
   * @swagger
   * /api/admin/bookings:
   *   get:
   *     tags:
   *       - Admin Bookings
   *     operationId: getAdminBookings
   *     summary: Tìm kiếm, lọc và phân trang booking
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản Admin đang hoạt động. Ví dụ GET
   *       /api/admin/bookings?tab=confirmed&page=1&limit=8. Các bộ lọc kết hợp theo AND. Ngày tham gia, ID
   *       trải nghiệm và vùng có thể khớp ở các dòng khác nhau, kể cả dòng đã hủy. Ngày so sánh theo chuỗi
   *       YYYY-MM-DD, không kiểm tra ngày hợp lệ. KPI và số lượng theo tab tính trên toàn bộ booking. Phân
   *       trang sau lọc và sắp xếp, tối thiểu một trang. Các dòng trong booking xếp theo ngày tham gia rồi ID
   *       dòng tăng dần.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - name: tab
   *         in: query
   *         required: false
   *         description: Lọc trạng thái hoặc chọn change_request để lấy booking có yêu cầu thay đổi.
   *         schema:
   *           type: string
   *           enum:
   *             - all
   *             - pending
   *             - confirmed
   *             - completed
   *             - cancelled
   *             - change_request
   *           default: all
   *       - name: search
   *         in: query
   *         required: false
   *         description: >-
   *           Tìm chuỗi con trong mã booking, tên, email hoặc điện thoại, không phân biệt hoa thường. Mặc
   *           định không tìm kiếm.
   *         schema:
   *           type: string
   *         example: NV00042
   *       - name: experience_date
   *         in: query
   *         required: false
   *         description: Ngày tham gia khớp chính xác. Bỏ trống để lấy mọi ngày.
   *         schema:
   *           type: string
   *           format: date
   *       - name: experience_id
   *         in: query
   *         required: false
   *         description: ID trải nghiệm. Bỏ qua nếu thiếu hoặc không hợp lệ.
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 9007199254740991
   *       - name: payment_status
   *         in: query
   *         required: false
   *         description: Trạng thái thanh toán.
   *         schema:
   *           type: string
   *           enum:
   *             - all
   *             - unpaid
   *             - paid
   *             - refunded
   *           default: all
   *       - name: created_from
   *         in: query
   *         required: false
   *         description: Ngày tạo từ mốc này, bao gồm ngày đã chọn. Mặc định không giới hạn dưới.
   *         schema:
   *           type: string
   *           format: date
   *       - name: created_to
   *         in: query
   *         required: false
   *         description: Ngày tạo đến hết ngày đã chọn. Mặc định không giới hạn trên.
   *         schema:
   *           type: string
   *           format: date
   *       - name: region
   *         in: query
   *         required: false
   *         description: Tên vùng khớp chính xác, phân biệt hoa thường. all bỏ lọc.
   *         schema:
   *           type: string
   *           default: all
   *       - name: status
   *         in: query
   *         required: false
   *         description: Trạng thái booking, kết hợp đồng thời với tab.
   *         schema:
   *           type: string
   *           enum:
   *             - all
   *             - pending
   *             - confirmed
   *             - completed
   *             - cancelled
   *           default: all
   *       - name: sort
   *         in: query
   *         required: false
   *         description: >-
   *           newest theo ID giảm dần, oldest theo ID tăng dần, amount_desc theo tổng tiền giảm dần. Giá trị
   *           khác dùng newest.
   *         schema:
   *           type: string
   *           enum:
   *             - newest
   *             - oldest
   *             - amount_desc
   *           default: newest
   *       - name: page
   *         in: query
   *         required: false
   *         description: Trang không hợp lệ về 1, vượt giới hạn về trang cuối.
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 9007199254740991
   *           default: 1
   *       - name: limit
   *         in: query
   *         required: false
   *         description: Số booking mỗi trang. Không hợp lệ dùng 8, lớn hơn 50 lấy 50.
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 50
   *           default: 8
   *     responses:
   *       '200':
   *         description: Tìm kiếm, lọc và phân trang booking
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - data
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 data:
   *                   $ref: '#/components/schemas/AdminBookingList'
   *             example:
   *               success: true
   *               data:
   *                 kpis:
   *                   total_bookings: 1
   *                   pending_bookings: 0
   *                   upcoming_bookings: 1
   *                   change_requests: 0
   *                 counts:
   *                   all: 1
   *                   pending: 0
   *                   confirmed: 1
   *                   completed: 0
   *                   cancelled: 0
   *                   change_request: 0
   *                 pagination:
   *                   page: 1
   *                   limit: 8
   *                   total: 1
   *                   total_pages: 1
   *                 items:
   *                   - booking_id: 42
   *                     booking_code: NV00042
   *                     created_date: '2026-12-14'
   *                     created_time: 09:15
   *                     source: Admin tạo thủ công
   *                     customer:
   *                       user_id: 11
   *                       full_name: Khách minh họa
   *                       email: demo@example.com
   *                       phone: '0000000000'
   *                       note: ''
   *                     booking_status: confirmed
   *                     payment_status: unpaid
   *                     payment_method: Chưa ghi nhận
   *                     transaction_code: null
   *                     discount_code: null
   *                     discount_amount: 0
   *                     change_request: null
   *                     internal_note: ''
   *                     total_amount: 300000
   *                     total_guests: 2
   *                     region: Miền Bắc
   *                     items_count: 1
   *                     items:
   *                       - booking_detail_id: 81
   *                         experience_id: 5
   *                         price_id: 9
   *                         age_group: null
   *                         price_label: Vé mẫu
   *                         experience_name: Làm gốm minh họa
   *                         location: Địa điểm mẫu
   *                         image_url: null
   *                         experience_date: '2027-01-15'
   *                         slot: 09:00 - 11:00
   *                         quantity: 2
   *                         unit_price: 150000
   *                         subtotal: 300000
   *                         item_status: confirmed
   *                         attended: false
   *                         region_name: Miền Bắc
   *       '400':
   *         description: >-
   *           Bộ lọc không hợp lệ. INVALID_TAB — Tab lọc không hợp lệ. INVALID_PAYMENT_STATUS — Trạng thái
   *           thanh toán không hợp lệ. INVALID_BOOKING_STATUS — Trạng thái booking không hợp lệ.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               INVALID_TAB:
   *                 value:
   *                   success: false
   *                   code: INVALID_TAB
   *                   message: Tab lọc không hợp lệ.
   *               INVALID_PAYMENT_STATUS:
   *                 value:
   *                   success: false
   *                   code: INVALID_PAYMENT_STATUS
   *                   message: Trạng thái thanh toán không hợp lệ.
   *               INVALID_BOOKING_STATUS:
   *                 value:
   *                   success: false
   *                   code: INVALID_BOOKING_STATUS
   *                   message: Trạng thái booking không hợp lệ.
   *       '401':
   *         $ref: '#/components/responses/AdminBookingUnauthorized'
   *       '403':
   *         $ref: '#/components/responses/AdminBookingForbidden'
   *       '500':
   *         $ref: '#/components/responses/AdminBookingFailure'
   *       '503':
   *         $ref: '#/components/responses/AdminBookingUnavailable'
   */
  router.get("/", controller.getAdminBookings);

  /**
   * @swagger
   * /api/admin/bookings/{bookingId}:
   *   get:
   *     tags:
   *       - Admin Bookings
   *     operationId: getAdminBookingDetail
   *     summary: Xem chi tiết booking
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản Admin đang hoạt động. Ví dụ GET /api/admin/bookings/42. Trả thông
   *       tin khách, thanh toán, các dòng theo ID tăng dần và lịch sử theo ID giảm dần. Tổng khách và tạm
   *       tính loại dòng đã hủy. Tổng tiền lấy từ booking.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminBookingId'
   *     responses:
   *       '200':
   *         description: Xem chi tiết booking
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - data
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 data:
   *                   $ref: '#/components/schemas/AdminBookingDetail'
   *             example:
   *               success: true
   *               data:
   *                 booking_id: 42
   *                 booking_code: NV00042
   *                 created_date: '2026-12-14'
   *                 created_time: 09:15
   *                 source: Admin tạo thủ công
   *                 customer:
   *                   user_id: 11
   *                   full_name: Khách minh họa
   *                   email: demo@example.com
   *                   phone: '0000000000'
   *                   note: ''
   *                 booking_status: confirmed
   *                 payment_status: unpaid
   *                 payment_method: Chưa ghi nhận
   *                 transaction_code: null
   *                 discount_code: null
   *                 discount_amount: 0
   *                 change_request: null
   *                 internal_note: ''
   *                 total_amount: 300000
   *                 total_guests: 2
   *                 subtotal_amount: 300000
   *                 items:
   *                   - booking_detail_id: 81
   *                     experience_id: 5
   *                     price_id: 9
   *                     age_group: null
   *                     price_label: Vé mẫu
   *                     experience_name: Làm gốm minh họa
   *                     location: Địa điểm mẫu
   *                     image_url: null
   *                     experience_date: '2027-01-15'
   *                     slot: 09:00 - 11:00
   *                     quantity: 2
   *                     unit_price: 150000
   *                     subtotal: 300000
   *                     item_status: confirmed
   *                     attended: false
   *                     schedule_id: null
   *                     capacity_note: null
   *                     booked_in_slot: 2
   *                     cap_in_slot: null
   *                     available_in_slot: null
   *                 history:
   *                   - log_id: 1
   *                     action_title: Tạo booking thủ công
   *                     actor_name: Admin
   *                     created_at: 2026-12-14 09:15
   *       '400':
   *         $ref: '#/components/responses/AdminBookingInvalidId'
   *       '401':
   *         $ref: '#/components/responses/AdminBookingUnauthorized'
   *       '403':
   *         $ref: '#/components/responses/AdminBookingForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminBookingMissing'
   *       '500':
   *         $ref: '#/components/responses/AdminBookingFailure'
   *       '503':
   *         $ref: '#/components/responses/AdminBookingUnavailable'
   */
  router.get("/:bookingId", controller.getAdminBookingDetail);

  /**
   * @swagger
   * /api/admin/bookings:
   *   post:
   *     tags:
   *       - Admin Bookings
   *     operationId: createAdminBooking
   *     summary: Tạo booking thủ công
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản Admin đang hoạt động. Tạo booking và các dòng ở trạng thái
   *       confirmed. Dùng lại khách có email trùng nếu tài khoản là customer đang active, nếu chưa có thì tạo
   *       khách. Ưu tiên price_items kể cả khi gửi guests. Giá phải thuộc trải nghiệm, còn hiệu lực trong
   *       ngày tham gia (gồm hai mốc), cố định và không âm. Nếu chỉ gửi guests cần đúng một giá mặc định còn
   *       hiệu lực. Tổng tiền bằng tổng đơn giá nhân số lượng. Ghi lịch sử tạo booking.
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       description: Dữ liệu minh họa. Thay ID và ngày theo dữ liệu kiểm thử.
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/AdminBookingCreate'
   *           examples:
   *             giaMacDinh:
   *               value:
   *                 customer_name: Khách minh họa
   *                 customer_phone: '0000000000'
   *                 customer_email: demo@example.com
   *                 experience_id: 5
   *                 experience_date: '2027-01-15'
   *                 slot_label: 09:00 - 11:00
   *                 guests: 2
   *             chonGia:
   *               value:
   *                 customer_name: Khách minh họa
   *                 customer_phone: '0000000000'
   *                 customer_email: demo@example.com
   *                 experience_id: 5
   *                 experience_date: '2027-01-15'
   *                 slot_label: 09:00 - 11:00
   *                 price_items:
   *                   - price_id: 9
   *                     quantity: 2
   *     responses:
   *       '201':
   *         description: Tạo booking thủ công thành công.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - message
   *                 - data
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   required:
   *                     - booking_id
   *                     - booking_code
   *                     - booking_status
   *                     - payment_status
   *                     - total_amount
   *                   properties:
   *                     booking_id:
   *                       type: integer
   *                     booking_code:
   *                       type: string
   *                     booking_status:
   *                       type: string
   *                       enum:
   *                         - confirmed
   *                     payment_status:
   *                       $ref: '#/components/schemas/AdminBookingPayment'
   *                     total_amount:
   *                       type: number
   *             example:
   *               success: true
   *               message: Tạo booking thủ công thành công.
   *               data:
   *                 booking_id: 42
   *                 booking_code: NV00042
   *                 booking_status: confirmed
   *                 payment_status: unpaid
   *                 total_amount: 300000
   *       '400':
   *         description: >-
   *           Kiểm tra thông tin khách, lịch và giá. VALIDATION_ERROR — Vui lòng nhập đầy đủ và hợp lệ tên
   *           khách, SĐT, trải nghiệm, ngày tham gia và số khách. INVALID_SCHEDULE — Lịch tham gia không
   *           thuộc trải nghiệm đã chọn. INVALID_PRICE_SELECTION — Một mức giá đã chọn không thuộc trải
   *           nghiệm hoặc không còn hiệu lực. PRICE_SELECTION_REQUIRED — Vui lòng chọn mức giá có số tiền cố
   *           định. PRICE_SELECTION_REQUIRED — Vui lòng chọn một mức giá cụ thể cho trải nghiệm.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               VALIDATION_ERROR:
   *                 value:
   *                   success: false
   *                   code: VALIDATION_ERROR
   *                   message: >-
   *                     Vui lòng nhập đầy đủ và hợp lệ tên khách, SĐT, trải nghiệm, ngày tham gia và số
   *                     khách.
   *               INVALID_SCHEDULE:
   *                 value:
   *                   success: false
   *                   code: INVALID_SCHEDULE
   *                   message: Lịch tham gia không thuộc trải nghiệm đã chọn.
   *               INVALID_PRICE_SELECTION:
   *                 value:
   *                   success: false
   *                   code: INVALID_PRICE_SELECTION
   *                   message: Một mức giá đã chọn không thuộc trải nghiệm hoặc không còn hiệu lực.
   *               PRICE_SELECTION_REQUIRED:
   *                 value:
   *                   success: false
   *                   code: PRICE_SELECTION_REQUIRED
   *                   message: Vui lòng chọn mức giá có số tiền cố định.
   *               PRICE_SELECTION_REQUIRED_DEFAULT:
   *                 value:
   *                   success: false
   *                   code: PRICE_SELECTION_REQUIRED
   *                   message: Vui lòng chọn một mức giá cụ thể cho trải nghiệm.
   *       '401':
   *         $ref: '#/components/responses/AdminBookingUnauthorized'
   *       '403':
   *         $ref: '#/components/responses/AdminBookingForbidden'
   *       '404':
   *         description: >-
   *           Thiếu trải nghiệm hoặc giá mặc định hiệu lực. EXPERIENCE_NOT_FOUND — Không tìm thấy trải
   *           nghiệm. EXPERIENCE_PRICE_NOT_FOUND — Không tìm thấy mức giá phù hợp cho trải nghiệm.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               EXPERIENCE_NOT_FOUND:
   *                 value:
   *                   success: false
   *                   code: EXPERIENCE_NOT_FOUND
   *                   message: Không tìm thấy trải nghiệm.
   *               EXPERIENCE_PRICE_NOT_FOUND:
   *                 value:
   *                   success: false
   *                   code: EXPERIENCE_PRICE_NOT_FOUND
   *                   message: Không tìm thấy mức giá phù hợp cho trải nghiệm.
   *       '409':
   *         description: >-
   *           Email đã thuộc tài khoản không phải khách hàng hoặc không hoạt động.
   *           CUSTOMER_ACCOUNT_UNAVAILABLE — Tài khoản khách hàng hiện không khả dụng.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               CUSTOMER_ACCOUNT_UNAVAILABLE:
   *                 value:
   *                   success: false
   *                   code: CUSTOMER_ACCOUNT_UNAVAILABLE
   *                   message: Tài khoản khách hàng hiện không khả dụng.
   *       '500':
   *         $ref: '#/components/responses/AdminBookingFailure'
   *       '503':
   *         $ref: '#/components/responses/AdminBookingUnavailable'
   */
  router.post("/", controller.createAdminBooking);

  /**
   * @swagger
   * /api/admin/bookings/{bookingId}/status:
   *   patch:
   *     tags:
   *       - Admin Bookings
   *     operationId: updateAdminBookingStatus
   *     summary: Cập nhật trạng thái booking
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản Admin đang hoạt động. Cho phép mọi chuyển đổi giữa pending,
   *       confirmed, completed và cancelled, kể cả giữ nguyên trạng thái hoặc mở lại booking đã hủy. Không có
   *       điều kiện chặn theo trạng thái cũ hoặc thanh toán. Khi hủy, tất cả dòng được đánh dấu cancelled.
   *       Khi chuyển sang trạng thái khác, dòng đã hủy vẫn bị hủy. Không tính lại tổng tiền.
   *       resolve_change_request bằng true xóa yêu cầu thay đổi. Ghi lịch sử chuyển trạng thái.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminBookingId'
   *     requestBody:
   *       required: true
   *       description: Dữ liệu minh họa. Thay ID và ngày theo dữ liệu kiểm thử.
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - booking_status
   *             properties:
   *               booking_status:
   *                 $ref: '#/components/schemas/AdminBookingStatus'
   *               resolve_change_request:
   *                 type: boolean
   *                 default: false
   *           examples:
   *             xacNhan:
   *               value:
   *                 booking_status: confirmed
   *                 resolve_change_request: true
   *     responses:
   *       '200':
   *         description: Cập nhật trạng thái booking thành công.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - message
   *                 - data
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   required:
   *                     - booking_id
   *                     - previous_status
   *                     - booking_status
   *                     - change_request_resolved
   *                   properties:
   *                     booking_id:
   *                       type: integer
   *                     previous_status:
   *                       $ref: '#/components/schemas/AdminBookingStatus'
   *                     booking_status:
   *                       $ref: '#/components/schemas/AdminBookingStatus'
   *                     change_request_resolved:
   *                       type: boolean
   *             example:
   *               success: true
   *               message: Cập nhật trạng thái booking thành công.
   *               data:
   *                 booking_id: 42
   *                 previous_status: pending
   *                 booking_status: confirmed
   *                 change_request_resolved: true
   *       '400':
   *         description: >-
   *           ID sai, trạng thái ngoài danh sách hoặc cờ xử lý không phải boolean. VALIDATION_ERROR — Thông
   *           tin trạng thái booking không hợp lệ.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               VALIDATION_ERROR:
   *                 value:
   *                   success: false
   *                   code: VALIDATION_ERROR
   *                   message: Thông tin trạng thái booking không hợp lệ.
   *       '401':
   *         $ref: '#/components/responses/AdminBookingUnauthorized'
   *       '403':
   *         $ref: '#/components/responses/AdminBookingForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminBookingMissing'
   *       '500':
   *         $ref: '#/components/responses/AdminBookingFailure'
   *       '503':
   *         $ref: '#/components/responses/AdminBookingUnavailable'
   */
  router.patch(
    "/:bookingId/status",
    controller.updateAdminBookingStatus
  );

  /**
   * @swagger
   * /api/admin/bookings/{bookingId}/note:
   *   patch:
   *     tags:
   *       - Admin Bookings
   *     operationId: updateAdminBookingNote
   *     summary: Cập nhật hoặc xóa ghi chú nội bộ
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản Admin đang hoạt động. Kiểm tra tối đa 2000 ký tự trước khi cắt
   *       khoảng trắng hai đầu. Chuỗi rỗng hoặc toàn khoảng trắng xóa ghi chú, lưu null và trả chuỗi rỗng.
   *       Ghi lịch sử thao tác.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminBookingId'
   *     requestBody:
   *       required: true
   *       description: Dữ liệu minh họa. Thay ID và ngày theo dữ liệu kiểm thử.
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - internal_note
   *             properties:
   *               internal_note:
   *                 type: string
   *                 maxLength: 2000
   *           examples:
   *             capNhat:
   *               value:
   *                 internal_note: Gọi lại trước giờ tham gia.
   *             xoa:
   *               value:
   *                 internal_note: ''
   *     responses:
   *       '200':
   *         description: Cập nhật ghi chú nội bộ thành công.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - message
   *                 - data
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   required:
   *                     - booking_id
   *                     - internal_note
   *                   properties:
   *                     booking_id:
   *                       type: integer
   *                     internal_note:
   *                       type: string
   *             example:
   *               success: true
   *               message: Cập nhật ghi chú nội bộ thành công.
   *               data:
   *                 booking_id: 42
   *                 internal_note: Gọi lại trước giờ tham gia.
   *       '400':
   *         description: >-
   *           ID sai, thiếu ghi chú, sai kiểu hoặc quá dài. VALIDATION_ERROR — Ghi chú không hợp lệ hoặc vượt
   *           quá 2000 ký tự.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               VALIDATION_ERROR:
   *                 value:
   *                   success: false
   *                   code: VALIDATION_ERROR
   *                   message: Ghi chú không hợp lệ hoặc vượt quá 2000 ký tự.
   *       '401':
   *         $ref: '#/components/responses/AdminBookingUnauthorized'
   *       '403':
   *         $ref: '#/components/responses/AdminBookingForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminBookingMissing'
   *       '500':
   *         $ref: '#/components/responses/AdminBookingFailure'
   *       '503':
   *         $ref: '#/components/responses/AdminBookingUnavailable'
   */
  router.patch(
    "/:bookingId/note",
    controller.updateAdminBookingNote
  );

  /**
   * @swagger
   * /api/admin/bookings/{bookingId}/items/{detailId}:
   *   patch:
   *     tags:
   *       - Admin Bookings
   *     operationId: updateAdminBookingItem
   *     summary: Đổi lịch, cập nhật tham gia hoặc hủy một dòng booking
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản Admin đang hoạt động. reschedule đổi ngày và có thể đổi nhãn giờ,
   *       giữ nguyên schedule_id và giá. toggle_attended đặt hoặc đảo cờ tham gia. cancel đặt attended về
   *       false, tính lại tổng tiền từ các dòng chưa hủy và hủy booking nếu không còn dòng nào hoạt động.
   *       Dòng đã hủy chỉ cho phép cancel lại. Mỗi thao tác thành công đều được ghi lịch sử.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminBookingId'
   *       - name: detailId
   *         in: path
   *         required: true
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 9007199254740991
   *         example: 81
   *         description: booking_detail_id thuộc booking, khác với ID trải nghiệm.
   *     requestBody:
   *       required: true
   *       description: Dữ liệu minh họa. Thay ID và ngày theo dữ liệu kiểm thử.
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/AdminBookingUpdateItem'
   *           examples:
   *             doiLich:
   *               value:
   *                 action: reschedule
   *                 experience_date: '2027-01-16'
   *                 slot_label: 09:00 - 11:00
   *             diemDanh:
   *               value:
   *                 action: toggle_attended
   *                 attended: true
   *             huy:
   *               value:
   *                 action: cancel
   *     responses:
   *       '200':
   *         description: Cập nhật trải nghiệm trong booking thành công.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - message
   *                 - data
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   required:
   *                     - booking_id
   *                     - booking_detail_id
   *                     - action
   *                   properties:
   *                     booking_id:
   *                       type: integer
   *                     booking_detail_id:
   *                       type: integer
   *                     action:
   *                       type: string
   *                       enum:
   *                         - reschedule
   *                         - toggle_attended
   *                         - cancel
   *             example:
   *               success: true
   *               message: Cập nhật trải nghiệm trong booking thành công.
   *               data:
   *                 booking_id: 42
   *                 booking_detail_id: 81
   *                 action: reschedule
   *       '400':
   *         description: >-
   *           ID, thao tác hoặc dữ liệu đi kèm sai. VALIDATION_ERROR — Thông tin thao tác không hợp lệ.
   *           INVALID_RESCHEDULE_DATA — Ngày tham gia hoặc khung giờ không hợp lệ. INVALID_ATTENDED_VALUE —
   *           Trạng thái tham gia phải là true hoặc false.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               VALIDATION_ERROR:
   *                 value:
   *                   success: false
   *                   code: VALIDATION_ERROR
   *                   message: Thông tin thao tác không hợp lệ.
   *               INVALID_RESCHEDULE_DATA:
   *                 value:
   *                   success: false
   *                   code: INVALID_RESCHEDULE_DATA
   *                   message: Ngày tham gia hoặc khung giờ không hợp lệ.
   *               INVALID_ATTENDED_VALUE:
   *                 value:
   *                   success: false
   *                   code: INVALID_ATTENDED_VALUE
   *                   message: Trạng thái tham gia phải là true hoặc false.
   *       '401':
   *         $ref: '#/components/responses/AdminBookingUnauthorized'
   *       '403':
   *         $ref: '#/components/responses/AdminBookingForbidden'
   *       '404':
   *         description: >-
   *           Không có dòng thuộc booking đã chọn. BOOKING_ITEM_NOT_FOUND — Không tìm thấy trải nghiệm trong
   *           booking.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               BOOKING_ITEM_NOT_FOUND:
   *                 value:
   *                   success: false
   *                   code: BOOKING_ITEM_NOT_FOUND
   *                   message: Không tìm thấy trải nghiệm trong booking.
   *       '409':
   *         description: >-
   *           Không thể đổi lịch hoặc điểm danh dòng đã hủy. ITEM_ALREADY_CANCELLED — Trải nghiệm này đã bị
   *           hủy.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminBookingError'
   *             examples:
   *               ITEM_ALREADY_CANCELLED:
   *                 value:
   *                   success: false
   *                   code: ITEM_ALREADY_CANCELLED
   *                   message: Trải nghiệm này đã bị hủy.
   *       '500':
   *         $ref: '#/components/responses/AdminBookingFailure'
   *       '503':
   *         $ref: '#/components/responses/AdminBookingUnavailable'
   */
  router.patch(
    "/:bookingId/items/:detailId",
    controller.updateAdminBookingItem
  );

  /**
   * @swagger
   * /api/admin/bookings/{bookingId}/resend-confirmation:
   *   post:
   *     tags:
   *       - Admin Bookings
   *     operationId: resendAdminBookingConfirmation
   *     summary: Ghi nhận yêu cầu gửi lại xác nhận booking
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản Admin đang hoạt động. Ví dụ POST
   *       /api/admin/bookings/42/resend-confirmation, không gửi body. Mỗi lần gọi ghi thêm lịch sử. Hệ thống
   *       chưa gửi email thật và luôn trả email_sent bằng false.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminBookingId'
   *     responses:
   *       '200':
   *         description: Đã ghi nhận yêu cầu gửi lại xác nhận.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - message
   *                 - data
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   required:
   *                     - booking_id
   *                     - customer_name
   *                     - customer_email
   *                     - email_sent
   *                     - note
   *                   properties:
   *                     booking_id:
   *                       type: integer
   *                     customer_name:
   *                       type: string
   *                     customer_email:
   *                       type: string
   *                     email_sent:
   *                       type: boolean
   *                       enum:
   *                         - false
   *                     note:
   *                       type: string
   *             example:
   *               success: true
   *               message: Đã ghi nhận yêu cầu gửi lại xác nhận.
   *               data:
   *                 booking_id: 42
   *                 customer_name: Khách minh họa
   *                 customer_email: demo@example.com
   *                 email_sent: false
   *                 note: Hệ thống hiện chỉ ghi nhận lịch sử, chưa tích hợp gửi email thật.
   *       '400':
   *         $ref: '#/components/responses/AdminBookingInvalidId'
   *       '401':
   *         $ref: '#/components/responses/AdminBookingUnauthorized'
   *       '403':
   *         $ref: '#/components/responses/AdminBookingForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminBookingMissing'
   *       '500':
   *         $ref: '#/components/responses/AdminBookingFailure'
   *       '503':
   *         $ref: '#/components/responses/AdminBookingUnavailable'
   */
  router.post(
    "/:bookingId/resend-confirmation",
    controller.resendAdminBookingConfirmation
  );

  return router;
}

const router = createAdminBookingRouter();

router.createAdminBookingRouter = createAdminBookingRouter;

module.exports = router;
