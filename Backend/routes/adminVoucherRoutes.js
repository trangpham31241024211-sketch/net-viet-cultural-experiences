const express = require("express");
const {
  createAdminVoucherController,
} = require("../controllers/adminVoucherController");
const { createAuthMiddleware } = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   - name: Admin Vouchers
 *     description: Quản lý mã giảm giá, theo dõi phân bổ và sử dụng voucher. Các ví dụ chỉ dùng dữ liệu minh họa.
 * components:
 *   schemas:
 *     AdminVoucherCreate:
 *       type: object
 *       required:
 *         - code
 *         - title
 *         - discount_type
 *         - discount_value
 *         - expires_at
 *         - recipient_emails
 *       properties:
 *         code:
 *           type: string
 *           pattern: ^\s*[a-zA-Z0-9_-]{3,50}\s*$
 *           description: Trim và viết hoa trước khi kiểm tra ^[A-Z0-9_-]{3,50}$.
 *         title:
 *           type: string
 *           pattern: \S
 *           description: Tên không được trống sau trim.
 *         eyebrow:
 *           type: string
 *           default: ƯU ĐÃI THÀNH VIÊN
 *           description: Nhãn sau khi áp dụng mặc định và trim phải khác rỗng.
 *         description:
 *           type: string
 *           nullable: true
 *           default: null
 *         discount_type:
 *           type: string
 *           enum:
 *             - percent
 *             - fixed
 *         discount_value:
 *           oneOf:
 *             - type: number
 *               minimum: 0
 *               exclusiveMinimum: true
 *             - type: string
 *               pattern: \S
 *           description: Số hữu hạn dương sau khi chuyển bằng Number. Với percent, tối đa 100.
 *         max_discount_amount:
 *           oneOf:
 *             - type: number
 *               minimum: 0
 *               exclusiveMinimum: true
 *               nullable: true
 *             - type: string
 *           default: null
 *           description: Số hữu hạn dương. Thiếu, null hoặc chuỗi rỗng là không giới hạn.
 *         min_order_amount:
 *           oneOf:
 *             - type: number
 *               minimum: 0
 *               nullable: true
 *             - type: string
 *           default: 0
 *           description: Số hữu hạn không âm. null hoặc chuỗi rỗng chuyển thành 0.
 *         max_uses:
 *           oneOf:
 *             - type: integer
 *               minimum: 1
 *               maximum: 9007199254740991
 *               nullable: true
 *             - type: string
 *           default: null
 *           description: Số nguyên dương an toàn. Thiếu, null hoặc chuỗi rỗng là không giới hạn.
 *         status:
 *           type: string
 *           enum:
 *             - active
 *             - upcoming
 *             - paused
 *             - expired
 *           default: active
 *           description: active và upcoming đặt is_active thành true. paused và expired đặt thành false.
 *         audience:
 *           type: string
 *           default: Tài khoản được chọn
 *           description: Đối tượng sau khi áp dụng mặc định và trim phải khác rỗng.
 *         apply_experiences:
 *           oneOf:
 *             - type: boolean
 *               nullable: true
 *             - type: number
 *             - type: string
 *           default: true
 *           description: Thiếu, null hoặc chuỗi rỗng dùng mặc định. true, 1, "1", "true" bật phạm vi. Giá trị khác tắt.
 *         apply_journeys:
 *           oneOf:
 *             - type: boolean
 *               nullable: true
 *             - type: number
 *             - type: string
 *           default: true
 *           description: Thiếu, null hoặc chuỗi rỗng dùng mặc định. true, 1, "1", "true" bật phạm vi. Giá trị khác tắt.
 *         start_at:
 *           type: string
 *           pattern: ^\d{4}-\d{2}-\d{2}
 *           description: Ngày bắt đầu bằng YYYY-MM-DD và phải được Date của JavaScript phân tích được.
 *           nullable: true
 *           default: null
 *         expires_at:
 *           type: string
 *           pattern: ^\d{4}-\d{2}-\d{2}
 *           description: Bắt buộc ngày hợp lệ có tiền tố YYYY-MM-DD, không trước start_at.
 *         recipient_emails:
 *           type: array
 *           minItems: 1
 *           uniqueItems: true
 *           items:
 *             type: string
 *             format: email
 *           description: Email tài khoản đã đăng ký nhận voucher; cấp cùng transaction tạo voucher.
 *     AdminVoucherUpdate:
 *       type: object
 *       required:
 *         - code
 *         - title
 *         - discount_type
 *         - discount_value
 *       properties:
 *         code:
 *           type: string
 *           pattern: ^\s*[a-zA-Z0-9_-]{3,50}\s*$
 *           description: Trim và viết hoa trước khi kiểm tra ^[A-Z0-9_-]{3,50}$.
 *         title:
 *           type: string
 *           pattern: \S
 *           description: Tên không được trống sau trim.
 *         eyebrow:
 *           type: string
 *           default: ƯU ĐÃI THÀNH VIÊN
 *           description: Nhãn sau khi áp dụng mặc định và trim phải khác rỗng.
 *         description:
 *           type: string
 *           nullable: true
 *           default: null
 *         discount_type:
 *           type: string
 *           enum:
 *             - percent
 *             - fixed
 *         discount_value:
 *           oneOf:
 *             - type: number
 *               minimum: 0
 *               exclusiveMinimum: true
 *             - type: string
 *               pattern: \S
 *           description: Số hữu hạn dương sau khi chuyển bằng Number. Với percent, tối đa 100.
 *         max_discount_amount:
 *           oneOf:
 *             - type: number
 *               minimum: 0
 *               exclusiveMinimum: true
 *               nullable: true
 *             - type: string
 *           default: null
 *           description: Số hữu hạn dương. Thiếu, null hoặc chuỗi rỗng là không giới hạn.
 *         min_order_amount:
 *           oneOf:
 *             - type: number
 *               minimum: 0
 *               nullable: true
 *             - type: string
 *           default: 0
 *           description: Số hữu hạn không âm. null hoặc chuỗi rỗng chuyển thành 0.
 *         max_uses:
 *           oneOf:
 *             - type: integer
 *               minimum: 1
 *               maximum: 9007199254740991
 *               nullable: true
 *             - type: string
 *           default: null
 *           description: Số nguyên dương an toàn. Thiếu, null hoặc chuỗi rỗng là không giới hạn.
 *         status:
 *           type: string
 *           enum:
 *             - active
 *             - upcoming
 *             - paused
 *             - expired
 *           default: active
 *           description: active và upcoming đặt is_active thành true. paused và expired đặt thành false.
 *         audience:
 *           type: string
 *           default: Tất cả khách hàng
 *           description: Đối tượng sau khi áp dụng mặc định và trim phải khác rỗng.
 *         apply_experiences:
 *           oneOf:
 *             - type: boolean
 *               nullable: true
 *             - type: number
 *             - type: string
 *           default: true
 *           description: Thiếu, null hoặc chuỗi rỗng dùng mặc định. true, 1, "1", "true" bật phạm vi. Giá trị khác tắt.
 *         apply_journeys:
 *           oneOf:
 *             - type: boolean
 *               nullable: true
 *             - type: number
 *             - type: string
 *           default: true
 *           description: Thiếu, null hoặc chuỗi rỗng dùng mặc định. true, 1, "1", "true" bật phạm vi. Giá trị khác tắt.
 *         start_at:
 *           type: string
 *           pattern: ^\d{4}-\d{2}-\d{2}
 *           description: Ngày bắt đầu bằng YYYY-MM-DD và phải được Date của JavaScript phân tích được.
 *           nullable: true
 *           default: null
 *         expires_at:
 *           type: string
 *           pattern: ^\d{4}-\d{2}-\d{2}
 *           description: >-
 *             PUT cho phép bỏ trống nhưng cột DATETIME là NOT NULL. Nên gửi ngày hợp lệ từ ngày bắt đầu trở
 *             đi.
 *           nullable: true
 *           default: null
 *         recipient_emails:
 *           type: array
 *           uniqueItems: true
 *           items:
 *             type: string
 *             format: email
 *           description: Email tài khoản được cấp thêm voucher; có thể bỏ trống khi chỉ cập nhật cấu hình.
 *     AdminVoucherDetail:
 *       type: object
 *       required:
 *         - voucher_id
 *         - code
 *         - title
 *         - eyebrow
 *         - description
 *         - discount_type
 *         - discount_value
 *         - max_discount_amount
 *         - min_order_amount
 *         - max_uses
 *         - used_count
 *         - status
 *         - is_active
 *         - audience
 *         - apply_experiences
 *         - apply_journeys
 *         - start_at
 *         - expires_at
 *         - created_at
 *         - updated_at
 *       properties:
 *         voucher_id:
 *           type: integer
 *         code:
 *           type: string
 *         title:
 *           type: string
 *         eyebrow:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         discount_type:
 *           type: string
 *           enum:
 *             - percent
 *             - fixed
 *         discount_value:
 *           type: number
 *         max_discount_amount:
 *           type: number
 *           nullable: true
 *         min_order_amount:
 *           type: number
 *         max_uses:
 *           type: integer
 *           nullable: true
 *         used_count:
 *           type: integer
 *           description: Lấy số lớn hơn giữa bộ đếm lưu và số bản ghi có used_at hoặc trạng thái used.
 *         status:
 *           type: string
 *           enum:
 *             - active
 *             - upcoming
 *             - paused
 *             - expired
 *           description: >-
 *             Ưu tiên hết hạn theo thời gian, sau đó tạm dừng nếu bị tắt hoặc paused, rồi upcoming nếu chưa
 *             bắt đầu. Còn lại dùng trạng thái lưu.
 *         is_active:
 *           type: boolean
 *         audience:
 *           type: string
 *         apply_experiences:
 *           type: boolean
 *         apply_journeys:
 *           type: boolean
 *         start_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         expires_at:
 *           type: string
 *           format: date-time
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *     AdminVoucherHistoryItem:
 *       type: object
 *       required:
 *         - user_voucher_id
 *         - user_id
 *         - full_name
 *         - email
 *         - usage_status
 *         - assigned_at
 *         - used_at
 *         - booking_id
 *         - booking_date
 *         - total_amount
 *         - booking_status
 *         - payment_status
 *         - discount_amount
 *       properties:
 *         user_voucher_id:
 *           type: integer
 *         user_id:
 *           type: integer
 *         full_name:
 *           type: string
 *           nullable: true
 *         email:
 *           type: string
 *           nullable: true
 *         usage_status:
 *           type: string
 *           enum:
 *             - available
 *             - used
 *             - expired
 *         assigned_at:
 *           type: string
 *           format: date-time
 *         used_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         booking_id:
 *           type: integer
 *           nullable: true
 *         booking_date:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         total_amount:
 *           oneOf:
 *             - type: string
 *               pattern: ^-?[0-9]+([.][0-9]+)?$
 *               nullable: true
 *             - type: number
 *           description: Giá trị DECIMAL trả nguyên từ truy vấn, có thể là chuỗi hoặc số.
 *         booking_status:
 *           type: string
 *           nullable: true
 *         payment_status:
 *           type: string
 *           nullable: true
 *         discount_amount:
 *           oneOf:
 *             - type: string
 *               pattern: ^-?[0-9]+([.][0-9]+)?$
 *               nullable: true
 *             - type: number
 *           description: Giá trị DECIMAL trả nguyên từ truy vấn, có thể là chuỗi hoặc số.
 *     AdminVoucherError:
 *       type: object
 *       required:
 *         - success
 *         - message
 *       properties:
 *         success:
 *           type: boolean
 *           enum:
 *             - false
 *         message:
 *           type: string
 *       additionalProperties: false
 *     AdminVoucherCodedError:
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
 *     AdminVoucherValidation:
 *       type: object
 *       required:
 *         - success
 *         - message
 *         - errors
 *       properties:
 *         success:
 *           type: boolean
 *           enum:
 *             - false
 *         message:
 *           type: string
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *             enum:
 *               - Mã voucher phải có 3-50 ký tự, chỉ gồm chữ in hoa, số, _ hoặc -.
 *               - Tên voucher không được để trống.
 *               - Nhãn voucher không được để trống.
 *               - Loại giảm giá không hợp lệ.
 *               - Giá trị giảm giá không hợp lệ.
 *               - Mức giảm tối đa phải lớn hơn 0.
 *               - Giá trị đơn hàng tối thiểu không hợp lệ.
 *               - Số lượt sử dụng tối đa phải là số nguyên từ 1 trở lên.
 *               - Trạng thái voucher không hợp lệ.
 *               - Đối tượng áp dụng không được để trống.
 *               - Voucher phải áp dụng cho ít nhất một loại sản phẩm.
 *               - Ngày bắt đầu hoặc ngày hết hạn không hợp lệ.
 *               - Ngày hết hạn phải sau hoặc bằng ngày bắt đầu.
 *               - Ngày hết hạn không được để trống.
 *           minItems: 1
 *   responses:
 *     AdminVoucherAuth:
 *       description: Thiếu JWT, token không hợp lệ, hết hạn hoặc tài khoản không hoạt động.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminVoucherCodedError'
 *           examples:
 *             AUTH_TOKEN_REQUIRED:
 *               value:
 *                 success: false
 *                 code: AUTH_TOKEN_REQUIRED
 *                 message: Vui lòng đăng nhập để tiếp tục.
 *             AUTH_TOKEN_INVALID:
 *               value:
 *                 success: false
 *                 code: AUTH_TOKEN_INVALID
 *                 message: Token đăng nhập không hợp lệ.
 *             AUTH_TOKEN_EXPIRED:
 *               value:
 *                 success: false
 *                 code: AUTH_TOKEN_EXPIRED
 *                 message: Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.
 *             ACCOUNT_INACTIVE:
 *               value:
 *                 success: false
 *                 code: ACCOUNT_INACTIVE
 *                 message: Tài khoản không còn khả dụng. Vui lòng đăng nhập lại.
 *     AdminVoucherForbidden:
 *       description: Thiếu quyền Admin.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminVoucherCodedError'
 *           examples:
 *             FORBIDDEN:
 *               value:
 *                 success: false
 *                 code: FORBIDDEN
 *                 message: Bạn không có quyền thực hiện thao tác này.
 *     AdminVoucherServer:
 *       description: Lỗi xác thực hoặc xử lý voucher.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminVoucherCodedError'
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
 *             ADMIN_VOUCHER_FAILED:
 *               value:
 *                 success: false
 *                 code: ADMIN_VOUCHER_FAILED
 *                 message: Không thể xử lý yêu cầu voucher.
 *     AdminVoucherUnavailable:
 *       description: Lỗi kết nối dữ liệu.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminVoucherCodedError'
 *           examples:
 *             DATABASE_UNAVAILABLE:
 *               value:
 *                 success: false
 *                 code: DATABASE_UNAVAILABLE
 *                 message: Dịch vụ dữ liệu hiện chưa khả dụng.
 *     AdminVoucherDuplicate:
 *       description: Trùng mã voucher.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminVoucherCodedError'
 *           examples:
 *             VOUCHER_CODE_EXISTS:
 *               value:
 *                 success: false
 *                 code: VOUCHER_CODE_EXISTS
 *                 message: Mã voucher đã tồn tại.
 *     AdminVoucherBadId:
 *       description: ID voucher không hợp lệ.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminVoucherError'
 *           examples:
 *             invalidId:
 *               value:
 *                 success: false
 *                 message: ID voucher không hợp lệ.
 *     AdminVoucherMissing:
 *       description: Không tìm thấy voucher.
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdminVoucherError'
 *           examples:
 *             missing:
 *               value:
 *                 success: false
 *                 message: Không tìm thấy voucher.
 *   parameters:
 *     AdminVoucherId:
 *       name: voucherId
 *       in: path
 *       required: true
 *       description: ID voucher là số nguyên dương an toàn.
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 9007199254740991
 *       example: 12
 */

