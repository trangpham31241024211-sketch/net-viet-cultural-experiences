/**
* DỰ ÁN: NÉT VIỆT ADMIN CENTER
* File: js/admin.js
* Nhiệm vụ: Render dữ liệu Dashboard quản trị, biểu đồ doanh thu SVG, biểu đồ Donut và điều hướng Sidebar
*/
const DASHBOARD_BY_DAYS = {
  7: {
    revenue: '12,45 trđ',
    revenueFull: '12.450.000đ',
    revenueGrowth: '↑ 6,4% so với 7 ngày trước',
    bookings: 49,
    bookingGrowth: '↑ 4,1% so với kỳ trước',
    avgDaily: '1,78 trđ',
    avgSub: '12,45 triệu / 7 ngày',
    rating: '4,9/5',
    ratingNum: '4,9',
    ratingSub: 'Từ 112 đánh giá đã duyệt',
    positivePct: '99%',
    growthPct: '+6,4%',
    fillRate: '81%',
    fillDetail: 'Đã đặt 130 / 160 chỗ',
    validRate: '99%',
    labels: ['25/11', '26/11', '27/11', '28/11', '29/11', '30/11', '01/12'],
    points: [11, 14, 13, 18, 17, 23, 27],
    status: [
      { label: 'Đã xác nhận', count: 28, color: '#145a39' },
      { label: 'Hoàn thành', count: 14, color: '#5fb67d' },
      { label: 'Chờ xác nhận', count: 4, color: '#e9b949' },
      { label: 'Đã hủy', count: 3, color: '#e3877b' }
    ],
    regions: [
      { label: 'Miền Bắc', count: 20, pct: 41, color: '#145a39' },
      { label: 'Miền Trung', count: 16, pct: 33, color: '#5fb67d' },
      { label: 'Miền Nam', count: 9, pct: 18, color: '#e9b949' },
      { label: 'Khác', count: 4, pct: 8, color: '#f3d179' }
    ]
  },
  30: {
    revenue: '48,68 trđ',
    revenueFull: '48.680.000đ',
    revenueGrowth: '↑ 12,5% so với kỳ trước',
    bookings: 186,
    bookingGrowth: '↑ 8,2% so với kỳ trước',
    avgDaily: '1,62 trđ',
    avgSub: '48,68 triệu / 30 ngày',
    rating: '4,8/5',
    ratingNum: '4,8',
    ratingSub: 'Từ 432 đánh giá đã duyệt',
    positivePct: '98%',
    growthPct: '+12,5%',
    fillRate: '76%',
    fillDetail: 'Đã đặt 456 / 600 chỗ',
    validRate: '98%',
    labels: ['01/11', '05/11', '09/11', '13/11', '17/11', '21/11', '25/11', '29/11', '01/12'],
    points: [8, 15, 13, 18, 17, 24, 19, 25, 28, 23, 32, 37, 42],
    status: [
      { label: 'Đã xác nhận', count: 106, color: '#145a39' },
      { label: 'Hoàn thành', count: 56, color: '#5fb67d' },
      { label: 'Chờ xác nhận', count: 12, color: '#e9b949' },
      { label: 'Đã hủy', count: 12, color: '#e3877b' }
    ],
    regions: [
      { label: 'Miền Bắc', count: 71, pct: 38, color: '#145a39' },
      { label: 'Miền Trung', count: 60, pct: 32, color: '#5fb67d' },
      { label: 'Miền Nam', count: 33, pct: 18, color: '#e9b949' },
      { label: 'Khác', count: 22, pct: 12, color: '#f3d179' }
    ]
  },
  90: {
    revenue: '134,20 trđ',
    revenueFull: '134.200.000đ',
    revenueGrowth: '↑ 18,9% so với quý trước',
    bookings: 512,
    bookingGrowth: '↑ 14,0% so với quý trước',
    avgDaily: '1,49 trđ',
    avgSub: '134,20 triệu / 90 ngày',
    rating: '4,8/5',
    ratingNum: '4,8',
    ratingSub: 'Từ 1.180 đánh giá đã duyệt',
    positivePct: '97%',
    growthPct: '+18,9%',
    fillRate: '79%',
    fillDetail: 'Đã đặt 1.422 / 1.800 chỗ',
    validRate: '98%',
    labels: ['01/09', '15/09', '01/10', '15/10', '01/11', '15/11', '01/12'],
    points: [16, 22, 20, 29, 34, 39, 46],
    status: [
      { label: 'Đã xác nhận', count: 280, color: '#145a39' },
      { label: 'Hoàn thành', count: 175, color: '#5fb67d' },
      { label: 'Chờ xác nhận', count: 31, color: '#e9b949' },
      { label: 'Đã hủy', count: 26, color: '#e3877b' }
    ],
    regions: [
      { label: 'Miền Bắc', count: 195, pct: 38, color: '#145a39' },
      { label: 'Miền Trung', count: 169, pct: 33, color: '#5fb67d' },
      { label: 'Miền Nam', count: 102, pct: 20, color: '#e9b949' },
      { label: 'Khác', count: 46, pct: 9, color: '#f3d179' }
    ]
  }
};
const TOP_EXPERIENCES = [
  { name: 'Làm gốm Bát Tràng', count: 56, img: 'images/pottery-main.jpg' },
  { name: 'Lớp học ẩm thực Huế', count: 42, img: 'images/about-festival.jpg' },
  { name: 'Làm đèn lồng Hội An', count: 28, img: 'images/related-1.jpg' },
  { name: 'Trekking bản Tả Van', count: 20, img: 'images/about-landscape.jpg' },
  { name: 'Dệt thổ cẩm Sapa', count: 18, img: 'images/about-heritage.jpg' }
];
const VOUCHERS_DATA = [
  { code: 'NETVIET10', value: '10%', uses: 84, status: 'Còn hiệu lực', type: 'ok' },
  { code: 'VANHOA50', value: '50.000đ', uses: 52, status: 'Còn hiệu lực', type: 'ok' },
  { code: 'KHAMPHA20', value: '20%', uses: 31, status: 'Sắp hết hạn', type: 'warn' }
];
const SCHEDULES_DATA = [
  { time: '02/12 · 09:00', name: 'Làm gốm Bát Tràng', img: 'images/pottery-main.jpg', place: 'Bát Tràng, Hà Nội', booked: 8, cap: 10, status: 'Sắp đầy', type: 'warn' },
  { time: '02/12 · 14:00', name: 'Lớp học ẩm thực Huế', img: 'images/about-festival.jpg', place: 'Huế, TP. Huế', booked: 6, cap: 12, status: 'Còn chỗ', type: 'ok' },
  { time: '03/12 · 08:30', name: 'Làm đèn lồng Hội An', img: 'images/related-1.jpg', place: 'Hội An, Quảng Nam', booked: 10, cap: 10, status: 'Hết chỗ', type: 'danger' },
  { time: '04/12 · 07:00', name: 'Trekking bản Tả Van', img: 'images/about-landscape.jpg', place: 'Sa Pa, Lào Cai', booked: 16, cap: 20, status: 'Sắp đầy', type: 'warn' },
  { time: '04/12 · 14:00', name: 'Dệt thổ cẩm Sapa', img: 'images/about-heritage.jpg', place: 'Sa Pa, Lào Cai', booked: 7, cap: 12, status: 'Còn chỗ', type: 'ok' }
];
const OPS_ACTIVITIES = [
  { time: '09:30 · Hôm nay', icon: 'fa-calendar-plus', cls: 'green', title: '3 booking mới', desc: 'Khách vừa đặt chỗ cho trải nghiệm Làm gốm Bát Tràng' },
  { time: '10:15 · Hôm nay', icon: 'fa-users', cls: 'gold', title: 'Lịch làm gốm Bát Tràng sắp đầy', desc: 'Đã đặt 8/10 chỗ (80%)' },
  { time: '11:00 · Hôm nay', icon: 'fa-star', cls: 'green', title: '2 đánh giá cần duyệt', desc: 'Có nội dung mới từ khách hàng gửi lên' },
  { time: '13:45 · Hôm nay', icon: 'fa-robot', cls: 'green', title: 'AI Agent chuyển yêu cầu', desc: '1 cuộc hội thoại cần nhân viên tiếp nhận' }
];
const OPS_TODO_ITEMS = [
  { icon: 'fa-calendar-check', cls: 'gold', title: '12 booking chờ xác nhận', desc: 'Cần kiểm tra lịch tham gia và xác nhận cho khách hàng', btn: 'Xem booking', target: 'bookings' },
  { icon: 'fa-calendar-days', cls: 'gold', title: '3 lịch trải nghiệm sắp đầy', desc: 'Nên kiểm tra để thêm chỗ hoặc mở thêm lịch mới', btn: 'Xem lịch', target: 'schedules' },
  { icon: 'fa-credit-card', cls: 'gold', title: '2 giao dịch cần kiểm tra', desc: 'Thanh toán chuyển khoản chờ đối soát với ngân hàng', btn: 'Đối soát', target: 'payments' },
  { icon: 'fa-star', cls: 'green', title: '5 đánh giá đang chờ duyệt', desc: 'Kiểm tra nội dung bình luận trước khi hiển thị công khai', btn: 'Duyệt đánh giá', target: 'reviews' },
  { icon: 'fa-comments', cls: 'green', title: '2 cuộc hội thoại AI cần hỗ trợ', desc: 'Khách hàng yêu cầu gặp nhân viên tư vấn trực tiếp', btn: 'Xem hội thoại', target: 'ai-reports' }
];
const RECENT_BOOKINGS = [
  { code: 'NV26120', initials: 'NA', customer: 'Nguyễn Tuấn A', exp: 'Làm gốm Bát Tràng', time: '02/12/2026 · 09:00', total: 500000, status: 'pending' },
  { code: 'NV26119', initials: 'TB', customer: 'Trần Thị B', exp: 'Lớp học ẩm thực Huế', time: '02/12/2026 · 14:00', total: 900000, status: 'confirmed' },
  { code: 'NV26118', initials: 'LC', customer: 'Lê Văn C', exp: 'Làm đèn lồng Hội An', time: '03/12/2026 · 08:30', total: 600000, status: 'cancelled' },
  { code: 'NV26117', initials: 'PD', customer: 'Phạm Thảo D', exp: 'Trekking bản Tả Van', time: '04/12/2026 · 07:00', total: 1200000, status: 'completed' },
  { code: 'NV26116', initials: 'HM', customer: 'Hoàng Minh H', exp: 'Dệt thổ cẩm Sapa', time: '04/12/2026 · 14:00', total: 750000, status: 'confirmed' },
  { code: 'NV26115', initials: 'HH', customer: 'Đỗ Huy H', exp: 'Trải nghiệm chợ nổi Cái Răng', time: '05/12/2026 · 06:00', total: 420000, status: 'pending' },
  { code: 'NV26114', initials: 'MT', customer: 'Ngô Minh T', exp: 'Làm tranh dân gian Đông Hồ', time: '05/12/2026 · 09:00', total: 700000, status: 'confirmed' },
  { code: 'NV26113', initials: 'PL', customer: 'Bùi Phương L', exp: 'Ghé thăm làng hương Thủy Xuân', time: '06/12/2026 · 08:30', total: 360000, status: 'completed' },
  { code: 'NV26112', initials: 'VK', customer: 'Đặng Văn K', exp: 'Ngắm bình minh trên vịnh Hạ Long', time: '06/12/2026 · 05:30', total: 1300000, status: 'confirmed' },
  { code: 'NV26111', initials: 'TN', customer: 'Lý Thảo N', exp: 'Vào bếp cùng người Huế', time: '07/12/2026 · 09:00', total: 840000, status: 'pending' },
  { code: 'NV26110', initials: 'QA', customer: 'Trịnh Quốc A', exp: 'Len lỏi rừng tràm Trà Sư', time: '07/12/2026 · 08:00', total: 960000, status: 'completed' },
  { code: 'NV26109', initials: 'NH', customer: 'Phùng Ngọc H', exp: 'Đêm phố cổ Hội An', time: '08/12/2026 · 18:00', total: 640000, status: 'cancelled' }
];
document.addEventListener('DOMContentLoaded', () => {
  // Kiểm tra quyền Admin nếu đã đăng nhập tài khoản khác
  try {
    const savedUser = JSON.parse(localStorage.getItem('netviet_user') || 'null');
    if (savedUser) {
      if (savedUser.role && savedUser.role !== 'admin') {
        alert('Bạn không có quyền truy cập trang Quản trị (Admin)!');
        window.location.href = 'index.html';
        return;
      }
      if (savedUser.full_name) {
        document.getElementById('ad-admin-name').textContent = savedUser.full_name;
        document.getElementById('ad-avatar-letter').textContent = savedUser.full_name.charAt(0).toUpperCase();
      }
    }
  } catch (e) { }
  let currentDays = 30;
  function renderKPIs(data) {
    const kpis = [
      { icon: 'fa-sack-dollar', cls: 'green', label: 'Doanh thu đã thu', val: data.revenue, sub: data.revenueGrowth, up: true },
      { icon: 'fa-calendar-check', cls: 'green', label: 'Tổng booking', val: data.bookings, sub: data.bookingGrowth, up: true },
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
    const maxVal = 50;
    const pts = data.points;
    const stepX = (W - padL - padR) / Math.max(1, pts.length - 1);
    const coords = pts.map((v, i) => {
      const x = padL + i * stepX;
      const y = padT + (H - padT - padB) * (1 - v / maxVal);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), v };
    });
    const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${H - padB} L ${coords[0].x} ${H - padB} Z`;
    const yGrid = [0, 10, 20, 30, 40, 50].map(val => {
      const y = padT + (H - padT - padB) * (1 - val / maxVal);
      return `
       <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#edf1ed" stroke-width="1"/>
       <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#88968e">${val}</text>
     `;
    }).join('');
    const labelStep = (W - padL - padR) / Math.max(1, data.labels.length - 1);
    const xLabels = data.labels.map((lbl, i) => {
      const x = padL + i * labelStep;
      return `<text x="${x}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#88968e">${lbl}</text>`;
    }).join('');
    const dots = coords.map(p =>
      `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#ffffff" stroke="#1b6b43" stroke-width="2.5"><title>${p.v} triệu</title></circle>`
    ).join('');
    const chartEl = document.getElementById(chartId);
    if (chartEl) {
      chartEl.innerHTML = `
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
       <div><strong style="color:#1d7a46;">${summaryId === 'ops-revenue-summary' ? data.avgDaily : data.growthPct}</strong><small>${summaryId === 'ops-revenue-summary' ? 'Doanh thu TB/ngày' : 'Tăng trưởng'}</small></div>
       <div><strong>${thirdVal}</strong><small>${thirdLabel}</small></div>
     `;
    }
  }
  function renderDonut(containerId, items, totalNumber, showPct = false) {
    let acc = 0;
    const sum = items.reduce((s, i) => s + i.count, 0) || 1;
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
           <span class="ad-legend-left"><span class="ad-dot" style="background:${i.color};"></span>${i.label}</span>
           <strong>${i.count}${showPct ? ` · ${i.pct}%` : ''}</strong>
         </div>
       `).join('')}
     </div>
   `;
  }
  function renderStaticBlocks() {
    const maxTop = TOP_EXPERIENCES[0].count;
    document.getElementById('ad-top-experiences').innerHTML = TOP_EXPERIENCES.map(t => `
     <div class="ad-top-row">
       <div class="ad-top-exp"><img src="${t.img}" alt="${t.name}"><span>${t.name}</span></div>
       <div class="ad-bar-track"><div class="ad-bar-fill" style="width:${Math.round((t.count / maxTop) * 100)}%;"></div></div>
       <strong style="text-align:right; font-size:0.84rem;">${t.count}</strong>
     </div>
   `).join('');
    document.getElementById('ad-vouchers-body').innerHTML = VOUCHERS_DATA.map(v => `
     <tr>
       <td><strong>${v.code}</strong></td>
       <td>${v.value}</td>
       <td>${v.uses}</td>
       <td><span class="ad-pill ${v.type}">${v.status}</span></td>
     </tr>
   `).join('');
    document.getElementById('ad-quiz-stats').innerHTML = `
     <div class="ad-quiz-stat"><strong>324</strong><small>Lượt bắt đầu giải mã trong kỳ</small></div>
     <div class="ad-quiz-stat"><strong>75%</strong><small>Tỷ lệ hoàn thành thử thách</small></div>
     <div class="ad-quiz-stat"><strong>2</strong><small>Thử thách cần cải thiện</small></div>
   `;
    const quizTypes = [
      { label: 'Trắc nghiệm lựa chọn', pct: 42 },
      { label: 'Quan sát hình ảnh và trả lời', pct: 31 },
      { label: 'Sắp xếp quy trình', pct: 27 }
    ];
    document.getElementById('ad-quiz-types').innerHTML = quizTypes.map(q => `
     <div style="margin-bottom:10px;">
       <div style="display:flex; justify-content:space-between; font-size:0.82rem; margin-bottom:4px;">
         <span>${q.label}</span><strong>${q.pct}%</strong>
       </div>
       <div class="ad-bar-track"><div class="ad-bar-fill" style="width:${q.pct}%;"></div></div>
     </div>
   `).join('');
    const scheduleRowsHtml = SCHEDULES_DATA.map(s => {
      const pct = Math.round((s.booked / s.cap) * 100);
      return `
       <tr>
         <td style="font-weight:700;">${s.time}</td>
         <td><div class="ad-top-exp"><img src="${s.img}" alt="${s.name}"><strong>${s.name}</strong></div></td>
         <td style="color:var(--ad-muted);">${s.place}</td>
         <td><strong>${s.booked}</strong> / ${s.cap}</td>
         <td>
           <div style="display:flex; align-items:center; gap:8px;">
             <div class="ad-bar-track" style="width:90px;"><div class="ad-bar-fill" style="width:${pct}%;"></div></div>
             <small style="font-weight:700;">${pct}%</small>
           </div>
         </td>
         <td><span class="ad-pill ${s.type}">${s.status}</span></td>
       </tr>
     `;
    }).join('');
    ['ad-schedules-body', 'ops-schedules-body'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = scheduleRowsHtml;
    });

    const activitiesEl = document.getElementById('ops-activities-list');
    if (activitiesEl) {
      activitiesEl.innerHTML = OPS_ACTIVITIES.map(a => `
        <div class="ad-timeline-item">
          <span class="ad-timeline-dot ${a.cls}"><i class="fa-solid ${a.icon}"></i></span>
          <div class="ad-timeline-time">${a.time}</div>
          <strong class="ad-timeline-title">${a.title}</strong>
          <p class="ad-timeline-desc">${a.desc}</p>
        </div>
      `).join('');
    }

    const miniStatsEl = document.getElementById('ops-mini-stats');
    if (miniStatsEl) {
      const miniCards = [
        { icon: 'fa-calendar-check', cls: 'gold', val: 12, label: 'Chờ xác nhận', target: 'bookings' },
        { icon: 'fa-flag', cls: 'green', val: adminExps?.length || 8, label: 'Trải nghiệm hiện có', target: 'experiences' },
        { icon: 'fa-star', cls: 'gold', val: 5, label: 'Đánh giá chờ duyệt', target: 'reviews' },
        { icon: 'fa-credit-card', cls: 'green', val: 2, label: 'Giao dịch cần đối soát', target: 'payments' }
      ];
      miniStatsEl.innerHTML = miniCards.map(c => `
        <button type="button" class="ad-mini-stat-card" data-ops-nav="${c.target}">
          <span class="ad-mini-stat-left">
            <span class="ad-mini-stat-icon ${c.cls}"><i class="fa-solid ${c.icon}"></i></span>
            <span><strong>${c.val}</strong><span>${c.label}</span></span>
          </span>
          <i class="fa-solid fa-arrow-right" style="color:#8b9890; font-size:0.8rem;"></i>
        </button>
      `).join('');
    }

    const todoEl = document.getElementById('ops-todo-list');
    if (todoEl) {
      todoEl.innerHTML = OPS_TODO_ITEMS.map(t => `
        <div class="ad-todo-item">
          <div class="ad-todo-left">
            <span class="ad-mini-stat-icon ${t.cls}"><i class="fa-solid ${t.icon}"></i></span>
            <div><strong>${t.title}</strong><small>${t.desc}</small></div>
          </div>
          <button type="button" class="ad-btn-outline" data-ops-nav="${t.target}">
            ${t.btn} <i class="fa-solid fa-chevron-right" style="font-size:0.7rem; margin-left:4px;"></i>
          </button>
        </div>
      `).join('');
    }

    const opsQuizEl = document.getElementById('ops-quiz-stats');
    if (opsQuizEl) {
      opsQuizEl.innerHTML = `
        <div class="ad-quiz-stat"><strong>24</strong><small>Tổng thử thách giải mã</small></div>
        <div class="ad-quiz-stat"><strong>6</strong><small>Thử thách giải mã chờ xuất bản</small></div>
        <div class="ad-quiz-stat"><strong>75%</strong><small>Người dùng tham gia hoàn thành</small></div>
      `;
    }
  }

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
      all: RECENT_BOOKINGS.length,
      pending: RECENT_BOOKINGS.filter(b => b.status === 'pending').length,
      confirmed: RECENT_BOOKINGS.filter(b => b.status === 'confirmed').length,
      completed: RECENT_BOOKINGS.filter(b => b.status === 'completed').length,
      cancelled: RECENT_BOOKINGS.filter(b => b.status === 'cancelled').length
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

    const filtered = RECENT_BOOKINGS.filter(b => {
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
      : '<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--ad-muted);">Không có booking nào phù hợp bộ lọc.</td></tr>';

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
        const bk = RECENT_BOOKINGS.find(x => x.code === btn.dataset.bkView);
        if (bk) alert(`Booking ${bk.code}\nKhách hàng: ${bk.customer}\nTrải nghiệm: ${bk.exp}\nThời gian: ${bk.time}\nTổng tiền: ${Number(bk.total).toLocaleString('vi-VN')}đ`);
      });
    });
    bodyEl.querySelectorAll('[data-bk-confirm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bk = RECENT_BOOKINGS.find(x => x.code === btn.dataset.bkConfirm);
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
          <div class="ad-stars" aria-label="5 sao">★★★★★</div>
          <div class="ad-kpi-sub">${data.ratingSub}</div>
        </div>
        <div class="ad-rating-col">
          <div class="ad-rating-big">${data.positivePct}</div>
          <div class="ad-kpi-sub" style="margin:6px 0 8px;">Khách đánh giá từ 4 sao trở lên</div>
          <span class="ad-pill ok">Phản hồi tích cực</span>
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

  function renderDashboard(days) {
    currentDays = Number(days) || 30;
    const data = DASHBOARD_BY_DAYS[currentDays] || DASHBOARD_BY_DAYS[30];
    renderKPIs(data);
    renderRevenueChart(data, 'ad-revenue-chart', 'ad-revenue-summary', 'Lấp đầy trung tâm', data.fillRate);
    renderRevenueChart(data, 'ops-revenue-chart', 'ops-revenue-summary', 'Tỷ lệ thu hợp lệ', data.validRate);
    renderOpsMetrics(data);
    document.getElementById('ad-status-subtitle').textContent = `${data.bookings} booking trong ${currentDays} ngày gần nhất.`;
    renderDonut('ad-status-donut', data.status, data.bookings, false);
    renderDonut('ad-region-donut', data.regions, data.bookings, true);
    document.getElementById('ad-period-select').value = String(currentDays);
    document.querySelectorAll('.ad-range-pill').forEach(p => {
      p.classList.toggle('active', Number(p.dataset.days) === currentDays);
    });
  }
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
    if (sectionKey === 'schedules') renderSchedulesManager();
    if (sectionKey === 'bookings') renderBookingsManager();
    if (sectionKey === 'payments') renderPaymentsManager();
    if (sectionKey === 'contents') renderContentsManager();
    if (sectionKey === 'vouchers') renderVouchersManager();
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
      window.location.href = 'account.html?mode=admin';
    }
  });
  /* ===== QUẢN LÝ TRẢI NGHIỆM (DANH SÁCH & CHI TIẾT) ===== */
  const EXP_ADMIN_KEY = 'netviet_admin_experiences_v1';
  const DEFAULT_ADMIN_EXPERIENCES = [
    { id: 1, code: 'TN001', name: 'Làm tranh dân gian Đông Hồ', category: 'Làng nghề', region: 'Miền Bắc', location: 'Bắc Ninh', duration: '2 giờ', price: 350000, rating: 4.9, reviews: 86, status: 'active', image: 'images/tranhdongho-1.jpg', shortDesc: 'Tìm hiểu nghệ thuật tranh dân gian Đông Hồ và tự tay in tranh khắc gỗ.', longDesc: 'Khám phá làng tranh Đông Hồ bên bờ sông Đuống, nghe nghệ nhân kể chuyện và tự tay in một bức tranh mang về.', scheduleDays: 'Hằng ngày', maxCap: 20, startTime: '08:30', endTime: '10:30', audience: 'Mọi lứa tuổi', createdAt: '10/10/2026', updatedAt: '28/11/2026', bookings: 92 },
    { id: 2, code: 'TN002', name: 'Trải nghiệm làm gốm Bát Tràng', category: 'Làng nghề', region: 'Miền Bắc', location: 'Gia Lâm, Hà Nội', duration: '2,5 giờ', price: 250000, rating: 4.8, reviews: 120, status: 'active', image: 'images/pottery-main.jpg', shortDesc: 'Trải nghiệm làm gốm tại làng nghề Bát Tràng. Tự tay nhào nặn đất sét, tạo hình trên bàn xoay.', longDesc: 'Làng gốm Bát Tràng là một làng nghề truyền thống nổi tiếng tại Hà Nội.\nTại xưởng gốm, nghệ nhân hướng dẫn chuẩn bị đất, tạo hình bàn xoay và trang trí sản phẩm của riêng bạn.', scheduleDays: 'Hằng ngày', maxCap: 15, startTime: '08:00', endTime: '17:00', audience: 'Mọi lứa tuổi', createdAt: '10/10/2026', updatedAt: '28/11/2026', bookings: 186 },
    { id: 3, code: 'TN003', name: 'Ghé thăm làng hương Thủy Xuân', category: 'Làng nghề', region: 'Miền Trung', location: 'Huế', duration: '1,5 giờ', price: 180000, rating: 4.9, reviews: 64, status: 'active', image: 'images/thuyxuanhue-1.jpg', shortDesc: 'Tìm hiểu quy trình se hương truyền thống và chụp ảnh giữa không gian sắc màu.', longDesc: 'Khám phá làng hương Thủy Xuân xứ Huế với những bó hương rực rỡ sắc màu.', scheduleDays: 'Hằng ngày', maxCap: 15, startTime: '08:30', endTime: '16:30', audience: 'Mọi lứa tuổi', createdAt: '12/10/2026', updatedAt: '25/11/2026', bookings: 74 },
    { id: 4, code: 'TN004', name: 'Ngắm bình minh trên vịnh Hạ Long', category: 'Thiên nhiên', region: 'Miền Bắc', location: 'Quảng Ninh', duration: '4 giờ', price: 650000, rating: 5.0, reviews: 145, status: 'active', image: 'images/lanha-1.jpg', shortDesc: 'Chiêm ngưỡng ánh bình minh trên mặt biển và các dãy núi đá vôi hùng vĩ.', longDesc: 'Du ngoạn giữa vịnh di sản vào sáng sớm và trải nghiệm chèo kayak.', scheduleDays: 'Hằng ngày', maxCap: 25, startTime: '05:30', endTime: '09:30', audience: 'Người lớn, gia đình', createdAt: '15/10/2026', updatedAt: '27/11/2026', bookings: 112 },
    { id: 5, code: 'TN005', name: 'Vào bếp cùng người Huế', category: 'Ẩm thực', region: 'Miền Trung', location: 'Huế', duration: '3 giờ', price: 420000, rating: 4.9, reviews: 58, status: 'pending', image: 'images/nauanhue-4.jpg', shortDesc: 'Đi chợ địa phương và chế biến các món ăn truyền thống cố đô.', longDesc: 'Cùng đầu bếp bản địa chọn nguyên liệu và nấu thực đơn đặc sản Huế.', scheduleDays: 'Hằng ngày', maxCap: 12, startTime: '09:00', endTime: '12:00', audience: 'Từ 8 tuổi trở lên', createdAt: '18/10/2026', updatedAt: '29/11/2026', bookings: 48 },
    { id: 6, code: 'TN006', name: 'Bình minh trên chợ nổi Cái Răng', category: 'Văn hóa', region: 'Miền Nam', location: 'Cần Thơ', duration: '3 giờ', price: 390000, rating: 4.8, reviews: 95, status: 'active', image: 'images/chonoi-3.jpg', shortDesc: 'Trải nghiệm không khí mua bán sông nước buổi sáng tại miền Tây.', longDesc: 'Thưởng thức bữa sáng trên ghe và tham quan lò hủ tiếu truyền thống.', scheduleDays: 'Hằng ngày', maxCap: 18, startTime: '05:30', endTime: '08:30', audience: 'Mọi lứa tuổi', createdAt: '20/10/2026', updatedAt: '29/11/2026', bookings: 89 },
    { id: 7, code: 'TN007', name: 'Đêm phố cổ Hội An và đèn hoa đăng', category: 'Văn hóa', region: 'Miền Trung', location: 'Hội An', duration: '2 giờ', price: 320000, rating: 4.9, reviews: 110, status: 'hidden', image: 'images/amthuchoian-1.png', shortDesc: 'Dạo bước phố cổ lên đèn và thả hoa đăng trên sông Hoài.', longDesc: 'Khám phá kiến trúc cổ và trải nghiệm thuyền hoa đăng buổi tối.', scheduleDays: 'Hằng ngày', maxCap: 15, startTime: '18:00', endTime: '20:00', audience: 'Mọi lứa tuổi', createdAt: '22/10/2026', updatedAt: '30/11/2026', bookings: 65 },
    { id: 8, code: 'TN008', name: 'Len lỏi rừng tràm Trà Sư xanh mát', category: 'Thiên nhiên', region: 'Miền Nam', location: 'An Giang', duration: '3 giờ', price: 480000, rating: 4.8, reviews: 77, status: 'active', image: 'images/about-heritage.jpg', shortDesc: 'Khám phá hệ sinh thái rừng tràm Trà Sư bằng xuồng chèo tay.', longDesc: 'Đi thuyền xuyên rừng tràm phủ bèo xanh và tìm hiểu hệ sinh thái miền Tây.', scheduleDays: 'Hằng ngày', maxCap: 16, startTime: '08:00', endTime: '11:00', audience: 'Mọi lứa tuổi', createdAt: '24/10/2026', updatedAt: '01/12/2026', bookings: 54 }
  ];
  let adminExps = [];
  try {
    const saved = JSON.parse(localStorage.getItem(EXP_ADMIN_KEY) || 'null');
    adminExps = Array.isArray(saved) && saved.length ? saved : JSON.parse(JSON.stringify(DEFAULT_ADMIN_EXPERIENCES));
  } catch (e) {
    adminExps = JSON.parse(JSON.stringify(DEFAULT_ADMIN_EXPERIENCES));
  }
  let expPage = 1;
  const EXP_PER_PAGE = 5;
  let editingExpId = null;
  let tempDetailImage = '';
  function saveAdminExps() {
    localStorage.setItem(EXP_ADMIN_KEY, JSON.stringify(adminExps));
  }
  function statusBadgeHtml(status) {
    if (status === 'active') return '<span class="ad-pill ok">Đang hiển thị</span>';
    if (status === 'pending') return '<span class="ad-pill warn">Chờ duyệt</span>';
    return '<span class="ad-pill" style="background:#eef1ee; color:#5e6c64;">Đã ẩn</span>';
  }
  function renderExperienceManager() {
    const kw = (document.getElementById('exp-search')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('exp-cat-filter')?.value || 'all';
    const reg = document.getElementById('exp-region-filter')?.value || 'all';
    const st = document.getElementById('exp-status-filter')?.value || 'all';
    // 4 KPI
    const activeCnt = adminExps.filter(e => e.status === 'active').length;
    const pendingCnt = adminExps.filter(e => e.status === 'pending').length;
    const hiddenCnt = adminExps.filter(e => e.status === 'hidden').length;
    const activePct = adminExps.length ? Math.round((activeCnt / adminExps.length) * 100) : 0;
    document.getElementById('exp-kpi-grid').innerHTML = [
      { label: 'Tổng trải nghiệm', val: String(adminExps.length).padStart(2, '0'), sub: 'Trên toàn hệ thống', cls: '' },
      { label: 'Đang hiển thị', val: String(activeCnt).padStart(2, '0'), sub: `${activePct}% tổng trải nghiệm`, cls: 'up' },
      { label: 'Chờ duyệt', val: String(pendingCnt).padStart(2, '0'), sub: 'Cần kiểm tra nội dung', cls: '' },
      { label: 'Đã ẩn', val: String(hiddenCnt).padStart(2, '0'), sub: 'Chưa hiển thị công khai', cls: '' }
    ].map(k => `
     <article class="ad-card">
       <div class="ad-kpi-label">${k.label}</div>
       <div class="ad-kpi-value">${k.val}</div>
       <div class="ad-kpi-sub ${k.cls}">${k.sub}</div>
     </article>
   `).join('');
    const filtered = adminExps.filter(e => {
      const matchKw = !kw || e.name.toLowerCase().includes(kw) || e.location.toLowerCase().includes(kw) || e.code.toLowerCase().includes(kw);
      const matchCat = cat === 'all' || e.category === cat;
      const matchReg = reg === 'all' || e.region === reg;
      const matchSt = st === 'all' || e.status === st;
      return matchKw && matchCat && matchReg && matchSt;
    });
    document.getElementById('exp-total-badge').textContent = `${filtered.length} trải nghiệm`;
    const totalPages = Math.max(1, Math.ceil(filtered.length / EXP_PER_PAGE));
    if (expPage > totalPages) expPage = totalPages;
    const start = (expPage - 1) * EXP_PER_PAGE;
    const rows = filtered.slice(start, start + EXP_PER_PAGE);
    document.getElementById('exp-table-body').innerHTML = rows.length
      ? rows.map(e => `
       <tr class="${e.id === editingExpId ? 'is-highlighted' : ''}">
         <td style="font-weight:700; color:var(--ad-muted);">${e.code}</td>
         <td>
           <div class="ad-top-exp">
             <img src="${e.image || 'images/pottery-main.jpg'}" alt="${e.name}">
             <div>
               <strong style="display:block;">${e.name}</strong>
               <small style="color:var(--ad-muted);">${e.category} · ${e.region}</small>
             </div>
           </div>
         </td>
         <td>${e.category}</td>
         <td>${e.location}</td>
         <td>${e.duration}</td>
         <td style="font-weight:700;">${Number(e.price).toLocaleString('vi-VN')}đ</td>
         <td><strong>${e.rating}/5</strong><br><small style="color:var(--ad-muted);">${e.reviews} đánh giá</small></td>
         <td>${statusBadgeHtml(e.status)}</td>
         <td><button type="button" class="ad-page-btn" data-open-exp="${e.id}">Chi tiết</button></td>
       </tr>
     `).join('')
      : '<tr><td colspan="9" style="text-align:center; padding:24px; color:var(--ad-muted);">Không tìm thấy trải nghiệm nào phù hợp.</td></tr>';
    document.getElementById('exp-page-info').textContent = filtered.length
      ? `Hiển thị ${start + 1}–${Math.min(start + EXP_PER_PAGE, filtered.length)} trên tổng số ${filtered.length} trải nghiệm`
      : 'Hiển thị 0 trải nghiệm';
    let pgHtml = `<button type="button" class="ad-page-btn" ${expPage <= 1 ? 'disabled' : ''} data-exp-page="${expPage - 1}">Trước</button>`;
    for (let p = 1; p <= totalPages; p++) {
      pgHtml += `<button type="button" class="ad-page-btn ${p === expPage ? 'active' : ''}" data-exp-page="${p}">${p}</button>`;
    }
    pgHtml += `<button type="button" class="ad-page-btn" ${expPage >= totalPages ? 'disabled' : ''} data-exp-page="${expPage + 1}">Sau</button>`;
    document.getElementById('exp-pagination').innerHTML = pgHtml;
    document.querySelectorAll('[data-open-exp]').forEach(btn => {
      btn.addEventListener('click', () => openExperienceDetail(Number(btn.dataset.openExp)));
    });
    document.querySelectorAll('[data-exp-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        expPage = Number(btn.dataset.expPage);
        renderExperienceManager();
      });
    });
  }
  function openExperienceDetail(expId) {
    editingExpId = expId;
    const isNew = expId === null;
    const exp = isNew
      ? {
        id: null,
        code: `TN${String(adminExps.length + 1).padStart(3, '0')}`,
        name: '',
        category: 'Làng nghề',
        region: 'Miền Bắc',
        location: '',
        duration: '2 giờ',
        price: 250000,
        rating: 5.0,
        reviews: 0,
        status: 'active',
        image: 'images/pottery-main.jpg',
        shortDesc: '',
        longDesc: '',
        scheduleDays: 'Hằng ngày',
        maxCap: 15,
        startTime: '08:00',
        endTime: '17:00',
        audience: 'Mọi lứa tuổi',
        createdAt: new Date().toLocaleDateString('vi-VN'),
        updatedAt: new Date().toLocaleDateString('vi-VN'),
        bookings: 0
      }
      : adminExps.find(item => item.id === expId);
    if (!exp) return;
    tempDetailImage = exp.image;
    document.getElementById('exp-detail-banner').innerHTML = `
     <div class="ad-exp-banner">
       <img class="ad-exp-banner-img" src="${exp.image}" alt="${exp.name || 'Trải nghiệm mới'}">
       <div style="flex:1; min-width:240px;">
         <div style="display:flex; align-items:center; gap:10px; margin-bottom:6px;">
           ${statusBadgeHtml(exp.status)}
           <small style="color:var(--ad-muted); font-weight:600;">Mã trải nghiệm: ${exp.code}</small>
         </div>
         <h2 style="margin:0 0 6px; font-family:'Playfair Display', serif; font-size:1.65rem;">
           ${exp.name || 'Thêm trải nghiệm mới'}
         </h2>
         <p style="margin:0; font-size:0.86rem; color:var(--ad-muted);">${exp.shortDesc || 'Điền thông tin chi tiết ở các mục bên dưới.'}</p>
         <div class="ad-exp-banner-meta">
           <div><small>Danh mục</small><strong>${exp.category}</strong></div>
           <div><small>Vùng miền</small><strong>${exp.region}</strong></div>
           <div><small>Địa điểm</small><strong>${exp.location || 'Chưa cập nhật'}</strong></div>
         </div>
       </div>
     </div>
   `;
    document.getElementById('detail-name').value = exp.name;
    document.getElementById('detail-code').value = exp.code;
    document.getElementById('detail-code').readOnly = !isNew;
    document.getElementById('detail-category').value = exp.category;
    document.getElementById('detail-region').value = exp.region;
    document.getElementById('detail-location').value = exp.location;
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
    document.getElementById('detail-overview-card').innerHTML = `
     <h2 style="font-size:0.95rem; margin:0 0 10px;">Thông tin tổng quan</h2>
     <div class="ad-kv-row"><span>Mã trải nghiệm</span><strong>${exp.code}</strong></div>
     <div class="ad-kv-row"><span>Ngày tạo</span><strong>${exp.createdAt}</strong></div>
     <div class="ad-kv-row"><span>Cập nhật gần nhất</span><strong>${exp.updatedAt}</strong></div>
     <div class="ad-kv-row"><span>Người phụ trách</span><strong>Admin</strong></div>
     <div class="ad-kv-row"><span>Đánh giá</span><strong>${exp.rating} / 5</strong></div>
     <div class="ad-kv-row"><span>Lượt đánh giá</span><strong>${exp.reviews}</strong></div>
   `;
    const estRev = Number(exp.bookings || 0) * Number(exp.price || 0);
    document.getElementById('detail-perf-card').innerHTML = `
     <h2 style="font-size:0.95rem; margin:0 0 10px;">Hiệu quả hoạt động</h2>
     <div class="ad-kv-row"><span>Lượt đặt trải nghiệm</span><strong>${exp.bookings}</strong></div>
     <div class="ad-kv-row"><span>Doanh thu ước tính</span><strong>${estRev.toLocaleString('vi-VN')}đ</strong></div>
     <div class="ad-kv-row"><span>Tỷ lệ lấp đầy</span><strong>82%</strong></div>
   `;
    document.getElementById('btn-delete-exp').style.display = isNew ? 'none' : 'block';
    openSection('experience-detail');
  }
  document.getElementById('btn-add-experience')?.addEventListener('click', () => openExperienceDetail(null));
  document.getElementById('btn-back-exp-list')?.addEventListener('click', () => openSection('experiences'));
  document.getElementById('btn-cancel-detail')?.addEventListener('click', () => openSection('experiences'));
  document.getElementById('exp-filter-btn')?.addEventListener('click', () => { expPage = 1; renderExperienceManager(); });
  document.getElementById('exp-search')?.addEventListener('input', () => { expPage = 1; renderExperienceManager(); });
  document.getElementById('btn-choose-img')?.addEventListener('click', () => document.getElementById('detail-img-input').click());
  document.getElementById('detail-img-input')?.addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      tempDetailImage = ev.target.result;
      document.getElementById('detail-img-preview').src = tempDetailImage;
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('detail-visible-toggle')?.addEventListener('change', e => {
    document.getElementById('detail-approval-select').value = e.target.checked ? 'active' : 'hidden';
  });
  document.getElementById('detail-approval-select')?.addEventListener('change', e => {
    document.getElementById('detail-visible-toggle').checked = e.target.value === 'active';
  });
  document.getElementById('exp-detail-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const payload = {
      code: document.getElementById('detail-code').value.trim(),
      name: document.getElementById('detail-name').value.trim(),
      category: document.getElementById('detail-category').value,
      region: document.getElementById('detail-region').value,
      location: document.getElementById('detail-location').value.trim(),
      duration: document.getElementById('detail-duration').value.trim(),
      price: Number(document.getElementById('detail-price').value) || 0,
      shortDesc: document.getElementById('detail-short-desc').value.trim(),
      longDesc: document.getElementById('detail-long-desc').value.trim(),
      image: tempDetailImage || 'images/pottery-main.jpg',
      scheduleDays: document.getElementById('detail-schedule-days').value.trim(),
      maxCap: Number(document.getElementById('detail-max-cap').value) || 15,
      startTime: document.getElementById('detail-start-time').value,
      endTime: document.getElementById('detail-end-time').value,
      audience: document.getElementById('detail-audience').value.trim(),
      status: document.getElementById('detail-approval-select').value,
      updatedAt: new Date().toLocaleDateString('vi-VN')
    };
    if (editingExpId === null) {
      const nextId = adminExps.length ? Math.max(...adminExps.map(x => x.id)) + 1 : 1;
      adminExps.unshift({ id: nextId, rating: 5.0, reviews: 0, bookings: 0, createdAt: payload.updatedAt, ...payload });
    } else {
      const idx = adminExps.findIndex(x => x.id === editingExpId);
      if (idx !== -1) adminExps[idx] = { ...adminExps[idx], ...payload };
    }
    saveAdminExps();
    alert('Đã lưu thông tin trải nghiệm thành công!');
    openSection('experiences');
  });
  document.getElementById('btn-preview-web')?.addEventListener('click', () => {
    const id = editingExpId || 1;
    window.open(`product-detail.html?id=${id}`, '_blank');
  });
  document.getElementById('btn-delete-exp')?.addEventListener('click', () => {
    if (editingExpId === null) return;
    if (confirm('Bạn có chắc muốn xóa trải nghiệm này khỏi danh sách quản trị?')) {
      adminExps = adminExps.filter(x => x.id !== editingExpId);
      saveAdminExps();
      editingExpId = null;
      openSection('experiences');
    }
  });
  /* ===== QUẢN LÝ LỊCH & SỨC CHỨA ===== */
  const SCHED_ADMIN_KEY = 'netviet_admin_schedules_v1';
  const DEFAULT_SCHED_SHIFTS = [
    { id: 1, expId: 2, name: 'Trải nghiệm làm gốm Bát Tràng', category: 'Làng nghề', location: 'Gia Lâm, Hà Nội', date: '2026-12-01', start: '08:30', end: '12:00', capacity: 15, booked: 8, status: 'open', durationText: '2,5 giờ', note: 'Tổ chức hằng ngày' },
    { id: 2, expId: 3, name: 'Ghé thăm làng hương Thủy Xuân', category: 'Làng nghề', location: 'Huế', date: '2026-12-01', start: '14:00', end: '15:30', capacity: 15, booked: 13, status: 'almost_full', durationText: '1,5 giờ', note: 'Theo khung giờ đăng ký' },
    { id: 3, expId: 1, name: 'Làm tranh dân gian Đông Hồ', category: 'Làng nghề', location: 'Bắc Ninh', date: '2026-12-02', start: '08:00', end: '10:00', capacity: 15, booked: 6, status: 'open', durationText: '2 giờ', note: 'Tổ chức hằng ngày' },
    { id: 4, expId: 2, name: 'Trải nghiệm làm gốm Bát Tràng', category: 'Làng nghề', location: 'Gia Lâm, Hà Nội', date: '2026-12-02', start: '15:00', end: '17:30', capacity: 15, booked: 15, status: 'full', durationText: '2,5 giờ', note: 'Tổ chức hằng ngày' },
    { id: 5, expId: 2, name: 'Trải nghiệm làm gốm Bát Tràng', category: 'Làng nghề', location: 'Gia Lâm, Hà Nội', date: '2026-12-03', start: '08:00', end: '10:30', capacity: 15, booked: 9, status: 'open', durationText: '2,5 giờ', note: 'Tổ chức hằng ngày' },
    { id: 6, expId: 5, name: 'Vào bếp cùng người Huế', category: 'Ẩm thực', location: 'Huế', date: '2026-12-03', start: '14:00', end: '17:00', capacity: 15, booked: 13, status: 'almost_full', durationText: '3 giờ', note: 'Tổ chức hằng ngày' },
    { id: 7, expId: 3, name: 'Ghé thăm làng hương Thủy Xuân', category: 'Làng nghề', location: 'Huế', date: '2026-12-04', start: '08:30', end: '10:30', capacity: 15, booked: 14, status: 'almost_full', durationText: '1,5 giờ', note: 'Theo khung giờ đăng ký' },
    { id: 8, expId: 4, name: 'Ngắm bình minh trên vịnh Hạ Long', category: 'Thiên nhiên', location: 'Quảng Ninh', date: '2026-12-05', start: '06:00', end: '09:00', capacity: 15, booked: 10, status: 'open', durationText: '4 giờ', note: 'Tổ chức hằng ngày' },
    { id: 9, expId: 1, name: 'Làm tranh dân gian Đông Hồ', category: 'Làng nghề', location: 'Bắc Ninh', date: '2026-12-05', start: '08:00', end: '10:00', capacity: 15, booked: 15, status: 'full', durationText: '2 giờ', note: 'Tổ chức hằng ngày' },
    { id: 10, expId: 2, name: 'Trải nghiệm làm gốm Bát Tràng', category: 'Làng nghề', location: 'Gia Lâm, Hà Nội', date: '2026-12-06', start: '08:00', end: '10:30', capacity: 15, booked: 5, status: 'open', durationText: '2,5 giờ', note: 'Tổ chức hằng ngày' },
    { id: 11, expId: 1, name: 'Làm tranh dân gian Đông Hồ', category: 'Làng nghề', location: 'Bắc Ninh', date: '2026-12-07', start: '14:00', end: '16:00', capacity: 15, booked: 0, status: 'closed', durationText: '2 giờ', note: 'Tổ chức hằng ngày' }
  ];
  let adminShifts = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SCHED_ADMIN_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) { }
    return DEFAULT_SCHED_SHIFTS.map(s => ({ ...s }));
  })();
  function saveAdminShifts() {
    try { localStorage.setItem(SCHED_ADMIN_KEY, JSON.stringify(adminShifts)); } catch (e) { }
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
    document.getElementById('sched-edit-status').value = s.status;
    document.getElementById('sched-edit-modal').hidden = false;
  });
  ['btn-close-sched-modal', 'btn-cancel-sched-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => { document.getElementById('sched-edit-modal').hidden = true; });
  });
  document.getElementById('sched-edit-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const s = adminShifts.find(x => x.id === Number(document.getElementById('sched-edit-id').value));
    if (!s) return;
    s.date = document.getElementById('sched-edit-date').value;
    s.start = document.getElementById('sched-edit-start').value;
    s.end = document.getElementById('sched-edit-end').value;
    s.capacity = Math.max(1, Number(document.getElementById('sched-edit-cap').value));
    s.booked = Math.min(s.capacity, Math.max(0, Number(document.getElementById('sched-edit-booked').value)));
    s.status = document.getElementById('sched-edit-status').value;
    saveAdminShifts();
    document.getElementById('sched-edit-modal').hidden = true;
    renderSchedulesManager();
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
  document.getElementById('btn-open-create-sched')?.addEventListener('click', () => {
    const expSelect = document.getElementById('sched-form-exp');
    expSelect.innerHTML = adminExps.map(x =>
      `<option value="${x.id}" data-location="${x.location}" data-cat="${x.category}" data-duration="${x.duration}" data-img="${x.image}">${x.name}</option>`
    ).join('');
    renderCreateSlots();
    openSection('schedule-create');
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
  document.getElementById('sched-create-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const daysSet = new Set(Array.from(document.querySelectorAll('#sched-weekdays .ad-weekday-btn.active')).map(b => Number(b.dataset.day)));
    if (!daysSet.size) return alert('Vui lòng chọn ít nhất 1 ngày hoạt động trong tuần!');
    const opt = document.getElementById('sched-form-exp').selectedOptions[0];
    const maxCap = Math.max(1, Number(document.getElementById('sched-form-max').value) || 15);
    const startD = new Date(document.getElementById('sched-form-start').value + 'T00:00:00');
    const endD = new Date(document.getElementById('sched-form-end').value + 'T00:00:00');
    const st = document.querySelector('input[name="sched-form-status"]:checked').value;
    let added = 0;
    for (let d = new Date(startD); d <= endD && added < 14; d.setDate(d.getDate() + 1)) {
      if (!daysSet.has(d.getDay())) continue;
      const iso = toIsoDate(d);
      createSchedSlots.forEach(sl => {
        adminShifts.push({
          id: Date.now() + added + Math.floor(Math.random() * 1000),
          expId: Number(opt.value),
          name: opt.textContent,
          category: opt.dataset.cat || 'Làng nghề',
          location: opt.dataset.location || '',
          date: iso,
          start: sl.start,
          end: sl.end,
          capacity: maxCap,
          booked: 0,
          status: st === 'draft' ? 'closed' : 'open',
          durationText: opt.dataset.duration || '2,5 giờ',
          note: document.getElementById('sched-form-name').value.trim() || 'Theo lịch định kỳ'
        });
        added += 1;
      });
    }
    saveAdminShifts();
    alert(`Đã lưu lịch mới và tạo ${added} ca trải nghiệm!`);
    openSection('schedules');
  });
  /* ===== QUẢN LÝ BOOKING & CHI TIẾT BOOKING ===== */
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
  function saveAdminBookings() {
    try { localStorage.setItem(BOOKING_ADMIN_KEY, JSON.stringify(adminBookings)); } catch (e) { }
  }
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
  let bkActiveTab = 'all';
  let bkPage = 1;
  let currentDetailCode = null;
  function calcBookingTotals(bk) {
    const subtotal = bk.items.reduce((s, it) => s + (it.status === 'cancelled' ? 0 : it.unitPrice * it.guests), 0);
    const totalGuests = bk.items.reduce((s, it) => s + (it.status === 'cancelled' ? 0 : it.guests), 0);
    const total = Math.max(0, subtotal - (bk.discountAmount || 0));
    return { subtotal, totalGuests, total };
  }
  function fmtDateVi(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }
  function initials(name) {
    const parts = String(name || 'NV').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
  }
  function addBookingLog(bk, title, actor = 'Admin') {
    const now = new Date();
    const stamp = `${toIsoDate(now)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    bk.history.unshift({ title, actor, time: stamp });
  }
  function getFilteredBookings() {
    const kw = (document.getElementById('bk-search')?.value || '').trim().toLowerCase();
    const joinDate = document.getElementById('bk-date')?.value || '';
    const expName = document.getElementById('bk-exp-filter')?.value || 'all';
    const paySt = document.getElementById('bk-pay-filter')?.value || 'all';
    const fromDate = document.getElementById('bk-created-from')?.value || '';
    const toDate = document.getElementById('bk-created-to')?.value || '';
    const region = document.getElementById('bk-region-filter')?.value || 'all';
    const bkSt = document.getElementById('bk-status-filter')?.value || 'all';
    const sortBy = document.getElementById('bk-sort')?.value || 'newest';
    let list = adminBookings.filter(b => {
      if (kw) {
        const matchText = [b.code, b.customer.name, b.customer.email, b.customer.phone].join(' ').toLowerCase();
        if (!matchText.includes(kw)) return false;
      }
      if (joinDate && !b.items.some(it => it.date === joinDate)) return false;
      if (expName !== 'all' && !b.items.some(it => it.name === expName)) return false;
      if (paySt !== 'all' && b.paymentStatus !== paySt) return false;
      if (fromDate && b.createdDate < fromDate) return false;
      if (toDate && b.createdDate > toDate) return false;
      if (region !== 'all' && b.region !== region) return false;
      if (bkSt !== 'all' && b.status !== bkSt) return false;
      if (bkActiveTab === 'change_request') return Boolean(b.changeRequest);
      if (bkActiveTab !== 'all' && b.status !== bkActiveTab) return false;
      return true;
    });
    list.sort((a, b) => {
      if (sortBy === 'oldest') return a.createdDate.localeCompare(b.createdDate);
      if (sortBy === 'amount_desc') return calcBookingTotals(b).total - calcBookingTotals(a).total;
      return b.code.localeCompare(a.code);
    });
    return list;
  }
  function renderBookingsManager() {
    if (!bkSection) return;
    // Nạp danh sách trải nghiệm vào dropdown lọc
    const expSel = document.getElementById('bk-exp-filter');
    const prevExp = expSel.value;
    const uniqueNames = Array.from(new Set(adminBookings.flatMap(b => b.items.map(i => i.name))));
    expSel.innerHTML = `<option value="all">Tất cả trải nghiệm</option>` + uniqueNames.map(n => `<option value="${n}">${n}</option>`).join('');
    if (uniqueNames.includes(prevExp)) expSel.value = prevExp;
    const totalCount = adminBookings.length;
    const pendingCount = adminBookings.filter(b => b.status === 'pending').length;
    const upcomingCount = adminBookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length;
    const changeCount = adminBookings.filter(b => Boolean(b.changeRequest)).length;
    document.getElementById('bk-kpi-grid').innerHTML = `
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-rectangle-list"></i></span>Tổng booking</div><div class="ad-kpi-value">${totalCount}</div><div class="ad-kpi-sub">Trong bộ lọc hiện diện</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-clock"></i></span>Chờ xác nhận</div><div class="ad-kpi-value">${pendingCount}</div><div class="ad-kpi-sub">Cần kiểm tra và xác nhận</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-calendar-check"></i></span>Booking sắp diễn ra</div><div class="ad-kpi-value">${upcomingCount}</div><div class="ad-kpi-sub">Lịch trong thời gian tới</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon" style="background:#fdeeee;color:#c53b2f;"><i class="fa-solid fa-triangle-exclamation"></i></span>Yêu cầu đổi/hủy</div><div class="ad-kpi-value">${changeCount}</div><div class="ad-kpi-sub">Đang chờ xử lý</div></article>
  `;
    document.getElementById('bk-att-pending-count').textContent = `${pendingCount} booking →`;
    document.getElementById('bk-att-change-count').textContent = `${changeCount} yêu cầu →`;
    const tabs = [
      ['all', `Tất cả (${totalCount})`],
      ['pending', 'Chờ xác nhận'],
      ['confirmed', 'Đã xác nhận'],
      ['completed', 'Hoàn thành'],
      ['cancelled', 'Đã hủy'],
      ['change_request', 'Yêu cầu đổi/hủy']
    ];
    document.getElementById('bk-tabs').innerHTML = tabs.map(([k, lbl]) =>
      `<button type="button" class="ad-pill-tab ${bkActiveTab === k ? 'active' : ''}" data-bk-tab="${k}">${lbl}</button>`
    ).join('');
    const filtered = getFilteredBookings();
    document.getElementById('bk-list-title').textContent = `Tất cả booking (${filtered.length})`;
    const pageSize = Number(document.getElementById('bk-page-size')?.value) || 8;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    bkPage = Math.min(bkPage, totalPages);
    const start = (bkPage - 1) * pageSize;
    const paged = filtered.slice(start, start + pageSize);
    document.getElementById('bk-table-body').innerHTML = paged.length ? paged.map(b => {
      const first = b.items[0];
      const more = b.items.length > 1 ? `+ ${b.items.length - 1} trải nghiệm khác` : first.place;
      const { totalGuests, total } = calcBookingTotals(b);
      const sm = BK_STATUS_META[b.status] || BK_STATUS_META.pending;
      const pm = PAY_STATUS_META[b.paymentStatus] || PAY_STATUS_META.unpaid;
      return `
      <tr>
        <td><input type="checkbox" class="bk-row-check" value="${b.code}"></td>
        <td><button type="button" class="ad-card-link" style="border:none;background:none;padding:0;cursor:pointer;" data-open-bk="${b.code}">${b.code}</button><small style="display:block;color:var(--ad-muted);">${fmtDateVi(b.createdDate)}</small></td>
        <td><div class="ad-bk-cust"><span class="ad-bk-avatar">${initials(b.customer.name)}</span><div><strong>${b.customer.name}</strong><small style="display:block;color:var(--ad-muted);">${b.customer.phone}</small></div></div></td>
        <td><div class="ad-top-exp"><img src="${first.img}" alt=""><div><strong>${first.name}</strong><small style="display:block;color:var(--ad-muted);font-weight:400;">${more}</small></div></div></td>
        <td><strong>${fmtDateVi(first.date)}</strong><small style="display:block;color:var(--ad-muted);">${first.slot}</small></td>
        <td><strong>${totalGuests} lượt</strong><small style="display:block;color:var(--ad-muted);">${b.items.length} trải nghiệm</small></td>
        <td><strong>${total.toLocaleString('vi-VN')}đ</strong></td>
        <td><span class="ad-pill ${sm.cls}">${sm.label}</span>${b.changeRequest ? '<small style="display:block;color:#c53b2f;font-size:0.7rem;margin-top:3px;">Yêu cầu đổi/hủy</small>' : ''}</td>
        <td><span class="ad-pill ${pm.cls}">${pm.label}</span></td>
        <td style="white-space:nowrap;">
          <button type="button" class="ad-top-icon" title="Xem chi tiết" data-open-bk="${b.code}"><i class="fa-regular fa-eye"></i></button>
          <button type="button" class="ad-top-icon" title="Xác nhận nhanh" data-quick-confirm="${b.code}"><i class="fa-solid fa-check"></i></button>
        </td>
      </tr>`;
    }).join('') : '<tr><td colspan="10" style="text-align:center;color:var(--ad-muted);padding:22px;">Không có booking phù hợp bộ lọc.</td></tr>';
    document.getElementById('bk-range-info').textContent = `Hiển thị ${filtered.length ? start + 1 : 0}–${start + paged.length} trên ${filtered.length} booking`;
    const pagBtns = [];
    if (filtered.length > pageSize) {
      pagBtns.push(`<button type="button" class="ad-page-btn" data-bk-page="${bkPage - 1}" ${bkPage === 1 ? 'disabled' : ''}>‹</button>`);
      for (let p = 1; p <= totalPages; p++) {
        pagBtns.push(`<button type="button" class="ad-page-btn ${p === bkPage ? 'active' : ''}" data-bk-page="${p}">${p}</button>`);
      }
      pagBtns.push(`<button type="button" class="ad-page-btn" data-bk-page="${bkPage + 1}" ${bkPage === totalPages ? 'disabled' : ''}>›</button>`);
    }
    document.getElementById('bk-pagination').innerHTML = pagBtns.join('');
  }
  function openBookingDetail(code) {
    const bk = adminBookings.find(b => b.code === code);
    if (!bk) return;
    currentDetailCode = code;
    const { subtotal, totalGuests, total } = calcBookingTotals(bk);
    const sm = BK_STATUS_META[bk.status] || BK_STATUS_META.pending;
    const pm = PAY_STATUS_META[bk.paymentStatus] || PAY_STATUS_META.unpaid;
    document.getElementById('bk-det-breadcrumb').textContent = `#${bk.code}`;
    document.getElementById('bk-det-hero').innerHTML = `
    <div class="ad-bk-hero">
      <div>
        <span style="font-size:0.7rem; font-weight:800; color:var(--ad-gold);">THÔNG TIN ĐẶT CHỖ</span>
        <div style="display:flex; align-items:center; gap:10px; margin:4px 0;">
          <h2 style="font-family:'Playfair Display',serif; font-size:1.5rem; margin:0;">Booking #${bk.code}</h2>
          <span class="ad-pill ${sm.cls}">${sm.label}</span>
        </div>
        <small style="color:var(--ad-muted);">Tạo ngày ${fmtDateVi(bk.createdDate)} · ${bk.createdTime} · Nguồn: ${bk.source}</small>
      </div>
      <div class="ad-bk-hero-metrics">
        <div><small>Trải nghiệm</small><strong>${bk.items.length}</strong></div>
        <div><small>Lượt khách</small><strong>${totalGuests}</strong></div>
        <div><small>Tổng thanh toán</small><strong>${total.toLocaleString('vi-VN')}đ</strong></div>
      </div>
    </div>`;
    document.getElementById('bk-det-items-count').textContent = `${bk.items.length} trải nghiệm`;
    document.getElementById('bk-det-items-list').innerHTML = bk.items.map((it, idx) => {
      const ism = BK_STATUS_META[it.status] || BK_STATUS_META.pending;
      const pct = Math.min(100, Math.round((it.bookedInSlot / it.capInSlot) * 100));
      const avail = Math.max(0, it.capInSlot - it.bookedInSlot);
      return `
      <div class="ad-bk-item-card">
        <div class="ad-bk-item-top">
          <div class="ad-bk-item-main">
            <img class="ad-bk-item-img" src="${it.img}" alt="">
            <div>
              <strong style="font-size:0.96rem;">${it.name}</strong>
              <small style="display:block;color:var(--ad-muted);margin:2px 0 8px;">📍 ${it.place}</small>
              <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:0.78rem;color:var(--ad-muted);">
                <span>📅 ${fmtDateVi(it.date)}</span>
                <span>🕒 ${it.slot}</span>
                <span>👥 ${it.guestLabel}</span>
              </div>
              <div style="margin-top:6px;font-size:0.8rem;">
                Đơn giá: <strong>${it.unitPrice.toLocaleString('vi-VN')}đ/người</strong> · Thành tiền: <strong>${(it.unitPrice * it.guests).toLocaleString('vi-VN')}đ</strong>
              </div>
            </div>
          </div>
          <span class="ad-pill ${ism.cls}">${ism.label}</span>
        </div>
        <div class="ad-bk-item-capbox">
          <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:5px;">
            <span>Sức chứa ca: <strong>${it.bookedInSlot}/${it.capInSlot} chỗ đã đặt</strong></span>
            <span style="color:var(--ad-green);font-weight:700;">Khả dụng: ${avail} chỗ</span>
          </div>
          <div class="ad-bar-track"><div class="ad-bar-fill" style="width:${pct}%;"></div></div>
        </div>
        <div class="ad-bk-item-actions">
          <span style="font-size:0.78rem;color:var(--ad-muted);">Tham gia: <strong>${it.attended ? 'Đã tham gia' : 'Chưa ghi nhận'}</strong></span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-item-resched="${idx}">Đổi lịch</button>
            ${it.status !== 'cancelled' ? `<button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;color:#c53b2f;border-color:#efc6c1;" data-item-cancel="${idx}">Hủy trải nghiệm này</button>` : ''}
            <button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-jump="schedules">Xem lịch &amp; sức chứa</button>
            <button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-item-attend="${idx}">${it.attended ? 'Bỏ ghi nhận' : 'Ghi nhận tham gia'}</button>
          </div>
        </div>
      </div>`;
    }).join('');
    document.getElementById('bk-det-customer').innerHTML = `
    <div class="ad-bk-cust-box">
      <span class="ad-bk-avatar" style="width:40px;height:40px;">${initials(bk.customer.name)}</span>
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
        <div class="ad-kv-row"><span>Tạm tính các trải nghiệm</span><strong>${subtotal.toLocaleString('vi-VN')}đ</strong></div>
        <div class="ad-kv-row"><span>Giảm giá ${bk.discountCode ? `<span class="ad-pill warn">${bk.discountCode}</span>` : ''}</span><strong>-${(bk.discountAmount || 0).toLocaleString('vi-VN')}đ</strong></div>
        <div class="ad-kv-row"><strong style="font-size:0.95rem;">Tổng thanh toán</strong><strong style="font-size:1.1rem;color:var(--ad-green);">${total.toLocaleString('vi-VN')}đ</strong></div>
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
    </div>`).join('');
    document.getElementById('bk-det-request-box').innerHTML = bk.changeRequest
      ? `<p style="font-size:0.82rem;color:#c53b2f;margin:0 0 10px;">${bk.changeRequest}</p>
       <button type="button" class="ad-btn-outline" id="btn-bk-resolve-req" style="width:100%;">Đánh dấu đã xử lý yêu cầu</button>`
      : `<p style="font-size:0.8rem;color:var(--ad-muted);margin:0;">Không có yêu cầu đổi lịch hoặc hủy đang chờ xử lý.</p>`;
    document.getElementById('bk-det-note').value = bk.internalNote || '';
    openSection('booking-detail');
  }
  // Sự kiện danh sách Booking
  ['bk-search', 'bk-date', 'bk-exp-filter', 'bk-pay-filter', 'bk-created-from', 'bk-created-to', 'bk-region-filter', 'bk-status-filter', 'bk-page-size', 'bk-sort'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => { bkPage = 1; renderBookingsManager(); });
    document.getElementById(id)?.addEventListener('change', () => { bkPage = 1; renderBookingsManager(); });
  });
  document.getElementById('bk-clear-filter')?.addEventListener('click', () => {
    ['bk-search', 'bk-date', 'bk-created-from', 'bk-created-to'].forEach(id => { document.getElementById(id).value = ''; });
    ['bk-exp-filter', 'bk-pay-filter', 'bk-region-filter', 'bk-status-filter'].forEach(id => { document.getElementById(id).value = 'all'; });
    bkActiveTab = 'all'; bkPage = 1; renderBookingsManager();
  });
  document.getElementById('btn-bk-refresh')?.addEventListener('click', renderBookingsManager);
  document.getElementById('bk-tabs')?.addEventListener('click', e => {
    const b = e.target.closest('[data-bk-tab]');
    if (!b) return;
    bkActiveTab = b.dataset.bkTab; bkPage = 1; renderBookingsManager();
  });
  document.getElementById('bk-pagination')?.addEventListener('click', e => {
    const b = e.target.closest('[data-bk-page]');
    if (!b || b.disabled) return;
    bkPage = Number(b.dataset.bkPage); renderBookingsManager();
  });
  document.getElementById('bk-att-pending')?.addEventListener('click', () => { bkActiveTab = 'pending'; bkPage = 1; renderBookingsManager(); });
  document.getElementById('bk-att-change')?.addEventListener('click', () => { bkActiveTab = 'change_request'; bkPage = 1; renderBookingsManager(); });
  document.getElementById('bk-att-pay')?.addEventListener('click', () => { document.getElementById('bk-pay-filter').value = 'unpaid'; bkActiveTab = 'all'; bkPage = 1; renderBookingsManager(); });
  document.getElementById('bk-select-all')?.addEventListener('change', e => {
    document.querySelectorAll('.bk-row-check').forEach(cb => { cb.checked = e.target.checked; });
  });
  document.getElementById('btn-bk-export')?.addEventListener('click', () => {
    const checked = Array.from(document.querySelectorAll('.bk-row-check:checked')).map(c => c.value);
    const list = checked.length ? adminBookings.filter(b => checked.includes(b.code)) : getFilteredBookings();
    const lines = ['Ma,Ngay dat,Khach hang,SDT,Trang thai,Thanh toan,Tong tien'].concat(
      list.map(b => `${b.code},${b.createdDate},"${b.customer.name}","${b.customer.phone}","${BK_STATUS_META[b.status].label}","${PAY_STATUS_META[b.paymentStatus].label}",${calcBookingTotals(b).total}`)
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'danh-sach-booking-netviet.csv';
    a.click();
  });
  document.getElementById('btn-bk-sample-multi')?.addEventListener('click', () => openBookingDetail('NV00128'));
  // Click mở chi tiết, xác nhận nhanh, quay lại, thao tác chi tiết
  document.body.addEventListener('click', e => {
    const openBtn = e.target.closest('[data-open-bk]');
    if (openBtn) return openBookingDetail(openBtn.dataset.openBk);
    const quickBtn = e.target.closest('[data-quick-confirm]');
    if (quickBtn) {
      const bk = adminBookings.find(b => b.code === quickBtn.dataset.quickConfirm);
      if (bk && bk.status === 'pending') {
        bk.status = 'confirmed';
        bk.items.forEach(i => { if (i.status === 'pending') i.status = 'confirmed'; });
        addBookingLog(bk, 'Xác nhận nhanh booking');
        saveAdminBookings();
        renderBookingsManager();
      }
    }
    const attendBtn = e.target.closest('[data-item-attend]');
    if (attendBtn && currentDetailCode) {
      const bk = adminBookings.find(b => b.code === currentDetailCode);
      const it = bk?.items[Number(attendBtn.dataset.itemAttend)];
      if (it) {
        it.attended = !it.attended;
        addBookingLog(bk, `${it.attended ? 'Ghi nhận' : 'Bỏ ghi nhận'} tham gia: ${it.name}`);
        saveAdminBookings(); openBookingDetail(bk.code);
      }
    }
    const cancelItemBtn = e.target.closest('[data-item-cancel]');
    if (cancelItemBtn && currentDetailCode) {
      const bk = adminBookings.find(b => b.code === currentDetailCode);
      const it = bk?.items[Number(cancelItemBtn.dataset.itemCancel)];
      if (it && confirm(`Hủy trải nghiệm "${it.name}" trong booking này?`)) {
        it.status = 'cancelled';
        if (bk.items.every(x => x.status === 'cancelled')) bk.status = 'cancelled';
        addBookingLog(bk, `Hủy trải nghiệm: ${it.name}`);
        saveAdminBookings(); openBookingDetail(bk.code);
      }
    }
    const reschedBtn = e.target.closest('[data-item-resched]');
    if (reschedBtn && currentDetailCode) {
      const bk = adminBookings.find(b => b.code === currentDetailCode);
      const idx = Number(reschedBtn.dataset.itemResched);
      const it = bk?.items[idx];
      if (it) {
        document.getElementById('bk-resched-code').value = bk.code;
        document.getElementById('bk-resched-item-idx').value = idx;
        document.getElementById('bk-resched-exp').value = it.name;
        document.getElementById('bk-resched-date').value = it.date;
        document.getElementById('bk-resched-slot').value = it.slot;
        document.getElementById('bk-resched-modal').hidden = false;
      }
    }
    if (e.target.id === 'btn-bk-resolve-req' && currentDetailCode) {
      const bk = adminBookings.find(b => b.code === currentDetailCode);
      if (bk) { bk.changeRequest = null; addBookingLog(bk, 'Đã xử lý yêu cầu đổi/hủy của khách'); saveAdminBookings(); openBookingDetail(bk.code); }
    }
    const jumpBtn = e.target.closest('#section-booking-detail [data-jump], #section-schedules [data-jump]');
    if (jumpBtn) openSection(jumpBtn.dataset.jump);
  });
  document.getElementById('btn-bk-back')?.addEventListener('click', () => openSection('bookings'));
  document.getElementById('btn-bk-print')?.addEventListener('click', () => window.print());
  document.getElementById('btn-bk-copy-code')?.addEventListener('click', () => {
    if (currentDetailCode) navigator.clipboard?.writeText(currentDetailCode);
    alert(`Đã sao chép mã ${currentDetailCode}!`);
  });
  document.getElementById('btn-bk-copy-contact')?.addEventListener('click', () => {
    const bk = adminBookings.find(b => b.code === currentDetailCode);
    if (bk) navigator.clipboard?.writeText(`${bk.customer.name} - ${bk.customer.phone} - ${bk.customer.email}`);
    alert('Đã sao chép thông tin liên hệ khách hàng!');
  });
  document.getElementById('btn-bk-confirm')?.addEventListener('click', () => {
    const bk = adminBookings.find(b => b.code === currentDetailCode);
    if (!bk) return;
    bk.status = 'confirmed';
    bk.items.forEach(i => { if (i.status === 'pending') i.status = 'confirmed'; });
    addBookingLog(bk, 'Admin đã xác nhận booking');
    saveAdminBookings(); openBookingDetail(bk.code);
  });
  document.getElementById('btn-bk-reschedule')?.addEventListener('click', () => {
    const btn = document.querySelector('#bk-det-items-list [data-item-resched="0"]');
    if (btn) btn.click();
  });
  document.getElementById('btn-bk-resend')?.addEventListener('click', () => {
    const bk = adminBookings.find(b => b.code === currentDetailCode);
    if (!bk) return;
    addBookingLog(bk, `Đã gửi lại email xác nhận tới ${bk.customer.email}`);
    saveAdminBookings(); openBookingDetail(bk.code);
    alert('Đã gửi lại email xác nhận cho khách hàng!');
  });
  document.getElementById('btn-bk-cancel-all')?.addEventListener('click', () => {
    const bk = adminBookings.find(b => b.code === currentDetailCode);
    if (!bk || !confirm(`Xác nhận hủy toàn bộ booking #${bk.code}?`)) return;
    bk.status = 'cancelled';
    bk.items.forEach(i => { i.status = 'cancelled'; });
    addBookingLog(bk, 'Admin đã hủy toàn bộ booking');
    saveAdminBookings(); openBookingDetail(bk.code);
  });
  document.getElementById('btn-bk-save-note')?.addEventListener('click', () => {
    const bk = adminBookings.find(b => b.code === currentDetailCode);
    if (!bk) return;
    bk.internalNote = document.getElementById('bk-det-note').value.trim();
    addBookingLog(bk, 'Cập nhật ghi chú nội bộ');
    saveAdminBookings(); openBookingDetail(bk.code);
  });
  // Modal tạo booking thủ công & đổi lịch
  document.getElementById('btn-bk-create')?.addEventListener('click', () => {
    document.getElementById('bk-new-exp').innerHTML = adminExps.map(x =>
      `<option value="${x.id}" data-place="${x.location}" data-region="${x.region}" data-price="${x.price}" data-img="${x.image}">${x.name}</option>`
    ).join('');
    document.getElementById('bk-new-date').value = toIsoDate(new Date());
    document.getElementById('bk-create-modal').hidden = false;
  });
  ['btn-close-bk-create', 'btn-cancel-bk-create'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => { document.getElementById('bk-create-modal').hidden = true; });
  });
  document.getElementById('bk-create-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const opt = document.getElementById('bk-new-exp').selectedOptions[0];
    const guests = Math.max(1, Number(document.getElementById('bk-new-guests').value) || 1);
    const nextNum = 129 + adminBookings.length;
    const newCode = `NV00${nextNum}`;
    const now = new Date();
    adminBookings.unshift({
      code: newCode, createdDate: toIsoDate(now), createdTime: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      source: 'Admin tạo thủ công',
      customer: { name: document.getElementById('bk-new-name').value.trim(), phone: document.getElementById('bk-new-phone').value.trim(), email: document.getElementById('bk-new-email').value.trim() || 'chua-cap-nhat@netviet.vn', note: document.getElementById('bk-new-note').value.trim() },
      region: opt.dataset.region || 'Miền Bắc', status: 'confirmed',
      paymentStatus: document.getElementById('bk-new-pay').value, paymentMethod: 'Tại quầy / Chuyển khoản', transactionCode: '',
      discountCode: '', discountAmount: 0, changeRequest: null, internalNote: '',
      items: [{ expId: Number(opt.value), name: opt.textContent, place: opt.dataset.place || '', img: opt.dataset.img || 'images/pottery-main.jpg', date: document.getElementById('bk-new-date').value, slot: document.getElementById('bk-new-slot').value.trim(), guests, guestLabel: `${guests} người lớn`, unitPrice: Number(opt.dataset.price) || 250000, bookedInSlot: guests, capInSlot: 15, status: 'confirmed', attended: false }],
      history: [{ title: 'Admin tạo booking thủ công', actor: 'Admin', time: `${toIsoDate(now)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}` }]
    });
    saveAdminBookings();
    document.getElementById('bk-create-modal').hidden = true;
    document.getElementById('bk-create-form').reset();
    renderBookingsManager();
  });
  ['btn-close-bk-resched', 'btn-cancel-bk-resched'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => { document.getElementById('bk-resched-modal').hidden = true; });
  });
  document.getElementById('bk-resched-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const bk = adminBookings.find(b => b.code === document.getElementById('bk-resched-code').value);
    const it = bk?.items[Number(document.getElementById('bk-resched-item-idx').value)];
    if (!it) return;
    it.date = document.getElementById('bk-resched-date').value;
    it.slot = document.getElementById('bk-resched-slot').value.trim();
    addBookingLog(bk, `Đổi lịch "${it.name}" sang ${fmtDateVi(it.date)} (${it.slot})`);
    saveAdminBookings();
    document.getElementById('bk-resched-modal').hidden = true;
    openBookingDetail(bk.code);
  });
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
    cancelled: { label: 'Đã hủy', cls: '' }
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
  const PAY_PAGE_SIZE = 8;
  let payMode = 'tx';
  let currentPayCode = null;
  function pushPayLog(tx, title, actor = 'Admin Nét Việt') {
    const now = new Date();
    const stamp = `${now.toLocaleDateString('vi-VN')} · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (tx) tx.logs.unshift({ title, actor, time: stamp });
    adminPayStore.recentLogs.unshift({ title, actor, time: stamp });
    adminPayStore.recentLogs = adminPayStore.recentLogs.slice(0, 6);
  }
  function getFilteredPayments() {
    const kw = (document.getElementById('pay-search')?.value || '').trim().toLowerCase();
    const st = document.getElementById('pay-status-filter')?.value || 'all';
    const md = document.getElementById('pay-method-filter')?.value || 'all';
    const from = document.getElementById('pay-from')?.value || '';
    const to = document.getElementById('pay-to')?.value || '';
    return adminPayStore.transactions.filter(t => {
      if (kw && ![t.code, t.bookingCode, t.customer.name, t.gatewayRef].join(' ').toLowerCase().includes(kw)) return false;
      if (st !== 'all' && t.status !== st) return false;
      if (md !== 'all' && t.method !== md) return false;
      if (from && t.date < from) return false;
      if (to && t.date > to) return false;
      if (payTab !== 'all' && t.status !== payTab) return false;
      return true;
    });
  }
  function renderPaymentsManager() {
    if (!paySection) return;
    const txs = adminPayStore.transactions;
    const successTxs = txs.filter(t => t.status === 'success');
    const netRevenue = successTxs.reduce((s, t) => s + Math.max(0, t.amount - (t.refundedAmount || 0)), 0);
    const pendingCount = txs.filter(t => t.status === 'pending').length;
    const failedCount = txs.filter(t => t.status === 'failed').length;
    document.getElementById('pay-kpi-grid').innerHTML = `
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-credit-card"></i></span>Tiền đã thu (ròng)</div><div class="ad-kpi-value">${netRevenue.toLocaleString('vi-VN')}đ</div><div class="ad-kpi-sub">Đã trừ hoàn tiền hoàn tất</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-circle-check"></i></span>Giao dịch thành công</div><div class="ad-kpi-value">${successTxs.length}</div><div class="ad-kpi-sub">Không tính lần thử thất bại</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-clock"></i></span>Chờ thanh toán</div><div class="ad-kpi-value">${pendingCount}</div><div class="ad-kpi-sub">Chờ khách hoặc xác minh</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon" style="background:#fdeeee;color:#c53b2f;"><i class="fa-solid fa-triangle-exclamation"></i></span>Giao dịch thất bại</div><div class="ad-kpi-value">${failedCount}</div><div class="ad-kpi-sub">Chỉ thống kê lần thử</div></article>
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
    document.getElementById('pay-list-count').textContent = `${filtered.length} giao dịch trong kết quả`;
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAY_PAGE_SIZE));
    payPage = Math.min(payPage, totalPages);
    const start = (payPage - 1) * PAY_PAGE_SIZE;
    const paged = filtered.slice(start, start + PAY_PAGE_SIZE);
    document.getElementById('pay-table-body').innerHTML = paged.length ? paged.map(t => {
      const sm = PAY_STATUS_MAP[t.status] || PAY_STATUS_MAP.pending;
      const [y, m, d] = t.date.split('-');
      const refundTxt = t.refundedAmount > 0 ? `<strong style="color:#c53b2f;">Đã hoàn ${t.refundedAmount.toLocaleString('vi-VN')}đ</strong>` : '<span style="color:var(--ad-muted);">Chưa hoàn</span>';
      return `
      <tr>
        <td><strong style="color:var(--ad-green);">${t.code}</strong><small style="display:block;color:var(--ad-muted);">${t.bookingCode}</small></td>
        <td><strong>${t.customer.name}</strong><small style="display:block;color:var(--ad-muted);">${t.bookingCode}</small></td>
        <td>${d}/${m}/${y} · ${t.time}</td>
        <td><span class="ad-pay-dot" style="background:${METHOD_DOT_COLOR[t.method] || '#666'};"></span>${t.method}</td>
        <td><strong>${t.amount.toLocaleString('vi-VN')}đ</strong></td>
        <td><span class="ad-pill ${sm.cls}">${sm.label}</span></td>
        <td>${refundTxt}</td>
        <td><button type="button" class="ad-btn-outline" style="padding:5px 10px;font-size:0.76rem;" data-open-pay="${t.code}"><i class="fa-regular fa-eye"></i> Xem</button></td>
      </tr>`;
    }).join('') : '<tr><td colspan="8" style="text-align:center;color:var(--ad-muted);padding:22px;">Không có giao dịch phù hợp.</td></tr>';
    document.getElementById('pay-range-info').textContent = `Hiển thị ${filtered.length ? start + 1 : 0}–${start + paged.length} trên ${filtered.length} lần thanh toán`;
    const pagBtns = [];
    if (filtered.length > PAY_PAGE_SIZE) {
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
    document.getElementById('pay-channels-box').innerHTML = ['MoMo', 'VNPay', 'Chuyển khoản', 'Tại điểm'].map(ch => {
      const sum = successTxs.filter(t => t.method === ch).reduce((s, t) => s + t.amount, 0);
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
  function openPaymentDetail(code) {
    const tx = adminPayStore.transactions.find(t => t.code === code);
    if (!tx) return;
    currentPayCode = code;
    const sm = PAY_STATUS_MAP[tx.status] || PAY_STATUS_MAP.pending;
    const [y, m, d] = tx.date.split('-');
    const paidAmt = tx.status === 'success' ? tx.amount : 0;
    const netAmt = Math.max(0, paidAmt - (tx.refundedAmount || 0));
    document.getElementById('pay-det-hero').innerHTML = `
    <div class="ad-bk-hero">
      <div>
        <span style="font-size:0.7rem; font-weight:800; color:var(--ad-gold);">THÔNG TIN GIAO DỊCH</span>
        <h2 style="font-family:'Playfair Display',serif; font-size:1.5rem; margin:4px 0;">${tx.code}</h2>
        <small style="color:var(--ad-muted);">Booking: ${tx.bookingCode} · Khởi tạo: ${d}/${m}/${y} · ${tx.time} · ${tx.method}</small>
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
      <div><small style="color:var(--ad-muted);display:block;">Phương thức</small><strong>${tx.method}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Thời gian ghi nhận</small><strong>${tx.recordedTime}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Mã tham chiếu cổng</small><strong>${tx.gatewayRef}</strong></div>
      <div><small style="color:var(--ad-muted);display:block;">Mã booking</small><strong>${tx.bookingCode}</strong></div>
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
    const linkedBk = typeof adminBookings !== 'undefined' ? adminBookings.find(b => b.code === tx.bookingCode) : null;
    document.getElementById('pay-det-booking').innerHTML = `
    <div class="ad-card-head">
      <div><h2>Booking và trải nghiệm liên quan</h2><p>Mỗi trải nghiệm có ngày, giờ và số khách riêng.</p></div>
      <span class="ad-pill warn">${linkedBk ? (BK_STATUS_META[linkedBk.status]?.label || 'Chờ xác nhận') : 'Đã liên kết'}</span>
    </div>
    ${linkedBk ? linkedBk.items.map(it => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #eef2ee;gap:12px;">
        <div class="ad-top-exp"><img src="${it.img}" alt=""><div><strong>${it.name}</strong><small style="display:block;color:var(--ad-muted);font-weight:400;">${it.place} · ${fmtDateVi(it.date)} · ${it.slot}</small></div></div>
        <strong>${(it.unitPrice * it.guests).toLocaleString('vi-VN')}đ</strong>
      </div>`).join('') : `<p style="color:var(--ad-muted);font-size:0.84rem;">Mã đặt chỗ liên kết: <strong>${tx.bookingCode}</strong></p>`}
    <div style="margin-top:12px;"><button type="button" class="ad-btn-outline" id="btn-pay-open-bk"><i class="fa-solid fa-up-right-from-square"></i> Xem thông tin booking</button></div>`;
    const relRefunds = adminPayStore.refunds.filter(r => r.txCode === tx.code || r.bookingCode === tx.bookingCode);
    document.getElementById('pay-det-refunds').innerHTML = `
    <div class="ad-card-head"><div><h2>Hoàn tiền và đối soát</h2><p>Các yêu cầu hoàn được ghi riêng, không tự tạo giao dịch chuyển tiền thật.</p></div></div>
    ${relRefunds.length ? relRefunds.map(r => `
      <div class="ad-kv-row"><span><strong>${r.id}</strong> · ${r.type} (${(REF_STATUS_MAP[r.status] || REF_STATUS_MAP.pending).label})</span><strong>${r.amount.toLocaleString('vi-VN')}đ</strong></div>
    `).join('') : '<p style="font-size:0.82rem;color:var(--ad-muted);">Chưa có yêu cầu hoàn tiền nào cho giao dịch này.</p>'}
    <button type="button" class="ad-btn-outline" id="btn-pay-open-refund-tab" style="margin-top:10px;">→ Mở khu vực hoàn tiền và đối soát</button>`;
    document.getElementById('pay-det-timeline').innerHTML = tx.logs.map(l => `
    <div class="ad-bk-tl-item"><div><strong>${l.title}</strong><small>${l.actor}</small></div><span class="ad-bk-tl-time">${l.time}</span></div>`
    ).join('');
    document.getElementById('pay-det-customer').innerHTML = `
    <h2 style="font-size:0.95rem; margin:0 0 12px;"><i class="fa-regular fa-user" style="color:var(--ad-green);"></i> Người thanh toán</h2>
    <div class="ad-bk-cust-box"><span class="ad-bk-avatar" style="width:36px;height:36px;">${initials(tx.customer.name)}</span><div><strong>${tx.customer.name}</strong><small style="display:block;color:var(--ad-muted);">${tx.bookingCode}</small></div></div>
    <div class="ad-kv-row"><span>Email liên hệ</span><strong>${tx.customer.email}</strong></div>
    <div class="ad-kv-row"><span>Số điện thoại</span><strong>${tx.customer.phone}</strong></div>`;
    document.getElementById('pay-det-note').value = tx.internalNote || '';
    const markBtn = document.getElementById('btn-pay-mark-onsite');
    if (markBtn) markBtn.disabled = !(tx.status === 'pending' && (tx.method === 'Tại điểm' || tx.method === 'Chuyển khoản'));
    openSection('payment-detail');
  }
  // Sự kiện Quản lý thanh toán, Hoàn tiền/Đối soát & Chi tiết thanh toán
  ['pay-search', 'pay-status-filter', 'pay-method-filter', 'pay-from', 'pay-to'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => { payPage = 1; renderPaymentsManager(); });
    document.getElementById(id)?.addEventListener('change', () => { payPage = 1; renderPaymentsManager(); });
  });
  document.getElementById('pay-clear-filter')?.addEventListener('click', () => {
    ['pay-search', 'pay-from', 'pay-to'].forEach(id => { document.getElementById(id).value = ''; });
    ['pay-status-filter', 'pay-method-filter'].forEach(id => { document.getElementById(id).value = 'all'; });
    payTab = 'all'; payPage = 1; renderPaymentsManager();
  });
  document.getElementById('btn-mode-tx')?.addEventListener('click', () => { payMode = 'tx'; renderPaymentsManager(); });
  document.getElementById('btn-mode-refund')?.addEventListener('click', () => { payMode = 'refund'; renderPaymentsManager(); });
  document.getElementById('pay-att-refund')?.addEventListener('click', () => { payMode = 'refund'; renderPaymentsManager(); });
  document.getElementById('pay-att-reconcile')?.addEventListener('click', () => { payMode = 'refund'; renderPaymentsManager(); });
  document.getElementById('pay-tabs')?.addEventListener('click', e => {
    const b = e.target.closest('[data-pay-tab]');
    if (!b) return;
    payTab = b.dataset.payTab; payPage = 1; renderPaymentsManager();
  });
  document.getElementById('pay-pagination')?.addEventListener('click', e => {
    const b = e.target.closest('[data-pay-page]');
    if (!b || b.disabled) return;
    payPage = Number(b.dataset.payPage); renderPaymentsManager();
  });
  document.getElementById('btn-pay-reset')?.addEventListener('click', () => {
    if (!confirm('Đặt lại dữ liệu thanh toán demo về mặc định?')) return;
    adminPayStore = JSON.parse(JSON.stringify(DEFAULT_ADMIN_PAYMENTS));
    saveAdminPayments(); payTab = 'all'; payPage = 1; payMode = 'tx'; renderPaymentsManager();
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
    const tx = adminPayStore.transactions.find(t => t.code === currentPayCode);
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
  const CNT_ADMIN_KEY = 'netviet_admin_contents_v1';
  const DEFAULT_ADMIN_CONTENTS = {
    banners: [
      { id: 1, name: 'Banner Trang chủ', page: 'Trang chủ', status: 'active', img: 'images/lanha-1.jpg', alt: 'Chạm vào nét Việt', eyebrow: 'TRANG CHỦ', title: 'Chạm vào nét Việt. Sống trọn bản sắc.', desc: 'Khám phá những giá trị văn hóa và trải nghiệm bản địa Việt Nam.', btnText: 'Khám phá ngay', btnUrl: 'products.html', startDate: '2026-11-01', endDate: '2026-12-31', order: 1, updatedAt: '01/12/2026' },
      { id: 2, name: 'Banner Khám phá trải nghiệm', page: 'Khám phá trải nghiệm', status: 'active', img: 'images/bachma-1.jpg', alt: 'Khám phá trải nghiệm', eyebrow: 'KHÁM PHÁ TRẢI NGHIỆM', title: 'Khám phá trải nghiệm. Chạm đến bản sắc Việt.', desc: 'Từ làng nghề truyền thống đến ẩm thực địa phương, cùng Nét Việt tạo những hành trình ý nghĩa.', btnText: 'Xem tất cả', btnUrl: 'products.html', startDate: '', endDate: '', order: 1, updatedAt: '01/12/2026' },
      { id: 3, name: 'Banner Hành trình', page: 'Hành trình', status: 'active', img: 'images/hobabe-1.jpg', alt: 'Thiết kế hành trình', eyebrow: 'THIẾT KẾ HÀNH TRÌNH CỦA BẠN', title: 'Một miền đất gọi. Một hành trình mở ra.', desc: 'Tự thiết kế hành trình khám phá văn hóa theo sở thích và mong muốn của bạn.', btnText: 'Tạo hành trình', btnUrl: 'journey.html', startDate: '', endDate: '', order: 1, updatedAt: '01/12/2026' },
      { id: 4, name: 'Banner Cẩm nang', page: 'Cẩm nang', status: 'active', img: 'images/thanhhahoian-1.jpg', alt: 'Đọc câu chuyện đất Việt', eyebrow: 'GÓC KỂ CHUYỆN VĂN HÓA', title: 'Đọc câu chuyện đất Việt. Chạm vào hồn quê.', desc: 'Những câu chuyện về văn hóa, con người và điểm đến trên khắp Việt Nam.', btnText: 'Đọc ngay', btnUrl: 'guide.html', startDate: '', endDate: '', order: 1, updatedAt: '01/12/2026' },
      { id: 5, name: 'Banner Về chúng tôi', page: 'Về chúng tôi', status: 'active', img: 'images/duonglam-1.jpg', alt: 'Về Nét Việt', eyebrow: 'VỀ CHÚNG TÔI', title: 'Kết nối con người với văn hóa bản địa.', desc: 'Hành trình lan tỏa giá trị truyền thống qua từng chuyến đi thực tế.', btnText: 'Tìm hiểu thêm', btnUrl: 'about.html', startDate: '', endDate: '', order: 1, updatedAt: '01/12/2026' }
    ],
    articles: [
      { id: 101, title: 'Nghề làm gốm thanh thoát bên dòng Thu Bồn', subtitle: 'CÂU CHUYỆN LÀNG NGHỀ', topic: 'Làng nghề', region: 'Miền Trung', readTime: 4, status: 'active', featured: true, excerpt: 'Hơn 500 năm giữ lửa bên sông Thu Bồn, làng gốm Thanh Hà vẫn miệt mài xoay bàn xoay bằng đôi chân trần.', body: 'Nằm bên dòng sông Thu Bồn, làng gốm Thanh Hà lưu giữ kỹ thuật nặn đất sét thủ công không dùng men hóa học...', img: 'images/thanhhahoian-1.jpg', imgAlt: 'Làm gốm Thanh Hà', linkUrl: 'product-detail.html?id=9', keywords: 'gốm Thanh Hà, Hội An, làng nghề', seoDesc: 'Tìm hiểu lịch sử và trải nghiệm làm gốm Thanh Hà tại Hội An.', author: 'Admin', updatedAt: '01/12/2026' },
      { id: 102, title: 'Hương vị cố đô trong từng mâm cơm Huế', subtitle: 'ẨM THỰC CỐ ĐÔ', topic: 'Ẩm thực', region: 'Miền Trung', readTime: 5, status: 'active', featured: false, excerpt: 'Từ chợ sớm Đông Ba đến gian bếp gia truyền, ẩm thực Huế là sự cân bằng tinh tế của ngũ vị.', body: 'Mỗi món ăn xứ Huế đều gói ghém sự tỉ mỉ trong cách chọn nguyên liệu, gia vị và bày biện...', img: 'images/nauanhue-4.jpg', imgAlt: 'Ẩm thực Huế', linkUrl: 'product-detail.html?id=5', keywords: 'ẩm thực Huế, nấu ăn Huế', seoDesc: 'Khám phá văn hóa ẩm thực truyền thống Huế cùng người bản địa.', author: 'Admin', updatedAt: '01/12/2026' },
      { id: 103, title: 'Làng hương Thủy Xuân rực rỡ sắc màu xứ Huế', subtitle: 'VĂN HÓA CỐ ĐÔ', topic: 'Văn hóa', region: 'Miền Trung', readTime: 6, status: 'active', featured: false, excerpt: 'Những bó hương xòe như đóa hoa ngũ sắc đã gắn bó hàng trăm năm với đời sống tâm linh người Huế.', body: 'Nghề se hương trầm tại Thủy Xuân sử dụng hoàn toàn nguyên liệu thảo mộc tự nhiên từ quế, hồi, đàn hương...', img: 'images/thuyxuanhue-1.jpg', imgAlt: 'Làng hương Thủy Xuân', linkUrl: 'product-detail.html?id=10', keywords: 'Thủy Xuân, làng hương Huế', seoDesc: 'Câu chuyện làng hương Thủy Xuân 700 năm tuổi tại Huế.', author: 'Admin', updatedAt: '30/11/2026' },
      { id: 104, title: 'Vịnh Hạ Long - Kỳ quan đá vôi giữa lòng di sản', subtitle: 'THIÊN NHIÊN KỲ VĨ', topic: 'Thiên nhiên', region: 'Miền Bắc', readTime: 4, status: 'active', featured: false, excerpt: 'Đón ánh bình minh trên mặt biển ngọc bích, lắng nghe nhịp chèo làng chài và cảm nhận vẻ đẹp nguyên sơ.', body: 'Vào sáng sớm trên vịnh Hạ Long, làn sương mỏng phủ qua hàng nghìn đảo đá vôi tạo nên bức tranh thủy mặc...', img: 'images/lanha-1.jpg', imgAlt: 'Vịnh Hạ Long', linkUrl: 'product-detail.html?id=4', keywords: 'Vịnh Hạ Long, thiên nhiên miền Bắc', seoDesc: 'Ngắm bình minh trên vịnh Hạ Long và khám phá đời sống làng chài.', author: 'Admin', updatedAt: '29/11/2026' }
    ],
    logs: [
      { item: 'Banner Trang chủ', action: 'Chỉnh sửa', actor: 'Admin', time: '01/12/2026 · 09:30' },
      { item: 'Bài viết: Vịnh Hạ Long - Kỳ quan đá vôi', action: 'Cập nhật', actor: 'Admin', time: '30/11/2026 · 14:20' },
      { item: 'Banner Cẩm nang', action: 'Chỉnh sửa', actor: 'Admin', time: '29/11/2026 · 10:15' }
    ]
  };
  let adminCntStore = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CNT_ADMIN_KEY) || 'null');
      if (saved && Array.isArray(saved.banners) && Array.isArray(saved.articles)) return saved;
    } catch (e) { }
    return JSON.parse(JSON.stringify(DEFAULT_ADMIN_CONTENTS));
  })();
  function saveAdminContents() {
    try { localStorage.setItem(CNT_ADMIN_KEY, JSON.stringify(adminCntStore)); } catch (e) { }
  }
  const CNT_STATUS_MAP = {
    active: { label: 'Đang hiển thị', cls: 'ok' },
    draft: { label: 'Bản nháp', cls: 'warn' },
    hidden: { label: 'Đã ẩn', cls: '' }
  };
  let cntSubTab = 'banners';
  let cntShowAllLogs = false;
  let tempBannerImg = '';
  let tempArticleImg = '';
  function pushContentLog(item, action) {
    const now = new Date();
    const stamp = `${now.toLocaleDateString('vi-VN')} · ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    adminCntStore.logs.unshift({ item, action, actor: 'Admin', time: stamp });
  }
  function renderContentsManager() {
    if (!cntSection) return;
    const banners = adminCntStore.banners;
    const articles = adminCntStore.articles;
    const activeBanners = banners.filter(b => b.status === 'active').length;
    document.getElementById('cnt-kpi-grid').innerHTML = `
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-image"></i></span>Tổng số banner</div><div class="ad-kpi-value">${String(banners.length).padStart(2, '0')}</div><div class="ad-kpi-sub">Trên 05 trang chính</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon green"><i class="fa-regular fa-circle-check"></i></span>Banner đang hiển thị</div><div class="ad-kpi-value">${String(activeBanners).padStart(2, '0')}</div><div class="ad-kpi-sub up">Đang hoạt động</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-newspaper"></i></span>Bài viết Cẩm nang</div><div class="ad-kpi-value">${String(articles.length).padStart(2, '0')}</div><div class="ad-kpi-sub">Câu chuyện trên trang Cẩm nang</div></article>
    <article class="ad-card"><div class="ad-kpi-label"><span class="ad-kpi-icon gold"><i class="fa-regular fa-clock"></i></span>Cập nhật gần nhất</div><div class="ad-kpi-value" style="font-size:1.35rem;">${banners[0]?.updatedAt || '01/12/2026'}</div><div class="ad-kpi-sub">Bởi Admin</div></article>
  `;
    document.getElementById('cnt-tab-banners').classList.toggle('active', cntSubTab === 'banners');
    document.getElementById('cnt-tab-articles').classList.toggle('active', cntSubTab === 'articles');
    document.getElementById('cnt-pane-banners').hidden = cntSubTab !== 'banners';
    document.getElementById('cnt-pane-articles').hidden = cntSubTab !== 'articles';
    // Render Banner list
    const bPage = document.getElementById('cnt-banner-page').value;
    const bStatus = document.getElementById('cnt-banner-status').value;
    const bKw = document.getElementById('cnt-banner-search').value.trim().toLowerCase();
    const filteredBanners = banners.filter(b =>
      (bPage === 'all' || b.page === bPage) &&
      (bStatus === 'all' || b.status === bStatus) &&
      (!bKw || b.name.toLowerCase().includes(bKw) || b.title.toLowerCase().includes(bKw))
    );
    document.getElementById('cnt-banners-list').innerHTML = filteredBanners.length ? filteredBanners.map(b => {
      const sm = CNT_STATUS_MAP[b.status] || CNT_STATUS_MAP.active;
      return `
      <div class="ad-cnt-banner-row">
        <div class="ad-cnt-banner-left">
          <img class="ad-cnt-banner-thumb" src="${b.img || 'images/lanha-1.jpg'}" alt="${b.alt || b.name}">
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
    // Render Bài viết Cẩm nang (2x2 grid)
    const aTopic = document.getElementById('cnt-art-topic').value;
    const aRegion = document.getElementById('cnt-art-region').value;
    const aKw = document.getElementById('cnt-art-search').value.trim().toLowerCase();
    const filteredArts = articles.filter(a =>
      (aTopic === 'all' || a.topic === aTopic) &&
      (aRegion === 'all' || a.region === aRegion) &&
      (!aKw || a.title.toLowerCase().includes(aKw) || a.excerpt.toLowerCase().includes(aKw))
    );
    document.getElementById('cnt-articles-grid').innerHTML = filteredArts.length ? filteredArts.map(a => {
      const sm = CNT_STATUS_MAP[a.status] || CNT_STATUS_MAP.active;
      return `
      <article class="ad-cnt-art-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <span style="font-size:0.7rem;font-weight:800;color:var(--ad-gold);text-transform:uppercase;">${a.topic} · ${a.region} ${a.featured ? '· ★ NỔI BẬT' : ''}</span>
            <span class="ad-pill ${sm.cls}">${sm.label}</span>
          </div>
          <div class="ad-cnt-art-top">
            <img class="ad-cnt-art-thumb" src="${a.img || 'images/thanhhahoian-1.jpg'}" alt="${a.title}">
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
    const logsToShow = cntShowAllLogs ? adminCntStore.logs : adminCntStore.logs.slice(0, 4);
    document.getElementById('cnt-logs-body').innerHTML = logsToShow.map(l => `
    <tr>
      <td><strong>${l.item}</strong></td>
      <td style="color:var(--ad-green); font-weight:700;">${l.action}</td>
      <td>${l.actor}</td>
      <td style="color:var(--ad-muted);">${l.time}</td>
    </tr>`).join('');
  }
  function openBannerForm(bannerId = null) {
    const b = bannerId ? adminCntStore.banners.find(x => x.id === bannerId) : null;
    document.getElementById('cnt-banner-form-title').textContent = b ? `Chỉnh sửa: ${b.name}` : 'Thêm banner mới';
    document.getElementById('btn-cnt-bf-submit').textContent = b ? 'Cập nhật banner' : 'Thêm banner';
    document.getElementById('cnt-bf-id').value = b ? b.id : '';
    document.getElementById('cnt-bf-name').value = b?.name || '';
    document.getElementById('cnt-bf-page').value = b?.page || '';
    document.getElementById('cnt-bf-status').value = b?.status || 'active';
    document.getElementById('cnt-bf-alt').value = b?.alt || '';
    document.getElementById('cnt-bf-eyebrow').value = b?.eyebrow || '';
    document.getElementById('cnt-bf-title').value = b?.title || '';
    document.getElementById('cnt-bf-desc').value = b?.desc || '';
    document.getElementById('cnt-bf-btn-text').value = b?.btnText || '';
    document.getElementById('cnt-bf-btn-url').value = b?.btnUrl || '';
    document.getElementById('cnt-bf-start').value = b?.startDate || '';
    document.getElementById('cnt-bf-end').value = b?.endDate || '';
    document.getElementById('cnt-bf-order').value = b?.order || 1;
    tempBannerImg = b?.img || '';
    const prev = document.getElementById('cnt-bf-preview');
    prev.src = tempBannerImg;
    prev.hidden = !tempBannerImg;
    const stMeta = CNT_STATUS_MAP[document.getElementById('cnt-bf-status').value] || CNT_STATUS_MAP.active;
    const badge = document.getElementById('cnt-bf-pub-badge');
    badge.className = `ad-pill ${stMeta.cls}`;
    badge.textContent = stMeta.label;
    openSection('content-banner-form');
  }
  function openArticleForm(articleId = null) {
    const a = articleId ? adminCntStore.articles.find(x => x.id === articleId) : null;
    document.getElementById('cnt-art-form-title').textContent = a ? `Chỉnh sửa bài viết: ${a.title}` : 'Thêm bài viết mới';
    document.getElementById('btn-cnt-af-submit').textContent = a ? 'Cập nhật bài viết' : 'Lưu bài viết';
    document.getElementById('cnt-af-id').value = a ? a.id : '';
    document.getElementById('cnt-af-title').value = a?.title || '';
    document.getElementById('cnt-af-topic').value = a?.topic || '';
    document.getElementById('cnt-af-region').value = a?.region || '';
    document.getElementById('cnt-af-readtime').value = a?.readTime || 5;
    document.getElementById('cnt-af-status').value = a?.status || 'active';
    document.getElementById('cnt-af-featured').checked = Boolean(a?.featured);
    document.getElementById('cnt-af-subtitle').value = a?.subtitle || '';
    document.getElementById('cnt-af-excerpt').value = a?.excerpt || '';
    document.getElementById('cnt-af-body').value = a?.body || '';
    document.getElementById('cnt-af-img-alt').value = a?.imgAlt || '';
    document.getElementById('cnt-af-link').value = a?.linkUrl || 'product-detail.html?id=2';
    document.getElementById('cnt-af-keywords').value = a?.keywords || '';
    document.getElementById('cnt-af-seo').value = a?.seoDesc || '';
    document.getElementById('cnt-af-author').value = a?.author || 'Admin';
    document.getElementById('cnt-af-updated').value = a?.updatedAt || new Date().toLocaleDateString('vi-VN');
    tempArticleImg = a?.img || '';
    const prev = document.getElementById('cnt-af-preview');
    prev.src = tempArticleImg;
    prev.hidden = !tempArticleImg;
    const stMeta = CNT_STATUS_MAP[document.getElementById('cnt-af-status').value] || CNT_STATUS_MAP.active;
    const badge = document.getElementById('cnt-af-pub-badge');
    badge.className = `ad-pill ${stMeta.cls}`;
    badge.textContent = stMeta.label;
    openSection('content-article-form');
  }
  // Sự kiện Quản lý nội dung website
  document.getElementById('cnt-tab-banners')?.addEventListener('click', () => { cntSubTab = 'banners'; renderContentsManager(); });
  document.getElementById('cnt-tab-articles')?.addEventListener('click', () => { cntSubTab = 'articles'; renderContentsManager(); });
  ['cnt-banner-page', 'cnt-banner-status', 'cnt-banner-search', 'cnt-art-topic', 'cnt-art-region', 'cnt-art-search'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', renderContentsManager);
    document.getElementById(id)?.addEventListener('change', renderContentsManager);
  });
  document.getElementById('btn-cnt-save-all')?.addEventListener('click', () => {
    saveAdminContents();
    alert('Đã lưu toàn bộ cấu hình Banner và Bài viết Cẩm nang!');
  });
  document.getElementById('btn-cnt-toggle-logs')?.addEventListener('click', () => {
    cntShowAllLogs = !cntShowAllLogs;
    renderContentsManager();
  });
  document.getElementById('btn-cnt-add-banner')?.addEventListener('click', () => openBannerForm(null));
  document.getElementById('btn-cnt-add-article')?.addEventListener('click', () => openArticleForm(null));
  document.getElementById('btn-cnt-back-banner')?.addEventListener('click', () => openSection('contents'));
  document.getElementById('btn-cnt-bf-cancel')?.addEventListener('click', () => openSection('contents'));
  document.getElementById('btn-cnt-back-article')?.addEventListener('click', () => openSection('contents'));
  document.getElementById('btn-cnt-af-cancel')?.addEventListener('click', () => openSection('contents'));
  // Upload ảnh preview cho Banner & Bài viết
  document.getElementById('btn-cnt-bf-choose')?.addEventListener('click', () => document.getElementById('cnt-bf-file').click());
  document.getElementById('cnt-bf-file')?.addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => { tempBannerImg = ev.target.result; const p = document.getElementById('cnt-bf-preview'); p.src = tempBannerImg; p.hidden = false; };
    r.readAsDataURL(f);
  });
  document.getElementById('btn-cnt-af-choose')?.addEventListener('click', () => document.getElementById('cnt-af-file').click());
  document.getElementById('cnt-af-file')?.addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => { tempArticleImg = ev.target.result; const p = document.getElementById('cnt-af-preview'); p.src = tempArticleImg; p.hidden = false; };
    r.readAsDataURL(f);
  });
  // Cập nhật badge Trạng thái xuất bản khi đổi select
  document.getElementById('cnt-bf-status')?.addEventListener('change', e => {
    const m = CNT_STATUS_MAP[e.target.value] || CNT_STATUS_MAP.active;
    const b = document.getElementById('cnt-bf-pub-badge');
    b.className = `ad-pill ${m.cls}`; b.textContent = m.label;
  });
  document.getElementById('cnt-af-status')?.addEventListener('change', e => {
    const m = CNT_STATUS_MAP[e.target.value] || CNT_STATUS_MAP.active;
    const b = document.getElementById('cnt-af-pub-badge');
    b.className = `ad-pill ${m.cls}`; b.textContent = m.label;
  });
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
  function submitBannerForm(forcedStatus) {
    const idVal = document.getElementById('cnt-bf-id').value;
    const today = new Date().toLocaleDateString('vi-VN');
    const payload = {
      name: document.getElementById('cnt-bf-name').value.trim() || 'Banner mới',
      page: document.getElementById('cnt-bf-page').value || 'Trang chủ',
      status: forcedStatus || document.getElementById('cnt-bf-status').value,
      img: tempBannerImg || 'images/lanha-1.jpg',
      alt: document.getElementById('cnt-bf-alt').value.trim(),
      eyebrow: document.getElementById('cnt-bf-eyebrow').value.trim(),
      title: document.getElementById('cnt-bf-title').value.trim() || 'Tiêu đề banner',
      desc: document.getElementById('cnt-bf-desc').value.trim(),
      btnText: document.getElementById('cnt-bf-btn-text').value.trim(),
      btnUrl: document.getElementById('cnt-bf-btn-url').value.trim(),
      startDate: document.getElementById('cnt-bf-start').value,
      endDate: document.getElementById('cnt-bf-end').value,
      order: Number(document.getElementById('cnt-bf-order').value) || 1,
      updatedAt: today
    };
    if (idVal) {
      const idx = adminCntStore.banners.findIndex(x => x.id === Number(idVal));
      if (idx !== -1) adminCntStore.banners[idx] = { ...adminCntStore.banners[idx], ...payload };
      pushContentLog(payload.name, forcedStatus === 'draft' ? 'Lưu bản nháp' : 'Chỉnh sửa');
    } else {
      adminCntStore.banners.unshift({ id: Date.now(), ...payload });
      pushContentLog(payload.name, forcedStatus === 'draft' ? 'Lưu bản nháp' : 'Thêm mới');
    }
    saveAdminContents();
    cntSubTab = 'banners';
    openSection('contents');
  }
  function submitArticleForm(forcedStatus) {
    const idVal = document.getElementById('cnt-af-id').value;
    const today = new Date().toLocaleDateString('vi-VN');
    const payload = {
      title: document.getElementById('cnt-af-title').value.trim() || 'Bài viết Cẩm nang mới',
      topic: document.getElementById('cnt-af-topic').value || 'Văn hóa',
      region: document.getElementById('cnt-af-region').value || 'Miền Bắc',
      readTime: Number(document.getElementById('cnt-af-readtime').value) || 5,
      status: forcedStatus || document.getElementById('cnt-af-status').value,
      featured: document.getElementById('cnt-af-featured').checked,
      subtitle: document.getElementById('cnt-af-subtitle').value.trim(),
      excerpt: document.getElementById('cnt-af-excerpt').value.trim(),
      body: document.getElementById('cnt-af-body').value.trim(),
      img: tempArticleImg || 'images/thanhhahoian-1.jpg',
      imgAlt: document.getElementById('cnt-af-img-alt').value.trim(),
      linkUrl: document.getElementById('cnt-af-link').value.trim() || 'products.html',
      keywords: document.getElementById('cnt-af-keywords').value.trim(),
      seoDesc: document.getElementById('cnt-af-seo').value.trim(),
      author: 'Admin',
      updatedAt: today
    };
    if (idVal) {
      const idx = adminCntStore.articles.findIndex(x => x.id === Number(idVal));
      if (idx !== -1) adminCntStore.articles[idx] = { ...adminCntStore.articles[idx], ...payload };
      pushContentLog(`Bài viết: ${payload.title}`, forcedStatus === 'draft' ? 'Lưu bản nháp' : 'Cập nhật');
    } else {
      adminCntStore.articles.unshift({ id: Date.now(), ...payload });
      pushContentLog(`Bài viết: ${payload.title}`, forcedStatus === 'draft' ? 'Lưu bản nháp' : 'Thêm mới');
    }
    saveAdminContents();
    cntSubTab = 'articles';
    openSection('contents');
  }
  document.getElementById('cnt-banner-form')?.addEventListener('submit', e => { e.preventDefault(); submitBannerForm(); });
  document.getElementById('btn-cnt-bf-draft')?.addEventListener('click', () => submitBannerForm('draft'));
  document.getElementById('cnt-article-form')?.addEventListener('submit', e => { e.preventDefault(); submitArticleForm(); });
  document.getElementById('btn-cnt-af-draft')?.addEventListener('click', () => submitArticleForm('draft'));
  document.body.addEventListener('click', e => {
    const editB = e.target.closest('[data-edit-banner]');
    if (editB) return openBannerForm(Number(editB.dataset.editBanner));
    const delB = e.target.closest('[data-del-banner]');
    if (delB) {
      const target = adminCntStore.banners.find(x => x.id === Number(delB.dataset.delBanner));
      if (target && confirm(`Xóa "${target.name}"?`)) {
        adminCntStore.banners = adminCntStore.banners.filter(x => x.id !== target.id);
        pushContentLog(target.name, 'Xóa');
        saveAdminContents(); renderContentsManager();
      }
    }
    const editA = e.target.closest('[data-edit-article]');
    if (editA) return openArticleForm(Number(editA.dataset.editArticle));
    const delA = e.target.closest('[data-del-article]');
    if (delA) {
      const target = adminCntStore.articles.find(x => x.id === Number(delA.dataset.delArticle));
      if (target && confirm(`Xóa bài viết "${target.title}"?`)) {
        adminCntStore.articles = adminCntStore.articles.filter(x => x.id !== target.id);
        pushContentLog(`Bài viết: ${target.title}`, 'Xóa');
        saveAdminContents(); renderContentsManager();
      }
    }
  });
/* =====================================================
   PHÂN HỆ KIỂM DUYỆT ĐÁNH GIÁ
===================================================== */

const REVIEW_ADMIN_KEY = 'netviet_admin_reviews_v1';

const DEFAULT_ADMIN_REVIEWS = [
  {
    id: 128,
    code: 'DG-2026-0128',
    bookingCode: 'NV-2026-0842',

    customer: {
      name: 'Nguyễn Minh Anh',
      email: 'minhanh@example.com',
      phone: '09xx xxx 258'
    },

    experience: 'Trải nghiệm làm gốm Bát Tràng',
    location: 'Bát Tràng, Gia Lâm, Hà Nội',
    participationDate: '2026-12-15',
    submittedAt: '2026-12-16',

    rating: 5,

    criteria: {
      guide: 4,
      culture: 5,
      organization: 5,
      value: 4
    },

    content: 'Trải nghiệm làm gốm ở Bát Tràng rất thú vị. Mình được tìm hiểu về quy trình làm gốm truyền thống và tự tay tạo ra sản phẩm của riêng mình.',

    memory: 'Khoảnh khắc đáng nhớ nhất là lúc tự tay xoay bàn xoay và tạo hình chiếc bát đầu tiên.',

    public: true,

    photos: [
      'images/pottery-main.jpg',
      'images/related-1.jpg',
      'images/about-heritage.jpg'
    ],

    status: 'pending',
    adminNote: '',

    logs: [
      {
        title: 'Khách hàng gửi đánh giá',
        actor: 'Nguyễn Minh Anh',
        time: '16/12/2026 · 09:30'
      },
      {
        title: 'Đánh giá được ghi nhận',
        actor: 'Hệ thống',
        time: '16/12/2026 · 09:31'
      },
      {
        title: 'Chờ kiểm duyệt',
        actor: 'Hệ thống',
        time: '16/12/2026 · 09:31'
      }
    ]
  },

  {
    id: 127,
    code: 'DG-2026-0127',
    bookingCode: 'NV-2026-0841',

    customer: {
      name: 'Trần Hoàng Nam',
      email: 'nam@example.com',
      phone: '09xx xxx 123'
    },

    experience: 'Ẩm thực Huế',
    location: 'TP. Huế',
    participationDate: '2026-12-13',
    submittedAt: '2026-12-14',

    rating: 5,

    criteria: {
      guide: 5,
      culture: 5,
      organization: 5,
      value: 5
    },

    content: 'Món ăn ngon, người hướng dẫn thân thiện và nhiệt tình. Mình có cơ hội tìm hiểu thêm về ẩm thực Huế.',

    memory: 'Được tự tay chế biến món ăn truyền thống.',

    public: true,
    photos: ['images/about-festival.jpg'],

    status: 'approved',
    adminNote: 'Nội dung phù hợp.',

    logs: [
      {
        title: 'Khách hàng gửi đánh giá',
        actor: 'Trần Hoàng Nam',
        time: '14/12/2026 · 10:20'
      },
      {
        title: 'Đánh giá đã được duyệt',
        actor: 'Admin',
        time: '14/12/2026 · 11:00'
      }
    ]
  },

  {
    id: 126,
    code: 'DG-2026-0126',
    bookingCode: 'NV-2026-0839',

    customer: {
      name: 'Lê Thu Hà',
      email: 'ha@example.com',
      phone: '09xx xxx 456'
    },

    experience: 'Dệt lụa Vạn Phúc',
    location: 'Hà Nội',
    participationDate: '2026-12-12',
    submittedAt: '2026-12-13',

    rating: 4,

    criteria: {
      guide: 4,
      culture: 5,
      organization: 4,
      value: 3
    },

    content: 'Được tìm hiểu quy trình dệt truyền thống và có thêm kiến thức về nghề dệt lụa.',

    memory: 'Được quan sát các công đoạn dệt lụa truyền thống.',

    public: true,
    photos: ['images/about-heritage.jpg'],

    status: 'hidden',
    adminNote: 'Ẩn theo yêu cầu kiểm tra nội dung.',

    logs: [
      {
        title: 'Khách hàng gửi đánh giá',
        actor: 'Lê Thu Hà',
        time: '13/12/2026 · 14:00'
      },
      {
        title: 'Đánh giá được ẩn',
        actor: 'Admin',
        time: '14/12/2026 · 09:00'
      }
    ]
  },

  {
    id: 125,
    code: 'DG-2026-0125',
    bookingCode: 'NV-2026-0835',

    customer: {
      name: 'Phạm Gia Bảo',
      email: 'baopham@example.com',
      phone: '09xx xxx 789'
    },

    experience: 'Tham quan làng nón',
    location: 'Huế',
    participationDate: '2026-12-10',
    submittedAt: '2026-12-12',

    rating: 3,

    criteria: {
      guide: 3,
      culture: 4,
      organization: 3,
      value: 2
    },

    content: 'Thời gian tham quan hơi ngắn, cần thêm thời gian để tìm hiểu sâu hơn.',

    memory: 'Được quan sát nghệ nhân làm nón.',

    public: false,
    photos: [],

    status: 'rejected',
    adminNote: 'Nội dung cần được xác minh thêm.',

    logs: [
      {
        title: 'Khách hàng gửi đánh giá',
        actor: 'Phạm Gia Bảo',
        time: '12/12/2026 · 08:30'
      },
      {
        title: 'Đánh giá bị từ chối hiển thị',
        actor: 'Admin',
        time: '12/12/2026 · 10:00'
      }
    ]
  },

  {
    id: 124,
    code: 'DG-2026-0124',
    bookingCode: 'NV-2026-0830',

    customer: {
      name: 'Ngọc Khánh Linh',
      email: 'linh@example.com',
      phone: '09xx xxx 654'
    },

    experience: 'Làm gốm Bát Tràng',
    location: 'Hà Nội',
    participationDate: '2026-12-09',
    submittedAt: '2026-12-11',

    rating: 2,

    criteria: {
      guide: 2,
      culture: 3,
      organization: 2,
      value: 2
    },

    content: 'Nội dung phản hồi cần được kiểm tra thêm.',

    memory: '',

    public: false,
    photos: [],

    status: 'pending',
    adminNote: '',

    logs: [
      {
        title: 'Khách hàng gửi đánh giá',
        actor: 'Ngọc Khánh Linh',
        time: '11/12/2026 · 15:00'
      },
      {
        title: 'Chờ kiểm duyệt',
        actor: 'Hệ thống',
        time: '11/12/2026 · 15:01'
      }
    ]
  }
];

/* Đọc dữ liệu đã lưu trên trình duyệt */

let adminReviews = (() => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(REVIEW_ADMIN_KEY) || 'null'
    );

    if (Array.isArray(saved)) return saved;
  } catch (e) { }

  return JSON.parse(JSON.stringify(DEFAULT_ADMIN_REVIEWS));
})();

/* Lưu dữ liệu */

function saveAdminReviews() {
  try {
    localStorage.setItem(
      REVIEW_ADMIN_KEY,
      JSON.stringify(adminReviews)
    );
  } catch (e) {
    alert('Không thể lưu dữ liệu đánh giá trên trình duyệt.');
  }
}

/* Trạng thái đánh giá */

const REVIEW_STATUS_MAP = {
  pending: {
    label: 'Chờ duyệt',
    cls: 'pending'
  },
  approved: {
    label: 'Đã duyệt',
    cls: 'approved'
  },
  hidden: {
    label: 'Đã ẩn',
    cls: 'hidden'
  },
  rejected: {
    label: 'Đã từ chối',
    cls: 'rejected'
  }
};

let reviewTab = 'all';
let reviewPage = 1;
let currentReviewId = null;

const REVIEW_PAGE_SIZE = 6;
function renderReviewStatistics() {
  const total = adminReviews.length;

  const pending = adminReviews.filter(
    r => r.status === 'pending'
  ).length;

  const approved = adminReviews.filter(
    r => r.status === 'approved'
  ).length;

  const hidden = adminReviews.filter(
    r => r.status === 'hidden'
  ).length;

  const rejected = adminReviews.filter(
    r => r.status === 'rejected'
  ).length;

  const visibleReviews = adminReviews.filter(
    r => r.status === 'approved' && r.public
  );

  const average = visibleReviews.length
    ? (
        visibleReviews.reduce((sum, r) => sum + r.rating, 0) /
        visibleReviews.length
      ).toFixed(1)
    : '0.0';

  const kpis = [
    {
      label: 'Tổng đánh giá',
      value: total,
      icon: 'fa-star',
      cls: 'gold',
      sub: 'Tổng số đánh giá ghi nhận'
    },
    {
      label: 'Chờ duyệt',
      value: pending,
      icon: 'fa-clock',
      cls: 'gold',
      sub: 'Đang chờ kiểm tra'
    },
    {
      label: 'Đã duyệt',
      value: approved,
      icon: 'fa-circle-check',
      cls: 'green',
      sub: 'Đã được chấp thuận'
    },
    {
      label: 'Đã ẩn / Từ chối',
      value: hidden + rejected,
      icon: 'fa-eye-slash',
      cls: 'gold',
      sub: `${hidden} đã ẩn · ${rejected} từ chối`
    }
  ];

  document.getElementById('review-kpi-grid').innerHTML =
    kpis.map(k => `
      <article class="ad-card">
        <div class="ad-kpi-label">
          <span class="ad-kpi-icon ${k.cls}">
            <i class="fa-solid ${k.icon}"></i>
          </span>
          ${k.label}
        </div>
        <div class="ad-kpi-value">${k.value}</div>
        <div class="ad-kpi-sub">${k.sub}</div>
      </article>
    `).join('');

  document.getElementById('review-total-note').textContent =
    `${total} lượt đánh giá`;

  document.getElementById('review-pending-note').innerHTML = `
    <div class="ad-review-pending-number">${pending}</div>
    <p style="font-size:0.78rem;color:var(--ad-muted);">
      Đánh giá đang chờ xử lý
    </p>
    <p style="font-size:0.76rem;color:var(--ad-muted);">
      Hãy kiểm tra nội dung và quyền công khai trước khi duyệt.
    </p>
  `;

  /* Điểm trung bình và phân bố số sao */

  const ratingTotal = visibleReviews.length;

  const ratingAverage = ratingTotal
    ? (
        visibleReviews.reduce((sum, r) => sum + r.rating, 0) /
        ratingTotal
      ).toFixed(1)
    : '0.0';

  const ratingBars = [5, 4, 3, 2, 1].map(star => {
    const count = visibleReviews.filter(
      r => r.rating === star
    ).length;

    const percent = ratingTotal
      ? Math.round(count / ratingTotal * 100)
      : 0;

    return `
      <div class="ad-review-rating-row">
        <span>${star} sao</span>
        <div class="ad-review-track">
          <span style="width:${percent}%"></span>
        </div>
        <strong>${percent}%</strong>
      </div>
    `;
  }).join('');

  document.getElementById('review-rating-overview').innerHTML = `
    <div class="ad-review-rating">
      <div class="ad-review-rating-main">
        <strong>${ratingAverage}</strong>
        <span class="ad-review-stars">★★★★★</span>
        <small style="display:block;color:var(--ad-muted);">
          ${ratingTotal} đánh giá đã duyệt và công khai
        </small>
      </div>
      <div class="ad-review-rating-bars">
        ${ratingBars}
      </div>
    </div>
  `;
}
function getFilteredReviews() {
  const keyword = (
    document.getElementById('review-search')?.value || ''
  ).trim().toLowerCase();

  const status = (
    document.getElementById('review-status-filter')?.value || 'all'
  );

  const star = (
    document.getElementById('review-star-filter')?.value || 'all'
  );

  const experience = (
    document.getElementById('review-experience-filter')?.value || 'all'
  );

  return adminReviews.filter(review => {

    const searchText = [
      review.code,
      review.bookingCode,
      review.customer.name,
      review.customer.email,
      review.experience,
      review.content
    ].join(' ').toLowerCase();

    const matchKeyword =
      !keyword || searchText.includes(keyword);

    const matchStatus =
      status === 'all' || review.status === status;

    const matchTab =
      reviewTab === 'all' || review.status === reviewTab;

    const matchStar =
      star === 'all' || review.rating === Number(star);

    const matchExperience =
      experience === 'all' ||
      review.experience === experience;

    return (
      matchKeyword &&
      matchStatus &&
      matchTab &&
      matchStar &&
      matchExperience
    );
  });
}
function renderReviewTable() {
  const filtered = getFilteredReviews();

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / REVIEW_PAGE_SIZE)
  );

  reviewPage = Math.min(reviewPage, totalPages);

  const start = (reviewPage - 1) * REVIEW_PAGE_SIZE;

  const paged = filtered.slice(
    start,
    start + REVIEW_PAGE_SIZE
  );

  const tbody = document.getElementById('review-table-body');

  if (!paged.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="ad-review-empty">
            Không tìm thấy đánh giá phù hợp.
          </div>
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = paged.map(review => {
      const status =
        REVIEW_STATUS_MAP[review.status] ||
        REVIEW_STATUS_MAP.pending;

      const stars =
        '★'.repeat(review.rating) +
        '☆'.repeat(5 - review.rating);

      return `
        <tr>
          <td>
            <input type="checkbox"
              class="review-row-check"
              value="${review.id}">
          </td>

          <td>
            <div class="ad-review-user">
              <span class="ad-review-avatar">
                ${review.customer.name.charAt(0)}
              </span>
              <div>
                <strong>${review.customer.name}</strong>
                <small>${review.customer.email}</small>
              </div>
            </div>
          </td>

          <td>
            <strong>${review.experience}</strong>
            <small style="display:block;color:var(--ad-muted);">
              ${review.location}
            </small>
          </td>

          <td>
            <span class="ad-review-stars">${stars}</span>
          </td>

          <td>
            <div class="ad-review-content-cell">
              ${review.content.slice(0, 75)}
              ${review.content.length > 75 ? '...' : ''}
            </div>
          </td>

          <td>${review.submittedAt}</td>

          <td>
            <span class="ad-review-status ${status.cls}">
              ${status.label}
            </span>
          </td>

          <td>
            <button type="button"
              class="ad-review-view-btn"
              data-open-review="${review.id}">
              Xem chi tiết
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  /* Thông tin phân trang */

  document.getElementById('review-range-info').textContent =
    filtered.length
      ? `Hiển thị ${start + 1}-${Math.min(start + REVIEW_PAGE_SIZE, filtered.length)} trong ${filtered.length} đánh giá`
      : 'Không có đánh giá';

  const pagination =
    document.getElementById('review-pagination');

  pagination.innerHTML = `
    <button type="button" class="ad-page-btn"
      data-review-page="${reviewPage - 1}"
      ${reviewPage === 1 ? 'disabled' : ''}>
      Trước
    </button>

    <button type="button" class="ad-page-btn active">
      ${reviewPage}
    </button>

    <button type="button" class="ad-page-btn"
      data-review-page="${reviewPage + 1}"
      ${reviewPage === totalPages ? 'disabled' : ''}>
      Sau
    </button>
  `;

  /* Cập nhật trạng thái tab */

  document.querySelectorAll('[data-review-tab]').forEach(tab => {
    tab.classList.toggle(
      'active',
      tab.dataset.reviewTab === reviewTab
    );
  });
}
function renderReviewsManager() {
  if (!reviewSection) return;

  /* Nạp danh sách trải nghiệm vào bộ lọc */

  const experienceSelect =
    document.getElementById('review-experience-filter');

  const currentExperience = experienceSelect.value;

  const experiences = [
    ...new Set(adminReviews.map(r => r.experience))
  ];

 experienceSelect.innerHTML = `
  <option value="all">Tất cả trải nghiệm</option>
  ${experiences.map(name => `
    <option value="${name}">${name}</option>
  `).join('')}
`;

  experienceSelect.value = experiences.includes(currentExperience)
    ? currentExperience
    : 'all';

  renderReviewStatistics();
  renderReviewTable();
}
function openReviewDetail(reviewId) {
  const review = adminReviews.find(
    r => r.id === Number(reviewId)
  );

  if (!review) {
    alert('Không tìm thấy đánh giá.');
    return;
  }

  currentReviewId = review.id;

  const status =
    REVIEW_STATUS_MAP[review.status] ||
    REVIEW_STATUS_MAP.pending;

  const stars =
    `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`;

  /* Thông tin mã đánh giá */

  document.getElementById('review-detail-hero').innerHTML = `
    <div>
      <small>MÃ ĐÁNH GIÁ</small>
      <strong>${review.code}</strong>
      <p style="font-size:0.72rem;color:var(--ad-muted);">
        Gửi ngày ${review.submittedAt} · Booking ${review.bookingCode}
      </p>
    </div>

    <div>
      <small>TRẠNG THÁI KIỂM DUYỆT</small>
      <span class="ad-review-status ${status.cls}">
        ${status.label}
      </span>
    </div>

    <div>
      <small>ĐÁNH GIÁ TỔNG THỂ</small>
      <strong class="ad-review-stars">${stars}</strong>
      <p style="font-size:0.72rem;color:var(--ad-muted);">
        ${review.rating}/5 sao
      </p>
    </div>
  `;

  /* Thông tin khách hàng */

  document.getElementById('review-detail-customer').innerHTML = `
    <div class="ad-card-head">
      <div>
        <h2>Thông tin khách hàng</h2>
        <p>Thông tin tài khoản gửi đánh giá.</p>
      </div>
    </div>

    <div class="ad-review-user">
      <span class="ad-review-avatar">
        ${review.customer.name.charAt(0)}
      </span>
      <div>
        <strong>${review.customer.name}</strong>
        <small>${review.customer.email}</small>
        <small>${review.customer.phone}</small>
      </div>
    </div>
  `;

  /* Thông tin trải nghiệm */

  document.getElementById('review-detail-experience').innerHTML = `
    <div class="ad-card-head">
      <div>
        <h2>Thông tin trải nghiệm</h2>
        <p>Trải nghiệm khách hàng đã hoàn thành và gửi đánh giá.</p>
      </div>
    </div>

    <h3>${review.experience}</h3>
    <p style="color:var(--ad-muted);font-size:0.8rem;">
      ${review.location}
    </p>

    <div class="ad-kv-row">
      <span>Mã booking</span>
      <strong>${review.bookingCode}</strong>
    </div>

    <div class="ad-kv-row">
      <span>Ngày tham gia</span>
      <strong>${review.participationDate}</strong>
    </div>
  `;

  /* Điểm đánh giá chi tiết */

  const criteriaLabels = [
    ['guide', 'Chất lượng hướng dẫn'],
    ['culture', 'Giá trị văn hóa'],
    ['organization', 'Tổ chức trải nghiệm'],
    ['value', 'Mức độ tương xứng với chi phí']
  ];

  document.getElementById('review-detail-scores').innerHTML = `
    <div class="ad-card-head">
      <div>
        <h2>Đánh giá chi tiết</h2>
        <p>Điểm đánh giá theo từng khía cạnh của trải nghiệm.</p>
      </div>
    </div>

    <div class="ad-review-score-list">
      ${criteriaLabels.map(([key, label]) => `
        <div class="ad-review-score-item">
          <small>${label}</small>
          <strong>
            ${review.criteria[key]}/5
            <span class="ad-review-stars">
              ${'★'.repeat(review.criteria[key])}${'☆'.repeat(5 - review.criteria[key])}
            </span>
          </strong>
        </div>
      `).join('')}
    </div>
  `;

  /* Nội dung cảm nhận */

  document.getElementById('review-detail-content').innerHTML = `
    <div class="ad-card-head">
      <div>
        <h2>Nội dung cảm nhận</h2>
        <p>Nội dung khách hàng chia sẻ sau khi tham gia trải nghiệm.</p>
      </div>
    </div>

    <h4>Chia sẻ cảm nhận</h4>
    <div class="ad-review-text-box">${review.content}</div>

    <h4>Khoảnh khắc văn hóa đáng nhớ</h4>
    <div class="ad-review-text-box">
      ${review.memory || 'Khách hàng không chia sẻ nội dung này.'}
    </div>

    <div class="ad-toggle-row" style="margin-top:14px;">
      <div>
        <strong>Cho phép hiển thị đánh giá công khai</strong>
        <small style="display:block;color:var(--ad-muted);">
          ${review.public ? 'Khách hàng đồng ý công khai.' : 'Khách hàng không đồng ý công khai.'}
        </small>
      </div>
      <strong>${review.public ? 'Đồng ý công khai' : 'Không công khai'}</strong>
    </div>
  `;

  /* Hình ảnh đính kèm */

  document.getElementById('review-detail-photos').innerHTML = `
    <div class="ad-card-head">
      <div>
        <h2>Hình ảnh trải nghiệm</h2>
        <p>Hình ảnh khách hàng tải lên kèm theo đánh giá.</p>
      </div>
      <span class="ad-update-note">
        ${(review.photos || []).length} hình ảnh
      </span>
    </div>

    ${
      review.photos && review.photos.length
        ? `<div class="ad-review-photo-grid">
            ${review.photos.map((src, index) => `
              <img src="${src}" alt="Hình ảnh đánh giá ${index + 1}"
                onerror="this.style.display='none'">
            `).join('')}
          </div>`
        : '<div class="ad-review-empty">Không có hình ảnh đính kèm.</div>'
    }
  `;

  /* Tóm tắt đánh giá */

  document.getElementById('review-detail-summary').innerHTML = `
    <h2>Tóm tắt đánh giá</h2>

    <div style="text-align:center;padding:14px 0;">
      <strong style="font-size:2.3rem;color:var(--ad-green);">
        ${review.rating}.0
      </strong>
      <div class="ad-review-stars">${stars}</div>
      <small style="color:var(--ad-muted);">
        ${review.rating}/5 sao
      </small>
    </div>

    <div class="ad-kv-row">
      <span>Mã đánh giá</span>
      <strong>${review.code}</strong>
    </div>

    <div class="ad-kv-row">
      <span>Ngày gửi</span>
      <strong>${review.submittedAt}</strong>
    </div>

    <div class="ad-kv-row">
      <span>Ngày tham gia</span>
      <strong>${review.participationDate}</strong>
    </div>
  `;

  /* Lịch sử xử lý */

  document.getElementById('review-detail-logs').innerHTML =
    (review.logs || []).length
      ? review.logs.map(log => `
          <div class="ad-review-log">
            <strong>${log.title}</strong>
            <small>${log.actor} · ${log.time}</small>
          </div>
        `).join('')
      : '<div class="ad-review-empty">Chưa có lịch sử xử lý.</div>';

  /* Cập nhật trạng thái và ghi chú */

  document.getElementById('review-moderation-status').value =
    review.status;

  document.getElementById('review-admin-note').value =
    review.adminNote || '';

  /* Chuyển sang màn hình chi tiết */

  openSection('review-detail', 'Kiểm duyệt đánh giá');

  reviewDetailPanel.hidden = false;
}
function updateReviewStatus(newStatus) {
  const review = adminReviews.find(
    r => r.id === currentReviewId
  );

  if (!review) return;

  const statusInfo = REVIEW_STATUS_MAP[newStatus];

  if (!statusInfo) return;

  const note = document.getElementById(
    'review-admin-note'
  ).value.trim();

  const actionLabels = {
    approved: 'Đã duyệt đánh giá',
    hidden: 'Đã ẩn đánh giá',
    rejected: 'Đã từ chối hiển thị đánh giá',
    pending: 'Chuyển về trạng thái chờ kiểm duyệt'
  };

  const confirmMessage = {
    approved: 'Bạn có chắc muốn duyệt đánh giá này?',
    hidden: 'Bạn có chắc muốn ẩn đánh giá này?',
    rejected: 'Bạn có chắc muốn từ chối hiển thị đánh giá này?',
    pending: 'Bạn có chắc muốn chuyển đánh giá về trạng thái chờ duyệt?'
  };

  if (!confirm(confirmMessage[newStatus])) return;

  review.status = newStatus;
  review.adminNote = note;

  const now = new Date();

  const time = now.toLocaleString('vi-VN');

  review.logs = review.logs || [];

  review.logs.unshift({
    title: actionLabels[newStatus],
    actor: 'Admin Nét Việt',
    time
  });

  saveAdminReviews();

  alert(`Đã cập nhật trạng thái: ${statusInfo.label}`);

  renderReviewStatistics();
  openReviewDetail(review.id);
}
/* =====================================================
   SỰ KIỆN TƯƠNG TÁC KIỂM DUYỆT ĐÁNH GIÁ
===================================================== */

/* Tìm kiếm */

document.getElementById('review-search')
  .addEventListener('input', () => {
    reviewPage = 1;
    renderReviewTable();
  });

/* Lọc trạng thái, số sao, trải nghiệm */

document.getElementById('review-filter-btn')
  .addEventListener('click', () => {
    reviewPage = 1;
    renderReviewTable();
  });

/* Chuyển tab trạng thái */

document.getElementById('review-tabs')
  .addEventListener('click', e => {
    const button = e.target.closest('[data-review-tab]');

    if (!button) return;

    reviewTab = button.dataset.reviewTab;
    reviewPage = 1;

    document.getElementById('review-status-filter').value = 'all';

    renderReviewTable();
  });

/* Xem chi tiết đánh giá */

document.getElementById('review-table-body')
  .addEventListener('click', e => {
    const button = e.target.closest('[data-open-review]');

    if (!button) return;

    openReviewDetail(button.dataset.openReview);
  });

/* Phân trang */

document.getElementById('review-pagination')
  .addEventListener('click', e => {
    const button = e.target.closest('[data-review-page]');

    if (!button || button.disabled) return;

    reviewPage = Number(button.dataset.reviewPage);

    renderReviewTable();
  });

/* Quay lại danh sách */

document.getElementById('btn-review-back')
  .addEventListener('click', () => {
    openSection('reviews', 'Kiểm duyệt đánh giá');
  });

/* Duyệt đánh giá */

document.getElementById('btn-review-approve')
  .addEventListener('click', () => {
    updateReviewStatus('approved');
  });

/* Ẩn đánh giá */

document.getElementById('btn-review-hide')
  .addEventListener('click', () => {
    updateReviewStatus('hidden');
  });

/* Từ chối hiển thị */

document.getElementById('btn-review-reject')
  .addEventListener('click', () => {
    updateReviewStatus('rejected');
  });

/* Cập nhật trạng thái bằng danh sách chọn */

document.getElementById('review-moderation-status')
  .addEventListener('change', e => {
    if (e.target.value !== 'pending') {
      document.getElementById('review-admin-note').focus();
    }
  });

/* Chọn tất cả checkbox trong trang hiện tại */

document.getElementById('review-select-all')
  .addEventListener('change', e => {
    document.querySelectorAll('.review-row-check')
      .forEach(input => {
        input.checked = e.target.checked;
      });
  });

/* Đặt lại dữ liệu demo */

document.getElementById('btn-review-reset')
  .addEventListener('click', () => {
    if (!confirm('Bạn có chắc muốn đặt lại dữ liệu đánh giá demo?')) {
      return;
    }

    adminReviews = JSON.parse(
      JSON.stringify(DEFAULT_ADMIN_REVIEWS)
    );
    saveAdminReviews();

    reviewPage = 1;
    reviewTab = 'all';
    currentReviewId = null;
    document.getElementById('review-search').value = '';
    document.getElementById('review-status-filter').value = 'all';
    document.getElementById('review-star-filter').value = 'all';
    document.getElementById('review-experience-filter').value = 'all';
    document.getElementById('review-select-all').checked = false;

    renderReviewsManager();
  });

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
  const VC_ADMIN_KEY = 'netviet_admin_vouchers_v1';
  const DEFAULT_VOUCHERS = [
    { id: 1, code: 'NETVIET20', category: 'Ưu đãi trải nghiệm', name: 'Giảm 20% cho hành trình khám phá', desc: 'Áp dụng cho hành trình và trải nghiệm văn hóa được chọn.', type: 'percent', value: 20, maxDiscount: 200000, minOrder: 500000, uses: 128, maxUses: 200, startDate: '2026-11-01', endDate: '2026-12-31', status: 'active', audience: 'Tất cả khách hàng' },
    { id: 2, code: 'CHAOMUNG100', category: 'Ưu đãi đặc biệt', name: 'Ưu đãi 100.000đ cho đơn hàng', desc: 'Dành cho thành viên khi đặt trải nghiệm lần đầu.', type: 'fixed', value: 100000, maxDiscount: 0, minOrder: 800000, uses: 85, maxUses: 150, startDate: '2026-11-15', endDate: '2027-01-15', status: 'active', audience: 'Thành viên mới' },
    { id: 3, code: 'TET2027', category: 'Ưu đãi đặc biệt', name: 'Đón Tết Việt – Nhận ưu đãi mới', desc: 'Áp dụng cho trải nghiệm mùa xuân và hành trình gia đình.', type: 'percent', value: 20, maxDiscount: 300000, minOrder: 600000, uses: 0, maxUses: 300, startDate: '2027-01-01', endDate: '2027-02-15', status: 'upcoming', audience: 'Tất cả khách hàng' },
    { id: 4, code: 'FIRST15', category: 'Ưu đãi thành viên', name: 'Giảm 15% cho trải nghiệm đầu tiên', desc: 'Khám phá nét đẹp văn hóa bản địa cùng Nét Việt.', type: 'percent', value: 15, maxDiscount: 150000, minOrder: 400000, uses: 145, maxUses: 150, startDate: '2026-09-01', endDate: '2026-10-30', status: 'expired', audience: 'Khách hàng mới' },
    { id: 5, code: 'VANPHUC30', category: 'Ưu đãi trải nghiệm', name: 'Ưu đãi làng lụa Vạn Phúc', desc: 'Áp dụng cho trải nghiệm dệt lụa truyền thống.', type: 'percent', value: 30, maxDiscount: 180000, minOrder: 600000, uses: 42, maxUses: 100, startDate: '2026-11-20', endDate: '2026-12-25', status: 'paused', audience: 'Tất cả khách hàng' }
  ];

  let adminVouchers = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(VC_ADMIN_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) { }
    return JSON.parse(JSON.stringify(DEFAULT_VOUCHERS));
  })();

  const VC_STATUS_META = {
    active: { label: 'Đang hoạt động', cls: 'ok' },
    upcoming: { label: 'Sắp diễn ra', cls: 'warn' },
    paused: { label: 'Tạm tắt', cls: '' },
    expired: { label: 'Hết hạn', cls: 'danger' }
  };

  let vcActiveTab = 'all';

  function saveVouchers() {
    try { localStorage.setItem(VC_ADMIN_KEY, JSON.stringify(adminVouchers)); } catch (e) { }
  }

  function formatVoucherValue(v) {
    return v.type === 'percent' ? `${v.value}%` : `${Number(v.value).toLocaleString('vi-VN')}đ`;
  }

  function renderVouchersManager() {
    if (!voucherSection) return;
    const activeCnt = adminVouchers.filter(v => v.status === 'active').length;
    const upcomingCnt = adminVouchers.filter(v => v.status === 'upcoming').length;
    const otherCnt = adminVouchers.filter(v => v.status === 'paused' || v.status === 'expired').length;

    document.getElementById('vc-kpi-grid').innerHTML = [
      { label: 'Tổng mã giảm giá', val: String(adminVouchers.length).padStart(2, '0'), sub: 'Tổng số voucher hiện có', cls: '' },
      { label: 'Đang hoạt động', val: String(activeCnt).padStart(2, '0'), sub: 'Có thể sử dụng ngay', cls: 'up' },
      { label: 'Sắp diễn ra', val: String(upcomingCnt).padStart(2, '0'), sub: 'Chưa đến thời gian áp dụng', cls: '' },
      { label: 'Tạm tắt / Hết hạn', val: String(otherCnt).padStart(2, '0'), sub: 'Không còn hiệu lực', cls: '' }
    ].map(k => `
      <article class="ad-card">
        <div class="ad-kpi-label">${k.label}</div>
        <div class="ad-kpi-value">${k.val}</div>
        <div class="ad-kpi-sub ${k.cls}">${k.sub}</div>
      </article>
    `).join('');

    const counts = {
      all: adminVouchers.length,
      active: activeCnt,
      upcoming: upcomingCnt,
      paused: adminVouchers.filter(v => v.status === 'paused').length,
      expired: adminVouchers.filter(v => v.status === 'expired').length
    };
    const tabs = [['all', 'Tất cả'], ['active', 'Đang hoạt động'], ['upcoming', 'Sắp diễn ra'], ['paused', 'Tạm tắt'], ['expired', 'Hết hạn']];
    document.getElementById('vc-tabs').innerHTML = tabs.map(([k, lbl]) =>
      `<button type="button" class="ad-pill-tab ${vcActiveTab === k ? 'active' : ''}" data-vc-tab="${k}">${lbl} (${counts[k]})</button>`
    ).join('');

    const kw = (document.getElementById('vc-search')?.value || '').trim().toLowerCase();
    const st = document.getElementById('vc-status-filter')?.value || 'all';
    const tp = document.getElementById('vc-type-filter')?.value || 'all';

    const list = adminVouchers.filter(v =>
      (vcActiveTab === 'all' || v.status === vcActiveTab) &&
      (st === 'all' || v.status === st) &&
      (tp === 'all' || v.type === tp) &&
      (!kw || v.code.toLowerCase().includes(kw) || v.name.toLowerCase().includes(kw))
    );

    document.getElementById('vc-total-badge').textContent = `${list.length} mã`;
    document.getElementById('vc-table-body').innerHTML = list.length ? list.map(v => {
      const meta = VC_STATUS_META[v.status] || VC_STATUS_META.paused;
      const canToggle = v.status === 'active' || v.status === 'paused';
      const usagePct = v.maxUses ? Math.min(100, Math.round((v.uses / v.maxUses) * 100)) : 0;
      return `
        <tr>
          <td>
            <span class="ad-vc-code-badge">${v.code}</span>
            <small style="display:block; color:var(--ad-muted); margin-top:4px;">${v.category}</small>
          </td>
          <td>
            <strong style="display:block;">${v.name}</strong>
            <small style="color:var(--ad-muted);">Đơn tối thiểu: ${Number(v.minOrder).toLocaleString('vi-VN')}đ</small>
          </td>
          <td>
            <strong style="color:var(--ad-green); font-size:0.95rem;">${formatVoucherValue(v)}</strong>
            <small style="display:block; color:var(--ad-muted);">${v.type === 'percent' ? 'Phần trăm' : 'Số tiền cố định'}</small>
          </td>
          <td>
            <strong>${fmtDateVi(v.endDate)}</strong>
            <small style="display:block; color:var(--ad-muted);">Từ ${fmtDateVi(v.startDate)}</small>
          </td>
          <td>
            <strong>${v.uses} / ${v.maxUses}</strong>
            <div class="ad-bar-track" style="width:90px; margin-top:5px;"><div class="ad-bar-fill" style="width:${usagePct}%;"></div></div>
          </td>
          <td><span class="ad-pill ${meta.cls}">${meta.label}</span></td>
          <td>
            <div class="ad-vc-actions">
              ${canToggle ? `<button type="button" class="ad-vc-toggle-btn" data-vc-toggle="${v.id}">${v.status === 'active' ? 'Tắt mã' : 'Bật mã'}</button>` : ''}
              <button type="button" class="ad-vc-toggle-btn" data-vc-edit="${v.id}">Sửa</button>
              <button type="button" class="ad-vc-toggle-btn" style="color:#c53b2f;" data-vc-del="${v.id}">Xóa</button>
            </div>
          </td>
        </tr>
      `;
    }).join('') : '<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--ad-muted);">Không tìm thấy mã giảm giá phù hợp.</td></tr>';

    document.getElementById('vc-range-info').textContent = `Hiển thị ${list.length} trong tổng số ${adminVouchers.length} mã giảm giá`;
  }

  function updateVoucherPreview() {
    const code = (document.getElementById('vcf-code').value || 'NETVIET20').trim().toUpperCase();
    const name = (document.getElementById('vcf-name').value || 'Tên chương trình ưu đãi').trim();
    const type = document.querySelector('input[name="vcf-discount-type"]:checked')?.value || 'percent';
    const val = Number(document.getElementById('vcf-value').value) || 0;
    const minOrder = Number(document.getElementById('vcf-min-order').value) || 0;
    const endDate = document.getElementById('vcf-end').value;

    document.getElementById('vc-prev-code').textContent = code;
    document.getElementById('vc-prev-name').textContent = name;
    document.getElementById('vc-prev-val').textContent = type === 'percent' ? `${val}%` : `${val.toLocaleString('vi-VN')}đ`;
    document.getElementById('vc-prev-cond').textContent = `Đơn tối thiểu ${minOrder.toLocaleString('vi-VN')}đ`;
    document.getElementById('vc-prev-exp').textContent = endDate ? `Hạn dùng: ${fmtDateVi(endDate)}` : 'Chưa chọn ngày kết thúc';
  }

  function openVoucherForm(vcId = null) {
    const v = vcId ? adminVouchers.find(x => x.id === vcId) : null;
    document.getElementById('vc-form-title').textContent = v ? `Chỉnh sửa: ${v.code}` : 'Thêm mã giảm giá';
    document.getElementById('vc-form-breadcrumb').textContent = v ? 'Chỉnh sửa mã' : 'Thêm mã giảm giá';
    document.getElementById('btn-vcf-submit').textContent = v ? 'Lưu thay đổi' : 'Tạo mã giảm giá';
    document.getElementById('vcf-id').value = v ? v.id : '';
    document.getElementById('vcf-code').value = v?.code || '';
    document.getElementById('vcf-name').value = v?.name || '';
    document.getElementById('vcf-desc').value = v?.desc || '';
    document.getElementById('vcf-category').value = v?.category || 'Ưu đãi trải nghiệm';
    document.getElementById('vcf-status').value = v?.status || 'active';
    const dtype = v?.type || 'percent';
    document.querySelectorAll('input[name="vcf-discount-type"]').forEach(r => {
      r.checked = r.value === dtype;
      r.closest('.ad-vc-radio-card')?.classList.toggle('selected', r.checked);
    });
    document.getElementById('vcf-value').value = v?.value ?? 20;
    document.getElementById('vcf-max-discount').value = v?.maxDiscount ?? 200000;
    document.getElementById('vcf-min-order').value = v?.minOrder ?? 500000;
    document.getElementById('vcf-max-uses').value = v?.maxUses ?? 200;
    document.getElementById('vcf-start').value = v?.startDate || '2026-12-01';
    document.getElementById('vcf-end').value = v?.endDate || '2026-12-31';
    document.getElementById('vcf-audience').value = v?.audience || 'Tất cả khách hàng';

    updateVoucherPreview();
    openSection('voucher-form');
  }

  // Sự kiện danh sách & form Mã giảm giá
  document.getElementById('vc-tabs')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-vc-tab]');
    if (!btn) return;
    vcActiveTab = btn.dataset.vcTab;
    renderVouchersManager();
  });
  document.getElementById('vc-filter-btn')?.addEventListener('click', renderVouchersManager);
  document.getElementById('vc-search')?.addEventListener('input', renderVouchersManager);
  ['vc-status-filter', 'vc-type-filter'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', renderVouchersManager);
  });
  document.getElementById('btn-vc-reset')?.addEventListener('click', () => {
    if (!confirm('Khôi phục dữ liệu mã giảm giá demo?')) return;
    adminVouchers = JSON.parse(JSON.stringify(DEFAULT_VOUCHERS));
    saveVouchers();
    renderVouchersManager();
  });
  document.getElementById('btn-vc-create')?.addEventListener('click', () => openVoucherForm(null));
  ['btn-vc-back', 'btn-vcf-cancel'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => openSection('vouchers'));
  });

  document.getElementById('vc-table-body')?.addEventListener('click', e => {
    const toggleBtn = e.target.closest('[data-vc-toggle]');
    const editBtn = e.target.closest('[data-vc-edit]');
    const delBtn = e.target.closest('[data-vc-del]');
    if (toggleBtn) {
      const v = adminVouchers.find(x => x.id === Number(toggleBtn.dataset.vcToggle));
      if (!v) return;
      v.status = v.status === 'active' ? 'paused' : 'active';
      saveVouchers();
      renderVouchersManager();
    }
    if (editBtn) return openVoucherForm(Number(editBtn.dataset.vcEdit));
    if (delBtn) {
      const id = Number(delBtn.dataset.vcDel);
      if (!confirm('Xóa mã giảm giá này?')) return;
      adminVouchers = adminVouchers.filter(x => x.id !== id);
      saveVouchers();
      renderVouchersManager();
    }
  });

  document.querySelectorAll('input[name="vcf-discount-type"]').forEach(r => {
    r.addEventListener('change', () => {
      document.querySelectorAll('#section-voucher-form .ad-vc-radio-card').forEach(c => c.classList.remove('selected'));
      r.closest('.ad-vc-radio-card')?.classList.add('selected');
      updateVoucherPreview();
    });
  });
  ['vcf-code', 'vcf-name', 'vcf-value', 'vcf-min-order', 'vcf-end'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updateVoucherPreview);
    document.getElementById(id)?.addEventListener('change', updateVoucherPreview);
  });

  document.getElementById('vc-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const idVal = document.getElementById('vcf-id').value;
    const payload = {
      code: document.getElementById('vcf-code').value.trim().toUpperCase(),
      name: document.getElementById('vcf-name').value.trim(),
      desc: document.getElementById('vcf-desc').value.trim(),
      category: document.getElementById('vcf-category').value,
      status: document.getElementById('vcf-status').value,
      type: document.querySelector('input[name="vcf-discount-type"]:checked')?.value || 'percent',
      value: Number(document.getElementById('vcf-value').value) || 0,
      maxDiscount: Number(document.getElementById('vcf-max-discount').value) || 0,
      minOrder: Number(document.getElementById('vcf-min-order').value) || 0,
      maxUses: Number(document.getElementById('vcf-max-uses').value) || 100,
      startDate: document.getElementById('vcf-start').value,
      endDate: document.getElementById('vcf-end').value,
      audience: document.getElementById('vcf-audience').value.trim()
    };
    if (idVal) {
      const idx = adminVouchers.findIndex(x => x.id === Number(idVal));
      if (idx !== -1) adminVouchers[idx] = { ...adminVouchers[idx], ...payload };
    } else {
      adminVouchers.unshift({ id: Date.now(), uses: 0, ...payload });
    }
    saveVouchers();
    openSection('vouchers');
  });

  renderStaticBlocks();
  renderRecentBookings();
  renderDashboard(30);
  setDashboardSubtab('ops');
});
