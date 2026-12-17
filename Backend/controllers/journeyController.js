const pool = require('../config/database');
const { suggestSmartJourney } = require('../services/smartJourneyRuleService');
// Truy vấn danh sách trải nghiệm kèm ảnh, giá mặc định và tọa độ bản đồ
async function queryExperiencesWithGeo(whereSql = '', params = []) {
    const [rows] = await pool.query(
        `SELECT
       e.experience_id,
       e.experience_code,
       e.experience_name,
       e.description,
       e.duration_text,
       e.rating_avg,
       e.review_count,
       e.status,
       c.category_name,
       r.region_name,
       l.location_id,
       l.location_name,
       l.province,
       l.address,
       l.latitude,
       l.longitude,
       img.image_url AS main_image,
       COALESCE(pr.price_from, 0) AS unit_price,
       COALESCE(pr.price_unit, 'người') AS price_unit
    FROM experiences e
    LEFT JOIN categories c ON e.category_id = c.category_id
    LEFT JOIN locations l ON e.location_id = l.location_id
    LEFT JOIN regions r ON l.region_id = r.region_id
    LEFT JOIN experience_images img ON e.experience_id = img.experience_id AND img.is_main = 1
    LEFT JOIN experience_pricing pr ON e.experience_id = pr.experience_id AND pr.is_default = 1
    WHERE e.status <> 'hidden' ${whereSql}
    ORDER BY (e.status = 'active') DESC, COALESCE(e.rating_avg, 0) DESC, e.experience_id ASC`,
        params
    );
    return rows;
}
// 1. POST /api/journeys/suggest — Gợi ý Hành trình thông minh theo DB Rule + Chi phí + Bản đồ
exports.suggestJourney = async (req, res) => {
    try {
        const result = await suggestSmartJourney(req.body || {});
        res.json({
            success: true,
            note: result.note,
            data: result.data
        });
    } catch (error) {
        console.error('SUGGEST_JOURNEY_ERROR:', error);
        res.status(500).json({ success: false, message: 'Không thể gợi ý hành trình.', error: error.message });
    }
};
// 2. POST /api/journeys/calculate-cost — Tính lại tổng chi phí & bản đồ khi điều chỉnh danh sách
exports.calculateJourneyCost = async (req, res) => {
    try {
        const body = req.body || {};
        const guests = Math.max(1, parseInt(body.guests, 10) || 1);
        const budgetMax = body.budget_max ? Number(body.budget_max) : null;
        const ids = Array.isArray(body.experience_ids)
            ? body.experience_ids.map(id => parseInt(id, 10)).filter(id => Number.isInteger(id) && id > 0)
            : [];
        if (ids.length === 0) {
            return res.status(400).json({ success: false, message: 'Vui lòng truyền mảng experience_ids hợp lệ.' });
        }
        const rows = await queryExperiencesWithGeo(' AND e.experience_id IN (?)', [ids]);
        const rowMap = new Map(rows.map(r => [r.experience_id, r]));
        // Giữ đúng thứ tự người dùng đã sắp xếp trong experience_ids
        const breakdown = ids
            .map((id, idx) => {
                const exp = rowMap.get(id);
                if (!exp) return null;
                const unitPrice = Number(exp.unit_price) || 0;
                return {
                    stop_order: idx + 1,
                    experience_id: exp.experience_id,
                    experience_name: exp.experience_name,
                    unit_price: unitPrice,
                    subtotal_for_guests: unitPrice * guests,
                    location_name: exp.location_name,
                    province: exp.province,
                    latitude: exp.latitude !== null ? Number(exp.latitude) : null,
                    longitude: exp.longitude !== null ? Number(exp.longitude) : null
                };
            })
            .filter(Boolean);
        const perPerson = breakdown.reduce((sum, item) => sum + item.unit_price, 0);
        const totalEstimated = perPerson * guests;
        res.json({
            success: true,
            data: {
                guests,
                total_experiences: breakdown.length,
                per_person_estimated: perPerson,
                total_estimated: totalEstimated,
                budget_max: budgetMax,
                remaining_budget: budgetMax !== null ? budgetMax - totalEstimated : null,
                within_budget: budgetMax !== null ? totalEstimated <= budgetMax : true,
                breakdown
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Không thể tính chi phí hành trình.', error: error.message });
    }
};
// 3. GET /api/journeys/map?ids=9,13,16 — API Bản đồ trả về địa điểm & tọa độ
exports.getMapByExperienceIds = async (req, res) => {
    try {
        const rawIds = typeof req.query.ids === 'string' ? req.query.ids : '';
        const ids = rawIds.split(',').map(s => parseInt(s.trim(), 10)).filter(id => Number.isInteger(id) && id > 0);
        if (ids.length === 0) {
            return res.status(400).json({ success: false, message: 'Vui lòng truyền tham số ?ids=1,2,3.' });
        }
        const rows = await queryExperiencesWithGeo(' AND e.experience_id IN (?)', [ids]);
        const rowMap = new Map(rows.map(r => [r.experience_id, r]));
        const stops = ids
            .map((id, idx) => {
                const exp = rowMap.get(id);
                if (!exp) return null;
                return {
                    stop_order: idx + 1,
                    experience_id: exp.experience_id,
                    experience_name: exp.experience_name,
                    location_name: exp.location_name,
                    address: exp.address,
                    province: exp.province,
                    latitude: exp.latitude !== null ? Number(exp.latitude) : null,
                    longitude: exp.longitude !== null ? Number(exp.longitude) : null
                };
            })
            .filter(Boolean);
        res.json({ success: true, total_stops: stops.length, data: stops });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Không thể lấy dữ liệu bản đồ.', error: error.message });
    }
};
// 4. POST /api/journeys — Lưu hành trình (Nút "XÁC NHẬN HÀNH TRÌNH")
exports.createJourney = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const userId = req.user.user_id;
        const body = req.body || {};
        const guests = Math.max(1, parseInt(body.guests, 10) || 1);
        const items = Array.isArray(body.items) ? body.items : [];
        if (!body.title || !body.start_date || !body.end_date || items.length === 0) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Vui lòng cung cấp title, start_date, end_date và danh sách items.'
            });
        }
        const expIds = items.map(i => parseInt(i.experience_id, 10)).filter(id => Number.isInteger(id) && id > 0);
        const [priceRows] = await connection.query(
            `SELECT e.experience_id, COALESCE(pr.price_from, 0) AS unit_price
      FROM experiences e
      LEFT JOIN experience_pricing pr ON e.experience_id = pr.experience_id AND pr.is_default = 1
      WHERE e.experience_id IN (?)`,
            [expIds]
        );
        const priceMap = new Map(priceRows.map(r => [r.experience_id, Number(r.unit_price)]));
        let perPersonTotal = 0;
        const preparedItems = items.map((item, idx) => {
            const expId = parseInt(item.experience_id, 10);
            const unitPrice = priceMap.get(expId) ?? 0;
            perPersonTotal += unitPrice;
            return {
                experience_id: expId,
                day_number: parseInt(item.day_number, 10) || 1,
                scheduled_time: item.scheduled_time || '08:30',
                stop_order: idx + 1,
                estimated_unit_price: unitPrice
            };
        });
        const estimatedTotal = perPersonTotal * guests;
        const interestsStr = Array.isArray(body.interests) ? body.interests.join(', ') : (body.interests || '');
        const [insertJourney] = await connection.query(
            `INSERT INTO journeys
      (user_id, title, region_name, departure, destination, start_date, end_date, travel_style, interests, guests, budget_max, estimated_total, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'planned')`,
            [
                userId,
                String(body.title).trim(),
                body.region_name || null,
                body.departure || null,
                body.destination || null,
                body.start_date,
                body.end_date,
                body.travel_style || null,
                interestsStr,
                guests,
                body.budget_max || null,
                estimatedTotal
            ]
        );
        const journeyId = insertJourney.insertId;
        for (const item of preparedItems) {
            await connection.query(
                `INSERT INTO journey_items (journey_id, experience_id, day_number, scheduled_time, stop_order, estimated_unit_price)
        VALUES (?, ?, ?, ?, ?, ?)`,
                [journeyId, item.experience_id, item.day_number, item.scheduled_time, item.stop_order, item.estimated_unit_price]
            );
        }
        await connection.commit();
        res.status(201).json({
            success: true,
            message: 'Xác nhận và lưu hành trình thành công!',
            data: { journey_id: journeyId, estimated_total: estimatedTotal }
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: 'Không thể lưu hành trình.', error: error.message });
    } finally {
        connection.release();
    }
};
// 5. PUT /api/journeys/:journeyId/items — Cập nhật danh sách trải nghiệm & tự tính lại chi phí
exports.updateJourneyItems = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const userId = req.user.user_id;
        const journeyId = parseInt(req.params.journeyId, 10);
        const items = Array.isArray(req.body?.items) ? req.body.items : [];
        const [existing] = await connection.query(
            'SELECT journey_id, guests FROM journeys WHERE journey_id = ? AND user_id = ? LIMIT 1',
            [journeyId, userId]
        );
        if (!existing.length) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'Không tìm thấy hành trình.' });
        }
        if (items.length === 0) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Danh sách trải nghiệm không được để trống.' });
        }
        const guests = req.body.guests ? Math.max(1, parseInt(req.body.guests, 10)) : existing[0].guests;
        const expIds = items.map(i => parseInt(i.experience_id, 10)).filter(id => Number.isInteger(id) && id > 0);
        const [priceRows] = await connection.query(
            `SELECT e.experience_id, COALESCE(pr.price_from, 0) AS unit_price
      FROM experiences e
      LEFT JOIN experience_pricing pr ON e.experience_id = pr.experience_id AND pr.is_default = 1
      WHERE e.experience_id IN (?)`,
            [expIds]
        );
        const priceMap = new Map(priceRows.map(r => [r.experience_id, Number(r.unit_price)]));
        await connection.query('DELETE FROM journey_items WHERE journey_id = ?', [journeyId]);
        let perPersonTotal = 0;
        for (let idx = 0; idx < items.length; idx++) {
            const expId = parseInt(items[idx].experience_id, 10);
            const unitPrice = priceMap.get(expId) ?? 0;
            perPersonTotal += unitPrice;
            await connection.query(
                `INSERT INTO journey_items (journey_id, experience_id, day_number, scheduled_time, stop_order, estimated_unit_price)
        VALUES (?, ?, ?, ?, ?, ?)`,
                [journeyId, expId, parseInt(items[idx].day_number, 10) || 1, items[idx].scheduled_time || '08:30', idx + 1, unitPrice]
            );
        }
        const estimatedTotal = perPersonTotal * guests;
        await connection.query(
            'UPDATE journeys SET guests = ?, estimated_total = ? WHERE journey_id = ?',
            [guests, estimatedTotal, journeyId]
        );
        await connection.commit();
        res.json({
            success: true,
            message: 'Đã cập nhật danh sách trải nghiệm và tính lại chi phí!',
            data: { journey_id: journeyId, guests, estimated_total: estimatedTotal }
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: 'Không thể cập nhật hành trình.', error: error.message });
    } finally {
        connection.release();
    }
};
// 6. GET /api/journeys — Lấy danh sách "Hành trình của tôi"
exports.getMyJourneys = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT j.*,
             DATE_FORMAT(j.start_date, '%Y-%m-%d') AS start_date,
             DATE_FORMAT(j.end_date, '%Y-%m-%d') AS end_date,
             (SELECT COUNT(*) FROM journey_items ji WHERE ji.journey_id = j.journey_id) AS total_stops
      FROM journeys j
      WHERE j.user_id = ?
      ORDER BY j.created_at DESC`,
            [req.user.user_id]
        );
        res.json({ success: true, total: rows.length, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Không thể lấy danh sách hành trình.', error: error.message });
    }
};
// 7. GET /api/journeys/:journeyId — Lấy chi tiết 1 hành trình kèm bản đồ tọa độ
exports.getJourneyDetail = async (req, res) => {
    try {
        const journeyId = parseInt(req.params.journeyId, 10);
        const [journeys] = await pool.query(
            `SELECT *, DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date, DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date
      FROM journeys WHERE journey_id = ? AND user_id = ? LIMIT 1`,
            [journeyId, req.user.user_id]
        );
        if (!journeys.length) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy hành trình.' });
        }
        const [stops] = await pool.query(
            `SELECT ji.*, e.experience_name, e.duration_text, e.description, c.category_name,
             l.location_name, l.province, l.address, l.latitude, l.longitude,
             img.image_url AS main_image
      FROM journey_items ji
      JOIN experiences e ON ji.experience_id = e.experience_id
      LEFT JOIN categories c ON e.category_id = c.category_id
      LEFT JOIN locations l ON e.location_id = l.location_id
      LEFT JOIN experience_images img ON e.experience_id = img.experience_id AND img.is_main = 1
      WHERE ji.journey_id = ?
      ORDER BY ji.day_number ASC, ji.stop_order ASC`,
            [journeyId]
        );
        res.json({
            success: true,
            data: {
                ...journeys[0],
                stops: stops.map(s => ({
                    ...s,
                    latitude: s.latitude !== null ? Number(s.latitude) : null,
                    longitude: s.longitude !== null ? Number(s.longitude) : null
                }))
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Không thể lấy chi tiết hành trình.', error: error.message });
    }
};
