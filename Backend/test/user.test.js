const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createUserController } = require("../controllers/userController");

const ALL_USER_COLUMNS = [
  "user_id",
  "full_name",
  "email",
  "phone",
  "password_hash",
  "role",
  "created_at",
  "account_status",
  "date_of_birth",
  "gender",
  "address",
  "bio",
  "avatar_url",
  "google_linked",
  "facebook_linked"
];

function makeUser(userId, overrides = {}) {
  return {
    user_id: userId,
    full_name: `User ${userId}`,
    email: `user${userId}@example.com`,
    phone: "0900000000",
    password_hash: "test-hash-not-a-real-password",
    role: "customer",
    created_at: new Date("2026-01-01T00:00:00.000Z"),
    account_status: "active",
    date_of_birth: null,
    gender: null,
    address: null,
    bio: null,
    avatar_url: null,
    google_linked: 0,
    facebook_linked: 0,
    ...overrides
  };
}

function makePool({ columns = ALL_USER_COLUMNS, users = [makeUser(1), makeUser(2)], failAvatarUpdate = false, forceZeroAffectedRows = false, beforeAvatarUpdate } = {}) {
  const userRows = new Map(users.map((user) => [user.user_id, { ...user }]));
  const calls = [];

  return {
    users: userRows,
    calls,
    async query(sql) {
      calls.push({ method: "query", sql });
      assert.equal(sql, "SHOW COLUMNS FROM `users`");
      return [columns.map((Field) => ({ Field }))];
    },
    async execute(sql, params = []) {
      calls.push({ method: "execute", sql, params });

      if (sql.startsWith("SELECT ") && sql.includes("FROM `users` WHERE `user_id` = ?")) {
        const selected = sql.slice("SELECT ".length, sql.indexOf(" FROM ")).split(",").map((field) => field.replaceAll("`", "").trim());
        const user = userRows.get(Number(params[0]));
        if (!user) return [[]];
        return [[Object.fromEntries(selected.filter((field) => Object.hasOwn(user, field)).map((field) => [field, user[field]]))]];
      }

      const updateMatch = sql.match(/^UPDATE `users` SET (.+) WHERE `user_id` = \?$/);
      if (updateMatch) {
        if (sql.includes("`avatar_url` = ?") && beforeAvatarUpdate) await beforeAvatarUpdate();
        if (sql.includes("`avatar_url` = ?") && failAvatarUpdate) {
          const error = new Error("database failure");
          error.code = "ER_LOCK_DEADLOCK";
          throw error;
        }

        const fields = [...updateMatch[1].matchAll(/`([a-z_]+)` = \?/g)].map((match) => match[1]);
        const userId = Number(params[params.length - 1]);
        const user = userRows.get(userId);
        if (!user) return [{ affectedRows: 0 }];
        let changed = false;
        fields.forEach((field, index) => {
          if (user[field] !== params[index]) changed = true;
          user[field] = params[index];
        });
        return [{ affectedRows: forceZeroAffectedRows ? 0 : changed ? 1 : 0 }];
      }

      throw new Error(`Unexpected SQL in mock database: ${sql}`);
    }
  };
}

function makeResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(statusCode) { this.statusCode = statusCode; return this; },
    json(body) { this.body = body; return this; }
  };
}

async function invoke(handler, { userId = 1, body, file } = {}) {
  const req = {
    user: { user_id: userId },
    body,
    file
  };
  const res = makeResponse();
  await handler(req, res);
  return { req, res };
}

async function withTempDirectory(callback) {
  const directory = await fs.promises.mkdtemp(path.join(os.tmpdir(), "netviet-user-controller-"));
  try {
    return await callback(directory);
  } finally {
    await fs.promises.rm(directory, { recursive: true, force: true });
  }
}

function avatarFilename(userId, suffix) {
  return `${userId}-1767225600000-${suffix.repeat(24)}.png`;
}

