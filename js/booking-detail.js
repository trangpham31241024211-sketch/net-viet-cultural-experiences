document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(window.location.search);
  let journeyBookingContext = null;
  try {
    journeyBookingContext = JSON.parse(
      sessionStorage.getItem('netviet_journey_booking_context') || 'null'
    );
    sessionStorage.removeItem('netviet_journey_booking_context');
  } catch (_) {}

  let savedDraft = null;
  try {
    savedDraft = JSON.parse(localStorage.getItem('netviet_booking_draft') || 'null');
  } catch (_) {}

  const isCartBooking = params.get('from') === 'cart';
  const draftExperienceId = savedDraft?.experienceId ?? savedDraft?.productId;
  const idParam =
    params.get('id') ||
    (!isCartBooking ? journeyBookingContext?.experienceId : '') ||
    (!isCartBooking && draftExperienceId != null
      ? String(draftExperienceId)
      : '');

  const cartItem =
    isCartBooking && idParam && typeof getCart === 'function'
      ? getCart().find((item) => String(item.id) === String(idParam)) || null
      : null;

  if (cartItem) {
    const meta = cartItem.bookingMeta || {};
    const isScheduled = hasValidSchedule(cartItem);
    const cartChildQty = Math.max(0, Number(meta.childQty) || 0);

    savedDraft = {
      ...meta,
      experienceId: cartItem.id,
      date: isScheduled ? meta.date : '',
      timeSlot: isScheduled ? meta.timeSlot : '',
      scheduleId: isScheduled ? meta.scheduleId : '',
      adultQty: Math.max(0, (Number(cartItem.quantity) || 1) - cartChildQty),
      childQty: cartChildQty
    };
  }

  const effectiveDraftExperienceId =
    savedDraft?.experienceId ?? savedDraft?.productId;
  const draftMatchesExperience =
    Boolean(savedDraft && effectiveDraftExperienceId != null && idParam) &&
    String(effectiveDraftExperienceId) === String(idParam);

  const scheduleIdParam =
    params.get('schedule_id') ||
    (draftMatchesExperience ? String(savedDraft.scheduleId || '') : '');
  const dateParam =
    params.get('date') ||
    (cartItem && draftMatchesExperience ? String(savedDraft.date || '') : '') ||
    journeyBookingContext?.date ||
    (draftMatchesExperience ? String(savedDraft.date || '') : '');
  const timeParam =
    params.get('time') ||
    (cartItem && draftMatchesExperience ? String(savedDraft.timeSlot || '') : '') ||
    journeyBookingContext?.time ||
    (draftMatchesExperience ? String(savedDraft.timeSlot || '') : '');
  const paymentBookingId = params.get('booking_id');
  const titleParam = params.get('title') || journeyBookingContext?.title;
  const journeyIdParam =
    params.get('journey_id') || journeyBookingContext?.journeyId;

  let selectedExp =
    (idParam && typeof getProductById === 'function' && getProductById(idParam)) ||
    (idParam && typeof products !== 'undefined'
      ? products.find(function (item) { return String(item.id) === String(idParam); })
      : null) ||
    null;

  if (!paymentBookingId && (!idParam || !selectedExp)) {
    const pageTitle = document.getElementById('booking-page-title');
    const pageSubtitle = document.querySelector('.booking-page-subtitle');
    const bookingGrid = document.querySelector('.booking-grid');
    const breadcrumbLink = document.getElementById('breadcrumbExpLink');
    const main = document.querySelector('.booking-main-wrap');

    if (pageTitle) pageTitle.textContent = 'Không xác định được trải nghiệm';
    if (pageSubtitle) {
      pageSubtitle.textContent = 'Vui lòng quay lại danh sách và chọn trải nghiệm cần đặt.';
    }
    if (bookingGrid) {
      bookingGrid.hidden = true;
      bookingGrid.style.display = 'none';
    }
    if (breadcrumbLink) {
      breadcrumbLink.textContent = 'Đặt trải nghiệm';
      breadcrumbLink.href = 'products.html';
    }

    if (main) {
      const errorCard = document.createElement('div');
      errorCard.className = 'booking-card';
      errorCard.setAttribute('role', 'alert');

      const message = document.createElement('p');
      message.textContent = idParam
        ? 'Trải nghiệm không tồn tại hoặc không có trong danh sách đặt chỗ.'
        : 'Thiếu mã trải nghiệm. Không thể tải thông tin đặt chỗ.';

      const backLink = document.createElement('a');
      backLink.href = 'products.html';
      backLink.textContent = 'Quay lại danh sách trải nghiệm';

      errorCard.append(message, backLink);
      main.prepend(errorCard);
    }
    return;
  }
  let adultPrice = 0;
  let childPrice = 0;
  let adultPriceId = null;
  let childPriceId = null;
  let selectedAdultPricing = null;
  let selectedChildPricing = null;
  let pricingRowsCache = [];
  let pricingLoaded = false;
  let maxGuestsPerSlot = 0;
  let baseAvailableSeats = 0;
  let availabilityLoaded = false;
  let availabilityLoading = false;
  let availableSlots = [];
  let selectedSlot = null;
  let availabilityRequestId = 0;

  let adultQty = params.has('guests')
    ? Math.max(1, Number(params.get('guests')) || 1)
    : journeyBookingContext?.guests
      ? Math.max(1, Number(journeyBookingContext.guests) || 1)
    : draftMatchesExperience ? Math.max(0, Number(savedDraft.adultQty) || 0) : 1;
  let childQty = draftMatchesExperience ? Math.max(0, Number(savedDraft.childQty) || 0) : 0;

  const dateInput = document.getElementById('bookingDate');
  const timeSelect = document.getElementById('bookingTimeSlot');
  const adultPriceSelect = document.getElementById('adultPriceSelect');
  const childPriceSelect = document.getElementById('childPriceSelect');
  if (dateInput && dateParam) {
    dateInput.value = dateParam;
  }

  if (timeSelect && timeParam) {
    let option = [...timeSelect.options].find((item) => item.value === timeParam);

    if (!option) {
      option = new Option(timeParam, timeParam);
      timeSelect.add(option);
    }

    timeSelect.value = timeParam;
  }
  if (dateInput && !dateInput.value) {
    const today = new Date();
    today.setDate(today.getDate() + 3);
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }

  function formatVnd(amount) {
    return `${Number(amount || 0).toLocaleString('vi-VN')}đ`;
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '--/--/----';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setHtml(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function formatPriceRange(row) {
    const from = Number(row.price_from);
    const to = Number(row.price_to);
    return from === to ? formatVnd(from) : `${formatVnd(from)}–${formatVnd(to)}`;
  }

  async function loadExperienceDetails() {
    try {
      const result = await apiRequest(`/experiences/${encodeURIComponent(idParam)}`);
      const exp = result?.data;
      if (!exp) throw new Error('API không trả về chi tiết trải nghiệm.');

      const mainImage =
        exp.images?.find((item) => Number(item.is_main) === 1) ||
        exp.images?.[0];
      const image = mainImage?.image_url
        ? (mainImage.image_url.startsWith('/uploads/')
          ? apiAssetUrl(mainImage.image_url)
          : mainImage.image_url)
        : selectedExp?.image || 'images/about-hero.jpg';

      selectedExp = {
        id: Number(exp.experience_id) || Number(idParam),
        name: exp.experience_name || selectedExp?.name || 'Trải nghiệm văn hóa',
        categoryName: exp.category_name || selectedExp?.categoryName || 'Trải nghiệm văn hóa',
        location: [exp.location_name, exp.district, exp.province]
          .filter(Boolean)
          .join(', ') || selectedExp?.location || 'Việt Nam',
        duration: exp.duration_text || selectedExp?.duration || 'Theo chương trình',
        rating: exp.rating_avg || selectedExp?.rating || '4.8',
        targetAudience: exp.target_audience || '',
        capacityNote: exp.capacity_note || '',
        image
      };
    } catch (error) {
      console.error('Không tải được chi tiết trải nghiệm:', error);
    }
  }

  function setPricingOptions(select, rows, group) {
    if (!select) return rows[0] || null;

    select.replaceChildren();
    if (rows.length <= 1) {
      select.hidden = true;
      return rows[0] || null;
    }

    select.hidden = false;
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = `Chọn mức giá ${group}`;
    select.appendChild(placeholder);

    rows.forEach((row) => {
      const option = document.createElement('option');
      option.value = row.price_id == null ? '' : String(row.price_id);
      option.textContent = `${row.price_label || group} - ${formatPriceRange(row)}`;
      if (row.price_id == null) option.disabled = true;
      select.appendChild(option);
    });

    select.value = '';
    return null;
  }

  function applyPricingRow(group, row) {
    const isAdult = group === 'adult';
    const unitPrice = row ? Number(row.price_from) : 0;
    const priceId = row && row.price_id != null ? Number(row.price_id) : null;

    if (isAdult) {
      selectedAdultPricing = row;
      adultPrice = unitPrice;
      adultPriceId = priceId;
      setText('adultUnitPriceLabel', row ? `${formatPriceRange(row)}/người` : 'Chưa có giá');
    } else {
      selectedChildPricing = row;
      childPrice = unitPrice;
      childPriceId = priceId;
      setText('childUnitPriceLabel', row ? `${formatPriceRange(row)}/người` : 'Chưa có giá');
    }
  }

  async function loadExperiencePricing() {
    try {
      const result = await apiRequest(`/pricing/${encodeURIComponent(idParam)}`);
      if (result?.success === false || !Array.isArray(result?.data) || result.data.length === 0) {
        throw new Error('API không trả về danh sách giá hợp lệ.');
      }

      const rows = result.data;
      pricingRowsCache = rows;
      const allRows = rows.filter((row) => String(row.age_group || 'all').toLowerCase() === 'all');
      const adultRows = rows.filter((row) => String(row.age_group || '').toLowerCase() === 'adult');
      const childRows = rows.filter((row) => String(row.age_group || '').toLowerCase() === 'child');
      const resolvedAdultRows = adultRows.length ? adultRows : allRows;
      const resolvedChildRows = childRows.length ? childRows : allRows;

      const initialAdult = setPricingOptions(adultPriceSelect, resolvedAdultRows, 'người lớn');
      const initialChild = setPricingOptions(childPriceSelect, resolvedChildRows, 'trẻ em');
      applyPricingRow('adult', initialAdult);
      applyPricingRow('child', initialChild);
      if (draftMatchesExperience && savedDraft.adultPriceId) {
        const row = resolvedAdultRows.find(item => String(item.price_id) === String(savedDraft.adultPriceId));
        if (row) {
          if (adultPriceSelect && !adultPriceSelect.hidden) adultPriceSelect.value = String(row.price_id);
          applyPricingRow('adult', row);
        }
      }
      if (draftMatchesExperience && savedDraft.childPriceId) {
        const row = resolvedChildRows.find(item => String(item.price_id) === String(savedDraft.childPriceId));
        if (row) {
          if (childPriceSelect && !childPriceSelect.hidden) childPriceSelect.value = String(row.price_id);
          applyPricingRow('child', row);
        }
      }
      pricingLoaded = true;
      updateSummary();
    } catch (error) {
      pricingLoaded = false;
      console.error('Không tải được bảng giá:', error);
      setHtml('slotAvailabilityBanner', '<span>Không tải được giá. Vui lòng tải lại trang hoặc thử lại sau.</span>');
    }
  }

  function populateExperienceDetails() {
    if (!selectedExp && !titleParam) return;
    const displayTitle = selectedExp?.name || titleParam;

    document.title = `Đặt trải nghiệm - ${displayTitle} - Nét Việt`;

    const breadcrumbLink = document.getElementById('breadcrumbExpLink');
    if (breadcrumbLink) {
      breadcrumbLink.textContent = displayTitle;
      breadcrumbLink.href = journeyIdParam
        ? 'journey.html#hanh-trinh-goi-y'
        : `product-detail.html?id=${selectedExp?.id || idParam}`;
    }

    const expMainImg = document.getElementById('expMainImg');
    if (expMainImg && selectedExp) {
      expMainImg.src = selectedExp.image;
      expMainImg.alt = displayTitle;
    }

    const summaryThumbImg = document.getElementById('summaryThumbImg');
    if (summaryThumbImg && selectedExp) {
      summaryThumbImg.src = selectedExp.image;
      summaryThumbImg.alt = displayTitle;
    }

    const catUpper = journeyIdParam
      ? 'HÀNH TRÌNH ĐỀ XUẤT'
      : ((selectedExp?.categoryName || 'TRẢI NGHIỆM').toUpperCase());
    setText('expCategoryBadge', catUpper);
    setText('summaryCatLabel', catUpper);
    setText('expTitleHeading', displayTitle);
    setText('summaryExpTitle', displayTitle);
    setText('summaryExpLoc', selectedExp?.location || 'Việt Nam');
    setText('meetingPointText', selectedExp?.location || 'Điểm hẹn theo hướng dẫn ban tổ chức');

    setHtml(
      'expLocationText',
      `<i class="fa-solid fa-location-dot"></i> ${selectedExp?.location || 'Việt Nam'}`
    );
    setHtml(
      'expDurationText',
      `<i class="fa-regular fa-clock"></i> ${selectedExp?.duration || '2 giờ'}`
    );
    setHtml(
      'expRatingText',
      `<i class="fa-solid fa-star"></i> ${selectedExp?.rating || '4.8'}/5`
    );
    setHtml(
      'bookingIncludedList',
      '<li>Hướng dẫn trực tiếp theo chương trình trải nghiệm</li>' +
      '<li>Nguyên liệu hoặc dụng cụ theo đơn vị tổ chức</li>'
    );
    setHtml(
      'bookingExcludedList',
      '<li>Chi phí di chuyển đến địa điểm</li>' +
      '<li>Các dịch vụ cá nhân hoặc sản phẩm mua thêm</li>'
    );
    setHtml(
      'bookingPrepareList',
      '<li>Trang phục phù hợp với hoạt động</li>' +
      '<li>Thực hiện theo hướng dẫn của đơn vị tổ chức</li>'
    );
    setHtml(
      'bookingConditionsList',
      `<li>${escapeHtml(selectedExp?.targetAudience || 'Theo điều kiện của đơn vị tổ chức')}</li>` +
      `<li>${escapeHtml(selectedExp?.capacityNote || 'Vui lòng kiểm tra khả năng tham gia trước khi đặt')}</li>`
    );
  }

  function syncCartBadgeFallback(addedQty) {
    const badge = document.getElementById('cart-count-badge');
    try {
      const rawCart = localStorage.getItem('netviet_cart');
      if (rawCart) {
        const items = JSON.parse(rawCart);
        if (Array.isArray(items)) {
          const total = items.reduce(function (sum, item) {
            return sum + (Number(item.quantity) || 1);
          }, 0);
          if (badge) badge.textContent = String(total);
          return;
        }
      }
    } catch (err) {
      // Bỏ qua nếu localStorage không khả dụng
    }
    if (badge && addedQty) {
      const current = parseInt(badge.textContent || '0', 10) || 0;
      badge.textContent = String(current + addedQty);
    }
  }

  function updateSummary() {
    const totalGuests = adultQty + childQty;
    const adultSubtotal = selectedAdultPricing && Number(selectedAdultPricing.price_from) === Number(selectedAdultPricing.price_to)
      ? adultQty * adultPrice
      : 0;
    const childSubtotal = selectedChildPricing && Number(selectedChildPricing.price_from) === Number(selectedChildPricing.price_to)
      ? childQty * childPrice
      : 0;
    const grandTotal = adultSubtotal + childSubtotal;

    if (!selectedAdultPricing && adultPriceSelect?.hidden) setText('adultUnitPriceLabel', 'Chưa có giá');
    if (!selectedChildPricing && childPriceSelect?.hidden) setText('childUnitPriceLabel', 'Chưa có giá');
    setText('adultQtyDisplay', String(adultQty));
    setText('childQtyDisplay', String(childQty));

    setText('summaryDateVal', formatDisplayDate(dateInput ? dateInput.value : ''));
    setText('summaryTimeVal', selectedSlot
      ? `${String(selectedSlot.start_time || '').slice(0, 5)} - ${String(selectedSlot.end_time || '').slice(0, 5)}`
      : 'Chưa chọn');

    const guestSummaryParts = [];
    if (adultQty > 0) guestSummaryParts.push(`${adultQty} người lớn`);
    if (childQty > 0) guestSummaryParts.push(`${childQty} trẻ em`);
    setText(
      'summaryGuestsVal',
      guestSummaryParts.length > 0 ? guestSummaryParts.join(', ') : 'Chưa chọn khách'
    );

    setText('summaryAdultCalcLabel', `Người lớn (${formatVnd(adultPrice)} × ${adultQty})`);
    setText('summaryAdultSubtotal', formatVnd(adultSubtotal));
    setText('summaryChildCalcLabel', `Trẻ em (${formatVnd(childPrice)} × ${childQty})`);
    setText('summaryChildSubtotal', formatVnd(childSubtotal));
    const hasUnpricedSelection =
      (adultQty > 0 && (!selectedAdultPricing || Number(selectedAdultPricing.price_from) !== Number(selectedAdultPricing.price_to))) ||
      (childQty > 0 && (!selectedChildPricing || Number(selectedChildPricing.price_from) !== Number(selectedChildPricing.price_to)));
    setText('summaryGrandTotal', hasUnpricedSelection ? 'Cần chọn giá cụ thể' : formatVnd(grandTotal));

    if (availabilityLoading) {
      setHtml('slotAvailabilityBanner', '<span>Đang kiểm tra chỗ trống...</span>');
    } else if (!dateInput?.value) {
      setHtml('slotAvailabilityBanner', '<span>Vui lòng chọn ngày để xem chỗ trống.</span>');
    } else if (availabilityLoaded && !availableSlots.some(slot => slot.is_closed !== true && Number(slot.remaining) > 0)) {
      setHtml('slotAvailabilityBanner', '<span>Ngày này không còn khung giờ nhận đặt chỗ.</span>');
    } else if (!selectedSlot) {
      setHtml('slotAvailabilityBanner', '<span>Chọn một khung giờ còn chỗ.</span>');
    } else if (selectedSlot.is_closed) {
      setHtml('slotAvailabilityBanner', '<span>Khung giờ này đã đóng.</span>');
    } else if (baseAvailableSeats <= 0) {
      setHtml('slotAvailabilityBanner', '<span>Khung giờ này đã hết chỗ.</span>');
    } else {
      setHtml('slotAvailabilityBanner', `<i class="fa-solid fa-circle-check"></i><span>Còn ${baseAvailableSeats} chỗ cho khung giờ đã chọn.</span>`);
    }

    const minusAdultBtn = document.getElementById('adultMinusBtn');
    const plusAdultBtn = document.getElementById('adultPlusBtn');
    const minusChildBtn = document.getElementById('childMinusBtn');
    const plusChildBtn = document.getElementById('childPlusBtn');

    if (minusAdultBtn) minusAdultBtn.disabled = adultQty <= 0 || totalGuests <= 1;
    if (plusAdultBtn) plusAdultBtn.disabled = totalGuests >= maxGuestsPerSlot || !selectedAdultPricing;
    if (minusChildBtn) minusChildBtn.disabled = childQty <= 0;
    if (plusChildBtn) plusChildBtn.disabled = totalGuests >= maxGuestsPerSlot || !selectedChildPricing;
    const hasFixedPrices =
      (adultQty === 0 || (selectedAdultPricing && Number(selectedAdultPricing.price_from) === Number(selectedAdultPricing.price_to))) &&
      (childQty === 0 || (selectedChildPricing && Number(selectedChildPricing.price_from) === Number(selectedChildPricing.price_to)));
    if (bookNowBtn) {
      bookNowBtn.disabled = !dateInput?.value || !timeSelect?.value || !availabilityLoaded || availabilityLoading ||
        !selectedSlot || selectedSlot.is_closed || baseAvailableSeats <= 0 || totalGuests <= 0 ||
        totalGuests > baseAvailableSeats || !pricingLoaded || !hasFixedPrices;
    }
  }

  async function loadSelectedAvailability(preferredScheduleId = '') {
    const requestId = ++availabilityRequestId;
    availabilityLoaded = false;
    availabilityLoading = false;
    selectedSlot = null;
    availableSlots = [];
    maxGuestsPerSlot = 0;
    baseAvailableSeats = 0;
    if (timeSelect) {
      timeSelect.replaceChildren(new Option(dateInput?.value ? 'Đang tải khung giờ...' : 'Chọn ngày trước để xem khung giờ', ''));
      timeSelect.disabled = !dateInput?.value;
    }
    if (!dateInput?.value) {
      updateSummary();
      return;
    }
    availabilityLoading = true;
    updateSummary();
    try {
      const result = await apiRequest(
        `/availability/experiences/${encodeURIComponent(idParam)}?date=${encodeURIComponent(dateInput.value)}`
      );
      if (requestId !== availabilityRequestId) return;

      if (!Array.isArray(result?.data)) {
        throw new Error("Dữ liệu sức chứa không đúng định dạng.");
      }
      availableSlots = result.data;
      if (timeSelect) {
        timeSelect.replaceChildren(new Option('Chọn khung giờ', ''));
        availableSlots.forEach(slot => {
          const remaining = Number(slot.remaining) || 0;
          const isClosed = slot.is_closed === true;
          const start = String(slot.start_time || '').slice(0, 5);
          const end = String(slot.end_time || '').slice(0, 5);
          const option = new Option(
            `${start} - ${end} · ${isClosed ? 'Đã đóng' : `còn ${remaining} chỗ`}`,
            String(slot.schedule_id)
          );
          option.disabled = isClosed || remaining <= 0;
          timeSelect.add(option);
        });
        timeSelect.disabled = availableSlots.length === 0;
      }
      availabilityLoaded = true;
      availabilityLoading = false;
      const wantedId = preferredScheduleId || timeParam;
      const preferredSlot = availableSlots.find(slot =>
        String(slot.schedule_id) === String(wantedId) ||
        `${String(slot.start_time || '').slice(0, 5)} - ${String(slot.end_time || '').slice(0, 5)}` === wantedId
      );
      if (preferredSlot && !preferredSlot.is_closed && Number(preferredSlot.remaining) > 0 && timeSelect) {
        timeSelect.value = String(preferredSlot.schedule_id);
        selectedSlot = preferredSlot;
        maxGuestsPerSlot = Number(preferredSlot.remaining) || 0;
        baseAvailableSeats = maxGuestsPerSlot;
      }
      if (!availableSlots.length) setHtml('slotAvailabilityBanner', '<span>Ngày này chưa có ca được mở.</span>');
      updateSummary();
    } catch (error) {
      if (requestId !== availabilityRequestId) return;
      availabilityLoaded = false;
      availabilityLoading = false;
      console.error("Không tải được sức chứa:", error);
      setText('slotAvailabilityBanner', error.message || 'Không xác nhận được số chỗ. Vui lòng thử lại.');
      updateSummary();
    }
  }

  function saveBookingDraft() {
    const totalGuests = adultQty + childQty;
    const draft = {
      productId: selectedExp ? selectedExp.id : 2,
      experienceId: selectedExp ? selectedExp.id : 2,
      name: titleParam || (selectedExp ? selectedExp.name : 'Trải nghiệm Nét Việt'),
      image: selectedExp ? selectedExp.image : 'images/pottery-main.jpg',
      location: selectedExp ? selectedExp.location : 'Bát Tràng, Gia Lâm, Hà Nội',
      date: dateInput ? dateInput.value : '',
      timeSlot: selectedSlot
        ? `${String(selectedSlot.start_time || '').slice(0, 5)} - ${String(selectedSlot.end_time || '').slice(0, 5)}`
        : '',
      scheduleId: selectedSlot ? Number(selectedSlot.schedule_id) : null,
      adultQty: adultQty,
      childQty: childQty,
      totalGuests: totalGuests,
      guests: totalGuests,
      adultPrice: adultPrice,
      childPrice: childPrice,
      totalPrice: adultQty * adultPrice + childQty * childPrice,
      adultPriceId: adultPriceId,
      childPriceId: childPriceId,
      priceId: adultQty > 0 ? adultPriceId : childPriceId,
      adultPriceLabel: selectedAdultPricing ? selectedAdultPricing.price_label : '',
      childPriceLabel: selectedChildPricing ? selectedChildPricing.price_label : '',
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem('netviet_booking_draft', JSON.stringify(draft));
    } catch (err) {
      // Bỏ qua lỗi lưu trữ nếu trình duyệt chặn
    }
    return draft;
  }

  function validateBeforeAction() {
    if (!pricingLoaded) {
      alert('Chưa tải được bảng giá. Vui lòng thử lại.');
      return false;
    }
    if (dateInput && !dateInput.value) {
      alert('Vui lòng chọn ngày tham gia trải nghiệm.');
      dateInput.focus();
      return false;
    }
    if (adultQty + childQty <= 0) {
      alert('Vui lòng chọn ít nhất 1 khách tham gia.');
      return false;
    }
    if (
      (adultQty > 0 && (!selectedAdultPricing || Number(selectedAdultPricing.price_from) !== Number(selectedAdultPricing.price_to))) ||
      (childQty > 0 && (!selectedChildPricing || Number(selectedChildPricing.price_from) !== Number(selectedChildPricing.price_to)))
    ) {
      alert('Mức giá đang chọn chưa có giá cố định. Vui lòng chọn mức giá cụ thể trước khi đặt.');
      return false;
    }
    if (!availabilityLoaded || !selectedSlot) {
      alert('Chưa xác nhận được số chỗ của khung giờ. Vui lòng thử tải lại lịch.');
      return false;
    }
    if (selectedSlot.is_closed) {
      alert('Khung giờ đã đóng. Vui lòng chọn ca khác.');
      return false;
    }
    if (adultQty + childQty > Number(selectedSlot.remaining)) {
      alert(`Khung giờ chỉ còn ${Number(selectedSlot.remaining) || 0} chỗ, vui lòng giảm số lượng khách.`);
      return false;
    }
    return true;
  }

  const adultPlusBtn = document.getElementById('adultPlusBtn');
  const adultMinusBtn = document.getElementById('adultMinusBtn');
  const childPlusBtn = document.getElementById('childPlusBtn');
  const childMinusBtn = document.getElementById('childMinusBtn');
  const bookNowBtn = document.getElementById('bookNowBtn');
  const addToCartBtn = document.getElementById('addToCartBookingBtn');

  if (adultPlusBtn) {
    adultPlusBtn.addEventListener('click', function () {
      if (adultQty + childQty < maxGuestsPerSlot) {
        adultQty += 1;
        updateSummary();
      }
    });
  }

  if (adultMinusBtn) {
    adultMinusBtn.addEventListener('click', function () {
      if (adultQty > 0 && adultQty + childQty > 1) {
        adultQty -= 1;
        updateSummary();
      }
    });
  }

  if (childPlusBtn) {
    childPlusBtn.addEventListener('click', function () {
      if (adultQty + childQty < maxGuestsPerSlot) {
        childQty += 1;
        updateSummary();
      }
    });
  }

  if (childMinusBtn) {
    childMinusBtn.addEventListener('click', function () {
      if (childQty > 0) {
        childQty -= 1;
        updateSummary();
      }
    });
  }

  if (dateInput) {
    dateInput.addEventListener('change', function () {
      updateSummary();
      loadSelectedAvailability();
    });
  }

  if (timeSelect) {
    timeSelect.addEventListener('change', function () {
      selectedSlot = availableSlots.find(slot => String(slot.schedule_id) === timeSelect.value) || null;
      baseAvailableSeats = selectedSlot ? Number(selectedSlot.remaining) || 0 : 0;
      maxGuestsPerSlot = baseAvailableSeats;
      updateSummary();
    });
  }

  if (adultPriceSelect) {
    adultPriceSelect.addEventListener('change', function () {
      const result = pricingRowsCache.find((item) => String(item.price_id) === adultPriceSelect.value);
      applyPricingRow('adult', result || null);
      updateSummary();
    });
  }

  if (childPriceSelect) {
    childPriceSelect.addEventListener('change', function () {
      const result = pricingRowsCache.find((item) => String(item.price_id) === childPriceSelect.value);
      applyPricingRow('child', result || null);
      updateSummary();
    });
  }

  if (bookNowBtn) {
    bookNowBtn.addEventListener('click', function () {
      if (!validateBeforeAction()) return;

      saveBookingDraft();
      window.location.href = 'payment.html?source=booking';
    });
  }
  if (cartItem) {
    if (bookNowBtn) bookNowBtn.style.display = 'none';
    if (addToCartBtn) addToCartBtn.textContent = 'Cập nhật giỏ trải nghiệm';
  }
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', function () {
      if (!validateBeforeAction()) return;
      const draft = saveBookingDraft();
      const qtyToAdd = Math.max(1, draft.totalGuests);
      const bookingMeta = {
        date: draft.date,
        timeSlot: draft.timeSlot,
        scheduleId: draft.scheduleId,
        adultQty: draft.adultQty,
        childQty: draft.childQty,
        adultPriceId: draft.adultPriceId,
        childPriceId: draft.childPriceId,
        adultPrice: draft.adultPrice,
        childPrice: draft.childPrice,
        adultPriceLabel: draft.adultPriceLabel,
        childPriceLabel: draft.childPriceLabel
      };
      if (cartItem) {
        addToCart(selectedExp.id, qtyToAdd, { bookingMeta, replace: true, silent: true });
        window.location.href = 'cart.html';
        return;
      }
      if (typeof addToCart === 'function' && selectedExp) {
        addToCart(selectedExp.id, qtyToAdd, { bookingMeta });
      } else {
        syncCartBadgeFallback(qtyToAdd);
      }

      alert(`Đã thêm "${draft.name}" (${draft.totalGuests} khách) vào giỏ hàng.`);
    });
  }

  if (!paymentBookingId) {
    void loadExperienceDetails().then(function () {
      populateExperienceDetails();
    });
    updateSummary();
    loadExperiencePricing();
    loadSelectedAvailability(scheduleIdParam);
  }
});