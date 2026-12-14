const fs = require("node:fs");
const path = require("node:path");
const {
  DIARY_UPLOAD_DIRECTORY,
  filenameFromDiaryUrl,
  removeDiaryFileByUrlDetailed,
  removeManagedDiaryFileDetailed,
  isManagedDiaryFilename
} = require("../middleware/uploadDiaryMiddleware");

const DIARY_FIELDS = Object.freeze([
  "diary_id",
  "user_id",
  "journey_id",
  "experience_id",
  "stop_order",
  "visit_date",
  "place_name",
  "caption",
  "story",
  "is_checked_in",
  "created_at",
  "updated_at"
]);
const PHOTO_FIELDS = Object.freeze([
  "photo_id",
  "diary_id",
  "user_id",
  "experience_id",
  "image_url",
  "is_cover",
  "created_at"
]);
const MAX_STORY_CHARACTERS = 5000;
const EDITABLE_FIELDS = new Set([
  "experience_id",
  "stop_order",
  "visit_date",
  "place_name",
  "caption",
  "story",
  "is_checked_in"
]);
const CREATE_FIELDS = new Set([
  "journey_id",
  ...EDITABLE_FIELDS
]);
const DATABASE_UNAVAILABLE_CODES = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "PROTOCOL_CONNECTION_LOST",
  "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR"
]);

function getDatabase(pool) {
  return pool || require("../config/database");
}

function getUserId(req) {
  const value = req.user && req.user.user_id;
  const id = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parsePositiveInteger(value) {
  if (typeof value === "number") return Number.isSafeInteger(value) && value > 0 ? value : null;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function characterCount(value) {
  return Array.from(value).length;
}

function validateDate(value) {
  if (value === null) return null;
  if (typeof value !== "string") return "visit_date phải là ngày YYYY-MM-DD hoặc null.";
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "visit_date phải có định dạng YYYY-MM-DD.";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12) return "visit_date không hợp lệ.";
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= monthDays[month - 1] ? null : "visit_date không hợp lệ.";
}

function validateDiaryPayload(body, { create = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Dữ liệu phải là một object JSON." } };
  }

  const allowedFields = create ? CREATE_FIELDS : EDITABLE_FIELDS;
  const errors = {};
  const updates = {};
  for (const key of Object.keys(body)) {
    if (!allowedFields.has(key)) {
      errors[key] = !create && key === "journey_id"
        ? "journey_id không được phép thay đổi sau khi tạo nhật ký."
        : "Trường này không được phép gửi.";
    }
  }

  for (const field of allowedFields) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
    const value = body[field];

    if (field === "journey_id" || field === "experience_id") {
      const id = parsePositiveInteger(value);
      if (id === null) {
        errors[field] = `${field} phải là số nguyên dương hợp lệ.`;
      } else {
        updates[field] = id;
      }
      continue;
    }

    if (field === "stop_order") {
      const order = parsePositiveInteger(value);
      if (order === null) errors[field] = "stop_order phải là số nguyên dương.";
      else updates[field] = order;
      continue;
    }

    if (field === "visit_date") {
      const message = validateDate(value);
      if (message) errors[field] = message;
      else updates[field] = value;
      continue;
    }

    if (field === "is_checked_in") {
      if (value === true || value === 1) updates[field] = 1;
      else if (value === false || value === 0) updates[field] = 0;
      else errors[field] = "is_checked_in chỉ nhận boolean hoặc số 0/1.";
      continue;
    }

    if (field === "story") {
      if (value === null) {
        updates[field] = null;
      } else if (typeof value !== "string") {
        errors[field] = "story phải là chuỗi hoặc null.";
      } else if (characterCount(value) > MAX_STORY_CHARACTERS) {
        errors[field] = `story không được vượt quá ${MAX_STORY_CHARACTERS} ký tự.`;
      } else {
        updates[field] = value;
      }
      continue;
    }

    const maxLength = field === "place_name" ? 150 : 100;
    if (value === null) {
      updates[field] = null;
    } else if (typeof value !== "string") {
      errors[field] = `${field} phải là chuỗi hoặc null.`;
    } else {
      const trimmed = value.trim();
      if (characterCount(trimmed) > maxLength) errors[field] = `${field} không được vượt quá ${maxLength} ký tự.`;
      else updates[field] = trimmed;
    }
  }

  if (create) {
    if (!Object.prototype.hasOwnProperty.call(body, "journey_id")) {
      errors.journey_id = "journey_id là bắt buộc.";
    }
    if (!Object.prototype.hasOwnProperty.call(body, "experience_id")) {
      errors.experience_id = "experience_id là bắt buộc.";
    }
    if (!Object.prototype.hasOwnProperty.call(body, "stop_order")) {
      errors.stop_order = "stop_order là bắt buộc.";
    }
  } else if (!Object.keys(body).some((key) => allowedFields.has(key))) {
    errors.body = "Hãy gửi ít nhất một trường nhật ký được phép cập nhật.";
  }

  return Object.keys(errors).length ? { errors } : { updates };
}

