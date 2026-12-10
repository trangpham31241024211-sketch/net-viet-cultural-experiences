const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { Readable } = require("node:stream");
const jwt = require("jsonwebtoken");
const {
  createDiaryController,
  validateDiaryPayload
} = require("../controllers/diaryController");
const {
  MAX_DIARY_PHOTO_BYTES,
  createUploadDiaryMiddleware,
  removeDiaryFileByUrl
} = require("../middleware/uploadDiaryMiddleware");
const diaryRoutes = require("../routes/diaryRoutes");
const { authenticateToken, createAuthMiddleware } = require("../middleware/authMiddleware");
const app = require("../server");

function makeResponse() {
  return {
    statusCode: 200,
    body: undefined,
    headers: {},
    headersSent: false,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; this.headersSent = true; return this; },
    type(value) { this.headers["Content-Type"] = value; return this; },
    set(values) { Object.assign(this.headers, values); return this; },
    setHeader(name, value) { this.headers[name] = value; return this; },
    sendFile(filePath, options, callback) {
      this.sentFile = { filePath, options, callback };
      return this;
    },
    destroy() { this.destroyed = true; return this; }
  };
}

async function invoke(handler, { userId = 7, params = {}, body = {}, file } = {}) {
  const req = { user: { user_id: userId }, params, body, file };
  const res = makeResponse();
  await handler(req, res);
  return { req, res };
}

async function withTempDirectory(callback) {
  const directory = await fs.promises.mkdtemp(path.join(os.tmpdir(), "netviet-diary-test-"));
  try {
    return await callback(directory);
  } finally {
    await fs.promises.rm(directory, { recursive: true, force: true });
  }
}

function makeConnection(execute) {
  const calls = [];
  return {
    calls,
    async beginTransaction() { calls.push({ sql: "BEGIN" }); },
    async commit() { calls.push({ sql: "COMMIT" }); },
    async rollback() { calls.push({ sql: "ROLLBACK" }); },
    release() { calls.push({ sql: "RELEASE" }); },
    async execute(sql, params = []) {
      calls.push({ sql, params });
      return execute(sql, params);
    }
  };
}

function poolWithConnection(connection, execute = async () => [[]]) {
  return { execute, async getConnection() { return connection; } };
}

function makeDiaryPhotoFile(userId, suffix = "a") {
  return `${userId}-1767225600000-${suffix.repeat(24)}.png`;
}

