(() => {
    "use strict";

    const CART_KEY = "netviet_cart";
    const BOOKING_KEY = "netviet_booking_draft";
    const JOURNEY_BOOKING_KEY = "netviet_journey_booking_draft";
    const PROFILE_KEY = "netviet_account_profile_v1";
    let appliedCouponCode = "";
let discountAmount = 0;
let applyingCoupon = false;

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    const params = new URLSearchParams(window.location.search);
    let source = params.get("source") === "booking"
        ? "booking"
        : params.get("source") === "journey"
            ? "journey"
            : "cart";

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

    if (params.has("vnpay_status") && readJSON(JOURNEY_BOOKING_KEY, null)) {
        source = "journey";
    }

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
        const totalGuests = Number(draft.totalGuests || draft.guests) || (Number(draft.adultQty || 0) + Number(draft.childQty || 0));
        const common = {
            id: draft.productId || draft.experienceId,
            name: draft.name || "Trải nghiệm văn hóa",
            image: draft.image || "images/pottery-main.jpg",
            location: draft.location || "Việt Nam",
            date: draft.date || "",
            scheduleId: draft.scheduleId || null,
            timeSlot: draft.timeSlot || ""
        };
        const lines = [];
        const adultQty = Math.max(0, Number(draft.adultQty) || 0);
        const childQty = Math.max(0, Number(draft.childQty) || 0);

        if (adultQty > 0) {
            lines.push({
                ...common,
                priceId: draft.adultPriceId || draft.priceId || null,
                quantity: adultQty,
                price: Number(draft.adultPrice) || 0,
                subtotal: adultQty * (Number(draft.adultPrice) || 0),
                guestsLabel: `${adultQty} người lớn`
            });
        }
        if (childQty > 0) {
            lines.push({
                ...common,
                priceId: draft.childPriceId || draft.priceId || null,
                quantity: childQty,
                price: Number(draft.childPrice) || 0,
                subtotal: childQty * (Number(draft.childPrice) || 0),
                guestsLabel: `${childQty} trẻ em`
            });
        }

        if (lines.length > 1 && lines[0].priceId && lines[0].priceId === lines[1].priceId) {
            lines[0].quantity += lines[1].quantity;
            lines[0].subtotal += lines[1].subtotal;
            lines[0].guestsLabel += `, ${lines[1].guestsLabel}`;
            lines.splice(1, 1);
        }
        return lines.length ? lines : [{
            ...common,
            quantity: totalGuests || 1,
            price: totalGuests > 0 ? Number(draft.totalPrice || 0) / totalGuests : Number(draft.totalPrice || 0),
            subtotal: Number(draft.totalPrice || 0),
            guestsLabel: `${totalGuests || 1} khách`
        }];
    };

    const getCartItems = (cart = readJSON(CART_KEY, [])) => {
        if (!Array.isArray(cart)) return [];

        return cart
            .filter((item) => item.selected !== false)
            .map((item) => {
                const quantity = Math.max(1, Number(item.quantity) || 1);
                const price = Number(item.price) || 0;
                const meta = item.bookingMeta || {};
                const common = {
                    id: item.id,
                    name: item.name || "Trải nghiệm Nét Việt",
                    image: item.image || "images/pottery-main.jpg",
                    location: item.location || "Việt Nam",
                    date: meta.date || "",
                    scheduleId: meta.scheduleId || null,
                    timeSlot: meta.timeSlot || "",
                    journeyStopId: meta.journeyStopId || null,
                    quantity,
                    price,
                    subtotal: price * quantity,
                    guestsLabel: `${quantity} khách`
                };
                const lines = [];
                const adultQty = Math.max(0, Number(meta.adultQty) || 0);
                const childQty = Math.max(0, Number(meta.childQty) || 0);
                if (adultQty > 0 && meta.adultPriceId) {
                    const adultUnitPrice = meta.adultPrice !== undefined && meta.adultPrice !== null
                        ? Number(meta.adultPrice)
                        : price;
                    lines.push({
                        ...common,
                        priceId: meta.adultPriceId,
                        quantity: adultQty,
                        price: adultUnitPrice,
                        subtotal: adultQty * adultUnitPrice,
                        guestsLabel: `${adultQty} người lớn`
                    });
                }
                if (childQty > 0 && meta.childPriceId) {
                    const childUnitPrice = meta.childPrice !== undefined && meta.childPrice !== null
                        ? Number(meta.childPrice)
                        : price;
                    lines.push({
                        ...common,
                        priceId: meta.childPriceId,
                        quantity: childQty,
                        price: childUnitPrice,
                        subtotal: childQty * childUnitPrice,
                        guestsLabel: `${childQty} trẻ em`
                    });
                }
                const pricedQuantity = lines.reduce((total, line) => total + line.quantity, 0);
                const unpricedQuantity = Math.max(0, quantity - pricedQuantity);
                if (lines.length && unpricedQuantity > 0) {
                    lines.push({
                        ...common,
                        priceId: item.priceId || null,
                        quantity: unpricedQuantity,
                        subtotal: price * unpricedQuantity,
                        guestsLabel: `${unpricedQuantity} khách`
                    });
                }
                return lines.length ? lines : [{ ...common, priceId: item.priceId || null }];
            })
            .flat();
    };

    const getJourneyItems = () => {
        const draft = readJSON(JOURNEY_BOOKING_KEY, null);
        return Array.isArray(draft?.items) ? getCartItems(draft.items) : [];
    };

    const getJourneyId = () => {
        const draft = readJSON(JOURNEY_BOOKING_KEY, null);
        const id = Number(params.get("journey_id") || draft?.journeyId);
        return Number.isSafeInteger(id) && id > 0 ? id : null;
    };

    const resolvePaymentPriceIds = async () => Promise.all(orderItems.map(async (item) => {
        if (Number.isSafeInteger(Number(item.priceId)) && Number(item.priceId) > 0) return item;
        if (typeof apiRequest !== "function") {
            throw new Error("Không thể tải bảng giá để xác nhận giá trải nghiệm.");
        }
        const result = await apiRequest(`/pricing/${encodeURIComponent(item.id)}`);
        const rows = Array.isArray(result?.data) ? result.data : [];
        const defaults = rows.filter((row) => Number(row.is_default) === 1);
        if (defaults.length !== 1 || Number(defaults[0].price_from) !== Number(defaults[0].price_to)) {
            throw new Error(`Trải nghiệm "${item.name}" cần chọn một mức giá cụ thể trước khi thanh toán.`);
        }
        return { ...item, priceId: Number(defaults[0].price_id) };
    }));

    const prefillCustomerInfo = () => {
        const authUser = readJSON("netviet_user", null);
        const profile = readJSON(PROFILE_KEY, null);
        const name = authUser?.full_name || profile?.name || "";
        const phone = authUser?.phone || profile?.phone || "";
        const email = authUser?.email || profile?.email || "";
        if (name && $("#customer-name")) $("#customer-name").value = name;
        if (phone && $("#customer-phone")) $("#customer-phone").value = phone;
        if (email && $("#customer-email")) $("#customer-email").value = email;
    };

    const getSubtotal = () => orderItems.reduce((sum, item) => sum + item.subtotal, 0);
const getDiscount = () => discountAmount;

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

    
const applyCoupon = async () => {
    const input = $("#coupon-input");
    const message = $("#coupon-message");
    const btn = $("#apply-coupon");

    if (applyingCoupon) return;

    // Gỡ voucher
    if (appliedCouponCode) {
        appliedCouponCode = "";
        discountAmount = 0;

        input.value = "";
        input.disabled = false;
        btn.textContent = "Áp dụng";
        btn.dataset.applied = "false";

        message.textContent = "Đã gỡ mã giảm giá.";
        message.className = "coupon-message";

        updateSummary();
        return;
    }

    const code = input.value.trim().toUpperCase();

    if (!code) {
        message.textContent = "Vui lòng nhập mã ưu đãi.";
        message.className = "coupon-message error";
        return;
    }

    if (getSubtotal() <= 0) {
        message.textContent = "Đơn hàng không hợp lệ.";
        message.className = "coupon-message error";
        return;
    }

    applyingCoupon = true;
    btn.disabled = true;
    btn.textContent = "Đang kiểm tra...";

    try {
        const query = new URLSearchParams({
            code,
            order_amount: String(getSubtotal()),
            apply_to: source === "journey" ? "journey" : "experience"
        });

        const json = await apiRequest(
            `/vouchers/validate?${query.toString()}`
        );

        if (!json.success || !json.data) {
            throw new Error(json.message || "Không thể áp dụng voucher.");
        }

        appliedCouponCode = json.data.code;
        discountAmount = Number(json.data.discount_amount) || 0;

        input.value = appliedCouponCode;
        input.disabled = true;

        btn.textContent = "Gỡ mã";
        btn.dataset.applied = "true";

        message.textContent =
            `Áp dụng thành công ${appliedCouponCode}, giảm ${money(discountAmount)}.`;
        message.className = "coupon-message success";

        updateSummary();
    } catch (error) {
        appliedCouponCode = "";
        discountAmount = 0;

        btn.dataset.applied = "false";
        btn.textContent = "Áp dụng";

        message.textContent =
            error.message || "Voucher không hợp lệ hoặc đã hết hạn.";
        message.className = "coupon-message error";

        updateSummary();
    } finally {
        applyingCoupon = false;
        btn.disabled = false;

        if (!appliedCouponCode) {
            btn.textContent = "Áp dụng";
        }
    }
};


    const setFieldError = (input, message = "") => {
        if (!input) return;
        const err = $(`[data-error-for="${input.id}"]`);
        input.setAttribute("aria-invalid", message ? "true" : "false");
        if (err) err.textContent = message;
    };

    const validateForm = () => true;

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

    const showPaymentResultModal = ({ title, desc, rowsHtml, isError = false }) => {
        const titleEl = $("#payment-modal-title");
        const descEl = modal?.querySelector("p");
        const badgeEl = modal?.querySelector(".nv-modal-badge");
        if (titleEl) titleEl.textContent = title;
        if (descEl) descEl.textContent = desc;
        if (badgeEl) {
            badgeEl.style.background = isError ? "#fdeaea" : "";
            badgeEl.style.color = isError ? "#c53b2f" : "";
        }
        if (modal && modalSummary) {
            modalSummary.innerHTML = rowsHtml;
            modal.hidden = false;
            modalClose?.focus();
        }
    };

    const confirmPayment = async (event) => {
        event.preventDefault();
        if (!validateForm()) return;

        const token = typeof getAuthToken === "function"
            ? getAuthToken()
            : (localStorage.getItem("netviet_token") || "");
        if (!token) {
            alert("Vui lòng đăng nhập tài khoản trước khi thanh toán đặt chỗ!");
            window.location.href = "account.html";
            return;
        }

        const method = $('input[name="payment-method"]:checked')?.value || "vnpay";
        const couponCode = appliedCouponCode;
        const customerNote = $("#customer-note")?.value.trim() || "";

        const submitBtn = $("#confirm-payment");
        const paymentError = $("#payment-error");
        const paymentErrorMessage = $("#payment-error-message");
        const returnBookingLink = $("#payment-return-booking");
        if (paymentError) paymentError.hidden = true;
        if (paymentErrorMessage) paymentErrorMessage.textContent = "";
        if (returnBookingLink) returnBookingLink.hidden = true;
        let savedBooking = null;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Đang chuyển sang cổng thanh toán...";
        }

        try {
            const pricedItems = await resolvePaymentPriceIds();
            const journeyId = source === "journey" ? getJourneyId() : null;
            if (source === "journey" && !journeyId) {
                throw new Error("Không xác định được hành trình cần đặt.");
            }
            const payload = {
                items: pricedItems.map((it) => ({
                    experience_id: Number(it.id),
                    journey_stop_id: it.journeyStopId ? Number(it.journeyStopId) : null,
                    price_id: Number(it.priceId),
                    schedule_id: it.scheduleId ? Number(it.scheduleId) : null,
                    experience_date: it.date || new Date().toISOString().slice(0, 10),
                    quantity: Number(it.quantity) || 1
                })),
                ...(journeyId ? { journey_id: journeyId } : {}),
                coupon_code: couponCode,
                customer_note: customerNote,
                payment_method: method
            };

            if (method === "vnpay") {
                const json = await apiRequest("/payment/vnpay/create-payment-url", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                if (!json.data?.payment_url) {
                    throw new Error("Không nhận được đường dẫn thanh toán VNPay.");
                }
                // Chuyển sang trang VNPay Sandbox thật
                window.location.href = json.data.payment_url;
                return;
            }

            // Các phương thức trả sau / chuyển khoản / MoMo demo lưu booking vào MySQL
            const json = await apiRequest("/payment/offline-booking", {
                method: "POST",
                body: JSON.stringify({ ...payload, payment_method: method })
            });
            if (json.success !== true || !json.data || typeof json.data !== "object") {
                throw new Error(json.message || "Không nhận được xác nhận tạo booking từ Backend.");
            }
            savedBooking = json.data;
            const bookingId = Number(savedBooking?.booking_id);
            if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
                throw new Error("Booking đã được gửi nhưng không nhận được mã booking hợp lệ.");
            }

            if (source === "cart") localStorage.removeItem(CART_KEY);
            if (source === "booking") localStorage.removeItem(BOOKING_KEY);
            if (source === "journey") localStorage.removeItem(JOURNEY_BOOKING_KEY);
            updateCartBadge();

            const isAutoSimulation = method === "momo" || method === "bank";
            let simulatedPayment = null;
            if (isAutoSimulation) {
                try {
                    const simulation = await apiRequest("/payment/simulate", {
                        method: "POST",
                        body: JSON.stringify({ booking_id: bookingId, outcome: "success" })
                    });
                    if (
                        simulation.success !== true ||
                        Number(simulation.data?.booking_id) !== bookingId ||
                        simulation.data?.payment_status !== "paid" ||
                        simulation.data?.transaction_status !== "success" ||
                        Number(simulation.data?.amount) !== Number(savedBooking.total_amount)
                    ) {
                        throw new Error("Backend chưa xác nhận thanh toán mô phỏng thành công.");
                    }
                    simulatedPayment = simulation.data;
                } catch {
                    let verification;
                    try {
                        verification = await apiRequest(`/payment/transactions/${bookingId}`);
                    } catch {
                        throw new Error(
                            `Booking #NV${String(bookingId).padStart(5, "0")} đã được lưu, nhưng không xác minh được kết quả mô phỏng. Vui lòng kiểm tra trạng thái booking trước khi thử lại để tránh tạo đơn trùng.`
                        );
                    }

                    const verificationData = verification.data || {};
                    const transactions = Array.isArray(verificationData.transactions)
                        ? verificationData.transactions
                        : [];
                    const successfulTransaction = transactions.find(
                        (transaction) =>
                            transaction.transaction_status === "success" &&
                            Number(transaction.amount) === Number(savedBooking.total_amount)
                    );
                    if (
                        verification.success !== true ||
                        Number(verificationData.booking?.booking_id) !== bookingId ||
                        Number(verificationData.booking?.total_amount) !== Number(savedBooking.total_amount) ||
                        verificationData.booking?.payment_status !== "paid" ||
                        !successfulTransaction
                    ) {
                        throw new Error(
                            `Booking #NV${String(bookingId).padStart(5, "0")} đã được lưu nhưng vẫn chưa xác nhận thanh toán. Vui lòng kiểm tra booking trước khi thử lại để tránh tạo đơn trùng.`
                        );
                    }
                    simulatedPayment = {
                        payment_status: "paid",
                        transaction_status: "success",
                        transaction_code: successfulTransaction.transaction_code || successfulTransaction.txn_ref
                    };
                }
            }

            showPaymentResultModal({
                title: isAutoSimulation ? "Thanh toán mô phỏng thành công" : "Đã ghi nhận đặt chỗ",
                desc: isAutoSimulation
                    ? "Backend đã ghi nhận thanh toán mô phỏng thành công. Đây không phải giao dịch MoMo hoặc chuyển khoản thật."
                    : "Đặt chỗ đã được lưu. Bạn sẽ thanh toán tại địa điểm.",
                rowsHtml: `
                    <div><span>Mã đặt chỗ</span><strong>#NV${String(bookingId).padStart(5, "0")}</strong></div>
                    <div><span>Phương thức</span><strong>${escapeHtml(METHOD_LABELS[method] || method)}</strong></div>
                    ${simulatedPayment?.transaction_code ? `<div><span>Mã giao dịch mô phỏng</span><strong>${escapeHtml(simulatedPayment.transaction_code)}</strong></div>` : ""}
                    <div><span>Tổng thanh toán</span><strong>${money(savedBooking.total_amount)}</strong></div>
                    ${journeyId ? `<div><span>Hành trình</span><strong><a href="journey-detail.html?id=${journeyId}">Xem hành trình đã lưu</a></strong></div>` : ""}
                `
            });
        } catch (err) {
            if (savedBooking) {
                showPaymentResultModal({
                    title: "Booking đã được lưu",
                    desc: err.message || "Booking đã được tạo nhưng chưa xác nhận được thanh toán. Vui lòng kiểm tra trạng thái trước khi thử lại để tránh tạo đơn trùng.",
                    rowsHtml: `
                        <div><span>Mã đặt chỗ</span><strong>${savedBooking.booking_id ? `#NV${String(savedBooking.booking_id).padStart(5, "0")}` : "Chưa xác định"}</strong></div>
                        <div><span>Phương thức</span><strong>${escapeHtml(METHOD_LABELS[method] || method)}</strong></div>
                        <div><span>Tổng thanh toán</span><strong>${money(savedBooking.total_amount)}</strong></div>
                    `,
                    isError: true
                });
                return;
            }

            if (err.status === 401) {
                alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
                window.location.href = "account.html";
                return;
            }

            const isOfflineSlotError =
                method !== "vnpay" &&
                err.status === 409 &&
                ["SLOT_CAPACITY_EXCEEDED", "SLOT_CLOSED"].includes(err.code);

            if (isOfflineSlotError && paymentError && paymentErrorMessage) {
                paymentErrorMessage.textContent = err.message || "Khung giờ đã thay đổi. Vui lòng chọn lại lịch.";
                paymentError.hidden = false;
                if ((source === "booking" || source === "journey") && returnBookingLink) {
                    returnBookingLink.hidden = false;
                    if (source === "journey") {
                        const journeyId = getJourneyId();
                        if (journeyId) returnBookingLink.href = `itinerary-booking.html?journey_id=${journeyId}`;
                    }
                }
                paymentError.focus?.();
            } else {
                alert(err.message || "Có lỗi xảy ra khi xử lý thanh toán.");
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = Boolean(savedBooking);
                submitBtn.textContent = savedBooking ? "Booking đã được ghi nhận" : "Xác nhận đặt chỗ";
            }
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
        const vnpayStatus = params.get("vnpay_status");
        if (vnpayStatus) {
            const bId = params.get("booking_id");
            const txnRef = params.get("txn_ref");
            const amount = Number(params.get("amount") || 0);
            const code = params.get("code");

            if (vnpayStatus === "success") {
                localStorage.removeItem(CART_KEY);
                localStorage.removeItem(BOOKING_KEY);
                localStorage.removeItem(JOURNEY_BOOKING_KEY);
                showPaymentResultModal({
                    title: "Thanh toán VNPay thành công!",
                    desc: "Giao dịch đã được xác thực chữ ký và cập nhật trạng thái đơn hàng.",
                    rowsHtml: `
                        <div><span>Mã đặt chỗ</span><strong>#NV${String(bId || "").padStart(5, "0")}</strong></div>
                        <div><span>Mã giao dịch VNPay</span><strong>${escapeHtml(txnRef || "-")}</strong></div>
                        <div><span>Số tiền đã thanh toán</span><strong>${money(amount)}</strong></div>
                    `
                });
            } else if (vnpayStatus === "cancelled") {
                showPaymentResultModal({
                    title: "Bạn đã hủy thanh toán",
                    desc: "Đơn đặt chỗ chưa được thanh toán. Bạn có thể chọn thanh toán lại.",
                    isError: true,
                    rowsHtml: `
                        <div><span>Mã đặt chỗ</span><strong>#NV${String(bId || "").padStart(5, "0")}</strong></div>
                        <div><span>Mã phản hồi VNPay</span><strong>${escapeHtml(code || "24")} (Khách hủy)</strong></div>
                    `
                });
            } else {
                showPaymentResultModal({
                    title: "Thanh toán không thành công",
                    desc: "Giao dịch bị từ chối hoặc chữ ký xác thực không hợp lệ.",
                    isError: true,
                    rowsHtml: `
                        <div><span>Mã phản hồi</span><strong>${escapeHtml(code || "ERR")}</strong></div>
                        <div><span>Trạng thái</span><strong>Chưa thanh toán</strong></div>
                    `
                });
            }

            if (bId && typeof apiRequest === "function" && localStorage.getItem("netviet_token")) {
                apiRequest(`/payment/transactions/${encodeURIComponent(bId)}`).then((result) => {
                    const booking = result?.data?.booking;
                    if (!booking) return;
                    const paid = booking.payment_status === "paid";
                    const journeyLink = Number(booking.journey_id) > 0
                        ? `<div><span>Hành trình</span><strong><a href="journey-detail.html?id=${Number(booking.journey_id)}">Xem hành trình đã lưu</a></strong></div>`
                        : "";
                    showPaymentResultModal({
                        title: paid ? "Thanh toán VNPay thành công!" : "Trạng thái thanh toán đã cập nhật",
                        desc: paid
                            ? "Trạng thái đơn đã được xác nhận từ hệ thống."
                            : "Đơn chưa được xác nhận đã thanh toán; bạn có thể xem lại trong trang tài khoản.",
                        isError: !paid,
                        rowsHtml: `
                            <div><span>Mã đơn</span><strong>${escapeHtml(booking.booking_code || `NV${String(booking.booking_id).padStart(5, "0")}`)}</strong></div>
                            <div><span>Trạng thái đơn</span><strong>${escapeHtml(booking.booking_status || "-")}</strong></div>
                            <div><span>Thanh toán</span><strong>${escapeHtml(booking.payment_status || "-")}</strong></div>
                            <div><span>Mã giao dịch VNPay</span><strong>${escapeHtml(txnRef || "-")}</strong></div>
                            ${journeyLink}
                        `
                    });
                }).catch((error) => {
                    if (error.status === 401) window.location.href = "account.html";
                });
            }

            window.history.replaceState({}, document.title, window.location.pathname);
        }

        orderItems = source === "booking"
            ? getBookingItem()
            : source === "journey"
                ? getJourneyItems()
                : getCartItems();
        updateCartBadge();

        if (!orderItems.length) {
            $("#payment-form").hidden = true;
            $("#payment-empty").hidden = Boolean(vnpayStatus);
            return;
        }

        if (source === "booking") {
            const draft = readJSON(BOOKING_KEY, null) || {};
            const editParams = new URLSearchParams({ id: String(draft.experienceId || draft.productId || orderItems[0].id || "") });
            editParams.set("resume", "1");
            if (draft.date) editParams.set("date", draft.date);
            if (draft.scheduleId) editParams.set("schedule_id", String(draft.scheduleId));
            $("#edit-order-link").href = `booking-detail.html?${editParams.toString()}`;
        } else if (source === "journey") {
            const journeyId = getJourneyId();
            $("#edit-order-link").href = journeyId
                ? `itinerary-booking.html?journey_id=${journeyId}`
                : "profile.html#journeys";
        } else {
            $("#edit-order-link").href = "cart.html";
        }
        const paymentReturnLink = $("#payment-return-booking");
        if (paymentReturnLink) paymentReturnLink.href = $("#edit-order-link").href;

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
