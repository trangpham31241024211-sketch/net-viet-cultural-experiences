document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const journeyId = Number(params.get('journey_id'));
  const loading = document.getElementById('itinerary-booking-loading');
  const errorBox = document.getElementById('itinerary-booking-error');
  const form = document.getElementById('itinerary-booking-form');
  const itemsContainer = document.getElementById('itinerary-booking-items');
  const emptyMessage = document.getElementById('itinerary-booking-empty');
  const continueButton = document.getElementById('itinerary-continue-button');
  const states = [];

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
  const normalizeDate = (value) => {
    const match = String(value ?? '').match(/^(\d{4}-\d{2}-\d{2})/);
    if (!match) return '';
    const date = match[1];
    return new Date(`${date}T00:00:00.000Z`).toISOString().slice(0, 10) === date
      ? date
      : '';
  };
  const displayDate = (value) => {
    const date = normalizeDate(value);
    if (!date) return 'Chưa có ngày trong hành trình';
    const [year, month, day] = date.split('-');
    return `${day}/${month}/${year}`;
  };
  const priceOptionLabel = (row, groupName) => {
    const label = String(row.price_label || '').trim();
    const labelNumbers = (label.match(/\d[\d.,]*/g) || [])
      .map((value) => Number(value.replace(/[^\d]/g, '')));
    const hasPriceToken =
      /(?:vnd|vnđ|đ)/i.test(label) ||
      /\d{1,3}(?:[.,]\d{3})+|\b\d{5,}\b/.test(label);
    const labelAlreadyContainsPrice =
      hasPriceToken &&
      labelNumbers.includes(Number(row.price_from)) &&
      (Number(row.price_from) === Number(row.price_to) ||
        labelNumbers.includes(Number(row.price_to)));
    if (!label || labelAlreadyContainsPrice) return priceRange(row);
    return `${label} · ${priceRange(row)}`;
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
        priceOptionLabel(row, groupName),
        row.price_id == null ? '' : String(row.price_id)
      );
      option.disabled = row.price_id == null;
      select.add(option);
    });
    if (selectedId) select.value = String(selectedId);
  }

  function getPriceRow(state, group) {
    if (group === 'single') {
      const select = state.card.querySelector('[data-single-price]');
      if (!select) return state.fixedPrice || null;
      const selectedId = select.value;
      return (state.priceRows || []).find((row) => String(row.price_id) === selectedId) || null;
    }
    const select = state.card.querySelector(`[data-${group}-price]`);
    const rows = (group === 'adult' ? state.adultPriceRows : state.childPriceRows) || [];
    return rows.find((row) => String(row.price_id) === select?.value) || null;
  }

  function renderCardTotal(state) {
    const adultQty = state.pricingMode === 'single'
      ? Number(state.journey.guests)
      : Math.max(0, Number(state.card.querySelector('[data-adult-qty]')?.value) || 0);
    const childQty = state.pricingMode === 'single'
      ? 0
      : Math.max(0, Number(state.card.querySelector('[data-child-qty]')?.value) || 0);
    const singleRow = state.pricingMode === 'single' ? getPriceRow(state, 'single') : null;
    const adultRow = state.pricingMode === 'age' ? getPriceRow(state, 'adult') : null;
    const childRow = state.pricingMode === 'age' ? getPriceRow(state, 'child') : null;
    const singleFixed = singleRow &&
      Number(singleRow.price_from) === Number(singleRow.price_to);
    const adultFixed = adultRow && Number(adultRow.price_from) === Number(adultRow.price_to);
    const childFixed = childRow && Number(childRow.price_from) === Number(childRow.price_to);
    const subtotal = state.pricingMode === 'single'
      ? (singleFixed ? adultQty * Number(singleRow.price_from) : 0)
      : (adultFixed ? adultQty * Number(adultRow.price_from) : 0) +
        (childFixed ? childQty * Number(childRow.price_from) : 0);
    const total = adultQty + childQty;
    const slot = state.selectedSlot;
    const message = state.card.querySelector('[data-card-error]');

    let validationMessage = '';
    if (!normalizeDate(state.bookingDate)) {
      validationMessage = 'Hành trình chưa có ngày hợp lệ. Hãy quay lại và cập nhật ngày đi.';
    } else if (!slot) {
      validationMessage = 'Vui lòng chọn khung giờ còn chỗ.';
    } else if (!Number.isInteger(adultQty) || !Number.isInteger(childQty)) {
      validationMessage = 'Số khách phải là số nguyên.';
    } else if (total !== Number(state.journey.guests)) {
      validationMessage = `Phân bổ đủ ${Number(state.journey.guests)} khách theo hành trình.`;
    } else if (total > Number(slot.remaining)) {
      validationMessage = `Khung giờ chỉ còn ${Number(slot.remaining) || 0} chỗ.`;
    } else if (state.pricingMode === 'single' && !singleFixed) {
      validationMessage = 'Chọn mức giá cố định cho mỗi khách.';
    } else if (state.pricingMode === 'age' && adultQty && !adultFixed) {
      validationMessage = 'Chọn mức giá cố định cho người lớn.';
    } else if (state.pricingMode === 'age' && childQty && !childFixed) {
      validationMessage = 'Chọn mức giá cố định cho trẻ em.';
    }

    message.textContent = validationMessage;
    state.card.querySelector('[data-card-total]').textContent =
      validationMessage ? 'Cần kiểm tra lựa chọn' : money(subtotal);
    state.valid = !validationMessage;
    state.totalGuests = total;
    state.subtotal = subtotal;
    renderSummary();
  }

  function renderSummary() {
    const selectedCount = states.length;
    const totalGuests = states.length ? Number(states[0].journey.guests) || 0 : 0;
    const totalAmount = states.reduce((sum, state) => sum + (state.subtotal || 0), 0);
    document.getElementById('itinerary-summary-count').textContent = String(selectedCount);
    document.getElementById('itinerary-summary-guests').textContent =
      `${totalGuests} người${selectedCount ? '' : ' (chưa chọn trải nghiệm)'}`;
    document.getElementById('itinerary-summary-total').textContent = money(totalAmount);
    emptyMessage.hidden = selectedCount > 0;
    states.forEach((state, index) => {
      state.card.querySelector('[data-card-index]').textContent =
        `TRẢI NGHIỆM ${String(index + 1).padStart(2, '0')} · ${state.stop_time || 'Chưa xếp giờ'}`;
    });
    continueButton.disabled = states.length === 0 || states.some((state) => !state.valid);
  }

  async function loadAvailability(state, preferredTime = '') {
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
    if (!normalizeDate(state.bookingDate)) {
      status.classList.add('is-error');
      status.textContent = 'Hành trình chưa có ngày hợp lệ. Hãy quay lại cập nhật lịch trình.';
      timeSelect.replaceChildren(new Option('Chưa có ngày để kiểm tra lịch', ''));
      renderCardTotal(state);
      return;
    }

    try {
      const response = await apiRequest(
        `/availability/experiences/${encodeURIComponent(state.experienceId)}?date=${encodeURIComponent(state.bookingDate)}`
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

      const preferredMinutes = (() => {
        const [hours, minutes] = String(preferredTime).slice(0, 5).split(':').map(Number);
        return Number.isInteger(hours) && Number.isInteger(minutes)
          ? hours * 60 + minutes
          : null;
      })();
      const preferred = state.availableSlots.find((slot) => {
        const start = String(slot.start_time || '').slice(0, 5);
        const end = String(slot.end_time || '').slice(0, 5);
        const closed = slot.is_closed === true || Number(slot.is_closed) === 1;
        if (closed || Number(slot.remaining) <= 0) return false;
        if (preferredTime === start || preferredTime === `${start} - ${end}`) return true;
        if (preferredMinutes === null) return false;
        const [startHour, startMinute] = start.split(':').map(Number);
        const [endHour, endMinute] = end.split(':').map(Number);
        const startValue = startHour * 60 + startMinute;
        const endValue = endHour * 60 + endMinute;
        return preferredMinutes >= startValue && preferredMinutes < endValue;
      });
      if (preferred) {
        timeSelect.value = String(preferred.schedule_id);
        state.selectedSlot = preferred;
      }

      status.textContent = state.availableSlots.length
        ? 'Lịch được tải từ hệ thống. Hãy chọn một khung giờ còn chỗ.'
        : `Quản trị viên chưa mở khung giờ có sức chứa vào ngày ${displayDate(state.bookingDate)}.`;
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

    const activeRows = rows.filter((row) => {
      const effectiveFrom = normalizeDate(row.effective_from);
      const effectiveTo = normalizeDate(row.effective_to);
      return (!effectiveFrom || !state.bookingDate || effectiveFrom <= state.bookingDate) &&
        (!effectiveTo || !state.bookingDate || effectiveTo >= state.bookingDate);
    });
    if (!activeRows.length) {
      throw new Error(`Không có mức giá áp dụng cho "${state.name}" vào ngày ${displayDate(state.bookingDate)}.`);
    }

    const allRows = activeRows.filter((row) => String(row.age_group || 'all').toLowerCase() === 'all');
    const adultRows = activeRows.filter((row) => String(row.age_group || '').toLowerCase() === 'adult');
    const childRows = activeRows.filter((row) => String(row.age_group || '').toLowerCase() === 'child');
    const priceFields = state.card.querySelector('[data-price-fields]');
    priceFields.replaceChildren();

    const appendSelect = (labelText, attribute, priceRows, selectedId, required = true) => {
      const label = document.createElement('label');
      label.textContent = labelText;
      const select = document.createElement('select');
      select.dataset[attribute] = '';
      select.required = required;
      renderPriceOptions(select, priceRows, selectedId, labelText.toLowerCase());
      select.addEventListener('change', () => renderCardTotal(state));
      label.appendChild(select);
      priceFields.appendChild(label);
      return select;
    };

    const uniqueDefault = (priceRows) => {
      const defaults = priceRows.filter((row) => Number(row.is_default) === 1 || row.is_default === true);
      return defaults.length === 1 ? defaults[0] : null;
    };

    if (allRows.length || !(adultRows.length && childRows.length)) {
      state.pricingMode = 'single';
      state.priceRows = allRows.length
        ? allRows
        : adultRows.length
          ? adultRows
          : childRows;
      const defaultRow = uniqueDefault(state.priceRows);
      if (state.priceRows.length === 1) {
        state.fixedPrice = state.priceRows[0];
        const priceInfo = document.createElement('div');
        priceInfo.className = 'itinerary-booking-fact';
        const label = document.createElement('span');
        label.textContent = 'Giá mỗi khách';
        const value = document.createElement('strong');
        value.textContent = priceRange(state.fixedPrice);
        priceInfo.append(label, value);
        priceFields.appendChild(priceInfo);
      } else {
        appendSelect(
          'Mức giá mỗi khách',
          'singlePrice',
          state.priceRows,
          defaultRow?.price_id
        );
      }
    } else {
      state.pricingMode = 'age';
      state.adultPriceRows = adultRows;
      state.childPriceRows = childRows;
      const ageHint = document.createElement('p');
      ageHint.className = 'itinerary-age-price-note';
      ageHint.textContent = `Phân bổ ${state.journey.guests} khách theo nhóm giá người lớn/trẻ em.`;
      priceFields.appendChild(ageHint);

      const adultQtyLabel = document.createElement('label');
      adultQtyLabel.textContent = 'Người lớn';
      const adultQty = document.createElement('input');
      adultQty.type = 'number';
      adultQty.min = '0';
      adultQty.max = String(state.journey.guests);
      adultQty.step = '1';
      adultQty.value = String(state.journey.guests);
      adultQty.dataset.adultQty = '';
      adultQty.addEventListener('input', () => renderCardTotal(state));
      adultQtyLabel.appendChild(adultQty);
      priceFields.appendChild(adultQtyLabel);

      const childQtyLabel = document.createElement('label');
      childQtyLabel.textContent = 'Trẻ em';
      const childQty = document.createElement('input');
      childQty.type = 'number';
      childQty.min = '0';
      childQty.max = String(state.journey.guests);
      childQty.step = '1';
      childQty.value = '0';
      childQty.dataset.childQty = '';
      childQty.addEventListener('input', () => renderCardTotal(state));
      childQtyLabel.appendChild(childQty);
      priceFields.appendChild(childQtyLabel);

      appendSelect(
        'Mức giá người lớn',
        'adultPrice',
        adultRows,
        (uniqueDefault(adultRows) || (adultRows.length === 1 ? adultRows[0] : null))?.price_id,
        false
      );
      appendSelect(
        'Mức giá trẻ em',
        'childPrice',
        childRows,
        (uniqueDefault(childRows) || (childRows.length === 1 ? childRows[0] : null))?.price_id,
        false
      );
    }
    renderCardTotal(state);
  }

  function buildCard(state) {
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
        <div class="itinerary-card-heading-content">
          <span class="itinerary-card-index" data-card-index></span>
          <h2>${escapeHtml(state.name)}</h2>
          <p>${escapeHtml(state.location)} · Giá tham khảo ${money(state.estimatedPrice)}/người</p>
        </div>
        <button class="itinerary-remove-button" type="button" data-remove-stop aria-label="Bỏ ${escapeHtml(state.name)} khỏi booking">Bỏ khỏi booking</button>
      </div>
      <div class="itinerary-card-fields">
        <div class="itinerary-booking-fact">
          <span>Ngày theo hành trình</span>
          <strong data-date>${escapeHtml(displayDate(state.bookingDate))}</strong>
        </div>
        <div class="itinerary-booking-fact">
          <span>Số khách từ hành trình</span>
          <strong data-guest-count>${Number(state.journey.guests)} người</strong>
        </div>
        <div class="itinerary-price-fields" data-price-fields></div>
        <label class="itinerary-schedule-field">Khung giờ
          <select data-schedule required disabled>
            <option value="">Đang tải khung giờ...</option>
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
    state.card.querySelector('[data-remove-stop]').addEventListener('click', () => {
      const stateIndex = states.indexOf(state);
      if (stateIndex !== -1) states.splice(stateIndex, 1);
      state.card.remove();
      renderSummary();
    });
    state.card.querySelector('[data-schedule]').addEventListener('change', (event) => {
      state.selectedSlot = state.availableSlots.find(
        (slot) => String(slot.schedule_id) === event.target.value
      ) || null;
      renderCardTotal(state);
    });
  }

  function getBookingItems() {
    return states.map((state) => {
      const adultQty = state.pricingMode === 'single'
        ? Number(state.journey.guests)
        : Number(state.card.querySelector('[data-adult-qty]').value);
      const childQty = state.pricingMode === 'single'
        ? 0
        : Number(state.card.querySelector('[data-child-qty]').value);
      const adultPrice = getPriceRow(state, state.pricingMode === 'single' ? 'single' : 'adult');
      const childPrice = state.pricingMode === 'age' && childQty > 0
        ? getPriceRow(state, 'child')
        : null;
      const totalQty = adultQty + childQty;
      const totalPrice =
        (adultQty ? adultQty * Number(adultPrice?.price_from) : 0) +
        (childQty ? childQty * Number(childPrice?.price_from) : 0);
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
          date: state.bookingDate,
          timeSlot: `${start} - ${end}`,
          scheduleId: Number(state.selectedSlot.schedule_id),
          journeyStopId: state.stopId,
          adultQty,
          childQty,
          adultPriceId: adultQty && adultPrice?.price_id != null ? Number(adultPrice.price_id) : null,
          childPriceId: childQty && childPrice?.price_id != null ? Number(childPrice.price_id) : null,
          adultPrice: adultQty ? Number(adultPrice?.price_from) : 0,
          childPrice: childQty ? Number(childPrice?.price_from) : 0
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
    const journeyStart = normalizeDate(journey.start_date);
    const journeyEnd = normalizeDate(journey.end_date);
    const journeyGuests = Number(journey.guests);
    if (!journeyStart || !journeyEnd || !Number.isSafeInteger(journeyGuests) || journeyGuests <= 0) {
      throw new Error('Ngày đi, ngày về hoặc số khách trong hành trình không hợp lệ.');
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
      const bookingDate = stop.experience_date == null || stop.experience_date === ''
        ? journeyStart
        : normalizeDate(stop.experience_date);
      if (!bookingDate || bookingDate < journeyStart || bookingDate > journeyEnd) {
        throw new Error(`Ngày của điểm dừng "${stop.title}" không nằm trong khoảng ngày của hành trình.`);
      }
      return {
        stopId,
        experienceId,
        name: stop.title,
        location: stop.description,
          experience_date: stop.experience_date,
        stop_time: stop.stop_time,
        estimatedPrice: Number(stop.estimated_unit_price) || 0,
          bookingDate,
        journey: {
          title: journey.title,
          destination: journey.destination,
            start_date: journeyStart,
            guests: journeyGuests
        }
      };
    });

    document.getElementById('itinerary-title').textContent = `Đặt hành trình: ${journey.title}`;
    document.getElementById('itinerary-summary-title').textContent =
      `${journey.destination} · ${stops.length} trải nghiệm`;

    stops.forEach((stop, index) => {
      const state = { ...stop, availabilityRequestId: 0 };
      states.push(state);
      buildCard(state);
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