function createAdminVoucherRouter(dependencies = {}) {
  const router = express.Router();

  const controller = createAdminVoucherController(dependencies);
  const middleware = createAuthMiddleware(dependencies);

  router.use(
    middleware.authenticateToken,
    middleware.requireAdmin
  );

  // Danh sách và KPI voucher
  /**
   * @swagger
   * /api/admin/vouchers:
   *   get:
   *     tags:
   *       - Admin Vouchers
   *     operationId: getAdminVouchers
   *     summary: Danh sách voucher và KPI
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản đang hoạt động có quyền Admin. Tìm kiếm và kết hợp các điều kiện bằng
   *       AND sau trim. Bỏ qua bộ lọc không hợp lệ. Mới tạo trước (created_at DESC), không phân trang. KPI và số
   *       lượng tab tính trên toàn bộ bảng. Bộ lọc và thống kê dùng trạng thái và bộ đếm lưu nên có thể khác
   *       trạng thái và lượt dùng tính lại trên từng voucher.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - name: search
   *         in: query
   *         required: false
   *         description: Tìm theo mã hoặc tên bằng LIKE với ký tự % ở hai đầu.
   *         schema:
   *           type: string
   *           default: ''
   *         example: DEMO
   *       - name: tab
   *         in: query
   *         required: false
   *         description: >-
   *           active yêu cầu thêm is_active = 1. exhausted yêu cầu có giới hạn và used_count lưu đạt hoặc vượt
   *           max_uses. Các tab trạng thái khác so với status lưu.
   *         schema:
   *           type: string
   *           enum:
   *             - all
   *             - active
   *             - upcoming
   *             - paused
   *             - expired
   *             - exhausted
   *           default: all
   *         example: active
   *       - name: status
   *         in: query
   *         required: false
   *         description: Trạng thái lưu trong bảng vouchers.
   *         schema:
   *           type: string
   *           enum:
   *             - all
   *             - active
   *             - upcoming
   *             - paused
   *             - expired
   *           default: all
   *         example: all
   *       - name: discount_type
   *         in: query
   *         required: false
   *         description: Loại giảm giá.
   *         schema:
   *           type: string
   *           enum:
   *             - all
   *             - percent
   *             - fixed
   *           default: all
   *         example: percent
   *     responses:
   *       '200':
   *         description: Danh sách và thống kê toàn hệ thống.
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
   *                   type: object
   *                   required:
   *                     - vouchers
   *                     - kpis
   *                     - tabs
   *                   properties:
   *                     vouchers:
   *                       type: array
   *                       items:
   *                         $ref: '#/components/schemas/AdminVoucherDetail'
   *                     kpis:
   *                       type: object
   *                       required:
   *                         - total
   *                         - active
   *                         - upcoming
   *                         - paused
   *                         - expired
   *                         - exhausted
   *                       properties:
   *                         total:
   *                           type: integer
   *                         active:
   *                           type: integer
   *                         upcoming:
   *                           type: integer
   *                         paused:
   *                           type: integer
   *                         expired:
   *                           type: integer
   *                         exhausted:
   *                           type: integer
   *                     tabs:
   *                       type: object
   *                       required:
   *                         - all
   *                         - active
   *                         - upcoming
   *                         - paused
   *                         - expired
   *                       properties:
   *                         all:
   *                           type: integer
   *                         active:
   *                           type: integer
   *                         upcoming:
   *                           type: integer
   *                         paused:
   *                           type: integer
   *                         expired:
   *                           type: integer
   *             examples:
   *               result:
   *                 value:
   *                   success: true
   *                   data:
   *                     vouchers:
   *                       - voucher_id: 12
   *                         code: DEMO20
   *                         title: Ưu đãi 20%
   *                         eyebrow: ƯU ĐÃI THÀNH VIÊN
   *                         description: null
   *                         discount_type: percent
   *                         discount_value: 20
   *                         max_discount_amount: 80000
   *                         min_order_amount: 100000
   *                         max_uses: 50
   *                         status: active
   *                         audience: Tất cả khách hàng
   *                         apply_experiences: true
   *                         apply_journeys: true
   *                         start_at: null
   *                         expires_at: '2099-12-31T16:59:59.000Z'
   *                         used_count: 1
   *                         is_active: true
   *                         created_at: '2026-01-01T00:00:00.000Z'
   *                         updated_at: '2026-01-01T00:00:00.000Z'
   *                     kpis:
   *                       total: 1
   *                       active: 1
   *                       upcoming: 0
   *                       paused: 0
   *                       expired: 0
   *                       exhausted: 0
   *                     tabs:
   *                       all: 1
   *                       active: 1
   *                       upcoming: 0
   *                       paused: 0
   *                       expired: 0
   *       '401':
   *         $ref: '#/components/responses/AdminVoucherAuth'
   *       '403':
   *         $ref: '#/components/responses/AdminVoucherForbidden'
   *       '500':
   *         $ref: '#/components/responses/AdminVoucherServer'
   *       '503':
   *         $ref: '#/components/responses/AdminVoucherUnavailable'
   */
  router.get("/", controller.getAdminVouchers);

  // Lịch sử sử dụng - đặt trước route detail
  /**
   * @swagger
   * /api/admin/vouchers/{voucherId}/history:
   *   get:
   *     tags:
   *       - Admin Vouchers
   *     operationId: getAdminVoucherHistory
   *     summary: Xem lịch sử phân bổ và sử dụng
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản đang hoạt động có quyền Admin. Sắp xếp giảm dần theo used_at, dùng
   *       assigned_at nếu chưa sử dụng. Tổng số bản ghi bao gồm cả lượt phân bổ chưa dùng. Các trường từ bảng
   *       liên kết có thể null. Không lọc hoặc phân trang.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminVoucherId'
   *     responses:
   *       '200':
   *         description: Lịch sử voucher.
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
   *                   type: object
   *                   required:
   *                     - voucher
   *                     - total
   *                     - history
   *                   properties:
   *                     voucher:
   *                       type: object
   *                       required:
   *                         - voucher_id
   *                         - code
   *                         - title
   *                       properties:
   *                         voucher_id:
   *                           type: integer
   *                         code:
   *                           type: string
   *                         title:
   *                           type: string
   *                     total:
   *                       type: integer
   *                     history:
   *                       type: array
   *                       items:
   *                         $ref: '#/components/schemas/AdminVoucherHistoryItem'
   *             examples:
   *               assigned:
   *                 value:
   *                   success: true
   *                   data:
   *                     voucher:
   *                       voucher_id: 12
   *                       code: DEMO20
   *                       title: Ưu đãi 20%
   *                     total: 1
   *                     history:
   *                       - user_voucher_id: 101
   *                         user_id: 41
   *                         full_name: Khách mẫu 01
   *                         email: demo01@example.invalid
   *                         usage_status: available
   *                         assigned_at: '2026-01-01T00:00:00.000Z'
   *                         used_at: null
   *                         booking_id: null
   *                         booking_date: null
   *                         total_amount: null
   *                         booking_status: null
   *                         payment_status: null
   *                         discount_amount: null
   *               used:
   *                 value:
   *                   success: true
   *                   data:
   *                     voucher:
   *                       voucher_id: 12
   *                       code: DEMO20
   *                       title: Ưu đãi 20%
   *                     total: 1
   *                     history:
   *                       - user_voucher_id: 102
   *                         user_id: 42
   *                         full_name: Khách mẫu 02
   *                         email: demo02@example.invalid
   *                         usage_status: used
   *                         assigned_at: '2026-01-01T00:00:00.000Z'
   *                         used_at: '2026-02-01T10:00:00.000Z'
   *                         booking_id: 71
   *                         booking_date: '2026-02-01T09:00:00.000Z'
   *                         total_amount: '200000.00'
   *                         booking_status: completed
   *                         payment_status: paid
   *                         discount_amount: '40000.00'
   *               empty:
   *                 value:
   *                   success: true
   *                   data:
   *                     voucher:
   *                       voucher_id: 12
   *                       code: DEMO20
   *                       title: Ưu đãi 20%
   *                     total: 0
   *                     history: []
   *       '400':
   *         $ref: '#/components/responses/AdminVoucherBadId'
   *       '401':
   *         $ref: '#/components/responses/AdminVoucherAuth'
   *       '403':
   *         $ref: '#/components/responses/AdminVoucherForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminVoucherMissing'
   *       '500':
   *         $ref: '#/components/responses/AdminVoucherServer'
   *       '503':
   *         $ref: '#/components/responses/AdminVoucherUnavailable'
   */
  router.get("/:voucherId/history", controller.getAdminVoucherHistory);

  // Chi tiết voucher
  /**
   * @swagger
   * /api/admin/vouchers/{voucherId}:
   *   get:
   *     tags:
   *       - Admin Vouchers
   *     operationId: getAdminVoucherDetail
   *     summary: Xem chi tiết voucher
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản đang hoạt động có quyền Admin. Trả về trạng thái và lượt dùng tính
   *       lại như trong danh sách.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminVoucherId'
   *     responses:
   *       '200':
   *         description: Thông tin voucher.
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
   *                   $ref: '#/components/schemas/AdminVoucherDetail'
   *             examples:
   *               result:
   *                 value:
   *                   success: true
   *                   data:
   *                     voucher_id: 12
   *                     code: DEMO20
   *                     title: Ưu đãi 20%
   *                     eyebrow: ƯU ĐÃI THÀNH VIÊN
   *                     description: null
   *                     discount_type: percent
   *                     discount_value: 20
   *                     max_discount_amount: 80000
   *                     min_order_amount: 100000
   *                     max_uses: 50
   *                     status: active
   *                     audience: Tất cả khách hàng
   *                     apply_experiences: true
   *                     apply_journeys: true
   *                     start_at: null
   *                     expires_at: '2099-12-31T16:59:59.000Z'
   *                     used_count: 1
   *                     is_active: true
   *                     created_at: '2026-01-01T00:00:00.000Z'
   *                     updated_at: '2026-01-01T00:00:00.000Z'
   *       '400':
   *         $ref: '#/components/responses/AdminVoucherBadId'
   *       '401':
   *         $ref: '#/components/responses/AdminVoucherAuth'
   *       '403':
   *         $ref: '#/components/responses/AdminVoucherForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminVoucherMissing'
   *       '500':
   *         $ref: '#/components/responses/AdminVoucherServer'
   *       '503':
   *         $ref: '#/components/responses/AdminVoucherUnavailable'
   */
  router.get("/:voucherId", controller.getAdminVoucherDetail);

  // Tạo voucher
  /**
   * @swagger
   * /api/admin/vouchers:
   *   post:
   *     tags:
   *       - Admin Vouchers
   *     operationId: createAdminVoucher
   *     summary: Tạo voucher
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản đang hoạt động có quyền Admin. Mã phải duy nhất sau chuẩn hóa.
   *       Voucher được cấp cho các email người nhận trong cùng transaction.
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       description: >-
   *         Chuỗi được trim. Các trường số chấp nhận cả chuỗi chuyển được bằng Number theo giới hạn tương ứng.
   *         Phải bật ít nhất một phạm vi áp dụng. Ngày phải có tiền tố YYYY-MM-DD và hợp lệ với Date. Ngày hết
   *         hạn có thể trùng ngày bắt đầu nếu thời điểm hết hạn không sớm hơn.
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/AdminVoucherCreate'
   *           examples:
   *             percent:
   *               value:
   *                 code: DEMO20
   *                 title: Ưu đãi 20%
   *                 eyebrow: ƯU ĐÃI THÀNH VIÊN
   *                 description: null
   *                 discount_type: percent
   *                 discount_value: 20
   *                 max_discount_amount: 80000
   *                 min_order_amount: 100000
   *                 max_uses: 50
   *                 status: active
   *                 audience: Tất cả khách hàng
   *                 apply_experiences: true
   *                 apply_journeys: true
   *                 start_at: null
   *                 expires_at: '2099-12-31 23:59:59'
   *                 recipient_emails: [nhu@example.invalid, an@example.invalid]
   *             fixed:
   *               value:
   *                 code: DEMO50K
   *                 title: Giảm 50.000 đồng
   *                 discount_type: fixed
   *                 discount_value: 50000
   *                 max_uses: 30
   *                 expires_at: '2099-12-31 23:59:59'
   *                 recipient_emails: [nhu@example.invalid]
   *             unlimited:
   *               value:
   *                 code: DEMO10
   *                 title: Giảm 10% không giới hạn lượt
   *                 discount_type: percent
   *                 discount_value: 10
   *                 max_uses: null
   *                 expires_at: '2099-12-31 23:59:59'
   *                 recipient_emails: [nhu@example.invalid]
   *     responses:
   *       '201':
   *         description: Đã tạo voucher và cấp cho các tài khoản được chọn.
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
   *                     - voucher_id
   *                     - assigned_count
   *                   properties:
   *                     voucher_id:
   *                       type: integer
   *                     assigned_count:
   *                       type: integer
   *                       minimum: 0
   *             examples:
   *               created:
   *                 value:
   *                   success: true
   *                   message: Tạo voucher và cấp cho 2 tài khoản thành công.
   *                   data:
   *                     voucher_id: 12
   *                     assigned_count: 2
   *       '400':
   *         description: Dữ liệu voucher không hợp lệ.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminVoucherValidation'
   *             examples:
   *               invalid:
   *                 value:
   *                   success: false
   *                   message: Dữ liệu voucher không hợp lệ.
   *                   errors:
   *                     - Tên voucher không được để trống.
   *       '401':
   *         $ref: '#/components/responses/AdminVoucherAuth'
   *       '403':
   *         $ref: '#/components/responses/AdminVoucherForbidden'
   *       '409':
   *         $ref: '#/components/responses/AdminVoucherDuplicate'
   *       '500':
   *         $ref: '#/components/responses/AdminVoucherServer'
   *       '503':
   *         $ref: '#/components/responses/AdminVoucherUnavailable'
   */
  router.post("/", controller.createAdminVoucher);

  // Cập nhật voucher
  /**
   * @swagger
   * /api/admin/vouchers/{voucherId}:
   *   put:
   *     tags:
   *       - Admin Vouchers
   *     operationId: updateAdminVoucher
   *     summary: Cập nhật đầy đủ voucher
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản đang hoạt động có quyền Admin. Trường recipient_emails cấp voucher
   *       bổ sung cho các tài khoản có email tương ứng; bỏ trống trường này sẽ không cấp thêm người nhận.
   *       Giới hạn hữu hạn phải từ số lượt đã dùng tính lại trở lên. Mã không được trùng với voucher khác.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminVoucherId'
   *     requestBody:
   *       required: true
   *       description: >-
   *         Chuỗi được trim. Các trường số chấp nhận cả chuỗi chuyển được bằng Number theo giới hạn tương ứng.
   *         Phải bật ít nhất một phạm vi áp dụng. Ngày phải có tiền tố YYYY-MM-DD và hợp lệ với Date. Ngày hết
   *         hạn có thể trùng ngày bắt đầu nếu thời điểm hết hạn không sớm hơn.
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/AdminVoucherUpdate'
   *           examples:
   *             full:
   *               value:
   *                 code: DEMO20
   *                 title: Ưu đãi 20%
   *                 eyebrow: ƯU ĐÃI THÀNH VIÊN
   *                 description: null
   *                 discount_type: percent
   *                 discount_value: 20
   *                 max_discount_amount: 80000
   *                 min_order_amount: 100000
   *                 max_uses: 80
   *                 status: active
   *                 audience: Tất cả khách hàng
   *                 apply_experiences: true
   *                 apply_journeys: true
   *                 start_at: null
   *                 expires_at: '2099-12-31 23:59:59'
   *                 recipient_emails: [nhu@example.invalid]
   *     responses:
   *       '200':
   *         description: Cập nhật voucher thành công.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - message
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 message:
   *                   type: string
   *             examples:
   *               result:
   *                 value:
   *                   success: true
   *                   message: Cập nhật voucher thành công.
   *       '400':
   *         description: ID sai, dữ liệu sai hoặc giới hạn thấp hơn lượt dùng (ví dụ 5 lượt).
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/AdminVoucherError'
   *                 - $ref: '#/components/schemas/AdminVoucherCodedError'
   *                 - $ref: '#/components/schemas/AdminVoucherValidation'
   *             examples:
   *               invalidId:
   *                 value:
   *                   success: false
   *                   message: ID voucher không hợp lệ.
   *               invalid:
   *                 value:
   *                   success: false
   *                   message: Dữ liệu voucher không hợp lệ.
   *                   errors:
   *                     - Tên voucher không được để trống.
   *               MAX_USES_BELOW_USED_COUNT:
   *                 value:
   *                   success: false
   *                   code: MAX_USES_BELOW_USED_COUNT
   *                   message: Số lượt tối đa không thể nhỏ hơn 5 lượt đã sử dụng.
   *       '401':
   *         $ref: '#/components/responses/AdminVoucherAuth'
   *       '403':
   *         $ref: '#/components/responses/AdminVoucherForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminVoucherMissing'
   *       '409':
   *         $ref: '#/components/responses/AdminVoucherDuplicate'
   *       '500':
   *         $ref: '#/components/responses/AdminVoucherServer'
   *       '503':
   *         $ref: '#/components/responses/AdminVoucherUnavailable'
   */
  router.put("/:voucherId", controller.updateAdminVoucher);

  // Bật / tạm dừng voucher
  /**
   * @swagger
   * /api/admin/vouchers/{voucherId}/toggle:
   *   patch:
   *     tags:
   *       - Admin Vouchers
   *     operationId: toggleAdminVoucher
   *     summary: Bật hoặc tạm dừng voucher
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản đang hoạt động có quyền Admin. Từ chối nếu expires_at đã qua. Nếu
   *       paused hoặc is_active là false thì bật active, còn lại chuyển paused. Gọi lại có thể đảo ngược kết
   *       quả. Không gửi body.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminVoucherId'
   *     responses:
   *       '200':
   *         description: Trạng thái sau khi ghi.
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
   *                     - voucher_id
   *                     - status
   *                     - is_active
   *                   properties:
   *                     voucher_id:
   *                       type: integer
   *                     status:
   *                       type: string
   *                       enum:
   *                         - active
   *                         - paused
   *                     is_active:
   *                       type: boolean
   *             examples:
   *               active:
   *                 value:
   *                   success: true
   *                   message: Đã kích hoạt voucher.
   *                   data:
   *                     voucher_id: 12
   *                     status: active
   *                     is_active: true
   *               paused:
   *                 value:
   *                   success: true
   *                   message: Đã tạm dừng voucher.
   *                   data:
   *                     voucher_id: 12
   *                     status: paused
   *                     is_active: false
   *       '400':
   *         description: ID sai hoặc voucher đã hết hạn.
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/AdminVoucherError'
   *                 - $ref: '#/components/schemas/AdminVoucherCodedError'
   *             examples:
   *               invalidId:
   *                 value:
   *                   success: false
   *                   message: ID voucher không hợp lệ.
   *               VOUCHER_EXPIRED:
   *                 value:
   *                   success: false
   *                   code: VOUCHER_EXPIRED
   *                   message: Không thể kích hoạt voucher đã hết hạn.
   *       '401':
   *         $ref: '#/components/responses/AdminVoucherAuth'
   *       '403':
   *         $ref: '#/components/responses/AdminVoucherForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminVoucherMissing'
   *       '500':
   *         $ref: '#/components/responses/AdminVoucherServer'
   *       '503':
   *         $ref: '#/components/responses/AdminVoucherUnavailable'
   */
  router.patch("/:voucherId/toggle", controller.toggleAdminVoucher);

  // Xóa voucher
  /**
   * @swagger
   * /api/admin/vouchers/{voucherId}:
   *   delete:
   *     tags:
   *       - Admin Vouchers
   *     operationId: deleteAdminVoucher
   *     summary: Xóa voucher
   *     description: >-
   *       Yêu cầu Bearer JWT của tài khoản đang hoạt động có quyền Admin. Xóa vật lý khi chưa có lượt sử dụng,
   *       chưa phân bổ và không bị ràng buộc tham chiếu ngăn xóa. Không gửi body.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - $ref: '#/components/parameters/AdminVoucherId'
   *     responses:
   *       '200':
   *         description: Xóa voucher thành công.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               required:
   *                 - success
   *                 - message
   *               properties:
   *                 success:
   *                   type: boolean
   *                   enum:
   *                     - true
   *                 message:
   *                   type: string
   *             examples:
   *               result:
   *                 value:
   *                   success: true
   *                   message: Xóa voucher thành công.
   *       '400':
   *         $ref: '#/components/responses/AdminVoucherBadId'
   *       '401':
   *         $ref: '#/components/responses/AdminVoucherAuth'
   *       '403':
   *         $ref: '#/components/responses/AdminVoucherForbidden'
   *       '404':
   *         $ref: '#/components/responses/AdminVoucherMissing'
   *       '409':
   *         description: Không thể xóa do đã dùng, đã phân bổ hoặc có ràng buộc.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AdminVoucherCodedError'
   *             examples:
   *               VOUCHER_ALREADY_USED:
   *                 value:
   *                   success: false
   *                   code: VOUCHER_ALREADY_USED
   *                   message: Không thể xóa voucher đã có lượt sử dụng.
   *               VOUCHER_ALREADY_ASSIGNED:
   *                 value:
   *                   success: false
   *                   code: VOUCHER_ALREADY_ASSIGNED
   *                   message: Voucher đã được phân bổ cho khách hàng nên không thể xóa.
   *               VOUCHER_IN_USE:
   *                 value:
   *                   success: false
   *                   code: VOUCHER_IN_USE
   *                   message: Voucher đang được dữ liệu khác tham chiếu, không thể xóa.
   *       '500':
   *         $ref: '#/components/responses/AdminVoucherServer'
   *       '503':
   *         $ref: '#/components/responses/AdminVoucherUnavailable'
   */
  router.delete("/:voucherId", controller.deleteAdminVoucher);

  return router;
}

const router = createAdminVoucherRouter();
router.createAdminVoucherRouter = createAdminVoucherRouter;

module.exports = router;