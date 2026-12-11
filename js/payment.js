(() => {
    "use strict";
    const CART_KEY = "netviet_cart";
    const CHECKOUT_KEY = "netviet_checkout_items";
    const COUPON_CODE = "NETVIET10";
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
    const params = new URLSearchParams(window.location.search);
    const source = params.get("source") === "booking" ? "booking" : "cart";
    let orderItems = [];
    let couponApplied = false;
    let isSubmitting = false;
    const METHOD_LABELS = {
        vnpay: "VNPay",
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
    const money = (value) =>
        `${Math.max(0, Number(value) || 0).toLocaleString("vi-VN")}đ`;
    const displayDate = (value) => {
        if (!value) return "Chưa chọn";
        const date = new Date(`${value}T00:00:00`);
        return Number.isNaN(date.getTime())
            ? value
            : date.toLocaleDateString("vi-VN");
    };
    const escapeHtml = (value) =>
        String(value ?? "").replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    // Menu điều hướng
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
        mainNav.addEventListener("click", (event) => {
            if (event.target.closest("a")) setMenuOpen(false);
        });
        window.addEventListener("resize", () => {
            if (window.innerWidth > 768) setMenuOpen(false);
        });
    }
    // Chỉ lấy những dòng vé người dùng đã chọn ở bước giỏ hàng.
    const getCheckoutItems = () => {
        const items = readJSON(CHECKOUT_KEY, []);
        if (!Array.isArray(items)) return [];
        return items.map((item) => {
            const meta = item.bookingMeta || {};
            const quantity = Number(item.quantity) || 0;
            return {
                id: item.id,
                name: item.name || "Trải nghiệm Nét Việt",
                image: item.image || "images/pottery-main.jpg",
                location: item.location || "Việt Nam",
                date: meta.date || meta.experienceDate || "",
                timeSlot: meta.timeSlot || "",
                quantity,
                priceId: Number(meta.priceId ?? meta.price_id),
                scheduleId: Number(meta.scheduleId ?? meta.schedule_id),
                subtotal: (Number(item.price) || 0) * quantity,
                priceLabel: meta.priceLabel || "Vé trải nghiệm",
                guestsLabel: `${quantity} khách`
            };
        });
    };
    const prefillCustomerInfo = () => {
        const profile = readJSON("netviet_account_profile_v1", null);
        if (!profile || typeof profile !== "object") return;
        if (profile.name && $("#customer-name")) {
            $("#customer-name").value = profile.name;
        }
        if (profile.phone && $("#customer-phone")) {
            $("#customer-phone").value = profile.phone;
        }
        if (profile.email && $("#customer-email")) {
            $("#customer-email").value = profile.email;
        }
    };
    const getSubtotal = () =>
        orderItems.reduce((sum, item) => sum + item.subtotal, 0);
    const getDiscount = () =>
        couponApplied ? Math.round(getSubtotal() * 0.1) : 0;
    const updateSummary = () => {
        const subtotal = getSubtotal();
        const discount = getDiscount();
        const totalGuests = orderItems.reduce(
            (sum, item) => sum + item.quantity,
            0
        );
        $("#summary-subtotal").textContent = money(subtotal);
        $("#summary-discount").textContent =
            discount > 0 ? `-${money(discount)}` : "0đ";
        $("#summary-total").textContent = money(subtotal - discount);
        $("#summary-guests").textContent = `${totalGuests} người`;
    };
    const renderItems = () => {
        const container = $("#payment-order-items");
        container.innerHTML = orderItems.map((item) => `
            <article class="order-item">
                <img
                    src="${escapeHtml(item.image)}"
                    alt="${escapeHtml(item.name)}"
                    onerror="this.src='images/pottery-main.jpg'"
                >
                <div>
                    <h3>${escapeHtml(item.name)}</h3>
                    <p>${escapeHtml(item.location)} · ${escapeHtml(item.guestsLabel)}</p>
                    <p>${escapeHtml(item.priceLabel)} · ${escapeHtml(displayDate(item.date))}</p>
                    <strong>${money(item.subtotal)}</strong>
                </div>
            </article>
        `).join("");
        const dates = [...new Set(orderItems.map((item) => displayDate(item.date)))];
        const times = [...new Set(orderItems.map((item) => item.timeSlot || "Chưa chọn"))];
        $("#summary-date").textContent =
            dates.length === 1 ? dates[0] : `${dates.length} lịch`;
        $("#summary-time").textContent =
            times.length === 1 ? times[0] : "Nhiều khung giờ";
        updateSummary();
    };
    // Coupon chỉ được gửi lên backend để backend tự kiểm tra.
    const applyCoupon = () => {
        const input = $("#coupon-input");
        const message = $("#coupon-message");
        const button = $("#apply-coupon");
        const code = input.value.trim().toUpperCase();
        if (couponApplied) {
            couponApplied = false;
            input.disabled = false;
            input.value = "";
            button.textContent = "Áp dụng";
            button.dataset.applied = "false";
            message.textContent = "Đã gỡ mã giảm giá.";
            message.className = "coupon-message";
            updateSummary();
            return;
        }
        if (code === COUPON_CODE) {
            couponApplied = true;
            input.disabled = true;
            button.textContent = "Gỡ mã";
            button.dataset.applied = "true";
            message.textContent =
                "Đã chọn mã NETVIET10. Backend sẽ xác nhận mức giảm khi tạo booking.";
            message.className = "coupon-message success";
        } else {
            couponApplied = false;
            message.textContent = code
                ? "Mã ưu đãi không hợp lệ."
                : "Vui lòng nhập mã ưu đãi.";
            message.className = "coupon-message error";
        }
        updateSummary();
    };
    const setFieldError = (input, message = "") => {
        if (!input) return;
        const error = $(`[data-error-for="${input.id}"]`);
        input.setAttribute("aria-invalid", message ? "true" : "false");
        if (error) error.textContent = message;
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
            setFieldError(nameInput);
        }
        if (!phone) {
            setFieldError(phoneInput, "Vui lòng nhập số điện thoại.");
            firstInvalid ||= phoneInput;
        } else if (!phonePattern.test(phone)) {
            setFieldError(phoneInput, "Số điện thoại chưa đúng định dạng.");
            firstInvalid ||= phoneInput;
        } else {
            setFieldError(phoneInput);
        }
        if (!email) {
            setFieldError(emailInput, "Vui lòng nhập email.");
            firstInvalid ||= emailInput;
        } else if (!emailPattern.test(email)) {
            setFieldError(emailInput, "Email chưa đúng định dạng.");
            firstInvalid ||= emailInput;
        } else {
            setFieldError(emailInput);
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
    modal?.addEventListener("click", (event) => {
        if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal && !modal.hidden) {
            closeModal();
        }
    });
    const showResult = (title, message, summaryHtml) => {
        if (!modal || !modalSummary) {
            alert(`${title}\n${message}`);
            return;
        }
        $("#payment-modal-title").textContent = title;
        modal.querySelector("p").textContent = message;
        modalSummary.innerHTML = summaryHtml;
        modal.hidden = false;
        modalClose?.focus();
    };
    const updateCartBadge = () => {
        const badge = $("#cart-count-badge");
        if (!badge) return;
        const cart = readJSON(CART_KEY, []);
        const count = Array.isArray(cart)
            ? cart.reduce(
                (sum, item) => sum + (Number(item?.quantity) > 0
                    ? Number(item.quantity)
                    : 0),
                0
            )
            : 0;
        badge.textContent = String(count);
        badge.closest("a")?.setAttribute(
            "aria-label",
            `Giỏ hàng, ${count} sản phẩm`
        );
    };
    const buildPaymentPayload = () => ({
        items: orderItems.map((item) => ({
            experience_id: Number(item.id),
            price_id: Number(item.priceId),
            schedule_id: Number(item.scheduleId),
            experience_date: item.date,
            quantity: Number(item.quantity)
        })),
        discount_code: couponApplied ? COUPON_CODE : null
    });
    const validateCheckoutData = () => {
        if (!orderItems.length) {
            return "Không có vé nào được chọn để thanh toán.";
        }
        for (const item of orderItems) {
            if (
                !Number.isInteger(Number(item.id)) ||
                !Number.isInteger(item.priceId) ||
                item.priceId <= 0 ||
                !Number.isInteger(item.scheduleId) ||
                item.scheduleId <= 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0 ||
                !/^\d{4}-\d{2}-\d{2}$/.test(item.date)
            ) {
                return `Thông tin vé của "${item.name}" chưa đầy đủ. Vui lòng quay lại giỏ hàng và chọn lại lịch.`;
            }
        }
        return "";
    };
    const confirmPayment = async (event) => {
        event.preventDefault();
        if (isSubmitting) return;
        const token = localStorage.getItem("netviet_token");
        if (!token) {
            alert("Bạn cần đăng nhập trước khi đặt chỗ.");
            window.location.href = "account.html?mode=login";
            return;
        }
        if (!validateForm()) return;
        const validationMessage = validateCheckoutData();
        if (validationMessage) {
            alert(validationMessage);
            return;
        }
        const method = $('input[name="payment-method"]:checked')?.value;
        if (!["vnpay", "onsite"].includes(method)) {
            alert("Phương thức thanh toán này hiện chưa được tích hợp.");
            return;
        }
        const submitButton = $("#confirm-payment");
        const originalText = submitButton.textContent;
        isSubmitting = true;
        submitButton.disabled = true;
        submitButton.textContent = "Đang tạo yêu cầu...";
        try {
            const endpoint = method === "vnpay"
                ? "/payment/vnpay"
                : "/payment/offline";
            const result = await apiRequest(endpoint, {
                method: "POST",
                body: JSON.stringify(buildPaymentPayload())
            });
            if (!result?.success || !result?.data) {
                throw new Error(result?.message || "Không thể tạo yêu cầu đặt chỗ.");
            }
            if (method === "vnpay") {
                const paymentUrl = result.data.payment_url;
                if (!paymentUrl) {
                    throw new Error("Backend chưa trả về đường dẫn thanh toán VNPay.");
                }
                // Chuyển sang cổng VNPay Sandbox.
                window.location.href = paymentUrl;
                return;
            }
            const bookingId = result.data.booking_id;
            showResult(
                "Đã tạo yêu cầu đặt chỗ",
                "Booking đã được tạo với trạng thái chưa thanh toán. Bạn thanh toán tại địa điểm trải nghiệm.",
                `
                    <div>
                        <span>Mã đặt chỗ</span>
                        <strong>${escapeHtml(bookingId)}</strong>
                    </div>
                    <div>
                        <span>Trạng thái thanh toán</span>
                        <strong>Chưa thanh toán</strong>
                    </div>
                    <div>
                        <span>Tổng tiền theo hệ thống</span>
                        <strong>${money(result.data.total_amount)}</strong>
                    </div>
                    <div>
                        <span>Giảm giá</span>
                        <strong>${money(result.data.discount_amount)}</strong>
                    </div>
                `
            );
        } catch (error) {
            const message = error?.message || "Đã xảy ra lỗi khi tạo thanh toán.";
            if (/token|đăng nhập|unauthorized|401/i.test(message)) {
                alert("Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.");
                window.location.href = "account.html?mode=login";
                return;
            }
            alert(message);
        } finally {
            isSubmitting = false;
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    };
    document.addEventListener("DOMContentLoaded", () => {
        const form = $("#payment-form");
        if (!form) return;
        // Chỉ hai phương thức này đã có API backend.
        $$('input[name="payment-method"]').forEach((input) => {
            if (["momo", "bank"].includes(input.value)) {
                input.disabled = true;
                input.checked = false;
                const label = input.closest(".method-option");
                if (label) {
                    label.style.opacity = "0.45";
                    label.style.cursor = "not-allowed";
                    const note = label.querySelector(".method-copy small");
                    if (note) note.textContent = "Chưa được tích hợp trong phiên bản hiện tại.";
                }
            }
        });
        const vnpayOption = $('input[name="payment-method"][value="vnpay"]');
        if (vnpayOption) vnpayOption.checked = true;
        orderItems = source === "cart" ? getCheckoutItems() : [];
        updateCartBadge();
        if (!orderItems.length) {
            form.hidden = true;
            $("#payment-empty").hidden = false;
            return;
        }
        $("#edit-order-link").href = "cart.html";
        prefillCustomerInfo();
        renderItems();
        $$("#payment-form input").forEach((input) => {
            input.addEventListener("input", () => setFieldError(input));
        });
        $("#apply-coupon")?.addEventListener("click", applyCoupon);
        $("#coupon-input")?.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                applyCoupon();
            }
        });
        form.addEventListener("submit", confirmPayment);
        // Gỡ nội dung thông báo giả lập cũ.
        const modalDescription = modal?.querySelector("p");
        if (modalDescription) {
            modalDescription.textContent = "Thông tin kết quả đặt chỗ từ hệ thống Nét Việt.";
        }
    });
})();
