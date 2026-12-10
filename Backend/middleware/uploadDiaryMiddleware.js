const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const multer = require("multer");

const DIARY_UPLOAD_DIRECTORY = path.join(__dirname, "..", "uploads", "diary");
const MAX_DIARY_PHOTO_BYTES = 5 * 1024 * 1024;
const MIME_EXTENSIONS = Object.freeze({
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
});

const CLIENT_MULTIPART_ERROR_CODES = new Set([
  "LIMIT_FILE_COUNT",
  "LIMIT_PART_COUNT",
  "LIMIT_FIELD_COUNT",
  "LIMIT_FIELD_KEY",
  "LIMIT_FIELD_VALUE",
  "MISSING_FIELD_NAME",
  "INVALID_FIELD_NAME",
  "LIMIT_FIELD_NESTING",
  "LIMIT_FIELD_ARRAY_INDEX"
]);

function getAuthenticatedUserId(req) {
  const value = req.user && req.user.user_id;
  const userId = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

function isManagedDiaryFilename(filename, userId) {
  const parsedUserId = typeof userId === "number" ? userId : Number(userId);
  if (!Number.isSafeInteger(parsedUserId) || parsedUserId <= 0) return false;
  if (typeof filename !== "string" || path.basename(filename) !== filename) return false;
  return new RegExp(`^${parsedUserId}-\\d+-[a-f0-9]{24}\\.(jpg|png|webp)$`).test(filename);
}

async function readFileHeaderBytes(filePath, byteCount = 12) {
  const handle = await fs.promises.open(filePath, "r");
  try {
    const buffer = Buffer.alloc(byteCount);
    const { bytesRead } = await handle.read(buffer, 0, byteCount, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

function hasExpectedImageSignature(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer)) return false;
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (mimeType === "image/webp") {
    return buffer.length >= 12
      && buffer.toString("ascii", 0, 4) === "RIFF"
      && buffer.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}

async function removeManagedDiaryFileDetailed(filename, userId, directory = DIARY_UPLOAD_DIRECTORY) {
  if (!isManagedDiaryFilename(filename, userId)) return { removed: false, status: "invalid" };
  const safeDirectory = path.resolve(directory);
  const filePath = path.resolve(safeDirectory, filename);
  if (path.dirname(filePath) !== safeDirectory) return { removed: false, status: "invalid" };
  try {
    await fs.promises.unlink(filePath);
    return { removed: true, status: "removed" };
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return { removed: false, status: "missing", code: "ENOENT" };
    }
    const code = error && (error.code || error.name) || "UNKNOWN_ERROR";
    console.error("DIARY_FILE_CLEANUP_FAILED", code);
    return { removed: false, status: "error", code };
  }
}

async function removeManagedDiaryFile(filename, userId, directory = DIARY_UPLOAD_DIRECTORY) {
  const result = await removeManagedDiaryFileDetailed(filename, userId, directory);
  return result.removed;
}

function filenameFromDiaryUrl(imageUrl, userId) {
  const prefix = "/uploads/diary/";
  if (typeof imageUrl !== "string") return null;
  // Older records store a public-style URL; new records store only the managed
  // storage key (basename). Accept both formats during migration.
  const filename = imageUrl.startsWith(prefix) ? imageUrl.slice(prefix.length) : imageUrl;
  return isManagedDiaryFilename(filename, userId) ? filename : null;
}

async function removeDiaryFileByUrlDetailed(imageUrl, userId, directory = DIARY_UPLOAD_DIRECTORY) {
  const filename = filenameFromDiaryUrl(imageUrl, userId);
  if (!filename) return { removed: false, status: "invalid" };
  return removeManagedDiaryFileDetailed(filename, userId, directory);
}

async function removeDiaryFileByUrl(imageUrl, userId, directory = DIARY_UPLOAD_DIRECTORY) {
  const result = await removeDiaryFileByUrlDetailed(imageUrl, userId, directory);
  return result.removed;
}

function isMalformedMultipartError(error) {
  if (!error || typeof error.message !== "string") return false;
  return error.message.startsWith("Multipart:")
    || error.message === "Unexpected end of form"
    || error.message.startsWith("Malformed part header");
}

function sendUploadError(error, res) {
  if (error && error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      code: "DIARY_PHOTO_TOO_LARGE",
      message: "Mỗi ảnh không được vượt quá 5 MB."
    });
  }
  if (error && error.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({
      success: false,
      code: "INVALID_DIARY_PHOTO_FIELD",
      message: "Chỉ chấp nhận một tệp trong trường photo."
    });
  }
  if ((error && CLIENT_MULTIPART_ERROR_CODES.has(error.code)) || isMalformedMultipartError(error)) {
    return res.status(400).json({
      success: false,
      code: "INVALID_DIARY_PHOTO_UPLOAD",
      message: "Yêu cầu tải ảnh multipart không hợp lệ."
    });
  }
  if (error && error.code === "DIARY_PHOTO_TYPE_NOT_ALLOWED") {
    return res.status(415).json({
      success: false,
      code: "INVALID_DIARY_PHOTO_TYPE",
      message: "Chỉ chấp nhận ảnh JPEG, PNG hoặc WEBP."
    });
  }
  return res.status(500).json({
    success: false,
    code: "DIARY_PHOTO_UPLOAD_FAILED",
    message: "Không thể tải ảnh lên lúc này."
  });
}

