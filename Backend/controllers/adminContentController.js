const pool = require('../config/database');
const VALID_STATUSES = new Set(['active', 'draft', 'hidden']);
function parsePositiveInt(val) {
   const n = Number(val);
   return Number.isSafeInteger(n) && n > 0 ? n : null;
}
function emptyToNull(val) {
   if (typeof val !== 'string') return null;
   const trimmed = val.trim();
   return trimmed === '' ? null : trimmed;
}
async function writeContentLog(contentType, targetId, itemTitle, actionName, actorName = 'Admin') {
   await pool.query(
       `INSERT INTO content_update_logs (content_type, target_id, item_title, action_name, actor_name)
        VALUES (?, ?, ?, ?, ?)`,
       [contentType, targetId || null, itemTitle, actionName, actorName]
   );
}
// 1. GET /api/admin/contents — Lấy KPI, Banner, Bài viết Cẩm nang và Lịch sử cập nhật
exports.getAdminContents = async (req, res) => {
   try {
       const bannerPage = typeof req.query.banner_page === 'string' ? req.query.banner_page.trim() : 'all';
       const bannerStatus = typeof req.query.banner_status === 'string' ? req.query.banner_status.trim() : 'all';
       const bannerSearch = typeof req.query.banner_search === 'string' ? req.query.banner_search.trim().toLowerCase() : '';
       const artTopic = typeof req.query.article_topic === 'string' ? req.query.article_topic.trim() : 'all';
       const artRegion = typeof req.query.article_region === 'string' ? req.query.article_region.trim() : 'all';
       const artStatus = typeof req.query.article_status === 'string' ? req.query.article_status.trim() : 'all';
       const artSearch = typeof req.query.article_search === 'string' ? req.query.article_search.trim().toLowerCase() : '';
       const [bannerRows] = await pool.query(
           `SELECT banner_id, banner_name, target_page, status, image_url, alt_text, eyebrow, title, description,
                   btn_text, btn_url, DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
                   DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date, display_order,
                   DATE_FORMAT(updated_at, '%d/%m/%Y') AS updated_label
            FROM site_banners
            ORDER BY display_order ASC, banner_id DESC`
       );
       const [articleRows] = await pool.query(
           `SELECT article_id, title, subtitle, topic, region, read_time_minutes, status, is_featured,
                   excerpt, content_body, cover_image, image_alt, link_url, keywords, seo_description, author_name,
                   DATE_FORMAT(updated_at, '%d/%m/%Y') AS updated_label
            FROM guide_articles
            ORDER BY is_featured DESC, article_id DESC`
       );
       const [logRows] = await pool.query(
           `SELECT log_id, content_type, target_id, item_title, action_name, actor_name,
                   DATE_FORMAT(created_at, '%d/%m/%Y · %H:%i') AS created_at
            FROM content_update_logs
            ORDER BY log_id DESC LIMIT 20`
       );
       const filteredBanners = bannerRows.filter((b) => {
           if (bannerPage !== 'all' && b.target_page !== bannerPage) return false;
           if (bannerStatus !== 'all' && b.status !== bannerStatus) return false;
           if (bannerSearch && !`${b.banner_name} ${b.title}`.toLowerCase().includes(bannerSearch)) return false;
           return true;
       });
       const filteredArticles = articleRows.filter((a) => {
           if (artTopic !== 'all' && a.topic !== artTopic) return false;
           if (artRegion !== 'all' && a.region !== artRegion) return false;
           if (artStatus !== 'all' && a.status !== artStatus) return false;
           if (artSearch && !`${a.title} ${a.excerpt}`.toLowerCase().includes(artSearch)) return false;
           return true;
       });
       return res.status(200).json({
           success: true,
           data: {
               kpis: {
                   total_banners: bannerRows.length,
                   active_banners: bannerRows.filter((b) => b.status === 'active').length,
                   total_articles: articleRows.length,
                   latest_update: bannerRows[0]?.updated_label || articleRows[0]?.updated_label || '—'
               },
               banners: filteredBanners,
               articles: filteredArticles.map((a) => ({ ...a, is_featured: Number(a.is_featured) === 1 })),
               logs: logRows
           }
       });
   } catch (error) {
       console.error('ADMIN_GET_CONTENTS_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể tải dữ liệu nội dung website.' });
   }
};
// 2. POST /api/admin/contents/banners — Thêm banner mới
exports.createBanner = async (req, res) => {
   const b = req.body || {};
   const bannerName = typeof b.banner_name === 'string' ? b.banner_name.trim() : '';
   const targetPage = typeof b.target_page === 'string' ? b.target_page.trim() : '';
   const title = typeof b.title === 'string' ? b.title.trim() : '';
   const status = VALID_STATUSES.has(b.status) ? b.status : 'active';
   if (!bannerName || !targetPage || !title) {
       return res.status(400).json({ success: false, message: 'Vui lòng nhập Tên banner, Trang hiển thị và Tiêu đề chính.' });
   }
   try {
       const [ins] = await pool.query(
           `INSERT INTO site_banners
            (banner_name, target_page, status, image_url, alt_text, eyebrow, title, description, btn_text, btn_url, start_date, end_date, display_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
           [
               bannerName,
               targetPage,
               status,
               emptyToNull(b.image_url) || 'images/lanha-1.jpg',
               emptyToNull(b.alt_text),
               emptyToNull(b.eyebrow),
               title,
               emptyToNull(b.description),
               emptyToNull(b.btn_text),
               emptyToNull(b.btn_url),
               emptyToNull(b.start_date),
               emptyToNull(b.end_date),
               parsePositiveInt(b.display_order) || 1
           ]
       );
       await writeContentLog('banner', ins.insertId, bannerName, status === 'draft' ? 'Lưu bản nháp' : 'Thêm mới', req.user.full_name || 'Admin');
       return res.status(201).json({ success: true, message: 'Thêm banner thành công.', data: { banner_id: ins.insertId } });
   } catch (error) {
       console.error('ADMIN_CREATE_BANNER_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể tạo banner mới.' });
   }
};
// 3. PUT /api/admin/contents/banners/:bannerId — Cập nhật banner
exports.updateBanner = async (req, res) => {
   const bannerId = parsePositiveInt(req.params.bannerId);
   if (!bannerId) return res.status(400).json({ success: false, message: 'Mã banner không hợp lệ.' });
   const b = req.body || {};
   const bannerName = typeof b.banner_name === 'string' ? b.banner_name.trim() : '';
   const targetPage = typeof b.target_page === 'string' ? b.target_page.trim() : '';
   const title = typeof b.title === 'string' ? b.title.trim() : '';
   const status = VALID_STATUSES.has(b.status) ? b.status : 'active';
   if (!bannerName || !targetPage || !title) {
       return res.status(400).json({ success: false, message: 'Vui lòng nhập Tên banner, Trang hiển thị và Tiêu đề chính.' });
   }
   try {
       const [result] = await pool.query(
           `UPDATE site_banners
            SET banner_name = ?, target_page = ?, status = ?, image_url = COALESCE(?, image_url),
                alt_text = ?, eyebrow = ?, title = ?, description = ?, btn_text = ?, btn_url = ?,
                start_date = ?, end_date = ?, display_order = ?
            WHERE banner_id = ?`,
           [
               bannerName, targetPage, status, emptyToNull(b.image_url),
               emptyToNull(b.alt_text), emptyToNull(b.eyebrow), title, emptyToNull(b.description),
               emptyToNull(b.btn_text), emptyToNull(b.btn_url), emptyToNull(b.start_date),
               emptyToNull(b.end_date), parsePositiveInt(b.display_order) || 1, bannerId
           ]
       );
       if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Không tìm thấy banner.' });
       await writeContentLog('banner', bannerId, bannerName, status === 'draft' ? 'Lưu bản nháp' : 'Chỉnh sửa', req.user.full_name || 'Admin');
       return res.status(200).json({ success: true, message: 'Cập nhật banner thành công.' });
   } catch (error) {
       console.error('ADMIN_UPDATE_BANNER_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể cập nhật banner.' });
   }
};
// 4. DELETE /api/admin/contents/banners/:bannerId — Xóa banner
exports.deleteBanner = async (req, res) => {
   const bannerId = parsePositiveInt(req.params.bannerId);
   if (!bannerId) return res.status(400).json({ success: false, message: 'Mã banner không hợp lệ.' });
   try {
       const [rows] = await pool.query('SELECT banner_name FROM site_banners WHERE banner_id = ? LIMIT 1', [bannerId]);
       if (!rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy banner.' });
       await pool.query('DELETE FROM site_banners WHERE banner_id = ?', [bannerId]);
       await writeContentLog('banner', bannerId, rows[0].banner_name, 'Xóa', req.user.full_name || 'Admin');
       return res.status(200).json({ success: true, message: 'Đã xóa banner.' });
   } catch (error) {
       console.error('ADMIN_DELETE_BANNER_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể xóa banner.' });
   }
};
// 5. POST /api/admin/contents/articles — Thêm bài viết Cẩm nang mới
exports.createArticle = async (req, res) => {
   const a = req.body || {};
   const title = typeof a.title === 'string' ? a.title.trim() : '';
   const topic = typeof a.topic === 'string' ? a.topic.trim() : '';
   const region = typeof a.region === 'string' ? a.region.trim() : '';
   const excerpt = typeof a.excerpt === 'string' ? a.excerpt.trim() : '';
   const contentBody = typeof a.content_body === 'string' ? a.content_body.trim() : '';
   const status = VALID_STATUSES.has(a.status) ? a.status : 'active';
   if (!title || !topic || !region || !excerpt || !contentBody) {
       return res.status(400).json({
           success: false,
           message: 'Vui lòng nhập đầy đủ Tiêu đề, Chủ đề, Vùng miền, Mô tả ngắn và Nội dung chi tiết.'
       });
   }
   try {
       const [ins] = await pool.query(
           `INSERT INTO guide_articles
            (title, subtitle, topic, region, read_time_minutes, status, is_featured, excerpt, content_body, cover_image, image_alt, link_url, keywords, seo_description, author_name)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
           [
               title,
               emptyToNull(a.subtitle),
               topic,
               region,
               parsePositiveInt(a.read_time_minutes) || 5,
               status,
               a.is_featured ? 1 : 0,
               excerpt,
               contentBody,
               emptyToNull(a.cover_image) || 'images/thanhhahoian-1.jpg',
               emptyToNull(a.image_alt),
               emptyToNull(a.link_url) || 'products.html',
               emptyToNull(a.keywords),
               emptyToNull(a.seo_description),
               req.user.full_name || 'Admin'
           ]
       );
       await writeContentLog('article', ins.insertId, `Bài viết: ${title}`, status === 'draft' ? 'Lưu bản nháp' : 'Thêm mới', req.user.full_name || 'Admin');
       return res.status(201).json({ success: true, message: 'Thêm bài viết Cẩm nang thành công.', data: { article_id: ins.insertId } });
   } catch (error) {
       console.error('ADMIN_CREATE_ARTICLE_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể tạo bài viết mới.' });
   }
};
// 6. PUT /api/admin/contents/articles/:articleId — Cập nhật bài viết Cẩm nang
exports.updateArticle = async (req, res) => {
   const articleId = parsePositiveInt(req.params.articleId);
   if (!articleId) return res.status(400).json({ success: false, message: 'Mã bài viết không hợp lệ.' });
   const a = req.body || {};
   const title = typeof a.title === 'string' ? a.title.trim() : '';
   const topic = typeof a.topic === 'string' ? a.topic.trim() : '';
   const region = typeof a.region === 'string' ? a.region.trim() : '';
   const excerpt = typeof a.excerpt === 'string' ? a.excerpt.trim() : '';
   const contentBody = typeof a.content_body === 'string' ? a.content_body.trim() : '';
   const status = VALID_STATUSES.has(a.status) ? a.status : 'active';
   if (!title || !topic || !region || !excerpt || !contentBody) {
       return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin bài viết.' });
   }
   try {
       const [result] = await pool.query(
           `UPDATE guide_articles
            SET title = ?, subtitle = ?, topic = ?, region = ?, read_time_minutes = ?,
                status = ?, is_featured = ?, excerpt = ?, content_body = ?,
                cover_image = COALESCE(?, cover_image), image_alt = ?, link_url = ?,
                keywords = ?, seo_description = ?
            WHERE article_id = ?`,
           [
               title, emptyToNull(a.subtitle), topic, region, parsePositiveInt(a.read_time_minutes) || 5,
               status, a.is_featured ? 1 : 0, excerpt, contentBody,
               emptyToNull(a.cover_image), emptyToNull(a.image_alt),
               emptyToNull(a.link_url) || 'products.html', emptyToNull(a.keywords),
               emptyToNull(a.seo_description), articleId
           ]
       );
       if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết.' });
       await writeContentLog('article', articleId, `Bài viết: ${title}`, status === 'draft' ? 'Lưu bản nháp' : 'Cập nhật', req.user.full_name || 'Admin');
       return res.status(200).json({ success: true, message: 'Cập nhật bài viết thành công.' });
   } catch (error) {
       console.error('ADMIN_UPDATE_ARTICLE_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể cập nhật bài viết.' });
   }
};
// 7. DELETE /api/admin/contents/articles/:articleId — Xóa bài viết
exports.deleteArticle = async (req, res) => {
   const articleId = parsePositiveInt(req.params.articleId);
   if (!articleId) return res.status(400).json({ success: false, message: 'Mã bài viết không hợp lệ.' });
   try {
       const [rows] = await pool.query('SELECT title FROM guide_articles WHERE article_id = ? LIMIT 1', [articleId]);
       if (!rows.length) return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết.' });
       await pool.query('DELETE FROM guide_articles WHERE article_id = ?', [articleId]);
       await writeContentLog('article', articleId, `Bài viết: ${rows[0].title}`, 'Xóa', req.user.full_name || 'Admin');
       return res.status(200).json({ success: true, message: 'Đã xóa bài viết.' });
   } catch (error) {
       console.error('ADMIN_DELETE_ARTICLE_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể xóa bài viết.' });
   }
};
// 8. (Public) GET /api/guides — Để trang guide.html lấy bài viết đang hiển thị (không cần đăng nhập)
exports.getPublicGuideArticles = async (req, res) => {
   try {
       const [rows] = await pool.query(
           `SELECT article_id, title, subtitle, topic, region, read_time_minutes, is_featured,
                   excerpt, content_body, cover_image, image_alt, link_url, keywords, author_name,
                   DATE_FORMAT(updated_at, '%d/%m/%Y') AS updated_label
            FROM guide_articles
            WHERE status = 'active'
            ORDER BY is_featured DESC, article_id DESC`
       );
       return res.status(200).json({
           success: true,
           total: rows.length,
           data: rows.map((r) => ({ ...r, is_featured: Number(r.is_featured) === 1 }))
       });
   } catch (error) {
       console.error('PUBLIC_GUIDES_ERROR:', error.message);
       return res.status(500).json({ success: false, message: 'Không thể tải danh sách bài viết Cẩm nang.' });
   }
};
