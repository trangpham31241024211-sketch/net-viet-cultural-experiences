document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get('id') || '2';
  const scheduleIdParam = params.get('schedule_id');
const dateParam = params.get('date') || '';
const timeParam = params.get('time') || '';
  const paymentBookingId = params.get('booking_id');

  async function loadPaymentBookingDetail() {
    if (!paymentBookingId) return;
    const panel = document.getElementById('booking-payment-detail');
    const message = document.getElementById('booking-payment-message');
    const summary = document.getElementById('booking-payment-summary');
    const transactionList = document.getElementById('booking-payment-transactions');
    if (!panel || !message || !summary || !transactionList) return;

    panel.hidden = false;
    const bookingGrid = document.querySelector('.booking-grid');
    if (bookingGrid) bookingGrid.hidden = true;
    const title = document.getElementById('booking-page-title');
    if (title) title.textContent = 'Chi tiết đơn đặt chỗ';
    const subtitle = document.querySelector('.booking-page-subtitle');
    if (subtitle) subtitle.textContent = 'Thông tin booking và trạng thái giao dịch thanh toán.';
    const stepper = document.querySelector('.booking-stepper');
    if (stepper) stepper.hidden = true;

    if (!localStorage.getItem('netviet_token')) {
      message.textContent = 'Vui lòng đăng nhập để xem thông tin giao dịch.';
      window.location.href = 'account.html';
      return;
    }
    try {
      const result = await apiRequest(`/payment/transactions/${encodeURIComponent(paymentBookingId)}`);
      const booking = result?.data?.booking;
      const rows = Array.isArray(result?.data?.transactions) ? result.data.transactions : [];
      if (!booking) throw new Error('Không nhận được dữ liệu đơn đặt chỗ.');
      const statusLabels = {
        unpaid: 'Chưa thanh toán', pending: 'Đang xử lý', paid: 'Đã thanh toán',
        failed: 'Thất bại', cancelled: 'Đã hủy', refunded: 'Đã hoàn tiền'
      };
      summary.replaceChildren();
      [
        ['Mã đơn', booking.booking_code || `NV${String(booking.booking_id).padStart(5, '0')}`],
        ['Trạng thái đơn', booking.booking_status || 'Chưa xác định'],
        ['Thanh toán', statusLabels[booking.payment_status] || booking.payment_status || 'Chưa xác định'],
        ['Phương thức', booking.payment_method || rows[0]?.payment_method || 'Chưa ghi nhận'],
        ['Tổng tiền', `${Number(booking.total_amount || booking.amount || 0).toLocaleString('vi-VN')}đ`]
      ].forEach(([label, value]) => {
        const line = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = `${label}: `;
        line.append(strong, document.createTextNode(String(value)));
        summary.appendChild(line);
      });
      transactionList.replaceChildren();
      rows.forEach((transaction) => {
        const card = document.createElement('article');
        card.className = 'booking-card';
        [
          ['Mã giao dịch', transaction.transaction_code || transaction.txn_ref || transaction.payment_id || 'Chưa có'],
          ['Phương thức', transaction.payment_method || transaction.provider || 'Chưa ghi nhận'],
          ['Số tiền', `${Number(transaction.amount || 0).toLocaleString('vi-VN')}đ`],
          ['Trạng thái', statusLabels[transaction.payment_status || transaction.transaction_status] || transaction.payment_status || transaction.transaction_status || 'Chưa xác định'],
          ['Thời gian', transaction.paid_at || transaction.created_at
            ? new Date(transaction.paid_at || transaction.created_at).toLocaleString('vi-VN')
            : 'Chưa ghi nhận']
        ].forEach(([label, value]) => {
          const line = document.createElement('p');
          const strong = document.createElement('strong');
          strong.textContent = `${label}: `;
          line.append(strong, document.createTextNode(String(value)));
          card.appendChild(line);
        });
        transactionList.appendChild(card);
      });
      message.textContent = rows.length ? `Đã tải ${rows.length} giao dịch.` : 'Đơn này chưa có giao dịch thanh toán.';
    } catch (error) {
      if (error.status === 401) {
        message.textContent = 'Phiên đăng nhập đã hết hạn. Đang chuyển tới trang đăng nhập…';
        window.location.href = 'account.html';
      } else if (error.status === 403) {
        message.textContent = 'Bạn không có quyền xem đơn đặt chỗ này.';
      } else {
        message.textContent = error.message || 'Không thể tải chi tiết giao dịch. Vui lòng thử lại.';
      }
    }
  }
  void loadPaymentBookingDetail();

  const selectedExp =
    (typeof getProductById === 'function' && getProductById(idParam)) ||
    (typeof products !== 'undefined'
      ? products.find(function (item) { return String(item.id) === String(idParam); }) ||
        products.find(function (item) { return item.id === 2; }) ||
        products[0]
      : null);

  let adultPrice = 0;
  let childPrice = 0;
  let adultPriceId = null;
  let childPriceId = null;
  let selectedAdultPricing = null;
  let selectedChildPricing = null;
  let pricingRowsCache = [];
  let pricingLoaded = false;
  let maxGuestsPerSlot = 15;