test("getMyProfile returns requested safe fields without password_hash", async () => {
  const pool = makePool();
  const controller = createUserController({ pool });
  const { res } = await invoke(controller.getMyProfile);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.user_id, 1);
  assert.equal(res.body.data.email, "user1@example.com");
  assert.equal(res.body.data.password_hash, undefined);
  assert.deepEqual(res.body.meta.unavailable_fields, []);
  assert.ok(pool.calls.some((call) => call.sql.includes("SHOW COLUMNS")));
});

test("updateMyProfile updates only the authenticated user's fields", async () => {
  const pool = makePool();
  const controller = createUserController({ pool });
  const { res } = await invoke(controller.updateMyProfile, { userId: 1, body: { full_name: "  Updated Name  " } });

  assert.equal(res.statusCode, 200);
  assert.equal(pool.users.get(1).full_name, "Updated Name");
  assert.equal(pool.users.get(2).full_name, "User 2");
  const updateCall = pool.calls.find((call) => call.sql.startsWith("UPDATE"));
  assert.deepEqual(updateCall.params, ["Updated Name", 1]);
});

test("updateMyProfile rejects email and role changes", async () => {
  const controller = createUserController({ pool: makePool() });
  for (const body of [{ email: "attacker@example.com" }, { role: "admin" }]) {
    const { res } = await invoke(controller.updateMyProfile, { body });
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.code, "VALIDATION_ERROR");
  }
});

test("updateMyProfile rejects impossible/future birth dates and bio over 200 characters", async () => {
  const controller = createUserController({ pool: makePool() });
  const tomorrowDate = new Date();
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const tomorrow = tomorrowDate.toISOString().slice(0, 10);

  for (const body of [
    { date_of_birth: "2025-02-31" },
    { date_of_birth: tomorrow },
    { bio: "x".repeat(201) }
  ]) {
    const { res } = await invoke(controller.updateMyProfile, { body });
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.code, "VALIDATION_ERROR");
  }
});

test("phone null and blank both clear the value; omitted fields remain unchanged", async () => {
  const pool = makePool();
  const controller = createUserController({ pool });

  const blankResult = await invoke(controller.updateMyProfile, { body: { phone: "   " } });
  assert.equal(blankResult.res.statusCode, 200);
  assert.equal(pool.users.get(1).phone, null);

  pool.users.get(1).phone = "0900000000";
  const nullResult = await invoke(controller.updateMyProfile, { body: { phone: null } });
  assert.equal(nullResult.res.statusCode, 200);
  assert.equal(pool.users.get(1).phone, null);
  assert.equal(pool.users.get(1).full_name, "User 1");

  const longPhone = await invoke(controller.updateMyProfile, { body: { phone: "1".repeat(21) } });
  assert.equal(longPhone.res.statusCode, 400);
});

test("toggleLinkedAccount accepts only google/facebook and a boolean", async () => {
  const pool = makePool();
  const controller = createUserController({ pool });

  for (const body of [
    { provider: "github", linked: true },
    { provider: "google", linked: "true" },
    { provider: "facebook", linked: 1 }
  ]) {
    const { res } = await invoke(controller.toggleLinkedAccount, { body });
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.code, "VALIDATION_ERROR");
  }

  for (const provider of ["google", "facebook"]) {
    const { res } = await invoke(controller.toggleLinkedAccount, { body: { provider, linked: true } });
    assert.equal(res.statusCode, 200);
    assert.equal(pool.users.get(1)[`${provider}_linked`], true);
  }
});

test("toggleLinkedAccount returns 501 for a missing column and 404 when the user vanished", async () => {
  const noSocialColumns = makePool({ columns: ALL_USER_COLUMNS.filter((column) => column !== "google_linked") });
  const noColumnController = createUserController({ pool: noSocialColumns });
  const unavailable = await invoke(noColumnController.toggleLinkedAccount, { body: { provider: "google", linked: true } });
  assert.equal(unavailable.res.statusCode, 501);
  assert.deepEqual(unavailable.res.body.errors.missing_columns, ["google_linked"]);

  const missingUserPool = makePool({ users: [] });
  const missingUserController = createUserController({ pool: missingUserPool });
  const missingUser = await invoke(missingUserController.toggleLinkedAccount, { body: { provider: "google", linked: true } });
  assert.equal(missingUser.res.statusCode, 404);
  assert.equal(missingUser.res.body.code, "USER_NOT_FOUND");
});

