/**
* DỰ ÁN: NÉT VIỆT ADMIN CENTER
* File: js/admin.js
* Nhiệm vụ: Render dữ liệu Dashboard quản trị, biểu đồ doanh thu SVG, biểu đồ Donut và điều hướng Sidebar
*/
document.addEventListener('DOMContentLoaded', () => {
  const adminApp = document.getElementById('ad-admin-app');
  const loginScreen = document.getElementById('ad-login-screen');
  const loginForm = document.getElementById('ad-login-form');
  const loginFeedback = document.getElementById('ad-login-feedback');
  const loginEmail = document.getElementById('ad-login-email');
  const loginPassword = document.getElementById('ad-login-password');
  const loginPasswordToggle = document.getElementById('ad-login-password-toggle');
  let savedUser = null;
  let savedToken = '';

  try {
    savedToken = localStorage.getItem('netviet_token') || '';
    savedUser = JSON.parse(localStorage.getItem('netviet_user') || 'null');
  } catch {
    savedToken = '';
    savedUser = null;
  }

  if (!savedToken || savedUser?.role !== 'admin') {
    adminApp.hidden = true;
    loginScreen.hidden = false;
    loginPasswordToggle.addEventListener('click', () => {
      const shouldShow = loginPassword.type === 'password';
      loginPassword.type = shouldShow ? 'text' : 'password';
      loginPasswordToggle.textContent = shouldShow ? 'Ẩn' : 'Hiện';
      loginPasswordToggle.setAttribute('aria-label', shouldShow ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      loginPasswordToggle.setAttribute('aria-pressed', String(shouldShow));
    });
    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      loginFeedback.textContent = '';
      if (!loginForm.reportValidity()) return;
      if (typeof apiRequest !== 'function') {
        loginFeedback.textContent = 'Chưa kết nối được với máy chủ. Vui lòng thử lại sau.';
        return;
      }

      const submitButton = loginForm.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      submitButton.setAttribute('aria-busy', 'true');
      try {
        const result = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: loginEmail.value.trim(),
            password: loginPassword.value
          })
        });
        if (result.data?.user?.role !== 'admin') {
          loginFeedback.textContent = 'Tài khoản này không có quyền quản trị.';
          return;
        }
        if (!result.data.token) {
          throw new Error('Đăng nhập không thành công. Vui lòng thử lại.');
        }

        localStorage.setItem('netviet_token', result.data.token);
        localStorage.setItem('netviet_user', JSON.stringify(result.data.user));
        window.location.reload();
      } catch (error) {
        loginFeedback.textContent = error.message || 'Không thể đăng nhập. Vui lòng thử lại.';
      } finally {
        submitButton.disabled = false;
        submitButton.removeAttribute('aria-busy');
      }
    });
    return;
  }

  loginScreen.hidden = true;
  adminApp.hidden = false;
  if (savedUser.full_name) {
    document.getElementById('ad-admin-name').textContent = savedUser.full_name;
    document.getElementById('ad-avatar-letter').textContent = savedUser.full_name.charAt(0).toUpperCase();
  }
  let currentDays = 30;
  let renderExperienceManager;
  function renderKPIs(data) {
    const kpis = [
      { icon: 'fa-sack-dollar', cls: 'green', label: 'Doanh thu đã thu', val: data.revenue, sub: data.revenueGrowth, up: !data.revenueGrowth.startsWith("-") },
      { icon: 'fa-calendar-check', cls: 'green', label: 'Tổng booking', val: data.bookings, sub: data.bookingGrowth, up: !data.bookingGrowth.startsWith("-") },
      { icon: 'fa-coins', cls: 'gold', label: 'Doanh thu TB/ngày', val: data.avgDaily, sub: data.avgSub, up: false },
      { icon: 'fa-star', cls: 'gold', label: 'Đánh giá trung bình', val: data.rating, sub: data.ratingSub, up: false }
    ];
    document.getElementById('ad-kpi-grid').innerHTML = kpis.map(k => `
     <article class="ad-card">
       <div class="ad-kpi-label"><span class="ad-kpi-icon ${k.cls}"><i class="fa-solid ${k.icon}"></i></span>${k.label}</div>
       <div class="ad-kpi-value">${k.val}</div>
       <div class="ad-kpi-sub ${k.up ? 'up' : ''}">${k.sub}</div>
     </article>
   `).join('');
  }
  function renderRevenueChart(data, chartId = 'ad-revenue-chart', summaryId = 'ad-revenue-summary', thirdLabel = 'Lấp đầy trung tâm', thirdVal = data.fillRate) {
    const W = 620, H = 210, padL = 36, padR = 16, padT = 16, padB = 28;
    const pts = data.points;
    const ceiling = Math.max(0.01, ...pts);
    const unit = 10 ** Math.floor(Math.log10(ceiling));
    const maxVal = Math.ceil(ceiling / unit) * unit;
    const stepX = (W - padL - padR) / Math.max(1, pts.length - 1);
    const coords = pts.map((v, i) => {
      const x = padL + i * stepX;
      const y = padT + (H - padT - padB) * (1 - v / maxVal);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), v };
    });
    const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaPath = !coords.length ? "" : `${linePath} L ${coords[coords.length - 1].x} ${H - padB} L ${coords[0].x} ${H - padB} Z`;
    const yGrid = [0, 1, 2, 3, 4, 5].map(index => {
      const val = index * maxVal / 5;
      const y = padT + (H - padT - padB) * (1 - val / maxVal);
      return `
       <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#edf1ed" stroke-width="1"/>
       <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#88968e">${Number(val.toFixed(3))}</text>
     `;
    }).join('');
    const labelStep = (W - padL - padR) / Math.max(1, data.labels.length - 1);
    const xLabels = data.labels.map((lbl, i) => {
      if (i % Math.ceil(data.labels.length / 8) !== 0) return "";
      const x = padL + i * labelStep;
      return `<text x="${x}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#88968e">${lbl}</text>`;
    }).join('');
    const dots = coords.map(p =>
      `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#ffffff" stroke="#1b6b43" stroke-width="2.5"><title>${p.v} triệu</title></circle>`
    ).join('');
    const chartEl = document.getElementById(chartId);
    if (chartEl) {
      chartEl.innerHTML = !pts.length ? 'Chưa có doanh thu trong kỳ.' : `
       <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
         <defs>
           <linearGradient id="revGrad-${chartId}" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0%" stop-color="#2e8b57" stop-opacity="0.25"/>
             <stop offset="100%" stop-color="#2e8b57" stop-opacity="0.01"/>
           </linearGradient>
         </defs>
         ${yGrid}
         <path d="${areaPath}" fill="url(#revGrad-${chartId})"/>
         <path d="${linePath}" fill="none" stroke="#1b6b43" stroke-width="2.6" stroke-linejoin="round"/>
         ${dots}
         ${xLabels}
       </svg>
     `;
    }
    const summaryEl = document.getElementById(summaryId);
    if (summaryEl) {
      summaryEl.innerHTML = `
       <div><strong>${data.revenue}</strong><small>Doanh thu đã thu</small></div>
       <div><strong>${summaryId === 'ops-revenue-summary' ? data.avgDaily : data.growthPct}</strong><small>${summaryId === 'ops-revenue-summary' ? 'Doanh thu TB/ngày' : 'Tăng trưởng'}</small></div>
       <div><strong>${thirdVal ?? '—'}</strong><small>${thirdLabel}</small></div>
     `;
    }
  }
  function renderDonut(containerId, items, totalNumber, showPct = false) {
    let acc = 0;
    const sum = items.reduce((s, i) => s + i.count, 0);
    if (!sum) {
      document.getElementById(containerId).textContent = 'Chưa có dữ liệu trong kỳ.';
      return;
    }
    const stops = items.map(item => {
      const start = (acc / sum) * 100;
      acc += item.count;
      const end = (acc / sum) * 100;
      return `${item.color} ${start.toFixed(1)}% ${end.toFixed(1)}%`;
    }).join(', ');
    document.getElementById(containerId).innerHTML = `
     <div class="ad-donut" style="background: conic-gradient(${stops});">
       <div class="ad-donut-hole">
         <strong>${totalNumber}</strong>
         <span>booking</span>
       </div>
     </div>
     <div class="ad-legend">
       ${items.map(i => `
         <div class="ad-legend-item">
           <span class="ad-legend-left"><span class="ad-dot" style="background:${i.color};"></span><span class="ad-legend-text"></span></span>
           <strong>${i.count}${showPct ? ` · ${i.pct}%` : ''}</strong>
         </div>
       `).join('')}
     </div>
   `;
    document.querySelectorAll('#' + containerId + ' .ad-legend-text').forEach((label, i) => {
      label.textContent = items[i].label;
    });
  }
const dashboardNode = id => document.getElementById('ad-' + id);
  const updateNote = dashboardNode('update-text');
  const statusLabels = {
    confirmed: 'Đã xác nhận', completed: 'Hoàn thành',
    pending: 'Chờ xác nhận', cancelled: 'Đã hủy'
  };
  const colors = ['#145a39', '#5fb67d', '#e9b949', '#e3877b'];
  const numberText = value => Number(value).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const amount = value => value >= 1000000 ? numberText(value / 1000000) + ' trđ' : numberText(value) + ' đ';
  const growth = value => (value > 0 ? '+' : '') + numberText(value) + '%';

  function fromDashboard(data) {
    const k = data.kpis;
    const reviews = data.content_summary.total_reviews;
    const regions = data.region_breakdown.map((row, i) => ({
      label: row.region_name, count: Number(row.total_bookings), color: colors[i % colors.length]
    }));
    const regionTotal = regions.reduce((sum, item) => sum + item.count, 0);
    for (const region of regions) {
      region.pct = regionTotal ? Math.round(region.count * 100 / regionTotal) : 0;
    }
    const dayLabel = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit', month: '2-digit', timeZone: 'Asia/Ho_Chi_Minh'
    });
    return {
      revenue: amount(k.revenue),
       revenueFull: numberText(k.revenue) + " đ",
       ratingNum: reviews ? numberText(k.average_rating) : "—",
       positivePct: "—", fillRate: "—", fillDetail: "Chưa có dữ liệu", validRate: "—",
      revenueGrowth: growth(k.revenue_growth) + ' so với kỳ trước',
      bookings: numberText(k.total_bookings),
      bookingGrowth: growth(k.bookings_growth) + ' so với kỳ trước',
      avgDaily: amount(k.average_daily_revenue),
      avgSub: amount(k.revenue) + ' / ' + currentDays + ' ngày',
      rating: reviews ? numberText(k.average_rating) + '/5' : '—',
      ratingSub: 'Từ ' + numberText(reviews) + ' đánh giá toàn hệ thống',
      growthPct: growth(k.revenue_growth),
      points: data.revenue_chart.map(row => Number(row.revenue) / 1000000),
      labels: data.revenue_chart.map(row => dayLabel.format(new Date(row.date))),
      status: data.booking_status_breakdown.map((row, i) => ({
        label: statusLabels[row.status] || 'Khác', count: Number(row.total), color: colors[i % colors.length]
      })),
      regions, regionTotal
    };
  }

  function dashboardImage(path) {
    const src = String(path || '');
    if (/^\/?uploads\//.test(src)) return apiAssetUrl(src);
    if (/^(?:\/?images\/|https?:\/\/)/i.test(src)) return src;
    return '';
  }

  function setExperience(container, row) {
    const img = container.querySelector('img');
    const src = dashboardImage(row.image_url);
    if (src) img.src = src;
    else img.remove();
    container.querySelector('span, strong').textContent = row.experience_name;
  }

  function renderDashboardTables(data) {
    const top = dashboardNode('top-experiences');
    const max = Math.max(1, ...data.top_experiences.map(row => Number(row.total_bookings)));
    top.replaceChildren();
    for (const row of data.top_experiences) {
      const line = document.createElement('div');
      line.className = 'ad-top-row';
      line.innerHTML = `
        <div class="ad-top-exp"><img alt=""><span></span></div>
        <div class="ad-bar-track"><div class="ad-bar-fill"></div></div>
        <strong style="text-align:right; font-size:0.84rem;"></strong>`;
      setExperience(line, row);
      line.querySelector('.ad-bar-fill').style.width = Math.round(row.total_bookings * 100 / max) + '%';
      line.querySelector('strong').textContent = numberText(row.total_bookings);
      top.append(line);
    }
    if (!top.childElementCount) top.textContent = 'Chưa có lượt đặt trong kỳ.';

    const schedules = dashboardNode('schedules-body');
    schedules.replaceChildren();
    for (const row of data.upcoming_schedules) {
      const tr = schedules.insertRow();
      tr.innerHTML = `
        <td style="font-weight:700;"></td>
        <td><div class="ad-top-exp"><img alt=""><strong></strong></div></td>
        <td style="color:var(--ad-muted);">—</td>
        <td><strong></strong> / —</td><td>—</td><td>—</td>`;
      const hours = [row.start_time, row.end_time].filter(Boolean).map(t => t.slice(0, 5)).join('–');
      tr.cells[0].textContent = [row.operating_days, hours].filter(Boolean).join(' · ') || '—';
      setExperience(tr.cells[1], row);
      tr.cells[3].firstChild.textContent = numberText(row.booked_guests);
    }
    if (!schedules.rows.length) schedules.innerHTML = '<tr><td colspan="6">Chưa có lịch trải nghiệm.</td></tr>';
    const opsSchedules = document.getElementById('ops-schedules-body');
    if (opsSchedules) opsSchedules.innerHTML = schedules.innerHTML;
    dashboardNode('draft-count').textContent = numberText(data.content_summary.draft_experiences) + ' trải nghiệm nháp';
    dashboardNode('review-count').textContent = numberText(data.content_summary.total_reviews) + ' đánh giá toàn hệ thống';
    // API hiện trả coupons = [] và journey_performance = null.
    dashboardNode('vouchers-body').innerHTML = '<tr><td colspan="4">Chưa có dữ liệu mã giảm giá.</td></tr>';
    dashboardNode('quiz-types').textContent = 'Chưa có dữ liệu hành trình giải mã.';
  }

  function clearDashboard() {
    for (const id of ['ops-revenue-chart', 'ops-revenue-summary', 'ops-perf-grid', 'ops-rating-split', 'ops-schedules-body', 'ops-mini-stats', 'ops-activities-list', 'ops-todo-list', 'ops-quiz-stats', 'ad-quiz-stats']) {
      document.getElementById(id)?.replaceChildren();
    }
    for (const key of ['kpi-grid', 'revenue-chart', 'revenue-summary', 'status-subtitle',
      'status-donut', 'region-donut', 'top-experiences', 'draft-count', 'review-count',
      'schedules-body', 'vouchers-body', 'quiz-types']) {
      dashboardNode(key)?.replaceChildren();
    }
  }

  const dashboardRecentBookings = [];
  let opsBookingStatus = 'all';
  let opsBookingPage = 1;
  const OPS_BOOKING_PER_PAGE = 6;
  const BOOKING_STATUS_META = {
    pending: { label: 'Chờ xác nhận', cls: 'warn' },
    confirmed: { label: 'Đã xác nhận', cls: 'ok' },
    completed: { label: 'Hoàn thành', cls: 'ok' },
    cancelled: { label: 'Đã hủy', cls: 'danger' }
  };

  function renderRecentBookings() {
    const filtersEl = document.getElementById('ops-booking-filters');
    const bodyEl = document.getElementById('ops-bookings-body');
    const infoEl = document.getElementById('ops-booking-info');
    const pgEl = document.getElementById('ops-booking-pagination');
    if (!filtersEl || !bodyEl || !infoEl || !pgEl) return;

    const kw = (document.getElementById('ops-booking-search')?.value || '').trim().toLowerCase();
    const counts = {
      all: dashboardRecentBookings.length,
      pending: dashboardRecentBookings.filter(b => b.status === 'pending').length,
      confirmed: dashboardRecentBookings.filter(b => b.status === 'confirmed').length,
      completed: dashboardRecentBookings.filter(b => b.status === 'completed').length,
      cancelled: dashboardRecentBookings.filter(b => b.status === 'cancelled').length
    };
    const filterTabs = [
      { key: 'all', label: `Tất cả (${counts.all})` },
      { key: 'pending', label: `Chờ xác nhận (${counts.pending})` },
      { key: 'confirmed', label: `Đã xác nhận (${counts.confirmed})` },
      { key: 'completed', label: `Hoàn thành (${counts.completed})` },
      { key: 'cancelled', label: `Đã hủy (${counts.cancelled})` }
    ];
    filtersEl.innerHTML = filterTabs.map(t => `
      <button type="button" class="ad-status-pill ${opsBookingStatus === t.key ? 'active' : ''}" data-bk-filter="${t.key}">${t.label}</button>
    `).join('');

    const filtered = dashboardRecentBookings.filter(b => {
      const matchStatus = opsBookingStatus === 'all' || b.status === opsBookingStatus;
      const matchKw = !kw || b.code.toLowerCase().includes(kw) || b.customer.toLowerCase().includes(kw) || b.exp.toLowerCase().includes(kw);
      return matchStatus && matchKw;
    });
    const totalPages = Math.max(1, Math.ceil(filtered.length / OPS_BOOKING_PER_PAGE));
    if (opsBookingPage > totalPages) opsBookingPage = totalPages;
    const start = (opsBookingPage - 1) * OPS_BOOKING_PER_PAGE;
    const rows = filtered.slice(start, start + OPS_BOOKING_PER_PAGE);

    bodyEl.innerHTML = rows.length
      ? rows.map(b => {
        const meta = BOOKING_STATUS_META[b.status] || { label: b.status, cls: '' };
        return `
          <tr>
            <td style="font-weight:700;">${b.code}</td>
            <td>
              <div class="ad-cust-cell">
                <span class="ad-cust-badge">${b.initials}</span>
                <strong>${b.customer}</strong>
              </div>
            </td>
            <td>${b.exp}</td>
            <td style="color:var(--ad-muted);">${b.time}</td>
            <td style="font-weight:700;">${Number(b.total).toLocaleString('vi-VN')}đ</td>
            <td><span class="ad-pill ${meta.cls}">${meta.label}</span></td>
            <td>
              <div class="ad-icon-actions">
                <button type="button" class="ad-icon-btn" title="Xem chi tiết" data-bk-view="${b.code}"><i class="fa-regular fa-eye"></i></button>
                ${b.status === 'pending' ? `<button type="button" class="ad-icon-btn" title="Xác nhận booking" data-bk-confirm="${b.code}"><i class="fa-solid fa-check"></i></button>` : ''}
              </div>
            </td>
          </tr>
        `;
      }).join('')
      : '<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--ad-muted);">Dashboard chưa có dữ liệu booking gần đây. Xem tại Quản lý booking.</td></tr>';

    infoEl.textContent = filtered.length
      ? `Hiển thị ${start + 1}–${Math.min(start + OPS_BOOKING_PER_PAGE, filtered.length)} trên tổng số ${filtered.length} booking`
      : 'Hiển thị 0 booking';

    let pgHtml = `<button type="button" class="ad-page-btn" ${opsBookingPage <= 1 ? 'disabled' : ''} data-bk-page="${opsBookingPage - 1}">Trước</button>`;
    for (let p = 1; p <= totalPages; p++) {
      pgHtml += `<button type="button" class="ad-page-btn ${p === opsBookingPage ? 'active' : ''}" data-bk-page="${p}">${p}</button>`;
    }
    pgHtml += `<button type="button" class="ad-page-btn" ${opsBookingPage >= totalPages ? 'disabled' : ''} data-bk-page="${opsBookingPage + 1}">Sau</button>`;
    pgEl.innerHTML = pgHtml;

    filtersEl.querySelectorAll('[data-bk-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        opsBookingStatus = btn.dataset.bkFilter;
        opsBookingPage = 1;
        renderRecentBookings();
      });
    });
    pgEl.querySelectorAll('[data-bk-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        opsBookingPage = Number(btn.dataset.bkPage);
        renderRecentBookings();
      });
    });
    bodyEl.querySelectorAll('[data-bk-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = dashboardRecentBookings.find(x => x.code === btn.dataset.bkView);
        if (bk) alert(`Booking ${bk.code}\nKhách hàng: ${bk.customer}\nTrải nghiệm: ${bk.exp}\nThời gian: ${bk.time}\nTổng tiền: ${Number(bk.total).toLocaleString('vi-VN')}đ`);
      });
    });
    bodyEl.querySelectorAll('[data-bk-confirm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = dashboardRecentBookings.find(x => x.code === btn.dataset.bkConfirm);
        if (bk && confirm(`Xác nhận booking ${bk.code} của ${bk.customer}?`)) {
          bk.status = 'confirmed';
          renderRecentBookings();
        }
      });
    });
  }

  function renderOpsMetrics(data) {
    const perfEl = document.getElementById('ops-perf-grid');
    if (perfEl) {
      const items = [
        { icon: 'fa-sack-dollar', cls: 'green', label: 'Doanh thu đã thu', val: data.revenueFull, sub: data.revenueGrowth, up: true },
        { icon: 'fa-calendar-check', cls: 'green', label: 'Tổng booking', val: data.bookings, sub: data.bookingGrowth, up: true },
        { icon: 'fa-users', cls: 'green', label: 'Tỷ lệ lấp đầy', val: data.fillRate, sub: data.fillDetail, up: false }
      ];
      perfEl.innerHTML = items.map(i => `
        <div class="ad-ops-perf-item">
          <div class="ad-kpi-label"><span class="ad-kpi-icon ${i.cls}"><i class="fa-solid ${i.icon}"></i></span>${i.label}</div>
          <div class="ad-ops-perf-val">${i.val}</div>
          <div class="ad-kpi-sub ${i.up ? 'up' : ''}">${i.sub}</div>
        </div>
      `).join('');
    }

    const ratingEl = document.getElementById('ops-rating-split');
    if (ratingEl) {
      ratingEl.innerHTML = `
        <div class="ad-rating-col">
          <div class="ad-rating-big">${data.ratingNum}<small>/5</small></div>
          
          <div class="ad-kpi-sub">${data.ratingSub}</div>
        </div>
        <div class="ad-rating-col">
          <div class="ad-rating-big">${data.positivePct}</div>
          <div class="ad-kpi-sub" style="margin:6px 0 8px;">Khách đánh giá từ 4 sao trở lên</div>
          
        </div>
      `;
    }
  }

  function setDashboardSubtab(subtab) {
    const activeSubtab = subtab === 'analytics' ? 'analytics' : 'ops';
    document.querySelectorAll('.ad-pill-tab[data-subtab]').forEach(t => {
      t.classList.toggle('active', t.dataset.subtab === activeSubtab);
    });
    const opsView = document.getElementById('dashboard-ops-view');
    const analyticsView = document.getElementById('dashboard-analytics-view');
    if (opsView) opsView.hidden = activeSubtab !== 'ops';
    if (analyticsView) analyticsView.hidden = activeSubtab !== 'analytics';
  }

  function renderStaticBlocks() {
    renderRecentBookings();
  }

  function renderOpsUnavailable(data) {
    const pending = data.status.find(row => row.label === 'Chờ xác nhận')?.count ?? 0;
    const cards = [
      ['bookings', numberText(pending), 'Chờ xác nhận trong kỳ'],
      ['experiences', '—', 'Trải nghiệm hiện có'],
      ['reviews', '—', 'Đánh giá chờ duyệt'],
      ['payments', '—', 'Giao dịch cần đối soát']
    ];
    const mini = document.getElementById('ops-mini-stats');
    if (mini) mini.innerHTML = cards.map(([target, value, label]) => `<button type="button" class="ad-mini-stat-card" data-ops-nav="${target}"><span><strong>${value}</strong> ${label}</span></button>`).join('');
    for (const id of ['ops-activities-list', 'ops-todo-list', 'ops-quiz-stats', 'ad-quiz-stats']) {
      const el = document.getElementById(id);
      if (el) el.textContent = 'Chưa có dữ liệu từ API.';
    }
  }

  let dashboardRequest = 0;
  async function renderDashboard(days) {
    const request = ++dashboardRequest;
    currentDays = [7, 30, 90].includes(Number(days)) ? Number(days) : 30;
    dashboardNode('period-select').value = String(currentDays);
    document.querySelectorAll('.ad-range-pill').forEach(p => {
      p.classList.toggle('active', Number(p.dataset.days) === currentDays);
    });
    dashboardNode('top-subtitle').textContent = 'Xếp theo số booking trong ' + currentDays + ' ngày gần nhất.';
    clearDashboard();
    const token = getAuthToken();
    if (!token) {
      updateNote.textContent = 'Vui lòng đăng nhập bằng tài khoản quản trị.';
      return;
    }
    updateNote.textContent = 'Đang tải số liệu…';
    try {
      const result = await apiRequest('/admin/dashboard?days=' + currentDays, { cache: 'no-store' });
      if (request !== dashboardRequest || token !== getAuthToken()) return;
      if (!result.success || result.data?.period_days !== currentDays) {
        throw new Error('Dữ liệu Dashboard không hợp lệ.');
      }
      const data = fromDashboard(result.data);
      renderKPIs(data);
      renderRevenueChart(data, 'ad-revenue-chart', 'ad-revenue-summary', 'Lấp đầy trung tâm', '—');
renderRevenueChart(data, 'ops-revenue-chart', 'ops-revenue-summary', 'Tỷ lệ thu hợp lệ', '—');
renderOpsMetrics(data);
renderOpsUnavailable(data);
renderRecentBookings();
      dashboardNode('status-subtitle').textContent = data.bookings + ' booking trong ' + currentDays + ' ngày gần nhất.';
      renderDonut('ad-status-donut', data.status, data.bookings);
      renderDonut('ad-region-donut', data.regions, numberText(data.regionTotal), true);
      renderDashboardTables(result.data);
      updateNote.textContent = 'Cập nhật ' + new Date().toLocaleString('vi-VN');
    } catch (error) {
      if (request !== dashboardRequest) return;
      clearDashboard();
      updateNote.textContent = error instanceof TypeError || error instanceof SyntaxError || error instanceof RangeError
        ? 'Không tải được số liệu. Vui lòng thử làm mới.' : error.message;
    }
  }
  window.addEventListener('storage', event => {
    if (!event.key || event.key === 'netviet_token') window.location.reload();
  });
  // Sự kiện lọc ngày, chuyển tab, tìm kiếm, Sidebar & Đăng xuất
  document.getElementById('ad-period-select').addEventListener('change', e => renderDashboard(e.target.value));
  document.querySelectorAll('.ad-range-pill').forEach(pill => {
    pill.addEventListener('click', () => renderDashboard(pill.dataset.days));
  });
  document.getElementById('ad-refresh-btn').addEventListener('click', () => {
    renderDashboard(currentDays);
    renderRecentBookings();
  });
  document.querySelectorAll('.ad-pill-tab[data-subtab]').forEach(tab => {
    tab.addEventListener('click', () => setDashboardSubtab(tab.dataset.subtab));
  });
  document.getElementById('ops-booking-search')?.addEventListener('input', () => {
    opsBookingPage = 1;
    renderRecentBookings();
  });
  document.addEventListener('click', e => {
    const navBtnTarget = e.target.closest('[data-ops-nav]')?.dataset.opsNav;
    if (navBtnTarget) {
      document.querySelector(`.ad-nav-item[data-section="${navBtnTarget}"]`)?.click();
    }
  });
  const navItems = document.querySelectorAll('.ad-nav-item[data-section]');
  const dashSection = document.getElementById('section-dashboard');
  const expSection = document.getElementById('section-experiences');
  const expDetailSection = document.getElementById('section-experience-detail');
  const schedSection = document.getElementById('section-schedules');
  const schedCreateSection = document.getElementById('section-schedule-create');
  const bkSection = document.getElementById('section-bookings');
  const bkDetailSection = document.getElementById('section-booking-detail');
  const paySection = document.getElementById('section-payments');
  const payDetailSection = document.getElementById('section-payment-detail');
  const cntSection = document.getElementById('section-contents');
  const cntBannerSection = document.getElementById('section-content-banner-form');
  const cntArticleSection = document.getElementById('section-content-article-form');
  const voucherSection = document.getElementById('section-vouchers');
  const voucherFormSection = document.getElementById('section-voucher-form');
  const reviewsSection = document.getElementById('section-reviews');
