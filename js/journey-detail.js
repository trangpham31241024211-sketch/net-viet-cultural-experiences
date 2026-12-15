/**
 * DỰ ÁN: NÉT VIỆT
 * File: js/journey-detail.js
 * Nhiệm vụ: Hiển thị trang chi tiết hành trình (Timeline, Bản đồ tuyến đường, Chi phí, Thông tin cần biết)
 */

const SAMPLE_JOURNEY = {
  id: 1,
  title: 'Sapa – Theo dấu những mùa vàng',
  titleMain: 'Sapa –',
  titleHighlight: 'Theo dấu những mùa vàng',
  noteTitle: 'Sapa – Mùa vàng trên đại ngàn',
  location: 'Sa Pa, Lào Cai',
  dateRange: '30/11/2026 – 01/12/2026',
  duration: '2 ngày 1 đêm',
  guests: '2 người',
  image: 'images/about-landscape.jpg',
  targetBudget: 3000000,
  days: [
    {
      dayLabel: 'Ngày 1',
      dayTitle: 'Khám phá bản sắc vùng cao',
      dayDate: 'Thứ Bảy · 30/11/2026',
      stops: [
        {
          id: 1,
          code: '01',
          name: 'Ruộng bậc thang Lao Chải',
          time: '08:00 – 10:30',
          place: 'Bản Lao Chải, Sa Pa, Lào Cai',
          price: '120.000đ/người',
          duration: '2 giờ 30 phút',
          desc: 'Bước giữa những thửa ruộng bậc thang vàng óng và tìm hiểu kỹ thuật canh tác truyền thống của người H\'Mông.',
          image: 'images/about-landscape.jpg',
          status: 'done',
          mapPos: { x: 22, y: 28 }
        },
        {
          id: 2,
          code: '02',
          name: 'Khám phá bản Tả Van',
          time: '11:00 – 14:00',
          place: 'Bản Tả Van, Sa Pa, Lào Cai',
          price: '180.000đ/người',
          duration: '3 giờ',
          desc: 'Ghé thăm bản Tả Van, gặp gỡ cộng đồng người Giáy, tìm hiểu nếp sống và văn hóa địa phương.',
          image: 'images/about-heritage.jpg',
          status: 'done',
          mapPos: { x: 44, y: 52 }
        },
        {
          id: 3,
          code: '03',
          name: 'Trải nghiệm homestay bản địa',
          time: '15:00 – qua đêm',
          place: 'Bản Tả Van, Sa Pa, Lào Cai',
          price: '350.000đ/người',
          duration: '1 đêm',
          desc: 'Lưu trú tại homestay nhà gỗ truyền thống, tham gia sinh hoạt buổi tối và nghe kể chuyện bên bếp lửa.',
          image: 'images/about-festival.jpg',
          status: 'done',
          mapPos: { x: 64, y: 62 }
        }
      ]
    },
    {
      dayLabel: 'Ngày 2',
      dayTitle: 'Văn hóa bản làng thiên nhiên',
      dayDate: 'Chủ Nhật · 01/12/2026',
      stops: [
        {
          id: 4,
          code: '04',
          name: 'Khám phá bản Cát Cát',
          time: '09:00 – 12:30',
          place: 'Bản Cát Cát, Sa Pa, Lào Cai',
          price: '90.000đ/người',
          duration: '3 giờ 30 phút',
          desc: 'Dạo bước trong bản cổ, tìm hiểu nghề dệt lanh, chạm bạc truyền thống và chiêm ngưỡng thác Cát Cát.',
          image: 'images/related-1.jpg',
          status: 'next',
          mapPos: { x: 82, y: 74 }
        }
      ]
    }
  ],
  budgets: [
    { name: 'Trải nghiệm', note: 'Vé tham quan & workshop', amount: 1080000 },
    { name: 'Di chuyển', note: 'Xe khách & xe bản địa', amount: 340000 },
    { name: 'Ăn uống', note: 'Bữa chính & đặc sản', amount: 580000 },
    { name: 'Lưu trú', note: 'Homestay 1 đêm', amount: 700000 },
    { name: 'Quà tặng', note: 'Thủ công mỹ nghệ', amount: 180000 }
  ],
  tips: [
    {
      icon: 'fa-location-dot',
      title: 'Điểm tập trung',
      items: ['Khởi hành tại Bến xe Sa Pa', 'Đón khách đúng giờ lúc 07:30 sáng', 'Liên hệ HDV trước khi khởi hành 15 phút']
    },
    {
      icon: 'fa-suitcase',
      title: 'Vật dụng cần chuẩn bị',
      items: ['Giày đi bộ bám tốt, chống trơn', 'Áo khoác giữ ấm (buổi tối trời se lạnh)', 'Điện thoại/máy ảnh sạc đầy pin', 'Mang theo giấy tờ tùy thân cần thiết']
    },
    {
      icon: 'fa-cloud-sun',
      title: 'Thời tiết & địa hình',
      items: ['Sa Pa buổi sáng thường có sương nhẹ, trưa nắng ấm', 'Địa hình có dốc và bậc đá qua bản', 'Nhiệt độ dao động khoảng 14°C – 22°C']
    },
    {
      icon: 'fa-triangle-exclamation',
      title: 'Lưu ý hành trình',
      items: ['Tôn trọng phong tục tập quán bản địa', 'Hỏi ý kiến trước khi chụp ảnh người dân', 'Giữ gìn vệ sinh chung, không xả rác', 'Chuẩn bị tiền mặt lẻ khi mua đồ thủ công']
    }
  ]
};

