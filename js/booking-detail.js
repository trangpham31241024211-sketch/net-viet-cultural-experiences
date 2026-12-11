document.addEventListener('DOMContentLoaded', async function () {
  'use strict';
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get('id');
  const selectedExp =
    typeof getProductById === 'function'
      ? getProductById(idParam)
      : (typeof products !== 'undefined'
          ? products.find(item => String(item.id) === String(idParam))
          : null);
  const dateInput = document.getElementById('bookingDate');
  const timeSelect = document.getElementById('bookingTimeSlot');
  const priceContainer = document.getElementById('priceOptionsContainer');
  const summaryLines = document.getElementById('summaryPriceLines');
  const banner = document.getElementById('slotAvailabilityBanner');
  const bookNowBtn = document.getElementById('bookNowBtn');
  const addToCartBtn = document.getElementById('addToCartBookingBtn');
  let prices = [];
  let schedules = [];
  let quantities = {};
  let currentSchedule = null;
  let pageReady = false;
  function formatVnd(value) {
    return Number(value || 0).toLocaleString('vi-VN') + 'đ';
  }
  function formatDate(value) {
    if (!value) return '--/--/----';
    const parts = value.split('-');
    return parts.length === 3
      ? `${parts[2]}/${parts[1]}/${parts[0]}`
      : value;
  }
  function localToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }
  function setBanner(message, isError = false) {
    if (!banner) return;
    banner.replaceChildren();
    const icon = document.createElement('i');
    icon.className = isError
      ? 'fa-solid fa-circle-exclamation'
      : 'fa-solid fa-circle-info';
    const text = document.createElement('span');
    text.textContent = message;
    banner.append(icon, text);
  }
  function normalizeText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
  function populateExperienceDetails() {
    if (!selectedExp) return;
    document.title = `Đặt trải nghiệm - ${selectedExp.name} - Nét Việt`;
    const breadcrumb = document.getElementById('breadcrumbExpLink');
    if (breadcrumb) {
      breadcrumb.textContent = selectedExp.name;
      breadcrumb.href = `product-detail.html?id=${selectedExp.id}`;
    }
    const mainImage = document.getElementById('expMainImg');
    if (mainImage) {
      mainImage.src = selectedExp.image || '';
      mainImage.alt = selectedExp.name || '';
    }
    const thumbImage = document.getElementById('summaryThumbImg');
    if (thumbImage) {
      thumbImage.src = selectedExp.image || '';
      thumbImage.alt = selectedExp.name || '';
    }
    const category = (selectedExp.categoryName || 'TRẢI NGHIỆM').toUpperCase();
    setText('expCategoryBadge', category);
    setText('summaryCatLabel', category);
    setText('expTitleHeading', selectedExp.name || 'Trải nghiệm');
    setText('summaryExpTitle', selectedExp.name || 'Trải nghiệm');
    setText('summaryExpLoc', selectedExp.location || 'Việt Nam');
    setText('meetingPointText', selectedExp.location || 'Điểm hẹn theo hướng dẫn');
    const locationElement = document.getElementById('expLocationText');
    if (locationElement) {
      locationElement.replaceChildren();
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-location-dot';
      locationElement.append(icon, document.createTextNode(' ' + (selectedExp.location || 'Việt Nam')));
    }
    const durationElement = document.getElementById('expDurationText');
    if (durationElement) {
      durationElement.replaceChildren();
      const icon = document.createElement('i');
      icon.className = 'fa-regular fa-clock';
      durationElement.append(icon, document.createTextNode(' ' + (selectedExp.duration || 'Theo chương trình')));
    }
    const ratingElement = document.getElementById('expRatingText');
    if (ratingElement) {
      ratingElement.replaceChildren();
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-star';
      ratingElement.append(icon, document.createTextNode(' ' + (selectedExp.rating || 'Chưa có đánh giá') + (selectedExp.rating ? '/5' : '')));
    }
  }
  function isPriceEffective(price) {
    const today = localToday();
    const from = price.effective_from
      ? String(price.effective_from).slice(0, 10)
      : '';
    const to = price.effective_to
      ? String(price.effective_to).slice(0, 10)
      : '';
    if (from && today < from) return false;
    if (to && today > to) return false;
    return true;
  }
  function getFixedPrices(rows) {
    if (!Array.isArray(rows)) return [];
    return rows.filter(price => {
      const from = Number(price.price_from);
      const to = Number(price.price_to);
      return Number.isInteger(Number(price.price_id))
        && Number(price.price_id) > 0
        && Number.isFinite(from)
        && Number.isFinite(to)
        && from === to
        && from >= 0
        && isPriceEffective(price);
    });
  }
  function renderPriceOptions() {
    if (!priceContainer) return;
    priceContainer.replaceChildren();
    if (!prices.length) {
      const message = document.createElement('p');
      message.textContent = 'Hiện chưa có mức giá cố định phù hợp để đặt trực tuyến cho trải nghiệm này.';
      priceContainer.appendChild(message);
      return;
    }
    prices.forEach(price => {
      const priceId = String(price.price_id);
      const row = document.createElement('div');
      row.className = 'guest-row';
      const info = document.createElement('div');
      info.className = 'guest-info-left';
      const iconBox = document.createElement('span');
      iconBox.className = 'guest-icon-box';
      const icon = document.createElement('i');
      icon.className = normalizeText(price.age_group).includes('child')
        || normalizeText(price.age_group).includes('tre em')
          ? 'fa-solid fa-child-reaching'
          : 'fa-regular fa-user';
      iconBox.appendChild(icon);
      const detail = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'guest-type-title';
      title.textContent = price.price_label || 'Vé trải nghiệm';
      const subtitle = document.createElement('div');
      subtitle.className = 'guest-type-age';
      subtitle.textContent = price.age_group || price.price_note || '';
      detail.append(title, subtitle);
      info.append(iconBox, detail);
      const controls = document.createElement('div');
      controls.className = 'guest-controls-right';
      const unitPrice = document.createElement('span');
      unitPrice.className = 'guest-unit-price';
      unitPrice.textContent = formatVnd(price.price_from) + '/' + (price.price_unit || 'người');
      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'qty-btn';
      minus.textContent = '-';
      minus.setAttribute('aria-label', 'Giảm số lượng ' + (price.price_label || 'vé'));
      const quantity = document.createElement('span');
      quantity.className = 'qty-value';
      quantity.id = `priceQty_${priceId}`;
      quantity.textContent = String(quantities[priceId] || 0);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.className = 'qty-btn';
      plus.textContent = '+';
      plus.setAttribute('aria-label', 'Tăng số lượng ' + (price.price_label || 'vé'));
      minus.addEventListener('click', () => {
        quantities[priceId] = Math.max(0, (quantities[priceId] || 0) - 1);
        quantity.textContent = String(quantities[priceId]);
        updateSummary();
      });
      plus.addEventListener('click', () => {
        const total = getTotalQuantity();
        if (total >= 100) {
          alert('Tổng số lượng vé tối đa là 100.');
          return;
        }
        quantities[priceId] = (quantities[priceId] || 0) + 1;
        quantity.textContent = String(quantities[priceId]);
        updateSummary();
      });
      stepper.append(minus, quantity, plus);
      controls.append(unitPrice, stepper);
      row.append(info, controls);
      priceContainer.appendChild(row);
    });
  }
  function getTotalQuantity() {
    return Object.values(quantities).reduce(
      (sum, value) => sum + (Number(value) || 0),
      0
    );
  }
  function getSelectedPriceLines() {
    return prices
      .filter(price => Number(quantities[String(price.price_id)] || 0) > 0)
      .map(price => ({
        price,
        quantity: Number(quantities[String(price.price_id)])
      }));
  }
  function renderSummaryLines() {
    if (!summaryLines) return;
    summaryLines.replaceChildren();
    const selected = getSelectedPriceLines();
    if (!selected.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Chưa có lựa chọn vé.';
      summaryLines.appendChild(empty);
      return;
    }
    selected.forEach(({ price, quantity }) => {
      const line = document.createElement('div');
      line.className = 'summary-bill-line';
      const label = document.createElement('span');
      label.textContent = `${price.price_label || 'Vé trải nghiệm'} (${formatVnd(price.price_from)} × ${quantity})`;
      const amount = document.createElement('span');
      amount.textContent = formatVnd(Number(price.price_from) * quantity);
      line.append(label, amount);
      summaryLines.appendChild(line);
    });
  }
  function updateSummary() {
    const selected = getSelectedPriceLines();
    const totalQuantity = getTotalQuantity();
    renderSummaryLines();
    setText(
      'summaryDateVal',
      formatDate(dateInput ? dateInput.value : '')
    );
    setText(
      'summaryTimeVal',
      currentSchedule
        ? `${currentSchedule.start_time || ''}${currentSchedule.end_time ? ' - ' + currentSchedule.end_time : ''}`
        : 'Chưa chọn lịch'
    );
    setText(
      'summaryGuestsVal',
      totalQuantity > 0 ? `${totalQuantity} vé` : 'Chưa chọn vé'
    );
    const total = selected.reduce(
      (sum, item) => sum + Number(item.price.price_from) * item.quantity,
      0
    );
    setText('summaryGrandTotal', formatVnd(total));
  }
  function parseTime(value) {
    if (!value) return '';
    return String(value).slice(0, 5);
  }
  function renderSchedules() {
    if (!timeSelect) return;
    timeSelect.replaceChildren();
    if (!schedules.length) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'Chưa có lịch hoạt động';
      timeSelect.appendChild(option);
      timeSelect.disabled = true;
      currentSchedule = null;
      return;
    }
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Chọn lịch hoạt động';
    timeSelect.appendChild(placeholder);
    schedules.forEach(schedule => {
      const option = document.createElement('option');
      option.value = String(schedule.schedule_id);
      const start = parseTime(schedule.start_time);
      const end = parseTime(schedule.end_time);
      const time = start && end ? `${start} - ${end}` : 'Theo lịch hoạt động';
      option.textContent = schedule.schedule_note
        ? `${time} — ${schedule.schedule_note}`
        : time;
      timeSelect.appendChild(option);
    });
    timeSelect.disabled = false;
    currentSchedule = null;
  }
  function isDateAllowed(schedule, dateValue) {
    if (!schedule || !dateValue) return false;
    const operating = normalizeText(schedule.operating_days);
    const date = new Date(`${dateValue}T12:00:00`);
    if (Number.isNaN(date.getTime())) return false;
    const day = date.getDay();
    if (operating === 'hang ngay') return true;
    if (operating.includes('hang ngay tru thu ba')) {
      return day !== 2;
    }
    const dayNames = {
      'thu hai': 1,
      'thu ba': 2,
      'thu tu': 3,
      'thu nam': 4,
      'thu sau': 5,
      'thu bay': 6,
      'chu nhat': 0
    };
    const operatingDayNames = operating
      .split(/[,;|/]+/)
      .map(name => name.trim());
    const allowedDays = operatingDayNames
      .map(name => dayNames[name])
      .filter(number => Number.isInteger(number));
    if (allowedDays.length) {
      return allowedDays.includes(day);
    }
    return false;
  }
  function validateSelection() {
    if (!selectedExp) {
      alert('Không tìm thấy trải nghiệm. Vui lòng quay lại trang chi tiết và chọn lại.');
      return false;
    }
    if (!pageReady) {
      alert('Dữ liệu đặt chỗ chưa tải xong. Vui lòng thử lại.');
      return false;
    }
    if (!currentSchedule) {
      alert('Vui lòng chọn lịch hoạt động.');
      timeSelect?.focus();
      return false;
    }
    if (!dateInput || !dateInput.value) {
      alert('Vui lòng chọn ngày tham gia.');
      dateInput?.focus();
      return false;
    }
    if (dateInput.value < localToday()) {
      alert('Ngày tham gia không được ở trong quá khứ.');
      dateInput.focus();
      return false;
    }
    if (!isDateAllowed(currentSchedule, dateInput.value)) {
      alert('Ngày bạn chọn không nằm trong lịch hoạt động của trải nghiệm. Vui lòng chọn ngày khác.');
      dateInput.focus();
      return false;
    }
    if (!getTotalQuantity()) {
      alert('Vui lòng chọn ít nhất một vé.');
      return false;
    }
    if (typeof addToCart !== 'function') {
      alert('Chức năng giỏ hàng chưa sẵn sàng. Vui lòng tải lại trang.');
      return false;
    }
    return true;
  }
  function addSelectedTicketsToCart() {
    const selected = getSelectedPriceLines();
    const date = dateInput.value;
    selected.forEach(({ price, quantity }) => {
      const startTime = parseTime(currentSchedule.start_time);
      const endTime = parseTime(currentSchedule.end_time);
      const timeSlot = startTime && endTime
        ? `${startTime} - ${endTime}`
        : 'Theo lịch hoạt động';
      addToCart(selectedExp.id, quantity, {
        price: Number(price.price_from),
        bookingMeta: {
          priceId: Number(price.price_id),
          scheduleId: Number(currentSchedule.schedule_id),
          date,
          timeSlot,
          priceLabel: price.price_label || 'Vé trải nghiệm',
          ageGroup: price.age_group || '',
          startTime,
          endTime
        }
      });
    });
    return {
      totalQuantity: getTotalQuantity(),
      totalAmount: selected.reduce(
        (sum, item) => sum + Number(item.price.price_from) * item.quantity,
        0
      )
    };
  }
  async function loadBookingData() {
    if (!selectedExp) {
      setBanner('Không tìm thấy trải nghiệm cần đặt.', true);
      if (priceContainer) {
        priceContainer.textContent = 'Không tìm thấy trải nghiệm.';
      }
      return;
    }
    if (typeof apiRequest !== 'function') {
      setBanner('Không kết nối được API. Vui lòng tải lại trang.', true);
      return;
    }
    populateExperienceDetails();
    if (dateInput) {
      dateInput.min = localToday();
    }
    try {
      const experienceId = encodeURIComponent(selectedExp.id);
      const [pricingResponse, scheduleResponse] = await Promise.all([
        apiRequest(`/pricing/${experienceId}`),
        apiRequest(`/schedules/${experienceId}`)
      ]);
      prices = getFixedPrices(pricingResponse.data);
      schedules = Array.isArray(scheduleResponse.data)
        ? scheduleResponse.data.filter(item =>
            Number.isInteger(Number(item.schedule_id)) &&
            Number(item.schedule_id) > 0
          )
        : [];
      prices.forEach(price => {
        quantities[String(price.price_id)] = 0;
      });
      renderPriceOptions();
      renderSchedules();
      if (!prices.length) {
        setBanner('Trải nghiệm hiện chưa có mức giá cố định để đặt trực tuyến.', true);
      } else if (!schedules.length) {
        setBanner('Trải nghiệm hiện chưa có lịch hoạt động được cấu hình.', true);
      } else {
        setBanner('Vui lòng chọn ngày, lịch hoạt động và số lượng vé.');
      }
      pageReady = prices.length > 0 && schedules.length > 0;
      updateSummary();
    } catch (error) {
      console.error('Không thể tải dữ liệu đặt chỗ:', error);
      setBanner(error.message || 'Không thể tải bảng giá và lịch hoạt động.', true);
      if (priceContainer) {
        priceContainer.textContent = 'Không tải được bảng giá. Vui lòng tải lại trang.';
      }
      if (timeSelect) {
        timeSelect.disabled = true;
        timeSelect.innerHTML = '<option value="">Không tải được lịch hoạt động</option>';
      }
    }
  }
  if (timeSelect) {
    timeSelect.addEventListener('change', function () {
      const scheduleId = Number(timeSelect.value);
      currentSchedule = schedules.find(
        item => Number(item.schedule_id) === scheduleId
      ) || null;
      updateSummary();
      if (currentSchedule && dateInput?.value) {
        if (!isDateAllowed(currentSchedule, dateInput.value)) {
          setBanner('Ngày đã chọn không phù hợp với lịch hoạt động này. Vui lòng đổi ngày.', true);
        } else {
          setBanner('Ngày tham gia phù hợp với lịch hoạt động đã chọn.');
        }
      }
    });
  }
  if (dateInput) {
    dateInput.addEventListener('change', function () {
      updateSummary();
      if (!dateInput.value) {
        setBanner('Vui lòng chọn ngày tham gia.');
        return;
      }
      if (dateInput.value < localToday()) {
        setBanner('Ngày tham gia không được ở trong quá khứ.', true);
        return;
      }
      if (currentSchedule && !isDateAllowed(currentSchedule, dateInput.value)) {
        setBanner('Ngày đã chọn không nằm trong lịch hoạt động. Vui lòng chọn ngày khác.', true);
      } else if (currentSchedule) {
        setBanner('Ngày tham gia phù hợp với lịch hoạt động đã chọn.');
      }
    });
  }
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', function () {
      if (!validateSelection()) return;
      const result = addSelectedTicketsToCart();
      alert(
        `Đã thêm ${result.totalQuantity} vé vào giỏ hàng.\n` +
        `Tạm tính: ${formatVnd(result.totalAmount)}`
      );
    });
  }
  if (bookNowBtn) {
    bookNowBtn.addEventListener('click', function () {
      if (!validateSelection()) return;
      addSelectedTicketsToCart();
      window.location.href = 'cart.html';
    });
  }
  await loadBookingData();
});

