/**
* DỰ ÁN: NÉT VIỆT ADMIN CENTER
* File: js/admin.js
* Nhiệm vụ: Render dữ liệu Dashboard quản trị, biểu đồ doanh thu SVG, biểu đồ Donut và điều hướng Sidebar
*/
const DASHBOARD_BY_DAYS = {
 7: {
   revenue: '12,45 trđ',
   revenueGrowth: '↑ 6,4% so với 7 ngày trước',
   bookings: 49,
   bookingGrowth: '↑ 4,1% so với kỳ trước',
   avgDaily: '1,78 trđ',
   avgSub: '12,45 triệu / 7 ngày',
   rating: '4,9/5',
   ratingSub: 'Từ 112 đánh giá đã duyệt',
   growthPct: '+6,4%',
   fillRate: '81%',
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
   revenueGrowth: '↑ 12,5% so với kỳ trước',
   bookings: 186,
   bookingGrowth: '↑ 8,2% so với kỳ trước',
   avgDaily: '1,62 trđ',
   avgSub: '48,68 triệu / 30 ngày',
   rating: '4,8/5',
   ratingSub: 'Từ 432 đánh giá đã duyệt',
   growthPct: '+12,5%',
   fillRate: '76%',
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
   revenueGrowth: '↑ 18,9% so với quý trước',
   bookings: 512,
   bookingGrowth: '↑ 14,0% so với quý trước',
   avgDaily: '1,49 trđ',
   avgSub: '134,20 triệu / 90 ngày',
   rating: '4,8/5',
   ratingSub: 'Từ 1.180 đánh giá đã duyệt',
   growthPct: '+18,9%',
   fillRate: '79%',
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
 } catch (e) {}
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
 function renderRevenueChart(data) {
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
   document.getElementById('ad-revenue-chart').innerHTML = `
     <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
       <defs>
         <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
           <stop offset="0%" stop-color="#2e8b57" stop-opacity="0.25"/>
           <stop offset="100%" stop-color="#2e8b57" stop-opacity="0.01"/>
         </linearGradient>
       </defs>
       ${yGrid}
       <path d="${areaPath}" fill="url(#revGrad)"/>
       <path d="${linePath}" fill="none" stroke="#1b6b43" stroke-width="2.6" stroke-linejoin="round"/>
       ${dots}
       ${xLabels}
     </svg>
   `;
   document.getElementById('ad-revenue-summary').innerHTML = `
     <div><strong>${data.revenue}</strong><small>Doanh thu đã thu</small></div>
     <div><strong style="color:#1d7a46;">${data.growthPct}</strong><small>Tăng trưởng</small></div>
     <div><strong>${data.fillRate}</strong><small>Lấp đầy trung tâm</small></div>
   `;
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
   document.getElementById('ad-schedules-body').innerHTML = SCHEDULES_DATA.map(s => {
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
 }
 function renderDashboard(days) {
   currentDays = Number(days) || 30;
   const data = DASHBOARD_BY_DAYS[currentDays] || DASHBOARD_BY_DAYS[30];
   renderKPIs(data);
   renderRevenueChart(data);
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
 document.getElementById('ad-refresh-btn').addEventListener('click', () => renderDashboard(currentDays));
 document.querySelectorAll('.ad-pill-tab[data-subtab]').forEach(tab => {
   tab.addEventListener('click', () => {
     document.querySelectorAll('.ad-pill-tab[data-subtab]').forEach(t => t.classList.toggle('active', t === tab));
   });
 });
const navItems = document.querySelectorAll('.ad-nav-item[data-section]');
const dashSection = document.getElementById('section-dashboard');
const expSection = document.getElementById('section-experiences');
const expDetailSection = document.getElementById('section-experience-detail');
const schedSection = document.getElementById('section-schedules');
const schedCreateSection = document.getElementById('section-schedule-create');
const bkSection = document.getElementById('section-bookings');
const bkDetailSection = document.getElementById('section-booking-detail');
const placeSection = document.getElementById('section-placeholder');
function openSection(sectionKey, labelText) {
  const activeNav = sectionKey === 'experience-detail'
    ? 'experiences'
    : sectionKey === 'schedule-create'
      ? 'schedules'
      : sectionKey === 'booking-detail'
        ? 'bookings'
        : sectionKey;
  navItems.forEach(item => item.classList.toggle('active', item.dataset.section === activeNav));
  dashSection.hidden = sectionKey !== 'dashboard';
  expSection.hidden = sectionKey !== 'experiences';
  expDetailSection.hidden = sectionKey !== 'experience-detail';
  if (schedSection) schedSection.hidden = sectionKey !== 'schedules';
  if (schedCreateSection) schedCreateSection.hidden = sectionKey !== 'schedule-create';
  if (bkSection) bkSection.hidden = sectionKey !== 'bookings';
  if (bkDetailSection) bkDetailSection.hidden = sectionKey !== 'booking-detail';
  placeSection.hidden = ['dashboard', 'experiences', 'experience-detail', 'schedules', 'schedule-create', 'bookings', 'booking-detail'].includes(sectionKey);
  if (!placeSection.hidden) {
    document.getElementById('placeholder-title').textContent = labelText || 'Phân hệ quản trị';
  }
  if (sectionKey === 'experiences') renderExperienceManager();
  if (sectionKey === 'schedules') renderSchedulesManager();
  if (sectionKey === 'bookings') renderBookingsManager();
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
 renderStaticBlocks();
 renderDashboard(30);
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
  } catch (e) {}
  return DEFAULT_SCHED_SHIFTS.map(s => ({ ...s }));
})();
function saveAdminShifts() {
  try { localStorage.setItem(SCHED_ADMIN_KEY, JSON.stringify(adminShifts)); } catch (e) {}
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
});
