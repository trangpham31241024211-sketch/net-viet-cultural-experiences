
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { Readable } = require("node:stream");

const {
    MAX_REVIEW_PHOTO_BYTES,
    MAX_REVIEW_PHOTOS,
    createUploadReviewMiddleware
} = require("../middleware/uploadReviewMiddleware");

function makeResponse() {
    return {
        statusCode: 200,
        body: undefined,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };
}

async function withTempDirectory(callback) {
    const directory = await fs.promises.mkdtemp(
        path.join(os.tmpdir(), "netviet-review-test-")
    );

    try {
        return await callback(directory);
    } finally {
        await fs.promises.rm(directory, { recursive: true, force: true });
    }
}

function makeMultipartRequest({
    files = [],
    userId = 7,
    boundary = "review-test-boundary"
} = {}) {
    const parts = [];

    for (const file of files) {
        parts.push(Buffer.from(
            `--${boundary}\r\n` +
            `Content-Disposition: form-data; name="review_images"; filename="${file.filename || "photo.png"}"\r\n` +
            `Content-Type: ${file.mime || "image/png"}\r\n\r\n`
        ));
        parts.push(file.bytes);
        parts.push(Buffer.from("\r\n"));
    }

    parts.push(Buffer.from(`--${boundary}--\r\n`));

    const body = Buffer.concat(parts);
    const req = Readable.from([body]);

    req.headers = {
        "content-type": `multipart/form-data; boundary=${boundary}`,
        "content-length": String(body.length)
    };
    req.method = "POST";
    req.url = "/api/reviews";
    req.user = userId ? { user_id: userId } : undefined;
    req.unpipe = () => req;

    return req;
}

async function runUpload(upload, options = {}) {
    const req = makeMultipartRequest(options);
    const res = makeResponse();

    return new Promise((resolve, reject) => {
        let settled = false;

        const finish = (result) => {
            if (settled) return;
            settled = true;
            resolve(result);
        };

        const next = () => finish({
            req,
            res,
            nextCalled: true
        });

        res.json = function json(body) {
            this.body = body;
            finish({
                req,
                res,
                nextCalled: false
            });
            return this;
        };

        try {
            upload(req, res, next);
        } catch (error) {
            reject(error);
        }
    });
}

const validPng = Buffer.from([
    0x89, 0x50, 0x4E, 0x47,
    0x0D, 0x0A, 0x1A, 0x0A,
    0x00, 0x00, 0x00, 0x00
]);

test("review upload accepts a valid PNG and stores it in the configured directory", async () => {
    await withTempDirectory(async (directory) => {
        const upload = createUploadReviewMiddleware({ directory });

        const result = await runUpload(upload, {
            files: [{ bytes: validPng }]
        });

        assert.equal(result.nextCalled, true);
        assert.equal(result.req.files.length, 1);
        assert.equal(result.req.files[0].mimetype, "image/png");

        const savedPath = result.req.files[0].path;
        assert.equal(fs.existsSync(savedPath), true);
        assert.equal(path.dirname(savedPath), directory);
    });
});

test("review upload rejects file content that does not match its image MIME type", async () => {
    await withTempDirectory(async (directory) => {
        const upload = createUploadReviewMiddleware({ directory });

        const result = await runUpload(upload, {
            files: [{
                mime: "image/png",
                bytes: Buffer.from("this is not a PNG")
            }]
        });

        assert.equal(result.nextCalled, false);
        assert.equal(result.res.statusCode, 415);
        assert.equal(
            result.res.body.code,
            "INVALID_REVIEW_PHOTO_CONTENT"
        );
        assert.deepEqual(result.req.files, []);

        assert.deepEqual(await fs.promises.readdir(directory), []);
    });
});

test("review upload rejects unsupported MIME types", async () => {
    await withTempDirectory(async (directory) => {
        const upload = createUploadReviewMiddleware({ directory });

        const result = await runUpload(upload, {
            files: [{
                mime: "text/plain",
                bytes: Buffer.from("not an image")
            }]
        });

        assert.equal(result.nextCalled, false);
        assert.equal(result.res.statusCode, 415);
        assert.equal(
            result.res.body.code,
            "REVIEW_PHOTO_TYPE_NOT_ALLOWED"
        );

        assert.deepEqual(await fs.promises.readdir(directory), []);
    });
});

test("review upload rejects more than the maximum number of photos", async () => {
    await withTempDirectory(async (directory) => {
        const upload = createUploadReviewMiddleware({ directory });

        const files = Array.from(
            { length: MAX_REVIEW_PHOTOS + 1 },
            () => ({ bytes: validPng })
        );

        const result = await runUpload(upload, { files });

        assert.equal(result.nextCalled, false);
        assert.equal(result.res.statusCode, 400);
        assert.equal(
            result.res.body.code,
            "INVALID_REVIEW_PHOTO_COUNT"
        );

        assert.deepEqual(await fs.promises.readdir(directory), []);
    });
});

test("review upload rejects a photo larger than 5 MB", async () => {
    await withTempDirectory(async (directory) => {
        const upload = createUploadReviewMiddleware({ directory });

        const oversizedImage = Buffer.alloc(
            MAX_REVIEW_PHOTO_BYTES + 1,
            0
        );

        validPng.copy(oversizedImage);

        const result = await runUpload(upload, {
            files: [{ bytes: oversizedImage }]
        });

        assert.equal(result.nextCalled, false);
        assert.equal(result.res.statusCode, 413);
        assert.equal(
            result.res.body.code,
            "REVIEW_PHOTO_TOO_LARGE"
        );

        assert.deepEqual(await fs.promises.readdir(directory), []);
    });
});

test("review upload requires an authenticated user", async () => {
    await withTempDirectory(async (directory) => {
        const upload = createUploadReviewMiddleware({ directory });
        const req = makeMultipartRequest({ userId: null });
        const res = makeResponse();

        let nextCalled = false;

        upload(req, res, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 401);
        assert.equal(res.body.code, "AUTH_REQUIRED");
    });
});
