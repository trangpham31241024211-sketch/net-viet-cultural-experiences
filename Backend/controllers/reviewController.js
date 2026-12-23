
const pool = require("../config/database");
const path = require("path");
const {
    REVIEW_UPLOAD_DIRECTORY,
    removeManagedReviewFile
} = require("../middleware/uploadReviewMiddleware");

function getUserId(req) {
    const userId = Number(req.user?.user_id);
    return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

function getReviewPhotoUrl(filename) {
    return `/uploads/reviews/${filename}`;
}

async function removeUploadedFiles(files, userId) {
    if (!Array.isArray(files)) return;

    await Promise.all(
        files.map((file) =>
            removeManagedReviewFile(
                file.filename,
                userId,
                REVIEW_UPLOAD_DIRECTORY
            ).catch(() => false)
        )
    );
}

function isValidRating(value, optional = false) {
    if (optional && (value === undefined || value === null || value === "")) {
        return true;
    }

    const rating = Number(value);
    return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}

function parseOptionalRating(value) {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    return Number(value);
}

function parseBoolean(value, defaultValue = true) {
    if (value === undefined || value === null || value === "") {
        return defaultValue;
    }

    if (value === true || value === 1 || value === "1" || value === "true") {
        return true;
    }

    if (value === false || value === 0 || value === "0" || value === "false") {
        return false;
    }

    return null;
}

function getTodayVN() {
    return new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Ho_Chi_Minh",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
}

function isBookingCompletedForReview(booking) {
    if (booking.booking_status === "completed") {
        return true;
    }

    return (
        booking.booking_status === "confirmed" &&
        typeof booking.experience_date === "string" &&
        booking.experience_date < getTodayVN()
    );
}

function createReviewController(dependencies = {}) {
    const db = dependencies.pool || pool;

    async function checkEligibility(req, res) {
        const userId = getUserId(req);
        const bookingDetailId = Number(req.query.booking_detail_id);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Vui lÃ²ng Ä‘Äƒng nháº­p."
            });
        }

        if (!Number.isSafeInteger(bookingDetailId) || bookingDetailId <= 0) {
            return res.status(400).json({
                success: false,
                message: "booking_detail_id khÃ´ng há»£p lá»‡."
            });
        }

        try {
            const [rows] = await db.execute(
                `SELECT
                    bd.booking_detail_id,
                    bd.experience_id,
                    DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
                    b.booking_status,
                    b.payment_status
                 FROM booking_details bd
                 INNER JOIN bookings b ON b.booking_id = bd.booking_id
                 WHERE bd.booking_detail_id = ?
                   AND b.user_id = ?
                 LIMIT 1`,
                [bookingDetailId, userId]
            );

            if (!rows.length) {
                return res.status(404).json({
                    success: true,
                    eligible: false,
                    reason: "BOOKING_NOT_FOUND",
                    message: "KhÃ´ng tÃ¬m tháº¥y lÆ°á»£t Ä‘áº·t tráº£i nghiá»‡m."
                });
            }

            const booking = rows[0];

            if (
                !isBookingCompletedForReview(booking) ||
                booking.payment_status !== "paid"
            ) {
                return res.status(200).json({
                    success: true,
                    eligible: false,
                    reason: "BOOKING_NOT_COMPLETED_OR_UNPAID",
                    message: "Báº¡n chá»‰ cÃ³ thá»ƒ Ä‘Ã¡nh giÃ¡ tráº£i nghiá»‡m Ä‘Ã£ hoÃ n thÃ nh vÃ  thanh toÃ¡n."
                });
            }

            const [existingReviews] = await db.execute(
                "SELECT review_id FROM reviews WHERE booking_detail_id = ? LIMIT 1",
                [bookingDetailId]
            );

            if (existingReviews.length) {
                return res.status(200).json({
                    success: true,
                    eligible: false,
                    reason: "ALREADY_REVIEWED",
                    message: "Báº¡n Ä‘Ã£ Ä‘Ã¡nh giÃ¡ lÆ°á»£t tráº£i nghiá»‡m nÃ y."
                });
            }

            return res.status(200).json({
                success: true,
                eligible: true,
                booking_detail_id: bookingDetailId,
                experience_id: booking.experience_id,
                message: "Báº¡n Ä‘á»§ Ä‘iá»u kiá»‡n gá»­i Ä‘Ã¡nh giÃ¡."
            });
        } catch (error) {
            console.error("REVIEW_ELIGIBILITY_FAILED", error.code || error.name);
            return res.status(500).json({
                success: false,
                message: "KhÃ´ng thá»ƒ kiá»ƒm tra Ä‘iá»u kiá»‡n Ä‘Ã¡nh giÃ¡."
            });
        }
    }

    async function createReview(req, res) {
        const userId = getUserId(req);
        const files = req.files || [];

        if (!userId) {
            await removeUploadedFiles(files, userId);
            return res.status(401).json({
                success: false,
                message: "Vui lÃ²ng Ä‘Äƒng nháº­p."
            });
        }

        const {
            booking_detail_id,
            rating,
            guide_rating,
            culture_rating,
            organization_rating,
            value_rating,
            comment,
            cultural_moment,
            is_public_name
        } = req.body;

        const bookingDetailId = Number(booking_detail_id);

        if (!Number.isSafeInteger(bookingDetailId) || bookingDetailId <= 0) {
            await removeUploadedFiles(files, userId);
            return res.status(400).json({
                success: false,
                message: "booking_detail_id khÃ´ng há»£p lá»‡."
            });
        }

        if (
            !isValidRating(rating) ||
            !isValidRating(guide_rating, true) ||
            !isValidRating(culture_rating, true) ||
            !isValidRating(organization_rating, true) ||
            !isValidRating(value_rating, true)
        ) {
            await removeUploadedFiles(files, userId);
            return res.status(400).json({
                success: false,
                message: "Äiá»ƒm Ä‘Ã¡nh giÃ¡ pháº£i lÃ  sá»‘ nguyÃªn tá»« 1 Ä‘áº¿n 5."
            });
        }

        const publicName = parseBoolean(is_public_name);

        if (publicName === null) {
            await removeUploadedFiles(files, userId);
            return res.status(400).json({
                success: false,
                message: "is_public_name khÃ´ng há»£p lá»‡."
            });
        }

        let connection;
	let transactionStarted = false;
	let committed = false;

	try {
    connection = await db.getConnection();

    await connection.beginTransaction();            transactionStarted = true;

            const [bookingRows] = await connection.execute(
                `SELECT
                    bd.booking_detail_id,
                    bd.experience_id,
                    DATE_FORMAT(bd.experience_date, '%Y-%m-%d') AS experience_date,
                    b.booking_status,
                    b.payment_status
                 FROM booking_details bd
                 INNER JOIN bookings b ON b.booking_id = bd.booking_id
                 WHERE bd.booking_detail_id = ?
                   AND b.user_id = ?
                 FOR UPDATE`,
                [bookingDetailId, userId]
            );

            if (!bookingRows.length) {
                await connection.rollback();
                transactionStarted = false;
                await removeUploadedFiles(files, userId);

                return res.status(404).json({
                    success: false,
                    code: "BOOKING_NOT_FOUND",
                    message: "KhÃ´ng tÃ¬m tháº¥y lÆ°á»£t Ä‘áº·t tráº£i nghiá»‡m."
                });
            }

            const booking = bookingRows[0];

            if (
                !isBookingCompletedForReview(booking) ||
                booking.payment_status !== "paid"
            ) {
                await connection.rollback();
                transactionStarted = false;
                await removeUploadedFiles(files, userId);

                return res.status(403).json({
                    success: false,
                    code: "REVIEW_NOT_ELIGIBLE",
                    message: "Báº¡n chá»‰ cÃ³ thá»ƒ Ä‘Ã¡nh giÃ¡ tráº£i nghiá»‡m Ä‘Ã£ hoÃ n thÃ nh vÃ  thanh toÃ¡n."
                });
            }

            const [existingReviews] = await connection.execute(
                "SELECT review_id FROM reviews WHERE booking_detail_id = ? LIMIT 1",
                [bookingDetailId]
            );

            if (existingReviews.length) {
                await connection.rollback();
                transactionStarted = false;
                await removeUploadedFiles(files, userId);

                return res.status(409).json({
                    success: false,
                    code: "REVIEW_ALREADY_EXISTS",
                    message: "Báº¡n Ä‘Ã£ Ä‘Ã¡nh giÃ¡ lÆ°á»£t tráº£i nghiá»‡m nÃ y."
                });
            }

            const [insertResult] = await connection.execute(
                `INSERT INTO reviews (
                    user_id,
                    experience_id,
                    booking_detail_id,
                    rating,
                    guide_rating,
                    culture_rating,
                    organization_rating,
                    value_rating,
                    comment,
                    cultural_moment,
                    is_public_name
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    booking.experience_id,
                    bookingDetailId,
                    Number(rating),
                    parseOptionalRating(guide_rating),
                    parseOptionalRating(culture_rating),
                    parseOptionalRating(organization_rating),
                    parseOptionalRating(value_rating),
                    comment ? String(comment).trim() : null,
                    cultural_moment ? String(cultural_moment).trim() : null,
                    publicName ? 1 : 0
                ]
            );

            const reviewId = insertResult.insertId;

            for (let index = 0; index < files.length; index++) {
                await connection.execute(
                    `INSERT INTO review_images (
                        review_id,
                        image_url,
                        sort_order
                    ) VALUES (?, ?, ?)`,
                    [
                        reviewId,
                        getReviewPhotoUrl(files[index].filename),
                        index + 1
                    ]
                );
            }

            await connection.execute(
                `UPDATE experiences
                 SET
                    rating_avg = (
                        SELECT ROUND(AVG(rating), 1)
                        FROM reviews
                        WHERE experience_id = ? AND moderation_status = 'visible'
                    ),
                    review_count = (
                        SELECT COUNT(*)
                        FROM reviews
                        WHERE experience_id = ? AND moderation_status = 'visible'
                    )
                 WHERE experience_id = ?`,
                [
                    booking.experience_id,
                    booking.experience_id,
                    booking.experience_id
                ]
            );

            await connection.commit();
            committed = true;
            transactionStarted = false;

            return res.status(201).json({
                success: true,
                message: "Gá»­i Ä‘Ã¡nh giÃ¡ thÃ nh cÃ´ng.",
                data: {
                    review_id: reviewId,
                    experience_id: booking.experience_id,
                    booking_detail_id: bookingDetailId,
                    rating: Number(rating),
                    images: files.map((file, index) => ({
                        image_url: getReviewPhotoUrl(file.filename),
                        sort_order: index + 1
                    }))
                }
            });
                } catch (error) {
            if (connection && transactionStarted) {
                try {
                    await connection.rollback();
                } catch (rollbackError) {
                    console.error(
                        "REVIEW_ROLLBACK_FAILED",
                        rollbackError.code || rollbackError.name
                    );
                }

                transactionStarted = false;
            }

            if (!committed) {
                await removeUploadedFiles(files, userId);
            }

            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    success: false,
                    code: "REVIEW_ALREADY_EXISTS",
                    message: "Bạn đã đánh giá lượt trải nghiệm này."
                });
            }

            console.error("REVIEW_CREATE_FAILED", error.code || error.name);

            return res.status(500).json({
                success: false,
                message: "Không thể tạo đánh giá lúc này."
            });
        } finally {
            if (connection) {
                try {
                    connection.release();
                } catch (releaseError) {
                    console.error(
                        "REVIEW_CONNECTION_RELEASE_FAILED",
                        releaseError.code || releaseError.name
                    );
                }
            }
        }
    }

    async function getReviewsByExperience(req, res) {
        const experienceId = Number(req.params.experienceId);

        if (!Number.isSafeInteger(experienceId) || experienceId <= 0) {
            return res.status(400).json({
                success: false,
                message: "experience_id khÃ´ng há»£p lá»‡."
            });
        }

        try {
            const [reviews] = await db.execute(
                `SELECT
                    r.review_id,
                    r.experience_id,
                    r.rating,
                    r.guide_rating,
                    r.culture_rating,
                    r.organization_rating,
                    r.value_rating,
                    r.comment,
                    r.cultural_moment,
                    r.created_at,
                    CASE
                        WHEN r.is_public_name = 0 THEN 'KhÃ¡ch hÃ ng áº©n danh'
                        ELSE u.full_name
                    END AS author_name
                 FROM reviews r
                 INNER JOIN users u ON u.user_id = r.user_id
                 WHERE r.experience_id = ?
                   AND r.moderation_status = 'visible'
                 ORDER BY r.created_at DESC`,
                [experienceId]
            );

            if (!reviews.length) {
                return res.status(200).json({
                    success: true,
                    data: []
                });
            }

            const reviewIds = reviews.map((review) => review.review_id);
            const placeholders = reviewIds.map(() => "?").join(",");

            const [images] = await db.execute(
                `SELECT review_id, image_url, sort_order
                 FROM review_images
                 WHERE review_id IN (${placeholders})
                 ORDER BY sort_order ASC`,
                reviewIds
            );

            const imageMap = new Map();

            for (const image of images) {
                if (!imageMap.has(image.review_id)) {
                    imageMap.set(image.review_id, []);
                }

                imageMap.get(image.review_id).push({
                    image_url: image.image_url,
                    sort_order: image.sort_order
                });
            }

            return res.status(200).json({
                success: true,
                data: reviews.map((review) => ({
                    ...review,
                    images: imageMap.get(review.review_id) || []
                }))
            });
        } catch (error) {
            console.error("REVIEW_LIST_FAILED", error.code || error.name);
            return res.status(500).json({
                success: false,
                message: "KhÃ´ng thá»ƒ láº¥y danh sÃ¡ch Ä‘Ã¡nh giÃ¡."
            });
        }
    }

    async function getMyReviews(req, res) {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Vui lÃ²ng Ä‘Äƒng nháº­p."
            });
        }

        try {
            const [reviews] = await db.execute(
                `SELECT
                    r.review_id,
                    r.experience_id,
                    e.experience_name AS experience_title,
                    r.booking_detail_id,
                    r.rating,
                    r.guide_rating,
                    r.culture_rating,
                    r.organization_rating,
                    r.value_rating,
                    r.comment,
                    r.cultural_moment,
                    r.is_public_name,
                    r.created_at
                 FROM reviews r
                 INNER JOIN experiences e ON e.experience_id = r.experience_id
                 WHERE r.user_id = ?
                 ORDER BY r.created_at DESC`,
                [userId]
            );

            return res.status(200).json({
                success: true,
                data: reviews
            });
        } catch (error) {
            console.error("MY_REVIEWS_FAILED", error.code || error.name);
            return res.status(500).json({
                success: false,
                message: "KhÃ´ng thá»ƒ láº¥y Ä‘Ã¡nh giÃ¡ cá»§a báº¡n."
            });
        }
    }

    return {
        checkEligibility,
        createReview,
        getReviewsByExperience,
        getMyReviews
    };
}

module.exports = {
    ...createReviewController(),
    createReviewController,
    getUserId,
    isValidRating,
    parseOptionalRating,
    parseBoolean
};
