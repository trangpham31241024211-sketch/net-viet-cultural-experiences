
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const REVIEW_UPLOAD_DIRECTORY = path.join(__dirname, "..", "uploads", "reviews");
const MAX_REVIEW_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_REVIEW_PHOTOS = 5;

const MIME_EXTENSIONS = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
};

function getAuthenticatedUserId(req) {
    const userId = Number(req.user?.user_id);
    return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

function isManagedReviewFilename(filename, userId) {
    if (typeof filename !== "string" || !userId) return false;

    const escapedUserId = String(userId);
    const pattern = new RegExp(
        `^${escapedUserId}-\\d+-[a-f0-9]{24}\\.(jpg|png|webp)$`
    );

    return pattern.test(filename);
}

async function removeManagedReviewFile(filename, userId, directory = REVIEW_UPLOAD_DIRECTORY) {
    if (!isManagedReviewFilename(filename, userId)) return false;

    const filePath = path.join(directory, filename);

    try {
        await fs.promises.unlink(filePath);
        return true;
    } catch (error) {
        if (error.code === "ENOENT") return false;
        throw error;
    }
}

async function readFileHeaderBytes(filePath, length = 12) {
    const handle = await fs.promises.open(filePath, "r");

    try {
        const buffer = Buffer.alloc(length);
        const { bytesRead } = await handle.read(buffer, 0, length, 0);
        return buffer.subarray(0, bytesRead);
    } finally {
        await handle.close();
    }
}

function hasExpectedImageSignature(buffer, mimeType) {
    if (!Buffer.isBuffer(buffer)) return false;

    if (mimeType === "image/jpeg") {
        return buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff;
    }

    if (mimeType === "image/png") {
        return buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
            );
    }

    if (mimeType === "image/webp") {
        return buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP";
    }

    return false;
}

async function cleanupReviewFiles(files, userId, directory) {
    if (!Array.isArray(files)) return;

    await Promise.all(
        files
            .filter((file) => file && file.filename)
            .map((file) =>
                removeManagedReviewFile(file.filename, userId, directory)
                    .catch(() => false)
            )
    );
}

function sendUploadError(error, res) {
    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            success: false,
            code: "REVIEW_PHOTO_TOO_LARGE",
            message: "Mỗi ảnh không được vượt quá 5 MB."
        });
    }

    if (error.code === "LIMIT_FILE_COUNT" ||
        error.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
            success: false,
            code: "INVALID_REVIEW_PHOTO_COUNT",
            message: "Chỉ được tải lên tối đa 5 ảnh với trường review_images."
        });
    }

    if (error.code === "REVIEW_PHOTO_TYPE_NOT_ALLOWED") {
        return res.status(415).json({
            success: false,
            code: "REVIEW_PHOTO_TYPE_NOT_ALLOWED",
            message: "Chỉ chấp nhận ảnh JPEG, PNG hoặc WEBP."
        });
    }

    console.error("REVIEW_PHOTO_UPLOAD_FAILED", error.code || error.name);

    return res.status(500).json({
        success: false,
        code: "REVIEW_PHOTO_UPLOAD_FAILED",
        message: "Không thể tải ảnh đánh giá lên lúc này."
    });
}

function createUploadReviewMiddleware(options = {}) {
    const directory = path.resolve(
        options.directory || REVIEW_UPLOAD_DIRECTORY
    );

    const upload = multer({
        storage: multer.diskStorage({
            destination(req, file, callback) {
                fs.mkdir(directory, { recursive: true }, (error) => {
                    if (error) return callback(error);
                    return callback(null, directory);
                });
            },

            filename(req, file, callback) {
                const userId = getAuthenticatedUserId(req);
                const extension = MIME_EXTENSIONS[file.mimetype];

                if (!userId || !extension) {
                    const error = new Error("REVIEW_PHOTO_UPLOAD_REJECTED");
                    error.code = "REVIEW_PHOTO_TYPE_NOT_ALLOWED";
                    return callback(error);
                }

                const filename =
                    `${userId}-${Date.now()}-${crypto.randomBytes(12).toString("hex")}${extension}`;

                return callback(null, filename);
            }
        }),

        limits: {
            fileSize: MAX_REVIEW_PHOTO_BYTES,
            files: MAX_REVIEW_PHOTOS,
            fields: 20,
            parts: MAX_REVIEW_PHOTOS + 20,
            fieldNameSize: 100
        },

        fileFilter(req, file, callback) {
            if (!Object.prototype.hasOwnProperty.call(
                MIME_EXTENSIONS,
                file.mimetype
            )) {
                const error = new Error("REVIEW_PHOTO_TYPE_NOT_ALLOWED");
                error.code = "REVIEW_PHOTO_TYPE_NOT_ALLOWED";
                return callback(error);
            }

            return callback(null, true);
        }
    }).array("review_images", MAX_REVIEW_PHOTOS);

    return function uploadReviewPhotos(req, res, next) {
        const userId = getAuthenticatedUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                code: "AUTH_REQUIRED",
                message: "Vui lòng đăng nhập để gửi đánh giá."
            });
        }

        return upload(req, res, async (error) => {
            if (error) {
                await cleanupReviewFiles(req.files, userId, directory);
                return sendUploadError(error, res);
            }

            const files = req.files || [];

            try {
                for (const file of files) {
                    const headerBytes = await readFileHeaderBytes(file.path, 12);

                    if (!hasExpectedImageSignature(headerBytes, file.mimetype)) {
                        await cleanupReviewFiles(files, userId, directory);
                        req.files = [];

                        return res.status(415).json({
                            success: false,
                            code: "INVALID_REVIEW_PHOTO_CONTENT",
                            message: "Nội dung tệp không khớp với ảnh JPEG, PNG hoặc WEBP."
                        });
                    }
                }

                return next();
            } catch (readError) {
                await cleanupReviewFiles(files, userId, directory);
                req.files = [];
                return sendUploadError(readError, res);
            }
        });
    };
}

const uploadReviewPhotos = createUploadReviewMiddleware();

module.exports = {
    REVIEW_UPLOAD_DIRECTORY,
    MAX_REVIEW_PHOTO_BYTES,
    MAX_REVIEW_PHOTOS,
    uploadReviewPhotos,
    createUploadReviewMiddleware,
    getAuthenticatedUserId,
    isManagedReviewFilename,
    readFileHeaderBytes,
    hasExpectedImageSignature,
    removeManagedReviewFile
};
