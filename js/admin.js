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
 const placeSection = document.getElementById('section-placeholder');
 function openSection(sectionKey, labelText) {
   navItems.forEach(item => item.classList.toggle('active', item.dataset.section === sectionKey));
   if (sectionKey === 'dashboard') {
     dashSection.hidden = false;
     placeSection.hidden = true;
   } else {
     dashSection.hidden = true;
     placeSection.hidden = false;
     document.getElementById('placeholder-title').textContent = labelText || 'Phân hệ quản trị';
   }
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
});