test("updateAvatar rejects missing files and filenames outside the user's server naming pattern", async () => {
  const pool = makePool();
  const controller = createUserController({ pool });

  const missing = await invoke(controller.updateAvatar);
  const unsafe = await invoke(controller.updateAvatar, { file: { filename: "../../other-user.png" } });
  assert.equal(missing.res.statusCode, 400);
  assert.equal(unsafe.res.statusCode, 400);
  assert.equal(pool.calls.length, 0);
});

test("updateAvatar trusts the pre-update SELECT, not affectedRows, when the account exists", async () => {
  await withTempDirectory(async (avatarDirectory) => {
    const newFilename = avatarFilename(1, "9");
    await fs.promises.writeFile(path.join(avatarDirectory, newFilename), "new image");
    const pool = makePool({ forceZeroAffectedRows: true });
    const controller = createUserController({ pool, avatarDirectory });

    const { res } = await invoke(controller.updateAvatar, { file: { filename: newFilename } });
    assert.equal(res.statusCode, 200);
    assert.equal(pool.users.get(1).avatar_url, `/uploads/avatars/${newFilename}`);
    await fs.promises.access(path.join(avatarDirectory, newFilename));
  });
});

test("updateAvatar removes the new file and returns 404 when the pre-update SELECT finds no user", async () => {
  await withTempDirectory(async (avatarDirectory) => {
    const newFilename = avatarFilename(7, "8");
    const newPath = path.join(avatarDirectory, newFilename);
    await fs.promises.writeFile(newPath, "new image");
    const pool = makePool({ users: [] });
    const controller = createUserController({ pool, avatarDirectory });

    const { res } = await invoke(controller.updateAvatar, { userId: 7, file: { filename: newFilename } });
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.code, "USER_NOT_FOUND");
    await assert.rejects(fs.promises.access(newPath));
    assert.equal(pool.calls.some((call) => call.sql.startsWith("UPDATE")), false);
  });
});

test("updateAvatar reads old URL first, updates the database, then removes only the user's old avatar", async () => {
  await withTempDirectory(async (avatarDirectory) => {
    const oldFilename = avatarFilename(1, "a");
    const newFilename = avatarFilename(1, "b");
    const oldPath = path.join(avatarDirectory, oldFilename);
    const newPath = path.join(avatarDirectory, newFilename);
    await fs.promises.writeFile(oldPath, "old image");
    await fs.promises.writeFile(newPath, "new image");

    let oldFileExistedDuringUpdate = false;
    const pool = makePool({
      users: [makeUser(1, { avatar_url: `/uploads/avatars/${oldFilename}` })],
      beforeAvatarUpdate: async () => { oldFileExistedDuringUpdate = await fs.promises.access(oldPath).then(() => true, () => false); }
    });
    const controller = createUserController({ pool, avatarDirectory });
    const { res } = await invoke(controller.updateAvatar, { file: { filename: newFilename } });

    assert.equal(res.statusCode, 200);
    assert.equal(oldFileExistedDuringUpdate, true);
    assert.equal(pool.users.get(1).avatar_url, `/uploads/avatars/${newFilename}`);
    await assert.rejects(fs.promises.access(oldPath));
    await fs.promises.access(newPath);
  });
});

test("updateAvatar does not delete the file when old and new avatar URLs are identical", async () => {
  await withTempDirectory(async (avatarDirectory) => {
    const filename = avatarFilename(1, "c");
    const filePath = path.join(avatarDirectory, filename);
    await fs.promises.writeFile(filePath, "same image");
    const pool = makePool({ users: [makeUser(1, { avatar_url: `/uploads/avatars/${filename}` })] });
    const controller = createUserController({ pool, avatarDirectory });

    const { res } = await invoke(controller.updateAvatar, { file: { filename } });
    assert.equal(res.statusCode, 200);
    await fs.promises.access(filePath);
  });
});

