/**
 * DỰ ÁN: NÉT VIỆT
 * File: js/cart.js
 * Xử lý giỏ hàng theo từng dòng vé / mức giá / lịch trải nghiệm.
 */
const CART_KEY = 'netviet_cart';
const JOURNEY_KEY = 'netviet_journey_draft';
const CHECKOUT_KEY = 'netviet_checkout_items';
function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
function formatVND(amount) {
  const num = Number(amount) || 0;
  return num.toLocaleString('vi-VN') + 'đ';
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}
function createCartLineId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '');
  }
  return `line${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
}
function getProduct(productId) {
  const pId = parseInt(productId, 10);
  return typeof getProductById === 'function'
    ? getProductById(pId)
    : (typeof products !== 'undefined'
        ? products.find(product => parseInt(product.id, 10) === pId)
        : null);
}
// 1. Lấy giỏ hàng
function getCart() {
  try {
    const data = localStorage.getItem(CART_KEY);
    const cart = data ? JSON.parse(data) : [];
    if (!Array.isArray(cart)) return [];
    let changed = false;
    const normalized = cart.map(item => {
      if (item.lineId) return item;
      changed = true;
      return {
        ...item,
        lineId: createCartLineId()
      };
    });
    // Bổ sung lineId cho dữ liệu giỏ hàng cũ.
    if (changed) {
      localStorage.setItem(CART_KEY, JSON.stringify(normalized));
    }
    return normalized;
  } catch (error) {
    console.error('Không thể đọc giỏ hàng:', error);
    return [];
  }
}
// 2. Cập nhật badge giỏ hàng
function updateCartBadge() {
  const badge = document.getElementById('cart-count-badge');
  if (!badge) return;
  const count = getCart().reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );
  badge.textContent = String(count);
  const cartLink = badge.closest('a');
  if (cartLink) {
    cartLink.setAttribute('aria-label', `Giỏ hàng, ${count} sản phẩm`);
  }
}
// 3. Lưu giỏ hàng
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}
// 4. Bổ sung thông tin hiển thị từ products.js
// Không tự tạo ngày, giờ hoặc số chỗ còn trống.
function enrichProductInfo(item) {
  const product = getProduct(item.id);
  const bookingMeta = item.bookingMeta || {};
  return {
    ...item,
    lineId: item.lineId || createCartLineId(),
    price: Number(item.price ?? product?.price ?? 0),
    quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
    categoryName: item.categoryName || product?.categoryName || 'Trải nghiệm văn hóa',
    location: item.location || product?.location || 'Việt Nam',
    duration: item.duration || product?.duration || 'Chưa cập nhật',
    image: item.image || product?.image || 'images/pottery-main.jpg',
    selected: item.selected !== false,
    bookingMeta: { ...bookingMeta }
  };
}
// 5. Thêm trải nghiệm vào giỏ
// Tương thích lời gọi cũ: addToCart(productId, quantity).
// Đặt vé từ booking-detail.js cần truyền options.bookingMeta.
function addToCart(productId, quantity = 1, options = {}) {
  const pId = parseInt(productId, 10);
  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const silent = Boolean(options?.silent);
  const bookingMeta = options?.bookingMeta
    ? { ...options.bookingMeta }
    : null;
  const product = getProduct(pId);
  if (!product) {
    if (!silent) alert('Không tìm thấy thông tin trải nghiệm!');
    return false;
  }
  const priceId = bookingMeta?.priceId ?? bookingMeta?.price_id ?? null;
  const scheduleId = bookingMeta?.scheduleId ?? bookingMeta?.schedule_id ?? null;
  const bookingDate = bookingMeta?.date ?? bookingMeta?.experienceDate ?? null;
  // Chỉ gộp khi cùng trải nghiệm, cùng loại vé, cùng lịch và cùng ngày.
  const existingIndex = getCart().findIndex(item => {
    const currentMeta = item.bookingMeta || {};
    const currentPriceId = currentMeta.priceId ?? currentMeta.price_id ?? null;
    const currentScheduleId = currentMeta.scheduleId ?? currentMeta.schedule_id ?? null;
    const currentDate = currentMeta.date ?? currentMeta.experienceDate ?? null;
    return (
      parseInt(item.id, 10) === pId &&
      String(currentPriceId ?? '') === String(priceId ?? '') &&
      String(currentScheduleId ?? '') === String(scheduleId ?? '') &&
      String(currentDate ?? '') === String(bookingDate ?? '')
    );
  });
  const cart = getCart();
  if (existingIndex !== -1) {
    cart[existingIndex].quantity =
      (parseInt(cart[existingIndex].quantity, 10) || 0) + qty;
    cart[existingIndex].selected = true;
  } else {
    cart.push({
      lineId: createCartLineId(),
      id: product.id,
      name: product.name,
      price: Number(options?.price ?? bookingMeta?.unitPrice ?? product.price ?? 0),
      image: product.image,
      categoryName: product.categoryName,
      location: product.location,
      duration: product.duration,
      quantity: qty,
      selected: true,
      requiresBookingSelection: !(
        priceId && scheduleId && bookingDate
      ),
      bookingMeta: bookingMeta || {}
    });
  }
  saveCart(cart);
  if (typeof renderCart === 'function') renderCart();
  if (!silent) {
    alert('Đã thêm trải nghiệm vào giỏ hàng!');
  }
  return true;
}
// 6. Tìm dòng giỏ hàng theo lineId
function findCartItem(cart, lineId) {
  return cart.find(item => String(item.lineId) === String(lineId));
}
// 7. Chọn / bỏ chọn một dòng
function toggleSelectItem(lineId) {
  const cart = getCart();
  const item = findCartItem(cart, lineId);
  if (!item) return;
  item.selected = !(item.selected !== false);
  saveCart(cart);
  renderCart();
}
// 8. Cập nhật thông tin một dòng
function updateCartItemMeta(lineId, field, value) {
  const cart = getCart();
  const item = findCartItem(cart, lineId);
  if (!item) return;
  item.bookingMeta = item.bookingMeta || {};
  item.bookingMeta[field] = value;
  saveCart(cart);
  renderCart();
}
// 9. Cập nhật số lượng
function setCartQuantity(lineId, newQty) {
  const qty = Math.max(1, parseInt(newQty, 10) || 1);
  const cart = getCart();
  const item = findCartItem(cart, lineId);
  if (!item) return;
  item.quantity = qty;
  saveCart(cart);
  renderCart();
}
// Giữ tương thích với nơi khác có thể gọi updateQuantity.
function updateQuantity(lineId, change) {
  const cart = getCart();
  const item = findCartItem(cart, lineId);
  if (!item) return;
  const newQty = (parseInt(item.quantity, 10) || 1) + Number(change);
  if (newQty <= 0) {
    removeFromCart(lineId);
    return;
  }
  item.quantity = newQty;
  saveCart(cart);
  renderCart();
}
// 10. Xóa một dòng
function removeFromCart(lineId) {
  if (!confirm('Bạn có chắc chắn muốn xóa trải nghiệm này khỏi giỏ?')) {
    return;
  }
  const cart = getCart().filter(
    item => String(item.lineId) !== String(lineId)
  );
  saveCart(cart);
  renderCart();
}
// 11. Xóa toàn bộ giỏ
function clearCart() {
  if (getCart().length === 0) return;
  if (!confirm('Bạn có chắc chắn muốn xóa toàn bộ trải nghiệm trong giỏ không?')) {
    return;
  }
  saveCart([]);
  renderCart();
}
// 12. Kiểm tra thông tin đặt chỗ trước khi thanh toán
function validateCheckoutItems(items) {
  for (const item of items) {
    const meta = item.bookingMeta || {};
    const priceId = meta.priceId ?? meta.price_id;
    const scheduleId = meta.scheduleId ?? meta.schedule_id;
    const date = meta.date ?? meta.experienceDate;
    if (!priceId || !scheduleId || !date) {
      return {
        valid: false,
        message: `Trải nghiệm "${item.name}" chưa có đầy đủ loại vé, lịch và ngày tham gia. Vui lòng quay lại trang đặt chỗ để chọn lại.`
      };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
      return {
        valid: false,
        message: `Ngày tham gia của "${item.name}" không hợp lệ.`
      };
    }
    if (!Number.isInteger(Number(priceId)) || !Number.isInteger(Number(scheduleId))) {
      return {
        valid: false,
        message: `Thông tin loại vé hoặc lịch của "${item.name}" không hợp lệ.`
      };
    }
  }
  return { valid: true };
}
// 13. Chuyển sang thanh toán
function proceedToCheckout() {
  const selectedItems = getCart()
    .map(enrichProductInfo)
    .filter(item => item.selected !== false);
  if (selectedItems.length === 0) {
    alert('Vui lòng chọn ít nhất một trải nghiệm để tiến hành thanh toán!');
    return;
  }
  const validation = validateCheckoutItems(selectedItems);
  if (!validation.valid) {
    alert(validation.message);
    return;
  }
  // Chỉ lưu các dòng được chọn. Backend vẫn tự tính lại giá.
  const checkoutItems = selectedItems.map(item => ({
    id: item.id,
    name: item.name,
    image: item.image,
    location: item.location,
    price: Number(item.price) || 0,
    quantity: item.quantity,
    bookingMeta: item.bookingMeta
  }));
  localStorage.setItem(CHECKOUT_KEY, JSON.stringify(checkoutItems));
  window.location.href = 'payment.html?source=cart';
}
// 14. Đưa các trải nghiệm đã chọn vào hành trình
function addSelectedToJourney() {
  const selectedItems = getCart()
    .map(enrichProductInfo)
    .filter(item => item.selected !== false);
  if (selectedItems.length === 0) {
    alert('Vui lòng chọn ít nhất một trải nghiệm để đưa vào hành trình!');
    return;
  }
  localStorage.setItem(JOURNEY_KEY, JSON.stringify(selectedItems));
  window.location.href = 'journey.html';
}
// 15. Hiển thị giỏ hàng
function renderCart() {
  const container = document.getElementById('cart-items-body');
  const emptyMsg = document.getElementById('empty-cart-message');
  const contentWrapper = document.getElementById('cart-content-wrapper');
  const countElem = document.getElementById('cart-items-count');
  const selectedCountElem = document.getElementById('summary-selected-count');
  const totalGuestsElem = document.getElementById('summary-total-guests');
  const selectedListElem = document.getElementById('summary-selected-list');
  const totalPriceElem = document.getElementById('cart-total-price');
  if (!container) return;
  const cart = getCart().map(enrichProductInfo);
  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.style.display = 'block';
    if (contentWrapper) contentWrapper.style.display = 'none';
    if (countElem) countElem.textContent = '0';
    if (selectedCountElem) selectedCountElem.textContent = '0';
    if (totalGuestsElem) totalGuestsElem.textContent = '0 lượt';
    if (selectedListElem) {
      selectedListElem.innerHTML =
        '<p style="font-size:0.85rem;color:#7c8b83;margin:0;">Chưa chọn trải nghiệm nào.</p>';
    }
    if (totalPriceElem) totalPriceElem.textContent = formatVND(0);
    return;
  }
  if (emptyMsg) emptyMsg.style.display = 'none';
  if (contentWrapper) contentWrapper.style.display = 'grid';
  if (countElem) countElem.textContent = String(cart.length);
  container.innerHTML = cart.map(item => {
    const meta = item.bookingMeta || {};
    const subtotal = item.price * item.quantity;
    const isSelected = item.selected !== false;
    const lineId = escapeHTML(item.lineId);
    const priceLabel = meta.priceLabel || meta.price_label || 'Loại vé chưa chọn';
    const date = meta.date || meta.experienceDate || '';
    const timeSlot = meta.timeSlot ||
      (meta.startTime && meta.endTime
        ? `${meta.startTime} - ${meta.endTime}`
        : '');
    const hasBookingInfo = Boolean(
      (meta.priceId || meta.price_id) &&
      (meta.scheduleId || meta.schedule_id) &&
      date
    );
    const maxOpt = Math.max(10, item.quantity);
    let qtyOptions = '';
    for (let i = 1; i <= maxOpt; i++) {
      qtyOptions += `<option value="${i}" ${i === item.quantity ? 'selected' : ''}>${i} khách</option>`;
    }
    const bookingInfoHTML = hasBookingInfo
      ? `
        <div><i class="fa-solid fa-ticket"></i> Loại vé: ${escapeHTML(priceLabel)}</div>
        <div><i class="fa-regular fa-calendar"></i> Ngày tham gia: ${escapeHTML(date)}</div>
        <div><i class="fa-regular fa-clock"></i> Lịch: ${escapeHTML(timeSlot || 'Theo lịch đã chọn')}</div>
      `
      : `
        <div class="cart-booking-warning" style="color:#b45309;">
          <i class="fa-solid fa-circle-exclamation"></i>
          Chưa chọn loại vé và lịch tham gia.
        </div>
      `;
    return `
      <article class="cart-item-card">
        <div class="cart-check-wrap">
          <input
            type="checkbox"
            class="cart-checkbox"
            ${isSelected ? 'checked' : ''}
            aria-label="Chọn ${escapeHTML(item.name)}"
            onchange="toggleSelectItem('${lineId}')"
          >
        </div>
        <div class="cart-item-body">
          <div class="cart-item-top">
            <div class="cart-item-main">
              <img
                class="cart-item-thumb"
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
              >
              <div>
                <span class="cart-item-cat">${escapeHTML(item.categoryName)}</span>
                <h3 class="cart-item-name">
                  <a href="product-detail.html?id=${encodeURIComponent(item.id)}">${escapeHTML(item.name)}</a>
                </h3>
                <div class="cart-item-meta">
                  <div><i class="fa-solid fa-location-dot"></i> ${escapeHTML(item.location)}</div>
                  <div><i class="fa-regular fa-clock"></i> Thời lượng: ${escapeHTML(item.duration)}</div>
                  ${bookingInfoHTML}
                </div>
              </div>
            </div>
            <div class="cart-unit-price">
              ${formatVND(item.price)} <small>/khách</small>
            </div>
          </div>
          <div class="cart-controls-row">
            <div class="cart-field">
              <label>Số lượng</label>
              <select
                class="cart-select"
                onchange="setCartQuantity('${lineId}', this.value)"
              >
                ${qtyOptions}
              </select>
            </div>
            <div class="cart-subtotal-box">
              <small>Thành tiền tạm tính</small>
              <strong>${formatVND(subtotal)}</strong>
            </div>
          </div>
          <div class="cart-item-footer">
            <div class="cart-slot-banner ${hasBookingInfo ? 'is-ok' : 'is-low'}">
              <i class="fa-regular ${hasBookingInfo ? 'fa-circle-check' : 'fa-hourglass-half'}"></i>
              <span>
                ${hasBookingInfo
                  ? 'Đã có thông tin loại vé và lịch. Máy chủ sẽ kiểm tra lại khi thanh toán.'
                  : 'Cần hoàn tất thông tin đặt chỗ trước khi thanh toán.'}
              </span>
            </div>
            <div class="cart-item-actions">
              <a
                href="booking-detail.html?id=${encodeURIComponent(item.id)}"
                class="cart-action-link"
              >
                <i class="fa-solid fa-pen"></i> Đặt / chọn lại vé
              </a>
              <button
                type="button"
                class="cart-action-delete"
                onclick="removeFromCart('${lineId}')"
              >
                <i class="fa-regular fa-trash-can"></i> Xóa
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');
  const selectedItems = cart.filter(item => item.selected !== false);
  const totalGuests = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const totalMoney = selectedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  if (selectedCountElem) {
    selectedCountElem.textContent = String(selectedItems.length);
  }
  if (totalGuestsElem) {
    totalGuestsElem.textContent = `${totalGuests} lượt`;
  }
  if (selectedListElem) {
    selectedListElem.innerHTML = selectedItems.length > 0
      ? selectedItems.map(item => `
          <div class="summary-row">
            <span>
              ${escapeHTML(item.name)}
              <small style="display:block;color:#7c8b83;">
                ${escapeHTML(item.bookingMeta?.priceLabel || item.bookingMeta?.price_label || '')}
                × ${item.quantity}
              </small>
            </span>
            <strong>${formatVND(item.price * item.quantity)}</strong>
          </div>
        `).join('')
      : '<p style="font-size:0.85rem;color:#7c8b83;margin:0;">Chưa chọn trải nghiệm nào.</p>';
  }
  if (totalPriceElem) {
    totalPriceElem.textContent = formatVND(totalMoney);
  }
}
// 16. Khởi chạy
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderCart();
});
// Đồng bộ khi giỏ hàng thay đổi ở tab khác
window.addEventListener('storage', event => {
  if (event.key === CART_KEY) {
    updateCartBadge();
    renderCart();
  }
});

