
function createVoucherController(dependencies = {}) {
    const db = dependencies.pool;
    const getDatabase = () => db || require('../config/database');
    const now = dependencies.now || (() => new Date());

    function getUserId(req) {
        const userId = Number(req.user?.user_id);
        return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
    }

    function normalizeText(value) {
        return String(value || '')
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/\s+/g, ' ');
    }

    function resolveVoucherStatus(voucher, userVoucherStatus = 'available') {
        if (userVoucherStatus === 'used') return 'used';
        if (userVoucherStatus === 'reserved') return 'reserved';

        const currentTime = now();
        const startAt = voucher.start_at ? new Date(voucher.start_at) : null;
        const expiresAt = new Date(voucher.expires_at);

        if (
            !voucher.is_active ||
            (startAt && currentTime < startAt) ||
            currentTime > expiresAt ||
            userVoucherStatus === 'expired'
        ) {
            return 'expired';
        }

        return 'available';
    }

    function calculateDiscount(voucher, orderAmount) {
        const amount = Number(orderAmount);
        if (!Number.isFinite(amount) || amount < 0) return 0;

        let discount = 0;

        if (voucher.discount_type === 'percent') {
            discount = amount * Number(voucher.discount_value) / 100;

            if (voucher.max_discount_amount !== null) {
                discount = Math.min(
                    discount,
                    Number(voucher.max_discount_amount)
                );
            }
        } else if (voucher.discount_type === 'fixed') {
            discount = Number(voucher.discount_value);
        }

        return Math.max(0, Math.min(amount, Math.round(discount)));
    }

    function mapVoucherRow(row) {
        const status = resolveVoucherStatus(row, row.user_voucher_status);

        const discountValue = Number(row.discount_value);
        const value = row.discount_type === 'percent'
            ? `${discountValue}%`
            : `${discountValue.toLocaleString('vi-VN')}đ`;

        return {
            user_voucher_id: row.user_voucher_id,
            voucher_id: row.voucher_id,
            code: row.code,
            value,
            eyebrow: row.eyebrow,
            title: row.title,
            description: row.description,
            discount_type: row.discount_type,
            discount_value: discountValue,
            max_discount_amount: row.max_discount_amount === null
                ? null
                : Number(row.max_discount_amount),
            min_order_amount: Number(row.min_order_amount),
            start_at: row.start_at,
            expires_at: row.expires_at,
            assigned_at: row.assigned_at,
            used_at: row.used_at,
            booking_id: row.booking_id,
            status
        };
    }

    function sendDatabaseError(res, error) {
        console.error('VOUCHER_DATABASE_ERROR:', error.code || error.message);

        if (
            ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT',
                'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR',
                'ER_BAD_DB_ERROR'].includes(error.code)
        ) {
            return res.status(503).json({
                success: false,
                code: 'DATABASE_UNAVAILABLE',
                message: 'Dịch vụ dữ liệu hiện chưa khả dụng.'
            });
        }

        return res.status(500).json({
            success: false,
            code: 'VOUCHER_SERVER_ERROR',
            message: 'Không thể xử lý yêu cầu voucher.'
        });
    }

    async function getMyVouchers(req, res) {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Vui lòng đăng nhập.'
            });
        }

        try {
            const [rows] = await getDatabase().query(
                `SELECT
                    uv.user_voucher_id,
                    uv.user_id,
                    uv.voucher_id,
                    uv.status AS user_voucher_status,
                    uv.assigned_at,
                    uv.used_at,
                    uv.booking_id,
                    v.code,
                    v.eyebrow,
                    v.title,
                    v.description,
                    v.discount_type,
                    v.discount_value,
                    v.max_discount_amount,
                    v.min_order_amount,
                    v.start_at,
                    v.expires_at,
                    v.is_active
                FROM user_vouchers uv
                JOIN vouchers v ON v.voucher_id = uv.voucher_id
                WHERE uv.user_id = ?
                ORDER BY uv.assigned_at DESC`,
                [userId]
            );

            const vouchers = rows.map(mapVoucherRow);

            const counts = {
                all: vouchers.length,
                available: vouchers.filter(v => v.status === 'available').length,
                used: vouchers.filter(v => v.status === 'used').length,
                expired: vouchers.filter(v => v.status === 'expired').length,
                reserved: vouchers.filter(v => v.status === 'reserved').length
            };

            const requestedStatus = String(req.query.status || '').toLowerCase();

            if (
                requestedStatus &&
                !['all', 'available', 'used', 'expired', 'reserved'].includes(requestedStatus)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Trạng thái voucher không hợp lệ.'
                });
            }

            const filtered = requestedStatus && requestedStatus !== 'all'
                ? vouchers.filter(v => v.status === requestedStatus)
                : vouchers;

            return res.json({
                success: true,
                counts,
                total: filtered.length,
                data: filtered
            });
        } catch (error) {
            return sendDatabaseError(res, error);
        }
    }

    async function validateVoucherCode(req, res) {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Vui lòng đăng nhập.'
            });
        }

        try {
            const code = String(
                req.query.code || req.body?.code || ''
            ).trim().toUpperCase();

            const orderAmount = Number(
                req.query.order_amount ?? req.body?.order_amount
            );

            if (!code || !Number.isFinite(orderAmount) || orderAmount < 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Vui lòng cung cấp mã voucher và giá trị đơn hàng hợp lệ.'
                });
            }

            const [rows] = await getDatabase().query(
                `SELECT
                    uv.user_voucher_id,
                    uv.status AS user_voucher_status,
                    v.*
                FROM user_vouchers uv
                JOIN vouchers v ON v.voucher_id = uv.voucher_id
                WHERE uv.user_id = ? AND UPPER(v.code) = ?
                LIMIT 1`,
                [userId, code]
            );

            if (!rows.length) {
                return res.status(404).json({
                    success: false,
                    code: 'VOUCHER_NOT_FOUND',
                    message: 'Bạn chưa sở hữu mã voucher này.'
                });
            }

            const voucher = rows[0];
            const status = resolveVoucherStatus(
                voucher,
                voucher.user_voucher_status
            );
            const applyTo = String(req.query.apply_to || "").trim();

            if (
                (applyTo === "experience" && !voucher.apply_experiences) ||
                (applyTo === "journey" && !voucher.apply_journeys)
            ) {
                return res.status(400).json({
                    success: false,
                    code: "VOUCHER_SCOPE_NOT_APPLICABLE",
                    message: "Voucher không áp dụng cho loại đặt chỗ này."
                });
            }

            if (status === 'used') {
                return res.status(400).json({
                    success: false,
                    code: 'VOUCHER_ALREADY_USED',
                    message: 'Voucher này đã được sử dụng.'
                });
            }

            if (status === 'reserved') {
                return res.status(400).json({
                    success: false,
                    code: 'VOUCHER_RESERVED',
                    message: 'Voucher đang được giữ cho một đơn hàng khác.'
                });
            }

            if (status === 'expired') {
                return res.status(400).json({
                    success: false,
                    code: 'VOUCHER_EXPIRED',
                    message: 'Voucher đã hết hạn hoặc chưa đến thời gian sử dụng.'
                });
            }

            if (orderAmount < Number(voucher.min_order_amount)) {
                return res.status(400).json({
                    success: false,
                    code: 'MIN_ORDER_NOT_MET',
                    message: 'Đơn hàng chưa đạt giá trị tối thiểu.',
                    min_order_amount: Number(voucher.min_order_amount)
                });
            }

            const maxUses = voucher.max_uses == null ? null : Number(voucher.max_uses);
            if (Number.isSafeInteger(maxUses) && maxUses > 0) {
                const [usageRows] = await getDatabase().query(
                    `SELECT COUNT(*) AS reserved_or_used
                     FROM user_vouchers
                     WHERE voucher_id = ? AND status IN ('reserved', 'used')`,
                    [voucher.voucher_id]
                );
                const reservedOrUsed = Math.max(
                    Number(voucher.used_count || 0),
                    Number(usageRows[0]?.reserved_or_used || 0)
                );
                if (reservedOrUsed >= maxUses) {
                    return res.status(400).json({
                        success: false,
                        code: 'VOUCHER_USAGE_LIMIT_REACHED',
                        message: 'Voucher đã hết lượt sử dụng.'
                    });
                }
            }

            const discountAmount = calculateDiscount(voucher, orderAmount);

            return res.json({
                success: true,
                message: 'Voucher hợp lệ.',
                data: {
                    code: voucher.code,
                    order_amount: orderAmount,
                    discount_amount: discountAmount,
                    final_amount: orderAmount - discountAmount
                }
            });
        } catch (error) {
            return sendDatabaseError(res, error);
        }
    }

    function isPuzzleAnswerCorrect(puzzle, answer, order) {
        const puzzleOrder = Number(puzzle.puzzle_order);
        const normalizedAnswer = normalizeText(answer);
        const expected = normalizeText(puzzle.correct_answer);

        // Câu 1: đáp án B trên giao diện tương ứng mảnh ĐẤT.
        if (puzzleOrder === 1) {
            return ['b', 'dat'].includes(normalizedAnswer) ||
                expected === normalizedAnswer;
        }

        // Câu 2: chấp nhận đáp án XOAY hoặc câu trả lời mô tả đúng thao tác.
        if (puzzleOrder === 2) {
            const keywords = [
                'deu', 'can doi', 'nhe', 'on dinh',
                'khop', 'phoi hop', 'hai tay', '2 tay',
                'giu vung', 'toc do', 'xoay', 'vuot', 'om'
            ];

            return normalizedAnswer === expected ||
                (
                    normalizedAnswer.length >= 4 &&
                    keywords.some(keyword => normalizedAnswer.includes(keyword))
                );
        }

        // Câu 3: kiểm tra thứ tự công đoạn trên giao diện.
        if (puzzleOrder === 3) {
            const correctOrder = ['clay', 'shape', 'glaze', 'kiln'];

            const submittedOrder = Array.isArray(order)
                ? order.map(item => normalizeText(item))
                : [];

            return (
                submittedOrder.length === correctOrder.length &&
                submittedOrder.every((item, index) => item === correctOrder[index])
            ) || normalizedAnswer === expected ||
                normalizedAnswer === 'lua';
        }

        return normalizedAnswer === expected;
    }

    async function solveJourneyPuzzle(req, res) {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Vui lòng đăng nhập.'
            });
        }

        const connection = await getDatabase().getConnection();

        try {
            const journeyKey = String(req.body?.journey_key || '').trim();
            const puzzleOrder = Number(req.body?.puzzle_order);
            const answer = req.body?.answer;
            const order = req.body?.order;

            if (
                !journeyKey ||
                !Number.isInteger(puzzleOrder) ||
                puzzleOrder <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Thông tin câu đố không hợp lệ.'
                });
            }

            await connection.beginTransaction();

            const [puzzles] = await connection.query(
                `SELECT puzzle_id, journey_key, puzzle_order,
                        correct_answer, reward_voucher_id
                 FROM journey_puzzles
                 WHERE journey_key = ?
                 ORDER BY puzzle_order ASC
                 FOR UPDATE`,
                [journeyKey]
            );

            if (!puzzles.length) {
                await connection.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy hành trình câu đố.'
                });
            }

            const puzzle = puzzles.find(
                item => Number(item.puzzle_order) === puzzleOrder
            );

            if (!puzzle) {
                await connection.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy câu đố.'
                });
            }

            if (!isPuzzleAnswerCorrect(puzzle, answer, order)) {
                await connection.rollback();
                return res.status(400).json({
                    success: false,
                    code: 'INCORRECT_ANSWER',
                    message: 'Đáp án chưa chính xác. Hãy thử lại nhé.'
                });
            }

            await connection.query(
                `INSERT INTO user_puzzle_progress
                    (user_id, puzzle_id, is_solved, solved_at)
                 VALUES (?, ?, 1, NOW())
                 ON DUPLICATE KEY UPDATE
                    is_solved = 1,
                    solved_at = COALESCE(solved_at, NOW())`,
                [userId, puzzle.puzzle_id]
            );

            const [progressRows] = await connection.query(
                `SELECT COUNT(*) AS solved_count
                 FROM user_puzzle_progress upp
                 JOIN journey_puzzles jp ON jp.puzzle_id = upp.puzzle_id
                 WHERE upp.user_id = ?
                   AND jp.journey_key = ?
                   AND upp.is_solved = 1`,
                [userId, journeyKey]
            );

            const solvedCount = Number(progressRows[0].solved_count);
            const totalCount = puzzles.length;
            const completed = solvedCount >= totalCount;

            let rewardAssigned = false;

            if (completed) {
                const rewardVoucherId = puzzles.find(
                    item => item.reward_voucher_id
                )?.reward_voucher_id;

                if (rewardVoucherId) {
                    const [insertResult] = await connection.query(
                        `INSERT IGNORE INTO user_vouchers
                            (user_id, voucher_id, status)
                         VALUES (?, ?, 'available')`,
                        [userId, rewardVoucherId]
                    );

                    rewardAssigned = insertResult.affectedRows > 0;
                }
            }

            await connection.commit();

            return res.json({
                success: true,
                message: completed
                    ? 'Bạn đã hoàn thành hành trình câu đố!'
                    : 'Đã ghi nhận câu trả lời chính xác.',
                data: {
                    journey_key: journeyKey,
                    puzzle_order: puzzleOrder,
                    solved_count: solvedCount,
                    total_count: totalCount,
                    progress: Math.round(solvedCount / totalCount * 100),
                    completed,
                    reward_assigned: rewardAssigned
                }
            });
        } catch (error) {
            await connection.rollback();
            return sendDatabaseError(res, error);
        } finally {
            connection.release();
        }
    }

    async function redeemVoucherInTransaction(
        connection,
        { userId, bookingId, code, orderAmount }
    ) {
        const [rows] = await connection.query(
            `SELECT
                uv.user_voucher_id,
                uv.status AS user_voucher_status,
                v.*
             FROM user_vouchers uv
             JOIN vouchers v ON v.voucher_id = uv.voucher_id
             WHERE uv.user_id = ?
               AND UPPER(v.code) = ?
             LIMIT 1
             FOR UPDATE`,
            [userId, String(code).trim().toUpperCase()]
        );

        if (!rows.length) {
            return {
                success: false,
                code: 'VOUCHER_NOT_FOUND'
            };
        }

        const voucher = rows[0];
        const status = resolveVoucherStatus(
            voucher,
            voucher.user_voucher_status
        );

        if (status !== 'available') {
            return {
                success: false,
                code: status === 'used'
                    ? 'VOUCHER_ALREADY_USED'
                    : 'VOUCHER_EXPIRED'
            };
        }

        if (Number(orderAmount) < Number(voucher.min_order_amount)) {
            return {
                success: false,
                code: 'MIN_ORDER_NOT_MET'
            };
        }

        const discountAmount = calculateDiscount(voucher, orderAmount);

        await connection.query(
            `UPDATE user_vouchers
             SET status = 'used', used_at = NOW(), booking_id = ?
             WHERE user_voucher_id = ? AND status = 'available'`,
            [bookingId, voucher.user_voucher_id]
        );

        await connection.query(
            `INSERT INTO booking_admin_meta
                (booking_id, discount_code, discount_amount)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
                discount_code = VALUES(discount_code),
                discount_amount = VALUES(discount_amount)`,
            [bookingId, voucher.code, discountAmount]
        );

        return {
            success: true,
            code: voucher.code,
            discount_amount: discountAmount
        };
    }

    async function redeemVoucherAfterPayment(req, res) {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Vui lòng đăng nhập.'
            });
        }

        const connection = await getDatabase().getConnection();

        try {
            const bookingId = Number(req.body?.booking_id);
            const code = String(req.body?.code || '').trim().toUpperCase();

            if (
                !Number.isSafeInteger(bookingId) ||
                bookingId <= 0 ||
                !code
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Thông tin đơn hàng hoặc voucher không hợp lệ.'
                });
            }

            await connection.beginTransaction();

            const [bookings] = await connection.query(
                `SELECT booking_id, user_id, total_amount,
                        booking_status, payment_status
                 FROM bookings
                 WHERE booking_id = ? AND user_id = ?
                 LIMIT 1
                 FOR UPDATE`,
                [bookingId, userId]
            );

            if (!bookings.length) {
                await connection.rollback();
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy đơn hàng.'
                });
            }

            const booking = bookings[0];

            if (
                booking.payment_status !== 'paid' ||
                booking.booking_status === 'cancelled'
            ) {
                await connection.rollback();
                return res.status(400).json({
                    success: false,
                    code: 'BOOKING_NOT_PAID',
                    message: 'Chỉ có thể sử dụng voucher cho đơn hàng đã thanh toán.'
                });
            }

            const result = await redeemVoucherInTransaction(connection, {
                userId,
                bookingId,
                code,
                orderAmount: Number(booking.total_amount)
            });

            if (!result.success) {
                await connection.rollback();
                return res.status(400).json({
                    success: false,
                    code: result.code,
                    message: 'Không thể sử dụng voucher cho đơn hàng này.'
                });
            }

            await connection.commit();

            return res.json({
                success: true,
                message: 'Đã ghi nhận sử dụng voucher.',
                data: result
            });
        } catch (error) {
            await connection.rollback();
            return sendDatabaseError(res, error);
        } finally {
            connection.release();
        }
    }

    return {
        getMyVouchers,
        validateVoucherCode,
        solveJourneyPuzzle,
        redeemVoucherAfterPayment,
        redeemVoucherInTransaction
    };
}

module.exports = {
    ...createVoucherController(),
    createVoucherController
};