test("updateAvatar preserves foreign or non-removable old paths without failing the successful update", async () => {
  await withTempDirectory(async (avatarDirectory) => {
    const foreignFilename = avatarFilename(2, "f");
    const nonRemovableFilename = avatarFilename(1, "a");
    const newFilename = avatarFilename(1, "b");
    const foreignPath = path.join(avatarDirectory, foreignFilename);
    const nonRemovablePath = path.join(avatarDirectory, nonRemovableFilename);
    const newPath = path.join(avatarDirectory, newFilename);
    await fs.promises.writeFile(foreignPath, "belongs to another user");
    await fs.promises.mkdir(nonRemovablePath);
    await fs.promises.writeFile(newPath, "new image");

    const pool = makePool({ users: [makeUser(1, { avatar_url: `/uploads/avatars/${foreignFilename}` })] });
    const controller = createUserController({ pool, avatarDirectory });
    const first = await invoke(controller.updateAvatar, { file: { filename: newFilename } });
    assert.equal(first.res.statusCode, 200);
    await fs.promises.access(foreignPath);

    const secondFilename = avatarFilename(1, "c");
    await fs.promises.writeFile(path.join(avatarDirectory, secondFilename), "another image");
    pool.users.get(1).avatar_url = `/uploads/avatars/${nonRemovableFilename}`;
    const second = await invoke(controller.updateAvatar, { file: { filename: secondFilename } });
    assert.equal(second.res.statusCode, 200);
    await fs.promises.access(nonRemovablePath);
  });
});

test("updateAvatar cleans up the new file after a database update failure", async () => {
  await withTempDirectory(async (avatarDirectory) => {
    const newFilename = avatarFilename(1, "d");
    const newPath = path.join(avatarDirectory, newFilename);
    await fs.promises.writeFile(newPath, "new image");
    const pool = makePool({ failAvatarUpdate: true });
    const controller = createUserController({ pool, avatarDirectory });
    const originalConsoleError = console.error;
    console.error = () => {};
    try {
      const { res } = await invoke(controller.updateAvatar, { file: { filename: newFilename } });
      assert.equal(res.statusCode, 500);
      await assert.rejects(fs.promises.access(newPath));
    } finally {
      console.error = originalConsoleError;
    }
  });
});

test("profile, linked-account and avatar updates return 501 when required database columns are absent", async () => {
  await withTempDirectory(async (avatarDirectory) => {
    const baseColumns = ["user_id", "full_name", "email", "phone", "password_hash", "role", "created_at", "account_status"];
    const profileController = createUserController({ pool: makePool({ columns: baseColumns }) });
    const profile = await invoke(profileController.updateMyProfile, { body: { date_of_birth: "2000-01-01" } });
    assert.equal(profile.res.statusCode, 501);
    assert.deepEqual(profile.res.body.errors.missing_columns, ["date_of_birth"]);

    const linkedController = createUserController({ pool: makePool({ columns: baseColumns }) });
    const linked = await invoke(linkedController.toggleLinkedAccount, { body: { provider: "facebook", linked: true } });
    assert.equal(linked.res.statusCode, 501);
    assert.deepEqual(linked.res.body.errors.missing_columns, ["facebook_linked"]);

    const filename = avatarFilename(1, "e");
    const avatarPath = path.join(avatarDirectory, filename);
    await fs.promises.writeFile(avatarPath, "avatar");
    const avatarController = createUserController({ pool: makePool({ columns: baseColumns }), avatarDirectory });
    const avatar = await invoke(avatarController.updateAvatar, { file: { filename } });
    assert.equal(avatar.res.statusCode, 501);
    assert.deepEqual(avatar.res.body.errors.missing_columns, ["avatar_url"]);
    await assert.rejects(fs.promises.access(avatarPath));
  });
});