let baseAvailableSeats = 0;
let availabilityLoaded = false;

  let adultQty = Math.max(1, Number(params.get('guests')) || 1);
  let childQty = 0;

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
      pricingLoaded = true;
      updateSummary();
    } catch (error) {
      pricingLoaded = false;
      console.error('Không tải được bảng giá:', error);
      setHtml('slotAvailabilityBanner', '<span>Không tải được giá. Vui lòng tải lại trang hoặc thử lại sau.</span>');
    }
  }

  function populateExperienceDetails() {
    if (!selectedExp) return;

    document.title = `Đặt trải nghiệm - ${selectedExp.name} - Nét Việt`;

    const breadcrumbLink = document.getElementById('breadcrumbExpLink');
    if (breadcrumbLink) {
      breadcrumbLink.textContent = selectedExp.name;
      breadcrumbLink.href = `product-detail.html?id=${selectedExp.id}`;
    }

    const expMainImg = document.getElementById('expMainImg');
    if (expMainImg) {
      expMainImg.src = selectedExp.image;
      expMainImg.alt = selectedExp.name;
    }

    const summaryThumbImg = document.getElementById('summaryThumbImg');
    if (summaryThumbImg) {
      summaryThumbImg.src = selectedExp.image;
      summaryThumbImg.alt = selectedExp.name;
    }

    const catUpper = (selectedExp.categoryName || 'TRẢI NGHIỆM').toUpperCase();
    setText('expCategoryBadge', catUpper);
    setText('summaryCatLabel', catUpper);
    setText('expTitleHeading', selectedExp.name);
    setText('summaryExpTitle', selectedExp.name);
    setText('summaryExpLoc', selectedExp.location || 'Việt Nam');
    setText('meetingPointText', selectedExp.location || 'Điểm hẹn theo hướng dẫn ban tổ chức');

    setHtml(
      'expLocationText',
      `<i class="fa-solid fa-location-dot"></i> ${selectedExp.location || 'Việt Nam'}`
    );
    setHtml(
      'expDurationText',
      `<i class="fa-regular fa-clock"></i> ${selectedExp.duration || '2 giờ'}`
    );
    setHtml(
      'expRatingText',
      `<i class="fa-solid fa-star"></i> ${selectedExp.rating || '4.8'}/5`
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
    setText('summaryTimeVal', timeSelect ? timeSelect.value : '09:00 - 11:00');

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

const remainingSeats = baseAvailableSeats;
    setHtml(
      'slotAvailabilityBanner',
      `<i class="fa-solid fa-circle-check"></i><span>Còn ${remainingSeats} chỗ cho khung giờ đã chọn.</span>`
    );

    const minusAdultBtn = document.getElementById('adultMinusBtn');
    const plusAdultBtn = document.getElementById('adultPlusBtn');
    const minusChildBtn = document.getElementById('childMinusBtn');
    const plusChildBtn = document.getElementById('childPlusBtn');

    if (minusAdultBtn) minusAdultBtn.disabled = adultQty <= 0 || totalGuests <= 1;
    if (plusAdultBtn) plusAdultBtn.disabled = totalGuests >= maxGuestsPerSlot || !selectedAdultPricing;
    if (minusChildBtn) minusChildBtn.disabled = childQty <= 0;
    if (plusChildBtn) plusChildBtn.disabled = totalGuests >= maxGuestsPerSlot || !selectedChildPricing;
  }
    async function loadSelectedAvailability() {
    if (!dateInput?.value || !scheduleIdParam) return;

    try {
      const result = await apiRequest(
        `/availability/experiences/${encodeURIComponent(idParam)}?date=${encodeURIComponent(dateInput.value)}`
      );

      if (!Array.isArray(result.data)) {
        throw new Error("Dữ liệu sức chứa không đúng định dạng.");
      }

      const slot = result.data.find(
        (item) => String(item.schedule_id) === String(scheduleIdParam)
      );

      if (!slot) {
        throw new Error("Không tìm thấy khung giờ đã chọn cho ngày này.");
      }

      maxGuestsPerSlot = Number(slot.remaining);
      baseAvailableSeats = Number(slot.remaining);
      availabilityLoaded = true;
      updateSummary();
    } catch (error) {
      availabilityLoaded = false;
      console.error("Không tải được sức chứa:", error);
      setHtml(
        "slotAvailabilityBanner",
        "<span>Không xác nhận được số chỗ. Vui lòng thử lại.</span>"
      );
    }
  }

  function saveBookingDraft() {
    const totalGuests = adultQty + childQty;
    const draft = {
      productId: selectedExp ? selectedExp.id : 2,
      name: selectedExp ? selectedExp.name : 'Trải nghiệm làm gốm Bát Tràng',
      image: selectedExp ? selectedExp.image : 'images/pottery-main.jpg',
      location: selectedExp ? selectedExp.location : 'Bát Tràng, Gia Lâm, Hà Nội',
      date: dateInput ? dateInput.value : '',
      timeSlot: timeSelect ? timeSelect.value : '09:00 - 11:00',
      scheduleId: scheduleIdParam ? Number(scheduleIdParam) : null,
      adultQty: adultQty,
      childQty: childQty,
      totalGuests: totalGuests,
      adultPrice: adultPrice,
      childPrice: childPrice,
      totalPrice: adultQty * adultPrice + childQty * childPrice,
      adultPriceId: adultPriceId,
      childPriceId: childPriceId,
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
    if (scheduleIdParam && !availabilityLoaded) {
      alert('Chưa xác nhận được số chỗ của khung giờ. Vui lòng thử tải lại lịch.');
      return false;
    }
    if (adultQty + childQty > maxGuestsPerSlot) {
      alert(`Khung giờ chỉ còn ${maxGuestsPerSlot} chỗ, vui lòng giảm số lượng khách.`);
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
    timeSelect.addEventListener('change', updateSummary);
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

      if (typeof addToCart === 'function' && selectedExp) {
        addToCart(selectedExp.id, qtyToAdd, { bookingMeta });
      } else {
        syncCartBadgeFallback(qtyToAdd);
      }

      alert(
        `Đã ghi nhận thông tin đặt chỗ cho "${draft.name}"\n` +
        `Ngày: ${formatDisplayDate(draft.date)} | Khung giờ: ${draft.timeSlot}\n` +
        `Tạm tính: ${formatVnd(draft.totalPrice)}`
      );
      window.location.href = 'cart.html';
    });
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

      if (typeof addToCart === 'function' && selectedExp) {
        addToCart(selectedExp.id, qtyToAdd, { bookingMeta });
      } else {
        syncCartBadgeFallback(qtyToAdd);
      }

      alert(`Đã thêm "${draft.name}" (${draft.totalGuests} khách) vào giỏ hàng.`);
    });
  }

  if (!paymentBookingId) {
    populateExperienceDetails();
    updateSummary();
    loadExperiencePricing();
    loadSelectedAvailability();
  }
});
