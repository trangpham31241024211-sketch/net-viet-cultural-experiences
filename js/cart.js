/**
 * DỰ ÁN: NÉT VIỆT
 * File: js/cart.js
 * Phụ trách: Nguyễn Phúc Như
 * Nhiệm vụ: Xử lý thêm, sửa lịch/số lượng, chọn thanh toán, xóa và tính tổng tiền giỏ hàng
 */
const CART_KEY = 'netviet_cart';
const DEFAULT_TIME_SLOTS = ['09:00 - 11:00', '09:00 - 12:00', '14:00 - 16:00', '15:30 - 17:30'];

function isCartAuthenticated() {
  if (typeof window.getNetVietAuthSession === 'function') {
    return Boolean(window.getNetVietAuthSession());
  }
  try {
    return Boolean(localStorage.getItem('netviet_token'));
  } catch (e) {
    return false;
  }
}

function requireCartAuth(actionText = 'sử dụng giỏ trải nghiệm') {
  if (isCartAuthenticated()) return true;
  if (confirm(`Bạn cần đăng nhập hoặc đăng ký tài khoản để ${actionText}.\n\nNhấn OK để chuyển đến trang Đăng nhập / Đăng ký.`)) {
    window.location.href = 'account.html?mode=login';
  }
  return false;
}

function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().split('T')[0];
}

function formatVND(amount) {
  const num = Number(amount) || 0;
  return num.toLocaleString('vi-VN') + 'đ';
}

