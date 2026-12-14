const pool = require('../config/database');

async function resolveCartPrice(experienceId, priceId, experienceDate) {
   const useDefault = priceId === undefined || priceId === null || priceId === '';
   const parsedPriceId = Number(priceId);
   if (!useDefault && (!Number.isSafeInteger(parsedPriceId) || parsedPriceId <= 0)) {
       const error = new Error('price_id không hợp lệ.');
       error.status = 400;
       error.code = 'INVALID_PRICE_SELECTION';
       throw error;
   }
   const [rows] = useDefault
       ? await pool.query(
           `SELECT price_id, price_from, price_to
            FROM experience_pricing
            WHERE experience_id = ?
              AND is_default = 1
              AND (effective_from IS NULL OR effective_from <= ?)
              AND (effective_to IS NULL OR effective_to >= ?)
            ORDER BY effective_from DESC, price_id DESC
            LIMIT 2`,
           [experienceId, experienceDate, experienceDate]
       )
       : await pool.query(
           `SELECT price_id, price_from, price_to
            FROM experience_pricing
            WHERE price_id = ?
              AND experience_id = ?
              AND (effective_from IS NULL OR effective_from <= ?)
              AND (effective_to IS NULL OR effective_to >= ?)
            LIMIT 1`,
           [parsedPriceId, experienceId, experienceDate, experienceDate]
       );

   if (!rows.length || (useDefault && rows.length !== 1)) {
       const error = new Error(`Không tìm thấy mức giá phù hợp cho trải nghiệm #${experienceId}.`);
       error.status = useDefault ? 404 : 400;
       if (!useDefault) error.code = 'INVALID_PRICE_SELECTION';
       throw error;
   }

   if (Number(rows[0].price_from) !== Number(rows[0].price_to)) {
       const error = new Error('Vui lòng chọn một mức giá cụ thể trước khi thêm vào giỏ.');
       error.status = 400;
       error.code = 'PRICE_SELECTION_REQUIRED';
       throw error;
   }

   return rows[0];
}

