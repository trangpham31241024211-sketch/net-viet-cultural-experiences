document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get('id') || '2';

  const selectedExp =
    (typeof getProductById === 'function' && getProductById(idParam)) ||
    (typeof products !== 'undefined'
      ? products.find(function (item) { return String(item.id) === String(idParam); }) ||
        products.find(function (item) { return item.id === 2; }) ||
        products[0]
      : null);

  const adultPrice = selectedExp && Number(selectedExp.price) > 0 ? Number(selectedExp.price) : 350000;
  const childPrice = Math.max(50000, Math.round((adultPrice * 0.6) / 10000) * 10000);
  const maxGuestsPerSlot = 15;
  const baseAvailableSeats = 8;

  let adultQty = 2;
  let childQty = 0;

  const dateInput = document.getElementById('bookingDate');
  const timeSelect = document.getElementById('bookingTimeSlot');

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
    const adultSubtotal = adultQty * adultPrice;
    const childSubtotal = childQty * childPrice;
    const grandTotal = adultSubtotal + childSubtotal;

    setText('adultUnitPriceLabel', `${formatVnd(adultPrice)}/người`);
    setText('childUnitPriceLabel', `${formatVnd(childPrice)}/người`);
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
    setText('summaryGrandTotal', formatVnd(grandTotal));

    const remainingSeats = Math.max(0, baseAvailableSeats - totalGuests);
    setHtml(
      'slotAvailabilityBanner',
      `<i class="fa-solid fa-circle-check"></i><span>Còn ${remainingSeats} chỗ cho khung giờ đã chọn.</span>`
    );

    const minusAdultBtn = document.getElementById('adultMinusBtn');
    const plusAdultBtn = document.getElementById('adultPlusBtn');
    const minusChildBtn = document.getElementById('childMinusBtn');
    const plusChildBtn = document.getElementById('childPlusBtn');

    if (minusAdultBtn) minusAdultBtn.disabled = adultQty <= 0 || totalGuests <= 1;
    if (plusAdultBtn) plusAdultBtn.disabled = totalGuests >= maxGuestsPerSlot;
    if (minusChildBtn) minusChildBtn.disabled = childQty <= 0;
    if (plusChildBtn) plusChildBtn.disabled = totalGuests >= maxGuestsPerSlot;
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
      adultQty: adultQty,
      childQty: childQty,
      totalGuests: totalGuests,
      adultPrice: adultPrice,
      childPrice: childPrice,
      totalPrice: adultQty * adultPrice + childQty * childPrice,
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
    if (dateInput && !dateInput.value) {
      alert('Vui lòng chọn ngày tham gia trải nghiệm.');
      dateInput.focus();
      return false;
    }
    if (adultQty + childQty <= 0) {
      alert('Vui lòng chọn ít nhất 1 khách tham gia.');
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
    dateInput.addEventListener('change', updateSummary);
  }

  if (timeSelect) {
    timeSelect.addEventListener('change', updateSummary);
  }

  if (bookNowBtn) {
    bookNowBtn.addEventListener('click', function () {
      if (!validateBeforeAction()) return;
      const draft = saveBookingDraft();
      const qtyToAdd = Math.max(1, draft.totalGuests);
      const bookingMeta = {
        date: draft.date,
        timeSlot: draft.timeSlot,
        adultQty: draft.adultQty,
        childQty: draft.childQty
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
        adultQty: draft.adultQty,
        childQty: draft.childQty
      };

      if (typeof addToCart === 'function' && selectedExp) {
        addToCart(selectedExp.id, qtyToAdd, { bookingMeta });
      } else {
        syncCartBadgeFallback(qtyToAdd);
      }

      alert(`Đã thêm "${draft.name}" (${draft.totalGuests} khách) vào giỏ hàng.`);
    });
  }

  populateExperienceDetails();
  updateSummary();
});