const quizzesSection = document.getElementById('section-quizzes');
const quizDetailSection = document.getElementById('section-quiz-detail');
const quizChallengeFormSection = document.getElementById('section-quiz-challenge-form');
  const placeSection = document.getElementById('section-placeholder');
  function openSection(sectionKey, labelText) {
    const activeNav = sectionKey === 'experience-detail'
      ? 'experiences'
      : sectionKey === 'schedule-create'
        ? 'schedules'
        : sectionKey === 'booking-detail'
          ? 'bookings'
          : sectionKey === 'payment-detail'
            ? 'payments'
            : ['content-banner-form', 'content-article-form'].includes(sectionKey)
              ? 'contents'
              : ['quiz-detail', 'quiz-challenge-form'].includes(sectionKey)
  ? 'quizzes'
              : sectionKey === 'voucher-form'
                ? 'vouchers'
                : sectionKey;
    navItems.forEach(item => item.classList.toggle('active', item.dataset.section === activeNav));
    dashSection.hidden = sectionKey !== 'dashboard';
    expSection.hidden = sectionKey !== 'experiences';
    expDetailSection.hidden = sectionKey !== 'experience-detail';
    if (schedSection) schedSection.hidden = sectionKey !== 'schedules';
    if (schedCreateSection) schedCreateSection.hidden = sectionKey !== 'schedule-create';
    if (bkSection) bkSection.hidden = sectionKey !== 'bookings';
    if (bkDetailSection) bkDetailSection.hidden = sectionKey !== 'booking-detail';
    if (paySection) paySection.hidden = sectionKey !== 'payments';
    if (payDetailSection) payDetailSection.hidden = sectionKey !== 'payment-detail';
    if (cntSection) cntSection.hidden = sectionKey !== 'contents';
    if (cntBannerSection) cntBannerSection.hidden = sectionKey !== 'content-banner-form';
    if (cntArticleSection) cntArticleSection.hidden = sectionKey !== 'content-article-form';
    if (voucherSection) voucherSection.hidden = sectionKey !== 'vouchers';
    if (voucherFormSection) voucherFormSection.hidden = sectionKey !== 'voucher-form';
    if (reviewsSection) reviewsSection.hidden = sectionKey !== 'reviews';
if (quizzesSection) quizzesSection.hidden = sectionKey !== 'quizzes';
if (quizDetailSection) quizDetailSection.hidden = sectionKey !== 'quiz-detail';
if (quizChallengeFormSection) quizChallengeFormSection.hidden = sectionKey !== 'quiz-challenge-form';
    placeSection.hidden = [
      'dashboard', 'experiences', 'experience-detail',
      'schedules', 'schedule-create',
      'bookings', 'booking-detail',
      'payments', 'payment-detail',
      'contents', 'content-banner-form', 'content-article-form',
      'reviews', 'quizzes', 'quiz-detail', 'quiz-challenge-form',
      'vouchers', 'voucher-form'
    ].includes(sectionKey);
    if (!placeSection.hidden) {
      document.getElementById('placeholder-title').textContent = labelText || 'Phân hệ quản trị';
    }
    if (sectionKey === 'experiences') renderExperienceManager();
    if (sectionKey === 'schedules') loadAdminSchedules();
    if (sectionKey === 'bookings') renderBookingsManager();
    if (sectionKey === 'payments') {
      renderPaymentsManager();
      if (!adminPaymentLoading) loadAdminPaymentTransactions();
    }
    if (sectionKey === 'contents') contents.loadAdminContents();
    voucherNavigation(sectionKey);
    if (sectionKey === 'reviews') renderReviewsManager();
if (sectionKey === 'quizzes') void loadQuizzesFromApi();
    document.getElementById('ad-sidebar').classList.remove('open');
  }
  navItems.forEach(btn => {
    btn.addEventListener('click', () => openSection(btn.dataset.section, btn.textContent.trim()));
  });
  document.querySelectorAll('[data-jump]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = link.getAttribute('data-jump');
      const navBtn = document.querySelector(`.ad-nav-item[data-section="${target}"]`);
      if (navBtn) navBtn.click();
    });
  });
  document.getElementById('ad-menu-toggle').addEventListener('click', () => {
    document.getElementById('ad-sidebar').classList.toggle('open');
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById('ad-global-search')?.focus();
    }
  });
  document.getElementById('ad-logout-btn').addEventListener('click', () => {
    if (confirm('Bạn có chắc muốn đăng xuất khỏi trang Quản trị?')) {
      localStorage.removeItem('netviet_token');
      localStorage.removeItem('netviet_user');
      window.location.href = 'admin.html';
    }
  });
  renderDashboard(30);
  /* ===== QUẢN LÝ TRẢI NGHIỆM (DANH SÁCH & CHI TIẾT) ===== */
  /* ===== QUẢN LÝ TRẢI NGHIỆM: API ADMIN ===== */
  let adminExps = [];
  let expPage = 1;
  const EXP_PER_PAGE = 5;
  let editingExpId = null;
  let tempDetailImage = '';
  let persistedExperienceImage = '';
  let expTotalPages = 1;
  let expPagination = { page: 1, limit: 5, total_items: 0 };
  let expCategories = [];
  let expLocations = [];
  let expPriceDraft = [];
  let expSearchTimer;

  function expEscape(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }
  function handleExperienceApiError(error) {
    if (error?.status === 401) {
      localStorage.removeItem('netviet_token');
      localStorage.removeItem('netviet_user');
      alert('Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.');
      window.location.href = 'admin.html';
      return true;
    }
    return false;
  }
  function showExperienceNotice(message, isError = false) {
    const notice = document.getElementById('exp-notice');
    if (!notice) return;
    notice.hidden = !message;
    notice.textContent = message || '';
    notice.style.color = isError ? '#a52d24' : 'var(--ad-green)';
  }
  function statusBadgeHtml(status) {
    if (status === 'active') return '<span class="ad-pill ok">Đang hiển thị</span>';
    if (status === 'draft') return '<span class="ad-pill warn">Bản nháp</span>';
    return '<span class="ad-pill" style="background:#eef1ee;color:#5e6c64;">Đã ẩn</span>';
  }
  function mapAdminExperience(row) {
    return {
      id: Number(row.experience_id), code: row.experience_code || '', name: row.experience_name || '',
      category: row.category_name || '', categoryId: Number(row.category_id), region: row.region_name || '',
      location: [row.location_name, row.province].filter(Boolean).join(', '), locationId: Number(row.location_id),
      duration: row.duration_text || '', price: Number(row.price || 0), rating: Number(row.rating_avg || 0),
      reviews: Number(row.review_count || 0), status: row.status || 'draft', image: row.main_image || 'images/pottery-main.jpg',
      shortDesc: row.description || '', longDesc: row.detail || '', scheduleDays: row.operating_days || '',
      maxCap: row.capacity_note || '', startTime: (row.start_time || '').slice(0, 5), endTime: (row.end_time || '').slice(0, 5),
      audience: row.target_audience || '', createdAt: row.created_at || '', updatedAt: row.updated_at || '',
      bookings: Number(row.performance?.total_bookings || 0), prices: Array.isArray(row.prices) ? row.prices : []
    };
  }
  function renderOptions(select, items, valueKey, labelFn, placeholder) {
    if (!select) return;
    const current = select.value;
    select.innerHTML = `<option value="all">${expEscape(placeholder)}</option>` + items.map(item =>
      `<option value="${expEscape(item[valueKey])}">${expEscape(labelFn(item))}</option>`
    ).join('');
    if ([...select.options].some(option => option.value === current)) select.value = current;
  }
  async function loadExperienceOptions() {
    const result = await apiRequest('/admin/experiences/meta/options');
    expCategories = result.data?.categories || [];
    expLocations = result.data?.locations || [];
    renderOptions(document.getElementById('exp-cat-filter'), expCategories, 'category_name', item => item.category_name, 'Tất cả danh mục');
    renderOptions(document.getElementById('exp-region-filter'), [...new Map(expLocations.map(item => [item.region_name, { region_name: item.region_name }])).values()], 'region_name', item => item.region_name, 'Tất cả vùng miền');
    const category = document.getElementById('detail-category');
    if (category) {
      const selected = category.value;
      category.innerHTML = expCategories.map(item => `<option value="${Number(item.category_id)}">${expEscape(item.category_name)}</option>`).join('');
      if ([...category.options].some(option => option.value === selected)) category.value = selected;
    }
    const region = document.getElementById('detail-region');
    if (region) {
      const regions = [...new Set(expLocations.map(item => item.region_name).filter(Boolean))];
      region.innerHTML = regions.map(name => `<option value="${expEscape(name)}">${expEscape(name)}</option>`).join('');
    }
    populateExperienceLocations();
  }
  function populateExperienceLocations(selectedId) {
    const locationSelect = document.getElementById('detail-location');
    if (!locationSelect) return;
    const region = document.getElementById('detail-region')?.value;
    const options = expLocations.filter(location => !region || location.region_name === region);
    locationSelect.innerHTML = options.map(location => `<option value="${Number(location.location_id)}">${expEscape([location.location_name, location.province].filter(Boolean).join(', '))}</option>`).join('');
    if (selectedId && [...locationSelect.options].some(option => option.value === String(selectedId))) locationSelect.value = String(selectedId);
  }
  async function loadAdminExperiences() {
    const params = new URLSearchParams({
      search: document.getElementById('exp-search')?.value.trim() || '',
      category: document.getElementById('exp-cat-filter')?.value || 'all',
      region: document.getElementById('exp-region-filter')?.value || 'all',
      status: document.getElementById('exp-status-filter')?.value || 'all',
      page: String(expPage), limit: String(EXP_PER_PAGE)
    });
    const result = await apiRequest(`/admin/experiences?${params.toString()}`);
    adminExps = (result.data || []).map(mapAdminExperience);
    expPagination = result.pagination || { page: expPage, limit: EXP_PER_PAGE, total_items: adminExps.length };
    expTotalPages = Math.max(1, Math.ceil(Number(expPagination.total_items || 0) / EXP_PER_PAGE));
    renderAdminExperienceData(result.kpi || {});
  }
  function renderAdminExperienceData(kpi = {}) {
    const activeCnt = Number(kpi.active ?? adminExps.filter(item => item.status === 'active').length);
    const draftCnt = Number(kpi.draft ?? adminExps.filter(item => item.status === 'draft').length);
    const hiddenCnt = Number(kpi.hidden ?? adminExps.filter(item => item.status === 'hidden').length);
    const totalCnt = Number(kpi.total ?? expPagination.total_items ?? adminExps.length);
    const activePct = totalCnt ? Math.round(activeCnt / totalCnt * 100) : 0;
    document.getElementById('exp-kpi-grid').innerHTML = [
      { label: 'Tổng trải nghiệm', val: totalCnt, sub: 'Trên toàn hệ thống', cls: '' },
      { label: 'Đang hiển thị', val: activeCnt, sub: `${activePct}% tổng trải nghiệm`, cls: 'up' },
      { label: 'Bản nháp', val: draftCnt, sub: 'Chưa công khai', cls: '' },
      { label: 'Đã ẩn', val: hiddenCnt, sub: 'Chưa hiển thị công khai', cls: '' }
    ].map(item => `<article class="ad-card"><div class="ad-kpi-label">${item.label}</div><div class="ad-kpi-value">${item.val}</div><div class="ad-kpi-sub ${item.cls}">${item.sub}</div></article>`).join('');
    document.getElementById('exp-total-badge').textContent = `${Number(expPagination.total_items || 0)} trải nghiệm`;
    document.getElementById('exp-table-body').innerHTML = adminExps.length ? adminExps.map(exp => `
      <tr>
        <td style="font-weight:700;color:var(--ad-muted);">${expEscape(exp.code)}</td>
        <td><div class="ad-top-exp"><img src="${expEscape(exp.image)}" alt="${expEscape(exp.name)}"><div><strong style="display:block;">${expEscape(exp.name)}</strong><small style="color:var(--ad-muted);">${expEscape(exp.category)} · ${expEscape(exp.region)}</small></div></div></td>
        <td>${expEscape(exp.category)}</td><td>${expEscape(exp.location)}</td><td>${expEscape(exp.duration)}</td>
        <td style="font-weight:700;">${Number(exp.price).toLocaleString('vi-VN')}đ</td>
        <td><strong>${exp.rating || 0}/5</strong><br><small style="color:var(--ad-muted);">${exp.reviews} đánh giá</small></td>
        <td>${statusBadgeHtml(exp.status)}</td>
        <td><button type="button" class="ad-page-btn" data-open-exp="${exp.id}">Chi tiết</button><button type="button" class="ad-page-btn" data-toggle-exp="${exp.id}" data-status="${exp.status}">${exp.status === 'active' ? 'Ẩn' : 'Hiện'}</button></td>
      </tr>`).join('') : '<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--ad-muted);">Không tìm thấy trải nghiệm nào phù hợp.</td></tr>';
    const total = Number(expPagination.total_items || 0);
    const start = total ? (Number(expPagination.page || expPage) - 1) * EXP_PER_PAGE + 1 : 0;
    document.getElementById('exp-page-info').textContent = total ? `Hiển thị ${start}–${Math.min(start + adminExps.length - 1, total)} trên tổng số ${total} trải nghiệm` : 'Hiển thị 0 trải nghiệm';
    let html = `<button type="button" class="ad-page-btn" ${expPage <= 1 ? 'disabled' : ''} data-exp-page="${expPage - 1}">Trước</button>`;
    for (let page = 1; page <= expTotalPages; page++) html += `<button type="button" class="ad-page-btn ${page === expPage ? 'active' : ''}" data-exp-page="${page}">${page}</button>`;
    html += `<button type="button" class="ad-page-btn" ${expPage >= expTotalPages ? 'disabled' : ''} data-exp-page="${expPage + 1}">Sau</button>`;
    document.getElementById('exp-pagination').innerHTML = html;
    document.querySelectorAll('[data-open-exp]').forEach(button => button.addEventListener('click', () => openExperienceDetail(Number(button.dataset.openExp))));
    document.querySelectorAll('[data-exp-page]').forEach(button => button.addEventListener('click', async () => {
      expPage = Number(button.dataset.expPage);
      try { await loadAdminExperiences(); } catch (error) { if (!handleExperienceApiError(error)) showExperienceNotice(error.message || 'Không tải được danh sách trải nghiệm.', true); }
    }));
    document.querySelectorAll('[data-toggle-exp]').forEach(button => button.addEventListener('click', async () => {
      const id = Number(button.dataset.toggleExp);
      const status = button.dataset.status === 'active' ? 'hidden' : 'active';
      try {
        await apiRequest(`/admin/experiences/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
        showExperienceNotice(status === 'active' ? 'Đã hiện trải nghiệm.' : 'Đã ẩn trải nghiệm.');
        await loadAdminExperiences();
      } catch (error) { if (!handleExperienceApiError(error)) showExperienceNotice(error.message || 'Không đổi được trạng thái trải nghiệm.', true); }
    }));
  }
  function renderPriceRows(prices) {
    expPriceDraft = (prices?.length ? prices : [{ price_from: Number(document.getElementById('detail-price').value) || 0, price_to: Number(document.getElementById('detail-price').value) || 0, price_unit: 'người', price_label: '', age_group: 'all', is_default: true }]).map(price => ({ ...price }));
    document.getElementById('detail-prices-list').innerHTML = expPriceDraft.map((price, index) => `
      <div class="ad-card" data-price-row="${index}" style="margin:8px 0;padding:12px;">
        <div class="ad-form-grid-2">
          <div class="ad-field"><label>Giá từ (VNĐ)</label><input class="ad-input" type="number" min="0" data-price-field="price_from" value="${Number(price.price_from || 0)}" required></div>
          <div class="ad-field"><label>Giá đến (VNĐ)</label><input class="ad-input" type="number" min="0" data-price-field="price_to" value="${Number(price.price_to ?? price.price_from ?? 0)}" required></div>
          <div class="ad-field"><label>Nhãn mức giá</label><input class="ad-input" data-price-field="price_label" value="${expEscape(price.price_label || '')}" placeholder="Người lớn"></div>
          <div class="ad-field"><label>Nhóm khách</label><select class="ad-input" data-price-field="age_group"><option value="all" ${price.age_group === 'all' ? 'selected' : ''}>Tất cả</option><option value="adult" ${price.age_group === 'adult' ? 'selected' : ''}>Người lớn</option><option value="child" ${price.age_group === 'child' ? 'selected' : ''}>Trẻ em</option></select></div>
          <div class="ad-field"><label>Đơn vị</label><input class="ad-input" data-price-field="price_unit" value="${expEscape(price.price_unit || 'người')}"></div>
          <div class="ad-field"><label>Ghi chú</label><input class="ad-input" data-price-field="price_note" value="${expEscape(price.price_note || '')}"></div>
        </div>
        <label style="display:inline-flex;align-items:center;gap:7px;margin-top:8px;"><input type="radio" name="exp-default-price" data-price-default="${index}" ${price.is_default ? 'checked' : ''}> Giá mặc định</label>
        <button type="button" class="ad-btn-danger-outline" data-remove-price="${index}" style="margin-left:12px;">Xóa mức giá</button>
      </div>`).join('');
    syncDefaultPriceInput();
  }
  function collectPriceRows() {
    return [...document.querySelectorAll('[data-price-row]')].map((row, index) => {
      const item = {};
      row.querySelectorAll('[data-price-field]').forEach(input => { item[input.dataset.priceField] = input.value; });
      const current = expPriceDraft[index] || {};
      if (current.price_id) item.price_id = Number(current.price_id);
      item.price_from = Number(item.price_from);
      item.price_to = Number(item.price_to);
      item.is_default = row.querySelector(`[data-price-default="${index}"]`)?.checked || false;
      return item;
    });
  }
  function syncDefaultPriceInput() {
    const rows = collectPriceRows();
    const chosen = rows.find(price => price.is_default) || rows[0];
    if (chosen && document.getElementById('detail-price')) document.getElementById('detail-price').value = chosen.price_from;
  }
  async function openExperienceDetail(expId) {
    const isNew = expId === null;
    let exp = null;
    try {
      if (!expCategories.length || !expLocations.length) await loadExperienceOptions();
      if (isNew) {
        exp = { id: null, code: '', name: '', categoryId: expCategories[0]?.category_id, region: expLocations[0]?.region_name || '', locationId: expLocations[0]?.location_id, location: '', duration: '', price: 0, rating: 0, reviews: 0, status: 'active', image: 'images/pottery-main.jpg', shortDesc: '', longDesc: '', scheduleDays: '', maxCap: 0, startTime: '', endTime: '', audience: '', createdAt: '', updatedAt: '', bookings: 0, prices: [] };
      } else {
        const result = await apiRequest(`/admin/experiences/${expId}`);
        exp = mapAdminExperience(result.data || {});
        exp.categoryId = Number(result.data?.category_id);
        exp.locationId = Number(result.data?.location_id);
        exp.prices = result.data?.prices || [];
        exp.scheduleDays = result.data?.schedules?.[0]?.operating_days || '';
        exp.startTime = result.data?.schedules?.[0]?.start_time || '';
        exp.endTime = result.data?.schedules?.[0]?.end_time || '';
        exp.maxCap = result.data?.capacity_note || '';
      }
    } catch (error) {
      if (!handleExperienceApiError(error)) alert(error.message || 'Không tải được chi tiết trải nghiệm.');
      return;
    }
    editingExpId = expId;
    tempDetailImage = exp.image;
    persistedExperienceImage = exp.image;
    document.getElementById('detail-name').value = exp.name;
    document.getElementById('detail-code').value = exp.code;
    document.getElementById('detail-code').readOnly = !isNew;
    document.getElementById('detail-category').value = String(exp.categoryId || expCategories[0]?.category_id || '');
    const selectedLocation = expLocations.find(item => Number(item.location_id) === Number(exp.locationId));
    if (selectedLocation) document.getElementById('detail-region').value = selectedLocation.region_name;
    populateExperienceLocations(exp.locationId);
    document.getElementById('detail-location').value = String(exp.locationId || '');
    document.getElementById('detail-duration').value = exp.duration;
    document.getElementById('detail-price').value = exp.price;
    document.getElementById('detail-short-desc').value = exp.shortDesc;
    document.getElementById('detail-long-desc').value = exp.longDesc;
    document.getElementById('detail-img-preview').src = exp.image;
    document.getElementById('detail-schedule-days').value = exp.scheduleDays;
    document.getElementById('detail-max-cap').value = exp.maxCap;
    document.getElementById('detail-start-time').value = exp.startTime;
    document.getElementById('detail-end-time').value = exp.endTime;
    document.getElementById('detail-audience').value = exp.audience;
    document.getElementById('detail-visible-toggle').checked = exp.status === 'active';
    document.getElementById('detail-approval-select').value = exp.status;
    renderPriceRows(exp.prices?.length ? exp.prices : [{ price_from: exp.price, price_to: exp.price, price_unit: 'người', price_label: '', age_group: 'all', is_default: true }]);
    document.getElementById('exp-detail-banner').innerHTML = `<div class="ad-exp-banner"><img class="ad-exp-banner-img" src="${expEscape(exp.image)}" alt="${expEscape(exp.name || 'Trải nghiệm mới')}"><div style="flex:1;min-width:240px;"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">${statusBadgeHtml(exp.status)}<small style="color:var(--ad-muted);font-weight:600;">Mã trải nghiệm: ${expEscape(exp.code)}</small></div><h2 style="margin:0 0 6px;font-family:'Playfair Display',serif;font-size:1.65rem;">${expEscape(exp.name || 'Thêm trải nghiệm mới')}</h2><p style="margin:0;font-size:0.86rem;color:var(--ad-muted);">${expEscape(exp.shortDesc || 'Điền thông tin chi tiết ở các mục bên dưới.')}</p></div></div>`;
    document.getElementById('detail-overview-card').innerHTML = `<h2 style="font-size:0.95rem;margin:0 0 10px;">Thông tin tổng quan</h2><div class="ad-kv-row"><span>Mã trải nghiệm</span><strong>${expEscape(exp.code)}</strong></div><div class="ad-kv-row"><span>Ngày tạo</span><strong>${expEscape(exp.createdAt || '—')}</strong></div><div class="ad-kv-row"><span>Cập nhật gần nhất</span><strong>${expEscape(exp.updatedAt || '—')}</strong></div><div class="ad-kv-row"><span>Đánh giá</span><strong>${exp.rating} / 5</strong></div><div class="ad-kv-row"><span>Lượt đánh giá</span><strong>${exp.reviews}</strong></div>`;
    document.getElementById('detail-perf-card').innerHTML = `<h2 style="font-size:0.95rem;margin:0 0 10px;">Hiệu quả hoạt động</h2><div class="ad-kv-row"><span>Lượt đặt trải nghiệm</span><strong>${exp.bookings}</strong></div><div class="ad-kv-row"><span>Doanh thu ước tính</span><strong>${(exp.bookings * exp.price).toLocaleString('vi-VN')}đ</strong></div>`;
    document.getElementById('btn-delete-exp').style.display = isNew ? 'none' : 'block';
    openSection('experience-detail');
  }
  function loadExperienceListSafely() {
    if (!expCategories.length || !expLocations.length) {
      Promise.all([loadExperienceOptions()]).then(loadAdminExperiences).catch(error => {
        if (!handleExperienceApiError(error)) showExperienceNotice(error.message || 'Không tải được dữ liệu trải nghiệm.', true);
      });
      return;
    }
    loadAdminExperiences().catch(error => { if (!handleExperienceApiError(error)) showExperienceNotice(error.message || 'Không tải được danh sách trải nghiệm.', true); });
  }
  renderExperienceManager = function () { loadExperienceListSafely(); };
  document.getElementById('exp-filter-btn')?.addEventListener('click', event => { event.preventDefault(); event.stopImmediatePropagation(); expPage = 1; loadExperienceListSafely(); }, true);
  document.getElementById('exp-search')?.addEventListener('input', event => {
    event.stopImmediatePropagation();
    clearTimeout(expSearchTimer);
    expSearchTimer = setTimeout(() => { expPage = 1; loadExperienceListSafely(); }, 350);
  }, true);
  ['exp-cat-filter', 'exp-region-filter', 'exp-status-filter'].forEach(id => document.getElementById(id)?.addEventListener('change', () => { expPage = 1; loadExperienceListSafely(); }));
  document.getElementById('detail-region')?.addEventListener('change', () => populateExperienceLocations());
  document.getElementById('detail-location')?.addEventListener('change', event => {
    const location = expLocations.find(item => String(item.location_id) === event.target.value);
    if (location) document.getElementById('detail-region').value = location.region_name;
  });
  document.getElementById('btn-add-price-level')?.addEventListener('click', () => {
    const prices = collectPriceRows();
    prices.push({ price_from: 0, price_to: 0, price_unit: 'người', price_label: '', age_group: 'all', is_default: !prices.length });
    renderPriceRows(prices);
  });
  document.getElementById('detail-prices-list')?.addEventListener('input', event => {
    const row = event.target.closest('[data-price-row]');
    if (!row) return;
    expPriceDraft = collectPriceRows();
    syncDefaultPriceInput();
  });
  document.getElementById('detail-prices-list')?.addEventListener('change', event => {
    if (event.target.matches('[data-price-default]')) {
      document.querySelectorAll('[data-price-row]').forEach((row, index) => { const radio = row.querySelector(`[data-price-default="${index}"]`); if (radio) radio.checked = index === Number(event.target.dataset.priceDefault); });
      expPriceDraft = collectPriceRows(); syncDefaultPriceInput();
    }
  });
  document.getElementById('detail-prices-list')?.addEventListener('click', event => {
    const button = event.target.closest('[data-remove-price]');
    if (!button) return;
    const prices = collectPriceRows();
    prices.splice(Number(button.dataset.removePrice), 1);
    if (prices.length && !prices.some(price => price.is_default)) prices[0].is_default = true;
    renderPriceRows(prices);
  });
  document.getElementById('detail-price')?.addEventListener('input', event => {
    const defaultRow = [...document.querySelectorAll('[data-price-row]')].find(row => row.querySelector('[data-price-default]')?.checked);
    const priceInput = defaultRow?.querySelector('[data-price-field="price_from"]');
    const toInput = defaultRow?.querySelector('[data-price-field="price_to"]');
    if (priceInput) priceInput.value = event.target.value;
    if (toInput) toInput.value = event.target.value;
    expPriceDraft = collectPriceRows();
  });
  document.getElementById('detail-visible-toggle')?.addEventListener('change', event => { document.getElementById('detail-approval-select').value = event.target.checked ? 'active' : 'hidden'; });
  document.getElementById('detail-approval-select')?.addEventListener('change', event => { document.getElementById('detail-visible-toggle').checked = event.target.value === 'active'; });
  document.getElementById('btn-choose-img')?.addEventListener('click', () => document.getElementById('detail-img-input')?.click());
  document.getElementById('detail-img-input')?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = loadEvent => { tempDetailImage = String(loadEvent.target.result || ''); document.getElementById('detail-img-preview').src = tempDetailImage; };
    reader.readAsDataURL(file);
  });
  document.getElementById('btn-preview-web')?.addEventListener('click', () => {
    if (editingExpId !== null) window.open(`product-detail.html?id=${editingExpId}`, '_blank');
    else alert('Hãy lưu trải nghiệm trước khi xem trên website.');
  });
  document.getElementById('btn-add-experience')?.addEventListener('click', () => openExperienceDetail(null));
  document.getElementById('btn-back-exp-list')?.addEventListener('click', () => openSection('experiences'));
  document.getElementById('btn-cancel-detail')?.addEventListener('click', () => openSection('experiences'));
  document.getElementById('exp-detail-form')?.addEventListener('submit', async event => {
    event.preventDefault(); event.stopImmediatePropagation();
    const prices = collectPriceRows();
    if (!prices.length || prices.some(price => !Number.isFinite(price.price_from) || !Number.isFinite(price.price_to) || price.price_from < 0 || price.price_to < price.price_from) || prices.filter(price => price.is_default).length !== 1) {
      alert('Vui lòng nhập giá hợp lệ và chọn đúng một mức giá mặc định.'); return;
    }
    const locationId = Number(document.getElementById('detail-location').value);
    const categoryId = Number(document.getElementById('detail-category').value);
    const body = {
      experience_name: document.getElementById('detail-name').value.trim(),
      category_id: categoryId, location_id: locationId,
      description: document.getElementById('detail-short-desc').value.trim(),
      detail: document.getElementById('detail-long-desc').value.trim(),
      duration_text: document.getElementById('detail-duration').value.trim(),
      target_audience: document.getElementById('detail-audience').value.trim(),
      capacity_note: document.getElementById('detail-max-cap').value.trim() || null,
      main_image: tempDetailImage.startsWith('data:') ? persistedExperienceImage : (tempDetailImage || ''), status: document.getElementById('detail-approval-select').value,
      operating_days: document.getElementById('detail-schedule-days').value.trim(),
      start_time: document.getElementById('detail-start-time').value || undefined,
      end_time: document.getElementById('detail-end-time').value || undefined,
      prices
    };
    if (editingExpId === null) body.experience_code = document.getElementById('detail-code').value.trim();
    if (!body.experience_name || !categoryId || !locationId) { alert('Vui lòng nhập tên trải nghiệm và chọn danh mục, địa điểm.'); return; }
    try {
      const result = editingExpId === null
        ? await apiRequest('/admin/experiences', { method: 'POST', body: JSON.stringify(body) })
        : await apiRequest(`/admin/experiences/${editingExpId}`, { method: 'PUT', body: JSON.stringify(body) });
      showExperienceNotice(tempDetailImage.startsWith('data:') ? 'Đã lưu thông tin. Ảnh vừa chọn chỉ là xem trước; backend hiện không có API tải ảnh lên.' : (result.message || 'Đã lưu trải nghiệm thành công.'));
      editingExpId = result.data?.experience_id || editingExpId;
      expPage = 1;
      openSection('experiences');
    } catch (error) {
      if (!handleExperienceApiError(error)) alert(error.message || 'Không lưu được trải nghiệm. Vui lòng kiểm tra dữ liệu.');
    }
  }, true);
  document.getElementById('btn-delete-exp')?.addEventListener('click', async event => {
    event.preventDefault(); event.stopImmediatePropagation();
    if (editingExpId === null || !confirm('Bạn có chắc muốn xóa trải nghiệm này?')) return;
    try {
      const result = await apiRequest(`/admin/experiences/${editingExpId}`, { method: 'DELETE' });
      showExperienceNotice(result.message || 'Đã xóa trải nghiệm.');
      editingExpId = null; expPage = 1;
      openSection('experiences');
    } catch (error) { if (!handleExperienceApiError(error)) alert(error.message || 'Không xóa được trải nghiệm.'); }
  }, true);
  /* ===== QUẢN LÝ LỊCH & SỨC CHỨA ===== */
  let adminShifts = [];
  const showScheduleError = (elementId, message = '') => {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.textContent = message;
    element.hidden = !message;
  };
  async function loadScheduleExperienceOptions() {
    const experiences = new Map();
    const pageSize = 50;
    for (let page = 1; ; page += 1) {
      const result = await apiRequest(`/admin/experiences?limit=${pageSize}&page=${page}`);
      const rows = result?.data;
      const limit = Number(result?.pagination?.limit);
      const totalItems = Number(result?.pagination?.total_items);
      if (!Array.isArray(rows) || !Number.isSafeInteger(limit) || limit <= 0 ||
          !Number.isSafeInteger(totalItems) || totalItems < 0) {
        throw new Error('Dữ liệu danh sách trải nghiệm không đúng định dạng.');
      }
      rows.forEach(row => {
        const experience = mapAdminExperience(row);
        if (Number.isSafeInteger(experience.id) && experience.id > 0) {
          experiences.set(experience.id, experience);
        }
      });
      if (page * limit >= totalItems) break;
      if (!rows.length) {
        throw new Error('Không tải đủ danh sách trải nghiệm để tạo lịch.');
      }
    }
    return [...experiences.values()];
  }
  async function loadAdminSchedules() {
    showScheduleError('sched-api-error');
    try {
      const result = await apiRequest('/admin/schedules?month=all&status=all&tab=all&limit=50');
      const rows = Array.isArray(result?.data?.calendar_shifts) ? result.data.calendar_shifts : [];
      adminShifts = rows.map(row => ({
        id: Number(row.shift_id),
        expId: Number(row.experience_id),
        name: row.experience_name || 'Trải nghiệm',
        category: row.category_name || '',
        location: row.location || '',
        date: String(row.shift_date || '').slice(0, 10),
        start: String(row.start_time || '').slice(0, 5),
        end: String(row.end_time || '').slice(0, 5),
        capacity: Number(row.max_capacity) || 0,
        booked: Number(row.booked_guests) || 0,
        status: row.status || 'open',
        durationText: row.duration_text || '',
        note: row.note || ''
      }));
      renderSchedulesManager();
    } catch (error) {
      adminShifts = [];
      renderSchedulesManager();
      showScheduleError('sched-api-error', error.message || 'Không thể tải lịch tổ chức từ máy chủ.');
    }
  }
  const SCHED_STATUS_META = {
    open: { label: 'Đang mở', cls: 'ok' },
    almost_full: { label: 'Sắp đầy', cls: 'warn' },
    full: { label: 'Đã đầy', cls: 'danger' },
    closed: { label: 'Đã đóng', cls: '' }
  };
  let schedTab = 'all';
  let schedPage = 1;
  const SCHED_PAGE_SIZE = 6;
  let schedWeekStart = new Date('2026-12-01T00:00:00');
  function toIsoDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function getFilteredShifts() {
    const month = document.getElementById('sched-filter-month')?.value || 'all';
    const cat = document.getElementById('sched-filter-cat')?.value || 'all';
    const status = document.getElementById('sched-filter-status')?.value || 'all';
    const kw = (document.getElementById('sched-filter-search')?.value || '').trim().toLowerCase();
    return adminShifts.filter(s =>
      (month === 'all' || s.date.startsWith(month)) &&
      (cat === 'all' || s.category === cat) &&
      (status === 'all' || s.status === status) &&
      (!kw || s.name.toLowerCase().includes(kw) || s.location.toLowerCase().includes(kw))
    );
  }
  function renderSchedulesManager() {
    if (!schedSection) return;
    const list = getFilteredShifts();
    const activeExps = new Set(list.filter(s => s.status !== 'closed').map(s => s.expId)).size;
    const totalBooked = list.reduce((sum, s) => sum + s.booked, 0);
    const totalCap = list.reduce((sum, s) => sum + s.capacity, 0);
    const fillPct = totalCap ? Math.round((totalBooked / totalCap) * 100) : 0;
    document.getElementById('sched-kpi-grid').innerHTML = `
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-calendar-check"></i></span>Trải nghiệm đang mở lịch</div><div class="ad-kpi-value">${activeExps}</div><div class="ad-kpi-sub up">Đang hoạt động trong kỳ</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-solid fa-ticket"></i></span>Tổng lượt đặt</div><div class="ad-kpi-value">${totalBooked}</div><div class="ad-kpi-sub">Lượt đặt theo bộ lọc</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-solid fa-users"></i></span>Tổng sức chứa</div><div class="ad-kpi-value">${totalCap}</div><div class="ad-kpi-sub">Chỗ được mở bán theo lịch</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-solid fa-chart-pie"></i></span>Tỷ lệ lấp đầy</div><div class="ad-kpi-value">${fillPct}%</div><div class="ad-bar-track" style="margin-top:10px;"><div class="ad-bar-fill" style="width:${fillPct}%;"></div></div></article>
  `;
    // Lịch tuần 7 ngày
    const dayNames = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    const endWeek = new Date(schedWeekStart);
    endWeek.setDate(endWeek.getDate() + 6);
    const sd = String(schedWeekStart.getDate()).padStart(2, '0');
    const ed = String(endWeek.getDate()).padStart(2, '0');
    const mm = String(schedWeekStart.getMonth() + 1).padStart(2, '0');
    document.getElementById('sched-week-label').textContent = `${sd} - ${ed} tháng ${Number(mm)}, ${schedWeekStart.getFullYear()}`;
    document.getElementById('sched-cal-footer').textContent = `Hiển thị lịch trình tuần từ ngày ${sd}/${mm} đến ${ed}/${mm}/${schedWeekStart.getFullYear()}`;
    const cols = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(schedWeekStart);
      d.setDate(d.getDate() + i);
      const iso = toIsoDate(d);
      const dayShifts = list.filter(s => s.date === iso);
      cols.push(`
      <div class="ad-cal-day">
        <div class="ad-cal-day-head"><span>${dayNames[d.getDay()]}</span><strong>${String(d.getDate()).padStart(2, '0')}</strong></div>
        ${dayShifts.map(s => `
          <button type="button" class="ad-cal-shift ${s.status}" data-edit-shift="${s.id}">
            <strong>${s.name}</strong>
            <span>${s.start} - ${s.end}</span>
            <span>${s.status === 'closed' ? 'Đóng lịch' : `${s.booked}/${s.capacity} chỗ`}</span>
          </button>`).join('') || '<p style="font-size:0.74rem; color:var(--ad-muted); text-align:center; margin-top:18px;">Không có ca</p>'}
      </div>`);
    }
    document.getElementById('sched-cal-grid').innerHTML = cols.join('');
    // Tabs + Bảng ca
    const counts = {
      all: list.length,
      open: list.filter(s => s.status === 'open').length,
      almost_full: list.filter(s => s.status === 'almost_full').length,
      full: list.filter(s => s.status === 'full').length,
      closed: list.filter(s => s.status === 'closed').length
    };
    const tabs = [['all', 'Tất cả ca'], ['open', 'Đang mở'], ['almost_full', 'Sắp đầy'], ['full', 'Đã đầy'], ['closed', 'Đã đóng']];
    document.getElementById('sched-status-tabs').innerHTML = tabs.map(([k, lbl]) =>
      `<button type="button" class="ad-pill-tab ${schedTab === k ? 'active' : ''}" data-sched-tab="${k}">${lbl} (${counts[k]})</button>`
    ).join('');
    const tabList = schedTab === 'all' ? list : list.filter(s => s.status === schedTab);
    const totalPages = Math.max(1, Math.ceil(tabList.length / SCHED_PAGE_SIZE));
    schedPage = Math.min(schedPage, totalPages);
    const startIdx = (schedPage - 1) * SCHED_PAGE_SIZE;
    const paged = tabList.slice(startIdx, startIdx + SCHED_PAGE_SIZE);
    document.getElementById('sched-table-body').innerHTML = paged.length ? paged.map(s => {
      const rem = Math.max(0, s.capacity - s.booked);
      const meta = SCHED_STATUS_META[s.status] || SCHED_STATUS_META.open;
      const [y, m, d] = s.date.split('-');
      return `
      <tr>
        <td><strong>${s.name}</strong><small style="display:block;color:var(--ad-muted);">${s.category} · ${s.location}</small></td>
        <td>${d}/${m}/${y}</td>
        <td>${s.start} – ${s.end}</td>
        <td>${s.capacity} chỗ</td>
        <td>${String(s.booked).padStart(2, '0')}</td>
        <td style="font-weight:700;">${String(rem).padStart(2, '0')}</td>
        <td><span class="ad-pill ${meta.cls}">${meta.label}</span></td>
        <td><button type="button" class="ad-card-link" style="border:none;background:none;cursor:pointer;" data-edit-shift="${s.id}">Chỉnh sửa</button></td>
      </tr>`;
    }).join('') : '<tr><td colspan="8" style="text-align:center;color:var(--ad-muted);padding:20px;">Không có ca trải nghiệm phù hợp.</td></tr>';
    document.getElementById('sched-range-info').textContent = `Hiển thị ${tabList.length ? startIdx + 1 : 0}–${startIdx + paged.length} trong tổng số ${tabList.length} ca`;
    const pagBtns = [];
    if (tabList.length > SCHED_PAGE_SIZE) {
      pagBtns.push(`<button type="button" class="ad-page-btn" data-sched-page="${schedPage - 1}" ${schedPage === 1 ? 'disabled' : ''}>‹</button>`);
      for (let p = 1; p <= totalPages; p++) {
        pagBtns.push(`<button type="button" class="ad-page-btn ${p === schedPage ? 'active' : ''}" data-sched-page="${p}">${p}</button>`);
      }
      pagBtns.push(`<button type="button" class="ad-page-btn" data-sched-page="${schedPage + 1}" ${schedPage === totalPages ? 'disabled' : ''}>›</button>`);
    }
    document.getElementById('sched-pagination').innerHTML = pagBtns.join('');
    // Thẻ theo dõi sức chứa theo trải nghiệm
    const capMap = new Map();
    list.forEach(s => {
      if (!capMap.has(s.expId)) capMap.set(s.expId, { name: s.name, location: s.location, durationText: s.durationText, note: s.note, cap: 0, booked: 0 });
      const item = capMap.get(s.expId);
      item.cap += s.capacity;
      item.booked += s.booked;
    });
    document.getElementById('sched-cap-grid').innerHTML = Array.from(capMap.values()).slice(0, 4).map(g => {
      const rem = Math.max(0, g.cap - g.booked);
      const pct = g.cap ? Math.round((g.booked / g.cap) * 100) : 0;
      return `
      <div class="ad-cap-card">
        <div class="ad-card-head" style="margin-bottom:6px;">
          <div><strong style="font-size:0.94rem;">${g.name}</strong><p>${g.location}</p></div>
          <span class="ad-pill ${pct >= 85 ? 'warn' : 'ok'}">${pct >= 85 ? 'Sắp đầy' : 'Đang mở lịch'}</span>
        </div>
        <div class="ad-cap-metrics">
          <div><strong>${g.cap}</strong><span>Sức chứa tối đa</span></div>
          <div><strong>${String(g.booked).padStart(2, '0')}</strong><span>Đã đặt</span></div>
          <div><strong>${String(rem).padStart(2, '0')}</strong><span>Còn trống</span></div>
        </div>
        <div class="ad-bar-track"><div class="ad-bar-fill" style="width:${pct}%;"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-top:6px;"><span>Tỷ lệ lấp đầy</span><strong>${pct}%</strong></div>
        <div class="ad-cap-note">Thời lượng ${g.durationText} · ${g.note}</div>
      </div>`;
    }).join('');
  }
  // Sự kiện lọc, đổi tuần, tab, phân trang, xuất CSV
  document.getElementById('btn-sched-filter')?.addEventListener('click', () => { schedPage = 1; renderSchedulesManager(); });
  document.getElementById('sched-filter-search')?.addEventListener('input', () => { schedPage = 1; renderSchedulesManager(); });
  document.getElementById('sched-prev-week')?.addEventListener('click', () => { schedWeekStart.setDate(schedWeekStart.getDate() - 7); renderSchedulesManager(); });
  document.getElementById('sched-next-week')?.addEventListener('click', () => { schedWeekStart.setDate(schedWeekStart.getDate() + 7); renderSchedulesManager(); });
  document.getElementById('sched-today-btn')?.addEventListener('click', () => { schedWeekStart = new Date('2026-12-01T00:00:00'); renderSchedulesManager(); });
  document.getElementById('sched-status-tabs')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-sched-tab]');
    if (!btn) return;
    schedTab = btn.dataset.schedTab;
    schedPage = 1;
    renderSchedulesManager();
  });
  document.getElementById('sched-pagination')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-sched-page]');
    if (!btn || btn.disabled) return;
    schedPage = Number(btn.dataset.schedPage);
    renderSchedulesManager();
  });
  document.getElementById('btn-sched-export')?.addEventListener('click', () => {
    const rows = getFilteredShifts();
    const lines = ['Trải nghiệm,Danh mục,Địa điểm,Ngày,Khung giờ,Sức chứa,Đã đặt,Còn trống,Trạng thái'].concat(
      rows.map(s => `"${s.name}","${s.category}","${s.location}",${s.date},${s.start}-${s.end},${s.capacity},${s.booked},${Math.max(0, s.capacity - s.booked)},"${(SCHED_STATUS_META[s.status] || SCHED_STATUS_META.open).label}"`)
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'lich-va-suc-chua-netviet.csv';
    a.click();
  });
  // Modal Chỉnh sửa ca
  document.body.addEventListener('click', e => {
    const btn = e.target.closest('[data-edit-shift]');
    if (!btn) return;
    const s = adminShifts.find(x => x.id === Number(btn.dataset.editShift));
    if (!s) return;
    document.getElementById('sched-edit-id').value = s.id;
    document.getElementById('sched-edit-exp').value = s.name;
    document.getElementById('sched-edit-date').value = s.date;
    document.getElementById('sched-edit-start').value = s.start;
    document.getElementById('sched-edit-end').value = s.end;
    document.getElementById('sched-edit-cap').value = s.capacity;
    document.getElementById('sched-edit-booked').value = s.booked;
    document.getElementById('sched-edit-status').value = s.status === 'closed' ? 'closed' : 'open';
    showScheduleError('sched-edit-error');
    document.getElementById('sched-edit-modal').hidden = false;
  });
  ['btn-close-sched-modal', 'btn-cancel-sched-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => { document.getElementById('sched-edit-modal').hidden = true; });
  });
  document.getElementById('sched-edit-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const shiftId = Number(document.getElementById('sched-edit-id').value);
    const form = e.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const payload = {
      shift_date: document.getElementById('sched-edit-date').value,
      start_time: document.getElementById('sched-edit-start').value,
      end_time: document.getElementById('sched-edit-end').value,
      max_capacity: Number(document.getElementById('sched-edit-cap').value),
      status: document.getElementById('sched-edit-status').value
    };
    showScheduleError('sched-edit-error');
    if (submitButton) submitButton.disabled = true;
    try {
      await apiRequest(`/admin/schedules/shifts/${encodeURIComponent(shiftId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      document.getElementById('sched-edit-modal').hidden = true;
      await loadAdminSchedules();
    } catch (error) {
      showScheduleError('sched-edit-error', error.message || 'Không thể cập nhật ca trải nghiệm.');
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
  // Màn Thêm lịch mới + Live Preview (đọc danh sách trải nghiệm từ adminExps có sẵn)
  let createSchedSlots = [{ start: '08:00', end: '10:00' }, { start: '14:00', end: '16:00' }];
  function sessionLabel(t) {
    const h = Number((t || '08:00').split(':')[0]);
    return h < 12 ? 'Buổi sáng' : h < 18 ? 'Buổi chiều' : 'Buổi tối';
  }
  function updateSchedPreview() {
    const sel = document.getElementById('sched-form-exp');
    const opt = sel?.selectedOptions[0];
    if (opt) {
      document.getElementById('sched-form-loc').value = opt.dataset.location || '';
      document.getElementById('sched-prev-title').textContent = opt.textContent;
      document.getElementById('sched-prev-img').src = opt.dataset.img || 'images/pottery-main.jpg';
    }
    const sd = document.getElementById('sched-form-start').value;
    const ed = document.getElementById('sched-form-end').value;
    if (sd && ed) {
      const [sy, sm, sday] = sd.split('-');
      const [ey, em, eday] = ed.split('-');
      document.getElementById('sched-prev-dates').textContent = `${sday}/${sm} – ${eday}/${em}/${ey}`;
    }
    const daysText = Array.from(document.querySelectorAll('#sched-weekdays .ad-weekday-btn.active')).map(b => b.dataset.short).join(', ') || 'Chưa chọn';
    document.getElementById('sched-prev-days').textContent = daysText;
    document.getElementById('sched-prev-days-box').textContent = daysText;
    document.getElementById('sched-prev-slot-count').textContent = `${createSchedSlots.length} khung giờ`;
    document.getElementById('sched-prev-cap').textContent = `${document.getElementById('sched-form-max').value || 15} khách`;
    document.getElementById('sched-prev-break').textContent = `${document.getElementById('sched-form-break').value || 0} phút`;
    document.getElementById('sched-prev-slots-list').innerHTML = createSchedSlots.map(sl =>
      `<div style="display:flex;justify-content:space-between;"><strong>${sl.start} - ${sl.end}</strong><span style="color:var(--ad-muted);">${sessionLabel(sl.start)}</span></div>`
    ).join('');
  }
  function renderCreateSlots() {
    document.getElementById('sched-slots-container').innerHTML = createSchedSlots.map((sl, i) => `
    <div class="ad-slot-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Khung giờ ${String(i + 1).padStart(2, '0')}</strong>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="ad-pill warn">${sessionLabel(sl.start)}</span>
          ${createSchedSlots.length > 1 ? `<button type="button" class="ad-card-link" style="border:none;background:none;color:#c53b2f;cursor:pointer;" data-rm-slot="${i}">Xóa</button>` : ''}
        </div>
      </div>
      <div class="ad-form-grid-2">
        <div class="ad-field"><label>Giờ bắt đầu</label><input type="time" class="ad-input sched-slot-start" data-idx="${i}" value="${sl.start}" required></div>
        <div class="ad-field"><label>Giờ kết thúc</label><input type="time" class="ad-input sched-slot-end" data-idx="${i}" value="${sl.end}" required></div>
      </div>
    </div>`).join('');
    updateSchedPreview();
  }
  document.getElementById('btn-open-create-sched')?.addEventListener('click', async event => {
    const button = event.currentTarget;
    const expSelect = document.getElementById('sched-form-exp');
    button.disabled = true;
    expSelect.replaceChildren(new Option('Đang tải danh sách trải nghiệm...', ''));
    showScheduleError('sched-create-error');
    renderCreateSlots();
    openSection('schedule-create');
    try {
      const experiences = await loadScheduleExperienceOptions();
      expSelect.replaceChildren(new Option(
        experiences.length ? 'Chọn trải nghiệm' : 'Chưa có trải nghiệm để lên lịch',
        ''
      ));
      experiences.forEach(experience => {
        const option = new Option(experience.name, String(experience.id));
        option.dataset.location = experience.location;
        option.dataset.cat = experience.category;
        option.dataset.duration = experience.duration;
        option.dataset.img = experience.image;
        expSelect.add(option);
      });
      if (!experiences.length) {
        showScheduleError('sched-create-error', 'Không tìm thấy trải nghiệm nào để tạo lịch.');
      }
      updateSchedPreview();
    } catch (error) {
      expSelect.replaceChildren(new Option('Không tải được danh sách trải nghiệm', ''));
      showScheduleError(
        'sched-create-error',
        error.message || 'Không thể tải danh sách trải nghiệm để tạo lịch.'
      );
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('btn-back-sched-list')?.addEventListener('click', () => openSection('schedules'));
  document.getElementById('btn-cancel-create-sched')?.addEventListener('click', () => openSection('schedules'));
  document.getElementById('sched-weekdays')?.addEventListener('click', e => {
    const b = e.target.closest('.ad-weekday-btn');
    if (b) { b.classList.toggle('active'); updateSchedPreview(); }
  });
  document.getElementById('btn-add-sched-slot')?.addEventListener('click', () => {
    createSchedSlots.push({ start: '18:00', end: '20:00' });
    renderCreateSlots();
  });
  document.getElementById('sched-slots-container')?.addEventListener('click', e => {
    const b = e.target.closest('[data-rm-slot]');
    if (!b) return;
    createSchedSlots.splice(Number(b.dataset.rmSlot), 1);
    renderCreateSlots();
  });
  document.getElementById('sched-slots-container')?.addEventListener('input', e => {
    if (e.target.classList.contains('sched-slot-start')) { createSchedSlots[Number(e.target.dataset.idx)].start = e.target.value; updateSchedPreview(); }
    if (e.target.classList.contains('sched-slot-end')) { createSchedSlots[Number(e.target.dataset.idx)].end = e.target.value; updateSchedPreview(); }
  });
  ['sched-form-exp', 'sched-form-start', 'sched-form-end', 'sched-form-max', 'sched-form-break'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateSchedPreview);
    document.getElementById(id)?.addEventListener('change', updateSchedPreview);
  });
  document.querySelectorAll('input[name="sched-form-status"]').forEach(r => {
    r.addEventListener('change', () => {
      document.querySelectorAll('.ad-radio-card').forEach(c => c.classList.remove('selected'));
      r.closest('.ad-radio-card').classList.add('selected');
    });
  });
  document.getElementById('sched-create-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const weekdays = Array.from(document.querySelectorAll('#sched-weekdays .ad-weekday-btn.active'))
      .map(button => Number(button.dataset.day));
    if (!weekdays.length) {
      showScheduleError('sched-create-error', 'Vui lòng chọn ít nhất 1 ngày hoạt động trong tuần.');
      return;
    }
    const payload = {
      schedule_name: document.getElementById('sched-form-name').value.trim(),
      experience_id: Number(document.getElementById('sched-form-exp').value),
      description: document.getElementById('sched-form-desc').value.trim(),
      start_date: document.getElementById('sched-form-start').value,
      end_date: document.getElementById('sched-form-end').value,
      weekdays,
      excluded_dates: document.getElementById('sched-form-exclude').value.trim(),
      min_guests: Number(document.getElementById('sched-form-min').value),
      max_capacity: Number(document.getElementById('sched-form-max').value),
      break_minutes: Number(document.getElementById('sched-form-break').value),
      status: document.querySelector('input[name="sched-form-status"]:checked')?.value || 'active',
      slots: createSchedSlots.map(slot => ({ start_time: slot.start, end_time: slot.end }))
    };
    showScheduleError('sched-create-error');
    if (submitButton) submitButton.disabled = true;
    try {
      await apiRequest('/admin/schedules', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      openSection('schedules');
    } catch (error) {
      showScheduleError('sched-create-error', error.message || 'Không thể lưu lịch mới.');
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
  // Dữ liệu cũ chỉ phục vụ thẻ liên kết của module Thanh toán mô phỏng.
  const BOOKING_ADMIN_KEY = 'netviet_admin_bookings_v1';
  const DEFAULT_ADMIN_BOOKINGS = [
    {
      code: 'NV00128', createdDate: '2026-12-02', createdTime: '10:30', source: 'Website Nét Việt',
      customer: { name: 'Nguyễn Văn An', phone: '0900 000 128', email: 'nguyenvana@example.com', note: 'Khách muốn nhận hướng dẫn điểm tập trung trước khi trải nghiệm.' },
      region: 'Miền Bắc', status: 'pending', paymentStatus: 'paid', paymentMethod: 'MoMo', transactionCode: 'MOMO-DEMO-128',
      discountCode: 'NETVIET100', discountAmount: 100000, changeRequest: null,
      internalNote: 'Ưu tiên xác nhận sức chứa ca làm gốm trước 17h.',
      items: [
        { expId: 2, name: 'Làm gốm Bát Tràng', place: 'Bát Tràng, Hà Nội', img: 'images/pottery-main.jpg', date: '2026-12-10', slot: '09:00 - 11:00', guests: 2, guestLabel: '2 người lớn', unitPrice: 300000, bookedInSlot: 8, capInSlot: 10, status: 'pending', attended: false },
        { expId: 1, name: 'Múa rối nước truyền thống', place: 'Nhà hát Múa rối Thăng Long, Hà Nội', img: 'images/tranhdongho-1.jpg', date: '2026-12-11', slot: '19:00 - 20:00', guests: 2, guestLabel: '2 người lớn', unitPrice: 160000, bookedInSlot: 12, capInSlot: 20, status: 'confirmed', attended: false }
      ],
      history: [
        { title: 'Chờ nhân viên xác nhận trải nghiệm', actor: 'Hệ thống', time: '2026-12-02 10:35' },
        { title: 'Thanh toán thành công qua MoMo', actor: 'Cổng thanh toán', time: '2026-12-02 10:32' },
        { title: 'Khách hàng tạo booking', actor: 'Website Nét Việt', time: '2026-12-02 10:30' }
      ]
    },
    {
      code: 'NV00127', createdDate: '2026-12-02', createdTime: '09:15', source: 'Website Nét Việt',
      customer: { name: 'Trần Thị Bình', phone: '0900 000 127', email: 'tranthibinh@example.com', note: '' },
      region: 'Miền Trung', status: 'confirmed', paymentStatus: 'paid', paymentMethod: 'VNPay', transactionCode: 'VNP-DEMO-127',
      discountCode: '', discountAmount: 0, changeRequest: null, internalNote: '',
      items: [{ expId: 5, name: 'Lớp học ẩm thực Huế', place: 'TP. Huế', img: 'images/nauanhue-4.jpg', date: '2026-12-12', slot: '14:00 - 17:00', guests: 2, guestLabel: '2 người lớn', unitPrice: 450000, bookedInSlot: 6, capInSlot: 12, status: 'confirmed', attended: false }],
      history: [{ title: 'Admin xác nhận booking', actor: 'Admin', time: '2026-12-02 09:20' }]
    },
    {
      code: 'NV00126', createdDate: '2026-12-01', createdTime: '16:10', source: 'Website Nét Việt',
      customer: { name: 'Lê Văn Cường', phone: '0900 000 126', email: 'levancuong@example.com', note: 'Hủy do thay đổi lịch bay.' },
      region: 'Miền Trung', status: 'cancelled', paymentStatus: 'refunded', paymentMethod: 'MoMo', transactionCode: 'MOMO-DEMO-126',
      discountCode: '', discountAmount: 0, changeRequest: null, internalNote: 'Đã hoàn tiền qua MoMo.',
      items: [{ expId: 7, name: 'Làm đèn lồng Hội An', place: 'Hội An, Quảng Nam', img: 'images/related-1.jpg', date: '2026-12-05', slot: '08:30 - 10:30', guests: 2, guestLabel: '2 người lớn', unitPrice: 250000, bookedInSlot: 8, capInSlot: 10, status: 'cancelled', attended: false }],
      history: [{ title: 'Đã hủy booking & hoàn tiền', actor: 'Admin', time: '2026-12-01 17:00' }]
    },
    {
      code: 'NV00124', createdDate: '2026-11-30', createdTime: '14:20', source: 'Website Nét Việt',
      customer: { name: 'Hoàng Minh Nghi', phone: '0900 000 124', email: 'hoangminhnghi@example.com', note: '' },
      region: 'Miền Bắc', status: 'confirmed', paymentStatus: 'unpaid', paymentMethod: 'Chuyển khoản', transactionCode: '',
      discountCode: '', discountAmount: 0, changeRequest: null, internalNote: '',
      items: [{ expId: 4, name: 'Dệt thổ cẩm Sapa', place: 'Sa Pa, Lào Cai', img: 'images/about-heritage.jpg', date: '2026-12-14', slot: '08:00 - 11:00', guests: 2, guestLabel: '2 người lớn', unitPrice: 395000, bookedInSlot: 10, capInSlot: 15, status: 'confirmed', attended: false }],
      history: [{ title: 'Khách hàng tạo booking', actor: 'Website Nét Việt', time: '2026-11-30 14:20' }]
    },
    {
      code: 'NV00123', createdDate: '2026-11-30', createdTime: '11:05', source: 'Website Nét Việt',
      customer: { name: 'Đỗ Mỹ Hạnh', phone: '0900 000 123', email: 'domyhanh@example.com', note: '' },
      region: 'Miền Bắc', status: 'pending', paymentStatus: 'unpaid', paymentMethod: 'Tiền mặt', transactionCode: '',
      discountCode: '', discountAmount: 0, changeRequest: null, internalNote: '',
      items: [{ expId: 1, name: 'Múa rối nước truyền thống', place: 'Hoàn Kiếm, Hà Nội', img: 'images/tranhdongho-1.jpg', date: '2026-12-17', slot: '19:00 - 20:00', guests: 2, guestLabel: '2 người lớn', unitPrice: 210000, bookedInSlot: 9, capInSlot: 20, status: 'pending', attended: false }],
      history: [{ title: 'Khách hàng tạo booking', actor: 'Website Nét Việt', time: '2026-11-30 11:05' }]
    },
    {
      code: 'NV00122', createdDate: '2026-11-29', createdTime: '15:40', source: 'Website Nét Việt',
      customer: { name: 'Vũ Thu Hà', phone: '0900 000 122', email: 'vuthuha@example.com', note: 'Xin dời sang cuối tuần sau.' },
      region: 'Miền Bắc', status: 'confirmed', paymentStatus: 'paid', paymentMethod: 'MoMo', transactionCode: 'MOMO-DEMO-122',
      discountCode: '', discountAmount: 0, changeRequest: 'Khách yêu cầu đổi lịch sang ngày 20/12/2026 (09:00 - 11:00).', internalNote: '',
      items: [{ expId: 2, name: 'Làm gốm Bát Tràng', place: 'Bát Tràng, Hà Nội', img: 'images/pottery-main.jpg', date: '2026-12-16', slot: '09:00 - 11:00', guests: 3, guestLabel: '3 người lớn', unitPrice: 300000, bookedInSlot: 8, capInSlot: 15, status: 'confirmed', attended: false }],
      history: [{ title: 'Khách gửi yêu cầu đổi lịch', actor: 'Website Nét Việt', time: '2026-11-30 08:15' }]
    },
    {
      code: 'NV00121', createdDate: '2026-11-29', createdTime: '10:00', source: 'Website Nét Việt',
      customer: { name: 'Bùi Văn Khoa', phone: '0900 000 121', email: 'buivankhoa@example.com', note: '' },
      region: 'Miền Trung', status: 'pending', paymentStatus: 'failed', paymentMethod: 'VNPay', transactionCode: 'VNP-ERR-121',
      discountCode: '', discountAmount: 0, changeRequest: 'Khách yêu cầu hủy do thanh toán lỗi.', internalNote: '',
      items: [{ expId: 7, name: 'Làm đèn lồng Hội An', place: 'Hội An, Quảng Nam', img: 'images/related-1.jpg', date: '2026-12-18', slot: '10:00 - 12:00', guests: 2, guestLabel: '2 người lớn', unitPrice: 250000, bookedInSlot: 6, capInSlot: 12, status: 'pending', attended: false }],
      history: [{ title: 'Thanh toán VNPay thất bại', actor: 'Cổng thanh toán', time: '2026-11-29 10:02' }]
    },
    {
      code: 'NV00120', createdDate: '2026-11-28', createdTime: '13:30', source: 'Website Nét Việt',
      customer: { name: 'Ngô Mai Anh', phone: '0900 000 120', email: 'ngomaianh@example.com', note: '' },
      region: 'Miền Trung', status: 'completed', paymentStatus: 'paid', paymentMethod: 'MoMo', transactionCode: 'MOMO-DEMO-120',
      discountCode: '', discountAmount: 0, changeRequest: null, internalNote: '',
      items: [{ expId: 5, name: 'Lớp học ẩm thực Huế', place: 'TP. Huế', img: 'images/nauanhue-4.jpg', date: '2026-11-30', slot: '08:30 - 11:30', guests: 1, guestLabel: '1 người lớn', unitPrice: 450000, bookedInSlot: 7, capInSlot: 12, status: 'completed', attended: true }],
      history: [{ title: 'Trải nghiệm đã hoàn thành', actor: 'Admin', time: '2026-11-30 12:00' }]
    }
  ];
  let adminBookings = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(BOOKING_ADMIN_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) { }
    return JSON.parse(JSON.stringify(DEFAULT_ADMIN_BOOKINGS));
  })();

  /* ===== QUẢN LÝ BOOKING & CHI TIẾT BOOKING ===== */
  const BK_STATUS_META = {
    pending: { label: 'Chờ xác nhận', cls: 'warn' },
    confirmed: { label: 'Đã xác nhận', cls: 'ok' },
    completed: { label: 'Hoàn thành', cls: 'ok' },
    cancelled: { label: 'Đã hủy', cls: 'danger' }
  };
  const PAY_STATUS_META = {
    paid: { label: 'Đã thanh toán', cls: 'ok' },
    unpaid: { label: 'Chưa thanh toán', cls: 'warn' },
    refunded: { label: 'Đã hoàn tiền', cls: '' },
    failed: { label: 'Thanh toán lỗi', cls: 'danger' }
  };
  function fmtDateVi(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }
  function initials(name) {
    const parts = String(name || 'NV').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
  }
  const bkNode = id => document.getElementById('bk-' + id);
  const bkButton = id => document.getElementById('btn-bk-' + id);
  const bookingsPath = '/admin/bookings';
  let bkActiveTab = 'all', bkPage = 1, bkRows = [], bkDetail = null;
  let listVersion = 0, detailVersion = 0, searchTimer, bookingSaving = false;
  const bkId = value => Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
  const bkText = value => value == null || value === '' ? '—' : String(value);
  const bkEscape = value => bkText(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const bkDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) ? fmtDateVi(value) : '—';
  const bkMoney = value => Number.isFinite(value) ? value.toLocaleString('vi-VN') + 'đ' : '—';
  const bkMeta = (map, key) => Object.hasOwn(map, key) ? map[key] : { label: '—', cls: '' };
  const bkError = error => error instanceof TypeError || error instanceof SyntaxError
    ? 'Không xác định được kết quả. Kiểm tra kết nối và tải lại dữ liệu trước khi thử lại.'
    : error.message;

  async function bookingRequest(path, method = 'GET', body) {
    const token = getAuthToken();
    if (!token) throw new Error('Vui lòng đăng nhập bằng tài khoản quản trị.');
    const result = await apiRequest(path, {
      method, cache: 'no-store', body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (token !== getAuthToken()) throw new Error('Phiên đăng nhập đã thay đổi.');
    if (result?.success !== true || result.data == null) throw new Error(result?.message || 'Phản hồi không hợp lệ.');
    if (method !== 'GET' && !bkId(result.data.booking_id)) {
      throw new Error('Chưa xác minh được kết quả. Tải lại booking trước khi thử lại.');
    }
    return result;
  }

  // Chỉ dùng bản ánh xạ đã escape cho các mẫu HTML. Form và clipboard lấy dữ liệu gốc.
  function bookingImage(path) {
    const src = String(path || '');
    if (/^\/?uploads\//.test(src)) return apiAssetUrl(src);
    if (/^(?:\/?images\/|https?:\/\/)/i.test(src)) return src;
    return '';
  }

  function bookingView(row) {
    const c = row.customer || {};
    return {
      id: bkId(row.booking_id), code: bkEscape(row.booking_code), region: bkEscape(row.region),
      createdDate: bkEscape(row.created_date), createdTime: bkEscape(row.created_time),
      source: bkEscape(row.source), status: row.booking_status, paymentStatus: row.payment_status,
      paymentMethod: bkEscape(row.payment_method), transactionCode: bkEscape(row.transaction_code),
      discountCode: row.discount_code && bkEscape(row.discount_code), discountAmount: row.discount_amount,
      changeRequest: row.change_request && bkEscape(row.change_request),
      customer: { name: bkEscape(c.full_name), phone: bkEscape(c.phone), email: bkEscape(c.email),
        note: bkEscape(c.note), avatar: bkEscape(initials(bkText(c.full_name))) },
      history: (row.history || []).map(h => ({
        title: bkEscape(h.action_title), actor: bkEscape(h.actor_name), time: bkEscape(h.created_at)
      })),
      items: (row.items || []).map(it => ({
        id: bkId(it.booking_detail_id), status: it.item_status, attended: it.attended,
        img: bookingImage(it.image_url), name: bkEscape(it.experience_name), place: bkEscape(it.location),
        date: bkEscape(it.experience_date), slot: bkEscape(it.slot),
        guestLabel: bkEscape(it.quantity) + ' × ' + bkEscape(it.price_label || it.age_group),
        unitPrice: it.unit_price, subtotal: it.subtotal, bookedInSlot: it.booked_in_slot,
        capInSlot: it.cap_in_slot, available: it.available_in_slot, capacityNote: bkEscape(it.capacity_note)
      }))
    };
  }

  const bkFilters = {
    search: 'search', experience_date: 'date', experience_id: 'exp-filter', payment_status: 'pay-filter',
    created_from: 'created-from', created_to: 'created-to', region: 'region-filter',
    status: 'status-filter', sort: 'sort', limit: 'page-size'
  };
  function bookingQuery() {
    const query = new URLSearchParams({ tab: bkActiveTab, page: bkPage });
    for (const [key, id] of Object.entries(bkFilters)) {
      const value = bkNode(id).value.trim();
      if (value && !(key === 'experience_id' && value === 'all')) query.set(key, value);
    }
    if (query.has('created_from') && query.has('created_to') && query.get('created_from') > query.get('created_to')) {
      throw new Error('Ngày tạo bắt đầu phải trước hoặc bằng ngày kết thúc.');
    }
    return query;
  }

  function bookingListState(message) {
    bkRows = [];
    for (const id of ['kpi-grid','pagination','range-info','att-pending-count','att-change-count']) {
      bkNode(id).replaceChildren();
    }
    bkNode('list-title').textContent = 'Danh sách booking';
    bkNode('select-all').checked = false;
    bkNode('table-body').innerHTML = `<tr><td colspan="10" role="status">${bkEscape(message)}</td></tr>`;
    bkNode('tabs').querySelectorAll('button').forEach(btn => {
      btn.textContent = btn.dataset.label;
      btn.classList.toggle('active', btn.dataset.bkTab === bkActiveTab);
    });
  }

  async function renderBookingsManager() {
    clearTimeout(searchTimer);
    const version = ++listVersion;
    bookingListState('Đang tải booking…');
    loadBookingCatalog();
    try {
      const query = bookingQuery();
      const { data } = await bookingRequest(bookingsPath + '?' + query);
      if (version !== listVersion) return;
      const p = data.pagination;
      if (!Array.isArray(data.items) || ![p?.page,p?.limit,p?.total_pages].every(bkId) ||
          !Number.isSafeInteger(p.total) || p.total < 0 || data.items.some(row => !bkId(row.booking_id))) {
        throw new Error('Danh sách booking không hợp lệ.');
      }
      if (!data.items.length && p.total > 0 && bkPage > p.total_pages) {
        bkPage = p.total_pages;
        return renderBookingsManager();
      }
      bkPage = p.page;
      bkRows = data.items;
      renderBookingRows(data);
    } catch (error) {
      if (version === listVersion) bookingListState(bkError(error));
    }
  }

  function renderBookingRows({ kpis = {}, counts = {}, pagination: p, items: paged }) {
    const totalCount = bkEscape(kpis?.total_bookings), pendingCount = bkEscape(kpis?.pending_bookings);
    const upcomingCount = bkEscape(kpis?.upcoming_bookings), changeCount = bkEscape(kpis?.change_requests);
    document.getElementById('bk-kpi-grid').innerHTML = `
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-rectangle-list"></i></span>Tổng booking</div><div class="ad-kpi-value">${totalCount}</div><div class="ad-kpi-sub">Toàn bộ booking</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-clock"></i></span>Chờ xác nhận</div><div class="ad-kpi-value">${pendingCount}</div><div class="ad-kpi-sub">Cần kiểm tra và xác nhận</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-calendar-check"></i></span>Booking sắp diễn ra</div><div class="ad-kpi-value">${upcomingCount}</div><div class="ad-kpi-sub">Chờ xác nhận và đã xác nhận</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon" style="background:#fdeeee;color:#c53b2f;"><i class="fa-solid fa-triangle-exclamation"></i></span>Yêu cầu đổi/hủy</div><div class="ad-kpi-value">${changeCount}</div><div class="ad-kpi-sub">Đang chờ xử lý</div></article>
  `;
    document.getElementById('bk-att-pending-count').textContent = `${pendingCount} booking →`;
    document.getElementById('bk-att-change-count').textContent = `${changeCount} yêu cầu →`;
    const labels = { all: 'Tất cả', pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận',
      completed: 'Hoàn thành', cancelled: 'Đã hủy', change_request: 'Yêu cầu đổi/hủy' };
    bkNode('tabs').innerHTML = Object.entries(labels).map(([key, label]) => `
      <button type="button" class="ad-pill-tab ${bkActiveTab === key ? 'active' : ''}"
        data-bk-tab="${key}" data-label="${label}">${label} (${bkEscape(counts?.[key])})</button>`).join('');
    bkNode('list-title').textContent = `${labels[bkActiveTab]} (${p.total})`;
    const start = (p.page - 1) * p.limit;
    const totalPages = p.total_pages;
    bkNode('table-body').innerHTML = paged.length ? paged.map(row => {
      const b = bookingView(row);
      const first = b.items[0] || { name: '—', place: '—', slot: '—' };
      const more = b.items.length > 1 ? '+' + (b.items.length - 1) + ' dòng khác' : first.place;
      const totalGuests = bkEscape(row.total_guests), total = row.total_amount;
      const sm = bkMeta(BK_STATUS_META, b.status), pm = bkMeta(PAY_STATUS_META, b.paymentStatus);
      return `
      <tr>
        <td><input type="checkbox" class="bk-row-check" value="${b.id}"></td>
        <td><button type="button" class="ad-card-link" style="border:none;background:none;padding:0;cursor:pointer;" data-open-bk="${b.id}">${b.code}</button><small style="display:block;color:var(--ad-muted);">${bkDate(b.createdDate)} · ${b.createdTime}<br>${b.source}</small></td>
        <td><div class="ad-bk-cust"><span class="ad-bk-avatar">${b.customer.avatar}</span><div><strong>${b.customer.name}</strong><small style="display:block;color:var(--ad-muted);">${b.customer.phone}</small></div></div></td>
        <td><div class="ad-top-exp">${first.img ? `<img src="${bkEscape(first.img)}" alt="">` : ''}<div><strong>${first.name}</strong><small style="display:block;color:var(--ad-muted);font-weight:400;">${more} · ${b.region}</small></div></div></td>
        <td><strong>${bkDate(first.date)}</strong><small style="display:block;color:var(--ad-muted);">${first.slot}</small></td>
        <td><strong>${totalGuests} lượt</strong><small style="display:block;color:var(--ad-muted);">${b.items.length} trải nghiệm</small></td>
        <td><strong>${bkMoney(total)}</strong></td>
        <td><span class="ad-pill ${sm.cls}">${sm.label}</span>${b.changeRequest ? '<small style="display:block;color:#c53b2f;font-size:0.7rem;margin-top:3px;">Yêu cầu đổi/hủy</small>' : ''}</td>
        <td><span class="ad-pill ${pm.cls}">${pm.label}</span></td>
        <td style="white-space:nowrap;">
          <button type="button" class="ad-top-icon" title="Xem chi tiết" data-open-bk="${b.id}"><i class="fa-regular fa-eye"></i></button>
          ${b.status === 'pending' ? `<button type="button" class="ad-top-icon" title="Xác nhận nhanh" data-quick-confirm="${b.id}"><i class="fa-solid fa-check"></i></button>` : ''}
          ${b.status === 'confirmed' ? `<button type="button" class="ad-top-icon" title="Hoàn thành booking" data-quick-complete="${b.id}"><i class="fa-solid fa-flag-checkered"></i></button>` : ''}
        </td>
      </tr>`;
    }).join('') : '<tr><td colspan="10" style="text-align:center;color:var(--ad-muted);padding:22px;">Không có booking phù hợp bộ lọc.</td></tr>';
    document.getElementById('bk-range-info').textContent = `Hiển thị ${p.total ? start + 1 : 0}–${start + paged.length} trên ${p.total} booking`;
    const pagBtns = [];
    if (totalPages > 1) {
      pagBtns.push(`<button type="button" class="ad-page-btn" data-bk-page="${bkPage - 1}" ${bkPage === 1 ? 'disabled' : ''}>‹</button>`);
      for (let p = 1; p <= totalPages; p++) {
        pagBtns.push(`<button type="button" class="ad-page-btn ${p === bkPage ? 'active' : ''}" data-bk-page="${p}">${p}</button>`);
      }
      pagBtns.push(`<button type="button" class="ad-page-btn" data-bk-page="${bkPage + 1}" ${bkPage === totalPages ? 'disabled' : ''}>›</button>`);
    }
    document.getElementById('bk-pagination').innerHTML = pagBtns.join('');
  }
  const bkDetailFields = ['breadcrumb','hero','items-count','items-list','customer','payment','timeline','request-box'];
  async function openBookingDetail(key, refresh = false) {
    const version = ++detailVersion;
    const draft = refresh && bkDetail && bkNode('det-note').value !== (bkDetail.internal_note || '')
      ? bkNode('det-note').value : null;
    bkDetail = null;
    bkNode('resched-modal').hidden = true;
    for (const field of bkDetailFields) bkNode('det-' + field).replaceChildren();
    bkNode('det-note').value = '';
    bkNode('det-note').readOnly = true;
    bkNode('det-hero').textContent = 'Đang tải chi tiết booking…';
    if (!refresh) openSection('booking-detail');
    try {
      let id = bkId(key);
      // Liên kết từ Thanh toán chỉ mang mã hiển thị.
      if (!id && key) {
        const match = await findBooking(new URLSearchParams({search:key}), r => r.booking_code === key);
        id = bkId(match?.booking_id);
      }
      if (!id) throw new Error('Không tìm thấy booking tương ứng.');
      const {data} = await bookingRequest(bookingsPath + '/' + id);
      if (version !== detailVersion || bkDetailSection.hidden) return;
      if (Number(data.booking_id) !== id || !Array.isArray(data.items)) throw new Error('Chi tiết booking không hợp lệ.');
      renderBookingDetail(data);
      bkDetail = data;
      bkNode('det-note').readOnly = false;
      bkNode('det-note').value = draft ?? data.internal_note ?? '';
    } catch (error) {
      if (version !== detailVersion) return;
      bkNode('det-hero').textContent = bkError(error);
      if (draft != null) bkNode('det-note').value = draft;
    }
  }

  function renderBookingDetail(row) {
    const bk = bookingView(row);
    const total = row.total_amount, subtotal = row.subtotal_amount, totalGuests = bkEscape(row.total_guests);
    const sm = bkMeta(BK_STATUS_META, bk.status), pm = bkMeta(PAY_STATUS_META, bk.paymentStatus);
    document.getElementById('bk-det-breadcrumb').textContent = `#${bkText(row.booking_code)}`;
    document.getElementById('bk-det-hero').innerHTML = `
    <div class="ad-bk-hero">
      <div>
        <span style="font-size:0.7rem; font-weight:800; color:var(--ad-gold);">THÔNG TIN ĐẶT CHỖ</span>
        <div style="display:flex; align-items:center; gap:10px; margin:4px 0;">
          <h2 style="font-family:'Playfair Display',serif; font-size:1.5rem; margin:0;">Booking #${bk.code}</h2>
          <span class="ad-pill ${sm.cls}">${sm.label}</span>
        </div>
        <small style="color:var(--ad-muted);">Tạo ngày ${bkDate(bk.createdDate)} · ${bk.createdTime} · Nguồn: ${bk.source}</small>
      </div>
      <div class="ad-bk-hero-metrics">
        <div><small>Trải nghiệm</small><strong>${bk.items.length}</strong></div>
        <div><small>Lượt khách</small><strong>${totalGuests}</strong></div>
        <div><small>Tổng thanh toán</small><strong>${bkMoney(total)}</strong></div>
      </div>
    </div>`;
    document.getElementById('bk-det-items-count').textContent = `${bk.items.length} trải nghiệm`;
    document.getElementById('bk-det-items-list').innerHTML = bk.items.map(it => {
      const ism = bkMeta(BK_STATUS_META, it.status);
      const pct = Number.isFinite(it.bookedInSlot) && Number.isFinite(it.capInSlot) && it.capInSlot > 0
        ? Math.min(100, Math.round(it.bookedInSlot * 100 / it.capInSlot)) : null;
      return `
      <div class="ad-bk-item-card">
        <div class="ad-bk-item-top">
          <div class="ad-bk-item-main">
            ${it.img ? `<img class="ad-bk-item-img" src="${bkEscape(it.img)}" alt="">` : ''}
            <div>
              <strong style="font-size:0.96rem;">${it.name}</strong>
              <small style="display:block;color:var(--ad-muted);margin:2px 0 8px;">📍 ${it.place}</small>
              <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:0.78rem;color:var(--ad-muted);">
                <span>📅 ${bkDate(it.date)}</span>
                <span>🕒 ${it.slot}</span>
                <span>👥 ${it.guestLabel}</span>
              </div>
              <div style="margin-top:6px;font-size:0.8rem;">
                Đơn giá: <strong>${bkMoney(it.unitPrice)}</strong> · Thành tiền: <strong>${bkMoney(it.subtotal)}</strong>
              </div>
            </div>
          </div>
          <span class="ad-pill ${ism.cls}">${ism.label}</span>
        </div>
        <div class="ad-bk-item-capbox">
          <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:5px;">
            <span>Sức chứa ca: <strong>${bkEscape(it.bookedInSlot)}/${bkEscape(it.capInSlot)} chỗ đã đặt</strong></span>
            <span style="color:var(--ad-green);font-weight:700;">Khả dụng: ${bkEscape(it.available)} chỗ</span>
          </div>
          ${pct == null ? it.capacityNote : `<div class="ad-bar-track"><div class="ad-bar-fill" style="width:${pct}%;"></div></div>`}
        </div>
        <div class="ad-bk-item-actions">
          <span style="font-size:0.78rem;color:var(--ad-muted);">Tham gia: <strong>${it.attended == null ? '—' : it.attended ? 'Đã tham gia' : 'Chưa ghi nhận'}</strong></span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-item-resched="${it.id}">Đổi lịch</button>
            ${it.status !== 'cancelled' ? `<button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;color:#c53b2f;border-color:#efc6c1;" data-item-cancel="${it.id}">Hủy trải nghiệm này</button>` : ''}
            <button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-jump="schedules">Xem lịch &amp; sức chứa</button>
            <button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-item-attend="${it.id}">${it.attended ? 'Bỏ ghi nhận' : 'Ghi nhận tham gia'}</button>
          </div>
        </div>
      </div>`;
    }).join('') || 'Chưa có trải nghiệm.';
    document.getElementById('bk-det-customer').innerHTML = `
    <div class="ad-bk-cust-box">
      <span class="ad-bk-avatar" style="width:40px;height:40px;">${bk.customer.avatar}</span>
      <div><strong>${bk.customer.name}</strong><small style="display:block;color:var(--ad-muted);">Người đại diện đặt booking</small></div>
    </div>
    <div class="ad-form-grid-2" style="margin-bottom:12px;">
      <div><small style="color:var(--ad-muted);display:block;">Họ và tên</small><strong>${bk.customer.name}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Số điện thoại</small><strong>${bk.customer.phone}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Email</small><strong>${bk.customer.email}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Nguồn booking</small><strong>${bk.source}</strong></div>
    </div>
    <div style="background:#f7faf8;border:1px solid var(--ad-line);border-radius:10px;padding:10px 12px;">
      <small style="color:var(--ad-muted);display:block;margin-bottom:3px;">Ghi chú từ khách</small>
      <span style="font-size:0.84rem;">${bk.customer.note || 'Không có ghi chú.'}</span>
    </div>`;
    document.getElementById('bk-det-payment').innerHTML = `
    <div class="ad-card-head">
      <div><span style="font-size:0.7rem;font-weight:800;color:var(--ad-gold);">03 · THANH TOÁN</span><h2>Tóm tắt thanh toán</h2></div>
      <span class="ad-pill ${pm.cls}">${pm.label}</span>
    </div>
    <div class="ad-bk-pay-grid">
      <div>
        <div class="ad-kv-row"><span>Tạm tính các trải nghiệm</span><strong>${bkMoney(subtotal)}</strong></div>
        <div class="ad-kv-row"><span>Giảm giá ${bk.discountCode ? `<span class="ad-pill warn">${bk.discountCode}</span>` : ''}</span><strong>${bkMoney(bk.discountAmount)}</strong></div>
        <div class="ad-kv-row"><strong style="font-size:0.95rem;">Tổng thanh toán</strong><strong style="font-size:1.1rem;color:var(--ad-green);">${bkMoney(total)}</strong></div>
      </div>
      <div style="background:#f7faf8;border:1px solid var(--ad-line);border-radius:11px;padding:12px 14px;">
        <div class="ad-kv-row"><span>Phương thức</span><strong>${bk.paymentMethod}</strong></div>
        <div class="ad-kv-row"><span>Mã giao dịch</span><strong>${bk.transactionCode || 'Chưa phát sinh'}</strong></div>
        <small style="display:block;color:var(--ad-muted);margin:8px 0 10px;">Thanh toán/hoàn tiền được thực hiện ở module Thanh toán; trang này chỉ theo dõi trạng thái.</small>
        <button type="button" class="ad-btn-outline" style="width:100%;" data-jump="payments">Xem giao dịch liên quan</button>
      </div>
    </div>`;
    document.getElementById('bk-det-timeline').innerHTML = bk.history.map(h => `
    <div class="ad-bk-tl-item">
      <div><strong>${h.title}</strong><small>${h.actor}</small></div>
      <span class="ad-bk-tl-time">${h.time}</span>
    </div>`).join('') || 'Chưa có lịch sử.';
    document.getElementById('bk-det-request-box').innerHTML = bk.changeRequest
      ? `<p style="font-size:0.82rem;color:#c53b2f;margin:0 0 10px;">${bk.changeRequest}</p>
       <button type="button" class="ad-btn-outline" id="btn-bk-resolve-req" style="width:100%;">Đánh dấu đã xử lý yêu cầu</button>`
      : `<p style="font-size:0.8rem;color:var(--ad-muted);margin:0;">Không có yêu cầu đổi lịch hoặc hủy đang chờ xử lý.</p>`;
    const confirmBtn = document.getElementById('btn-bk-confirm');
    if (confirmBtn) {
      let completeBtn = document.getElementById('btn-bk-complete');
      if (!completeBtn) {
        completeBtn = document.createElement('button');
        completeBtn.type = 'button';
        completeBtn.id = 'btn-bk-complete';
        completeBtn.className = 'ad-btn-primary';
        completeBtn.textContent = 'Hoàn thành booking';
        confirmBtn.insertAdjacentElement('afterend', completeBtn);
      }
      confirmBtn.hidden = row.booking_status !== 'pending';
      completeBtn.hidden = !['pending', 'confirmed'].includes(row.booking_status);
    }
  }


  function changeBookingFilters(tab = bkActiveTab) {
    bkActiveTab = tab;
    bkPage = 1;
    renderBookingsManager();
  }
  for (const id of Object.values(bkFilters)) {
    if (id !== 'search') bkNode(id).addEventListener('change', () => changeBookingFilters());
  }
  bkNode('search').addEventListener('input', () => {
    clearTimeout(searchTimer);
    listVersion++;
    bkPage = 1;
    bookingListState('Đang tìm booking…');
    searchTimer = setTimeout(renderBookingsManager, 350);
  });
  bkNode('clear-filter').addEventListener('click', () => {
    for (const id of Object.values(bkFilters)) {
      const control = bkNode(id);
      if (control.tagName === 'SELECT') control.selectedIndex = 0;
      else control.value = '';
    }
    changeBookingFilters('all');
  });
  bkButton('refresh').addEventListener('click', renderBookingsManager);
  bkNode('tabs').addEventListener('click', e => {
    const btn = e.target.closest('[data-bk-tab]');
    if (btn) changeBookingFilters(btn.dataset.bkTab);
  });
  bkNode('pagination').addEventListener('click', e => {
    const btn = e.target.closest('[data-bk-page]');
    if (!btn || btn.disabled) return;
    bkPage = Number(btn.dataset.bkPage);
    renderBookingsManager();
  });
  bkNode('att-pending').onclick = () => changeBookingFilters('pending');
  bkNode('att-change').onclick = () => changeBookingFilters('change_request');
  bkNode('att-pay').onclick = () => {
    bkNode('pay-filter').value = 'unpaid';
    changeBookingFilters('all');
  };
  bkNode('select-all').onchange = e => {
    bkSection.querySelectorAll('.bk-row-check').forEach(box => { box.checked = e.target.checked; });
  };

  // Duyệt các trang khi xuất toàn bộ kết quả hoặc tìm booking theo mã từ module khác.
  async function* bookingPages(query) {
    query.set('limit', '50');
    for (let page = 1; ; page++) {
      query.set('page', page);
      const { data } = await bookingRequest(bookingsPath + '?' + query);
      if (data.pagination?.page !== page || !bkId(data.pagination.total_pages)) {
        throw new Error('Danh sách đã thay đổi. Vui lòng tải lại.');
      }
      yield data.items;
      if (page >= data.pagination.total_pages) break;
    }
  }
  async function findBooking(query, predicate) {
    for await (const rows of bookingPages(query)) {
      const match = rows.find(predicate);
      if (match) return match;
    }
  }
  bkButton('sample-multi').onclick = async function () {
    this.disabled = true;
    const version = listVersion;
    try {
      const row = await findBooking(bookingQuery(), b => b.items?.length > 1);
      if (version !== listVersion || bkSection.hidden) return;
      if (row) openBookingDetail(row.booking_id);
      else alert('Không có booking nhiều dòng trong kết quả lọc.');
    } catch (error) { alert(bkError(error)); }
    finally { this.disabled = false; }
  };
  bkButton('export').onclick = async function () {
    this.disabled = true;
    try {
      const selected = new Set(Array.from(bkSection.querySelectorAll('.bk-row-check:checked'), el => el.value));
      const rows = bkRows.filter(row => selected.has(String(row.booking_id)));
      if (!selected.size) {
        for await (const page of bookingPages(bookingQuery())) rows.push(...page);
      }
      if (!rows.length) return alert('Không có booking để xuất.');
      const cell = v => '"' + String(v ?? '').replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"', '""') + '"';
      const lines = ['Ma,Ngay dat,Khach hang,SDT,Trang thai,Thanh toan,Tong tien'];
      for (const b of rows) {
        lines.push([b.booking_code,b.created_date,b.customer?.full_name,b.customer?.phone,
          bkMeta(BK_STATUS_META,b.booking_status).label,bkMeta(PAY_STATUS_META,b.payment_status).label,
          b.total_amount].map(cell).join(','));
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' }));
      a.download = 'danh-sach-booking-netviet.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (error) { alert(bkError(error)); }
    finally { this.disabled = false; }
  };

  // Không thử lại lệnh ghi. Chỉ đọc lại sau khi máy chủ xác nhận thành công.
  async function saveBooking(button, path, method, body, modal) {
    if (bookingSaving) return;
    bookingSaving = true;
    const controls = modal ? Array.from(modal.querySelectorAll('input, select, button')) : [button];
    if (button === bkButton('save-note')) controls.push(bkNode('det-note'));
    const enabled = controls.filter(c => !c.disabled);
    enabled.forEach(c => { c.disabled = true; });
    const current = bkDetail;
    try {
      const result = await bookingRequest(path, method, body);
      if (modal) modal.hidden = true;
      let message = result.message || 'Đã lưu thay đổi.';
      if (path.endsWith('/resend-confirmation')) {
        message = result.data.email_sent === true ? 'Đã gửi lại email xác nhận.'
          : result.data.email_sent === false ? 'Đã ghi nhận yêu cầu. Email chưa được gửi.'
          : 'Đã ghi nhận yêu cầu. Chưa có xác nhận gửi email.';
      }
      if (path === bookingsPath) {
        bkPage = 1;
        message += ' ' + bkText(result.data.booking_code) + ' · ' + bkMeta(BK_STATUS_META, result.data.booking_status).label;
      }
      const reads = [renderBookingsManager()];
      if (bkDetail && !bkDetailSection.hidden && Number(result.data.booking_id) === Number(bkDetail.booking_id)) {
        if (path.endsWith('/note') && current === bkDetail) bkNode('det-note').value = current.internal_note || '';
        reads.push(openBookingDetail(bkDetail.booking_id, true));
      }
      await Promise.all(reads);
      alert(message);
    } catch (error) {
      alert(bkError(error));
    } finally {
      enabled.forEach(c => { c.disabled = false; });
      bookingSaving = false;
    }
  }

  function changeBookingStatus(button, id, status, resolve = false) {
    if (!bkId(id) || !Object.hasOwn(BK_STATUS_META, status)) return alert('Thiếu thông tin trạng thái booking.');
    const action = resolve ? 'Đánh dấu đã xử lý yêu cầu' : BK_STATUS_META[status].label;
    if (confirm(`${action} cho booking ID ${id}?`)) {
      saveBooking(button, bookingsPath + '/' + id + '/status', 'PATCH',
        { booking_status: status, resolve_change_request: resolve });
    }
  }
  bkNode('table-body').onclick = e => {
    const btn = e.target.closest('button');
    if (btn?.dataset.openBk) openBookingDetail(btn.dataset.openBk);
    if (btn?.dataset.quickConfirm) changeBookingStatus(btn, btn.dataset.quickConfirm, 'confirmed');
    if (btn?.dataset.quickComplete) changeBookingStatus(btn, btn.dataset.quickComplete, 'completed');
  };
  bkButton('back').onclick = () => openSection('bookings');
  bkButton('print').onclick = () => window.print();
  async function copyBooking(value) {
    if (!value) return alert('Chưa có thông tin để sao chép.');
    try {
      await navigator.clipboard.writeText(value);
      alert('Đã sao chép.');
    } catch { alert('Không thể sao chép.'); }
  }
  bkButton('copy-code').onclick = () => copyBooking(bkDetail?.booking_code);
  bkButton('copy-contact').onclick = () => copyBooking(
    [bkDetail?.customer?.phone, bkDetail?.customer?.email].filter(Boolean).join(' · ')
  );
  bkDetailSection.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.jump) return openSection(btn.dataset.jump);
    const row = bkDetail;
    if (!row || bookingSaving) return;
    const id = row.booking_id;
    const path = bookingsPath + '/' + id;
    switch (btn.id) {
      case 'btn-bk-confirm': return changeBookingStatus(btn, id, 'confirmed');
      case 'btn-bk-complete': return changeBookingStatus(btn, id, 'completed');
      case 'btn-bk-cancel-all': return changeBookingStatus(btn, id, 'cancelled');
      case 'btn-bk-resolve-req': return changeBookingStatus(btn, id, row.booking_status, true);
      case 'btn-bk-save-note': {
        const note = bkNode('det-note').value;
        if (note.length > 2000) return alert('Ghi chú tối đa 2000 ký tự.');
        return saveBooking(btn, path + '/note', 'PATCH', { internal_note: note });
      }
      case 'btn-bk-resend':
        if (confirm('Gửi yêu cầu xác nhận lại booking này?')) saveBooking(btn, path + '/resend-confirmation', 'POST');
        return;
      case 'btn-bk-reschedule':
        if (!row.items.length) return alert('Booking không có trải nghiệm.');
        return bkNode('det-items-list').querySelector('[data-item-resched]')?.click();
    }
    const { itemResched, itemAttend, itemCancel } = btn.dataset;
    const detailId = bkId(itemResched || itemAttend || itemCancel);
    if (!detailId) return;
    const item = row.items.find(it => Number(it.booking_detail_id) === detailId);
    if (!item) return;
    const target = path + '/items/' + detailId;
    if (itemResched) {
      bkNode('resched-code').value = id;
      bkNode('resched-item-idx').value = detailId;
      bkNode('resched-exp').value = bkText(item.experience_name);
      bkNode('resched-date').value = item.experience_date || '';
      bkNode('resched-slot').value = item.slot || '';
      bkNode('resched-modal').hidden = false;
      loadBookingSlots(item.experience_id, 'resched');
    } else if (itemAttend) {
      const body = { action: 'toggle_attended' };
      if (typeof item.attended === 'boolean') body.attended = !item.attended;
      saveBooking(btn, target, 'PATCH', body);
    } else if (itemCancel && confirm('Hủy trải nghiệm này trong booking?')) {
      saveBooking(btn, target, 'PATCH', { action: 'cancel' });
    }
  });
  bkNode('resched-form').onsubmit = e => {
    e.preventDefault();
    const id = bkId(bkNode('resched-code').value);
    const detail = bkId(bkNode('resched-item-idx').value);
    if (!detail || id !== Number(bkDetail?.booking_id)) return;
    if (!bkNode('resched-slot').value.trim()) return alert('Vui lòng nhập khung giờ mới.');
    saveBooking(e.submitter, bookingsPath + '/' + id + '/items/' + detail, 'PATCH', {
      action: 'reschedule', experience_date: bkNode('resched-date').value,
      slot_label: bkNode('resched-slot').value.trim()
    }, bkNode('resched-modal'));
  };
  for (const key of ['create','resched']) {
    for (const action of ['close','cancel']) {
      document.getElementById('btn-' + action + '-bk-' + key).onclick = () => {
        bkNode(key + '-modal').hidden = true;
      };
    }
  }

  let catalogRequest, priceVersion = 0;
  const slotVersions = { new: 0, resched: 0 };
  function loadBookingCatalog() {
    if (catalogRequest) return catalogRequest;
    catalogRequest = (async () => {
      const options = new Map();
      for (let page = 1; ; page++) {
        const result = await bookingRequest('/admin/experiences?limit=50&page=' + page);
        if (!bkId(result.pagination?.limit) || !Number.isInteger(result.pagination.total_items)) {
          throw new Error('Không tải được danh mục trải nghiệm.');
        }
        for (const exp of result.data) {
          if (bkId(exp.experience_id)) options.set(exp.experience_id, bkText(exp.experience_name));
        }
        if (!result.data.length || page * result.pagination.limit >= result.pagination.total_items) break;
      }
      const filter = bkNode('exp-filter'), select = bkNode('new-exp');
      filter.replaceChildren(new Option('Tất cả trải nghiệm', 'all'));
      select.replaceChildren(new Option(options.size ? 'Chọn trải nghiệm' : 'Chưa có trải nghiệm', ''));
      for (const [id,name] of options) {
        filter.add(new Option(name, id));
        select.add(new Option(name, id));
      }
    })().catch(error => {
      catalogRequest = null;
      bkNode('new-exp').replaceChildren(new Option(bkError(error), ''));
      bkNode('exp-filter').replaceChildren(new Option('Tất cả · lỗi tải trải nghiệm', 'all'));
    });
    return catalogRequest;
  }

  async function loadBookingSlots(id, key) {
    const version = ++slotVersions[key];
    const select = bkNode(key + '-slots');
    const reset = () => select.replaceChildren(new Option('Nhập giờ thủ công', ''));
    reset();
    if (!bkId(id)) return;
    try {
      const { data } = await bookingRequest('/schedules/' + id);
      if (version !== slotVersions[key]) return;
      for (const s of data) {
        if (!bkId(s.schedule_id) || !s.start_time || !s.end_time) continue;
        const time = s.start_time.slice(0,5) + ' - ' + s.end_time.slice(0,5);
        const option = new Option([time,s.operating_days].filter(Boolean).join(' · '), s.schedule_id);
        option.dataset.time = time;
        select.add(option);
      }
    } catch {
      if (version === slotVersions[key]) select.options[0].text = 'Không tải được lịch · nhập giờ thủ công';
    }
  }
  for (const key of ['new','resched']) {
    const slots = bkNode(key + '-slots'), label = bkNode(key + '-slot');
    slots.onchange = () => { label.value = slots.selectedOptions[0]?.dataset.time || ''; };
    label.oninput = () => { slots.value = ''; };
  }

  function syncBookingGuests() {
    const explicit = Array.from(bkNode('prices').querySelectorAll('input')).some(el => el.valueAsNumber > 0);
    bkNode('new-guests').required = !explicit;
    if (explicit) bkNode('new-guests').value = '';
    bkNode('new-guests').closest('.ad-field').hidden = explicit;
  }
  bkNode('prices').oninput = syncBookingGuests;
  bkNode('new-exp').onchange = async function () {
    const version = ++priceVersion;
    const prices = bkNode('prices');
    prices.replaceChildren();
    syncBookingGuests();
    bkNode('new-slot').value = '';
    loadBookingSlots(this.value, 'new');
    if (!this.value) return;
    prices.textContent = 'Đang tải giá vé…';
    try {
      const { data } = await bookingRequest('/pricing/' + this.value);
      if (version !== priceVersion) return;
      prices.textContent = 'Nhập số vé theo loại hoặc dùng số khách với giá mặc định.';
      for (const p of data) {
        if (!bkId(p.price_id)) continue;
        const label = document.createElement('label');
        label.textContent = [p.price_label, p.age_group, p.price_from == null ? '—' : bkMoney(Number(p.price_from)),
          p.price_to != null && Number(p.price_from) !== Number(p.price_to) ? 'đến ' + bkMoney(Number(p.price_to)) : '']
          .filter(Boolean).join(' · ');
        const input = document.createElement('input');
        input.type = 'number';
        input.min = '0';
        input.className = 'ad-input';
        input.placeholder = 'Số vé';
        input.dataset.priceId = p.price_id;
        label.append(input);
        prices.append(label);
      }
    } catch {
      if (version === priceVersion) prices.textContent = 'Không tải được loại vé. Có thể dùng giá mặc định nếu có.';
    }
  };
  bkButton('create').onclick = () => {
    bkNode('create-form').reset();
    bkNode('new-exp').value = '';
    bkNode('new-exp').onchange();
    bkNode('new-date').value = toIsoDate(new Date());
    bkNode('create-modal').hidden = false;
    loadBookingCatalog();
  };
  bkNode('create-form').onsubmit = e => {
    e.preventDefault();
    const value = name => bkNode('new-' + name).value.trim();
    const body = {
      customer_name: value('name'), customer_phone: value('phone'), customer_note: value('note'),
      experience_id: bkId(value('exp')), experience_date: value('date'), payment_status: value('pay')
    };
    if (!body.customer_name || !body.customer_phone || !body.experience_id || !body.experience_date) {
      return alert('Vui lòng nhập đủ tên, số điện thoại, trải nghiệm và ngày tham gia.');
    }
    if (value('email')) body.customer_email = value('email');
    if (value('slots')) body.schedule_id = bkId(value('slots'));
    if (value('slot')) body.slot_label = value('slot');
    const prices = Array.from(bkNode('prices').querySelectorAll('input'))
      .filter(el => el.valueAsNumber > 0)
      .map(el => ({ price_id: bkId(el.dataset.priceId), quantity: bkId(el.value) }));
    if (prices.some(p => !p.quantity || !p.price_id)) return alert('Số vé không hợp lệ.');
    if (prices.length) body.price_items = prices;
    else if (bkId(value('guests'))) body.guests = Number(value('guests'));
    else return alert('Số khách phải là số nguyên dương.');
    saveBooking(e.submitter, bookingsPath, 'POST', body, bkNode('create-modal'));
  };
  /* ===== QUẢN LÝ THANH TOÁN, HOÀN TIỀN/ĐỐI SOÁT & CHI TIẾT ===== */
  const PAY_ADMIN_KEY = 'netviet_admin_payments_v1';
  const DEFAULT_ADMIN_PAYMENTS = {
    transactions: [
      { code: 'PAY00128', bookingCode: 'NV00128', customer: { name: 'Nguyễn Văn An', email: 'nguyenvana@example.com', phone: '0900 000 128' }, date: '2026-12-02', time: '10:30', recordedTime: '02/12/2026 · 10:32', method: 'MoMo', gatewayRef: 'MOMO-DEMO-128', attempt: 1, amount: 920000, refundedAmount: 0, status: 'success', internalNote: '', logs: [{ title: 'Khởi tạo yêu cầu hoàn tiền RF00128', actor: 'Admin', time: '02/12/2026 12:20' }, { title: 'Ghi nhận thanh toán thành công', actor: 'Cổng thanh toán', time: '02/12/2026 10:32' }, { title: 'Khởi tạo yêu cầu thanh toán', actor: 'Hệ thống Nét Việt', time: '02/12/2026 10:30' }] },
      { code: 'PAY00128-R0', bookingCode: 'NV00128', customer: { name: 'Nguyễn Văn An', email: 'nguyenvana@example.com', phone: '0900 000 128' }, date: '2026-12-02', time: '10:22', recordedTime: '02/12/2026 · 10:22', method: 'MoMo', gatewayRef: 'MOMO-ERR-128', attempt: 0, amount: 920000, refundedAmount: 0, status: 'failed', internalNote: '', logs: [{ title: 'Thanh toán thất bại (hết thời gian)', actor: 'Cổng thanh toán', time: '02/12/2026 10:22' }] },
      { code: 'PAY00127', bookingCode: 'NV00127', customer: { name: 'Trần Thị Bình', email: 'tranthibinh@example.com', phone: '0900 000 127' }, date: '2026-12-02', time: '09:25', recordedTime: '02/12/2026 · 09:26', method: 'VNPay', gatewayRef: 'VNP-DEMO-127', attempt: 1, amount: 900000, refundedAmount: 0, status: 'success', internalNote: '', logs: [{ title: 'Thanh toán VNPay thành công', actor: 'Cổng thanh toán', time: '02/12/2026 09:26' }] },
      { code: 'PAY00126', bookingCode: 'NV00126', customer: { name: 'Lê Văn Cường', email: 'levancuong@example.com', phone: '0900 000 126' }, date: '2026-12-01', time: '16:20', recordedTime: '01/12/2026 · 16:22', method: 'Chuyển khoản', gatewayRef: 'BANK-DEMO-126', attempt: 1, amount: 500000, refundedAmount: 500000, status: 'success', internalNote: 'Đã hoàn đủ 500.000đ.', logs: [{ title: 'Hoàn tất hoàn tiền 500.000đ', actor: 'Admin', time: '01/12/2026 18:00' }] },
      { code: 'PAY00124', bookingCode: 'NV00124', customer: { name: 'Hoàng Minh Nghi', email: 'hoangminhnghi@example.com', phone: '0900 000 124' }, date: '2026-11-30', time: '11:10', recordedTime: '30/11/2026 · 11:10', method: 'Tại điểm', gatewayRef: 'ONSITE-124', attempt: 1, amount: 750000, refundedAmount: 0, status: 'pending', internalNote: '', logs: [{ title: 'Chờ thu tiền trực tiếp tại điểm', actor: 'Hệ thống', time: '30/11/2026 11:10' }] },
      { code: 'PAY00123', bookingCode: 'NV00123', customer: { name: 'Đỗ Mỹ Hạnh', email: 'domyhanh@example.com', phone: '0900 000 123' }, date: '2026-11-30', time: '08:12', recordedTime: '30/11/2026 · 08:12', method: 'MoMo', gatewayRef: 'MOMO-WAIT-123', attempt: 1, amount: 420000, refundedAmount: 0, status: 'pending', internalNote: '', logs: [{ title: 'Chờ khách xác nhận MoMo', actor: 'Cổng thanh toán', time: '30/11/2026 08:12' }] },
      { code: 'PAY00122', bookingCode: 'NV00122', customer: { name: 'Vũ Thu Hà', email: 'vuthuha@example.com', phone: '0900 000 122' }, date: '2026-11-29', time: '14:00', recordedTime: '29/11/2026 · 14:02', method: 'MoMo', gatewayRef: 'MOMO-DEMO-122', attempt: 1, amount: 900000, refundedAmount: 0, status: 'success', internalNote: '', logs: [{ title: 'Thanh toán MoMo thành công', actor: 'Cổng thanh toán', time: '29/11/2026 14:02' }] },
      { code: 'PAY00121', bookingCode: 'NV00121', customer: { name: 'Bùi Văn Khoa', email: 'buivankhoa@example.com', phone: '0900 000 121' }, date: '2026-11-29', time: '13:20', recordedTime: '29/11/2026 · 13:20', method: 'VNPay', gatewayRef: 'VNP-ERR-121', attempt: 1, amount: 500000, refundedAmount: 0, status: 'failed', internalNote: '', logs: [{ title: 'VNPay báo giao dịch thất bại', actor: 'Cổng thanh toán', time: '29/11/2026 13:20' }] }
    ],
    refunds: [
      { id: 'RF00128', bookingCode: 'NV00128', txCode: 'PAY00128', amount: 210000, type: 'Một phần', reason: 'Khách đề nghị hoàn phí chênh lệch', status: 'pending', createdAt: '02/12/2026 · 12:20' },
      { id: 'RF00119', bookingCode: 'NV00119', txCode: 'PAY00119', amount: 350000, type: 'Một phần', reason: 'Giảm số khách tham gia trước ngày khởi hành', status: 'pending', createdAt: '02/12/2026 · 08:15' },
      { id: 'RF00126', bookingCode: 'NV00126', txCode: 'PAY00126', amount: 500000, type: 'Toàn bộ', reason: 'Khách hủy đơn do đổi lịch bay', status: 'done', createdAt: '01/12/2026 · 17:10' }
    ],
    reconciles: [
      { id: 'RC00127', txCode: 'PAY00127', issue: 'Chưa khớp thời điểm thanh toán với dữ liệu sao kê demo', expected: 900000, recorded: 900000, status: 'pending' },
      { id: 'RC00122', txCode: 'PAY00122', issue: 'Mã tham chiếu cần xác minh bổ sung', expected: 900000, recorded: 900000, status: 'pending' },
      { id: 'RC00123', txCode: 'PAY00123', issue: 'Khách báo đã chuyển tiền nhưng trạng thái vẫn chờ', expected: 420000, recorded: 0, status: 'pending' },
      { id: 'RC00118', txCode: 'PAY00118', issue: 'Đã kiểm tra thông tin chuyển khoản mô phỏng', expected: 600000, recorded: 600000, status: 'checked' }
    ],
    recentLogs: [
      { title: 'Tạo yêu cầu hoàn tiền RF00128', actor: 'Admin Nét Việt', time: '02/12/2026 · 12:20' },
      { title: 'Gắn cờ đối soát RC00127', actor: 'Hệ thống', time: '02/12/2026 · 11:20' },
      { title: 'Đã hoàn tất hoàn tiền mô phỏng RF00126', actor: 'Hệ thống', time: '01/12/2026 · 18:00' }
    ]
  };
  let adminPayStore = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PAY_ADMIN_KEY) || 'null');
      if (saved && Array.isArray(saved.transactions) && Array.isArray(saved.reconciles)) return saved;
    } catch (e) { }
    return JSON.parse(JSON.stringify(DEFAULT_ADMIN_PAYMENTS));
  })();
  function saveAdminPayments() {
    try { localStorage.setItem(PAY_ADMIN_KEY, JSON.stringify(adminPayStore)); } catch (e) { }
  }
  const PAY_STATUS_MAP = {
    success: { label: 'Thành công', cls: 'ok' },
    pending: { label: 'Chờ thanh toán', cls: 'warn' },
    failed: { label: 'Thất bại', cls: 'danger' },
    cancelled: { label: 'Đã hủy', cls: '' },
    refunded: { label: 'Đã hoàn tiền', cls: 'warn' }
  };
  const REF_STATUS_MAP = {
    pending: { label: 'Chờ duyệt', cls: 'warn' },
    approved: { label: 'Đã duyệt', cls: 'warn' },
    done: { label: 'Hoàn tất', cls: 'ok' },
    rejected: { label: 'Từ chối', cls: 'danger' }
  };
  const METHOD_DOT_COLOR = { MoMo: '#a50064', VNPay: '#1b6ec2', 'Chuyển khoản': '#d97706', 'Tại điểm': '#16a34a' };
  let payTab = 'all';
  let payPage = 1;
  const PAY_PAGE_SIZE = 50;
  let payMode = 'tx';
  let currentPayCode = null;
  let currentPaymentDetail = null;
  let currentPaymentDetailIsApi = false;
  let adminPaymentRows = [];
  let adminPaymentLoaded = false;
  let adminPaymentLoading = false;
  let adminPaymentError = '';
  let adminPaymentTotal = 0;
  let adminPaymentTotalPages = 1;
  let adminPaymentRequestId = 0;
  function mapApiPaymentRow(row) {
    const rawTime = row.paid_at || row.transaction_time || row.booking_date;
    const timeValue = rawTime ? String(rawTime).replace('T', ' ') : '';
    const date = timeValue.slice(0, 10) || new Date().toISOString().slice(0, 10);
    const time = timeValue.length >= 16 ? timeValue.slice(11, 16) : '--:--';
    const status = row.payment_status === 'paid' ? 'success'
      : row.payment_status === 'unpaid' ? 'pending'
        : row.payment_status || 'pending';
    const transactionCode = row.transaction_code || row.txn_ref || row.gateway_txn_no || '';
    const bookingCode = row.booking_code || `NV${String(row.booking_id).padStart(5, '0')}`;
    return {
      code: transactionCode || `BOOKING-${row.booking_id}`,
      paymentId: row.payment_id || null,
      bookingId: Number(row.booking_id),
      bookingCode,
      customer: {
        name: row.customer_name || `Khách hàng #${row.booking_id}`,
        email: row.customer_email || 'Chưa cập nhật',
        phone: row.customer_phone || 'Chưa cập nhật'
      },
      date,
      time,
      recordedTime: rawTime ? new Date(rawTime).toLocaleString('vi-VN') : 'Chưa ghi nhận',
      method: row.payment_method || row.provider || 'Chưa ghi nhận',
      gatewayRef: transactionCode || 'Chưa phát sinh',
      attempt: row.payment_id ? 1 : 0,
      amount: Number(row.amount) || 0,
      refundedAmount: 0,
      status,
      paymentStatus: row.payment_status || 'unpaid',
      transactionStatus: row.transaction_status || null,
      txnRef: row.txn_ref || '',
      internalNote: '',
      apiTransaction: true,
      logs: [{
        title: `Trạng thái giao dịch: ${row.payment_status || row.transaction_status || 'unpaid'}`,
        actor: row.provider || 'Nét Việt',
        time: row.paid_at || row.transaction_time || row.booking_date
          ? new Date(row.paid_at || row.transaction_time || row.booking_date).toLocaleString('vi-VN')
          : 'Chưa ghi nhận'
      }]
    };
  }
  async function loadAdminPaymentTransactions() {
    if (typeof apiRequest !== 'function') {
      adminPaymentError = 'Thiếu helper API. Tải lại trang quản trị để thử lại.';
      adminPaymentLoaded = true;
      renderPaymentsManager();
      return;
    }
    const requestId = ++adminPaymentRequestId;
    const params = new URLSearchParams({ page: String(payPage), limit: String(PAY_PAGE_SIZE) });
    const enteredSearch = document.getElementById('pay-search')?.value.trim() || '';
    const selectedStatus = document.getElementById('pay-status-filter')?.value || 'all';
    const status = selectedStatus !== 'all' ? selectedStatus : payTab === 'success' ? 'paid' : payTab;
    if (status && status !== 'all') params.set('payment_status', status);
    if (enteredSearch) params.set('search', enteredSearch);

    adminPaymentLoading = true;
    adminPaymentError = '';
    const notice = document.getElementById('pay-api-message');
    if (notice) notice.textContent = 'Đang tải giao dịch từ Backend…';
    try {
      const result = await apiRequest(`/payment/transactions?${params.toString()}`);
      if (requestId !== adminPaymentRequestId) return;
      adminPaymentRows = Array.isArray(result?.data) ? result.data.map(mapApiPaymentRow) : [];
      adminPaymentTotal = Number(result?.pagination?.total) || 0;
      adminPaymentTotalPages = Math.max(1, Number(result?.pagination?.total_pages) || 1);
      adminPaymentLoaded = true;
      adminPaymentLoading = false;
      if (notice) notice.textContent = `Đã đồng bộ ${adminPaymentRows.length} giao dịch trong trang ${payPage}/${adminPaymentTotalPages} từ Backend.`;
      renderPaymentsManager();
    } catch (error) {
      if (requestId !== adminPaymentRequestId) return;
      adminPaymentRows = [];
      adminPaymentTotal = 0;
      adminPaymentTotalPages = 1;
      adminPaymentLoaded = true;
      adminPaymentLoading = false;
      adminPaymentError = error.message || 'Không thể tải giao dịch.';
      if (error.status === 401) {
        localStorage.removeItem('netviet_token');
        localStorage.removeItem('netviet_user');
        window.alert('Phiên Admin đã hết hạn. Vui lòng đăng nhập lại.');
        window.location.href = 'admin.html';
        return;
      }
      if (notice) notice.textContent = adminPaymentError;
      renderPaymentsManager();
    }
  }
  function pushPayLog(tx, title, actor = 'Admin Nét Việt') {
    const now = new Date();
    const stamp = `${now.toLocaleDateString('vi-VN')} · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (tx) tx.logs.unshift({ title, actor, time: stamp });
    adminPayStore.recentLogs.unshift({ title, actor, time: stamp });
    adminPayStore.recentLogs = adminPayStore.recentLogs.slice(0, 6);
  }
  function escapePaymentHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
  }
  function getFilteredPayments() {
    const kw = (document.getElementById('pay-search')?.value || '').trim().toLowerCase();
    const st = document.getElementById('pay-status-filter')?.value || 'all';
    const md = document.getElementById('pay-method-filter')?.value || 'all';
    const from = document.getElementById('pay-from')?.value || '';
    const to = document.getElementById('pay-to')?.value || '';
    const apiStatusFilter = st === 'paid' ? 'success' : st === 'unpaid' ? 'pending' : st;
    return adminPaymentRows.filter(t => {
      if (kw && ![t.code, t.bookingCode, t.customer.name, t.gatewayRef].join(' ').toLowerCase().includes(kw)) return false;
      if (st !== 'all' && t.status !== apiStatusFilter) return false;
      if (md !== 'all' && t.method !== md) return false;
      if (from && t.date < from) return false;
      if (to && t.date > to) return false;
      if (payTab !== 'all' && t.status !== payTab) return false;
      return true;
    });
  }
  function renderPaymentsManager() {
    if (!paySection) return;
    const txs = adminPaymentRows;
    const successTxs = txs.filter(t => t.status === 'success');
    const netRevenue = successTxs.reduce((s, t) => s + Math.max(0, t.amount - (t.refundedAmount || 0)), 0);
    const pendingCount = txs.filter(t => t.status === 'pending').length;
    const failedCount = txs.filter(t => t.status === 'failed').length;
    document.getElementById('pay-kpi-grid').innerHTML = `
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-credit-card"></i></span>Tiền đã thu</div><div class="ad-kpi-value">${netRevenue.toLocaleString('vi-VN')}đ</div><div class="ad-kpi-sub">Tính trên trang giao dịch đang tải</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-circle-check"></i></span>Giao dịch thành công</div><div class="ad-kpi-value">${successTxs.length}</div><div class="ad-kpi-sub">Trong tối đa 50 dòng hiện tại</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-clock"></i></span>Chờ thanh toán</div><div class="ad-kpi-value">${pendingCount}</div><div class="ad-kpi-sub">Trong tối đa 50 dòng hiện tại</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon" style="background:#fdeeee;color:#c53b2f;"><i class="fa-solid fa-triangle-exclamation"></i></span>Giao dịch thất bại</div><div class="ad-kpi-value">${failedCount}</div><div class="ad-kpi-sub">Trong tối đa 50 dòng hiện tại</div></article>
  `;
    const refundsList = adminPayStore.refunds || [];
    const reconcilesList = adminPayStore.reconciles || [];
    const openRefunds = refundsList.filter(r => r.status === 'pending' || r.status === 'approved');
    const openReconciles = reconcilesList.filter(c => c.status === 'pending');
    const totalPendingRefundAmt = openRefunds.reduce((s, r) => s + r.amount, 0);
    document.getElementById('pay-att-refund-count').textContent = openRefunds.length;
    document.getElementById('pay-att-reconcile-count').textContent = openReconciles.length;
    document.getElementById('btn-mode-tx').classList.toggle('active', payMode === 'tx');
    document.getElementById('btn-mode-refund').classList.toggle('active', payMode === 'refund');
    document.getElementById('pay-tx-pane').hidden = payMode !== 'tx';
    document.getElementById('pay-refund-pane').hidden = payMode !== 'refund';
    // Tab 1: Giao dịch thanh toán
    const tabs = [['all', 'Tất cả'], ['success', 'Thành công'], ['pending', 'Chờ thanh toán'], ['failed', 'Thất bại'], ['cancelled', 'Đã hủy']];
    document.getElementById('pay-tabs').innerHTML = tabs.map(([k, lbl]) =>
      `<button type="button" class="ad-pill-tab ${payTab === k ? 'active' : ''}" data-pay-tab="${k}">${lbl}</button>`
    ).join('');
    const filtered = getFilteredPayments();
    document.getElementById('pay-list-count').textContent = `${adminPaymentTotal} giao dịch trong kết quả`;
    const totalPages = adminPaymentTotalPages;
    payPage = Math.min(payPage, totalPages);
    const start = (payPage - 1) * PAY_PAGE_SIZE;
    const paged = filtered;
    document.getElementById('pay-table-body').innerHTML = paged.length ? paged.map(t => {
      const sm = PAY_STATUS_MAP[t.status] || PAY_STATUS_MAP.pending;
      const [y, m, d] = t.date.split('-');
      const refundTxt = t.refundedAmount > 0 ? `<strong style="color:#c53b2f;">Đã hoàn ${t.refundedAmount.toLocaleString('vi-VN')}đ</strong>` : '<span style="color:var(--ad-muted);">Chưa hoàn</span>';
      return `
      <tr>
        <td><strong style="color:var(--ad-green);">${escapePaymentHtml(t.code)}</strong><small style="display:block;color:var(--ad-muted);">${escapePaymentHtml(t.bookingCode)}</small></td>
        <td><strong>${escapePaymentHtml(t.customer.name)}</strong><small style="display:block;color:var(--ad-muted);">${escapePaymentHtml(t.bookingCode)}</small></td>
        <td>${d}/${m}/${y} · ${t.time}</td>
        <td><span class="ad-pay-dot" style="background:${METHOD_DOT_COLOR[t.method] || '#666'};"></span>${escapePaymentHtml(t.method)}</td>
        <td><strong>${t.amount.toLocaleString('vi-VN')}đ</strong></td>
        <td><span class="ad-pill ${sm.cls}">${sm.label}</span></td>
        <td>${refundTxt}</td>
        <td><button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-open-pay="${escapePaymentHtml(t.code)}"><i class="fa-regular fa-eye"></i> Xem</button></td>
      </tr>`;
    }).join('') : `<tr><td colspan="8" style="text-align:center;color:var(--ad-muted);padding:22px;">${adminPaymentLoading ? 'Đang tải giao dịch…' : adminPaymentError || 'Không có giao dịch phù hợp.'}</td></tr>`;
    document.getElementById('pay-range-info').textContent = `Hiển thị ${filtered.length ? start + 1 : 0}–${start + paged.length} trên ${adminPaymentTotal} lần thanh toán`;
    const pagBtns = [];
    if (totalPages > 1) {
      pagBtns.push(`<button type="button" class="ad-page-btn" data-pay-page="${payPage - 1}" ${payPage === 1 ? 'disabled' : ''}>‹</button>`);
      for (let p = 1; p <= totalPages; p++) pagBtns.push(`<button type="button" class="ad-page-btn ${p === payPage ? 'active' : ''}" data-pay-page="${p}">${p}</button>`);
      pagBtns.push(`<button type="button" class="ad-page-btn" data-pay-page="${payPage + 1}" ${payPage === totalPages ? 'disabled' : ''}>›</button>`);
    }
    document.getElementById('pay-pagination').innerHTML = pagBtns.join('');
    // Tab 2: Hoàn tiền & đối soát (3 thẻ tổng hợp + 2 bảng)
    document.getElementById('pay-ref-summary-grid').innerHTML = `
    <div class="ad-pay-sum-box"><small>Yêu cầu cần xử lý</small><strong>${openRefunds.length}</strong><small style="margin-top:4px;margin-bottom:0;">Bao gồm đã duyệt chưa hoàn</small></div>
    <div class="ad-pay-sum-box"><small>Tổng đề nghị hoàn chưa hoàn tất</small><strong>${totalPendingRefundAmt.toLocaleString('vi-VN')}đ</strong><small style="margin-top:4px;margin-bottom:0;">Chưa phát tiền đã hoàn</small></div>
    <div class="ad-pay-sum-box"><small>Đối soát còn mở</small><strong>${openReconciles.length}</strong><small style="margin-top:4px;margin-bottom:0;">Không tự đổi trạng thái giao dịch</small></div>
  `;
    document.getElementById('pay-refund-body').innerHTML = refundsList.map(r => {
      const sm = REF_STATUS_MAP[r.status] || REF_STATUS_MAP.pending;
      return `
      <tr>
        <td><strong>${r.id}</strong><small style="display:block;color:var(--ad-muted);">${r.bookingCode}</small></td>
        <td><button type="button" class="ad-card-link" style="border:none;background:none;padding:0;cursor:pointer;" data-open-pay="${r.txCode}">${r.txCode}</button></td>
        <td><strong>${r.amount.toLocaleString('vi-VN')}đ</strong></td>
        <td>${r.type}</td>
        <td><span class="ad-pill ${sm.cls}">${sm.label}</span></td>
        <td style="color:var(--ad-muted);">${r.createdAt}</td>
        <td><button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-open-refund-act="${r.id}">Chi tiết →</button></td>
      </tr>`;
    }).join('');
    document.getElementById('pay-reconcile-body').innerHTML = reconcilesList.map(c => `
    <tr>
      <td><strong>${c.id}</strong><small style="display:block;color:var(--ad-muted);">${c.txCode}</small></td>
      <td>${c.issue}</td>
      <td><strong>${c.expected.toLocaleString('vi-VN')}đ</strong></td>
      <td><strong>${c.recorded.toLocaleString('vi-VN')}đ</strong></td>
      <td><span class="ad-pill ${c.status === 'checked' ? 'ok' : 'warn'}">${c.status === 'checked' ? 'Đã kiểm tra' : 'Cần đối soát'}</span></td>
      <td><button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-open-reconcile-act="${c.id}">Kiểm tra →</button></td>
    </tr>`).join('');
    // Phân bổ theo phương thức thanh toán
    const grossSuccess = successTxs.reduce((s, t) => s + t.amount, 0) || 1;
    const channelForMethod = method => {
      const value = String(method || '').toLowerCase();
      if (value.includes('momo')) return 'MoMo';
      if (value.includes('vnpay')) return 'VNPay';
      if (value.includes('chuyển khoản')) return 'Chuyển khoản';
      if (value.includes('địa điểm') || value.includes('tại quầy')) return 'Tại điểm';
      return '';
    };
    document.getElementById('pay-channels-box').innerHTML = ['MoMo', 'VNPay', 'Chuyển khoản', 'Tại điểm'].map(ch => {
      const sum = successTxs.filter(t => channelForMethod(t.method) === ch).reduce((s, t) => s + t.amount, 0);
      const pct = ((sum / grossSuccess) * 100).toFixed(1);
      return `
      <div class="ad-pay-channel-row">
        <strong>${ch}</strong>
        <div class="ad-bar-track"><div class="ad-bar-fill" style="width:${pct}%;"></div></div>
        <span style="text-align:right;font-weight:700;">${pct}%</span>
      </div>`;
    }).join('');
    // Nhật ký thao tác gần đây
    document.getElementById('pay-recent-logs').innerHTML = adminPayStore.recentLogs.map(l => `
    <div class="ad-bk-tl-item">
      <div><strong>${l.title}</strong><small>${l.actor}</small></div>
      <span class="ad-bk-tl-time">${l.time}</span>
    </div>`).join('');
  }
  async function openPaymentDetail(code) {
    const apiRow = adminPaymentRows.find(t => t.code === code);
    if (apiRow) {
      try {
        const result = await apiRequest(`/payment/transactions/${encodeURIComponent(apiRow.bookingId)}`);
        const booking = result?.data?.booking || {};
        const transactions = Array.isArray(result?.data?.transactions) ? result.data.transactions : [];
        const selected = transactions.find(t => Number(t.payment_id || t.transaction_id) === Number(apiRow.paymentId)) || transactions[0] || {};
        const rawDate = selected.paid_at || selected.created_at || apiRow.date;
        const status = selected.payment_status === 'paid' || booking.payment_status === 'paid' ? 'success'
          : selected.payment_status === 'unpaid' || booking.payment_status === 'unpaid' ? 'pending'
            : selected.payment_status || selected.transaction_status || apiRow.status;
        const tx = {
          ...apiRow,
          code: selected.transaction_code || selected.txn_ref || apiRow.code,
          bookingCode: booking.booking_code || apiRow.bookingCode,
          bookingId: Number(booking.booking_id || apiRow.bookingId),
          amount: Number(selected.amount ?? booking.total_amount ?? apiRow.amount) || 0,
          method: selected.payment_method || booking.payment_method || apiRow.method,
          gatewayRef: selected.transaction_code || selected.txn_ref || selected.gateway_txn_no || apiRow.gatewayRef,
          status,
          paymentStatus: booking.payment_status || apiRow.paymentStatus,
          date: rawDate ? String(rawDate).slice(0, 10) : apiRow.date,
          time: rawDate && String(rawDate).length >= 16 ? String(rawDate).replace('T', ' ').slice(11, 16) : apiRow.time,
          recordedTime: rawDate ? new Date(rawDate).toLocaleString('vi-VN') : apiRow.recordedTime,
          customer: {
            name: apiRow.customer.name,
            email: apiRow.customer.email,
            phone: apiRow.customer.phone
          },
          refundedAmount: 0,
          attempt: transactions.length,
          internalNote: '',
          logs: transactions.map(t => ({
            title: `Giao dịch ${t.txn_ref || t.payment_id || ''}: ${t.payment_status || t.transaction_status || 'pending'}`,
            actor: t.provider || 'Nét Việt',
            time: t.paid_at || t.created_at ? new Date(t.paid_at || t.created_at).toLocaleString('vi-VN') : 'Chưa ghi nhận'
          }))
        };
        if (!tx.logs.length) tx.logs.push({ title: `Trạng thái booking: ${booking.payment_status || 'unpaid'}`, actor: 'Nét Việt', time: apiRow.recordedTime });
        currentPaymentDetail = tx;
        currentPaymentDetailIsApi = true;
        renderPaymentDetail(tx, code);
        return;
      } catch (error) {
        if (error.status === 401) {
          localStorage.removeItem('netviet_token');
          localStorage.removeItem('netviet_user');
          window.alert('Phiên Admin đã hết hạn. Vui lòng đăng nhập lại.');
          window.location.href = 'admin.html';
          return;
        }
        window.alert(error.message || 'Không thể tải chi tiết giao dịch.');
        return;
      }
    }
    const tx = adminPayStore.transactions.find(t => t.code === code);
    if (!tx) return;
    currentPaymentDetail = tx;
    currentPaymentDetailIsApi = false;
    renderPaymentDetail(tx, code);
  }
  function renderPaymentDetail(tx, code) {
    currentPayCode = code;
    const sm = PAY_STATUS_MAP[tx.status] || PAY_STATUS_MAP.pending;
    const [y, m, d] = tx.date.split('-');
    const paidAmt = tx.status === 'success' ? tx.amount : 0;
    const netAmt = Math.max(0, paidAmt - (tx.refundedAmount || 0));
    document.getElementById('pay-det-hero').innerHTML = `
    <div class="ad-bk-hero">
      <div>
        <span style="font-size:0.7rem; font-weight:800; color:var(--ad-gold);">THÔNG TIN GIAO DỊCH</span>
        <h2 style="font-family:'Playfair Display',serif; font-size:1.5rem; margin:4px 0;">${escapePaymentHtml(tx.code)}</h2>
        <small style="color:var(--ad-muted);">Booking: ${escapePaymentHtml(tx.bookingCode)} · Khởi tạo: ${escapePaymentHtml(`${d}/${m}/${y} · ${tx.time} · ${tx.method}`)}</small>
      </div>
      <div style="text-align:right;">
        <span class="ad-pill ${sm.cls}">${sm.label}</span>
        <strong style="display:block; font-size:1.45rem; margin:6px 0 2px;">${tx.amount.toLocaleString('vi-VN')}đ</strong>
        <small style="color:var(--ad-muted);">Hoàn tiền hoàn tất: ${(tx.refundedAmount || 0).toLocaleString('vi-VN')}đ</small>
      </div>
    </div>`;
    document.getElementById('pay-det-info').innerHTML = `
    <div class="ad-card-head">
      <div><h2><i class="fa-regular fa-credit-card" style="color:var(--ad-green);"></i> Thông tin &amp; thanh toán</h2><p>Thông tin tham chiếu và số tiền đã ghi nhận.</p></div>
      <span class="ad-pill" style="background:#f3f5f3; color:var(--ad-muted);">Không lưu dữ liệu thẻ</span>
    </div>
    <div class="ad-form-grid-2" style="gap:14px 20px;">
      <div><small style="color:var(--ad-muted);display:block;">Phương thức</small><strong>${escapePaymentHtml(tx.method)}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Thời gian ghi nhận</small><strong>${escapePaymentHtml(tx.recordedTime)}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Mã tham chiếu cổng</small><strong>${escapePaymentHtml(tx.gatewayRef)}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Mã booking</small><strong>${escapePaymentHtml(tx.bookingCode)}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Trạng thái thanh toán</small><strong>${sm.label}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Lần thử thanh toán</small><strong>Lần ${tx.attempt}</strong></div>
    </div>
    <div class="ad-pay-summary-boxes">
      <div class="ad-pay-sum-box"><small>Tổng phải thu</small><strong>${tx.amount.toLocaleString('vi-VN')}đ</strong></div>
      <div class="ad-pay-sum-box"><small>Đã ghi nhận</small><strong>${paidAmt.toLocaleString('vi-VN')}đ</strong></div>
      <div class="ad-pay-sum-box"><small>Đã hoàn tất hoàn tiền</small><strong>${(tx.refundedAmount || 0).toLocaleString('vi-VN')}đ</strong></div>
      <div class="ad-pay-sum-box net"><small>Thực thu ròng</small><strong>${netAmt.toLocaleString('vi-VN')}đ</strong></div>
    </div>
    <div class="ad-notice-warn">Một booking có thể phát sinh nhiều lần thử thanh toán. Chỉ giao dịch thành công mới được ghi nhận vào số tiền đã thu; không tự chuyển giao dịch online thất bại sang thành công.</div>`;
    const linkedBk = !currentPaymentDetailIsApi && typeof adminBookings !== 'undefined' ? adminBookings.find(b => b.code === tx.bookingCode) : null;
    document.getElementById('pay-det-booking').innerHTML = `
    <div class="ad-card-head">
      <div><h2>Booking và trải nghiệm liên quan</h2><p>Mỗi trải nghiệm có ngày, giờ và số khách riêng.</p></div>
      <span class="ad-pill warn">${linkedBk ? (BK_STATUS_META[linkedBk.status]?.label || 'Chờ xác nhận') : 'Đã liên kết'}</span>
    </div>
    ${linkedBk ? linkedBk.items.map(it => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #eef2ee;gap:12px;">
        <div class="ad-top-exp"><img src="${it.img}" alt=""><div><strong>${it.name}</strong><small style="display:block;color:var(--ad-muted);font-weight:400;">${it.place} · ${fmtDateVi(it.date)} · ${it.slot}</small></div></div>
        <strong>${(it.unitPrice * it.guests).toLocaleString('vi-VN')}đ</strong>
      </div>`).join('') : `<p style="color:var(--ad-muted);font-size:0.84rem;">Mã đặt chỗ liên kết: <strong>${escapePaymentHtml(tx.bookingCode)}</strong></p>`}
    <div style="margin-top:12px;"><button type="button" class="ad-btn-outline" id="btn-pay-open-bk"><i class="fa-solid fa-up-right-from-square"></i> Xem thông tin booking</button></div>`;
    const relRefunds = currentPaymentDetailIsApi ? [] : adminPayStore.refunds.filter(r => r.txCode === tx.code || r.bookingCode === tx.bookingCode);
    document.getElementById('pay-det-refunds').innerHTML = currentPaymentDetailIsApi ? `
    <div class="ad-card-head"><div><h2>Hoàn tiền và đối soát</h2><p>Dữ liệu giao dịch đang được tải trực tiếp từ Backend.</p></div></div>
    <p class="ad-field-hint">API thanh toán hiện cung cấp chức năng xem giao dịch; các thao tác hoàn tiền/đối soát chưa được thực hiện từ màn hình này.</p>` : `
    <div class="ad-card-head"><div><h2>Hoàn tiền và đối soát</h2><p>Các yêu cầu hoàn được ghi riêng, không tự tạo giao dịch chuyển tiền thật.</p></div></div>
    ${relRefunds.length ? relRefunds.map(r => `
      <div class="ad-kv-row"><span><strong>${r.id}</strong> · ${r.type} (${(REF_STATUS_MAP[r.status] || REF_STATUS_MAP.pending).label})</span><strong>${r.amount.toLocaleString('vi-VN')}đ</strong></div>
    `).join('') : '<p style="font-size:0.82rem;color:var(--ad-muted);">Chưa có yêu cầu hoàn tiền nào cho giao dịch này.</p>'}
    <button type="button" class="ad-btn-outline" id="btn-pay-open-refund-tab" style="margin-top:10px;">→ Mở khu vực hoàn tiền và đối soát</button>`;
    document.getElementById('pay-det-timeline').innerHTML = tx.logs.map(l => `
    <div class="ad-bk-tl-item"><div><strong>${escapePaymentHtml(l.title)}</strong><small>${escapePaymentHtml(l.actor)}</small></div><span class="ad-bk-tl-time">${escapePaymentHtml(l.time)}</span></div>`
    ).join('');
    document.getElementById('pay-det-customer').innerHTML = `
    <h2 style="font-size:0.95rem; margin:0 0 12px;"><i class="fa-regular fa-user" style="color:var(--ad-green);"></i> Người thanh toán</h2>
    <div class="ad-bk-cust-box"><span class="ad-bk-avatar" style="width:36px;height:36px;">${escapePaymentHtml(initials(tx.customer.name))}</span><div><strong>${escapePaymentHtml(tx.customer.name)}</strong><small style="display:block;color:var(--ad-muted);">${escapePaymentHtml(tx.bookingCode)}</small></div></div>
    <div class="ad-kv-row"><span>Email liên hệ</span><strong>${escapePaymentHtml(tx.customer.email)}</strong></div>
    <div class="ad-kv-row"><span>Số điện thoại</span><strong>${escapePaymentHtml(tx.customer.phone)}</strong></div>`;
    document.getElementById('pay-det-note').value = tx.internalNote || '';
    const markBtn = document.getElementById('btn-pay-mark-onsite');
    if (markBtn) markBtn.disabled = !(tx.status === 'pending' && (tx.method === 'Tại điểm' || tx.method === 'Chuyển khoản'));
    document.getElementById('pay-live-actions').hidden = currentPaymentDetailIsApi;
    document.getElementById('pay-live-notes').hidden = currentPaymentDetailIsApi;
    const openBookingButton = document.getElementById('btn-pay-open-bk');
    if (openBookingButton) openBookingButton.hidden = currentPaymentDetailIsApi;
    openSection('payment-detail');
  }
  // Sự kiện Quản lý thanh toán, Hoàn tiền/Đối soát & Chi tiết thanh toán
  ['pay-search', 'pay-status-filter', 'pay-method-filter', 'pay-from', 'pay-to'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      payPage = 1;
      if (id === 'pay-search') loadAdminPaymentTransactions();
      else renderPaymentsManager();
    });
    document.getElementById(id)?.addEventListener('change', () => {
      payPage = 1;
      if (id === 'pay-status-filter') {
        payTab = 'all';
        loadAdminPaymentTransactions();
      }
      else renderPaymentsManager();
    });
  });
  document.getElementById('pay-clear-filter')?.addEventListener('click', () => {
    ['pay-search', 'pay-from', 'pay-to'].forEach(id => { document.getElementById(id).value = ''; });
    ['pay-status-filter', 'pay-method-filter'].forEach(id => { document.getElementById(id).value = 'all'; });
    payTab = 'all'; payPage = 1; loadAdminPaymentTransactions();
  });
  document.getElementById('btn-mode-tx')?.addEventListener('click', () => { payMode = 'tx'; renderPaymentsManager(); });
  document.getElementById('btn-mode-refund')?.addEventListener('click', () => { payMode = 'refund'; renderPaymentsManager(); });
  document.getElementById('pay-att-refund')?.addEventListener('click', () => { payMode = 'refund'; renderPaymentsManager(); });
  document.getElementById('pay-att-reconcile')?.addEventListener('click', () => { payMode = 'refund'; renderPaymentsManager(); });
  document.getElementById('pay-tabs')?.addEventListener('click', e => {
    const b = e.target.closest('[data-pay-tab]');
    if (!b) return;
    payTab = b.dataset.payTab;
    document.getElementById('pay-status-filter').value = 'all';
    payPage = 1;
    loadAdminPaymentTransactions();
  });
  document.getElementById('pay-pagination')?.addEventListener('click', e => {
    const b = e.target.closest('[data-pay-page]');
    if (!b || b.disabled) return;
    payPage = Number(b.dataset.payPage); loadAdminPaymentTransactions();
  });
  document.getElementById('btn-pay-reset')?.addEventListener('click', () => {
    payPage = 1;
    loadAdminPaymentTransactions();
  });
  document.getElementById('btn-pay-export')?.addEventListener('click', () => {
    const rows = getFilteredPayments();
    const lines = ['Ma giao dich,Booking,Khach hang,Ngay,Phuong thuc,So tien,Trang thai,Da hoan'].concat(
      rows.map(t => `${t.code},${t.bookingCode},"${t.customer.name}",${t.date},"${t.method}",${t.amount},"${(PAY_STATUS_MAP[t.status] || PAY_STATUS_MAP.pending).label}",${t.refundedAmount || 0}`)
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'lich-su-thanh-toan-netviet.csv';
    a.click();
  });
  document.body.addEventListener('click', e => {
    const openPayBtn = e.target.closest('[data-open-pay]');
    if (openPayBtn) return openPaymentDetail(openPayBtn.dataset.openPay);
    const openRefBtn = e.target.closest('[data-open-refund-act]');
    if (openRefBtn) {
      const r = adminPayStore.refunds.find(x => x.id === openRefBtn.dataset.openRefundAct);
      if (!r) return;
      document.getElementById('pay-act-title').textContent = `Xử lý hoàn tiền ${r.id}`;
      document.getElementById('pay-act-body').innerHTML = `
      <div class="ad-kv-row"><span>Giao dịch / Booking</span><strong>${r.txCode} / ${r.bookingCode}</strong></div>
      <div class="ad-kv-row"><span>Số tiền đề nghị (${r.type})</span><strong>${r.amount.toLocaleString('vi-VN')}đ</strong></div>
      <div class="ad-kv-row"><span>Lý do</span><strong>${r.reason}</strong></div>
      <div class="ad-bottom-actions">
        <button type="button" class="ad-btn-outline" data-ref-action="reject" data-id="${r.id}" style="color:#c53b2f;border-color:#efc6c1;">Từ chối</button>
        <button type="button" class="ad-btn-outline" data-ref-action="approve" data-id="${r.id}">Phê duyệt</button>
        <button type="button" class="ad-btn-primary" data-ref-action="done" data-id="${r.id}">Hoàn tất hoàn tiền</button>
      </div>`;
      document.getElementById('pay-action-modal').hidden = false;
    }
    const refActBtn = e.target.closest('[data-ref-action]');
    if (refActBtn) {
      const r = adminPayStore.refunds.find(x => x.id === refActBtn.dataset.id);
      if (!r) return;
      const act = refActBtn.dataset.refAction;
      r.status = act === 'reject' ? 'rejected' : act === 'approve' ? 'approved' : 'done';
      const tx = adminPayStore.transactions.find(t => t.code === r.txCode);
      if (act === 'done' && tx) tx.refundedAmount = Math.min(tx.amount, (tx.refundedAmount || 0) + r.amount);
      pushPayLog(tx, `${act === 'done' ? 'Hoàn tất' : act === 'approve' ? 'Phê duyệt' : 'Từ chối'} yêu cầu hoàn tiền ${r.id}`);
      saveAdminPayments();
      document.getElementById('pay-action-modal').hidden = true;
      renderPaymentsManager();
    }
    const openRecBtn = e.target.closest('[data-open-reconcile-act]');
    if (openRecBtn) {
      const c = adminPayStore.reconciles.find(x => x.id === openRecBtn.dataset.openReconcileAct);
      if (!c) return;
      document.getElementById('pay-act-title').textContent = `Đối soát ${c.id}`;
      document.getElementById('pay-act-body').innerHTML = `
      <div class="ad-kv-row"><span>Giao dịch liên quan</span><strong>${c.txCode}</strong></div>
      <div class="ad-kv-row"><span>Vấn đề phát hiện</span><strong>${c.issue}</strong></div>
      <div class="ad-kv-row"><span>Số cần thu / Ghi nhận</span><strong>${c.expected.toLocaleString('vi-VN')}đ / ${c.recorded.toLocaleString('vi-VN')}đ</strong></div>
      <div class="ad-bottom-actions">
        <button type="button" class="ad-btn-outline" id="btn-rec-view-tx" data-tx="${c.txCode}">Xem chi tiết giao dịch</button>
        <button type="button" class="ad-btn-primary" data-rec-check="${c.id}">Đánh dấu đã kiểm tra</button>
      </div>`;
      document.getElementById('pay-action-modal').hidden = false;
    }
    const recCheckBtn = e.target.closest('[data-rec-check]');
    if (recCheckBtn) {
      const c = adminPayStore.reconciles.find(x => x.id === recCheckBtn.dataset.recCheck);
      if (c) {
        c.status = 'checked';
        const tx = adminPayStore.transactions.find(t => t.code === c.txCode);
        pushPayLog(tx, `Đánh dấu đã kiểm tra đối soát ${c.id}`);
        saveAdminPayments();
        document.getElementById('pay-action-modal').hidden = true;
        renderPaymentsManager();
      }
    }
    if (e.target.id === 'btn-rec-view-tx') {
      document.getElementById('pay-action-modal').hidden = true;
      openPaymentDetail(e.target.dataset.tx);
    }
    if (e.target.id === 'btn-close-pay-act') {
      document.getElementById('pay-action-modal').hidden = true;
    }
    if (e.target.id === 'btn-pay-open-bk' && currentPayCode) {
      const tx = adminPayStore.transactions.find(t => t.code === currentPayCode);
      if (tx && typeof openBookingDetail === 'function') openBookingDetail(tx.bookingCode);
      else openSection('bookings');
    }
    if (e.target.id === 'btn-pay-open-refund-tab') {
      payMode = 'refund'; openSection('payments');
    }
  });
  document.getElementById('btn-pay-back')?.addEventListener('click', () => openSection('payments'));
  document.getElementById('btn-pay-print')?.addEventListener('click', () => window.print());
  document.getElementById('btn-pay-export-one')?.addEventListener('click', () => {
    const tx = currentPaymentDetail || adminPayStore.transactions.find(t => t.code === currentPayCode);
    if (!tx) return;
    const csv = `Ma giao dich,Booking,Khach hang,Phuong thuc,So tien,Trang thai\n${tx.code},${tx.bookingCode},"${tx.customer.name}","${tx.method}",${tx.amount},"${(PAY_STATUS_MAP[tx.status] || PAY_STATUS_MAP.pending).label}"`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `${tx.code}.csv`;
    a.click();
  });
  document.getElementById('btn-pay-mark-onsite')?.addEventListener('click', () => {
    const tx = adminPayStore.transactions.find(t => t.code === currentPayCode);
    if (!tx || tx.status !== 'pending') return;
    tx.status = 'success';
    pushPayLog(tx, 'Admin ghi nhận đã thu tiền trực tiếp');
    saveAdminPayments(); openPaymentDetail(tx.code);
  });
  document.getElementById('btn-pay-view-attempts')?.addEventListener('click', () => {
    const tx = adminPayStore.transactions.find(t => t.code === currentPayCode);
    if (!tx) return;
    document.getElementById('pay-search').value = tx.bookingCode;
    payMode = 'tx'; payTab = 'all'; payPage = 1; openSection('payments');
  });
  document.getElementById('btn-pay-save-note')?.addEventListener('click', () => {
    const tx = adminPayStore.transactions.find(t => t.code === currentPayCode);
    if (!tx) return;
    tx.internalNote = document.getElementById('pay-det-note').value.trim();
    pushPayLog(tx, 'Cập nhật ghi chú đối soát nội bộ');
    saveAdminPayments(); openPaymentDetail(tx.code);
  });
  document.getElementById('btn-pay-create-refund')?.addEventListener('click', () => {
    const tx = adminPayStore.transactions.find(t => t.code === currentPayCode);
    if (!tx) return;
    document.getElementById('pay-ref-tx').value = tx.code;
    document.getElementById('pay-ref-code').value = tx.code;
    document.getElementById('pay-ref-amount').value = Math.max(0, tx.amount - (tx.refundedAmount || 0)) || tx.amount;
    document.getElementById('pay-refund-modal').hidden = false;
  });
  ['btn-close-pay-refund', 'btn-cancel-pay-refund'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => { document.getElementById('pay-refund-modal').hidden = true; });
  });
  document.getElementById('pay-refund-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const tx = adminPayStore.transactions.find(t => t.code === document.getElementById('pay-ref-tx').value);
    if (!tx) return;
    const amt = Number(document.getElementById('pay-ref-amount').value) || 0;
    const reason = document.getElementById('pay-ref-reason').value.trim();
    const refId = `RF${String(Date.now()).slice(-5)}`;
    const now = new Date();
    adminPayStore.refunds.unshift({
      id: refId, txCode: tx.code, bookingCode: tx.bookingCode,
      type: amt >= tx.amount ? 'Toàn bộ' : 'Một phần',
      amount: amt, reason, status: 'pending',
      createdAt: `${now.toLocaleDateString('vi-VN')} · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    });
    pushPayLog(tx, `Tạo yêu cầu hoàn tiền ${refId} (${amt.toLocaleString('vi-VN')}đ)`);
    saveAdminPayments();
    document.getElementById('pay-refund-modal').hidden = true;
    document.getElementById('pay-refund-form').reset();
    openPaymentDetail(tx.code);
  });
  /* ===== QUẢN LÝ NỘI DUNG WEBSITE (BANNER & BÀI VIẾT CẨM NANG) ===== */
  const contents = (() => {
    const el = id => document.getElementById('cnt-' + id);
    const button = id => document.getElementById('btn-cnt-' + id);
    const endpoint = API_BASE_URL + '/admin/contents';
    const limits = {
      title: 245, // Tạm chừa chỗ cho tiền tố của nhật ký bài viết.
      int: 2147483647, text: 65535, medium: 16777215,
      target: 90 * 1024, hard: 100 * 1024, image: 50 * 1024
    };
    const bytes = value => new TextEncoder().encode(value).length;
    const statuses = {
      active: { label: 'Đang hiển thị', cls: 'ok' },
      draft: { label: 'Bản nháp', cls: 'warn' },
      hidden: { label: 'Đã ẩn', cls: '' }
    };
    const errors = {
      400: 'Dữ liệu không hợp lệ. Vui lòng kiểm tra các trường đã nhập.',
      401: 'Vui lòng đăng nhập lại bằng tài khoản quản trị.',
      403: 'Bạn không có quyền quản lý nội dung.',
      404: 'Nội dung không còn tồn tại. Vui lòng kiểm tra lại danh sách.',
      413: 'Dung lượng ảnh và nội dung vượt giới hạn cho phép. Vui lòng giảm dung lượng ảnh hoặc chọn ảnh khác.',
      500: 'Máy chủ gặp lỗi xử lý.',
      503: 'Dịch vụ dữ liệu tạm thời không khả dụng.'
    };
    async function contentRequest(path, method = 'GET', body) {
      const token = getAuthToken();
      if (!token) throw { status: 401 };
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(endpoint + path, {
          method, body, signal: controller.signal,
          headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }
        });
        if (!response.ok) throw { status: response.status };
        if (!response.headers.get('content-type')?.includes('application/json')) throw new Error();
        const result = await response.json();
        if (result.success !== true) throw new Error();
        return result.data;
      } finally {
        clearTimeout(timer);
      }
    }

    // Chỉ nhận liên kết HTTPS hoặc đường dẫn tương đối trong website.
    function safePath(value, image = false) {
      if (typeof value !== 'string' || !value || value !== value.trim() || /[\x00-\x1f\x7f\\]/.test(value)) return false;
      try {
        const path = decodeURIComponent(value.split(/[?#]/)[0]);
        if (/(^|\/)\.\.(\/|$)|\\|%[0-9a-f]{2}/i.test(path)) return false;
        if (image && /\.svgz?$/i.test(path)) return false;
        if (/^https:\/\/[^/]/i.test(value)) {
          const url = new URL(value);
          return !!url.hostname && !url.username && !url.password;
        }
        if (path.startsWith('/') && !location.pathname.startsWith('/admin.html')) return false;
        return !/^\/\/|:/.test(path) && (!image || /\.(png|jpe?g|webp|gif|avif)$/i.test(path));
      } catch {
        return false;
      }
    }
    function safeImage(value) {
      if (!value) return '';
      if (!/^data:/i.test(value)) return safePath(value, true) ? value : '';
      const match = /^data:image\/(jpeg|png|webp);base64,([a-z0-9+/]+=*)$/i.exec(value);
      if (!match) return '';
      const signature = { jpeg: '/9j/', png: 'iVBORw0KGgo', webp: 'UklGR' };
      return match[2].startsWith(signature[match[1].toLowerCase()]) ? value : '';
    }

    // Escape dữ liệu cho văn bản và thuộc tính HTML đặt trong dấu nháy.
    function html(parts, ...values) {
      const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return parts.reduce((s, part, i) => s + String(values[i - 1] ?? '')
        .replace(/[&<>"']/g, c => entities[c]) + part);
    }
    const mapBanner = b => ({
      id: b.banner_id, name: b.banner_name, page: b.target_page, status: b.status,
      title: b.title, desc: b.description, img: safeImage(b.image_url), alt: b.alt_text,
      updatedAt: b.updated_label, raw: b
    });
    const mapArticle = a => ({
      id: a.article_id, topic: a.topic, region: a.region, title: a.title, status: a.status,
      featured: a.is_featured === true, readTime: a.read_time_minutes, excerpt: a.excerpt,
      img: safeImage(a.cover_image), updatedAt: a.updated_label, raw: a
    });
    const mapLog = l => ({
      id: l.log_id, type: l.content_type, target: l.target_id, item: l.item_title,
      action: l.action_name, actor: l.actor_name, time: l.created_at
    });
    let data, expanded = false, version = 0, debounce, writing = false;
    function selectTab(tab) {
      for (const key of ['banners', 'articles']) {
        el('tab-' + key).classList.toggle('active', tab === key);
        el('pane-' + key).hidden = tab !== key;
      }
    }
    function renderContentsManager() {
      const { banners, articles, kpis } = data;
      document.getElementById('cnt-kpi-grid').innerHTML = html`
      <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-image"></i></span>Tổng số banner</div><div class="ad-kpi-value">${String(kpis.total_banners).padStart(2, '0')}</div><div class="ad-kpi-sub">Trên 05 trang chính</div></article>
      <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-circle-check"></i></span>Banner đang hiển thị</div><div class="ad-kpi-value">${String(kpis.active_banners).padStart(2, '0')}</div><div class="ad-kpi-sub up">Đang hoạt động</div></article>
      <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-newspaper"></i></span>Bài viết Cẩm nang</div><div class="ad-kpi-value">${String(kpis.total_articles).padStart(2, '0')}</div><div class="ad-kpi-sub">Câu chuyện trên trang Cẩm nang</div></article>
      <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-clock"></i></span>Cập nhật gần nhất</div><div class="ad-kpi-value" style="font-size:1.35rem;">${kpis.latest_update}</div><div class="ad-kpi-sub">Theo dữ liệu hệ thống</div></article>
    `;
      document.getElementById('cnt-banners-list').innerHTML = banners.length ? banners.map(b => {
        const sm = statuses[b.status] || {cls:'', label:'—'};
        return html`
        <div class="ad-cnt-banner-row">
          <div class="ad-cnt-banner-left">
            <img class="ad-cnt-banner-thumb" referrerpolicy="no-referrer" src="${b.img}" alt="${b.alt || b.name}">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:0.96rem;">${b.name}</strong>
                <span class="ad-pill ${sm.cls}">${sm.label}</span>
              </div>
              <small style="display:block;color:var(--ad-muted);margin:2px 0 6px;">${b.page}</small>
              <div style="font-size:0.82rem;"><strong>Tiêu đề:</strong> ${b.title}</div>
              <div style="font-size:0.8rem;color:var(--ad-muted);"><strong>Mô tả:</strong> ${b.desc}</div>
              <small style="display:block;color:#8b9890;margin-top:6px;">Cập nhật: ${b.updatedAt}</small>
            </div>
          </div>
          <div class="ad-cnt-banner-actions">
            <button type="button" class="ad-btn-outline" style="background:#f2faf4; color:var(--ad-green); border-color:#c6decb;" data-edit-banner="${b.id}">Chỉnh sửa</button>
            <button type="button" class="ad-btn-danger-outline" data-del-banner="${b.id}">Xóa</button>
          </div>
        </div>`;
      }).join('') : '<p style="text-align:center;color:var(--ad-muted);padding:18px;">Không tìm thấy banner phù hợp.</p>';
      document.getElementById('cnt-articles-grid').innerHTML = articles.length ? articles.map(a => {
        const sm = statuses[a.status] || {cls:'', label:'—'};
        return html`
        <article class="ad-cnt-art-card">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <span style="font-size:0.7rem;font-weight:800;color:var(--ad-gold);text-transform:uppercase;">${a.topic} · ${a.region} ${a.featured ? '· ★ NỔI BẬT' : ''}</span>
              <span class="ad-pill ${sm.cls}">${sm.label}</span>
            </div>
            <div class="ad-cnt-art-top">
              <img class="ad-cnt-art-thumb" referrerpolicy="no-referrer" src="${a.img}" alt="${a.title}">
              <div>
                <h3 style="font-family:'Playfair Display',serif; font-size:1.05rem; margin:0 0 6px;">${a.title}</h3>
                <p style="font-size:0.8rem; color:var(--ad-muted); margin:0;">${a.excerpt}</p>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid #eef2ee;gap:8px;flex-wrap:wrap;">
            <small style="color:var(--ad-muted);">${a.readTime} phút đọc · Cập nhật: ${a.updatedAt}</small>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ad-btn-outline" style="background:#f2faf4;color:var(--ad-green);border-color:#c6decb;" data-edit-article="${a.id}">Chỉnh sửa bài viết</button>
              <button type="button" class="ad-btn-outline" style="color:#c53b2f;border-color:#efc6c1;" data-del-article="${a.id}">Xóa</button>
            </div>
          </div>
        </article>`;
      }).join('') : '<p style="text-align:center;color:var(--ad-muted);padding:18px;grid-column:1/-1;">Chưa có bài viết Cẩm nang phù hợp.</p>';
      // Render Lịch sử cập nhật
      const logsToShow = expanded ? data.logs : data.logs.slice(0, 4);
      document.getElementById('cnt-logs-body').innerHTML = logsToShow.map(l => html`
      <tr>
        <td><strong>${l.item}</strong></td>
        <td style="color:var(--ad-green); font-weight:700;">${l.action}</td>
        <td>${l.actor}</td>
        <td style="color:var(--ad-muted);">${l.time}</td>
      </tr>`).join('');
      button('toggle-logs').hidden = data.logs.length <= 4;
      button('toggle-logs').textContent = expanded ? 'Thu gọn' : 'Xem tất cả';
      if (!logsToShow.length) el('logs-body').innerHTML = '<tr><td colspan="4">Chưa có lịch sử cập nhật.</td></tr>';
    }

    const filters = {
      banner_page: 'banner-page', banner_status: 'banner-status', banner_search: 'banner-search',
      article_topic: 'art-topic', article_region: 'art-region', article_status: 'art-status',
      article_search: 'art-search'
    };
    async function loadAdminContents() {
      clearTimeout(debounce);
      const request = ++version;
      const query = new URLSearchParams();
      for (const [key, id] of Object.entries(filters)) {
        const value = el(id).value.trim();
        if (value && (key.endsWith('_search') || value !== 'all')) query.set(key, value);
      }
      data = null;
      for (const id of ['kpi-grid', 'banners-list', 'articles-grid', 'logs-body']) el(id).replaceChildren();
      button('toggle-logs').hidden = true;
      button('save-all').disabled = true;
      el('notice').textContent = 'Đang tải nội dung…';
      try {
        const result = await contentRequest(query.size ? '?' + query : '');
        if (request !== version) return;
        data = {
          kpis: result.kpis, banners: result.banners.map(mapBanner),
          articles: result.articles.map(mapArticle), logs: result.logs.map(mapLog)
        };
        renderContentsManager();
        el('notice').textContent = '';
      } catch (error) {
        if (request !== version) return;
        el('notice').textContent = (errors[error.status] || 'Không tải được nội dung. Kiểm tra kết nối.') + ' Chọn Tải lại dữ liệu để thử lại.';
      } finally {
        if (request === version) button('save-all').disabled = false;
      }
    }
    for (const id of Object.values(filters)) {
      if (id.endsWith('search')) {
        el(id).oninput = () => {
          version++;
          clearTimeout(debounce);
          debounce = setTimeout(loadAdminContents, 350);
        };
      } else el(id).onchange = loadAdminContents;
    }
    button('save-all').onclick = loadAdminContents;
    button('toggle-logs').onclick = () => {
      expanded = !expanded;
      if (data) renderContentsManager();
    };

    async function write(method, path, body, form) {
      if (writing) return;
      writing = true;
      if (form) form.inert = true;
      else cntSection.inert = true;
      try {
        await contentRequest(path, method, body);
        if (form && !form.closest('section').hidden) openSection('contents');
        else loadAdminContents();
      } catch (error) {
        const uncertain = !error.status || error.status >= 500;
        const message = errors[error.status] || 'Không nhận được phản hồi hợp lệ từ máy chủ.';
        alert(message + (uncertain ? ' Chưa xác nhận được kết quả. Hãy kiểm tra danh sách trước khi thử lại.' : ''));
        if (uncertain || error.status === 404) loadAdminContents();
      } finally {
        writing = false;
        if (form) form.inert = false;
        else cntSection.inert = false;
      }
    }

    // Khai báo tên trường API, hậu tố ID và giới hạn ký tự tại một nơi.
    const configs = [
      {
        kind: 'banner', prefix: 'bf', image: 'image_url', label: 'banner',
        fields: {
          banner_name: ['name', 150], target_page: ['page', 100], status: ['status'],
          alt_text: ['alt', 255], eyebrow: ['eyebrow', 150], title: ['title', 255],
          description: ['desc'], btn_text: ['btn-text', 100], btn_url: ['btn-url', 255],
          start_date: ['start'], end_date: ['end'], display_order: ['order']
        }
      },
      {
        kind: 'article', prefix: 'af', image: 'cover_image', label: 'bài viết',
        fields: {
          title: ['title', limits.title], subtitle: ['subtitle', 150], topic: ['topic', 80],
          region: ['region', 50], read_time_minutes: ['readtime'], status: ['status'],
          is_featured: ['featured'], excerpt: ['excerpt'], content_body: ['body'],
          image_alt: ['img-alt', 255], link_url: ['link', 255], keywords: ['keywords', 255],
          seo_description: ['seo', 500]
        }
      }
    ];
    const defaults = { status: 'active', display_order: 1, read_time_minutes: 5, link_url: 'products.html' };
    function validateField(input, name, value, max) {
      if (input.required && !value) return 'Vui lòng nhập đầy đủ thông tin.';
      if (max && [...value].length > max) return 'Tối đa ' + max + ' ký tự.';
      if (['description', 'excerpt'].includes(name) && bytes(value) > limits.text) return 'Tối đa 65.535 byte.';
      if (name === 'content_body' && bytes(value) > limits.medium) return 'Nội dung quá dài.';
      if (input.type === 'number' && (!Number.isInteger(+value) || +value < 1 || +value > limits.int))
        return 'Nhập số nguyên từ 1 đến 2.147.483.647.';
      if (input.type === 'date' && value && (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) || !input.valueAsDate))
        return 'Vui lòng chọn ngày hợp lệ.';
      if (name === 'status' && !Object.hasOwn(statuses, value)) return 'Chọn trạng thái hợp lệ.';
      if (['btn_url', 'link_url'].includes(name) && value && !safePath(value)) return 'Dùng đường dẫn nội bộ hoặc URL HTTPS.';
      return '';
    }

    async function processContentImage(file, budget) {
      const type = file.type;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) throw new Error();
      const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const magic = String.fromCharCode(...head);
      if (type === 'image/jpeg' && !magic.startsWith('\xff\xd8\xff') ||
          type === 'image/png' && !magic.startsWith('\x89PNG\r\n\x1a\n') ||
          type === 'image/webp' && !(magic.startsWith('RIFF') && magic.endsWith('WEBP'))) throw new Error();
      const bitmap = await createImageBitmap(file);
      try {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        const side = Math.max(bitmap.width, bitmap.height);
        for (let size = Math.min(1600, side); ; size = Math.floor(size * 0.8)) {
          canvas.width = Math.max(1, Math.round(bitmap.width * size / side));
          canvas.height = Math.max(1, Math.round(bitmap.height * size / side));
          context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          for (const quality of [0.9, 0.8, 0.7]) {
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
            if (!blob || blob.type !== 'image/webp' || 23 + 4 * Math.ceil(blob.size / 3) > budget) continue;
            return await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(blob);
            });
          }
          if (size * 0.8 < 480) break;
        }
        throw new Error();
      } finally {
        bitmap.close();
      }
    }

    function setupEditor({ kind, prefix, image, label, fields }) {
      const group = kind + 's';
      const path = '/' + group;
      const form = el(kind + '-form');
      const field = name => el(prefix + '-' + name);
      const action = name => button(prefix + '-' + name);
      const source = field('source');
      const article = kind === 'article';
      let current, selected, compressed, generation = 0, processing = false;

      function preview(url) {
        const img = field('preview');
        img.hidden = !url;
        if (url) img.src = url;
        else img.removeAttribute('src');
      }
      function updateBadge() {
        const status = statuses[field('status').value];
        field('pub-badge').className = 'ad-pill ' + (status?.cls || '');
        field('pub-badge').textContent = status?.label || 'Chọn trạng thái';
      }
      function open(item) {
        if (writing || form.inert) return;
        current = item;
        generation++;
        processing = false;
        selected = compressed = null;
        form.reset();
        for (const [name, [suffix]] of Object.entries(fields)) {
          const input = field(suffix);
          const value = item ? item.raw[name] : defaults[name];
          if (input.options) {
            input.querySelector('[data-legacy]')?.remove();
            if (name !== 'status' && value && !Array.from(input.options).some(o => o.value === value)) {
              const option = new Option(value, value);
              option.dataset.legacy = 'true';
              input.add(option);
            }
          }
          if (input.type === 'checkbox') input.checked = value === true;
          else input.value = value ?? '';
          input.setCustomValidity('');
        }
        field('id').value = item?.id ?? '';
        source.value = item?.img && !item.img.startsWith('data:') ? item.img : '';
        source.setCustomValidity('');
        preview(item?.img);
        updateBadge();
        const heading = el(article ? 'art-form-title' : 'banner-form-title');
        heading.textContent = item ? 'Chỉnh sửa: ' + (item.name ?? item.title) : 'Thêm ' + label + ' mới';
        action('submit').textContent = item ? 'Cập nhật ' + label : article ? 'Lưu bài viết' : 'Thêm banner';
        if (article) {
          field('author').value = item?.raw.author_name ?? '';
          field('updated').value = item?.updatedAt ?? '';
        }
        openSection('content-' + kind + '-form');
        if (article && [...field('title').value].length > limits.title)
          alert('Tiêu đề cũ dài hơn ' + limits.title + ' ký tự. Vui lòng chỉnh lại trước khi lưu.');
      }

      const imageBudget = Math.floor(limits.image / 3) * 4 + 24;
      async function choose(file) {
        if (!file || writing || form.inert) return;
        const ticket = ++generation;
        processing = true;
        try {
          const url = await processContentImage(file, imageBudget);
          if (ticket !== generation) return;
          selected = file;
          compressed = url;
          source.value = '';
          preview(url);
        } catch {
          if (ticket === generation) alert('Không đọc hoặc nén được ảnh. Hãy chọn JPEG, PNG, WebP khác hoặc dùng URL HTTPS.');
        } finally {
          if (ticket === generation) processing = false;
        }
      }
      action('choose').onclick = () => field('file').click();
      field('file').onchange = e => {
        choose(e.target.files[0]);
        e.target.value = '';
      };
      field('dropzone').ondragover = e => e.preventDefault();
      field('dropzone').ondrop = e => {
        e.preventDefault();
        choose(e.dataTransfer.files[0]);
      };
      source.oninput = () => {
        generation++;
        processing = false;
        selected = compressed = null;
      };
      source.onchange = () => {
        const url = source.value.trim();
        preview(url ? (safePath(url, true) ? url : '') : current?.img);
      };
      field('status').onchange = updateBadge;
      form.oninput = e => e.target.setCustomValidity?.('');

      function buildPayload(draft) {
        const payload = {};
        for (const [name, [suffix, max]] of Object.entries(fields)) {
          const input = field(suffix);
          const value = input.type === 'checkbox' ? input.checked : input.value.trim();
          input.setCustomValidity(validateField(input, name, value, max));
          payload[name] = input.type === 'number' ? Number(value) : value;
        }
        if (draft) payload.status = 'draft';
        if (payload.start_date && payload.end_date && payload.end_date < payload.start_date)
          field('end').setCustomValidity('Ngày kết thúc không được trước ngày bắt đầu.');
        const url = source.value.trim();
        source.setCustomValidity(url && !safePath(url, true) ? 'Dùng đường dẫn ảnh nội bộ hoặc URL HTTPS hợp lệ.' : '');
        if (!form.reportValidity()) return null;
        if (url && url !== current?.img) payload[image] = url;
        return payload;
      }

      async function submit(draft) {
        if (writing || processing) {
          if (processing) alert('Vui lòng đợi xử lý ảnh.');
          return;
        }
        const payload = buildPayload(draft);
        if (!payload) return;
        if (selected) {
          const room = limits.target - bytes(JSON.stringify({ ...payload, [image]: '' }));
          const ticket = generation;
          processing = true;
          form.inert = true;
          try {
            payload[image] = compressed.length <= room ? compressed : await processContentImage(selected, room);
          } catch {
            alert(errors[413]);
            return;
          } finally {
            processing = false;
            form.inert = false;
          }
          if (ticket !== generation || form.closest('section').hidden) return;
        }
        const body = JSON.stringify(payload);
        if (bytes(body) > limits.hard) return alert(errors[413]);
        await write(current ? 'PUT' : 'POST', current ? path + '/' + current.id : path, body, form);
      }
      form.noValidate = true;
      form.onsubmit = e => { e.preventDefault(); submit(false); };
      action('draft').onclick = () => submit(true);
      action('cancel').onclick = button('back-' + kind).onclick = () => openSection('contents');
      button('add-' + kind).onclick = () => open(null);
      el('tab-' + group).onclick = () => selectTab(group);
      el('pane-' + group).onclick = e => {
        const edit = e.target.closest('[data-edit-' + kind + ']');
        const remove = e.target.closest('[data-del-' + kind + ']');
        if (writing || (!edit && !remove)) return;
        const id = Number((edit || remove).getAttribute('data-' + (edit ? 'edit-' : 'del-') + kind));
        const item = data?.[group].find(row => row.id === id);
        if (!item || !Number.isSafeInteger(id) || id <= 0) return;
        if (edit) open(item);
        else if (confirm('Xóa vĩnh viễn ' + label + ' “' + (item.name ?? item.title) + '”? Không thể hoàn tác.'))
          write('DELETE', path + '/' + id);
      };
    }
    configs.forEach(setupEditor);
    return { loadAdminContents };
  })();
  // Thanh công cụ định dạng nội dung bài viết
  document.getElementById('cnt-af-toolbar')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-fmt]');
    if (!btn) return;
    const ta = document.getElementById('cnt-af-body');
    const snippets = { bold: '**chữ đậm**', italic: '*chữ nghiêng*', underline: '<u>gạch chân</u>', h1: '\n# Tiêu đề lớn\n', h2: '\n## Tiêu đề mục\n', list: '\n- Ý thứ nhất\n- Ý thứ hai\n', quote: '\n> Trích dẫn văn hóa...\n' };
    const pos = ta.selectionStart || ta.value.length;
    const add = snippets[btn.dataset.fmt] || '';
    ta.value = ta.value.slice(0, pos) + add + ta.value.slice(pos);
    ta.focus();
  });
/* =====================================================
   PHÂN HỆ KIỂM DUYỆT ĐÁNH GIÁ
===================================================== */

  function renderReviewsManager() {
    window.dispatchEvent(new Event('admin-reviews-open'));
  }

  /* ===== QUẢN LÝ HÀNH TRÌNH GIẢI MÃ (CÂU ĐỐ, ĐÁP ÁN & GỢI Ý) ===== */
  const QUIZ_ADMIN_KEY = 'netviet_admin_quizzes_v1';
  const DEFAULT_QUIZZES = [
    {
      id: 1,
      code: 'GM001',
      title: 'Chạm đất, nặn nên câu chuyện',
      desc: 'Hành trình khám phá làng gốm: từng giọt mồ hôi trên bàn xoay và nét men.',
      category: 'Làng nghề truyền thống',
      experience: 'Trải nghiệm làm gốm Bát Tràng',
      region: 'Miền Bắc',
      status: 'published',
      plays: 126,
      completionRate: 78,
      updatedAt: '04/12/2026',
      img: 'images/pottery-main.jpg',
      ordered: true,
      attemptsPerQuestion: 3,
      endMessage: 'Mỗi trải nghiệm, một mảnh ghép. Mỗi hành trình, một câu chuyện trọn vẹn.',
      clues: [
        { id: 1, title: 'Manh mối 01 - Bí mật của đất', desc: 'Hiểu hồn của đất sét nguyên bản Bát Tràng' },
        { id: 2, title: 'Manh mối 02 - Bàn tay người thợ', desc: 'Khám phá kỹ thuật vuốt tạo hình trên bàn xoay' }
      ],
      challenges: [
        {
          id: 101,
          type: 'Trắc nghiệm',
          title: 'Đi tìm bí mật của đất sét',
          level: 'Dễ',
          question: 'Trước khi trở thành một món đồ gốm hoàn chỉnh, đất sét cần được xử lý như thế nào để có thể tạo hình?',
          hint: 'Chọn một phương án đúng nhất về khâu làm sạch đất.',
          clue: 'Manh mối 01',
          options: [
            'Phơi khô hoàn toàn rồi đưa trực tiếp vào lò nung',
            'Làm sạch, nhào luyện kỹ để loại bỏ tạp chất',
            'Trộn thêm sơn màu trước khi tạo hình',
            'Để nguyên đất lấy từ tự nhiên'
          ],
          correctIndex: 1,
          fbCorrect: 'Chính xác! Bạn đã khám phá ra bí mật đầu tiên.',
          fbWrong: 'Chưa chính xác, hãy xem lại cách chuẩn bị đất sét nhé!',
          explain: 'Đất sét được xử lý để loại bỏ tạp chất, đạt độ dẻo phù hợp trước khi tạo hình.'
        },
        {
          id: 102,
          type: 'Quan sát ảnh',
          title: 'Bí mật phía sau bàn xoay',
          level: 'Trung bình',
          question: 'Trong quá trình tạo hình trên bàn xoay, người thợ cần giữ đôi tay và lực tác động như thế nào để sản phẩm cân đối?',
          hint: 'Quan sát sự phối hợp của hai bàn tay khi bàn xoay quay đều.',
          clue: 'Manh mối 02',
          options: [
            'Giữ lực ấn thật mạnh một bên thành gốm',
            'Đặt tay nhẹ nhàng và giữ lực đều tay',
            'Ngừng bàn xoay liên tục để nắn lại'
          ],
          correctIndex: 1,
          fbCorrect: 'Tuyệt vời! Bạn đã hiểu nhịp điệu của bàn xoay.',
          fbWrong: 'Thử quan sát lại cách nghệ nhân giữ tâm bàn xoay nhé!',
          explain: 'Lực đều tay giúp thành gốm mỏng, tròn và không bị méo khi nung.'
        }
      ]
    },
    {
      id: 2,
      code: 'GM002',
      title: 'Ánh sáng từ bàn tay phố Hội',
      desc: 'Giải mã nghề làm đèn lồng thủ công và ý nghĩa sắc màu phố cổ.',
      category: 'Làng nghề truyền thống',
      experience: 'Làm đèn lồng Hội An',
      region: 'Miền Trung',
      status: 'published',
      plays: 86,
      completionRate: 71,
      updatedAt: '03/12/2026',
      img: 'images/related-1.jpg',
      ordered: true,
      attemptsPerQuestion: 3,
      endMessage: 'Ánh đèn lồng lưu giữ ký ức trăm năm của phố Hội.',
      clues: [{ id: 1, title: 'Manh mối 01 - Khung tre uốn cong', desc: 'Tre già ngâm nước chống mối mọt' }],
      challenges: [
        {
          id: 201,
          type: 'Trắc nghiệm',
          title: 'Chất liệu khung đèn lồng',
          level: 'Dễ',
          question: 'Loại vật liệu nào thường được chọn để uốn khung đèn lồng Hội An bền đẹp?',
          hint: 'Vật liệu tự nhiên có độ dẻo dai cao.',
          clue: 'Manh mối 01',
          options: ['Tre già đã xử lý', 'Nhựa dẻo tổng hợp', 'Sắt đặc'],
          correctIndex: 0,
          fbCorrect: 'Chuẩn xác! Tre già giúp khung đèn nhẹ và bền.',
          fbWrong: 'Chưa đúng rồi, thử nghĩ đến chất liệu truyền thống nhé!',
          explain: 'Tre được ngâm nước muối chống mối mọt trước khi vót nan làm khung.'
        }
      ]
    },
    {
      id: 3,
      code: 'GM004',
      title: 'Bí mật ruộng bậc thang',
      desc: 'Tìm hiểu tri thức canh tác vùng cao Tây Bắc.',
      category: 'Thiên nhiên & bản địa',
      experience: 'Khám phá ruộng bậc thang',
      region: 'Miền Bắc',
      status: 'draft',
      plays: 0,
      completionRate: 0,
      updatedAt: '02/12/2026',
      img: 'images/about-landscape.jpg',
      ordered: true,
      attemptsPerQuestion: 3,
      endMessage: 'Từng thửa ruộng là dấu ấn hài hòa giữa con người và núi rừng.',
      clues: [],
      challenges: []
    }
  ];

let adminQuizzes = [];
let quizKpi = null;
let pendingQuizJourney = null;

async function loadQuizzesFromApi() {
  document.getElementById('btn-quiz-reset')?.setAttribute('hidden', '');

  try {
    const result = await apiRequest('/admin/puzzles');

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error('Dữ liệu danh sách hành trình không hợp lệ.');
    }

    quizKpi = result.kpi;
    adminQuizzes = result.data.map(item => ({
      ...item,
      status: item.status === 'active' ? 'published' : item.status
    }));

    renderQuizzesManager();
  } catch (error) {
    alert(`Không tải được danh sách hành trình: ${error.message}`);
  }
}

  let quizLogs = [
    { title: 'Cập nhật thử thách "Đi tìm bí mật của đất sét"', time: '04/12/2026 · 09:10 · Admin' },
    { title: 'Xuất bản hành trình "Ánh sáng từ bàn tay phố Hội"', time: '03/12/2026 · 14:22 · Admin' },
    { title: 'Tạo bản nháp "Bí mật ruộng bậc thang"', time: '02/12/2026 · 11:35 · Admin' }
  ];

  const QUIZ_STATUS_META = {
    published: { label: 'Đang xuất bản', cls: 'ok' },
    draft: { label: 'Bản nháp', cls: 'warn' },
    hidden: { label: 'Tạm ẩn', cls: '' }
  };

  let quizActiveTab = 'all';
  let currentQuizId = null;
  let currentJourneyKey = null;
  let currentExperiencePuzzles = [];
  let formOptions = [];
  let formCorrectIdx = 0;

  function saveQuizzes() {
    try { localStorage.setItem(QUIZ_ADMIN_KEY, JSON.stringify(adminQuizzes)); } catch (e) { }
  }

  function pushQuizLog(title) {
    const now = new Date();
    const t = `${now.toLocaleDateString('vi-VN')} · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} · Admin`;
    quizLogs.unshift({ title, time: t });
    if (quizLogs.length > 6) quizLogs.pop();
  }

  function renderQuizzesManager() {
    if (!quizzesSection) return;
    const totalChallenges = adminQuizzes.reduce(
      (sum, q) => sum + Number(q.total_puzzles || 0),
      0
    );
    const pubCnt = adminQuizzes.filter(q => q.status === 'published').length;
    const draftCnt = adminQuizzes.length - pubCnt;

    document.getElementById('quiz-kpi-grid').innerHTML = [
      { icon: 'fa-puzzle-piece', cls: 'green', label: 'Hành trình giải mã', val: String(adminQuizzes.length).padStart(2, '0'), sub: 'Được gắn với trải nghiệm' },
      { icon: 'fa-list-check', cls: 'gold', label: 'Tổng thử thách', val: String(totalChallenges).padStart(2, '0'), sub: 'Gồm các loại hình đang hỗ trợ' },
      { icon: 'fa-circle-check', cls: 'green', label: 'Đang xuất bản', val: String(pubCnt).padStart(2, '0'), sub: 'Hiển thị trên trang người dùng' },
      { icon: 'fa-pen-to-square', cls: 'gold', label: 'Bản nháp / Tạm ẩn', val: String(draftCnt).padStart(2, '0'), sub: 'Cần rà soát hoặc biên tập' }
    ].map(k => `
      <article class="ad-card">
        <div class="ad-kpi-label"><span class="ad-kpi-icon ${k.cls}"><i class="fa-solid ${k.icon}"></i></span>${k.label}</div>
        <div class="ad-kpi-value">${k.val}</div>
        <div class="ad-kpi-sub">${k.sub}</div>
      </article>
    `).join('');

    const counts = {
      all: adminQuizzes.length,
      published: pubCnt,
      draft: adminQuizzes.filter(q => q.status === 'draft').length,
      hidden: adminQuizzes.filter(q => q.status === 'hidden').length
    };
    const tabDefs = [['all', 'Tất cả'], ['published', 'Đang xuất bản'], ['draft', 'Bản nháp'], ['hidden', 'Tạm ẩn']];
    document.getElementById('quiz-tabs').innerHTML = tabDefs.map(([k, lbl]) =>
      `<button type="button" class="ad-pill-tab ${quizActiveTab === k ? 'active' : ''}" data-quiz-tab="${k}">${lbl} (${counts[k]})</button>`
    ).join('');

    const kw = (document.getElementById('quiz-search')?.value || '').trim().toLowerCase();
    const st = document.getElementById('quiz-status-filter')?.value || 'all';

    const toUiStatus = status => status === 'active' ? 'published' : status;

    const list = adminQuizzes.filter(q => {
      const status = toUiStatus(q.status);
      const matchesTab = quizActiveTab === 'all' || status === quizActiveTab;
      const matchesStatus = st === 'all' || status === toUiStatus(st);
      const searchText = `${q.experience_name || ''} ${q.journey_key || ''}`.toLowerCase();

      return matchesTab && matchesStatus && (!kw || searchText.includes(kw));
    });

    document.getElementById('quiz-table-body').innerHTML = list.length ? list.map(q => {
      const uiStatus = q.status === 'active' ? 'published' : q.status;
      const meta = QUIZ_STATUS_META[uiStatus] || QUIZ_STATUS_META.draft;
      return `
        <tr>
          <td>
            <strong>${escapeQuizHtml(q.journey_key)}</strong>
            <small style="display:block; color:var(--ad-muted);">${escapeQuizHtml(q.experience_name)}</small>
          </td>
          <td><strong>${escapeQuizHtml(q.experience_name)}</strong></td>
          <td>
            <strong>${escapeQuizHtml(String(q.total_puzzles || 0).padStart(2, '0'))}</strong>
            <small style="display:block; color:var(--ad-muted);">thử thách</small>
          </td>
          <td><span class="ad-pill ${meta.cls}">${meta.label}</span></td>
          <td>
            <strong>${escapeQuizHtml(q.participants_count || 0)}</strong>
            <small style="display:block; color:var(--ad-muted);">người tham gia</small>
          </td>
          <td>—</td>
          <td style="color:var(--ad-muted);">
            ${escapeQuizHtml(q.updated_at ? new Date(q.updated_at).toLocaleDateString('vi-VN') : '—')}
          </td>
          <td>
            <button type="button" class="ad-icon-btn" title="Xem chi tiết hành trình"
              data-qz-open="${escapeQuizHtml(q.experience_id)}" data-qz-journey="${escapeQuizHtml(q.journey_key)}">
              <i class="fa-regular fa-eye"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('') : '<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--ad-muted);">Không có hành trình giải mã nào phù hợp.</td></tr>';

    document.getElementById('quiz-range-info').textContent = `Hiển thị ${list.length} / ${adminQuizzes.length} hành trình`;

    const totalParticipants = Number(quizKpi?.total_participants || 0);

    document.getElementById('quiz-eff-stats').innerHTML = `
      <div class="ad-quiz-stat">
        <strong>${totalParticipants}</strong>
        <small>Tổng người tham gia</small>
      </div>
      <div class="ad-quiz-stat">
        <strong>${quizKpi?.total_puzzles || 0}</strong>
        <small>Tổng thử thách</small>
      </div>
      <div class="ad-quiz-stat">
        <strong>${quizKpi?.active_journeys || 0}</strong>
        <small>Hành trình đang hoạt động</small>
      </div>
    `;

    document.getElementById('quiz-eff-bars').innerHTML = '';

    document.getElementById('quiz-activity-logs').innerHTML = quizLogs.map(l => `
      <div class="ad-bk-tl-item">
        <strong>${l.title}</strong>
        <small>${l.time}</small>
      </div>
    `).join('');
  }

  function renderQuizDetail(quizId) {
    currentQuizId = quizId;
    const q = adminQuizzes.find(x => x.id === quizId);
    if (!q) return openSection('quizzes');
    const meta = QUIZ_STATUS_META[q.status] || QUIZ_STATUS_META.draft;

    document.getElementById('qz-det-hero').innerHTML = `
      <div class="ad-qz-hero">
        <img src="${q.img}" alt="${q.title}">
        <div style="flex:1; min-width:240px;">
          <div style="display:flex; gap:8px; align-items:center; margin-bottom:6px; flex-wrap:wrap;">
            <span class="ad-pill" style="background:#eef5f0; color:var(--ad-green);">${q.code} · ${q.category}</span>
            <span class="ad-pill ${meta.cls}">${meta.label}</span>
          </div>
          <h2 style="margin:0 0 6px; font-family:'Playfair Display', serif; font-size:1.55rem;">${q.title}</h2>
          <p style="margin:0 0 10px; font-size:0.86rem; color:var(--ad-muted);">${q.desc}</p>
          <small style="color:var(--ad-muted);">${q.experience} · Cập nhật ${q.updatedAt} · ${q.plays} lượt tham gia</small>
        </div>
      </div>
    `;

    document.getElementById('qz-det-kpis').innerHTML = [
      { label: 'Tổng thử thách', val: String(q.challenges.length).padStart(2, '0'), sub: 'Câu đố trong hành trình' },
      { label: 'Manh mối', val: String(q.clues.length).padStart(2, '0'), sub: 'Dữ liệu mở khóa' },
      { label: 'Tỷ lệ hoàn thành', val: `${q.completionRate}%`, sub: 'Theo lượt tham gia' },
      { label: 'Lượt tham gia', val: String(q.plays), sub: 'Đã chơi hành trình' }
    ].map(k => `
      <article class="ad-card">
        <div class="ad-kpi-label">${k.label}</div>
        <div class="ad-kpi-value">${k.val}</div>
        <div class="ad-kpi-sub">${k.sub}</div>
      </article>
    `).join('');

    document.getElementById('qz-challenges-list').innerHTML = q.challenges.length ? q.challenges.map((c, idx) => `
      <div class="ad-qz-challenge-card">
        <div class="ad-qz-challenge-head">
          <div style="display:flex; gap:12px; align-items:flex-start;">
            <span class="ad-qz-num">${String(idx + 1).padStart(2, '0')}</span>
            <div>
              <strong style="font-size:0.95rem;">${c.title}</strong>
              <small style="display:block; color:var(--ad-muted);">${c.level} · ${c.clue || 'Chưa gắn manh mối'}</small>
            </div>
          </div>
          <span class="ad-pill ok">${c.type}</span>
        </div>
        <p style="margin:0; font-size:0.85rem; color:var(--ad-ink);">${c.question}</p>
        <div class="ad-qz-answer-preview">
          <strong>Đáp án đúng:</strong> ${c.options[c.correctIndex] || 'Chưa thiết lập'}
          ${c.hint ? `<div style="margin-top:4px; color:var(--ad-muted);"><strong>Gợi ý:</strong> ${c.hint}</div>` : ''}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <button type="button" class="ad-btn-outline" data-ch-edit="${c.id}"><i class="fa-regular fa-pen-to-square"></i> Chỉnh sửa</button>
          <div class="ad-qz-actions">
            <button type="button" class="ad-icon-btn" title="Lên" data-ch-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="ad-icon-btn" title="Xuống" data-ch-down="${idx}" ${idx === q.challenges.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="ad-icon-btn danger" title="Xóa câu đố" data-ch-del="${c.id}"><i class="fa-regular fa-trash-can"></i></button>
          </div>
        </div>
      </div>
    `).join('') : '<p style="text-align:center; color:var(--ad-muted); padding:20px;">Chưa có câu đố nào. Hãy bấm "+ Thêm thử thách".</p>';

    document.getElementById('qz-clues-list').innerHTML = q.clues.length ? q.clues.map(cl => `
      <div class="ad-qz-clue-row">
        <div>
          <strong style="display:block; font-size:0.86rem;">${cl.title}</strong>
          <small style="color:var(--ad-muted);">${cl.desc}</small>
        </div>
        <div class="ad-qz-actions">
          <button type="button" class="ad-icon-btn" data-clue-edit="${cl.id}" title="Sửa manh mối"><i class="fa-regular fa-pen-to-square"></i></button>
          <button type="button" class="ad-icon-btn danger" data-clue-del="${cl.id}" title="Xóa manh mối"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      </div>
    `).join('') : '<p style="font-size:0.82rem; color:var(--ad-muted); margin:0;">Chưa có manh mối nào.</p>';

    document.getElementById('qz-end-message').value = q.endMessage || '';
    document.getElementById('qz-cfg-ordered').checked = Boolean(q.ordered);
    document.getElementById('qz-cfg-attempts').value = q.attemptsPerQuestion || 3;
    document.getElementById('qz-pub-note').textContent = q.status === 'published'
      ? 'Hành trình đang xuất bản và hiển thị trên website.'
      : 'Hành trình đang ở chế độ Nháp / Tạm ẩn.';

    openSection('quiz-detail');
  }

  function escapeQuizHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  function puzzleAnswerSummary(puzzle) {
    const answer = puzzle.answer_config || {};
    const options = Array.isArray(puzzle.options) ? puzzle.options : [];

    if (puzzle.puzzle_type === 'mcq') {
      const correctKey = String(answer.correctOption || '');
      const correctOption = options.find(option =>
        String(option.key || '').toUpperCase() === correctKey.toUpperCase()
      );
      return correctOption
        ? `${correctKey}: ${correctOption.label}`
        : correctKey || 'Chưa thiết lập';
    }

    if (puzzle.puzzle_type === 'keyword_text') {
      return Array.isArray(answer.keywords) && answer.keywords.length
        ? `Từ khóa: ${answer.keywords.join(', ')}`
        : 'Chưa thiết lập từ khóa';
    }

    if (puzzle.puzzle_type === 'order') {
      const titlesById = new Map(options.map(option => [
        String(option.stepId),
        String(option.title || option.stepId)
      ]));
      const order = Array.isArray(answer.correctOrder) ? answer.correctOrder : [];
      return order.length
        ? `Thứ tự đúng: ${order.map(stepId => titlesById.get(String(stepId)) || String(stepId)).join(' → ')}`
        : 'Chưa thiết lập thứ tự';
    }

    return 'Chưa thiết lập';
  }

  function renderApiQuizDetail(journey, experience, puzzles) {
    currentQuizId = Number(journey.experience_id);
    currentJourneyKey = journey.journey_key;
    const status = journey.status === 'active' ? 'published' : journey.status;
    const statusMeta = QUIZ_STATUS_META[status] || QUIZ_STATUS_META.draft;
    const escape = escapeQuizHtml;
    const updatedAt = journey.updated_at
      ? new Date(journey.updated_at).toLocaleDateString('vi-VN')
      : '—';

    document.getElementById('qz-det-hero').innerHTML = `
      <div class="ad-qz-hero">
        <div style="flex:1; min-width:240px;">
          <div style="display:flex; gap:8px; align-items:center; margin-bottom:6px; flex-wrap:wrap;">
            <span class="ad-pill" style="background:#eef5f0; color:var(--ad-green);">
              ${escape(journey.journey_key)}
            </span>
            <span class="ad-pill ${statusMeta.cls}">${statusMeta.label}</span>
          </div>
          <h2 style="margin:0 0 6px; font-family:'Playfair Display', serif; font-size:1.55rem;">
            ${escape(experience.experience_name)}
          </h2>
          <p style="margin:0 0 10px; font-size:0.86rem; color:var(--ad-muted);">
            Hành trình ${escape(journey.journey_key)}
          </p>
          <small style="color:var(--ad-muted);">
            ${escape(experience.experience_id)} · Cập nhật ${escape(updatedAt)}
          </small>
        </div>
      </div>
    `;

    const shardCount = puzzles.filter(puzzle => puzzle.shard?.mark).length;
    const solvedCount = puzzles.reduce(
      (sum, puzzle) => sum + Number(puzzle.solved_users_count || 0),
      0
    );
    document.getElementById('qz-det-kpis').innerHTML = [
      { label: 'Tổng thử thách', val: puzzles.length, sub: 'Câu đố trong hành trình' },
      { label: 'Manh mối', val: shardCount, sub: 'Mảnh ghép đã cấu hình' },
      { label: 'Người tham gia', val: Number(journey.participants_count || 0), sub: 'Theo dữ liệu Backend' },
      { label: 'Lượt giải đúng', val: solvedCount, sub: 'Tổng trên các câu đố' }
    ].map(kpi => `
      <article class="ad-card">
        <div class="ad-kpi-label">${kpi.label}</div>
        <div class="ad-kpi-value">${kpi.val}</div>
        <div class="ad-kpi-sub">${kpi.sub}</div>
      </article>
    `).join('');

    document.getElementById('qz-challenges-list').innerHTML = puzzles.length
      ? puzzles.map(puzzle => {
        const typeLabels = {
          mcq: 'Trắc nghiệm',
          keyword_text: 'Nhập từ khóa',
          order: 'Sắp xếp'
        };
        const options = Array.isArray(puzzle.options) ? puzzle.options : [];
        const optionsHtml = options.length
          ? `<ul style="margin:8px 0 0; padding-left:22px;">${options.map(option => `
              <li>${escape(option.label ? `${option.key ? `${option.key}. ` : ''}${option.label}` : option.title || option.stepId || '')}${option.desc ? ` — ${escape(option.desc)}` : ''}</li>
            `).join('')}</ul>`
          : '';
        const shard = puzzle.shard || {};

        return `
          <div class="ad-qz-challenge-card">
            <div class="ad-qz-challenge-head">
              <div style="display:flex; gap:12px; align-items:flex-start;">
                <span class="ad-qz-num">${String(puzzle.puzzle_order).padStart(2, '0')}</span>
                <div>
                  <strong style="font-size:0.95rem;">${escape(puzzle.title)}</strong>
                  <small style="display:block; color:var(--ad-muted);">
                    ${escape(typeLabels[puzzle.puzzle_type] || puzzle.puzzle_type)}
                    · ${escape(shard.code || 'Chưa có mã manh mối')}
                  </small>
                </div>
              </div>
              <div class="ad-qz-actions" style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <select class="ad-input" style="width:auto; min-width:132px; padding:6px 8px; font-size:0.75rem;"
                  data-puzzle-status="${escape(puzzle.puzzle_id)}"
                  data-current-status="${escape(puzzle.status)}" aria-label="Trạng thái câu đố ${escape(puzzle.puzzle_order)}">
                  <option value="active" ${puzzle.status === 'active' ? 'selected' : ''}>Đang hoạt động</option>
                  <option value="draft" ${puzzle.status === 'draft' ? 'selected' : ''}>Bản nháp</option>
                  <option value="hidden" ${puzzle.status === 'hidden' ? 'selected' : ''}>Tạm ẩn</option>
                </select>
                <button type="button" class="ad-icon-btn danger" title="Xóa câu đố"
                  data-puzzle-delete="${escape(puzzle.puzzle_id)}"
                  aria-label="Xóa câu đố ${escape(puzzle.title)}">
                  <i class="fa-regular fa-trash-can"></i>
                </button>
              </div>
            </div>
            <p style="margin:0; font-size:0.85rem; color:var(--ad-ink);">${escape(puzzle.question)}</p>
            ${optionsHtml}
            <div class="ad-qz-answer-preview">
              <strong>Đáp án cấu hình:</strong> ${escape(puzzleAnswerSummary(puzzle))}
              ${puzzle.hint ? `<div style="margin-top:4px; color:var(--ad-muted);"><strong>Gợi ý:</strong> ${escape(puzzle.hint)}</div>` : ''}
              <div style="margin-top:4px; color:var(--ad-muted);">
                <strong>Manh mối:</strong> ${escape(shard.mark || '—')} · ${escape(shard.label || '—')}
              </div>
            </div>
          </div>
        `;
      }).join('')
      : '<p style="text-align:center; color:var(--ad-muted); padding:20px;">Hành trình này hiện chưa có câu đố.</p>';

    document.getElementById('qz-clues-list').innerHTML = puzzles.length
      ? puzzles.map(puzzle => {
        const shard = puzzle.shard || {};
        return `
          <div class="ad-qz-clue-row">
            <div>
              <strong style="display:block; font-size:0.86rem;">
                ${escape(shard.code || `Manh mối ${puzzle.puzzle_order}`)}
              </strong>
              <small style="color:var(--ad-muted);">
                ${escape(shard.mark || '—')} · ${escape(shard.label || 'Chưa có mô tả')}
              </small>
            </div>
          </div>
        `;
      }).join('')
      : '<p style="font-size:0.82rem; color:var(--ad-muted); margin:0;">Chưa có manh mối nào.</p>';

    document.getElementById('qz-end-message').value = '';
    document.getElementById('qz-end-message').disabled = true;
    document.getElementById('qz-cfg-ordered').checked = false;
    document.getElementById('qz-cfg-ordered').disabled = true;
    document.getElementById('qz-cfg-attempts').value = '';
    document.getElementById('qz-cfg-attempts').disabled = true;
    const canBulkUpdateStatus = canUpdateCurrentJourneyStatus();
    const publishButton = document.getElementById('btn-qz-publish');
    const draftButton = document.getElementById('btn-qz-draft');
    publishButton.disabled = !canBulkUpdateStatus;
    publishButton.textContent = status === 'published' ? 'Đang xuất bản' : 'Xuất bản toàn bộ';
    draftButton.disabled = !canBulkUpdateStatus;
    draftButton.textContent = status === 'published'
      ? 'Tạm ẩn toàn bộ câu đố'
      : 'Lưu toàn bộ làm bản nháp';
    document.getElementById('qz-pub-note').textContent =
      canBulkUpdateStatus
        ? `Đang xem dữ liệu Backend (${statusMeta.label}). Có thể đổi trạng thái riêng từng câu hoặc áp dụng cho cả hành trình.`
        : `Đang xem dữ liệu Backend (${statusMeta.label}). Có thể đổi trạng thái riêng từng câu; trạng thái toàn hành trình bị khóa vì API ảnh hưởng các journey_key khác cùng trải nghiệm.`;

    ['btn-qz-add-challenge', 'btn-qz-add-challenge-2'].forEach(id => {
      const button = document.getElementById(id);
      if (button) button.disabled = false;
    });

    [
      'btn-qz-add-clue',
      'btn-qz-save-msg',
      'btn-qz-save-cfg',
      'btn-qz-delete-journey'
    ].forEach(id => {
      const button = document.getElementById(id);
      if (button) button.disabled = true;
    });

    openSection('quiz-detail');
  }

  async function loadQuizDetailFromApi(experienceId, journeyKey) {
    const journey = adminQuizzes.find(item =>
      Number(item.experience_id) === experienceId && item.journey_key === journeyKey
    );
    if (!journey) {
      alert('Không tìm thấy hành trình trong danh sách hiện tại. Hãy tải lại danh sách.');
      return;
    }

    try {
      const result = await apiRequest(`/admin/puzzles/experience/${experienceId}`);
      if (!result.success || !result.experience || !Array.isArray(result.data)) {
        throw new Error('Dữ liệu chi tiết hành trình không hợp lệ.');
      }

      const puzzles = result.data
        .filter(puzzle => puzzle.journey_key === journeyKey)
        .sort((a, b) => Number(a.puzzle_order) - Number(b.puzzle_order));
      currentExperiencePuzzles = result.data;
      renderApiQuizDetail(journey, result.experience, puzzles);
    } catch (error) {
      alert(`Không tải được chi tiết hành trình: ${error.message}`);
    }
  }

  async function refreshCurrentQuizDetail() {
    const experienceId = currentQuizId;
    const journeyKey = currentJourneyKey;
    await loadQuizzesFromApi();
    const journeyStillExists = adminQuizzes.some(item =>
      Number(item.experience_id) === experienceId && item.journey_key === journeyKey
    );
    if (!journeyStillExists) {
      pendingQuizJourney = null;
      openSection('quizzes');
      return;
    }
    pendingQuizJourney = null;
    await loadQuizDetailFromApi(experienceId, journeyKey);
  }

  function returnFromPuzzleForm() {
    const journeyExists = adminQuizzes.some(item =>
      Number(item.experience_id) === currentQuizId && item.journey_key === currentJourneyKey
    );
    if (!journeyExists) {
      pendingQuizJourney = null;
      openSection('quizzes');
      return;
    }
    void loadQuizDetailFromApi(currentQuizId, currentJourneyKey);
  }

  function canUpdateCurrentJourneyStatus() {
    const journeyKeys = new Set(currentExperiencePuzzles.map(puzzle => puzzle.journey_key));
    return journeyKeys.size === 1 && journeyKeys.has(currentJourneyKey);
  }

  async function updateCurrentJourneyStatus(status) {
    if (!canUpdateCurrentJourneyStatus()) {
      alert('Không thể đổi trạng thái toàn hành trình: API hiện cập nhật mọi câu đố cùng trải nghiệm, có thể gồm nhiều journey_key.');
      return;
    }

    const statusLabels = { active: 'Đang hoạt động', hidden: 'Tạm ẩn', draft: 'Bản nháp' };
    const confirmMessage = `Chuyển toàn bộ ${currentExperiencePuzzles.length} câu đố của hành trình sang "${statusLabels[status]}"?`;
    if (!confirm(confirmMessage)) return;

    const buttons = [
      document.getElementById('btn-qz-publish'),
      document.getElementById('btn-qz-draft')
    ].filter(Boolean);
    buttons.forEach(button => { button.disabled = true; });
    try {
      const result = await apiRequest(
        `/admin/puzzles/experience/${currentQuizId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status })
        }
      );
      if (!result.success) throw new Error('Backend không xác nhận đã cập nhật trạng thái hành trình.');
      alert(result.message || 'Đã cập nhật trạng thái hành trình.');
      await refreshCurrentQuizDetail();
    } catch (error) {
      alert(`Không thể cập nhật trạng thái hành trình: ${error.message}`);
      if (canUpdateCurrentJourneyStatus()) {
        buttons.forEach(button => { button.disabled = false; });
      }
    }
  }

  function updateChallengePreview() {
    const type = document.getElementById('qzf-type').value;
    const title = document.getElementById('qzf-title').value.trim() || 'Tên thử thách';
    const question = document.getElementById('qzf-question').value.trim() || 'Nội dung câu hỏi sẽ hiển thị ở đây...';
    const hint = document.getElementById('qzf-hint').value.trim();
    const typeLabels = {
      mcq: 'TRẮC NGHIỆM',
      keyword_text: 'NHẬP TỪ KHÓA',
      order: 'SẮP XẾP'
    };
    const cleanOptions = formOptions.map(option => option.trim());
    const keywords = document.getElementById('qzf-keywords').value
      .split(',')
      .map(keyword => keyword.trim())
      .filter(Boolean);

    document.getElementById('qzf-prev-badge').textContent = `THỬ THÁCH · ${typeLabels[type]}`;
    document.getElementById('qzf-prev-title').textContent = title;
    document.getElementById('qzf-prev-question').textContent = question;
    document.getElementById('qzf-prev-options').innerHTML = type === 'keyword_text'
      ? `<span>${keywords.length ? `Từ khóa: ${escapeQuizHtml(keywords.join(', '))}` : 'Chưa nhập từ khóa'}</span>`
      : type === 'order'
        ? `<ol style="margin:0; padding-left:22px;">${cleanOptions.map(option => `<li>${escapeQuizHtml(option || 'Bước chưa nhập')}</li>`).join('')}</ol>`
        : cleanOptions.map((option, idx) => `
            <div class="ad-qz-preview-opt ${idx === formCorrectIdx ? 'is-correct' : ''}">
              <strong>${String.fromCharCode(65 + idx)}</strong>
              <span>${escapeQuizHtml(option || `(Phương án ${idx + 1})`)}</span>
            </div>
          `).join('');
    document.getElementById('qzf-prev-hint').textContent = hint ? `Gợi ý: ${hint}` : 'Chưa nhập gợi ý cho người chơi';

    const validItems = [
      [Boolean(document.getElementById('qzf-title').value.trim()), 'Đã nhập tên thử thách'],
      [Boolean(document.getElementById('qzf-question').value.trim()), 'Đã nhập nội dung câu hỏi'],
      [type === 'keyword_text' ? keywords.length > 0 : cleanOptions.length >= 2 && cleanOptions.every(Boolean), type === 'keyword_text' ? 'Đã nhập ít nhất một từ khóa' : 'Đã nhập đủ ít nhất 2 lựa chọn / bước'],
      [type !== 'mcq' || Boolean(cleanOptions[formCorrectIdx]), 'Đã chọn đáp án trắc nghiệm đúng'],
      [Boolean(document.getElementById('qzf-shard-mark').value.trim()), 'Đã nhập từ khóa manh mối'],
      [Boolean(document.getElementById('qzf-shard-label').value.trim()), 'Đã nhập mô tả manh mối']
    ];
    document.getElementById('qzf-validation-box').innerHTML = validItems.map(([ok, text]) =>
      `<div style="color:${ok ? 'var(--ad-green)' : '#c53b2f'};">${ok ? '✓' : '•'} ${text}</div>`
    ).join('');
  }

  function renderChallengeOptions() {
    const type = document.getElementById('qzf-type').value;
    const isMcq = type === 'mcq';
    const optionsCard = document.getElementById('qzf-options-card');
    const keywordsCard = document.getElementById('qzf-keywords-card');
    const addOptionButton = document.getElementById('btn-qzf-add-opt');
    optionsCard.hidden = type === 'keyword_text';
    keywordsCard.hidden = type !== 'keyword_text';
    addOptionButton.hidden = type === 'keyword_text';
    document.getElementById('qzf-options-help').textContent = isMcq
      ? 'Chọn nút tròn để đánh dấu đáp án đúng.'
      : 'Các bước được lưu theo thứ tự đang hiển thị.';

    document.getElementById('qzf-options-list').innerHTML = formOptions.map((option, index) => `
      <div class="ad-qz-opt-row ${isMcq && index === formCorrectIdx ? 'is-correct' : ''}">
        ${isMcq
          ? `<input type="radio" name="qzf-correct-radio" value="${index}" ${index === formCorrectIdx ? 'checked' : ''} aria-label="Đáp án đúng">`
          : `<span class="ad-qz-num">${String(index + 1).padStart(2, '0')}</span>`}
        <input type="text" class="ad-input qzf-opt-input" data-opt-idx="${index}"
          value="${escapeQuizHtml(option)}"
          placeholder="${isMcq ? 'Nhập phương án' : 'Nhập tên bước'} ${String.fromCharCode(65 + index)}..."
          ${type !== 'keyword_text' ? 'required' : ''}>
        ${formOptions.length > 2 ? `<button type="button" class="ad-icon-btn danger" data-opt-del="${index}" title="Xóa dòng">✕</button>` : '<span></span>'}
      </div>
    `).join('');
    updateChallengePreview();
  }

  function openChallengeForm() {
    const journey = adminQuizzes.find(item =>
      Number(item.experience_id) === currentQuizId && item.journey_key === currentJourneyKey
    ) || (
      pendingQuizJourney?.experience_id === currentQuizId &&
      pendingQuizJourney?.journey_key === currentJourneyKey
        ? pendingQuizJourney
        : null
    );
    if (!journey) {
      alert('Không tìm thấy hành trình hiện tại. Hãy tải lại danh sách.');
      return;
    }

    const nextOrder = Math.max(
      0,
      ...currentExperiencePuzzles.map(puzzle => Number(puzzle.puzzle_order) || 0)
    ) + 1;
    document.getElementById('qz-challenge-form').reset();
    document.getElementById('qzf-page-title').textContent = 'Thêm thử thách hành trình';
    document.getElementById('qzf-id').value = '';
    document.getElementById('qzf-journey-name').value =
      `${journey.journey_key} · ${journey.experience_name}`;
    document.getElementById('qzf-type').value = 'mcq';
    document.getElementById('qzf-status').value = 'draft';
    document.getElementById('qzf-clue').value = `MANH MỐI ${String(nextOrder).padStart(2, '0')}`;
    document.getElementById('qzf-min-length').value = '3';
    formOptions = ['', ''];
    formCorrectIdx = 0;
    renderChallengeOptions();
    openSection('quiz-challenge-form');
  }

  // Sự kiện danh sách Hành trình giải mã
  document.getElementById('quiz-tabs')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-quiz-tab]');
    if (!btn) return;
    quizActiveTab = btn.dataset.quizTab;
    renderQuizzesManager();
  });
  document.getElementById('quiz-filter-btn')?.addEventListener('click', renderQuizzesManager);
  document.getElementById('quiz-search')?.addEventListener('input', renderQuizzesManager);
  document.getElementById('quiz-clear-btn')?.addEventListener('click', () => {
    document.getElementById('quiz-search').value = '';
    document.getElementById('quiz-region-filter').value = 'all';
    document.getElementById('quiz-type-filter').value = 'all';
    document.getElementById('quiz-status-filter').value = 'all';
    quizActiveTab = 'all';
    renderQuizzesManager();
  });
  document.getElementById('btn-quiz-reset')?.addEventListener('click', () => {
    if (!confirm('Khôi phục dữ liệu Hành trình giải mã về mặc định?')) return;
    adminQuizzes = JSON.parse(JSON.stringify(DEFAULT_QUIZZES));
    saveQuizzes();
    renderQuizzesManager();
  });
  document.getElementById('quiz-table-body')?.addEventListener('click', e => {
    const openBtn = e.target.closest('[data-qz-open]');
    if (!openBtn) return;
    void loadQuizDetailFromApi(
      Number(openBtn.dataset.qzOpen),
      openBtn.dataset.qzJourney
    );
  });

  // Khởi tạo hành trình bằng cách thêm câu đố đầu tiên qua API.
  document.getElementById('btn-quiz-create')?.addEventListener('click', async e => {
    const button = e.currentTarget;
    button.disabled = true;
    try {
      const result = await apiRequest('/experiences');
      if (!result.success || !Array.isArray(result.data)) {
        throw new Error('Dữ liệu danh sách trải nghiệm không hợp lệ.');
      }

      const experienceSelect = document.getElementById('qz-new-exp-id');
      experienceSelect.innerHTML = [
        '<option value="">Chọn trải nghiệm</option>',
        ...result.data.map(experience =>
          `<option value="${escapeQuizHtml(experience.experience_id)}">${escapeQuizHtml(experience.experience_name)}</option>`
        )
      ].join('');
      document.getElementById('quiz-create-form').reset();
      experienceSelect.value = '';
      document.getElementById('quiz-create-modal').hidden = false;
    } catch (error) {
      alert(`Không thể tải danh sách trải nghiệm: ${error.message}`);
    } finally {
      button.disabled = false;
    }
  });
  ['btn-close-quiz-modal', 'btn-cancel-quiz-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      document.getElementById('quiz-create-modal').hidden = true;
    });
  });
  document.getElementById('quiz-create-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const experienceSelect = document.getElementById('qz-new-exp-id');
    const experienceId = Number(experienceSelect.value);
    const experienceName = experienceSelect.selectedOptions[0]?.textContent.trim();
    const journeyKey = document.getElementById('qz-new-journey-key').value.trim().toLowerCase();
    if (!experienceId || !/^[a-z0-9-]+$/.test(journeyKey)) {
      alert('Hãy chọn trải nghiệm và nhập mã hành trình hợp lệ.');
      return;
    }
    if (adminQuizzes.some(item =>
      Number(item.experience_id) === experienceId && item.journey_key === journeyKey
    )) {
      alert('Mã hành trình này đã tồn tại cho trải nghiệm đã chọn. Hãy mở hành trình đó và thêm thử thách.');
      return;
    }

    const submitButton = e.currentTarget.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      const result = await apiRequest(`/admin/puzzles/experience/${experienceId}`);
      if (!result.success || !result.experience || !Array.isArray(result.data)) {
        throw new Error('Không lấy được dữ liệu câu đố hiện có của trải nghiệm.');
      }

      currentQuizId = experienceId;
      currentJourneyKey = journeyKey;
      currentExperiencePuzzles = result.data;
      pendingQuizJourney = {
        experience_id: experienceId,
        journey_key: journeyKey,
        experience_name: experienceName,
        status: 'draft',
        participants_count: 0,
        total_puzzles: 0,
        updated_at: null
      };
      document.getElementById('quiz-create-modal').hidden = true;
      openChallengeForm();
    } catch (error) {
      alert(`Không thể khởi tạo hành trình: ${error.message}`);
    } finally {
      submitButton.disabled = false;
    }
  });

  // Sự kiện trang Chi tiết hành trình (câu đố & gợi ý/manh mối)
  document.getElementById('btn-qz-back')?.addEventListener('click', () => openSection('quizzes'));
  ['btn-qz-add-challenge', 'btn-qz-add-challenge-2'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', openChallengeForm);
  });
  document.getElementById('qz-challenges-list')?.addEventListener('click', e => {
    const deleteButton = e.target.closest('[data-puzzle-delete]');
    if (!deleteButton) return;
    const puzzleId = Number(deleteButton.dataset.puzzleDelete);
    if (!confirm('Xóa câu đố này? Nếu câu đố đã có tiến độ người dùng, Backend sẽ từ chối xóa và bạn có thể chuyển trạng thái sang Tạm ẩn.')) return;

    deleteButton.disabled = true;
    void (async () => {
      try {
        const result = await apiRequest(`/admin/puzzles/${puzzleId}`, { method: 'DELETE' });
        if (!result.success) throw new Error('Backend không xác nhận đã xóa câu đố.');
        alert(result.message || 'Đã xóa câu đố.');
        await refreshCurrentQuizDetail();
      } catch (error) {
        alert(`Không thể xóa câu đố: ${error.message}`);
      } finally {
        deleteButton.disabled = false;
      }
    })();
  });
  document.getElementById('qz-challenges-list')?.addEventListener('change', e => {
    const statusSelect = e.target.closest('[data-puzzle-status]');
    if (!statusSelect) return;

    const puzzleId = Number(statusSelect.dataset.puzzleStatus);
    const previousStatus = statusSelect.dataset.currentStatus;
    const status = statusSelect.value;
    if (status === previousStatus) return;
    if (status === 'active' && !confirm('Bật hiển thị câu đố này cho người dùng?')) {
      statusSelect.value = previousStatus;
      return;
    }

    statusSelect.disabled = true;
    void (async () => {
      try {
        const result = await apiRequest(`/admin/puzzles/${puzzleId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status })
        });
        if (!result.success) throw new Error('Backend không xác nhận đã cập nhật trạng thái.');
        await refreshCurrentQuizDetail();
      } catch (error) {
        alert(`Không thể cập nhật trạng thái câu đố: ${error.message}`);
        statusSelect.value = previousStatus;
      } finally {
        statusSelect.disabled = false;
      }
    })();
  });

  document.getElementById('btn-qz-add-clue')?.addEventListener('click', () => {
    const q = adminQuizzes.find(x => x.id === currentQuizId);
    if (!q) return;
    const title = prompt('Nhập tiêu đề manh mối (VD: Manh mối 03 - Lửa lò nung):');
    if (!title?.trim()) return;
    const desc = prompt('Nhập nội dung mô tả manh mối:') || '';
    q.clues.push({ id: Date.now(), title: title.trim(), desc: desc.trim() });
    saveQuizzes();
    renderQuizDetail(q.id);
  });
  document.getElementById('qz-clues-list')?.addEventListener('click', e => {
    const q = adminQuizzes.find(x => x.id === currentQuizId);
    if (!q) return;
    const editBtn = e.target.closest('[data-clue-edit]');
    const delBtn = e.target.closest('[data-clue-del]');
    if (editBtn) {
      const cl = q.clues.find(c => c.id === Number(editBtn.dataset.clueEdit));
      if (!cl) return;
      const t = prompt('Sửa tiêu đề manh mối:', cl.title);
      if (t !== null && t.trim()) cl.title = t.trim();
      const d = prompt('Sửa mô tả manh mối:', cl.desc);
      if (d !== null) cl.desc = d.trim();
      saveQuizzes();
      renderQuizDetail(q.id);
    }
    if (delBtn) {
      q.clues = q.clues.filter(c => c.id !== Number(delBtn.dataset.clueDel));
      saveQuizzes();
      renderQuizDetail(q.id);
    }
  });

  document.getElementById('btn-qz-save-msg')?.addEventListener('click', () => {
    const q = adminQuizzes.find(x => x.id === currentQuizId);
    if (!q) return;
    q.endMessage = document.getElementById('qz-end-message').value.trim();
    saveQuizzes();
    alert('Đã lưu thông điệp kết thúc hành trình!');
  });
  document.getElementById('btn-qz-save-cfg')?.addEventListener('click', () => {
    const q = adminQuizzes.find(x => x.id === currentQuizId);
    if (!q) return;
    q.ordered = document.getElementById('qz-cfg-ordered').checked;
    q.attemptsPerQuestion = Math.max(1, Number(document.getElementById('qz-cfg-attempts').value) || 3);
    saveQuizzes();
    alert('Đã lưu cấu hình giải mã!');
  });
  document.getElementById('btn-qz-publish')?.addEventListener('click', () => {
    void updateCurrentJourneyStatus('active');
  });
  document.getElementById('btn-qz-draft')?.addEventListener('click', () => {
    const journey = adminQuizzes.find(item =>
      Number(item.experience_id) === currentQuizId && item.journey_key === currentJourneyKey
    );
    const targetStatus = journey?.status === 'published' ? 'hidden' : 'draft';
    void updateCurrentJourneyStatus(targetStatus);
  });
  document.getElementById('btn-qz-delete-journey')?.addEventListener('click', () => {
    if (!confirm('Xóa hoàn toàn hành trình giải mã này?')) return;
    adminQuizzes = adminQuizzes.filter(x => x.id !== currentQuizId);
    saveQuizzes();
    openSection('quizzes');
  });

  // Sự kiện Form Tạo / Sửa thử thách
  ['btn-qzf-back', 'btn-qzf-cancel'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      returnFromPuzzleForm();
    });
  });
  document.getElementById('btn-qzf-add-opt')?.addEventListener('click', () => {
    formOptions.push('');
    renderChallengeOptions();
  });
  document.getElementById('qzf-options-list')?.addEventListener('change', e => {
    if (e.target.name === 'qzf-correct-radio') {
      formCorrectIdx = Number(e.target.value);
      renderChallengeOptions();
    }
  });
  document.getElementById('qzf-options-list')?.addEventListener('input', e => {
    if (e.target.classList.contains('qzf-opt-input')) {
      formOptions[Number(e.target.dataset.optIdx)] = e.target.value;
      updateChallengePreview();
    }
  });
  document.getElementById('qzf-options-list')?.addEventListener('click', e => {
    const del = e.target.closest('[data-opt-del]');
    if (!del) return;
    const idx = Number(del.dataset.optDel);
    formOptions.splice(idx, 1);
    if (formCorrectIdx >= formOptions.length) formCorrectIdx = 0;
    renderChallengeOptions();
  });
  ['qzf-title', 'qzf-question', 'qzf-hint', 'qzf-explain', 'qzf-shard-mark', 'qzf-shard-label', 'qzf-keywords', 'qzf-min-length'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateChallengePreview);
    document.getElementById(id)?.addEventListener('change', updateChallengePreview);
  });
  document.getElementById('qzf-type')?.addEventListener('change', renderChallengeOptions);
  document.getElementById('qz-challenge-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const journey = adminQuizzes.find(item =>
      Number(item.experience_id) === currentQuizId && item.journey_key === currentJourneyKey
    ) || (
      pendingQuizJourney?.experience_id === currentQuizId &&
      pendingQuizJourney?.journey_key === currentJourneyKey
        ? pendingQuizJourney
        : null
    );
    if (!journey) {
      alert('Không tìm thấy hành trình hiện tại. Hãy tải lại danh sách.');
      return;
    }

    const type = document.getElementById('qzf-type').value;
    const title = document.getElementById('qzf-title').value.trim();
    const cleanOptions = formOptions.map(option => option.trim());
    const keywords = document.getElementById('qzf-keywords').value
      .split(',')
      .map(keyword => keyword.trim())
      .filter(Boolean);
    if (type === 'keyword_text' && !keywords.length) {
      alert('Nhập ít nhất một từ khóa đáp án.');
      return;
    }
    if (type !== 'keyword_text' && (cleanOptions.length < 2 || cleanOptions.some(option => !option))) {
      alert('Nhập đầy đủ ít nhất hai lựa chọn hoặc bước.');
      return;
    }
    if (type === 'mcq' && !cleanOptions[formCorrectIdx]) {
      alert('Chọn một đáp án đúng hợp lệ.');
      return;
    }

    const puzzleOrder = Math.max(
      0,
      ...currentExperiencePuzzles.map(puzzle => Number(puzzle.puzzle_order) || 0)
    ) + 1;
    const answerConfig = {
      successMessage: document.getElementById('qzf-fb-correct').value.trim() || 'Chính xác!',
      wrongHint: document.getElementById('qzf-fb-wrong').value.trim() ||
        document.getElementById('qzf-hint').value.trim() ||
        'Đáp án chưa chính xác.'
    };
    let options = null;
    if (type === 'mcq') {
      options = cleanOptions.map((label, index) => ({
        key: String.fromCharCode(65 + index),
        label
      }));
      answerConfig.correctOption = String.fromCharCode(65 + formCorrectIdx);
    } else if (type === 'keyword_text') {
      answerConfig.keywords = keywords;
      answerConfig.minLength = Math.max(1, Number(document.getElementById('qzf-min-length').value) || 3);
    } else {
      options = cleanOptions.map((stepTitle, index) => ({
        stepId: `step-${index + 1}`,
        title: stepTitle
      }));
      answerConfig.correctOrder = options.map(option => option.stepId);
    }

    const status = document.getElementById('qzf-status').value;
    if (status === 'active' && !confirm('Câu đố sẽ được bật hiển thị ngay cho người dùng. Tiếp tục?')) return;

    const payload = {
      experience_id: currentQuizId,
      journey_key: currentJourneyKey,
      puzzle_order: puzzleOrder,
      kicker: 'THỬ THÁCH GIẢI MÃ',
      title,
      subtitle: document.getElementById('qzf-explain').value.trim() || null,
      question: document.getElementById('qzf-question').value.trim(),
      hint: document.getElementById('qzf-hint').value.trim() || null,
      puzzle_type: type,
      options,
      answer_config: answerConfig,
      shard_code: document.getElementById('qzf-clue').value.trim(),
      shard_mark: document.getElementById('qzf-shard-mark').value.trim(),
      shard_label: document.getElementById('qzf-shard-label').value.trim(),
      status
    };
    const submitButton = e.currentTarget.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
      const result = await apiRequest('/admin/puzzles', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (!result.success) throw new Error('Backend không xác nhận đã thêm câu đố.');
      alert(result.message || 'Đã thêm câu đố.');
      await refreshCurrentQuizDetail();
    } catch (error) {
      alert(`Không thể thêm câu đố: ${error.message}`);
    } finally {
      submitButton.disabled = false;
    }
  });
  /* ===== QUẢN LÝ MÃ GIẢM GIÁ (VOUCHER) ===== */
  const voucherNavigation = createVoucherManager();

  function createVoucherManager() {
    const voucherId = value => Number.isSafeInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
    const voucherText = value => value == null || value === '' ? '—' : String(value);
    const voucherEscape = value => voucherText(value).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
    const voucherMoney = value => Number.isFinite(value) ? value.toLocaleString('vi-VN') + 'đ' : '—';
    const voucherMeta = (map, key) => Object.hasOwn(map, key) ? map[key] : { label: '—', cls: '' };

    const el = id => document.getElementById(id);
    const field = key => el('vcf-' + key);
    const form = el('vc-form');
    const submit = el('btn-vcf-submit');
    const dialog = el('vc-history');
    const table = el('vc-table-body');
    const tabs = el('vc-tabs');
    const notice = el('vc-notice');
    const formNotice = el('vc-form-notice');
    const pending = new Set();
    const statuses = {
      active: { label: 'Đang hoạt động', cls: 'ok' },
      upcoming: { label: 'Sắp diễn ra', cls: 'warn' },
      paused: { label: 'Tạm tắt', cls: '' },
      expired: { label: 'Hết hạn', cls: 'danger' }
    };
    const labels = { all: 'Tất cả', ...Object.fromEntries(Object.entries(statuses).map(([k,v]) => [k,v.label])), exhausted: 'Hết lượt' };
    let tab = 'all', timer, listVersion = 0, formVersion = 0, historyVersion = 0;
    let current, saving = false, readOnly = false;
    const errors = {
      VOUCHER_CODE_EXISTS: 'Mã voucher đã tồn tại.',
      MAX_USES_BELOW_USED_COUNT: 'Giới hạn lượt thấp hơn số lượt đã sử dụng.',
      VOUCHER_EXPIRED: 'Voucher đã hết hạn.',
      VOUCHER_ALREADY_USED: 'Không thể xóa voucher đã sử dụng.',
      VOUCHER_ALREADY_ASSIGNED: 'Không thể xóa voucher đã phân bổ.',
      VOUCHER_IN_USE: 'Voucher đang được dữ liệu khác tham chiếu.',
      AUTH_TOKEN_EXPIRED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
      FORBIDDEN: 'Bạn không có quyền quản trị.',
      DATABASE_UNAVAILABLE: 'Dịch vụ dữ liệu tạm thời không khả dụng.',
      ADMIN_VOUCHER_FAILED: 'Không thể thực hiện thao tác voucher.'
    };

    // apiRequest hiện chỉ giữ message khi lỗi. Module này cần cả code và errors[].
    async function request(path, method = 'GET', payload) {
      const token = getAuthToken();
      if (!token) throw new Error('Vui lòng đăng nhập bằng tài khoản quản trị.');
      let response, result;
      try {
        response = await fetch(API_BASE_URL + '/admin/vouchers' + path, {
          method, cache: 'no-store',
          headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
          body: payload ? JSON.stringify(payload) : undefined
        });
        result = await response.json();
      } catch {
        throw new Error(method === 'GET' ? 'Không tải được dữ liệu. Hãy kiểm tra kết nối.' :
          'Chưa xác định được kết quả. Hãy làm mới danh sách trước khi thử lại.');
      }
      if (token !== getAuthToken()) throw new Error('Phiên đăng nhập đã thay đổi.');
      if (!response.ok || result?.success !== true) {
        const fallback = {401:'Vui lòng đăng nhập lại.',403:errors.FORBIDDEN,503:errors.DATABASE_UNAVAILABLE};
        const message = Object.hasOwn(errors, result?.code) ? errors[result.code] : fallback[response.status];
        throw Object.assign(new Error(result?.message || message || errors.ADMIN_VOUCHER_FAILED), {
          status: response.status, code: result?.code, errors: Array.isArray(result?.errors) ? result.errors : []
        });
      }
      return result;
    }

    function showError(node, error) {
      node.textContent = [error.message, ...(error.errors || [])].join(' ');
      node.style.color = 'var(--ad-red, #a32929)';
    }

    // MySQL DATETIME không có múi giờ. Chuỗi ISO có offset được hiển thị theo giờ Việt Nam.
    const clock = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    function localTime(value) {
      if (!value) return '';
      if (/(Z|[+-]\d\d:\d\d)$/i.test(value)) {
        const date = new Date(value);
        return Number.isFinite(date.getTime()) ? clock.format(date).replace(' ', 'T') : '';
      }
      return String(value).replace(' ', 'T').slice(0,19);
    }

    function dateText(value) {
      const [date, time] = localTime(value).split('T');
      return date ? [date.split('-').reverse().join('/'), time].join(' ').trim() : '—';
    }
    const money = n => n == null || n === '' ? '—' : voucherMoney(Number(n));
    const rowMessage = text => `<tr><td colspan="7">${voucherEscape(text)}</td></tr>`;

    function renderRow(v) {
      const id = voucherId(v.voucher_id);
      if (!id) throw new Error('ID voucher không hợp lệ.');
      const meta = voucherMeta(statuses, v.status);
      const limit = v.max_uses;
      const pct = limit > 0 ? Math.min(100, Math.max(0, v.used_count / limit * 100)) : 0;
      const scope = [v.apply_experiences && 'Trải nghiệm', v.apply_journeys && 'Hành trình'].filter(Boolean).join(' · ');
      const toggle = !v.is_active || v.status === 'paused' ? 'Bật mã' : 'Tắt mã';
      const buttons = { view:'Chi tiết', edit:'Sửa', history:'Lịch sử sử dụng', toggle, del:'Xóa' };
      return `<tr>
        <td><span class="ad-vc-code-badge">${voucherEscape(v.code)}</span><small style="display:block;color:var(--ad-muted)">${voucherEscape(v.eyebrow)}</small></td>
        <td><strong>${voucherEscape(v.title)}</strong><small style="display:block;color:var(--ad-muted)">Đơn tối thiểu ${money(v.min_order_amount)}</small>
          <small style="display:block;color:var(--ad-muted)">${voucherEscape(v.audience)}</small><small style="display:block;color:var(--ad-muted)">${voucherEscape(scope)}</small></td>
        <td><strong style="color:var(--ad-green)">${v.discount_type === 'percent' ? voucherEscape(v.discount_value)+'%' : money(v.discount_value)}</strong>
          <small style="display:block;color:var(--ad-muted)">${v.discount_type === 'percent' ? 'Phần trăm' : 'Số tiền cố định'}</small>
          ${v.max_discount_amount == null ? '' : `<small style="display:block;color:var(--ad-muted)">Tối đa ${money(v.max_discount_amount)}</small>`}</td>
        <td><strong>${voucherEscape(dateText(v.expires_at))}</strong><small style="display:block;color:var(--ad-muted)">Từ ${voucherEscape(dateText(v.start_at))}</small></td>
        <td>${voucherEscape(v.used_count)} / ${limit == null ? 'Không giới hạn' : voucherEscape(limit)}
          ${limit > 0 ? `<div class="ad-bar-track"><div class="ad-bar-fill" style="width:${pct}%"></div></div>` : ''}
          ${limit > 0 && v.used_count >= limit ? '<small style="display:block;color:var(--ad-muted)">Hết lượt</small>' : ''}</td>
        <td><span class="ad-pill ${meta.cls}">${meta.label}</span></td>
        <td><div class="ad-vc-actions" style="flex-wrap:wrap;max-width:210px;white-space:normal" data-id="${id}" data-code="${voucherEscape(v.code)}">
          ${Object.entries(buttons).map(([key,label]) => `<button type="button" class="ad-vc-toggle-btn" data-vc-${key}="${id}" ${pending.has(id) ? 'disabled' : ''}>${label}</button>`).join('')}
        </div></td></tr>`;
    }

    function renderStats(k, counts) {
      const cards = [
        ['Tổng mã giảm giá', k.total, `Hết lượt: ${voucherText(k.exhausted)}`],
        ['Đang hoạt động', k.active, 'Theo thống kê hệ thống'],
        ['Sắp diễn ra', k.upcoming, 'Chưa đến thời gian áp dụng'],
        ['Tạm tắt / Hết hạn', Number.isFinite(k.paused + k.expired) ? k.paused + k.expired : null, 'Không còn hiệu lực']
      ];
      el('vc-kpi-grid').innerHTML = cards.map(([name,n,sub]) => `<article class="ad-card">
        <div class="ad-kpi-label">${name}</div><div class="ad-kpi-value">${voucherEscape(n)}</div>
        <div class="ad-kpi-sub">${voucherEscape(sub)}</div></article>`).join('');
      tabs.innerHTML = Object.entries(labels).map(([key,name]) =>
        `<button class="ad-pill-tab ${tab === key ? 'active' : ''}" data-vc-tab="${key}">${name} (${voucherEscape(key === 'exhausted' ? k.exhausted : counts[key])})</button>`).join('');
    }

    async function load() {
      clearTimeout(timer);
      const version = ++listVersion;
      const query = new URLSearchParams({
        search: el('vc-search').value.trim(), tab,
        status: el('vc-status-filter').value, discount_type: el('vc-type-filter').value
      });
      table.innerHTML = rowMessage('Đang tải mã giảm giá…');
      el('vc-total-badge').textContent = '—';
      el('vc-range-info').textContent = '';
      renderStats({}, {});
      try {
        const {data} = await request('?' + query);
        if (version !== listVersion) return;
        if (!Array.isArray(data?.vouchers) || !data.kpis || !data.tabs) throw new Error('Dữ liệu voucher không hợp lệ.');
        const rows = data.vouchers.map(renderRow);
        renderStats(data.kpis, data.tabs);
        table.innerHTML = rows.join('') || rowMessage(data.kpis.total === 0 ? 'Chưa có mã giảm giá.' : 'Không tìm thấy mã giảm giá phù hợp.');
        el('vc-total-badge').textContent = rows.length + ' mã';
        el('vc-range-info').textContent = `Hiển thị ${rows.length} mã giảm giá · Giờ Việt Nam`;
      } catch (error) {
        if (version !== listVersion) return;
        table.innerHTML = rowMessage('Không thể tải danh sách. ' + error.message);
        table.querySelector('td').insertAdjacentHTML('beforeend',' <button class="ad-btn-outline" data-retry>Thử lại</button>');
      }
    }

    function refresh() {
      notice.textContent = '';
      load();
    }
    function success(message) {
      notice.style.color = 'var(--ad-green)';
      notice.textContent = message;
      if (!voucherSection.hidden) load();
    }
    tabs.onclick = e => {
      const key = e.target.dataset.vcTab;
      if (Object.hasOwn(labels,key)) {
        tab = key;
        refresh();
      }
    };
    el('vc-search').oninput = () => {
      ++listVersion;
      clearTimeout(timer);
      timer = setTimeout(refresh, 320);
    };
    el('vc-filter-btn').onclick = el('btn-vc-reset').onclick = refresh;
    el('vc-status-filter').onchange = el('vc-type-filter').onchange = refresh;

    const fields = {code:'code', title:'name', description:'desc', eyebrow:'category', status:'status',
      discount_value:'value', max_discount_amount:'max-discount', min_order_amount:'min-order',
      max_uses:'max-uses', audience:'audience'};
    const radios = form.querySelectorAll('[name="vcf-discount-type"]');
    function preview() {
      radios.forEach(r => r.closest('.ad-vc-radio-card').classList.toggle('selected', r.checked));
      el('vc-prev-code').textContent = field('code').value.trim().toUpperCase() || 'MÃ ƯU ĐÃI';
      el('vc-prev-name').textContent = field('name').value.trim() || 'Tên chương trình ưu đãi';
      const value = field('value').value;
      el('vc-prev-val').textContent = !value ? '—' : form.elements['vcf-discount-type'].value === 'percent' ? value+'%' : money(value);
      el('vc-prev-cond').textContent = 'Đơn tối thiểu ' + money(field('min-order').value);
      el('vc-prev-exp').textContent = field('end').value ? 'Hạn dùng: ' + dateText(field('end').value) : 'Chưa chọn ngày kết thúc';
    }
    form.oninput = preview;

    async function openForm(id, view = false) {
      if (saving) {
        notice.textContent = 'Đang lưu voucher, vui lòng đợi.';
        return;
      }
      openSection('voucher-form');
      const version = ++formVersion;
      current = null;
      readOnly = view;
      form.hidden = true;
      const title = view ? 'Chi tiết mã giảm giá' : id ? 'Chỉnh sửa mã giảm giá' : 'Thêm mã giảm giá';
      el('vc-form-title').textContent = el('vc-form-breadcrumb').textContent = title;
      formNotice.textContent = id ? 'Đang tải chi tiết…' : '';
      try {
        const v = id ? (await request('/' + id)).data : {
          status:'active', eyebrow:'ƯU ĐÃI THÀNH VIÊN', audience:'Tài khoản được chọn',
          discount_type:'percent', min_order_amount:0, apply_experiences:true, apply_journeys:true
        };
        if (version !== formVersion) return;
        if (id && v?.voucher_id !== id) throw new Error('Không tìm thấy voucher.');
        current = id ? v : null;
        form.reset();
        field('id').value = id || '';
        for (const [key,name] of Object.entries(fields)) field(name).value = v[key] ?? '';
        field('recipient-emails').value = '';
        for (const r of radios) r.checked = r.value === v.discount_type;
        field('scope-exp').checked = v.apply_experiences;
        field('scope-journey').checked = v.apply_journeys;
        field('start').value = localTime(v.start_at);
        field('end').value = localTime(v.expires_at);
        for (const input of form.querySelectorAll('input,select,textarea')) input.disabled = view;
        submit.hidden = view;
        submit.textContent = id ? 'Lưu thay đổi' : 'Tạo mã giảm giá';
        formNotice.style.color = 'var(--ad-muted)';
        formNotice.textContent = id ? `Đã sử dụng ${voucherText(v.used_count)} lượt · ${v.is_active ? 'Đang bật' : 'Đang tắt'}` : '';
        form.hidden = false;
        preview();
      } catch (error) {
        if (version === formVersion) showError(formNotice,error);
      }
    }

    function sqlTime(input, required) {
      if (!input.value && !required && !input.validity.badInput) return null;
      const value = input.value.length === 16 ? input.value + ':00' : input.value;
      const date = new Date(value + 'Z');
      if (!/^[1-9]\d{3}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(value) ||
          !Number.isFinite(date.getTime()) || date.toISOString().slice(0,19) !== value) {
        throw new Error(required ? 'Nhập ngày giờ hết hạn hợp lệ.' : 'Ngày giờ bắt đầu không hợp lệ.');
      }
      return value.replace('T',' ');
    }

    function payload() {
      const data = {};
      for (const [key,name] of Object.entries(fields)) data[key] = field(name).value.trim();
      data.recipient_emails = [...new Set(
        field('recipient-emails').value
          .split(/[\s,;]+/)
          .map(email => email.trim().toLowerCase())
          .filter(Boolean)
      )];
      if (!current && !data.recipient_emails.length) {
        throw new Error('Nhập ít nhất một email tài khoản cần nhận voucher.');
      }
      data.code = data.code.toUpperCase();
      data.description = data.description || (current?.description === '' ? '' : null);
      data.discount_type = form.elements['vcf-discount-type'].value;
      data.apply_experiences = field('scope-exp').checked;
      data.apply_journeys = field('scope-journey').checked;
      if (!/^[A-Z0-9_-]{3,50}$/.test(data.code)) throw new Error('Mã cần 3–50 chữ cái A–Z, chữ số, dấu _ hoặc -.');
      if (!data.title || !data.eyebrow || !data.audience) throw new Error('Nhập tên, nhãn và đối tượng áp dụng.');
      if (!Object.hasOwn(statuses,data.status) || !['percent','fixed'].includes(data.discount_type)) throw new Error('Kiểm tra trạng thái và loại giảm giá.');
      for (const key of ['discount_value','max_discount_amount','min_order_amount']) {
        if (key === 'max_discount_amount' && !data[key]) {
          data[key] = null;
          continue;
        }
        const amount = Number(data[key]);
        if (!data[key] || !Number.isFinite(amount) || amount > 9999999999.99 ||
            amount < (key === 'min_order_amount' ? 0 : 0.01) || Number(amount.toFixed(2)) !== amount) {
          throw new Error('Kiểm tra giá trị giảm và đơn tối thiểu. Tối đa 9.999.999.999,99 với hai chữ số thập phân.');
        }
        data[key] = amount;
      }
      if (data.discount_type === 'percent' && data.discount_value > 100) throw new Error('Mức giảm không được vượt 100%.');
      data.max_uses = data.max_uses === '' ? null : Number(data.max_uses);
      if (data.max_uses !== null) {
        if (!Number.isInteger(data.max_uses) || data.max_uses < 1 || data.max_uses > 2147483647) throw new Error('Giới hạn lượt phải là số nguyên từ 1 đến 2.147.483.647.');
        if (current && data.max_uses < current.used_count) throw new Error(errors.MAX_USES_BELOW_USED_COUNT);
      }
      if (!data.apply_experiences && !data.apply_journeys) throw new Error('Chọn ít nhất một phạm vi áp dụng.');
      data.start_at = sqlTime(field('start'), false);
      data.expires_at = sqlTime(field('end'), true);
      if (data.start_at && data.start_at > data.expires_at) throw new Error('Ngày hết hạn không được trước ngày bắt đầu.');
      return data;
    }

    form.onsubmit = async e => {
      e.preventDefault();
      if (saving || readOnly || form.hidden) return;
      const id = current?.voucher_id;
      const version = formVersion;
      try {
        const body = payload();
        saving = true;
        submit.disabled = true;
        submit.textContent = 'Đang lưu…';
        formNotice.textContent = '';
        const result = await request(id ? '/' + id : '', id ? 'PUT' : 'POST', body);
        success(result.message || 'Đã lưu voucher.');
        if (version === formVersion) openSection('vouchers');
      } catch (error) {
        showError(version === formVersion ? formNotice : notice, error);
      } finally {
        saving = false;
        submit.disabled = false;
        submit.textContent = id ? 'Lưu thay đổi' : 'Tạo mã giảm giá';
      }
    };
    el('btn-vc-create').onclick = () => openForm(null);
    el('btn-vc-back').onclick = el('btn-vcf-cancel').onclick = () => openSection('vouchers');

    async function history(id) {
      const version = ++historyVersion;
      const body = el('vc-history-body');
      const heading = el('vc-history-title');
      heading.textContent = 'Lịch sử phân bổ và sử dụng';
      body.style.color = '';
      body.textContent = 'Đang tải lịch sử…';
      dialog.showModal();
      try {
        const {data} = await request('/' + id + '/history');
        if (version !== historyVersion || !dialog.open) return;
        if (data?.voucher?.voucher_id !== id || !Array.isArray(data.history)) throw new Error('Lịch sử không hợp lệ.');
        heading.textContent = `${data.voucher.code} · ${data.voucher.title} · ${data.total} bản ghi`;
        if (!data.history.length) {
          body.textContent = 'Chưa có lịch sử phân bổ hoặc sử dụng.';
          return;
        }
        const usage = {available:{label:'Đã phân bổ',cls:'warn'},used:{label:'Đã sử dụng',cls:'ok'},expired:{label:'Hết hạn',cls:'danger'}};
        const names = new Map(Object.entries({pending:'Chờ xác nhận',confirmed:'Đã xác nhận',completed:'Hoàn thành',
          cancelled:'Đã hủy',paid:'Đã thanh toán',unpaid:'Chưa thanh toán',refunded:'Đã hoàn tiền'}));
        const status = key => voucherEscape(names.get(key) || key);
        body.innerHTML = `<table class="ad-table"><thead><tr><th>Khách hàng</th><th>Voucher</th><th>Phân bổ</th>
          <th>Sử dụng</th><th>Booking</th><th>Giá trị đơn</th><th>Thanh toán</th><th>Giảm</th></tr></thead>
          <tbody>${data.history.map(h => {
            const meta = voucherMeta(usage,h.usage_status);
            return `<tr><td>${voucherEscape(h.full_name)}<small style="display:block;color:var(--ad-muted)">${voucherEscape(h.email)}</small></td>
              <td><span class="ad-pill ${meta.cls}">${meta.label}</span></td>
              <td>${voucherEscape(dateText(h.assigned_at))}</td><td>${voucherEscape(dateText(h.used_at))}</td>
              <td>${voucherEscape(h.booking_id)}<small style="display:block;color:var(--ad-muted)">${voucherEscape(dateText(h.booking_date))}</small>${status(h.booking_status)}</td>
              <td>${money(h.total_amount)}</td><td>${status(h.payment_status)}</td><td>${money(h.discount_amount)}</td></tr>`;
          }).join('')}</tbody></table>`;
      } catch (error) {
        if (version === historyVersion && dialog.open) showError(body,error);
      }
    }
    el('vc-history-close').onclick = () => dialog.close();
    dialog.onclose = () => {
      if (dialog.open) return;
      ++historyVersion;
      el('vc-history-body').replaceChildren();
    };

    table.onclick = async e => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-retry')) return refresh();
      const group = button.closest('[data-id]');
      const id = voucherId(group?.dataset.id);
      if (!id || pending.has(id)) return;
      const action = button.dataset;
      if (action.vcHistory) return history(id);
      if (action.vcView || action.vcEdit) return openForm(id, !!action.vcView);
      if (!action.vcDel && !action.vcToggle) return;
      if (action.vcDel && !confirm(`Xóa vĩnh viễn voucher ${group.dataset.code}?`)) return;
      pending.add(id);
      group.querySelectorAll('button').forEach(b => b.disabled = true);
      notice.textContent = '';
      try {
        const result = action.vcDel ? await request('/' + id, 'DELETE') : await request('/' + id + '/toggle', 'PATCH');
        success(result.message || 'Đã cập nhật danh sách voucher.');
      } catch (error) {
        showError(notice,error);
      } finally {
        pending.delete(id);
        table.querySelectorAll(`[data-id="${id}"] button`).forEach(b => b.disabled = false);
      }
    };

    return function onSection(key) {
      ++formVersion;
      ++listVersion;
      clearTimeout(timer);
      if (key === 'vouchers') load();
    };
  }

  renderStaticBlocks();
  renderRecentBookings();
  renderDashboard(30);
  setDashboardSubtab('ops');
});