function formatMoney(n) {
  return Number(n || 0).toLocaleString('vi-VN') + 'đ';
}


document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const rawJourneyId = params.get('id');
  const journeyId = Number(rawJourneyId);
  let journey = SAMPLE_JOURNEY;

  // Có ID trên URL thì bắt buộc tải hành trình thật từ backend.
  if (rawJourneyId) {
    if (!journeyId) {
      alert('Mã hành trình không hợp lệ.');
      return;
    }

    try {
      const response = await apiRequest(`/my-journeys/${journeyId}`);
      const data = response.data;

      const startDate = new Date(`${data.start_date}T00:00:00`);
      const endDate = new Date(`${data.end_date}T00:00:00`);
      const dateRange = `${data.start_date} – ${data.end_date}`;
      const sourceStops = data.latest_booking
        ? (Array.isArray(data.booked_stops) ? data.booked_stops : [])
        : (data.stops || []);

      const stops = sourceStops.map((stop, index) => ({
        id: Number(stop.stop_id),
        code: String(index + 1).padStart(2, '0'),
        name: stop.title,
        desc: '',
        experienceId: Number(stop.experience_id) ||
          products.find(item => item.name === stop.title)?.id
          || (index === 0 ? data.experience_id : null),
        time: stop.stop_time || 'Chưa xác định',
        date: stop.experience_date || data.start_date,
        place: stop.description || data.destination,
        price: stop.estimated_unit_price
          ? `${formatMoney(stop.estimated_unit_price)}/người (ước tính)`
          : '—',
        duration: 'Theo lịch trình',
        image: stop.image_url || SAMPLE_JOURNEY.image,
        status: ['completed', 'done', 'đã hoàn thành'].includes(
          String(stop.stop_status || '').toLowerCase()
        ) ? 'done' : 'next',
        mapPos: {
          x: 15 + (index % 4) * 23,
          y: 20 + Math.floor(index / 4) * 25
        }
      }));

      const totalCost = Number(data.price_per_person || 0) *
        Number(data.guests || 1);
      const routeSummary = data.latest_booking
        ? (stops.map((stop) => stop.name).filter(Boolean).join(' → ') || data.destination)
        : (data.route_summary || data.destination);

      journey = {
        id: Number(data.journey_id),
        title: data.title,
        titleMain: data.title,
        titleHighlight: '',
        noteTitle: routeSummary,
        location: data.destination,
        dateRange,
        duration: data.duration_label,
        guests: `${data.guests} người`,
        image: stops.find(stop => stop.image)?.image || SAMPLE_JOURNEY.image,
        latestBooking: data.latest_booking || null,
        targetBudget: totalCost,
        budgets: [
          {
            name: 'Chi phí dự kiến',
            note: 'Tổng chi phí theo ngân sách đã lưu',
            amount: totalCost
          }
        ],
        tips: SAMPLE_JOURNEY.tips,
        days: [{
          dayLabel: 'Lịch trình',
          dayTitle: routeSummary,
          dayDate: dateRange,
          stops
        }]
      };
    } catch (error) {
      alert(error.message || 'Không thể tải hành trình.');
      return;
    }
  }


  // Điền Hero & Progress Bar
  document.getElementById('jd-hero-title').innerHTML = `${journey.titleMain} <em>${journey.titleHighlight}</em>`;
  document.getElementById('jd-note-title').textContent = journey.noteTitle;
  document.getElementById('jd-note-sub').textContent = `${journey.location} • ${journey.duration}`;
  document.getElementById('jd-mini-title').textContent = journey.title;
  document.getElementById('jd-hero-img').src = journey.image;
  document.getElementById('jd-mini-img').src = journey.image;

  const metaHtml = `
    <span><i class="fa-solid fa-location-dot"></i> ${journey.location}</span>
    <span><i class="fa-regular fa-calendar"></i> ${journey.dateRange}</span>
    <span><i class="fa-regular fa-clock"></i> ${journey.duration}</span>
    <span><i class="fa-solid fa-user-group"></i> ${journey.guests}</span>
  `;
  document.getElementById('jd-hero-meta').innerHTML = metaHtml;
  document.getElementById('jd-mini-meta').textContent = `${journey.location}  •  ${journey.dateRange}  •  ${journey.duration}  •  ${journey.guests}`;

  const allStops = journey.days.flatMap(d => d.stops);
  const bookingBanner = document.getElementById('jd-booking-banner');
  if (bookingBanner && rawJourneyId) {
    const latestBooking = journey.latestBooking;
    if (latestBooking) {
      const bookingText = document.createElement('span');
      bookingText.textContent =
        `Booking chung #NV${String(latestBooking.booking_id).padStart(5, '0')} · ${latestBooking.booking_status} · ${latestBooking.payment_status} · ${formatMoney(latestBooking.total_amount)}`;
      bookingBanner.appendChild(bookingText);
    }

    const hasOpenBooking = latestBooking &&
      !['cancelled', 'failed'].includes(String(latestBooking.booking_status).toLowerCase());
    if (!hasOpenBooking) {
      const bookingLink = document.createElement('a');
      bookingLink.href = `itinerary-booking.html?journey_id=${encodeURIComponent(journey.id)}`;
      bookingLink.textContent = latestBooking ? 'Đặt lại cả hành trình' : 'Đặt cả hành trình';
      bookingBanner.appendChild(bookingLink);
    }
    bookingBanner.hidden = false;
  }

  const stopCountText = String(allStops.length).padStart(2, '0');
  document.getElementById('jd-stop-count-1').textContent = stopCountText;
  document.getElementById('jd-stop-count-2').textContent = stopCountText;

  function renderProgress() {
    const doneCount = allStops.filter(s => s.status === 'done').length;
    const pct = allStops.length ? Math.round((doneCount / allStops.length) * 100) : 0;
    document.getElementById('jd-checkin-text').textContent = `${doneCount}/${allStops.length}`;
    document.getElementById('jd-checkin-bar').style.width = `${pct}%`;
  }

  // Render Timeline Tab 1
  function renderTimeline() {
    const container = document.getElementById('jd-timeline-container');
    container.innerHTML = journey.days.map(day => `
      <div class="jd-day-group">
        <div class="jd-day-header">
          <div class="jd-day-badge">
            <span class="jd-day-pill">${day.dayLabel}</span>
            <span>${day.dayTitle}</span>
          </div>
          <span class="jd-day-date">${day.dayDate}</span>
        </div>

        <div class="jd-timeline">
          ${day.stops.map(stop => {
            const isDone = stop.status === 'done';
            return `
              <div class="jd-stop-row">
                <div class="jd-dot ${isDone ? 'done' : 'next'}">
                  ${isDone ? '✓' : stop.code}
                </div>
                <article class="jd-stop-card">
                  <div class="jd-stop-img-wrap">
                    <img class="jd-stop-img" src="${stop.image}" alt="${stop.name}">
                    <span class="jd-stop-num">${stop.code}</span>
                  </div>
                  <div class="jd-stop-body">
                    <div class="jd-stop-top">
                      <div>
                        <div class="jd-stop-sub">ĐIỂM DỪNG ${stop.code} • ${day.dayDate.split('·').pop().trim()}</div>
                        <h3 class="jd-stop-title">${stop.name}</h3>
                      </div>
                      <button type="button" class="jd-status-pill ${isDone ? 'done' : 'next'}" data-toggle-stop="${stop.id}">
                        <i class="fa-regular ${isDone ? 'fa-circle-check' : 'fa-hourglass-half'}"></i>
                        ${isDone ? 'Đã hoàn thành' : 'Điểm tiếp theo'}
                      </button>
                    </div>
                    <div class="jd-stop-meta">
                      <span><i class="fa-regular fa-clock"></i> ${stop.time}</span>
                      <span><i class="fa-solid fa-location-dot"></i> ${stop.place}</span>
                      <span><i class="fa-solid fa-ticket"></i> ${stop.price}</span>
                      <span><i class="fa-regular fa-hourglass"></i> ${stop.duration}</span>
                    </div>
                    <p class="jd-stop-desc">${stop.desc}</p>
                    <div class="jd-stop-actions">
                      <a class="jd-btn-outline" href="journey-diary.html${rawJourneyId ? `?journeyId=${encodeURIComponent(journey.id)}&stop=${Number(stop.code)}` : `?stop=${Number(stop.code)}`}">
                        <i class="fa-regular fa-image"></i> Nhật ký hành trình
                      </a>
                                            <a class="jd-btn-warm" href="puzzle.html${stop.experienceId ? `?experienceId=${stop.experienceId}` : ''}">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> Giải mã văn hóa
                      </a>
                    </div>
                  </div>
                </article>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');

    // Cho phép bấm nút trạng thái để check-in / hoàn tác check-in
    container.querySelectorAll('[data-toggle-stop]').forEach(btn => {
      btn.addEventListener('click', () => {
        const stopId = Number(btn.getAttribute('data-toggle-stop'));
        const target = allStops.find(s => s.id === stopId);
        if (target) {
          target.status = target.status === 'done' ? 'next' : 'done';
          renderProgress();
          renderTimeline();
        }
      });
    });
  }

  // Render Bản đồ & Thứ tự trải nghiệm ở Tab 2
  let activeStopId = allStops[0]?.id;
  function renderRouteSection() {
    const pinsEl = document.getElementById('jd-map-pins');
    const listEl = document.getElementById('jd-route-list');
    const detailEl = document.getElementById('jd-route-detail');

    pinsEl.innerHTML = allStops.map(stop => `
      <button type="button" class="jd-map-pin ${stop.id === activeStopId ? 'active' : ''}"
        style="left:${stop.mapPos.x}%; top:${stop.mapPos.y}%;" data-select-stop="${stop.id}">
        <span class="num">${stop.code}</span>
        <span>${stop.name}</span>
      </button>
    `).join('');

    listEl.innerHTML = allStops.map(stop => `
      <button type="button" class="jd-route-item ${stop.id === activeStopId ? 'active' : ''}" data-select-stop="${stop.id}">
        <div class="jd-route-item-left">
          <span class="jd-route-badge">${stop.code}</span>
          <div>
            <strong style="display:block; font-size:0.88rem;">${stop.name}</strong>
            <small style="color:#6b7b73; font-size:0.75rem;">${stop.time}</small>
          </div>
        </div>
        <i class="fa-solid fa-arrow-right" style="color:#6b7b73; font-size:0.8rem;"></i>
      </button>
    `).join('');

    const current = allStops.find(s => s.id === activeStopId) || allStops[0];
    if (current) {
      detailEl.innerHTML = `
        <strong style="display:block; font-size:0.95rem; margin-bottom:4px;">${current.name}</strong>
        <div>Khung giờ: ${current.time} • Thời lượng: ${current.duration}</div>
        <div style="margin-top:4px;"><i class="fa-solid fa-location-dot"></i> ${current.place}</div>
      `;
    }

    document.querySelectorAll('[data-select-stop]').forEach(el => {
      el.addEventListener('click', () => {
        activeStopId = Number(el.getAttribute('data-select-stop'));
        renderRouteSection();
      });
    });
  }

  // Render Chi phí & Thông tin cần biết ở Tab 2
  function renderBudgetAndTips() {
    const total = journey.budgets.reduce((sum, b) => sum + b.amount, 0);
    document.getElementById('jd-total-cost').textContent = formatMoney(total);
    document.getElementById('jd-target-budget').textContent = formatMoney(journey.targetBudget);

    const budgetPct = Math.min(100, Math.round((total / journey.targetBudget) * 100));
    document.getElementById('jd-budget-bar').style.width = `${budgetPct}%`;

    const diff = journey.targetBudget - total;
    document.getElementById('jd-budget-note').textContent = diff >= 0
      ? `Ngân sách nằm trong mức dự kiến, bạn còn dư ${formatMoney(diff)}.`
      : `Chi phí dự kiến đang vượt ngân sách ${formatMoney(Math.abs(diff))}.`;

    document.getElementById('jd-budget-bars').innerHTML = journey.budgets.map(b => {
      const pct = total ? Math.round((b.amount / total) * 100) : 0;
      return `
        <div class="jd-budget-item">
          <div class="jd-budget-row">
            <div><strong>${b.name}</strong><small>${b.note}</small></div>
            <strong>${formatMoney(b.amount)}</strong>
          </div>
          <div class="jd-bar-bg"><div class="jd-bar-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }).join('');

    document.getElementById('jd-tips-grid').innerHTML = journey.tips.map(tip => `
      <div class="jd-tip-card">
        <div class="jd-tip-head">
          <div class="jd-tip-icon"><i class="fa-solid ${tip.icon}"></i></div>
          <h3>${tip.title}</h3>
        </div>
        <ul>${tip.items.map(i => `<li>${i}</li>`).join('')}</ul>
      </div>
    `).join('');
  }

  // Xử lý chuyển qua lại 2 Tab
  const tabBtns = document.querySelectorAll('.jd-tab-btn');
  const tabItinerary = document.getElementById('tab-itinerary');
  const tabInfo = document.getElementById('tab-info');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach(b => b.classList.toggle('active', b === btn));
      tabItinerary.hidden = target !== 'itinerary';
      tabInfo.hidden = target !== 'info';
    });
  });

  renderProgress();
  renderTimeline();
  renderRouteSection();
  renderBudgetAndTips();
});