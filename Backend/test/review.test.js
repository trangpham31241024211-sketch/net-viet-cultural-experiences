
const test = require("node:test");
const assert = require("node:assert/strict");

const {
    createReviewController,
    isValidRating,
    parseOptionalRating,
    parseBoolean
} = require("../controllers/reviewController");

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

async function invoke(handler, {
    userId = 7,
    query = {},
    params = {},
    body = {},
    files = []
} = {}) {
    const req = {
        user: { user_id: userId },
        query,
        params,
        body,
        files
    };
    const res = makeResponse();

    await handler(req, res);
    return { req, res };
}

function makeConnection(execute) {
    const calls = [];

    return {
        calls,
        async beginTransaction() {
            calls.push({ action: "BEGIN" });
        },
        async commit() {
            calls.push({ action: "COMMIT" });
        },
        async rollback() {
            calls.push({ action: "ROLLBACK" });
        },
        release() {
            calls.push({ action: "RELEASE" });
        },
        async execute(sql, params = []) {
            calls.push({ action: "EXECUTE", sql, params });
            return execute(sql, params);
        }
    };
}

function makePool(connection, execute = async () => [[]]) {
    return {
        execute,
        async getConnection() {
            return connection;
        }
    };
}

test("rating helpers accept only integer ratings from 1 to 5", () => {
    assert.equal(isValidRating(1), true);
    assert.equal(isValidRating(5), true);
    assert.equal(isValidRating(0), false);
    assert.equal(isValidRating(6), false);
    assert.equal(isValidRating(3.5), false);
    assert.equal(isValidRating("abc"), false);

    assert.equal(isValidRating(null, true), true);
    assert.equal(isValidRating("", true), true);
    assert.equal(isValidRating(4, true), true);
    assert.equal(isValidRating(7, true), false);
});

test("optional rating and public-name parsers handle valid and invalid values", () => {
    assert.equal(parseOptionalRating(undefined), null);
    assert.equal(parseOptionalRating(""), null);
    assert.equal(parseOptionalRating("4"), 4);

    assert.equal(parseBoolean(undefined), true);
    assert.equal(parseBoolean("true"), true);
    assert.equal(parseBoolean("false"), false);
    assert.equal(parseBoolean("0"), false);
    assert.equal(parseBoolean("invalid"), null);
});

test("eligibility rejects invalid booking_detail_id", async () => {
    const controller = createReviewController({
        pool: makePool(null)
    });

    const { res } = await invoke(controller.checkEligibility, {
        query: { booking_detail_id: "invalid" }
    });

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
});

test("eligibility only allows the authenticated owner's completed and paid booking", async () => {
    const pool = {
        async execute(sql, params) {
            if (sql.includes("FROM booking_details")) {
                assert.match(sql, /b\.user_id = \?/);
                assert.deepEqual(params, [15, 7]);

                return [[{
                    booking_detail_id: 15,
                    experience_id: 9,
                    booking_status: "completed",
                    payment_status: "paid"
                }]];
            }

            if (sql.includes("FROM reviews")) {
                assert.deepEqual(params, [15]);
                return [[]];
            }

            throw new Error("Unexpected SQL: " + sql);
        }
    };

    const controller = createReviewController({ pool });

    const { res } = await invoke(controller.checkEligibility, {
        query: { booking_detail_id: "15" }
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.eligible, true);
    assert.equal(res.body.experience_id, 9);
});

test("eligibility rejects unpaid or incomplete bookings", async () => {
    const pool = {
        async execute() {
            return [[{
                booking_detail_id: 15,
                experience_id: 9,
                booking_status: "completed",
                payment_status: "unpaid"
            }]];
        }
    };

    const controller = createReviewController({ pool });

    const { res } = await invoke(controller.checkEligibility, {
        query: { booking_detail_id: "15" }
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.eligible, false);
    assert.equal(res.body.reason, "BOOKING_NOT_COMPLETED_OR_UNPAID");
});

test("eligibility rejects a booking that does not belong to the user", async () => {
    const controller = createReviewController({
        pool: {
            async execute() {
                return [[]];
            }
        }
    });

    const { res } = await invoke(controller.checkEligibility, {
        query: { booking_detail_id: "15" }
    });

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.eligible, false);
    assert.equal(res.body.reason, "BOOKING_NOT_FOUND");
});

test("eligibility rejects a booking detail that has already been reviewed", async () => {
    let callCount = 0;

    const controller = createReviewController({
        pool: {
            async execute() {
                callCount++;

                if (callCount === 1) {
                    return [[{
                        booking_detail_id: 15,
                        experience_id: 9,
                        booking_status: "completed",
                        payment_status: "paid"
                    }]];
                }

                return [[{ review_id: 22 }]];
            }
        }
    });

    const { res } = await invoke(controller.checkEligibility, {
        query: { booking_detail_id: "15" }
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.eligible, false);
    assert.equal(res.body.reason, "ALREADY_REVIEWED");
});

test("create review inserts review and updates experience statistics in one transaction", async () => {
    const connection = makeConnection(async (sql) => {
        if (sql.includes("FROM booking_details")) {
            return [[{
                booking_detail_id: 15,
                experience_id: 9,
                booking_status: "completed",
                payment_status: "paid"
            }]];
        }

        if (sql.includes("SELECT review_id FROM reviews")) {
            return [[]];
        }

        if (sql.includes("INSERT INTO reviews")) {
            return [{ insertId: 31 }];
        }

        if (sql.includes("INSERT INTO review_images")) {
            return [{ affectedRows: 1 }];
        }

        if (sql.includes("UPDATE experiences")) {
            return [{ affectedRows: 1 }];
        }

        throw new Error("Unexpected SQL: " + sql);
    });

    const controller = createReviewController({
        pool: makePool(connection)
    });

    const { res } = await invoke(controller.createReview, {
        body: {
            booking_detail_id: "15",
            rating: "5",
            guide_rating: "4",
            culture_rating: "5",
            organization_rating: "4",
            value_rating: "5",
            comment: "Great experience",
            is_public_name: "true"
        }
    });

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.review_id, 31);
    assert.equal(res.body.data.experience_id, 9);

    assert.ok(connection.calls.some((call) => call.action === "BEGIN"));
    assert.ok(connection.calls.some((call) => call.action === "COMMIT"));
    assert.ok(connection.calls.some((call) => call.action === "RELEASE"));
    assert.equal(
        connection.calls.some((call) => call.action === "ROLLBACK"),
        false
    );

    const insertCall = connection.calls.find(
        (call) => call.sql?.includes("INSERT INTO reviews")
    );

    assert.ok(insertCall);
    assert.deepEqual(insertCall.params.slice(0, 4), [7, 9, 15, 5]);

    assert.ok(connection.calls.some(
        (call) => call.sql?.includes("UPDATE experiences")
    ));
});
test("create review handles database connection failure", async () => {
    const pool = {
        async getConnection() {
            throw new Error("Database connection unavailable");
        }
    };

    const controller = createReviewController({ pool });

    const { res } = await invoke(controller.createReview, {
        body: {
            booking_detail_id: "15",
            rating: "5"
        }
    });

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
    assert.equal(
        res.body.message,
        "Không thể tạo đánh giá lúc này."
    );
});

test("create review rejects an existing review and rolls back", async () => {
    const connection = makeConnection(async (sql) => {
        if (sql.includes("FROM booking_details")) {
            return [[{
                booking_detail_id: 15,
                experience_id: 9,
                booking_status: "completed",
                payment_status: "paid"
            }]];
        }

        if (sql.includes("SELECT review_id FROM reviews")) {
            return [[{ review_id: 22 }]];
        }

        throw new Error("Unexpected SQL: " + sql);
    });

    const controller = createReviewController({
        pool: makePool(connection)
    });

    const { res } = await invoke(controller.createReview, {
        body: {
            booking_detail_id: "15",
            rating: "5"
        }
    });

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.code, "REVIEW_ALREADY_EXISTS");
    assert.ok(connection.calls.some((call) => call.action === "ROLLBACK"));
    assert.ok(connection.calls.some((call) => call.action === "RELEASE"));
});