// 1. Lấy giỏ hàng từ localStorage
function getCart() {
  try {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

// Cập nhật số lượng hiển thị trên biểu tượng giỏ hàng ở các trang có header
function updateCartBadge() {
  const badge = document.getElementById('cart-count-badge');
  if (!badge) return;

  const count = isCartAuthenticated()
    ? getCart().reduce((total, item) => total + (Number(item.quantity) || 0), 0)
    : 0;
  badge.textContent = String(count);

  const cartLink = badge.closest('a');
  if (cartLink) cartLink.setAttribute('aria-label', `Giỏ hàng, ${count} sản phẩm`);
}

// 2. Lưu giỏ hàng vào localStorage
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

// Bổ sung thông tin chi tiết từ products.js nếu item trong localStorage chưa có
function enrichProductInfo(item) {
  const pId = parseInt(item.id, 10);
  const product = typeof getProductById === 'function'
    ? getProductById(pId)
    : (typeof products !== 'undefined' ? products.find(p => parseInt(p.id, 10) === pId) : null);

  return {
    ...item,
    name: item.name || product?.name || 'Trải nghiệm văn hóa',
    price: Number(item.price ?? product?.price ?? 0),
    quantity: Math.max(1, parseInt(item.quantity, 10) || 1),
    categoryName: item.categoryName || product?.categoryName || 'Trải nghiệm văn hóa',
    location: item.location || product?.location || 'Việt Nam',
    duration: item.duration || product?.duration || '2 giờ',
    image: item.image || product?.image || 'images/pottery-main.jpg',
    selected: item.selected !== false,
    bookingMeta: {
      date: item.bookingMeta?.date || getDefaultDate(),
      timeSlot: item.bookingMeta?.timeSlot || DEFAULT_TIME_SLOTS[0],
      availableSlots: item.bookingMeta?.availableSlots ?? ((pId % 4) + 3),
      ...(item.bookingMeta || {})
    }
  };
}

function getBookingUnitPrice(bookingMeta) {
  if (!bookingMeta) return null;
  const adultQty = Math.max(0, Number(bookingMeta.adultQty) || 0);
  const childQty = Math.max(0, Number(bookingMeta.childQty) || 0);
  const totalQty = adultQty + childQty;
  if (!totalQty) return null;
  const total = adultQty * (Number(bookingMeta.adultPrice) || 0) +
    childQty * (Number(bookingMeta.childPrice) || 0);
  return total / totalQty;
}

function mergeBookingMeta(previous, next) {
  if (!previous) return next;
  const sameSelection =
    previous.date === next.date &&
    previous.timeSlot === next.timeSlot &&
    (previous.scheduleId ?? null) === (next.scheduleId ?? null) &&
    previous.adultPriceId === next.adultPriceId &&
    previous.childPriceId === next.childPriceId;
  if (!sameSelection) return next;

  const adultQty = (Number(previous.adultQty) || 0) + (Number(next.adultQty) || 0);
  const childQty = (Number(previous.childQty) || 0) + (Number(next.childQty) || 0);
  return {
    ...next,
    adultQty,
    childQty,
    totalGuests: adultQty + childQty
  };
}

// 3. Thêm sản phẩm vào giỏ (xử lý cộng dồn số lượng)
function addToCart(productId, quantity = 1, options = {}) {
  const silent = Boolean(options && options.silent);
  if (!silent && !requireCartAuth('thêm trải nghiệm vào giỏ')) {
    return false;
  }
  if (silent && !isCartAuthenticated()) {
    return false;
  }

  const pId = parseInt(productId, 10);
  const qty = parseInt(quantity, 10) || 1;
  const bookingMeta = options && options.bookingMeta ? options.bookingMeta : null;

  let cart = getCart();
  const existingIndex = cart.findIndex(item => parseInt(item.id, 10) === pId);

  if (existingIndex !== -1) {
    cart[existingIndex].quantity = (parseInt(cart[existingIndex].quantity, 10) || 0) + qty;
    cart[existingIndex].selected = true;
    if (bookingMeta) {
      const mergedMeta = mergeBookingMeta(cart[existingIndex].bookingMeta, bookingMeta);
      cart[existingIndex].bookingMeta = mergedMeta;
      cart[existingIndex].price = getBookingUnitPrice(mergedMeta) ?? cart[existingIndex].price;
    }
  } else {
    const product = typeof getProductById === 'function'
      ? getProductById(pId)
      : (typeof products !== 'undefined' ? products.find(p => parseInt(p.id, 10) === pId) : null);
    if (!product) {
      if (!silent) alert('Không tìm thấy thông tin trải nghiệm!');
      return;
    }
    cart.push({
      id: product.id,
      name: product.name,
      price: getBookingUnitPrice(bookingMeta) ?? product.price,
      image: product.image,
      categoryName: product.categoryName,
      location: product.location,
      duration: product.duration,
      quantity: qty,
      selected: true,
      bookingMeta: {
        date: getDefaultDate(),
        timeSlot: DEFAULT_TIME_SLOTS[0],
        availableSlots: (pId % 4) + 3,
        ...(bookingMeta || {})
      }
    });
  }

  saveCart(cart);
  if (typeof renderCart === 'function') renderCart();
  if (!silent) {
    alert('Đã thêm trải nghiệm vào giỏ trải nghiệm của bạn!');
  }
  return true;
}

// 4. Bật/tắt tick chọn trải nghiệm để tính tiền
function toggleSelectItem(productId) {
  if (!requireCartAuth('chỉnh sửa giỏ trải nghiệm')) return;
  const pId = parseInt(productId, 10);
  const cart = getCart();
  const item = cart.find(p => parseInt(p.id, 10) === pId);
  if (item) {
    item.selected = !(item.selected !== false);
    saveCart(cart);
    renderCart();
  }
}

// 5. Cập nhật ngày tham gia hoặc khung giờ ngay trên giỏ
function updateCartItemMeta(productId, field, value) {
  if (!requireCartAuth('chỉnh sửa giỏ trải nghiệm')) return;
  const pId = parseInt(productId, 10);
  const cart = getCart();
  const item = cart.find(p => parseInt(p.id, 10) === pId);
  if (item) {
    item.bookingMeta = item.bookingMeta || {};
    item.bookingMeta[field] = value;
    saveCart(cart);
    renderCart();
  }
}

// 6. Đổi số lượng trực tiếp từ dropdown
function setCartQuantity(productId, newQty) {
  if (!requireCartAuth('chỉnh sửa giỏ trải nghiệm')) return;
  const pId = parseInt(productId, 10);
  const qty = Math.max(1, parseInt(newQty, 10) || 1);
  const cart = getCart();
  const item = cart.find(p => parseInt(p.id, 10) === pId);
  if (item) {
    item.quantity = qty;
    saveCart(cart);
    renderCart();
  }
}

// Giữ lại hàm cũ để tương thích nếu có chỗ khác gọi
function updateQuantity(productId, change) {
  if (!requireCartAuth('chỉnh sửa giỏ trải nghiệm')) return;
  const pId = parseInt(productId, 10);
  let cart = getCart();
  const item = cart.find(p => parseInt(p.id, 10) === pId);
  if (item) {
    item.quantity = (parseInt(item.quantity, 10) || 0) + change;
    if (item.quantity <= 0) {
      cart = cart.filter(p => parseInt(p.id, 10) !== pId);
    }
    saveCart(cart);
    renderCart();
  }
}

// 7. Xóa 1 trải nghiệm khỏi giỏ
function removeFromCart(productId) {
  if (!requireCartAuth('chỉnh sửa giỏ trải nghiệm')) return;
  const pId = parseInt(productId, 10);
  if (confirm('Bạn có chắc chắn muốn xóa trải nghiệm này khỏi giỏ?')) {
    const cart = getCart().filter(p => parseInt(p.id, 10) !== pId);
    saveCart(cart);
    renderCart();
  }
}

// 8. Xóa tất cả trải nghiệm trong giỏ
function clearCart() {
  if (!requireCartAuth('chỉnh sửa giỏ trải nghiệm')) return;
  if (getCart().length === 0) return;
  if (confirm('Bạn có chắc chắn muốn xóa toàn bộ trải nghiệm trong giỏ không?')) {
    saveCart([]);
    renderCart();
  }
}

// 9. Xử lý nút Thanh toán & Đưa vào hành trình
function proceedToCheckout() {
  if (!requireCartAuth('tiến hành thanh toán')) return;
  const selectedItems = getCart()
    .map(enrichProductInfo)
    .filter(item => item.selected !== false);

  if (selectedItems.length === 0) {
    alert('Vui lòng tick chọn ít nhất 1 trải nghiệm để tiến hành thanh toán!');
    return;
  }

  const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  alert(`Xác nhận thanh toán ${selectedItems.length} trải nghiệm với tổng tạm tính ${formatVND(total)}!`);
}

function addSelectedToJourney() {
  if (!requireCartAuth('đưa trải nghiệm vào hành trình')) return;
  const selectedItems = getCart()
    .map(enrichProductInfo)
    .filter(item => item.selected !== false);

  if (selectedItems.length === 0) {
    alert('Vui lòng tick chọn ít nhất 1 trải nghiệm để đưa vào hành trình!');
    return;
  }

  localStorage.setItem('netviet_journey_draft', JSON.stringify(selectedItems));
  window.location.href = 'journey.html';
}

// 10. Hiển thị danh sách giỏ trải nghiệm & Tóm tắt bên phải
function renderCart() {
  const container = document.getElementById('cart-items-body');
  const authMsg = document.getElementById('cart-auth-required');
  const emptyMsg = document.getElementById('empty-cart-message');
  const contentWrapper = document.getElementById('cart-content-wrapper');
  const countElem = document.getElementById('cart-items-count');

  const selectedCountElem = document.getElementById('summary-selected-count');
  const totalGuestsElem = document.getElementById('summary-total-guests');
  const selectedListElem = document.getElementById('summary-selected-list');
  const totalPriceElem = document.getElementById('cart-total-price');

  if (!container) return;

  if (!isCartAuthenticated()) {
    if (authMsg) authMsg.style.display = 'block';
    if (emptyMsg) emptyMsg.style.display = 'none';
    if (contentWrapper) contentWrapper.style.display = 'none';
    return;
  }
  if (authMsg) authMsg.style.display = 'none';

  const rawCart = getCart();
  if (rawCart.length === 0) {
    if (emptyMsg) emptyMsg.style.display = 'block';
    if (contentWrapper) contentWrapper.style.display = 'none';
    return;
  }

  if (emptyMsg) emptyMsg.style.display = 'none';
  if (contentWrapper) contentWrapper.style.display = 'grid';

  const cart = rawCart.map(enrichProductInfo);
  if (countElem) countElem.textContent = String(cart.length);

  // Vẽ các card trải nghiệm ở cột trái
  container.innerHTML = cart.map(item => {
    const subtotal = item.price * item.quantity;
    const isSelected = item.selected !== false;
    const slots = Number(item.bookingMeta.availableSlots) || 6;
    const isLowSlot = slots <= 5;

    const maxOpt = Math.max(10, item.quantity);
    let qtyOptions = '';
    for (let i = 1; i <= maxOpt; i++) {
      qtyOptions += `<option value="${i}" ${i === item.quantity ? 'selected' : ''}>${i} người lớn</option>`;
    }

    const slotList = DEFAULT_TIME_SLOTS.includes(item.bookingMeta.timeSlot)
      ? DEFAULT_TIME_SLOTS
      : [item.bookingMeta.timeSlot, ...DEFAULT_TIME_SLOTS];

    const timeOptions = slotList.map(slot =>
      `<option value="${slot}" ${slot === item.bookingMeta.timeSlot ? 'selected' : ''}>${slot}</option>`
    ).join('');

    return `
      <article class="cart-item-card">
        <div class="cart-check-wrap">
          <input
            type="checkbox"
            class="cart-checkbox"
            ${isSelected ? 'checked' : ''}
            aria-label="Chọn ${item.name}"
            onchange="toggleSelectItem(${item.id})"
          >
        </div>

        <div class="cart-item-body">
          <div class="cart-item-top">
            <div class="cart-item-main">
              <img class="cart-item-thumb" src="${item.image}" alt="${item.name}">
              <div>
                <span class="cart-item-cat">${item.categoryName}</span>
                <h3 class="cart-item-name">
                  <a href="product-detail.html?id=${item.id}">${item.name}</a>
                </h3>
                <div class="cart-item-meta">
                  <div><i class="fa-solid fa-location-dot"></i> ${item.location}</div>
                  <div><i class="fa-regular fa-clock"></i> Thời lượng: ${item.duration}</div>
                </div>
              </div>
            </div>

            <div class="cart-unit-price">
              ${formatVND(item.price)} <small>/người</small>
            </div>
          </div>

          <div class="cart-controls-row">
            <div class="cart-field">
              <label>Ngày tham gia</label>
              <input
                type="date"
                class="cart-input"
                value="${item.bookingMeta.date}"
                onchange="updateCartItemMeta(${item.id}, 'date', this.value)"
              >
            </div>
            <div class="cart-field">
              <label>Khung giờ</label>
              <select class="cart-select" onchange="updateCartItemMeta(${item.id}, 'timeSlot', this.value)">
                ${timeOptions}
              </select>
            </div>
            <div class="cart-field">
              <label>Số lượng</label>
              <select class="cart-select" onchange="setCartQuantity(${item.id}, this.value)">
                ${qtyOptions}
              </select>
            </div>
            <div class="cart-subtotal-box">
              <small>Thành tiền</small>
              <strong>${formatVND(subtotal)}</strong>
            </div>
          </div>

          <div class="cart-item-footer">
            <div class="cart-slot-banner ${isLowSlot ? 'is-low' : 'is-ok'}">
              <i class="fa-regular ${isLowSlot ? 'fa-hourglass-half' : 'fa-circle-check'}"></i>
              <span>${isLowSlot ? `Chỉ còn <strong>${slots} chỗ</strong> cho khung giờ đã chọn.` : `Còn <strong>${slots} chỗ</strong> cho khung giờ đã chọn.`}</span>
            </div>

            <div class="cart-item-actions">
              <a href="product-detail.html?id=${item.id}" class="cart-action-link">
                <i class="fa-solid fa-pen"></i> Chỉnh sửa
              </a>
              <button type="button" class="cart-action-delete" onclick="removeFromCart(${item.id})">
                <i class="fa-regular fa-trash-can"></i> Xóa
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Cập nhật cột Tóm tắt bên phải (CHỈ tính các mục được tick)
  const selectedItems = cart.filter(item => item.selected !== false);
  const totalGuests = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalMoney = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (selectedCountElem) selectedCountElem.textContent = String(selectedItems.length);
  if (totalGuestsElem) totalGuestsElem.textContent = `${totalGuests} lượt`;

  if (selectedListElem) {
    selectedListElem.innerHTML = selectedItems.length > 0
      ? selectedItems.map(item => `
          <div class="summary-row">
            <span>${item.name}</span>
            <strong>${formatVND(item.price * item.quantity)}</strong>
          </div>
        `).join('')
      : '<p style="font-size: 0.85rem; color: #7c8b83; margin: 0;">Chưa chọn trải nghiệm nào.</p>';
  }

  if (totalPriceElem) totalPriceElem.textContent = formatVND(totalMoney);
}

// Khởi chạy khi mở trang
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderCart();
});

// Đồng bộ badge nếu giỏ hàng hoặc trạng thái đăng nhập thay đổi ở tab khác
window.addEventListener('storage', (event) => {
  if (event.key === CART_KEY || event.key === 'netviet_token' || event.key === 'netviet_user') {
    updateCartBadge();
    renderCart();
  }
});