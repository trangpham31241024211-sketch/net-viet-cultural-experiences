(() => {
  const statusMap = {
    visible: { label: 'Đang hiển thị', className: 'approved' },
    hidden: { label: 'Đã ẩn', className: 'hidden' },
    flagged: { label: 'Bị gắn cờ', className: 'pending' },
    rejected: { label: 'Vi phạm', className: 'rejected' }
  };
  let page = 1;
  let currentId = null;
  let rows = [];
  let pagination = { page: 1, limit: 10, total: 0, total_pages: 1 };
  let kpi = {};
  let searchTimer;
  const experiences = new Map();
  const $ = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const statusInfo = value => statusMap[value] || { label: value || 'Không rõ', className: '' };
  const dateText = value => value ? new Date(value).toLocaleString('vi-VN') : '—';

  function setError(id, message = '') {
    const node = $(id);
    node.textContent = message;
    node.hidden = !message;
  }

  function filters() {
    return {
      search: $('review-search').value.trim(),
      status: $('review-status-filter').value,
      rating: $('review-star-filter').value,
      experience_id: $('review-experience-filter').value,
      sort: $('review-sort-filter').value,
      limit: $('review-page-size').value
    };
  }

  function renderExperienceOptions() {
    const select = $('review-experience-filter');
    const selected = select.value;
    select.innerHTML = '<option value="all">Tất cả trải nghiệm</option>' +
      [...experiences.entries()].map(([id, name]) => `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`).join('');
    select.value = experiences.has(selected) ? selected : 'all';
  }

  function renderStatistics() {
    const visible = Number(kpi.visible || 0);
    const average = kpi.average_rating == null ? '—' : Number(kpi.average_rating).toFixed(1);
    const metrics = [
      ['Tổng đánh giá', Number(kpi.total || 0), 'fa-star', 'gold'],
      ['Đang hiển thị', visible, 'fa-eye', 'green'],
      ['Đã ẩn', Number(kpi.hidden || 0), 'fa-eye-slash', 'gold'],
      ['Gắn cờ / vi phạm', Number(kpi.flagged_or_rejected || 0), 'fa-flag', 'gold'],
      ['Điểm trung bình', `${average}/5`, 'fa-chart-line', 'green']
    ];
    $('review-kpi-grid').innerHTML = metrics.map(([label, value, icon, color]) => `
      <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon ${color}"><i class="fa-solid ${icon}"></i></span>${label}</div>
      <div class="ad-kpi-value">${escapeHtml(value)}</div><div class="ad-kpi-sub">Thống kê toàn bộ đánh giá</div></article>`).join('');
    $('review-total-note').textContent = `${Number(kpi.total || 0)} lượt đánh giá`;
    $('review-pending-note').innerHTML = `<div class="ad-review-pending-number">${Number(kpi.flagged_or_rejected || 0)}</div><p style="font-size:.78rem;color:var(--ad-muted);">Đánh giá bị gắn cờ hoặc xác định vi phạm</p><p style="font-size:.76rem;color:var(--ad-muted);">Mở chi tiết để xem lý do và lịch sử kiểm duyệt.</p>`;
    const distribution = kpi.rating_distribution || {};
    const bars = [5, 4, 3, 2, 1].map(star => {
      const count = Number(distribution[star] || 0);
      const percent = visible ? Math.round(count / visible * 100) : 0;
      return `<div class="ad-review-rating-row"><span>${star} sao</span><div class="ad-review-track"><span style="width:${percent}%"></span></div><strong>${percent}%</strong></div>`;
    }).join('');
    $('review-rating-overview').innerHTML = `<div class="ad-review-rating"><div class="ad-review-rating-main"><strong>${escapeHtml(average)}</strong><span class="ad-review-stars">★★★★★</span><small style="display:block;color:var(--ad-muted);">${visible} đánh giá đang hiển thị</small></div><div class="ad-review-rating-bars">${bars}</div></div>`;
  }

  function renderTable() {
    const tbody = $('review-table-body');
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="8"><div class="ad-review-empty">Không tìm thấy đánh giá phù hợp.</div></td></tr>';
    } else {
      tbody.innerHTML = rows.map(review => {
        const state = statusInfo(review.moderation_status);
        const name = review.author_name || 'Khách hàng';
        const comment = review.comment || '';
        const rating = Math.max(0, Math.min(5, Number(review.rating || 0)));
        return `<tr><td><input type="checkbox" class="review-row-check" value="${Number(review.review_id)}"></td>
          <td><div class="ad-review-user"><span class="ad-review-avatar">${escapeHtml(name.slice(0, 1))}</span><div><strong>${escapeHtml(name)}</strong><small>${escapeHtml(review.author_email || '')}</small></div></div></td>
          <td><strong>${escapeHtml(review.experience_name || '')}</strong><small style="display:block;color:var(--ad-muted);">Booking ${escapeHtml(review.booking_code || '—')}</small></td>
          <td><span class="ad-review-stars">${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</span></td>
          <td><div class="ad-review-content-cell">${escapeHtml(comment.slice(0, 75))}${comment.length > 75 ? '…' : ''}</div></td>
          <td>${escapeHtml(dateText(review.created_at))}</td><td><span class="ad-review-status ${state.className}">${escapeHtml(state.label)}</span></td>
          <td><button type="button" class="ad-review-view-btn" data-open-review="${Number(review.review_id)}">Xem chi tiết</button></td></tr>`;
      }).join('');
    }
    const currentPage = Number(pagination.page || page);
    const limit = Number(pagination.limit || 10);
    const total = Number(pagination.total || 0);
    const totalPages = Math.max(1, Number(pagination.total_pages || 1));
    $('review-range-info').textContent = total ? `Hiển thị ${(currentPage - 1) * limit + 1}-${Math.min(currentPage * limit, total)} trong ${total} đánh giá` : 'Không có đánh giá';
    $('review-pagination').innerHTML = `<button type="button" class="ad-page-btn" data-review-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''}>Trước</button><button type="button" class="ad-page-btn active" disabled>${currentPage} / ${totalPages}</button><button type="button" class="ad-page-btn" data-review-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''}>Sau</button>`;
    document.querySelectorAll('[data-review-tab]').forEach(tab => tab.classList.toggle('active', tab.dataset.reviewTab === $('review-status-filter').value));
  }

  async function loadAdminReviews() {
    $('review-api-status').textContent = 'Đang tải…';
    setError('review-api-error');
    const params = new URLSearchParams({ ...filters(), page: String(page) });
    if (params.get('experience_id') === 'all') params.delete('experience_id');
    try {
      const result = await apiRequest(`/admin/reviews?${params.toString()}`);
      rows = Array.isArray(result.data) ? result.data : [];
      pagination = result.pagination || pagination;
      kpi = result.kpi || {};
      rows.forEach(row => experiences.set(String(row.experience_id), row.experience_name));
      renderExperienceOptions();
      renderStatistics();
      renderTable();
      $('review-api-status').textContent = `Đã tải ${pagination.total || 0} đánh giá`;
    } catch (error) {
      rows = [];
      kpi = {};
      pagination = { page, limit: Number($('review-page-size').value || 10), total: 0, total_pages: 1 };
      $('review-api-status').textContent = 'Không tải được dữ liệu';
      setError('review-api-error', error.message || 'Không thể tải danh sách đánh giá.');
      renderStatistics();
      renderTable();
    }
  }

  async function renderReviewsManager() {
    $('review-detail-panel').hidden = true;
    document.querySelectorAll('#section-reviews > :not(#review-detail-panel)').forEach(node => { node.hidden = false; });
    await loadAdminReviews();
  }

  async function openReviewDetail(id) {
    currentId = Number(id);
    setError('review-detail-error');
    try {
      const result = await apiRequest(`/admin/reviews/${currentId}`);
      const review = result.data;
      if (!review) throw new Error('Không tìm thấy đánh giá.');
      const state = statusInfo(review.moderation_status);
      const rating = Math.max(0, Math.min(5, Number(review.rating || 0)));
      const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
      const name = review.author_name || 'Khách hàng';
      $('review-detail-hero').innerHTML = `<div><small>MÃ ĐÁNH GIÁ</small><strong>#${Number(review.review_id)}</strong><p style="font-size:.72rem;color:var(--ad-muted);">Gửi ngày ${escapeHtml(dateText(review.created_at))} · Booking ${escapeHtml(review.booking_code || '—')}</p></div><div><small>TRẠNG THÁI KIỂM DUYỆT</small><span class="ad-review-status ${state.className}">${escapeHtml(state.label)}</span></div><div><small>ĐÁNH GIÁ TỔNG THỂ</small><strong class="ad-review-stars">${stars}</strong><p style="font-size:.72rem;color:var(--ad-muted);">${rating}/5 sao</p></div>`;
      $('review-detail-customer').innerHTML = `<div class="ad-card-head"><div><h2>Thông tin khách hàng</h2><p>Thông tin tài khoản gửi đánh giá.</p></div></div><div class="ad-review-user"><span class="ad-review-avatar">${escapeHtml(name.slice(0, 1))}</span><div><strong>${escapeHtml(name)}</strong><small>${escapeHtml(review.author_email || '')}</small><small>${escapeHtml(review.author_phone || '')}</small></div></div>`;
      $('review-detail-experience').innerHTML = `<div class="ad-card-head"><div><h2>Thông tin trải nghiệm</h2><p>Trải nghiệm khách hàng đã hoàn thành và gửi đánh giá.</p></div></div><h3>${escapeHtml(review.experience_name || '')}</h3><div class="ad-kv-row"><span>Mã booking</span><strong>${escapeHtml(review.booking_code || '—')}</strong></div><div class="ad-kv-row"><span>Ngày tham gia</span><strong>${escapeHtml(review.experience_date || '—')}</strong></div>`;
      const criteria = [['guide_rating', 'Chất lượng hướng dẫn'], ['culture_rating', 'Giá trị văn hóa'], ['organization_rating', 'Tổ chức trải nghiệm'], ['value_rating', 'Mức độ tương xứng với chi phí']];
      $('review-detail-scores').innerHTML = `<div class="ad-card-head"><div><h2>Đánh giá chi tiết</h2><p>Điểm đánh giá theo từng khía cạnh.</p></div></div><div class="ad-review-score-list">${criteria.map(([key, label]) => { const score = Number(review[key] || 0); return `<div class="ad-review-score-item"><small>${label}</small><strong>${score ? `${score}/5 <span class="ad-review-stars">${'★'.repeat(score)}${'☆'.repeat(5 - score)}</span>` : '—'}</strong></div>`; }).join('')}</div>`;
      $('review-detail-content').innerHTML = `<div class="ad-card-head"><div><h2>Nội dung cảm nhận</h2><p>Nội dung khách hàng chia sẻ sau trải nghiệm.</p></div></div><h4>Chia sẻ cảm nhận</h4><div class="ad-review-text-box">${escapeHtml(review.comment || 'Không có nội dung.')}</div><h4>Khoảnh khắc văn hóa đáng nhớ</h4><div class="ad-review-text-box">${escapeHtml(review.cultural_moment || 'Khách hàng không chia sẻ nội dung này.')}</div><div class="ad-toggle-row" style="margin-top:14px;"><strong>Quyền hiển thị tên công khai</strong><span>${review.is_public_name ? 'Khách hàng đồng ý công khai tên.' : 'Khách hàng ẩn danh.'}</span></div>${review.violation_reason ? `<p><strong>Lý do vi phạm:</strong> ${escapeHtml(review.violation_reason)}</p>` : ''}`;
      const photos = Array.isArray(review.photos) ? review.photos : [];
      $('review-detail-photos').innerHTML = `<div class="ad-card-head"><div><h2>Hình ảnh trải nghiệm</h2><p>Ảnh khách hàng đính kèm.</p></div><span class="ad-update-note">${photos.length} hình ảnh</span></div>${photos.length ? `<div class="ad-review-photo-grid">${photos.map((photo, index) => `<img src="${escapeHtml(apiAssetUrl(photo.image_url || ''))}" alt="Hình ảnh đánh giá ${index + 1}" onerror="this.style.display='none'">`).join('')}</div>` : '<div class="ad-review-empty">Không có hình ảnh đính kèm.</div>'}`;
      $('review-detail-summary').innerHTML = `<h2>Tóm tắt đánh giá</h2><div style="text-align:center;padding:14px 0;"><strong style="font-size:2.3rem;color:var(--ad-green);">${rating}.0</strong><div class="ad-review-stars">${stars}</div><small style="color:var(--ad-muted);">${rating}/5 sao</small></div><div class="ad-kv-row"><span>Mã đánh giá</span><strong>#${Number(review.review_id)}</strong></div><div class="ad-kv-row"><span>Ngày gửi</span><strong>${escapeHtml(dateText(review.created_at))}</strong></div><div class="ad-kv-row"><span>Ngày tham gia</span><strong>${escapeHtml(review.experience_date || '—')}</strong></div>`;
      const logs = Array.isArray(review.moderation_logs) ? review.moderation_logs : [];
      $('review-detail-logs').innerHTML = logs.length ? logs.map(log => `<div class="ad-review-log"><strong>${escapeHtml(log.action || 'Cập nhật')}</strong><small>${escapeHtml(log.admin_name || 'Admin')} · ${escapeHtml(dateText(log.created_at))}</small>${log.reason ? `<small>Lý do: ${escapeHtml(log.reason)}</small>` : ''}${log.note ? `<small>Ghi chú: ${escapeHtml(log.note)}</small>` : ''}</div>`).join('') : '<div class="ad-review-empty">Chưa có lịch sử xử lý.</div>';
      $('review-moderation-status').value = review.moderation_status;
      $('review-admin-note').value = review.admin_note || '';
      $('review-violation-reason').value = review.violation_reason || '';
      $('btn-review-hide').textContent = review.moderation_status === 'hidden' ? 'Hiển thị lại' : 'Ẩn đánh giá';
      document.querySelectorAll('#section-reviews > :not(#review-detail-panel)').forEach(node => { node.hidden = true; });
      $('review-detail-panel').hidden = false;
    } catch (error) {
      setError('review-detail-error', error.message || 'Không thể tải chi tiết đánh giá.');
    }
  }

  async function moderate(action) {
    if (!currentId) return;
    const reason = $('review-violation-reason').value.trim();
    const note = $('review-admin-note').value.trim();
    if ((action === 'flag' || action === 'reject_violation') && !reason) {
      setError('review-detail-error', 'Vui lòng nhập lý do khi gắn cờ hoặc từ chối vì vi phạm.');
      $('review-violation-reason').focus();
      return;
    }
    setError('review-detail-error');
    try {
      if (action === 'visible' || action === 'hidden') {
        await apiRequest(`/admin/reviews/${currentId}/visibility`, { method: 'PATCH', body: JSON.stringify({ status: action, reason: reason || undefined, note: note || undefined }) });
      } else {
        await apiRequest(`/admin/reviews/${currentId}/moderate`, { method: 'PATCH', body: JSON.stringify({ action, reason: reason || undefined, note: note || undefined }) });
      }
      await loadAdminReviews();
      await openReviewDetail(currentId);
    } catch (error) {
      setError('review-detail-error', error.code === 'VIOLATION_REASON_REQUIRED' ? 'API yêu cầu nhập lý do vi phạm trước khi xử lý.' : (error.message || 'Không thể cập nhật đánh giá.'));
    }
  }

  function applyFilters() {
    page = 1;
    renderReviewsManager();
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('admin-reviews-open', renderReviewsManager);
    $('btn-review-refresh').addEventListener('click', loadAdminReviews);
    $('review-search').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(applyFilters, 300); });
    $('review-filter-btn').addEventListener('click', applyFilters);
    ['review-status-filter', 'review-star-filter', 'review-experience-filter', 'review-sort-filter', 'review-page-size'].forEach(id => $(id).addEventListener('change', applyFilters));
    $('review-tabs').addEventListener('click', event => {
      const button = event.target.closest('[data-review-tab]');
      if (!button) return;
      $('review-status-filter').value = button.dataset.reviewTab;
      applyFilters();
    });
    $('review-table-body').addEventListener('click', event => {
      const button = event.target.closest('[data-open-review]');
      if (button) openReviewDetail(button.dataset.openReview);
    });
    $('review-pagination').addEventListener('click', event => {
      const button = event.target.closest('[data-review-page]');
      if (!button || button.disabled) return;
      page = Number(button.dataset.reviewPage);
      loadAdminReviews();
    });
    $('btn-review-back').addEventListener('click', () => {
      $('review-detail-panel').hidden = true;
      document.querySelectorAll('#section-reviews > :not(#review-detail-panel)').forEach(node => { node.hidden = false; });
    });
    $('btn-review-approve').addEventListener('click', () => moderate('approve'));
    $('btn-review-hide').addEventListener('click', () => moderate($('review-moderation-status').value === 'hidden' ? 'visible' : 'hidden'));
    $('btn-review-reject').addEventListener('click', () => moderate('reject_violation'));
    $('btn-review-flag').addEventListener('click', () => moderate('flag'));
    $('review-select-all').addEventListener('change', event => document.querySelectorAll('.review-row-check').forEach(input => { input.checked = event.target.checked; }));
  });
})();