function sendError(res, status, code, message, errors) {
  const payload = { success: false, code, message };
  if (errors) payload.errors = errors;
  return res.status(status).json(payload);
}

function sendValidationError(res, errors) {
  return sendError(res, 400, "VALIDATION_ERROR", "Dữ liệu nhật ký chưa hợp lệ.", errors);
}

function sendDatabaseError(res, error, operation) {
  console.error(operation, error && (error.code || error.name) || "UNKNOWN_ERROR");
  if (DATABASE_UNAVAILABLE_CODES.has(error && error.code)) {
    return sendError(res, 503, "DATABASE_UNAVAILABLE", "Dịch vụ dữ liệu hiện chưa khả dụng.");
  }
  return sendError(res, 500, "DIARY_OPERATION_FAILED", "Không thể hoàn tất yêu cầu nhật ký.");
}

function asBoolean(value) {
  return value === true || value === 1 || value === "1";
}

function selectFields(fields, alias) {
  const prefix = alias ? `${alias}.` : "";
  return fields.map((field) => `${prefix}\`${field}\``).join(", ");
}

function formatDiaryRow(row) {
  return {
    ...row,
    is_checked_in: asBoolean(row.is_checked_in)
  };
}


function diaryPhotoImageUrl(photoId) {
  return `/api/diaries/photos/${photoId}/image`;
}

