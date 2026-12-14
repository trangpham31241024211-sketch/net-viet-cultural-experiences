/**
 * DỰ ÁN: NÉT VIỆT
 * File: js/journey-diary.js
 * Nhiệm vụ: Sổ nhật ký hành trình, lật trang, upload ảnh kỷ niệm (tự nén lưu localStorage) và check-in
 */

const DIARY_STORAGE_KEY = 'netviet_journey_diary_v1';

const DEFAULT_DIARY = {
  journeyId: 1,
  title: 'Sapa – Theo dấu những mùa vàng',
  titleMain: 'Sapa –',
  titleItalic: 'những mùa vàng',
  location: 'Sapa, Lào Cai',
  dateRange: '20 – 21.09.2026',
  coverImage: 'images/about-landscape.jpg',
  coverQuote: 'Một chuyến đi. Nhiều điều để nhớ.',
  stops: [
    {
      id: 1,
      code: '01',
      date: '20/09/2026',
      caption: 'RUỘNG BẬC THANG LAO CHẢI',
      place: 'Lao Chải, Sapa',
      image: 'images/about-landscape.jpg',
      story: 'Lần đầu được đi giữa những thửa ruộng bậc thang, cảnh sắc nơi đây khiến mình muốn ngắm mãi.',
      checkedIn: true
    },
    {
      id: 2,
      code: '02',
      date: '20/09/2026',
      caption: 'BẢN TẢ VAN YÊN BÌNH',
      place: 'Bản Tả Van, Sapa',
      image: 'images/about-heritage.jpg',
      story: 'Những nếp nhà gỗ bên suối và nụ cười hiền hòa của người Giáy làm buổi chiều trôi qua thật chậm.',
      checkedIn: true
    },
    {
      id: 3,
      code: '03',
      date: '20/09/2026',
      caption: 'BẾP LỬA HOMESTAY BẢN ĐỊA',
      place: 'Homestay Tả Van',
      image: 'images/about-festival.jpg',
      story: 'Tối quây quần bên mâm cơm ấm và nghe câu chuyện giữ nghề dệt thổ cẩm truyền thống.',
      checkedIn: true
    },
    {
      id: 4,
      code: '04',
      date: '21/09/2026',
      caption: 'BẢN CÁT CÁT MÙA LÚA',
      place: 'Bản Cát Cát, Sapa',
      image: '', // Để trống minh họa chỗ khách tự tải ảnh kỷ niệm lên!
      story: 'Bấm vào khung ảnh hoặc nút Chỉnh sửa kỷ niệm để tải lên bức ảnh bạn yêu thích tại Bản Cát Cát.',
      checkedIn: false
    }
  ]
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Nén nhẹ ảnh trước khi lưu localStorage để không vượt quá giới hạn 5MB
function compressImageFile(file, maxWidth = 900, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  let diaryData = JSON.parse(JSON.stringify(DEFAULT_DIARY));
  try {
    const saved = localStorage.getItem(DIARY_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.stops)) diaryData = parsed;
    }
  } catch (e) {}

  let currentSpread = 0; // 0: Trang 01-02 (Bìa + Điểm 01), 1: Trang 03-04 (Điểm 02 + 03), 2: Trang 05-06 (Điểm 04 + Tổng kết)
  let pendingUploadStopId = null;
  let modalTempImage = '';

  const spreadEl = document.getElementById('diary-book-spread');
  const pageLabelEl = document.getElementById('diary-page-label');
  const dotsEl = document.getElementById('diary-dots');
  const prevBtn = document.getElementById('btn-prev-spread');
  const nextBtn = document.getElementById('btn-next-spread');
  const photoInput = document.getElementById('diary-photo-input');

  // Modal elements
  const modalBackdrop = document.getElementById('diary-edit-modal');
  const editStopSelect = document.getElementById('edit-stop-select');
  const editPhotoFile = document.getElementById('edit-photo-file');
  const editPhotoPreview = document.getElementById('edit-photo-preview');
  const editCaptionInput = document.getElementById('edit-caption-input');
  const editStoryInput = document.getElementById('edit-story-input');
  const editForm = document.getElementById('diary-edit-form');

  function saveDiary(showAlert = false) {
    try {
      localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(diaryData));
      if (showAlert) alert('Đã lưu toàn bộ ảnh và kỷ niệm vào Sổ nhật ký!');
    } catch (e) {
      alert('Ảnh hơi nặng vượt dung lượng trình duyệt, vui lòng chọn ảnh nhỏ hơn!');
    }
  }

  function renderProgress() {
    const done = diaryData.stops.filter(s => s.checkedIn).length;
    const total = diaryData.stops.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById('diary-checkin-text').textContent = `${done}/${total}`;
    document.getElementById('diary-checkin-bar').style.width = `${pct}%`;
  }

  function buildCoverPageHtml() {
    return `
      <div class="diary-page-sheet diary-page-left">
        <div class="diary-cover-inner">
          <span class="diary-cover-kicker">NHẬT KÝ HÀNH TRÌNH</span>
          <h3 class="diary-cover-title">${escapeHtml(diaryData.titleMain)}<em>${escapeHtml(diaryData.titleItalic)}</em></h3>
          <div class="polaroid-frame tilted-left">
            <img src="${diaryData.coverImage}" alt="${escapeHtml(diaryData.title)}" style="width:100%; height:195px; object-fit:cover; display:block;">
          </div>
          <p style="margin:22px 0 10px; font-size:0.82rem; color:#7c7668;">
            ${escapeHtml(diaryData.dateRange)} • ${escapeHtml(diaryData.location)}
          </p>
        </div>
        <div class="diary-stop-footer" style="font-style:italic; font-family:'Playfair Display', serif;">
          <span>${escapeHtml(diaryData.coverQuote)}</span>
          <span style="color:#c58b2a;">✦</span>
        </div>
      </div>
    `;
  }

  function buildStopPageHtml(stop, sideClass) {
    const hasImg = Boolean(stop.image);
    return `
      <div class="diary-page-sheet ${sideClass}">
        <div>
          <div class="diary-stop-top">
            <span class="diary-stop-date">${escapeHtml(stop.code)} • ${escapeHtml(stop.date)}</span>
            <button type="button" class="diary-checkin-stamp ${stop.checkedIn ? 'done' : 'pending'}" data-toggle-checkin="${stop.id}">
              ${stop.checkedIn ? '✓ ĐÃ CHECK-IN' : 'CHẠM ĐỂ CHECK-IN'}
            </button>
          </div>

          <div class="polaroid-frame tilted-right">
            <div class="polaroid-tape"></div>
            <div class="polaroid-upload-area ${hasImg ? '' : 'is-empty'}" data-upload-stop="${stop.id}" title="Bấm để tải ảnh kỷ niệm lên">
              ${hasImg ? `<img src="${stop.image}" alt="${escapeHtml(stop.caption)}">` : ''}
              <div class="polaroid-upload-overlay">
                <i class="fa-solid fa-camera" style="font-size:1.35rem;"></i>
                <span>${hasImg ? 'Đổi ảnh kỷ niệm' : 'Tải ảnh kỷ niệm của bạn lên'}</span>
              </div>
            </div>
            <div class="polaroid-caption">${escapeHtml(stop.caption)}</div>
          </div>

          <div class="diary-quote-box" data-open-edit="${stop.id}" title="Bấm để chỉnh sửa lời kể">
            “${escapeHtml(stop.story)}”
          </div>
        </div>

        <div class="diary-stop-footer">
          <span>${escapeHtml(stop.place)}</span>
          <span>✦ ${escapeHtml(stop.code)}</span>
        </div>
      </div>
    `;
  }

  function buildClosingPageHtml() {
    const uploadedCount = diaryData.stops.filter(s => Boolean(s.image)).length;
    return `
      <div class="diary-page-sheet diary-page-right">
        <div class="diary-cover-inner">
          <span class="diary-cover-kicker">TỔNG KẾT HÀNH TRÌNH</span>
          <h3 class="diary-cover-title">Lưu giữ<em>từng khoảnh khắc</em></h3>
          <p style="font-size:0.9rem; color:#5b6d64; max-width:300px; line-height:1.6;">
            Bạn đã lưu <strong>${uploadedCount}/${diaryData.stops.length}</strong> bức ảnh kỷ niệm trong hành trình <strong>${escapeHtml(diaryData.title)}</strong>.
          </p>
          <button type="button" class="btn-diary-primary" style="margin-top:16px;" onclick="window.print()">
            <i class="fa-solid fa-print"></i> In / Xuất sổ PDF
          </button>
        </div>
        <div class="diary-stop-footer">
          <span>Nét Việt Travel Diary</span>
          <span>✦ END</span>
        </div>
      </div>
    `;
  }

  // Tạo danh sách các cặp trang (spread):
  // Spread 0: Bìa + Điểm 01 | Spread 1: Điểm 02 + Điểm 03 | Spread 2: Điểm 04 + Trang tổng kết
  function getSpreads() {
    const s = diaryData.stops;
    const spreads = [];
    spreads.push({
      label: 'TRANG 01–02',
      leftHtml: buildCoverPageHtml(),
      rightHtml: s[0] ? buildStopPageHtml(s[0], 'diary-page-right') : buildClosingPageHtml(),
      defaultStopId: s[0]?.id
    });
    for (let i = 1; i < s.length; i += 2) {
      const p1 = String(i + 2).padStart(2, '0');
      const p2 = String(i + 3).padStart(2, '0');
      spreads.push({
        label: `TRANG ${p1}–${p2}`,
        leftHtml: buildStopPageHtml(s[i], 'diary-page-left'),
        rightHtml: s[i + 1] ? buildStopPageHtml(s[i + 1], 'diary-page-right') : buildClosingPageHtml(),
        defaultStopId: s[i]?.id
      });
    }
    if (s.length % 2 === 1 && s.length > 1) {
      // Đã kết bằng ClosingPage ở vòng lặp
    }
    return spreads;
  }

  function renderBook() {
    const spreads = getSpreads();
    if (currentSpread >= spreads.length) currentSpread = spreads.length - 1;
    if (currentSpread < 0) currentSpread = 0;

    const current = spreads[currentSpread];
    pageLabelEl.textContent = current.label;
    spreadEl.innerHTML = current.leftHtml + current.rightHtml;

    prevBtn.disabled = currentSpread === 0;
    nextBtn.disabled = currentSpread === spreads.length - 1;

    dotsEl.innerHTML = spreads.map((_, idx) =>
      `<span class="diary-dot ${idx === currentSpread ? 'active' : ''}" data-jump-spread="${idx}" style="cursor:pointer;"></span>`
    ).join('');

    // Gắn sự kiện click upload ảnh trên khung Polaroid
    spreadEl.querySelectorAll('[data-upload-stop]').forEach(area => {
      area.addEventListener('click', () => {
        pendingUploadStopId = Number(area.getAttribute('data-upload-stop'));
        photoInput.value = '';
        photoInput.click();
      });
    });

    // Gắn sự kiện click Check-in
    spreadEl.querySelectorAll('[data-toggle-checkin]').forEach(btn => {
      btn.addEventListener('click', () => {
        const stopId = Number(btn.getAttribute('data-toggle-checkin'));
        const stop = diaryData.stops.find(st => st.id === stopId);
        if (stop) {
          stop.checkedIn = !stop.checkedIn;
          saveDiary(false);
          renderProgress();
          renderBook();
        }
      });
    });

    // Gắn sự kiện bấm vào lời kể để mở modal sửa
    spreadEl.querySelectorAll('[data-open-edit]').forEach(el => {
      el.addEventListener('click', () => {
        openEditModal(Number(el.getAttribute('data-open-edit')));
      });
    });

    dotsEl.querySelectorAll('[data-jump-spread]').forEach(dot => {
      dot.addEventListener('click', () => {
        currentSpread = Number(dot.getAttribute('data-jump-spread'));
        renderBook();
      });
    });
  }

  // Khi khách chọn ảnh từ máy để up vào khung Polaroid
  photoInput.addEventListener('change', async () => {
    const file = photoInput.files?.[0];
    if (!file || pendingUploadStopId === null) return;
    try {
      const dataUrl = await compressImageFile(file);
      const stop = diaryData.stops.find(st => st.id === pendingUploadStopId);
      if (stop) {
        stop.image = dataUrl;
        stop.checkedIn = true; // Tải ảnh xong tự đánh dấu đã check-in
        saveDiary(false);
        renderProgress();
        renderBook();
      }
    } catch (err) {
      alert('Không thể đọc file ảnh này. Vui lòng thử ảnh JPG/PNG khác.');
    }
  });

  // Modal Chỉnh sửa kỷ niệm
  function fillModalForStop(stopId) {
    const stop = diaryData.stops.find(st => st.id === Number(stopId)) || diaryData.stops[0];
    if (!stop) return;
    editStopSelect.value = String(stop.id);
    editCaptionInput.value = stop.caption;
    editStoryInput.value = stop.story;
    modalTempImage = stop.image || '';
    editPhotoPreview.src = stop.image || 'images/about-landscape.jpg';
    editPhotoPreview.style.opacity = stop.image ? '1' : '0.4';
  }

  function openEditModal(stopId) {
    editStopSelect.innerHTML = diaryData.stops
      .map(s => `<option value="${s.id}">${escapeHtml(s.code)} – ${escapeHtml(s.place)}</option>`)
      .join('');
    const spreads = getSpreads();
    const targetId = stopId || spreads[currentSpread]?.defaultStopId || diaryData.stops[0]?.id;
    fillModalForStop(targetId);
    editPhotoFile.value = '';
    modalBackdrop.hidden = false;
  }

  editStopSelect.addEventListener('change', () => fillModalForStop(editStopSelect.value));

  editPhotoFile.addEventListener('change', async () => {
    const file = editPhotoFile.files?.[0];
    if (!file) return;
    modalTempImage = await compressImageFile(file);
    editPhotoPreview.src = modalTempImage;
    editPhotoPreview.style.opacity = '1';
  });

  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const stop = diaryData.stops.find(st => st.id === Number(editStopSelect.value));
    if (!stop) return;
    stop.caption = editCaptionInput.value.trim() || stop.caption;
    stop.story = editStoryInput.value.trim() || stop.story;
    if (modalTempImage) {
      stop.image = modalTempImage;
      stop.checkedIn = true;
    }
    saveDiary(false);
    renderProgress();
    renderBook();
    modalBackdrop.hidden = true;
  });

  document.getElementById('btn-edit-memory').addEventListener('click', () => openEditModal());
  document.getElementById('btn-close-modal').addEventListener('click', () => { modalBackdrop.hidden = true; });
  document.getElementById('btn-save-diary').addEventListener('click', () => saveDiary(true));
  prevBtn.addEventListener('click', () => { currentSpread--; renderBook(); });
  nextBtn.addEventListener('click', () => { currentSpread++; renderBook(); });

  // Nếu đi từ URL ?stop=2 thì mở thẳng trang chứa điểm đó
  const stopParam = Number(new URLSearchParams(window.location.search).get('stop'));
  if (stopParam >= 2) {
    currentSpread = Math.floor((stopParam - 1) / 2) + (stopParam % 2 === 0 ? 1 : 0);
  }

  renderProgress();
  renderBook();
});