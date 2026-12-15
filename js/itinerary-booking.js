document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const journeyId = Number(params.get('journey_id'));
  const loading = document.getElementById('itinerary-booking-loading');
  const errorBox = document.getElementById('itinerary-booking-error');
  const form = document.getElementById('itinerary-booking-form');
  const itemsContainer = document.getElementById('itinerary-booking-items');
  const continueButton = document.getElementById('itinerary-continue-button');
  const states = [];
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const todayIso = today.toISOString().slice(0, 10);

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
  const money = (value) => `${Number(value || 0).toLocaleString('vi-VN')}đ`;
  const priceRange = (row) => {
    const from = Number(row.price_from);
    const to = Number(row.price_to);
    return from === to ? money(from) : `${money(from)}–${money(to)}`;
  };
  const setError = (message) => {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  };

  function renderPriceOptions(select, rows, selectedId, groupName) {
    select.replaceChildren();
    const placeholder = new Option(
      rows.length ? `Chọn mức giá ${groupName}` : `Chưa có giá ${groupName}`,
      ''
    );
    select.add(placeholder);
    rows.forEach((row) => {
      const option = new Option(
        `${row.price_label || groupName} - ${priceRange(row)}`,
        row.price_id == null ? '' : String(row.price_id)
      );
      option.disabled = row.price_id == null;
      select.add(option);
    });
    if (selectedId) select.value = String(selectedId);
  }

  function getPriceRow(state, group) {
    const select = state.card.querySelector(`[data-${group}-price]`);
    const rows = (group === 'adult' ? state.adultPriceRows : state.childPriceRows) || [];
    return rows.find((row) => String(row.price_id) === select.value) || null;
  }

  function renderCardTotal(state) {
    const adultQty = Math.max(0, Number(state.card.querySelector('[data-adult-qty]').value) || 0);
    const childQty = Math.max(0, Number(state.card.querySelector('[data-child-qty]').value) || 0);
    const adultRow = getPriceRow(state, 'adult');
    const childRow = getPriceRow(state, 'child');
    const adultFixed = adultRow && Number(adultRow.price_from) === Number(adultRow.price_to);
    const childFixed = childRow && Number(childRow.price_from) === Number(childRow.price_to);
    const subtotal = (adultFixed ? adultQty * Number(adultRow.price_from) : 0) +
      (childFixed ? childQty * Number(childRow.price_from) : 0);
    const total = adultQty + childQty;
    const slot = state.selectedSlot;
    const message = state.card.querySelector('[data-card-error]');

    let validationMessage = '';
    if (!state.card.querySelector('[data-date]').value) {
      validationMessage = 'Vui lòng chọn ngày tham gia.';
    } else if (!slot) {
      validationMessage = 'Vui lòng chọn khung giờ còn chỗ.';
    } else if (!total) {
      validationMessage = 'Chọn ít nhất một khách cho trải nghiệm này.';
    } else if (total > Number(slot.remaining)) {
      validationMessage = `Khung giờ chỉ còn ${Number(slot.remaining) || 0} chỗ.`;
    } else if (adultQty && !adultFixed) {
      validationMessage = 'Chọn mức giá cố định cho người lớn.';
    } else if (childQty && !childFixed) {
      validationMessage = 'Chọn mức giá cố định cho trẻ em.';
    }

    message.textContent = validationMessage;
    state.card.querySelector('[data-card-total]').textContent =
      validationMessage && (adultQty || childQty) ? 'Cần kiểm tra lựa chọn' : money(subtotal);
    state.valid = !validationMessage;
    state.totalGuests = total;
    state.subtotal = subtotal;
    renderSummary();
  }

  function renderSummary() {
    const selectedCount = states.length;
    const totalGuests = states.reduce((sum, state) => sum + (state.totalGuests || 0), 0);
    const totalAmount = states.reduce((sum, state) => sum + (state.subtotal || 0), 0);
    document.getElementById('itinerary-summary-count').textContent = String(selectedCount);
    document.getElementById('itinerary-summary-guests').textContent = `${totalGuests} người`;
    document.getElementById('itinerary-summary-total').textContent = money(totalAmount);
    continueButton.disabled = states.length === 0 || states.some((state) => !state.valid);
  }

  async function loadAvailability(state, preferredTime = '') {
    const dateInput = state.card.querySelector('[data-date]');
    const timeSelect = state.card.querySelector('[data-schedule]');
    const status = state.card.querySelector('[data-card-status]');
    const requestId = (state.availabilityRequestId || 0) + 1;
    state.availabilityRequestId = requestId;
    state.selectedSlot = null;
    state.availableSlots = [];
    timeSelect.replaceChildren(new Option('Đang tải khung giờ...', ''));
    timeSelect.disabled = true;
    status.classList.remove('is-error');
    status.textContent = 'Đang kiểm tra lịch và số chỗ...';
    renderCardTotal(state);

    try {
      const response = await apiRequest(
        `/availability/experiences/${encodeURIComponent(state.experienceId)}?date=${encodeURIComponent(dateInput.value)}`
      );
      if (state.availabilityRequestId !== requestId) return;
      if (!Array.isArray(response?.data)) {
        throw new Error('Dữ liệu lịch tổ chức không đúng định dạng.');
      }

      state.availableSlots = response.data;
      timeSelect.replaceChildren(new Option('Chọn khung giờ', ''));
      state.availableSlots.forEach((slot) => {
        const remaining = Number(slot.remaining) || 0;
        const closed = slot.is_closed === true || Number(slot.is_closed) === 1;
        const start = String(slot.start_time || '').slice(0, 5);
        const end = String(slot.end_time || '').slice(0, 5);
        const option = new Option(
          `${start} - ${end} · ${closed ? 'Đã đóng' : `còn ${remaining} chỗ`}`,
          String(slot.schedule_id)
        );
        option.disabled = closed || remaining <= 0;
        timeSelect.add(option);
      });
      timeSelect.disabled = state.availableSlots.length === 0;

      const preferred = state.availableSlots.find((slot) => {
        const start = String(slot.start_time || '').slice(0, 5);
        const end = String(slot.end_time || '').slice(0, 5);
        return preferredTime === start || preferredTime === `${start} - ${end}`;
      });
      if (preferred && Number(preferred.remaining) > 0 &&
          preferred.is_closed !== true && Number(preferred.is_closed) !== 1) {
        timeSelect.value = String(preferred.schedule_id);
        state.selectedSlot = preferred;
      }

      status.textContent = state.availableSlots.length
        ? 'Lịch được tải từ hệ thống. Hãy chọn một khung giờ còn chỗ.'
        : 'Ngày này chưa có khung giờ nhận đặt chỗ.';
      renderCardTotal(state);
    } catch (error) {
      if (state.availabilityRequestId !== requestId) return;
      status.classList.add('is-error');
      status.textContent = error.message || 'Không tải được lịch tổ chức.';
      timeSelect.replaceChildren(new Option('Không tải được khung giờ', ''));
      renderCardTotal(state);
    }
  }

  async function loadPricing(state) {
    const response = await apiRequest(`/pricing/${encodeURIComponent(state.experienceId)}`);
    const rows = Array.isArray(response?.data) ? response.data : [];
    if (!rows.length) throw new Error(`Chưa có bảng giá cho "${state.name}".`);

    const allRows = rows.filter((row) => String(row.age_group || 'all').toLowerCase() === 'all');
    const adultRows = rows.filter((row) => String(row.age_group || '').toLowerCase() === 'adult');
    const childRows = rows.filter((row) => String(row.age_group || '').toLowerCase() === 'child');
    state.adultPriceRows = adultRows.length ? adultRows : allRows;
    state.childPriceRows = childRows.length ? childRows : allRows;

    const adultDefault = state.adultPriceRows.length === 1 ? state.adultPriceRows[0] : null;
    const childDefault = state.childPriceRows.length === 1 ? state.childPriceRows[0] : null;
    renderPriceOptions(
      state.card.querySelector('[data-adult-price]'),
      state.adultPriceRows,
      adultDefault?.price_id,
      'người lớn'
    );
    renderPriceOptions(
      state.card.querySelector('[data-child-price]'),
      state.childPriceRows,
      childDefault?.price_id,
      'trẻ em'
    );
  }

  function buildCard(state, index) {
    const product = typeof getProductById === 'function'
      ? getProductById(state.experienceId)
      : null;
    state.name = state.name || product?.name || `Trải nghiệm #${state.experienceId}`;
    state.location = state.location || product?.location || state.journey.destination || 'Việt Nam';
    state.image = product?.image || 'images/about-hero.jpg';
    state.card = document.createElement('article');
    state.card.className = 'itinerary-booking-card';
    state.card.innerHTML = `
      <div class="itinerary-card-heading">
        <img class="itinerary-card-image" src="${escapeHtml(state.image)}" alt="">
        <div>
          <span class="itinerary-card-index">TRẢI NGHIỆM ${String(index + 1).padStart(2, '0')} · ${escapeHtml(state.stop_time || 'Chưa xếp giờ')}</span>
          <h2>${escapeHtml(state.name)}</h2>
          <p>${escapeHtml(state.location)} · Giá tham khảo ${money(state.estimatedPrice)}/người</p>
        </div>
      </div>
      <div class="itinerary-card-fields">
        <label>Ngày tham gia
          <input type="date" data-date min="${todayIso}" max="${escapeHtml(state.journey.end_date)}" value="${escapeHtml(state.experience_date || state.journey.start_date)}" required>
        </label>
        <label>Khung giờ
          <select data-schedule required disabled>
            <option value="">Đang tải khung giờ...</option>
          </select>
        </label>
        <label>Người lớn
          <input type="number" data-adult-qty min="0" step="1" value="${state.journey.guests}" inputmode="numeric">
        </label>
        <label>Mức giá người lớn
          <select data-adult-price required>
            <option value="">Đang tải giá...</option>
          </select>
        </label>
        <label>Trẻ em
          <input type="number" data-child-qty min="0" step="1" value="0" inputmode="numeric">
        </label>
        <label>Mức giá trẻ em
          <select data-child-price>
            <option value="">Đang tải giá...</option>
          </select>
        </label>
      </div>
      <p class="itinerary-card-status" data-card-status role="status"></p>
      <p class="itinerary-card-error" data-card-error aria-live="polite"></p>
      <div class="itinerary-card-total">
        <span>Thành tiền trải nghiệm</span>
        <strong data-card-total>Đang tính...</strong>
      </div>
    `;
    itemsContainer.appendChild(state.card);
    state.card.querySelector('[data-date]').addEventListener('change', () => {
      void loadAvailability(state);
    });
    state.card.querySelector('[data-schedule]').addEventListener('change', (event) => {
      state.selectedSlot = state.availableSlots.find(
        (slot) => String(slot.schedule_id) === event.target.value
      ) || null;
      renderCardTotal(state);
    });
    state.card.querySelectorAll('[data-adult-qty], [data-child-qty], [data-adult-price], [data-child-price]')
      .forEach((field) => {
        field.addEventListener('input', () => renderCardTotal(state));
        field.addEventListener('change', () => renderCardTotal(state));
      });
  }

  function getBookingItems() {
    return states.map((state) => {
      const adultQty = Math.max(0, Number(state.card.querySelector('[data-adult-qty]').value) || 0);
      const childQty = Math.max(0, Number(state.card.querySelector('[data-child-qty]').value) || 0);
      const adultPrice = getPriceRow(state, 'adult');
      const childPrice = getPriceRow(state, 'child');
      const totalQty = adultQty + childQty;
      const totalPrice =
        (adultQty ? adultQty * Number(adultPrice.price_from) : 0) +
        (childQty ? childQty * Number(childPrice.price_from) : 0);
      const start = String(state.selectedSlot.start_time || '').slice(0, 5);
      const end = String(state.selectedSlot.end_time || '').slice(0, 5);

      return {
        id: state.experienceId,
        name: state.name,
        image: state.image,
        location: state.location,
        price: totalPrice / totalQty,
        quantity: totalQty,
        selected: true,
        bookingMeta: {
          date: state.card.querySelector('[data-date]').value,
          timeSlot: `${start} - ${end}`,
          scheduleId: Number(state.selectedSlot.schedule_id),
          journeyStopId: state.stopId,
          adultQty,
          childQty,
          adultPriceId: adultQty ? Number(adultPrice.price_id) : null,
          childPriceId: childQty ? Number(childPrice.price_id) : null,
          adultPrice: adultQty ? Number(adultPrice.price_from) : 0,
          childPrice: childQty ? Number(childPrice.price_from) : 0
        }
      };
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    setError('');
    states.forEach(renderCardTotal);
    if (states.some((state) => !state.valid)) {
      const firstInvalid = states.find((state) => !state.valid);
      firstInvalid.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    try {
      const draft = {
        journeyId,
        title: states[0]?.journey.title || 'Hành trình Nét Việt',
        items: getBookingItems()
      };
      localStorage.setItem('netviet_journey_booking_draft', JSON.stringify(draft));
      window.location.href = `payment.html?source=journey&journey_id=${encodeURIComponent(journeyId)}`;
    } catch (error) {
      setError(error.message || 'Không thể lưu thông tin booking. Vui lòng thử lại.');
    }
  });

  async function initialize() {
    if (!Number.isSafeInteger(journeyId) || journeyId <= 0) {
      throw new Error('Thiếu hoặc sai mã hành trình.');
    }
    if (!localStorage.getItem('netviet_token')) {
      window.location.href = `account.html?return=${encodeURIComponent(`itinerary-booking.html?journey_id=${journeyId}`)}`;
      return;
    }

    const response = await apiRequest(`/my-journeys/${journeyId}`);
    const journey = response?.data;
    if (!journey || !Array.isArray(journey.stops) || !journey.stops.length) {
      throw new Error('Hành trình không có trải nghiệm để đặt.');
    }
    const stops = journey.stops.map((stop) => {
      const experienceId = Number(stop.experience_id);
      if (!Number.isSafeInteger(experienceId) || experienceId <= 0) {
        throw new Error(`Điểm dừng "${stop.title}" chưa liên kết với trải nghiệm hợp lệ.`);
      }
      const stopId = Number(stop.stop_id);
      if (!Number.isSafeInteger(stopId) || stopId <= 0) {
        throw new Error(`Điểm dừng "${stop.title}" chưa có mã hợp lệ.`);
      }
      return {
        stopId,
        experienceId,
        name: stop.title,
        location: stop.description,
        experience_date: stop.experience_date,
        stop_time: stop.stop_time,
        estimatedPrice: Number(stop.estimated_unit_price) || 0,
        journey: {
          title: journey.title,
          destination: journey.destination,
          start_date: journey.start_date,
          guests: Math.max(1, Number(journey.guests) || 1)
        }
      };
    });

    document.getElementById('itinerary-title').textContent = `Đặt hành trình: ${journey.title}`;
    document.getElementById('itinerary-summary-title').textContent =
      `${journey.destination} · ${stops.length} trải nghiệm`;

    stops.forEach((stop, index) => {
      const state = { ...stop, availabilityRequestId: 0 };
      states.push(state);
      buildCard(state, index);
    });
    loading.hidden = true;
    form.hidden = false;

    await Promise.all(states.map(async (state) => {
      await loadPricing(state);
      await loadAvailability(state, state.stop_time || '');
      renderCardTotal(state);
    }));
    renderSummary();
  }

  initialize().catch((error) => {
    loading.hidden = true;
    setError(error.message || 'Không thể tải hành trình để đặt chỗ.');
  });
});