function isPathWithinDirectory(directory, candidate) {
  const relative = path.relative(directory, candidate);
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function isMissingFileError(error) {
  return error && ["ENOENT", "ENOTDIR"].includes(error.code);
}

async function findExperience(db, experienceId) {
  if (experienceId === null || experienceId === undefined) return true;
  const [rows] = await db.execute("SELECT `experience_id` FROM `experiences` WHERE `experience_id` = ? LIMIT 1", [experienceId]);
  return rows.length > 0;
}

async function rollbackQuietly(connection) {
  try {
    await connection.rollback();
    return true;
  } catch (error) {
    console.error(
      "DIARY_TRANSACTION_ROLLBACK_FAILED",
      error && (error.code || error.name) || "UNKNOWN_ERROR"
    );
    return false;
  }
}

async function cleanupDiaryPhotoUrls(imageUrls, userId, directory) {
  let removedCount = 0;
  let missingCount = 0;
  let orphanedCount = 0;
  for (const imageUrl of imageUrls) {
    try {
      const result = await removeDiaryFileByUrlDetailed(imageUrl, userId, directory);
      if (result.status === "removed") {
        removedCount += 1;
      } else if (result.status === "missing") {
        missingCount += 1;
        console.warn("DIARY_FILE_CLEANUP_MISSING", result.code || "ENOENT");
      } else {
        orphanedCount += 1;
        console.error("DIARY_FILE_CLEANUP_ORPHANED_RISK", result.code || result.status);
      }
    } catch (error) {
      orphanedCount += 1;
      console.error("DIARY_FILE_CLEANUP_ORPHANED_RISK", error && (error.code || error.name) || "UNKNOWN_ERROR");
    }
  }
  return { totalCount: imageUrls.length, removedCount, missingCount, orphanedCount };
}
async function cleanupUploadedDiaryFile(filename, userId, directory) {
  try {
    const result = await removeManagedDiaryFileDetailed(
      filename,
      userId,
      directory
    );

    if (result.status !== "removed" && result.status !== "missing") {
      console.error(
        "DIARY_FILE_CLEANUP_ORPHANED_RISK",
        result.code || result.status
      );
    }

    return result;
  } catch (error) {
    console.error(
      "DIARY_FILE_CLEANUP_ORPHANED_RISK",
      error && (error.code || error.name) || "UNKNOWN_ERROR"
    );

    return { status: "error" };
  }
}

function createDiaryController(dependencies = {}) {
  const pool = dependencies.pool;
  const photoDirectory = dependencies.photoDirectory || DIARY_UPLOAD_DIRECTORY;

  async function ensureDiaryOwner(req, res, next) {
    const userId = getUserId(req);
    const diaryId = parsePositiveInteger(req.params.diaryId);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để tiếp tục.");
    if (diaryId === null) return sendValidationError(res, { diaryId: "diaryId phải là số nguyên dương." });
    try {
      const db = getDatabase(pool);
      const [rows] = await db.execute(
        "SELECT `diary_id` FROM `journey_diaries` WHERE `diary_id` = ? AND `user_id` = ? LIMIT 1",
        [diaryId, userId]
      );
      if (!rows.length) return sendError(res, 404, "DIARY_NOT_FOUND", "Không tìm thấy nhật ký.");
      return next();
    } catch (error) {
      return sendDatabaseError(res, error, "DIARY_OWNER_CHECK_FAILED");
    }
  }

  async function getJourneyDiaries(req, res) {
    const userId = getUserId(req);
    const journeyId = parsePositiveInteger(req.params.journeyId);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để xem nhật ký.");
    if (journeyId === null) return sendValidationError(res, { journeyId: "journeyId phải là số nguyên dương." });

    try {
      const db = getDatabase(pool);
      const [diaries] = await db.execute(
        `SELECT ${selectFields(DIARY_FIELDS)} FROM \`journey_diaries\`
         WHERE \`journey_id\` = ? AND \`user_id\` = ?
         ORDER BY \`stop_order\` ASC, \`diary_id\` ASC`,
        [journeyId, userId]
      );

      let photos = [];
      if (diaries.length) {
        const placeholders = diaries.map(() => "?").join(", ");
        const diaryIds = diaries.map((diary) => diary.diary_id);
        [photos] = await db.execute(
          `SELECT ${selectFields(PHOTO_FIELDS)} FROM \`diary_photos\`
           WHERE \`user_id\` = ? AND \`diary_id\` IN (${placeholders})
           ORDER BY \`created_at\` ASC, \`photo_id\` ASC`,
          [userId, ...diaryIds]
        );
      }

      const photosByDiary = new Map(diaries.map((diary) => [diary.diary_id, []]));
      for (const photo of photos) {
        const list = photosByDiary.get(photo.diary_id);
        if (list) list.push({
          ...photo,
          image_url: diaryPhotoImageUrl(photo.photo_id),
          is_cover: asBoolean(photo.is_cover)
        });
      }
      const entries = diaries.map((diary) => ({
        ...diary,
        is_checked_in: asBoolean(diary.is_checked_in),
        photos: photosByDiary.get(diary.diary_id) || []
      }));
      const totalStops = entries.length;
      const checkedInCount = entries.filter((entry) => entry.is_checked_in).length;
      const progressPercentage = totalStops === 0 ? 0 : Number(((checkedInCount / totalStops) * 100).toFixed(2));

      return res.status(200).json({
        success: true,
        data: {
          journey_id: journeyId,
          entries,
          total_stops: totalStops,
          checked_in_count: checkedInCount,
          progress_percentage: progressPercentage
        }
      });
    } catch (error) {
      return sendDatabaseError(res, error, "DIARY_GET_JOURNEY_FAILED");
    }
  }

  async function createDiary(req, res) {
    const userId = getUserId(req);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để tạo nhật ký.");
    const validation = validateDiaryPayload(req.body, { create: true });
    if (validation.errors) return sendValidationError(res, validation.errors);

    try {
      const db = getDatabase(pool);
      if (!(await findExperience(db, validation.updates.experience_id))) {
        return sendValidationError(res, { experience_id: "experience_id không tồn tại." });
      }
      const values = {
        journey_id: validation.updates.journey_id,
        user_id: userId,
        experience_id: validation.updates.experience_id ?? null,
        stop_order: validation.updates.stop_order,
        visit_date: validation.updates.visit_date ?? null,
        place_name: validation.updates.place_name ?? null,
        caption: validation.updates.caption ?? null,
        story: validation.updates.story ?? null,
        is_checked_in: validation.updates.is_checked_in ?? 0
      };
      const fields = Object.keys(values);
      const [result] = await db.execute(
        `INSERT INTO \`journey_diaries\` (${selectFields(fields)}) VALUES (${fields.map(() => "?").join(", ")})`,
        fields.map((field) => values[field])
      );
      return res.status(201).json({
        success: true,
        data: {
          diary_id: result.insertId,
          ...values,
          is_checked_in: asBoolean(values.is_checked_in),
          photos: []
        }
      });
    } catch (error) {
      return sendDatabaseError(res, error, "DIARY_CREATE_FAILED");
    }
  }

  async function updateDiary(req, res) {
    const userId = getUserId(req);
    const diaryId = parsePositiveInteger(req.params.diaryId);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để cập nhật nhật ký.");
    if (diaryId === null) return sendValidationError(res, { diaryId: "diaryId phải là số nguyên dương." });

    let connection;
    try {
      const db = getDatabase(pool);
      const [ownerRows] = await db.execute(
        "SELECT `diary_id` FROM `journey_diaries` WHERE `diary_id` = ? AND `user_id` = ? LIMIT 1",
        [diaryId, userId]
      );
      if (!ownerRows.length) return sendError(res, 404, "DIARY_NOT_FOUND", "Không tìm thấy nhật ký.");

      const validation = validateDiaryPayload(req.body);
      if (validation.errors) return sendValidationError(res, validation.errors);
      if (!(await findExperience(db, validation.updates.experience_id))) {
        return sendValidationError(res, { experience_id: "experience_id không tồn tại." });
      }
      connection = await db.getConnection();
      await connection.beginTransaction();
      const [owned] = await connection.execute(
        "SELECT `diary_id` FROM `journey_diaries` WHERE `diary_id` = ? AND `user_id` = ? FOR UPDATE",
        [diaryId, userId]
      );
      if (!owned.length) {
        await connection.rollback();
        return sendError(res, 404, "DIARY_NOT_FOUND", "Không tìm thấy nhật ký.");
      }
      const fields = Object.keys(validation.updates);
      const assignments = fields.map((field) => `\`${field}\` = ?`).join(", ");
      await connection.execute(
        `UPDATE \`journey_diaries\` SET ${assignments}, \`updated_at\` = CURRENT_TIMESTAMP WHERE \`diary_id\` = ? AND \`user_id\` = ?`,
        [...fields.map((field) => validation.updates[field]), diaryId, userId]
      );
      const [rows] = await connection.execute(
        `SELECT ${selectFields(DIARY_FIELDS)} FROM \`journey_diaries\` WHERE \`diary_id\` = ? AND \`user_id\` = ? LIMIT 1`,
        [diaryId, userId]
      );
      await connection.commit();
      return res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
      if (connection) await rollbackQuietly(connection);
      return sendDatabaseError(res, error, "DIARY_UPDATE_FAILED");
    } finally {
      if (connection) connection.release();
    }
  }

  async function deleteDiary(req, res) {
    const userId = getUserId(req);
    const diaryId = parsePositiveInteger(req.params.diaryId);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để xóa nhật ký.");
    if (diaryId === null) return sendValidationError(res, { diaryId: "diaryId phải là số nguyên dương." });

    let connection;
    let committed = false;
    let imageUrls = [];
    try {
      const db = getDatabase(pool);
      connection = await db.getConnection();
      await connection.beginTransaction();
      const [owned] = await connection.execute(
        "SELECT `diary_id` FROM `journey_diaries` WHERE `diary_id` = ? AND `user_id` = ? FOR UPDATE",
        [diaryId, userId]
      );
      if (!owned.length) {
        await connection.rollback();
        return sendError(res, 404, "DIARY_NOT_FOUND", "Không tìm thấy nhật ký.");
      }
      const [photos] = await connection.execute(
        "SELECT `image_url` FROM `diary_photos` WHERE `diary_id` = ? AND `user_id` = ? FOR UPDATE",
        [diaryId, userId]
      );
      imageUrls = photos.map((photo) => photo.image_url);
      await connection.execute(
        "DELETE FROM `journey_diaries` WHERE `diary_id` = ? AND `user_id` = ?",
        [diaryId, userId]
      );
      await connection.commit();
      committed = true;
      await cleanupDiaryPhotoUrls(imageUrls, userId, photoDirectory);
      return res.status(200).json({ success: true, message: "Đã xóa nhật ký.", data: { diary_id: diaryId } });
    } catch (error) {
      if (connection && !committed) await rollbackQuietly(connection);
      return sendDatabaseError(res, error, "DIARY_DELETE_FAILED");
    } finally {
      if (connection) connection.release();
    }
  }


async function addDiaryPhoto(req, res) {
  const userId = getUserId(req);
  const diaryId = parsePositiveInteger(req.params.diaryId);

  if (!userId) {
    return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để tải ảnh.");
  }

  if (diaryId === null) {
    return sendValidationError(res, {
      diaryId: "diaryId phải là số nguyên dương."
    });
  }

  const body = req.body || {};

  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length) {
    if (req.file) {
      await cleanupUploadedDiaryFile(req.file.filename, userId, photoDirectory);
    }

    return sendValidationError(res, {
      body: "Gửi ảnh bằng multipart field photo; URL hoặc metadata không được gửi trong body."
    });
  }

  if (!req.file) {
    return sendError(res, 400, "DIARY_PHOTO_REQUIRED", "Vui lòng tải lên một ảnh hợp lệ trong field photo.");
  }

  if (!isManagedDiaryFilename(req.file.filename, userId)) {
    await cleanupUploadedDiaryFile(req.file.filename, userId, photoDirectory);

    return sendError(res, 400, "DIARY_PHOTO_REQUIRED", "Vui lòng tải lên một ảnh hợp lệ trong field photo.");
  }

  let connection;
  let transactionStarted = false;
  let commitAttempted = false;
  let committed = false;

  try {
    const db = getDatabase(pool);
    connection = await db.getConnection();

    await connection.beginTransaction();
    transactionStarted = true;

    const [diaries] = await connection.execute(
      "SELECT `diary_id`, `experience_id` FROM `journey_diaries` WHERE `diary_id` = ? AND `user_id` = ? FOR UPDATE",
      [diaryId, userId]
    );

    if (!diaries.length) {
      const rolledBack = await rollbackQuietly(connection);

      if (rolledBack) {
        await cleanupUploadedDiaryFile(req.file.filename, userId, photoDirectory);
      } else {
        console.error("DIARY_FILE_CLEANUP_ORPHANED_RISK", "ROLLBACK_FAILED");
      }

      return sendError(res, 404, "DIARY_NOT_FOUND", "Không tìm thấy nhật ký.");
    }

    await connection.execute(
      "UPDATE `diary_photos` SET `is_cover` = 0 WHERE `diary_id` = ? AND `user_id` = ?",
      [diaryId, userId]
    );

    const storageKey = req.file.filename;
    const experienceId = diaries[0].experience_id ?? null;

    const [insertResult] = await connection.execute(
      "INSERT INTO `diary_photos` (`diary_id`, `user_id`, `experience_id`, `image_url`, `is_cover`) VALUES (?, ?, ?, ?, 1)",
      [diaryId, userId, experienceId, storageKey]
    );

    await connection.execute(
      "UPDATE `journey_diaries` SET `is_checked_in` = 1, `updated_at` = CURRENT_TIMESTAMP WHERE `diary_id` = ? AND `user_id` = ?",
      [diaryId, userId]
    );

    const [photos] = await connection.execute(
      `SELECT ${selectFields(PHOTO_FIELDS)} FROM \`diary_photos\` WHERE \`photo_id\` = ? AND \`diary_id\` = ? AND \`user_id\` = ? LIMIT 1`,
      [insertResult.insertId, diaryId, userId]
    );

    commitAttempted = true;
    await connection.commit();
    committed = true;

    return res.status(201).json({
      success: true,
      message: "Đã lưu ảnh và đánh dấu điểm dừng đã check-in.",
      data: {
        photo: photos[0]
          ? {
              ...photos[0],
              image_url: diaryPhotoImageUrl(photos[0].photo_id),
              is_cover: asBoolean(photos[0].is_cover)
            }
          : {
              photo_id: insertResult.insertId,
              diary_id: diaryId,
              user_id: userId,
              experience_id: experienceId,
              image_url: diaryPhotoImageUrl(insertResult.insertId),
              is_cover: true
            },
        is_checked_in: true
      }
    });
  } catch (error) {
    if (!transactionStarted) {
      await cleanupUploadedDiaryFile(req.file.filename, userId, photoDirectory);
    } else if (!commitAttempted) {
      const rolledBack = await rollbackQuietly(connection);

      if (rolledBack) {
        await cleanupUploadedDiaryFile(req.file.filename, userId, photoDirectory);
      } else {
        console.error("DIARY_FILE_CLEANUP_ORPHANED_RISK", "ROLLBACK_FAILED");
      }
    } else if (!committed) {
      console.error("DIARY_FILE_CLEANUP_ORPHANED_RISK", "COMMIT_OUTCOME_UNKNOWN");
    }

    return sendDatabaseError(res, error, "DIARY_PHOTO_CREATE_FAILED");
  } finally {
    if (connection) connection.release();
  }
}


  async function deleteDiaryPhoto(req, res) {
    const userId = getUserId(req);
    const diaryId = parsePositiveInteger(req.params.diaryId);
    const photoId = parsePositiveInteger(req.params.photoId);
    if (!userId) return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để xóa ảnh.");
    if (diaryId === null || photoId === null) {
      return sendValidationError(res, {
        ...(diaryId === null ? { diaryId: "diaryId phải là số nguyên dương." } : {}),
        ...(photoId === null ? { photoId: "photoId phải là số nguyên dương." } : {})
      });
    }

    let connection;
    let committed = false;
    let deletedPhoto;
    let replacementCoverId = null;
    try {
      const db = getDatabase(pool);
      connection = await db.getConnection();
      await connection.beginTransaction();
      const [photos] = await connection.execute(
        `SELECT dp.${selectFields(PHOTO_FIELDS).replaceAll(", ", ", dp.")}
         FROM \`diary_photos\` dp
         INNER JOIN \`journey_diaries\` jd ON jd.\`diary_id\` = dp.\`diary_id\`
         WHERE dp.\`diary_id\` = ? AND dp.\`photo_id\` = ? AND dp.\`user_id\` = ? AND jd.\`user_id\` = ?
         FOR UPDATE`,
        [diaryId, photoId, userId, userId]
      );
      if (!photos.length) {
        await connection.rollback();
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh trong nhật ký này.");
      }
      deletedPhoto = photos[0];
      await connection.execute(
        "DELETE FROM `diary_photos` WHERE `diary_id` = ? AND `photo_id` = ? AND `user_id` = ?",
        [diaryId, photoId, userId]
      );

      if (asBoolean(deletedPhoto.is_cover)) {
        const [remaining] = await connection.execute(
          "SELECT `photo_id` FROM `diary_photos` WHERE `diary_id` = ? AND `user_id` = ? ORDER BY `created_at` DESC, `photo_id` DESC LIMIT 1 FOR UPDATE",
          [diaryId, userId]
        );
        if (remaining.length) {
          replacementCoverId = remaining[0].photo_id;
          await connection.execute(
            "UPDATE `diary_photos` SET `is_cover` = 0 WHERE `diary_id` = ? AND `user_id` = ?",
            [diaryId, userId]
          );
          await connection.execute(
            "UPDATE `diary_photos` SET `is_cover` = 1 WHERE `diary_id` = ? AND `photo_id` = ? AND `user_id` = ?",
            [diaryId, replacementCoverId, userId]
          );
        }
      }

      await connection.commit();
      committed = true;
      await cleanupDiaryPhotoUrls(
        [deletedPhoto.image_url],
        userId,
        photoDirectory
      );
      return res.status(200).json({
        success: true,
        message: "Đã xóa ảnh.",
        data: { diary_id: diaryId, photo_id: photoId, replacement_cover_photo_id: replacementCoverId }
      });
    } catch (error) {
      if (connection && !committed) await rollbackQuietly(connection);
      return sendDatabaseError(res, error, "DIARY_PHOTO_DELETE_FAILED");
    } finally {
      if (connection) connection.release();
    }
  }

  async function getDiaryPhotoImage(req, res) {
    const userId = getUserId(req);
    const photoId = parsePositiveInteger(req.params.photoId);

    if (!userId) {
      return sendError(res, 401, "AUTH_REQUIRED", "Vui lòng đăng nhập để xem ảnh.");
    }

    if (photoId === null) {
      return sendValidationError(res, {
        photoId: "photoId phải là số nguyên dương."
      });
    }

    try {
      const db = getDatabase(pool);

      const [photos] = await db.execute(
        `SELECT dp.\`image_url\`
         FROM \`diary_photos\` dp
         INNER JOIN \`journey_diaries\` jd
           ON jd.\`diary_id\` = dp.\`diary_id\`
         WHERE dp.\`photo_id\` = ?
           AND dp.\`user_id\` = ?
           AND jd.\`user_id\` = ?
         LIMIT 1`,
        [photoId, userId, userId]
      );

      if (!photos.length) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      const filename = filenameFromDiaryUrl(photos[0].image_url, userId);

      if (!filename || !isManagedDiaryFilename(filename, userId)) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      const rootDirectory = path.resolve(photoDirectory);
      const realRootDirectory = await fs.promises.realpath(rootDirectory);

      if (realRootDirectory !== rootDirectory) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      const candidatePath = path.resolve(realRootDirectory, filename);

      if (!isPathWithinDirectory(realRootDirectory, candidatePath)) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      const realFilePath = await fs.promises.realpath(candidatePath);

      if (!isPathWithinDirectory(realRootDirectory, realFilePath)) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      const fileStat = await fs.promises.stat(realFilePath);

      if (!fileStat.isFile()) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      const extension = path.extname(filename).toLowerCase();
      const contentTypes = {
        ".jpg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp"
      };

      const contentType = contentTypes[extension];

      if (!contentType) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "private, no-store, max-age=0");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.setHeader("Vary", "Authorization");
      res.setHeader("X-Content-Type-Options", "nosniff");

      return res.sendFile(realFilePath);
    } catch (error) {
      if (isMissingFileError(error)) {
        return sendError(res, 404, "DIARY_PHOTO_NOT_FOUND", "Không tìm thấy ảnh.");
      }

      return sendDatabaseError(res, error, "DIARY_PHOTO_IMAGE_FAILED");
    }
  }

  return {
    getJourneyDiaries,
    createDiary,
    updateDiary,
    deleteDiary,
    ensureDiaryOwner,
    addDiaryPhoto,
    deleteDiaryPhoto,
    getDiaryPhotoImage
  };
}

const defaultController = createDiaryController();

module.exports = {
  ...defaultController,
  createDiaryController,
  parsePositiveInteger,
  validateDate,
  validateDiaryPayload,
  characterCount,
  diaryPhotoImageUrl
};
