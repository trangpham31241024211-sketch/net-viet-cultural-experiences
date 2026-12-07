(() => {
    "use strict";

    const CART_KEY = "netviet_cart";
    const BOOKING_KEY = "netviet_booking_draft";
    const PROFILE_KEY = "netviet_account_profile_v1";
    const COUPON_CODE = "NETVIET10";
    const COUPON_RATE = 0.1;

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    const params = new URLSearchParams(window.location.search);
    const source = params.get("source") === "booking" ? "booking" : "cart";

    let orderItems = [];
    let discountRate = 0;

    const METHOD_LABELS = {
        momo: "Ví điện tử MoMo",
        vnpay: "VNPay QR",
        bank: "Chuyển khoản ngân hàng",
        onsite: "Thanh toán tại địa điểm"
    };

    const readJSON = (key, fallback) => {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch {
            return fallback;
        }
    };

    const money = (value) => `${Math.max(0, Number(value) || 0).toLocaleString("vi-VN")}đ`;

    const displayDate = (value) => {
        if (!value) return "Chưa chọn";
        const date = new Date(`${value}T00:00:00`);
        return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
    };

    const escapeHtml = (value) =>
        String(value ?? "").replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const menuToggle = $(".menu-toggle");
    const mainNav = $("#main-nav");
    if (menuToggle && mainNav) {
        const setMenuOpen = (open) => {
            menuToggle.setAttribute("aria-expanded", String(open));
            menuToggle.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
            mainNav.classList.toggle("is-open", open);
        };
        menuToggle.addEventListener("click", () => {
            setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
        });
        mainNav.addEventListener("click", (e) => {
            if (e.target.closest("a")) setMenuOpen(false);
        });
        window.addEventListener("resize", () => {
            if (window.innerWidth > 768) setMenuOpen(false);
        });
    }

    const getBookingItem = () => {
        const draft = readJSON(BOOKING_KEY, null);
        if (!draft) return [];
        const totalGuests = Number(draft.totalGuests) || (Number(draft.adultQty || 0) + Number(draft.childQty || 0));

        return [{
            id: draft.productId,
            name: draft.name || "Trải nghiệm văn hóa",
            image: draft.image || "images/pottery-main.jpg",
            location: draft.location || "Việt Nam",
            date: draft.date || "",
            timeSlot: draft.timeSlot || "",
            quantity: totalGuests || 1,
            price: totalGuests > 0 ? Number(draft.totalPrice || 0) / totalGuests : Number(draft.totalPrice || 0),
            subtotal: Number(draft.totalPrice || 0),
            guestsLabel: [
                Number(draft.adultQty) ? `${draft.adultQty} người lớn` : "",
                Number(draft.childQty) ? `${draft.childQty} trẻ em` : ""
            ].filter(Boolean).join(", ") || `${totalGuests || 1} khách`
        }];
    };

    const getCartItems = () => {
        const cart = readJSON(CART_KEY, []);
        if (!Array.isArray(cart)) return [];

        return cart
            .filter((item) => item.selected !== false)
            .map((item) => {
                const quantity = Math.max(1, Number(item.quantity) || 1);
                const price = Number(item.price) || 0;
                const meta = item.bookingMeta || {};
                return {
                    id: item.id,
                    name: item.name || "Trải nghiệm Nét Việt",
                    image: item.image || "images/pottery-main.jpg",
                    location: item.location || "Việt Nam",
                    date: meta.date || "",
                    timeSlot: meta.timeSlot || "",
                    quantity,
                    price,
                    subtotal: price * quantity,
                    guestsLabel: `${quantity} khách`
                };
            });
    };

    const prefillCustomerInfo = () => {
        const profile = readJSON(PROFILE_KEY, null);
        if (!profile || typeof profile !== "object") return;
        if (profile.name && $("#customer-name")) $("#customer-name").value = profile.name;
        if (profile.phone && $("#customer-phone")) $("#customer-phone").value = profile.phone;
        if (profile.email && $("#customer-email")) $("#customer-email").value = profile.email;
    };

    const getSubtotal = () => orderItems.reduce((sum, item) => sum + item.subtotal, 0);
    const getDiscount = () => Math.round(getSubtotal() * discountRate);

    const updateSummary = () => {
        const subtotal = getSubtotal();
        const discount = getDiscount();
        const totalGuests = orderItems.reduce((sum, item) => sum + item.quantity, 0);

        $("#summary-subtotal").textContent = money(subtotal);
        $("#summary-discount").textContent = discount > 0 ? `-${money(discount)}` : "0đ";
        $("#summary-total").textContent = money(subtotal - discount);
        $("#summary-guests").textContent = `${totalGuests} người`;
    };

    const renderItems = () => {
        const container = $("#payment-order-items");
        container.innerHTML = orderItems.map((item) => `
            <article class="order-item">
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" onerror="this.src='images/pottery-main.jpg'">
                <div>
                    <h3>${escapeHtml(item.name)}</h3>
                    <p>${escapeHtml(item.location)} · ${escapeHtml(item.guestsLabel)}</p>
                    <strong>${money(item.subtotal)}</strong>
                </div>
            </article>
        `).join("");

        const dates = [...new Set(orderItems.map((i) => displayDate(i.date)))];
        const times = [...new Set(orderItems.map((i) => i.timeSlot || "Chưa chọn"))];

        $("#summary-date").textContent = dates.length === 1 ? dates[0] : `${dates.length} lịch`;
        $("#summary-time").textContent = times.length === 1 ? times[0] : "Nhiều khung giờ";
        updateSummary();
    };

    const applyCoupon = () => {
        const input = $("#coupon-input");
        const message = $("#coupon-message");
        const btn = $("#apply-coupon");
        const code = input.value.trim().toUpperCase();

        if (discountRate > 0 && btn.dataset.applied === "true") {
            discountRate = 0;
            input.value = "";
            input.disabled = false;
            btn.textContent = "Áp dụng";
            btn.dataset.applied = "false";
            message.textContent = "Đã gỡ mã giảm giá.";
            message.className = "coupon-message";
            updateSummary();
            return;
        }

        if (code === COUPON_CODE) {
            discountRate = COUPON_RATE;
            input.disabled = true;
            btn.textContent = "Gỡ mã";
            btn.dataset.applied = "true";
            message.textContent = "Áp dụng thành công mã NETVIET10 (giảm 10%).";
            message.className = "coupon-message success";
        } else {
            discountRate = 0;
            message.textContent = code ? "Mã ưu đãi không hợp lệ hoặc đã hết hạn." : "Vui lòng nhập mã ưu đãi.";
            message.className = "coupon-message error";
        }
        updateSummary();
    };

    const setFieldError = (input, message = "") => {
        if (!input) return;
        const err = $(`[data-error-for="${input.id}"]`);
        input.setAttribute("aria-invalid", message ? "true" : "false");
        if (err) err.textContent = message;
    };

    const validateForm = () => {
        const nameInput = $("#customer-name");
        const phoneInput = $("#customer-phone");
        const emailInput = $("#customer-email");

        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        const email = emailInput.value.trim();
        const phonePattern = /^[0-9+\s().-]{9,15}$/;
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        let firstInvalid = null;

        if (!name) {
            setFieldError(nameInput, "Vui lòng nhập họ và tên.");
            firstInvalid ||= nameInput;
        } else {
            setFieldError(nameInput, "");
        }

        if (!phone) {
            setFieldError(phoneInput, "Vui lòng nhập số điện thoại.");
            firstInvalid ||= phoneInput;
        } else if (!phonePattern.test(phone)) {
            setFieldError(phoneInput, "Số điện thoại chưa đúng định dạng.");
            firstInvalid ||= phoneInput;
        } else {
            setFieldError(phoneInput, "");
        }

        if (!email) {
            setFieldError(emailInput, "Vui lòng nhập email.");
            firstInvalid ||= emailInput;
        } else if (!emailPattern.test(email)) {
            setFieldError(emailInput, "Email chưa đúng định dạng.");
            firstInvalid ||= emailInput;
        } else {
            setFieldError(emailInput, "");
        }

        if (firstInvalid) {
            firstInvalid.focus();
            return false;
        }
        return true;
    };

    const modal = $("#payment-modal");
    const modalSummary = $("#payment-modal-summary");
    const modalClose = $("#payment-modal-close");

    const closeModal = () => {
        if (modal) modal.hidden = true;
    };

    modalClose?.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal && !modal.hidden) closeModal();
    });

    const confirmPayment = (event) => {
        event.preventDefault();
        if (!validateForm()) return;

        const method = $('input[name="payment-method"]:checked')?.value || "momo";
        const order = {
            source,
            customer: {
                name: $("#customer-name").value.trim(),
                phone: $("#customer-phone").value.trim(),
                email: $("#customer-email").value.trim(),
                note: $("#customer-note").value.trim()
            },
            items: orderItems,
            subtotal: getSubtotal(),
            discount: getDiscount(),
            total: getSubtotal() - getDiscount(),
            paymentMethod: method,
            status: "pending_demo",
            createdAt: new Date().toISOString()
        };

        try {
            localStorage.setItem("netviet_payment_draft", JSON.stringify(order));
        } catch {
            /* ignore */
        }

        if (modal && modalSummary) {
            modalSummary.innerHTML = `
                <div><span>Khách hàng</span><strong>${escapeHtml(order.customer.name)}</strong></div>
                <div><span>Phương thức</span><strong>${escapeHtml(METHOD_LABELS[method] || method)}</strong></div>
                <div><span>Tổng thanh toán</span><strong>${money(order.total)}</strong></div>
            `;
            modal.hidden = false;
            modalClose?.focus();
        }
    };

    const updateCartBadge = () => {
        const badge = $("#cart-count-badge");
        if (!badge) return;
        const cart = readJSON(CART_KEY, []);
        const count = Array.isArray(cart)
            ? cart.reduce((sum, item) => sum + (Number(item?.quantity) > 0 ? Number(item.quantity) : 0), 0)
            : 0;
        badge.textContent = String(count);
        badge.closest("a")?.setAttribute("aria-label", `Giỏ hàng, ${count} sản phẩm`);
    };

    document.addEventListener("DOMContentLoaded", () => {
        orderItems = source === "booking" ? getBookingItem() : getCartItems();
        updateCartBadge();

        if (!orderItems.length) {
            $("#payment-form").hidden = true;
            $("#payment-empty").hidden = false;
            return;
        }

        $("#edit-order-link").href = source === "booking"
            ? `booking-detail.html?id=${encodeURIComponent(orderItems[0].id || "")}`
            : "cart.html";

        prefillCustomerInfo();
        renderItems();

        $$("#payment-form input").forEach((input) => {
            input.addEventListener("input", () => setFieldError(input, ""));
        });

        $("#apply-coupon").addEventListener("click", applyCoupon);
        $("#coupon-input").addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                applyCoupon();
            }
        });
        $("#payment-form").addEventListener("submit", confirmPayment);
    });
})();