// Hàm phụ: Kiểm tra lịch hợp lệ và tính số chỗ còn trống theo (experience_id, schedule_id, experience_date)
async function checkScheduleAndAvailability(experienceId, scheduleId, experienceDate, requestedQty) {
   // 1. Kiểm tra trải nghiệm tồn tại và đang hoạt động
   const [expRows] = await pool.query(
       'SELECT experience_id, experience_name, status FROM experiences WHERE experience_id = ? LIMIT 1',
       [experienceId]
   );
   if (expRows.length === 0) {
       return { ok: false, status: 404, message: 'Không tìm thấy trải nghiệm.' };
   }
   // 2. Kiểm tra ngày tham gia không được ở quá khứ
   const today = new Date().toISOString().split('T')[0];
   if (!experienceDate || experienceDate < today) {
       return { ok: false, status: 400, message: 'Ngày tham gia phải từ hôm nay trở đi.' };
   }
   // 3. Nếu trải nghiệm có khung giờ riêng thì kiểm tra schedule_id có khớp experience_id không
   let maxCapacity = 15;
   if (scheduleId) {
       const [schedRows] = await pool.query(
           'SELECT schedule_id, max_capacity FROM experience_schedules WHERE schedule_id = ? AND experience_id = ? LIMIT 1',
           [scheduleId, experienceId]
       );
       if (schedRows.length === 0) {
           return { ok: false, status: 400, message: 'Khung giờ đã chọn không thuộc trải nghiệm này.' };
       }
       maxCapacity = Number(schedRows[0].max_capacity) || 15;
   }
   // 4. Đếm số chỗ đã đặt (không tính các đơn đã hủy) trong ngày & khung giờ đó
   const [bookedRows] = await pool.query(
       `SELECT COALESCE(SUM(bd.quantity), 0) AS booked
        FROM booking_details bd
        JOIN bookings b ON bd.booking_id = b.booking_id
        WHERE bd.experience_id = ?
          AND (? IS NULL OR bd.schedule_id = ?)
          AND bd.experience_date = ?
          AND b.booking_status <> 'cancelled'`,
       [experienceId, scheduleId || null, scheduleId || null, experienceDate]
   );
   const booked = Number(bookedRows[0].booked) || 0;
   const availableSlots = Math.max(0, maxCapacity - booked);
   if (requestedQty > availableSlots) {
       return {
           ok: false,
           status: 400,
           message: availableSlots === 0
               ? 'Khung giờ và ngày đã chọn hiện đã hết chỗ.'
               : `Khung giờ này chỉ còn ${availableSlots} chỗ trống, không đủ cho ${requestedQty} người.`
       };
   }
   return { ok: true, availableSlots, maxCapacity };
}
// 1. GET /api/cart — Lấy giỏ trải nghiệm + kiểm tra chỗ trống + tính tổng tiền Tóm tắt
exports.getCart = async (req, res) => {
   try {
       const userId = req.user.user_id;
       const [rows] = await pool.query(
           `SELECT
               ci.cart_item_id,
               ci.experience_id,
               ci.price_id,
               ci.schedule_id,
               DATE_FORMAT(ci.experience_date, '%Y-%m-%d') AS experience_date,
               ci.quantity,
               ci.is_selected,
               e.experience_name,
               e.duration_text,
               c.category_name,
               l.location_name,
               l.province,
               img.image_url AS main_image,
               COALESCE(pr.price_from, 0) AS unit_price,
               COALESCE(pr.price_unit, 'người') AS price_unit,
               pr.age_group,
               pr.price_label,
               es.start_time,
               es.end_time,
               COALESCE(es.max_capacity, 15) AS max_capacity,
               (
                   SELECT COALESCE(SUM(bd.quantity), 0)
                   FROM booking_details bd
                   JOIN bookings b ON bd.booking_id = b.booking_id
                   WHERE bd.experience_id = ci.experience_id
                     AND (ci.schedule_id IS NULL OR bd.schedule_id = ci.schedule_id)
                     AND bd.experience_date = ci.experience_date
                     AND b.booking_status <> 'cancelled'
               ) AS booked_slots
            FROM cart_items ci
            JOIN experiences e ON ci.experience_id = e.experience_id
            LEFT JOIN categories c ON e.category_id = c.category_id
            LEFT JOIN locations l ON e.location_id = l.location_id
            LEFT JOIN experience_images img ON e.experience_id = img.experience_id AND img.is_main = 1
            LEFT JOIN experience_pricing pr ON pr.price_id = ci.price_id AND pr.experience_id = ci.experience_id
            LEFT JOIN experience_schedules es ON ci.schedule_id = es.schedule_id
            WHERE ci.user_id = ?
            ORDER BY ci.created_at DESC`,
           [userId]
       );
       let selectedCount = 0;
       let totalGuests = 0;
       let subtotalAmount = 0;
       const items = rows.map(row => {
           const unitPrice = Number(row.unit_price) || 0;
           const quantity = Number(row.quantity) || 1;
           const subtotal = unitPrice * quantity;
           const isSelected = Boolean(row.is_selected);
           const availableSlots = Math.max(0, (Number(row.max_capacity) || 15) - (Number(row.booked_slots) || 0));
           if (isSelected) {
               selectedCount += 1;
               totalGuests += quantity;
               subtotalAmount += subtotal;
           }
           return {
               cart_item_id: row.cart_item_id,
               experience_id: row.experience_id,
               price_id: row.price_id,
               age_group: row.age_group,
               price_label: row.price_label,
               experience_name: row.experience_name,
               category_name: row.category_name,
               location: [row.location_name, row.province].filter(Boolean).join(', '),
               duration_text: row.duration_text,
               main_image: row.main_image,
               unit_price: unitPrice,
               price_unit: row.price_unit,
               experience_date: row.experience_date,
               schedule_id: row.schedule_id,
               time_slot: row.start_time && row.end_time
                   ? `${String(row.start_time).slice(0, 5)} - ${String(row.end_time).slice(0, 5)}`
                   : 'Theo lịch mở cửa',
               quantity,
               subtotal,
               is_selected: isSelected,
               available_slots: availableSlots,
               is_enough_slots: availableSlots >= quantity
           };
       });
       res.json({
           success: true,
           data: {
               items,
               summary: {
                   total_items_in_cart: items.length,
                   selected_count: selectedCount,
                   total_guests: totalGuests,
                   subtotal_amount: subtotalAmount
               }
           }
       });
   } catch (error) {
       res.status(500).json({ success: false, message: 'Không thể lấy giỏ trải nghiệm.', error: error.message });
   }
};
// 2. POST /api/cart — Thêm trải nghiệm vào giỏ (tự cộng dồn nếu trùng lịch & ngày)
exports.addToCart = async (req, res) => {
   try {
       const userId = req.user.user_id;
       const { experience_id, price_id, schedule_id = null, experience_date, quantity = 1 } = req.body;
       const experienceId = parseInt(experience_id, 10);
       const qty = parseInt(quantity, 10);
       if (!Number.isSafeInteger(experienceId) || experienceId <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(String(experience_date || '')) || !Number.isInteger(qty) || qty <= 0) {
           return res.status(400).json({ success: false, message: 'Vui lòng cung cấp experience_id, experience_date và quantity hợp lệ (> 0).' });
       }
       let selectedPrice;
       try {
           selectedPrice = await resolveCartPrice(experienceId, price_id, experience_date);
       } catch (error) {
           return res.status(error.status || 500).json({ success: false, code: error.code, message: error.message });
       }
       // Kiểm tra xem mục này (cùng trải nghiệm, khung giờ, ngày) đã có trong giỏ chưa
       const [existing] = await pool.query(
           `SELECT cart_item_id, quantity
            FROM cart_items
            WHERE user_id = ? AND experience_id = ? AND price_id = ? AND experience_date = ?
              AND ((schedule_id IS NULL AND ? IS NULL) OR schedule_id = ?)
            LIMIT 1`,
           [userId, experienceId, selectedPrice.price_id, experience_date, schedule_id, schedule_id]
       );
       const [cartQuantityRows] = await pool.query(
           `SELECT COALESCE(SUM(quantity), 0) AS quantity
            FROM cart_items
            WHERE user_id = ? AND experience_id = ? AND experience_date = ?
              AND ((schedule_id IS NULL AND ? IS NULL) OR schedule_id = ?)`,
           [userId, experienceId, experience_date, schedule_id, schedule_id]
       );
       const newTotalQty = Number(cartQuantityRows[0].quantity) + qty;
       // Kiểm tra lịch và số chỗ trống cho tổng số lượng mới
       const check = await checkScheduleAndAvailability(experienceId, schedule_id, experience_date, newTotalQty);
       if (!check.ok) {
           return res.status(check.status).json({ success: false, message: check.message });
       }
       if (existing.length > 0) {
           await pool.query(
               'UPDATE cart_items SET quantity = ?, is_selected = 1 WHERE cart_item_id = ?',
               [existing[0].quantity + qty, existing[0].cart_item_id]
           );
           return res.status(200).json({
               success: true,
               message: 'Đã cập nhật cộng dồn số lượng trong giỏ trải nghiệm!',
               data: { cart_item_id: existing[0].cart_item_id, price_id: selectedPrice.price_id, quantity: existing[0].quantity + qty, available_slots: check.availableSlots }
           });
       }
       const [insert] = await pool.query(
           `INSERT INTO cart_items (user_id, experience_id, price_id, schedule_id, experience_date, quantity, is_selected)
            VALUES (?, ?, ?, ?, ?, ?, 1)`,
           [userId, experienceId, selectedPrice.price_id, schedule_id, experience_date, qty]
       );
       res.status(201).json({
           success: true,
           message: 'Đã thêm trải nghiệm vào giỏ thành công!',
           data: { cart_item_id: insert.insertId, price_id: selectedPrice.price_id, quantity: qty, available_slots: check.availableSlots }
       });
   } catch (error) {
       res.status(500).json({ success: false, message: 'Không thể thêm vào giỏ trải nghiệm.', error: error.message });
   }
};
// 3. PUT /api/cart/:cartItemId — Sửa ngày, khung giờ, số lượng hoặc tick chọn
exports.updateCartItem = async (req, res) => {
   try {
       const userId = req.user.user_id;
       const { cartItemId } = req.params;
       const [rows] = await pool.query(
           'SELECT * FROM cart_items WHERE cart_item_id = ? AND user_id = ? LIMIT 1',
           [cartItemId, userId]
       );
       if (rows.length === 0) {
           return res.status(404).json({ success: false, message: 'Không tìm thấy trải nghiệm này trong giỏ hàng của bạn.' });
       }
       const current = rows[0];
       const currentDate = current.experience_date instanceof Date
           ? current.experience_date.toISOString().split('T')[0]
           : String(current.experience_date).slice(0, 10);
       const nextDate = req.body.experience_date || currentDate;
       const nextScheduleId = req.body.schedule_id !== undefined ? req.body.schedule_id : current.schedule_id;
       const nextQty = req.body.quantity !== undefined ? parseInt(req.body.quantity, 10) : current.quantity;
       const nextPriceId = req.body.price_id !== undefined ? req.body.price_id : current.price_id;
       const nextSelected = req.body.is_selected !== undefined ? (req.body.is_selected ? 1 : 0) : current.is_selected;
       if (!/^\d{4}-\d{2}-\d{2}$/.test(String(nextDate)) || !Number.isInteger(nextQty) || nextQty <= 0) {
           return res.status(400).json({ success: false, message: 'Ngày tham gia hoặc số lượng không hợp lệ.' });
       }
       let selectedPrice;
       try {
           selectedPrice = await resolveCartPrice(current.experience_id, nextPriceId, nextDate);
       } catch (error) {
           return res.status(error.status || 500).json({ success: false, code: error.code, message: error.message });
       }
       // Chỉ kiểm tra lại lịch & chỗ trống khi có thay đổi ngày, khung giờ hoặc số lượng
       if (req.body.experience_date !== undefined || req.body.schedule_id !== undefined || req.body.quantity !== undefined) {
           const [otherCartRows] = await pool.query(
               `SELECT COALESCE(SUM(quantity), 0) AS quantity
                FROM cart_items
                WHERE user_id = ? AND experience_id = ? AND experience_date = ?
                  AND ((schedule_id IS NULL AND ? IS NULL) OR schedule_id = ?)
                  AND cart_item_id <> ?`,
               [userId, current.experience_id, nextDate, nextScheduleId, nextScheduleId, cartItemId]
           );
           const requestedQty = Number(otherCartRows[0].quantity) + nextQty;
           const check = await checkScheduleAndAvailability(current.experience_id, nextScheduleId, nextDate, requestedQty);
           if (!check.ok) {
               return res.status(check.status).json({ success: false, message: check.message });
           }
       }
       await pool.query(
           `UPDATE cart_items
            SET price_id = ?, experience_date = ?, schedule_id = ?, quantity = ?, is_selected = ?
            WHERE cart_item_id = ? AND user_id = ?`,
           [selectedPrice.price_id, nextDate, nextScheduleId, nextQty, nextSelected, cartItemId, userId]
       );
       res.json({ success: true, message: 'Cập nhật giỏ trải nghiệm thành công!' });
   } catch (error) {
       if (error.code === 'ER_DUP_ENTRY') {
           return res.status(409).json({ success: false, message: 'Ngày và khung giờ này đã có sẵn trong giỏ hàng của bạn.' });
       }
       res.status(500).json({ success: false, message: 'Không thể cập nhật mục giỏ hàng.', error: error.message });
   }
};
// 4. DELETE /api/cart/:cartItemId — Xóa 1 trải nghiệm khỏi giỏ
exports.removeCartItem = async (req, res) => {
   try {
       const userId = req.user.user_id;
       const { cartItemId } = req.params;
       const [result] = await pool.query(
           'DELETE FROM cart_items WHERE cart_item_id = ? AND user_id = ?',
           [cartItemId, userId]
       );
       if (result.affectedRows === 0) {
           return res.status(404).json({ success: false, message: 'Không tìm thấy mục cần xóa.' });
       }
       res.json({ success: true, message: 'Đã xóa trải nghiệm khỏi giỏ!' });
   } catch (error) {
       res.status(500).json({ success: false, message: 'Không thể xóa mục giỏ hàng.', error: error.message });
   }
};
// 5. DELETE /api/cart — Xóa tất cả (nút "Xóa tất cả" trên giao diện)
exports.clearCart = async (req, res) => {
   try {
       const userId = req.user.user_id;
       await pool.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
       res.json({ success: true, message: 'Đã xóa toàn bộ trải nghiệm trong giỏ.' });
   } catch (error) {
       res.status(500).json({ success: false, message: 'Không thể làm trống giỏ hàng.', error: error.message });
   }
};
