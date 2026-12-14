const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const multer = require("multer");

const AVATAR_DIRECTORY = path.join(__dirname, "..", "uploads", "avatars");
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const MIME_EXTENSIONS = Object.freeze({
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
});

function getAuthenticatedUserId(req) {
  const value = req.user && req.user.user_id;
  const userId = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

function hasExpectedImageSignature(buffer, mimeType) {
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

function removeUploadedFile(filePath, callback) {
  if (!filePath) return callback();
  fs.unlink(filePath, () => callback());
}

const storage = multer.diskStorage({
  destination(req, file, callback) {
    fs.mkdir(AVATAR_DIRECTORY, { recursive: true }, (error) => {
      if (error) return callback(error);
      return callback(null, AVATAR_DIRECTORY);
    });
  },
  filename(req, file, callback) {
    const userId = getAuthenticatedUserId(req);
    const extension = MIME_EXTENSIONS[file.mimetype];
    if (!userId || !extension) {
      return callback(new Error("AVATAR_UPLOAD_REJECTED"));
    }

    const timestamp = Date.now();
    const uniquePart = crypto.randomBytes(12).toString("hex");
    return callback(null, `${userId}-${timestamp}-${uniquePart}${extension}`);
  }
});

const multerUpload = multer({
  storage,
  limits: {
    fileSize: MAX_AVATAR_BYTES,
    files: 1
  },
  fileFilter(req, file, callback) {
    if (!Object.prototype.hasOwnProperty.call(MIME_EXTENSIONS, file.mimetype)) {
      const error = new Error("AVATAR_TYPE_NOT_ALLOWED");
      error.code = "AVATAR_TYPE_NOT_ALLOWED";
      return callback(error);
    }
    return callback(null, true);
  }
}).single("avatar");

function sendUploadError(error, res) {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ success: false, code: "AVATAR_TOO_LARGE", message: "Ảnh đại diện không được vượt quá 2 MB." });
    }
    return res.status(400).json({ success: false, code: "INVALID_AVATAR_UPLOAD", message: "Yêu cầu tải ảnh đại diện không hợp lệ." });
  }

  if (error && error.code === "AVATAR_TYPE_NOT_ALLOWED") {
    return res.status(415).json({ success: false, code: "INVALID_AVATAR_TYPE", message: "Chỉ chấp nhận ảnh JPEG, PNG hoặc WEBP." });
  }

  return res.status(500).json({ success: false, code: "AVATAR_UPLOAD_FAILED", message: "Không thể tải ảnh đại diện lúc này." });
}

function uploadAvatar(req, res, next) {
  if (!getAuthenticatedUserId(req)) {
    return res.status(401).json({ success: false, code: "AUTH_REQUIRED", message: "Vui lòng đăng nhập để tải ảnh đại diện." });
  }

  return multerUpload(req, res, async (error) => {
    if (error) return sendUploadError(error, res);
    if (!req.file) return next();

    try {
      // Check file magic bytes as well as the client-supplied MIME type.
      const contents = await fs.promises.readFile(req.file.path);
      if (!hasExpectedImageSignature(contents, req.file.mimetype)) {
        return removeUploadedFile(req.file.path, () => {
          req.file = undefined;
          return res.status(415).json({ success: false, code: "INVALID_AVATAR_CONTENT", message: "Tệp tải lên không phải ảnh JPEG, PNG hoặc WEBP hợp lệ." });
        });
      }
      return next();
    } catch (readError) {
      return removeUploadedFile(req.file.path, () => sendUploadError(readError, res));
    }
  });
}

module.exports = { uploadAvatar };