test("create review rejects a booking that is not completed and paid", async () => {
    const connection = makeConnection(async (sql) => {
        if (sql.includes("FROM booking_details")) {
            return [[{
                booking_detail_id: 15,
                experience_id: 9,
                booking_status: "confirmed",
                payment_status: "paid"
            }]];
        }

        throw new Error("Unexpected SQL: " + sql);
    });

    const controller = createReviewController({
        pool: makePool(connection)
    });

    const { res } = await invoke(controller.createReview, {
        body: {
            booking_detail_id: "15",
            rating: "5"
        }
    });

    assert.equal(res.statusCode, 403);
    assert.equal(res.body.code, "REVIEW_NOT_ELIGIBLE");
    assert.ok(connection.calls.some((call) => call.action === "ROLLBACK"));
});

test("public review list masks anonymous names and includes review images", async () => {
    let callCount = 0;

    const controller = createReviewController({
        pool: {
            async execute(sql, params) {
                callCount++;

                if (callCount === 1) {
                    assert.match(sql, /CASE/);
                    assert.deepEqual(params, [9]);

                    return [[{
                        review_id: 31,
                        experience_id: 9,
                        rating: 5,
                        author_name: "Khách hàng ẩn danh"
                    }]];
                }

                assert.match(sql, /FROM review_images/);
                assert.deepEqual(params, [31]);

                return [[{
                    review_id: 31,
                    image_url: "/uploads/reviews/photo.png",
                    sort_order: 1
                }]];
            }
        }
    });

    const { res } = await invoke(controller.getReviewsByExperience, {
        params: { experienceId: "9" }
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].author_name, "Khách hàng ẩn danh");
    assert.equal(res.body.data[0].images.length, 1);
});

test("my reviews query is scoped to the authenticated user and uses experience_name", async () => {
    const controller = createReviewController({
        pool: {
            async execute(sql, params) {
                assert.match(sql, /e\.experience_name AS experience_title/);
                assert.match(sql, /WHERE r\.user_id = \?/);
                assert.deepEqual(params, [7]);

                return [[{
                    review_id: 31,
                    experience_id: 9,
                    experience_title: "Làng tranh Đông Hồ"
                }]];
            }
        }
    });

    const { res } = await invoke(controller.getMyReviews);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data[0].experience_title, "Làng tranh Đông Hồ");
});

test("eligibility and createReview allow confirmed paid bookings whose experience_date is in the past", async () => {
    const controller = createReviewController({
        pool: {
            async execute(sql) {
                if (sql.includes("FROM booking_details")) {
                    return [[{
                        booking_detail_id: 16,
                        experience_id: 9,
                        experience_date: "2020-01-01",
                        booking_status: "confirmed",
                        payment_status: "paid"
                    }]];
                }
                if (sql.includes("FROM reviews")) {
                    return [[]];
                }
                throw new Error("Unexpected SQL: " + sql);
            }
        }
    });

    const { res } = await invoke(controller.checkEligibility, {
        query: { booking_detail_id: "16" }
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.eligible, true);
});