function createUploadDiaryMiddleware(options = {}) {
  const directory = path.resolve(options.directory || DIARY_UPLOAD_DIRECTORY);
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
          const error = new Error("DIARY_PHOTO_UPLOAD_REJECTED");
          error.code = "DIARY_PHOTO_TYPE_NOT_ALLOWED";
          return callback(error);
        }
        return callback(null, `${userId}-${Date.now()}-${crypto.randomBytes(12).toString("hex")}${extension}`);
      }
    }),
    limits: {
      fileSize: MAX_DIARY_PHOTO_BYTES,
      files: 1,
      fields: 0,
      parts: 1,
      fieldNameSize: 100
    },
    fileFilter(req, file, callback) {
      if (!Object.prototype.hasOwnProperty.call(MIME_EXTENSIONS, file.mimetype)) {
        const error = new Error("DIARY_PHOTO_TYPE_NOT_ALLOWED");
        error.code = "DIARY_PHOTO_TYPE_NOT_ALLOWED";
        return callback(error);
      }
      return callback(null, true);
    }
  }).single("photo");

  return function uploadDiaryPhoto(req, res, next) {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({
        success: false,
        code: "AUTH_REQUIRED",
        message: "Vui lòng đăng nhập để tải ảnh hành trình."
      });
    }

    return upload(req, res, async (error) => {
      if (error) {
        if (req.file) await removeManagedDiaryFile(req.file.filename, userId, directory);
        return sendUploadError(error, res);
      }
      if (!req.file) return next();

      try {
        const headerBytes = await readFileHeaderBytes(req.file.path, 12);
        if (!hasExpectedImageSignature(headerBytes, req.file.mimetype)) {
          await removeManagedDiaryFile(req.file.filename, userId, directory);
          req.file = undefined;
          return res.status(415).json({
            success: false,
            code: "INVALID_DIARY_PHOTO_CONTENT",
            message: "Nội dung tệp không khớp với ảnh JPEG, PNG hoặc WEBP."
          });
        }
        return next();
      } catch (readError) {
        await removeManagedDiaryFile(req.file.filename, userId, directory);
        req.file = undefined;
        return sendUploadError(readError, res);
      }
    });
  };
}

const uploadDiaryPhoto = createUploadDiaryMiddleware();

module.exports = {
  DIARY_UPLOAD_DIRECTORY,
  MAX_DIARY_PHOTO_BYTES,
  uploadDiaryPhoto,
  createUploadDiaryMiddleware,
  getAuthenticatedUserId,
  isManagedDiaryFilename,
  readFileHeaderBytes,
  hasExpectedImageSignature,
  removeManagedDiaryFile,
  removeManagedDiaryFileDetailed,
  filenameFromDiaryUrl,
  removeDiaryFileByUrl,
  removeDiaryFileByUrlDetailed
};