function makeMultipartRequest({ boundary, field = "photo", mime = "image/png", bytes, userId = 7 }) {
  const head = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="upload.bin"\r\nContent-Type: ${mime}\r\n\r\n`
  );
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Buffer.concat([head, bytes, tail]);
  const req = Readable.from([body]);
  req.headers = {
    "content-type": `multipart/form-data; boundary=${boundary}`,
    "content-length": String(body.length)
  };
  req.method = "POST";
  req.url = "/photos";
  req.user = { user_id: userId };
  req.unpipe = () => req;
  return req;
}

async function runUpload(upload, options) {
  const req = makeMultipartRequest(options);
  const res = makeResponse();
  return new Promise((resolve, reject) => {
    const next = () => resolve({ req, res, nextCalled: true });
    res.json = function json(body) { this.body = body; resolve({ req, res, nextCalled: false }); return this; };
    try {
      upload(req, res, next);
    } catch (error) {
      reject(error);
    }
  });
}

test("diary validation requires positive IDs/order and rejects unsafe or mistyped input", () => {
  assert.ok(validateDiaryPayload({ journey_id: 0, stop_order: "1" }, { create: true }).errors);
  assert.ok(validateDiaryPayload({ journey_id: 2, stop_order: 1, user_id: 99 }, { create: true }).errors);
  assert.ok(validateDiaryPayload({ journey_id: 2, stop_order: 1, is_checked_in: "true" }, { create: true }).errors);
  assert.ok(validateDiaryPayload({ journey_id: 2, stop_order: 1, visit_date: "2025-02-31" }, { create: true }).errors);
  assert.ok(validateDiaryPayload({ journey_id: 2, stop_order: 1, caption: "x".repeat(101) }, { create: true }).errors);
  assert.ok(validateDiaryPayload({ journey_id: 2, stop_order: 1, place_name: "x".repeat(151) }, { create: true }).errors);
  assert.equal(
  validateDiaryPayload({
    journey_id: 2,
    experience_id: 15,
    stop_order: 1,
    caption: "🎋".repeat(100)
  }, { create: true }).errors,
  undefined
);

assert.ok(
  validateDiaryPayload({
    journey_id: 2,
    stop_order: 1
  }, { create: true }).errors.experience_id
);

assert.ok(
  validateDiaryPayload({
    journey_id: 2,
    experience_id: null,
    stop_order: 1
  }, { create: true }).errors.experience_id
);

assert.ok(
  validateDiaryPayload({
    experience_id: null
  }).errors.experience_id
);

assert.equal(
  validateDiaryPayload({
    caption: "Cập nhật nội dung"
  }).errors,
  undefined
);
});

test("GET journey scopes diaries and photos by JWT user and calculates progress from stops", async () => {
  const calls = [];
  const pool = {
    async execute(sql, params) {
      calls.push({ sql, params });
      if (sql.includes("FROM `journey_diaries`")) {
        return [[
          { diary_id: 11, user_id: 7, journey_id: 3, stop_order: 1, is_checked_in: 1 },
          { diary_id: 12, user_id: 7, journey_id: 3, stop_order: 2, is_checked_in: 0 }
        ]];
      }
      return [[{ photo_id: 99, diary_id: 11, user_id: 7, image_url: "/uploads/diary/7-a.png", is_cover: 1 }]];
    }
  };
  const controller = createDiaryController({ pool });
  const { res } = await invoke(controller.getJourneyDiaries, { params: { journeyId: "3" } });

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.total_stops, 2);
  assert.equal(res.body.data.checked_in_count, 1);
  assert.equal(res.body.data.progress_percentage, 50);
  assert.equal(res.body.data.entries[0].photos.length, 1);
  assert.equal(res.body.data.entries[0].photos[0].image_url, "/api/diaries/photos/99/image");
  assert.match(calls[0].sql, /`journey_id` = \? AND `user_id` = \?/);
  assert.deepEqual(calls[0].params, [3, 7]);
  assert.deepEqual(calls[1].params, [7, 11, 12]);
});

test("GET journey returns zero progress for an empty journey", async () => {
  const pool = { async execute() { return [[]]; } };
  const controller = createDiaryController({ pool });
  const { res } = await invoke(controller.getJourneyDiaries, { params: { journeyId: "3" } });
  assert.equal(res.body.data.total_stops, 0);
  assert.equal(res.body.data.checked_in_count, 0);
  assert.equal(res.body.data.progress_percentage, 0);
});

test("POST diary derives user_id from JWT and requires an existing experience", async () => {
  const calls = [];
  const pool = {
    async execute(sql, params) {
      calls.push({ sql, params });
      if (sql.includes("FROM `experiences`")) return [[{ experience_id: 15 }]];
      if (sql.startsWith("INSERT")) return [{ insertId: 44 }];
      return [[{ diary_id: 44, user_id: 7, journey_id: 3, experience_id: 15, stop_order: 1 }]];
    }
  };
  const controller = createDiaryController({ pool });
  const { res } = await invoke(controller.createDiary, {
    body: { journey_id: 3, stop_order: 1, experience_id: 15, place_name: "Huế" }
  });
  assert.equal(res.statusCode, 201);
  const insert = calls.find((call) => call.sql.startsWith("INSERT"));
  assert.ok(insert.sql.includes("`user_id`"));
  assert.ok(insert.params.includes(7));
  assert.equal(insert.params.includes(99), false);
});

test("all diary endpoints require JWT and photo upload checks diary ownership before Multer", () => {
  const routes = diaryRoutes.stack.filter((layer) => layer.route).map((layer) => layer.route);
  assert.equal(routes.length, 7);
  for (const route of routes) assert.equal(route.stack[0].handle, authenticateToken);
  const imageRoute = routes.find((route) => route.path === "/photos/:photoId/image");
  assert.ok(imageRoute);
  assert.equal(imageRoute.methods.get, true);
  const photoRoute = routes.find((route) => route.path === "/:diaryId/photos");
  assert.equal(photoRoute.stack[1].name, "ensureDiaryOwner");
  assert.equal(photoRoute.stack[2].name, "uploadDiaryPhoto");
});

test("PUT diary does not update a diary owned by another user", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.startsWith("SELECT `diary_id`")) return [[]];
    throw new Error("Unexpected query must not run");
  });
  const pool = poolWithConnection(connection, async () => [[]]);
  const controller = createDiaryController({ pool });
  const { res } = await invoke(controller.updateDiary, {
    params: { diaryId: "22" },
    body: { caption: "attempt" }
  });
  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, "DIARY_NOT_FOUND");
  assert.equal(connection.calls.some((call) => call.sql.startsWith("UPDATE")), false);
});

test("PUT diary updates only validated business fields for the authenticated owner", async () => {
  const connection = makeConnection(async (sql) => {
    if (sql.startsWith("SELECT `diary_id`")) return [[{ diary_id: 22 }]];
    if (sql.startsWith("UPDATE `journey_diaries`")) return [{ affectedRows: 1 }];
    if (sql.startsWith("SELECT `diary_id`, `user_id`")) return [[{ diary_id: 22, user_id: 7, caption: "new caption" }]];
    throw new Error(`Unexpected SQL: ${sql}`);
  });
  const pool = poolWithConnection(connection, async (sql) => {
    assert.match(sql, /`diary_id` = \? AND `user_id` = \?/);
    return [[{ diary_id: 22 }]];
  });
  const controller = createDiaryController({ pool });
  const { res } = await invoke(controller.updateDiary, {
    params: { diaryId: "22" },
    body: { caption: "new caption" }
  });
  assert.equal(res.statusCode, 200);
  const update = connection.calls.find((call) => call.sql.startsWith("UPDATE `journey_diaries`"));
  assert.deepEqual(update.params, ["new caption", 22, 7]);
});

test("DELETE diary scopes owner and removes managed image files after commit", async () => {
  await withTempDirectory(async (photoDirectory) => {
    const filename = makeDiaryPhotoFile(7, "b");
    const filePath = path.join(photoDirectory, filename);
    await fs.promises.writeFile(filePath, "test image");
    const connection = makeConnection(async (sql) => {
      if (sql.startsWith("SELECT `diary_id`")) return [[{ diary_id: 22 }]];
      if (sql.startsWith("SELECT `image_url`")) return [[{ image_url: `/uploads/diary/${filename}` }]];
      if (sql.startsWith("DELETE FROM `journey_diaries`")) return [{ affectedRows: 1 }];
      throw new Error(`Unexpected SQL: ${sql}`);
    });
    const controller = createDiaryController({ pool: poolWithConnection(connection), photoDirectory });
    const { res } = await invoke(controller.deleteDiary, { params: { diaryId: "22" } });
    assert.equal(res.statusCode, 200);
    assert.ok(connection.calls.find((call) => call.sql.startsWith("DELETE FROM `journey_diaries`")));
    assert.ok(connection.calls.findIndex((call) => call.sql === "COMMIT") < connection.calls.findIndex((call) => call.sql === "RELEASE"));
    await assert.rejects(fs.promises.access(filePath));
  });
});

test("POST photo makes it cover, checks in the stop, and cleans the new file on DB failure", async () => {
  await withTempDirectory(async (photoDirectory) => {
    const filename = makeDiaryPhotoFile(7, "c");
    const filePath = path.join(photoDirectory, filename);
    await fs.promises.writeFile(filePath, "test image");
    const connection = makeConnection(async (sql) => {
      if (sql.startsWith("SELECT `diary_id`, `experience_id`")) return [[{ diary_id: 22, experience_id: 8 }]];
      if (sql.startsWith("UPDATE `diary_photos`")) return [{ affectedRows: 1 }];
      if (sql.startsWith("INSERT INTO `diary_photos`")) {
        const error = new Error("mock database failure");
        error.code = "ER_LOCK_DEADLOCK";
        throw error;
      }
      throw new Error(`Unexpected SQL: ${sql}`);
    });
    const controller = createDiaryController({ pool: poolWithConnection(connection), photoDirectory });
    const originalError = console.error;
    console.error = () => {};
    try {
      const { res } = await invoke(controller.addDiaryPhoto, {
        params: { diaryId: "22" },
        body: {},
        file: { filename, path: filePath }
      });
      assert.equal(res.statusCode, 500);
      assert.ok(connection.calls.some((call) => call.sql === "ROLLBACK"));
      await assert.rejects(fs.promises.access(filePath));
    } finally {
      console.error = originalError;
    }
  });
});

test("POST photo uses the diary experience, sets the new cover and checks in the stop", async () => {
  await withTempDirectory(async (photoDirectory) => {
    const filename = makeDiaryPhotoFile(7, "e");
    const filePath = path.join(photoDirectory, filename);
    await fs.promises.writeFile(filePath, "test image");
    const connection = makeConnection(async (sql, params) => {
      if (sql.startsWith("SELECT `diary_id`, `experience_id`")) return [[{ diary_id: 22, experience_id: 8 }]];
      if (sql.startsWith("UPDATE `diary_photos`")) return [{ affectedRows: 1 }];
      if (sql.startsWith("INSERT INTO `diary_photos`")) {
        assert.deepEqual(params, [22, 7, 8, filename]);
        return [{ insertId: 98 }];
      }
      if (sql.startsWith("UPDATE `journey_diaries`")) return [{ affectedRows: 1 }];
      if (sql.startsWith("SELECT `photo_id`")) {
        return [[{ photo_id: 98, diary_id: 22, user_id: 7, experience_id: 8, image_url: filename, is_cover: 1 }]];
      }
      throw new Error(`Unexpected SQL: ${sql}`);
    });
    const controller = createDiaryController({ pool: poolWithConnection(connection), photoDirectory });
    const { res } = await invoke(controller.addDiaryPhoto, {
      params: { diaryId: "22" },
      body: {},
      file: { filename, path: filePath }
    });
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.data.photo.is_cover, true);
    assert.equal(res.body.data.photo.image_url, "/api/diaries/photos/98/image");
    assert.equal(res.body.data.is_checked_in, true);
    assert.ok(connection.calls.some((call) => call.sql.startsWith("UPDATE `diary_photos` SET `is_cover` = 0")));
    assert.ok(connection.calls.some((call) => call.sql.startsWith("UPDATE `journey_diaries` SET `is_checked_in` = 1")));
  });
});

test("GET private diary image allows its owner and sets no-store response headers for a legacy URL", async () => {
  await withTempDirectory(async (photoDirectory) => {
    const filename = makeDiaryPhotoFile(7, "f");
    const filePath = path.join(photoDirectory, filename);
    await fs.promises.writeFile(filePath, "private image bytes");
    const pool = {
      async execute(sql, params) {
        assert.match(sql, /INNER JOIN `journey_diaries`/);
        assert.match(
          sql,
          /dp\.`photo_id` = \?[\s\S]*dp\.`user_id` = \?[\s\S]*jd\.`user_id` = \?/
        );
        assert.deepEqual(params, [98, 7, 7]);
        return [[{ image_url: `/uploads/diary/${filename}` }]];
      }
    };
    const controller = createDiaryController({ pool, photoDirectory });
    const { res } = await invoke(controller.getDiaryPhotoImage, { params: { photoId: "98" } });
    assert.equal(res.statusCode, 200);
    assert.equal(res.sentFile.filePath, await fs.promises.realpath(filePath));
    assert.equal(res.headers["Content-Type"], "image/png");
    assert.equal(res.headers["Cache-Control"], "private, no-store, max-age=0");
    assert.equal(res.headers.Pragma, "no-cache");
    assert.equal(res.headers.Expires, "0");
    assert.equal(res.headers.Vary, "Authorization");
    assert.equal(res.headers["X-Content-Type-Options"], "nosniff");
  });
});

test("private image returns the same 404 when missing, owned by another user, or stored with an unsafe path", async () => {
  const controller = createDiaryController({
    pool: { async execute() { return [[]]; } },
    photoDirectory: path.join(os.tmpdir(), "diary-not-created-for-test")
  });
  const missing = await invoke(controller.getDiaryPhotoImage, { params: { photoId: "55" } });
  assert.equal(missing.res.statusCode, 404);
  assert.equal(missing.res.body.code, "DIARY_PHOTO_NOT_FOUND");
  assert.equal(missing.res.sentFile, undefined);

  for (const scenario of ["photo user_id mismatch", "diary owner mismatch"]) {
    const calls = [];
    const ownerMismatchController = createDiaryController({
      pool: { async execute(sql, params) { calls.push({ sql, params }); return [[]]; } },
      photoDirectory: path.join(os.tmpdir(), "diary-not-created-for-test")
    });
    const response = await invoke(ownerMismatchController.getDiaryPhotoImage, { params: { photoId: "55" } });
    assert.equal(response.res.statusCode, 404, scenario);
    assert.equal(response.res.body.code, "DIARY_PHOTO_NOT_FOUND", scenario);
    assert.match(
      calls[0].sql,
      /dp\.`user_id` = \?[\s\S]*jd\.`user_id` = \?/
    );
    assert.deepEqual(calls[0].params, [55, 7, 7]);
  }

  await withTempDirectory(async (photoDirectory) => {
    const controllerWithUnsafeRow = createDiaryController({
      pool: { async execute() { return [[{ image_url: "/uploads/diary/../outside.png" }]]; } },
      photoDirectory
    });
    const unsafe = await invoke(controllerWithUnsafeRow.getDiaryPhotoImage, { params: { photoId: "56" } });
    assert.equal(unsafe.res.statusCode, 404);
    assert.equal(unsafe.res.body.code, "DIARY_PHOTO_NOT_FOUND");
    assert.equal(unsafe.res.sentFile, undefined);
  });
});

test("managed-file cleanup accepts both legacy diary URLs and new storage keys", async () => {
  await withTempDirectory(async (photoDirectory) => {
    const filename = makeDiaryPhotoFile(7, "c");
    const legacyPath = path.join(photoDirectory, filename);
    await fs.promises.writeFile(legacyPath, "legacy");
    assert.equal(await removeDiaryFileByUrl(`/uploads/diary/${filename}`, 7, photoDirectory), true);
    await assert.rejects(fs.promises.access(legacyPath));

    const storageKeyPath = path.join(photoDirectory, filename);
    await fs.promises.writeFile(storageKeyPath, "new");
    assert.equal(await removeDiaryFileByUrl(filename, 7, photoDirectory), true);
    await assert.rejects(fs.promises.access(storageKeyPath));
  });
});

test("private image rejects missing files and symlinks whose targets leave the diary directory", async (t) => {
  await withTempDirectory(async (photoDirectory) => {
    const missingController = createDiaryController({
      pool: { async execute() { return [[{ image_url: makeDiaryPhotoFile(7, "a") }]]; } },
      photoDirectory
    });
    const missing = await invoke(missingController.getDiaryPhotoImage, { params: { photoId: "57" } });
    assert.equal(missing.res.statusCode, 404);
    assert.equal(missing.res.sentFile, undefined);

    const filename = makeDiaryPhotoFile(7, "b");
    const outsideDirectory = await fs.promises.mkdtemp(path.join(os.tmpdir(), "netviet-diary-outside-"));
    const outsideFile = path.join(outsideDirectory, "outside.png");
    await fs.promises.writeFile(outsideFile, "outside");
    try {
      await fs.promises.symlink(outsideFile, path.join(photoDirectory, filename));
    } catch (error) {
      await fs.promises.rm(outsideDirectory, { recursive: true, force: true });
      if (["EPERM", "EACCES", "ENOTSUP"].includes(error.code)) return t.skip("Môi trường không cho phép tạo symlink để kiểm thử.");
      throw error;
    }
    try {
      const symlinkController = createDiaryController({
        pool: { async execute() { return [[{ image_url: filename }]]; } },
        photoDirectory
      });
      const response = await invoke(symlinkController.getDiaryPhotoImage, { params: { photoId: "58" } });
      assert.equal(response.res.statusCode, 404);
      assert.equal(response.res.sentFile, undefined);
    } finally {
      await fs.promises.rm(outsideDirectory, { recursive: true, force: true });
    }
  });
});

test("image route JWT middleware rejects missing, invalid and expired tokens", async () => {
  const secret = "diary-test-secret-that-is-long-enough-123456";
  const middleware = createAuthMiddleware({ env: { JWT_SECRET: secret }, pool: { async execute() { throw new Error("DB must not be reached"); } } });
  async function run(authorization) {
    const req = { get(name) { return name === "authorization" ? authorization || "" : undefined; } };
    const res = makeResponse();
    let nextCalled = false;
    await middleware.authenticateToken(req, res, () => { nextCalled = true; });
    return { req, res, nextCalled };
  }
  const missing = await run("");
  assert.equal(missing.res.statusCode, 401);
  const invalid = await run("Bearer not-a-signed-jwt");
  assert.equal(invalid.res.statusCode, 401);
  const expiredToken = jwt.sign({ sub: 7 }, secret, { algorithm: "HS256", expiresIn: -1 });
  const expired = await run(`Bearer ${expiredToken}`);
  assert.equal(expired.res.statusCode, 401);
  assert.equal(expired.nextCalled, false);
});

test("static uploads deny direct diary access while avatar URL remains publicly served", async () => {
  const avatarDirectory = path.join(__dirname, "..", "uploads", "avatars");
  const diaryDirectory = path.join(__dirname, "..", "uploads", "diary");
  const avatarExisted = fs.existsSync(avatarDirectory);
  const diaryExisted = fs.existsSync(diaryDirectory);
  await fs.promises.mkdir(avatarDirectory, { recursive: true });
  await fs.promises.mkdir(diaryDirectory, { recursive: true });
  const marker = `${process.pid}-${Date.now()}-privacy-test`;
  const avatarPath = path.join(avatarDirectory, `${marker}.txt`);
  const diaryPath = path.join(diaryDirectory, `${marker}.txt`);
  await fs.promises.writeFile(avatarPath, "avatar-static-ok");
  await fs.promises.writeFile(diaryPath, "diary-must-not-be-public");

  const server = app.listen(0);
  try {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const avatar = await fetch(`${baseUrl}/uploads/avatars/${path.basename(avatarPath)}`);
    assert.equal(avatar.status, 200);
    assert.equal(await avatar.text(), "avatar-static-ok");
    const diary = await fetch(`${baseUrl}/uploads/diary/${path.basename(diaryPath)}`);
    assert.equal(diary.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await fs.promises.rm(avatarPath, { force: true });
    await fs.promises.rm(diaryPath, { force: true });
    if (!avatarExisted) await fs.promises.rmdir(avatarDirectory).catch(() => {});
    if (!diaryExisted) await fs.promises.rmdir(diaryDirectory).catch(() => {});
  }
});

test("DELETE cover selects the newest remaining photo and deletes metadata before the file", async () => {
  await withTempDirectory(async (photoDirectory) => {
    const deletedFilename = makeDiaryPhotoFile(7, "d");
    const deletedPath = path.join(photoDirectory, deletedFilename);
    await fs.promises.writeFile(deletedPath, "test image");
    const calls = [];
    const connection = makeConnection(async (sql, params) => {
      if (sql.includes("FROM `diary_photos` dp")) {
        return [[{ photo_id: 91, diary_id: 22, user_id: 7, image_url: `/uploads/diary/${deletedFilename}`, is_cover: 1 }]];
      }
      if (sql.startsWith("DELETE FROM `diary_photos`")) return [{ affectedRows: 1 }];
      if (sql.startsWith("SELECT `photo_id` FROM `diary_photos`")) return [[{ photo_id: 90 }]];
      if (sql.startsWith("UPDATE `diary_photos`")) return [{ affectedRows: 1 }];
      throw new Error(`Unexpected SQL: ${sql}`);
    });
    const originalExecute = connection.execute;
    connection.execute = async (sql, params) => { calls.push(sql); return originalExecute(sql, params); };
    const controller = createDiaryController({ pool: poolWithConnection(connection), photoDirectory });
    const { res } = await invoke(controller.deleteDiaryPhoto, {
      params: { diaryId: "22", photoId: "91" }
    });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.replacement_cover_photo_id, 90);
    assert.ok(calls.findIndex((sql) => sql.startsWith("DELETE FROM `diary_photos`")) < calls.findIndex((sql) => sql.startsWith("UPDATE `diary_photos`")));
    await assert.rejects(fs.promises.access(deletedPath));
  });
});

test("diary upload enforces the photo field, MIME/signature, and 5 MB limit", async () => {
  assert.equal(MAX_DIARY_PHOTO_BYTES, 5 * 1024 * 1024);
  await withTempDirectory(async (directory) => {
    const upload = createUploadDiaryMiddleware({ directory });
    const boundary = "DiaryBoundaryTest";
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

    const accepted = await runUpload(upload, { boundary, bytes: png });
    assert.equal(accepted.nextCalled, true);
    assert.match(accepted.req.file.filename, /^7-\d+-[a-f0-9]{24}\.png$/);
    await fs.promises.access(accepted.req.file.path);
    await fs.promises.unlink(accepted.req.file.path);

    const badSignature = await runUpload(upload, { boundary, bytes: Buffer.from("not an image") });
    assert.equal(badSignature.res.statusCode, 415);
    const badMime = await runUpload(upload, { boundary, mime: "text/plain", bytes: png });
    assert.equal(badMime.res.statusCode, 415);
    const wrongField = await runUpload(upload, { boundary, field: "avatar", bytes: png });
    assert.equal(wrongField.res.statusCode, 400);
    const tooLarge = await runUpload(upload, { boundary, bytes: Buffer.alloc(MAX_DIARY_PHOTO_BYTES + 1, 0x41) });
    assert.equal(tooLarge.res.statusCode, 413);
  });
});
