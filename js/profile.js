(() => {
    "use strict";

    const KEYS = {
        profile: "netviet_account_profile_v1",
        settings: "netviet_account_settings_v1",
        avatar: "netviet_account_avatar_v1",
        cart: "netviet_cart"
    };

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    const toastEl = $("#account-toast");
    const tabs = $$(".account-tab[data-tab]");
    const panels = $$(".account-panel[data-panel]");
    const menuToggle = $(".menu-toggle");
    const mainNav = $("#main-nav");
    let toastTimer;

    const showToast = (message) => {
        if (!toastEl) return;
        window.clearTimeout(toastTimer);
        toastEl.textContent = message;
        toastEl.classList.add("is-visible");
        toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 3400);
    };

    const storage = {
        get(key) {
            try {
                const raw = window.localStorage.getItem(key);
                return raw ? JSON.parse(raw) : null;
            } catch {
                return null;
            }
        },
        set(key, value) {
            try {
                window.localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch {
                showToast("Không thể lưu thay đổi. Trình duyệt có thể đang đầy bộ nhớ.");
                return false;
            }
        },
        remove(key) {
            try {
                window.localStorage.removeItem(key);
            } catch {
                /* ignore */
            }
        }
    };

    /* ------------------------------------------------------------
       1. Custom Modal (thay thế window.confirm thô kệch)
    ------------------------------------------------------------ */
    const modal = $("#confirm-modal");
    const modalTitle = $("#modal-title");
    const modalDesc = $("#modal-description");
    const modalCancel = $("#modal-cancel");
    const modalConfirm = $("#modal-confirm");
    let onModalConfirm = null;

    const closeModal = () => {
        if (!modal) return;
        modal.hidden = true;
        onModalConfirm = null;
    };

    const openModal = ({ title, description, confirmLabel = "Xác nhận", onConfirm }) => {
        if (!modal) return;
        modalTitle.textContent = title;
        modalDesc.textContent = description;
        modalConfirm.textContent = confirmLabel;
        onModalConfirm = onConfirm;
        modal.hidden = false;
        modalConfirm.focus();
    };

    modalCancel?.addEventListener("click", closeModal);
    modalConfirm?.addEventListener("click", () => {
        if (typeof onModalConfirm === "function") onModalConfirm();
        closeModal();
    });
    modal?.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal && !modal.hidden) closeModal();
    });

    /* ------------------------------------------------------------
       2. Tabs & Mobile Navigation
    ------------------------------------------------------------ */
    const activateTab = (name, { focus = false, updateHash = true } = {}) => {
        const targetTab = tabs.find((t) => t.dataset.tab === name);
        const targetPanel = panels.find((p) => p.dataset.panel === name);
        if (!targetTab || !targetPanel) return;

        tabs.forEach((tab) => {
            const active = tab === targetTab;
            tab.setAttribute("aria-selected", String(active));
            tab.tabIndex = active ? 0 : -1;
        });
        panels.forEach((panel) => {
            panel.hidden = panel !== targetPanel;
        });

        if (focus) targetTab.focus();
        if (updateHash && window.location.hash !== `#${name}`) {
            window.history.replaceState(null, "", `#${name}`);
        }
    };

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => activateTab(tab.dataset.tab));
        tab.addEventListener("keydown", (e) => {
            const idx = tabs.indexOf(tab);
            const keyMap = {
                ArrowRight: (idx + 1) % tabs.length,
                ArrowDown: (idx + 1) % tabs.length,
                ArrowLeft: (idx - 1 + tabs.length) % tabs.length,
                ArrowUp: (idx - 1 + tabs.length) % tabs.length,
                Home: 0,
                End: tabs.length - 1
            };
            if (!(e.key in keyMap)) return;
            e.preventDefault();
            activateTab(tabs[keyMap[e.key]].dataset.tab, { focus: true });
        });
    });

    $$("[data-open-tab]").forEach((trigger) => {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            activateTab(trigger.dataset.openTab);
        });
    });

    const initialHash = window.location.hash.slice(1);
    activateTab(tabs.some((t) => t.dataset.tab === initialHash) ? initialHash : "profile", {
        updateHash: false
    });

    window.addEventListener("hashchange", () => {
        const name = window.location.hash.slice(1);
        if (tabs.some((t) => t.dataset.tab === name)) {
            activateTab(name, { updateHash: false });
        }
    });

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
    }

    /* ------------------------------------------------------------
       3. Profile & Avatar Persistence
    ------------------------------------------------------------ */
    const getInitials = (name) => {
        const parts = name.trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return "NV";
        if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase("vi");
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase("vi");
    };

    const profileForm = $("#profile-form");
    const profileMessage = $("#profile-message");
    const profileSubmitButton = profileForm?.querySelector('button[type="submit"]');
    const avatarFileInput = $("#avatar-file");
    const linkedButtons = $$("[data-linked-toggle]");
    const linkedStates = { google: null, facebook: null };
    const savedProfile = storage.get(KEYS.profile);
    const cityInput = profileForm?.elements.namedItem("city");
    let profileAvatarUrl = null;
    let profileApiReady = false;
    let profileBusy = false;

    if (cityInput && typeof savedProfile?.city === "string") {
        cityInput.value = savedProfile.city;
    }

    const renderAvatar = (avatarUrl) => {
        const name = $("#profile-name")?.value.trim() || "";
        const initials = getInitials(name);
        $$("[data-avatar-initials]").forEach((el) => {
            if (avatarUrl) {
                el.textContent = "";
                el.style.backgroundImage = `url("${avatarUrl}")`;
            } else {
                el.style.backgroundImage = "";
                el.textContent = initials;
            }
        });
    };

    const syncIdentity = () => {
        const name = $("#profile-name")?.value.trim() || "";
        const email = $("#profile-email")?.value.trim() || "";
        $$("[data-profile-name]").forEach((el) => { el.textContent = name || "Thành viên"; });
        const settingsEmail = $("[data-settings-email]");
        if (settingsEmail) {
            settingsEmail.textContent = email
                ? `${email} · Dùng để nhận thông tin tài khoản.`
                : "Chưa cập nhật email.";
        }
        renderAvatar(profileAvatarUrl ? apiAssetUrl(profileAvatarUrl) : null);
    };

    syncIdentity();

    const birthdayInput = $("#profile-birthday");
    if (birthdayInput) {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        birthdayInput.max = now.toISOString().slice(0, 10);
    }

    profileForm?.addEventListener("input", (e) => {
        if (e.target.matches("input, select")) syncIdentity();
    });

    const renderLinkedAccounts = () => {
        linkedButtons.forEach((button) => {
            const provider = button.dataset.linkedToggle;
            const linked = linkedStates[provider];
            const status = $(`[data-linked-status="${provider}"]`);

            if (status) {
                status.textContent = typeof linked === "boolean"
                    ? (linked ? "Đã liên kết (mô phỏng)." : "Chưa liên kết.")
                    : "Chưa tải được trạng thái.";
            }
            button.textContent = linked ? "Hủy liên kết mô phỏng" : "Mô phỏng liên kết";
            button.setAttribute("aria-pressed", String(linked === true));
            button.disabled = !profileApiReady || profileBusy || typeof linked !== "boolean";
        });
    };

    const renderApiActions = () => {
        if (profileSubmitButton) profileSubmitButton.disabled = !profileApiReady || profileBusy;
        if (avatarFileInput) avatarFileInput.disabled = !profileApiReady || profileBusy;
        renderLinkedAccounts();
    };

    const applyProfile = (profile) => {
        const setField = (name, value) => {
            const field = profileForm?.elements.namedItem(name);
            if (field) field.value = typeof value === "string" ? value : "";
        };
        const genderValues = {
            Nam: "male",
            male: "male",
            Nữ: "female",
            female: "female",
            Khác: "other",
            other: "other"
        };

        setField("name", profile.full_name);
        setField("email", profile.email);
        setField("phone", profile.phone);
        setField("birthday", typeof profile.date_of_birth === "string" ? profile.date_of_birth.slice(0, 10) : "");
        setField("gender", genderValues[profile.gender] || "");
        setField("address", profile.address);

        profileAvatarUrl = typeof profile.avatar_url === "string" ? profile.avatar_url : null;
        linkedStates.google = typeof profile.google_linked === "boolean" ? profile.google_linked : null;
        linkedStates.facebook = typeof profile.facebook_linked === "boolean" ? profile.facebook_linked : null;
        syncIdentity();
        renderLinkedAccounts();
    };

    profileForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!profileApiReady || !profileForm.reportValidity()) return;

        const value = (name) => String(profileForm.elements.namedItem(name)?.value || "").trim();
        const gender = value("gender");
        const payload = {
            full_name: value("name"),
            phone: value("phone") || null,
            date_of_birth: value("birthday") || null,
            gender: gender && gender !== "undisclosed" ? gender : null,
            address: value("address") || null
        };

        profileBusy = true;
        renderApiActions();
        try {
            const result = await apiRequest("/users/profile", {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            if (!result?.data) throw new Error("Máy chủ không trả về hồ sơ đã cập nhật.");

            applyProfile(result.data);
            const citySaved = storage.set(KEYS.profile, { city: value("city") });
            if (profileMessage) {
                profileMessage.textContent = citySaved
                    ? "Hồ sơ đã lưu trên máy chủ. Tỉnh / Thành phố chỉ lưu trên thiết bị này."
                    : "Hồ sơ đã lưu trên máy chủ, nhưng không thể lưu Tỉnh / Thành phố trên thiết bị.";
            }
            showToast(citySaved
                ? "Hồ sơ cá nhân đã được cập nhật."
                : "Hồ sơ đã cập nhật; không lưu được Tỉnh / Thành phố trên thiết bị.");
        } catch (error) {
            const message = error instanceof Error ? error.message : "Không thể cập nhật hồ sơ.";
            if (profileMessage) profileMessage.textContent = message;
            showToast(message);
        } finally {
            profileBusy = false;
            renderApiActions();
        }
    });

    avatarFileInput?.addEventListener("change", async (e) => {
        const [file] = e.target.files || [];
        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            e.target.value = "";
            showToast("Vui lòng chọn ảnh định dạng JPG, PNG hoặc WebP.");
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            e.target.value = "";
            showToast("Ảnh đại diện cần có dung lượng tối đa 2 MB.");
            return;
        }

        const formData = new FormData();
        formData.append("avatar", file);
        profileBusy = true;
        renderApiActions();
        try {
            const result = await apiRequest("/users/avatar", {
                method: "POST",
                body: formData
            });
            if (typeof result?.data?.avatar_url !== "string") {
                throw new Error("Máy chủ không trả về đường dẫn ảnh đại diện.");
            }
            profileAvatarUrl = result.data.avatar_url;
            renderAvatar(apiAssetUrl(profileAvatarUrl));
            showToast("Đã cập nhật ảnh đại diện.");
        } catch (error) {
            const message = error instanceof Error ? error.message : "Không thể tải ảnh đại diện lên.";
            showToast(message);
        } finally {
            avatarFileInput.value = "";
            profileBusy = false;
            renderApiActions();
        }
    });

    linkedButtons.forEach((button) => {
        button.addEventListener("click", async () => {
            const provider = button.dataset.linkedToggle;
            const current = linkedStates[provider];
            if (typeof current !== "boolean") return;

            profileBusy = true;
            renderApiActions();
            try {
                const result = await apiRequest("/users/linked-accounts", {
                    method: "PATCH",
                    body: JSON.stringify({ provider, linked: !current })
                });
                if (typeof result?.data?.linked !== "boolean") {
                    throw new Error("Máy chủ không trả về trạng thái liên kết.");
                }
                linkedStates[provider] = result.data.linked;
                renderLinkedAccounts();
                showToast("Đã cập nhật trạng thái liên kết mô phỏng.");
            } catch (error) {
                const message = error instanceof Error ? error.message : "Không thể cập nhật trạng thái liên kết.";
                showToast(message);
            } finally {
                profileBusy = false;
                renderApiActions();
            }
        });
    });

    const loadProfile = async () => {
        renderApiActions();
        if (profileMessage) profileMessage.textContent = "Đang tải hồ sơ từ tài khoản…";
        try {
            if (!localStorage.getItem("netviet_token")) {
                if (profileMessage) profileMessage.textContent = "Vui lòng đăng nhập để tải và cập nhật hồ sơ.";
                return;
            }

            const result = await apiRequest("/users/profile");
            if (!result?.data) throw new Error("Máy chủ không trả về dữ liệu hồ sơ.");
            applyProfile(result.data);
            profileApiReady = true;
            renderApiActions();
            if (profileMessage) {
                profileMessage.textContent = "Hồ sơ đã kết nối với tài khoản. Tỉnh / Thành phố chỉ lưu trên thiết bị này.";
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : "Không thể tải hồ sơ.";
            if (profileMessage) profileMessage.textContent = message;
            showToast(message);
        }
    };

    void loadProfile();

    /* ------------------------------------------------------------
       4. Settings
    ------------------------------------------------------------ */
    const settingsForm = $("#settings-form");
    const settingsMessage = $("#settings-message");
    const settingsControls = settingsForm ? $$("[name]", settingsForm) : [];
    const savedSettings = storage.get(KEYS.settings);

    if (savedSettings && typeof savedSettings === "object") {
        settingsControls.forEach((ctrl) => {
            if (ctrl.type === "checkbox" && typeof savedSettings[ctrl.name] === "boolean") {
                ctrl.checked = savedSettings[ctrl.name];
            } else if (ctrl.tagName === "SELECT" && typeof savedSettings[ctrl.name] === "string") {
                ctrl.value = savedSettings[ctrl.name];
            }
        });
    }

    settingsControls.forEach((ctrl) => {
        ctrl.addEventListener("change", () => {
            if (settingsMessage) settingsMessage.textContent = "Bạn có thay đổi chưa lưu.";
        });
    });

    settingsForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = {};
        settingsControls.forEach((ctrl) => {
            data[ctrl.name] = ctrl.type === "checkbox" ? ctrl.checked : ctrl.value;
        });
        if (storage.set(KEYS.settings, data)) {
            if (settingsMessage) settingsMessage.textContent = "Đã lưu cài đặt lúc " + new Date().toLocaleTimeString("vi-VN");
            showToast("Cài đặt tài khoản đã được lưu.");
        }
    });

    /* ------------------------------------------------------------
       5. Journeys Filter & Pagination
    ------------------------------------------------------------ */
    const journeyCards = $$(".journey-card[data-journey-status]");
    const journeyFilters = $$("[data-journey-filter]");
    const journeyPagination = $("#journey-pagination");
    const journeyEmpty = $("#journey-empty");
    const PAGE_SIZE = 2;
    let journeyFilter = "all";
    let journeyPage = 1;

    const renderJourneys = () => {
        const matches = journeyCards.filter(
            (card) => journeyFilter === "all" || card.dataset.journeyStatus === journeyFilter
        );
        const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
        journeyPage = Math.min(journeyPage, pageCount);
        const start = (journeyPage - 1) * PAGE_SIZE;

        journeyCards.forEach((card) => {
            const idx = matches.indexOf(card);
            card.hidden = idx < 0 || idx < start || idx >= start + PAGE_SIZE;
        });

        if (journeyEmpty) journeyEmpty.hidden = matches.length > 0;
        if (!journeyPagination) return;

        journeyPagination.hidden = matches.length <= PAGE_SIZE;
        journeyPagination.innerHTML = [
            `<button type="button" data-journey-page="${journeyPage - 1}" aria-label="Trang trước" ${journeyPage === 1 ? "disabled" : ""}>‹</button>`,
            ...Array.from({ length: pageCount }, (_, i) => {
                const p = i + 1;
                return `<button type="button" data-journey-page="${p}" ${p === journeyPage ? 'aria-current="page"' : ""}>${p}</button>`;
            }),
            `<button type="button" data-journey-page="${journeyPage + 1}" aria-label="Trang tiếp theo" ${journeyPage === pageCount ? "disabled" : ""}>›</button>`
        ].join("");
    };

    journeyFilters.forEach((btn) => {
        btn.addEventListener("click", () => {
            journeyFilter = btn.dataset.journeyFilter;
            journeyPage = 1;
            journeyFilters.forEach((f) => f.setAttribute("aria-pressed", String(f === btn)));
            renderJourneys();
        });
    });

    journeyPagination?.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-journey-page]");
        if (!btn || btn.disabled) return;
        journeyPage = Number(btn.dataset.journeyPage);
        renderJourneys();
        $("#journey-list")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    renderJourneys();

    /* ------------------------------------------------------------
       6. Experiences (đồng bộ với js/products.js + fallback an toàn)
    ------------------------------------------------------------ */
    const experienceList = $("#experience-list");
    const experienceFilters = $$("[data-experience-filter]");
    const experienceEmpty = $("#experience-empty");

    const STATUS_LABELS = {
        upcoming: "Sắp diễn ra",
        ongoing: "Đang trải nghiệm",
        completed: "Đã hoàn thành",
        cancelled: "Đã hủy"
    };
    const FILTER_LABELS = { all: "Tất cả", ...STATUS_LABELS };

    const fallbackCatalog = [
        { id: 2, name: "Trải nghiệm làm gốm Bát Tràng", price: 850000, location: "Gia Lâm, Hà Nội", categoryName: "Làng nghề", duration: "1 ngày", image: "images/bat-trang.jpg" },
        { id: 7, name: "Khám phá văn hóa Sa Pa", price: 3200000, location: "Sa Pa, Lào Cai", categoryName: "Di sản", duration: "3 ngày 2 đêm", image: "images/sapa.jpg" },
        { id: 5, name: "Ẩm thực cung đình Huế", price: 650000, location: "TP. Huế", categoryName: "Ẩm thực", duration: "Nửa ngày", image: "images/hue-food.jpg" }
    ];

    const catalog = (typeof products !== "undefined" && Array.isArray(products))
        ? products
        : fallbackCatalog;

    const bookings = [
        { productId: 2, status: "upcoming", date: "30/11/2026", guests: 2 },
        { productId: 7, status: "completed", date: "20/10/2026", guests: 2 },
        { productId: 5, status: "cancelled", date: "05/11/2026", guests: 2 }
    ];

    const createEl = (tag, className, text) => {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;
        return el;
    };

    const createSvgIcon = (pathD) => {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");
        svg.innerHTML = pathD;
        return svg;
    };

    if (experienceList) {
        const fragment = document.createDocumentFragment();
        bookings.forEach((record) => {
            const product = catalog.find((p) => p.id === record.productId);
            if (!product) return;

            const card = createEl("article", "experience-card");
            card.dataset.experienceStatus = record.status;

            const photo = createEl("div", "experience-photo");
            const img = createEl("img");
            img.src = product.image;
            img.alt = product.name;
            img.loading = "lazy";
            photo.append(img);

            const info = createEl("div", "experience-info");
            const topGroup = createEl("div");

            const topline = createEl("div", "experience-topline");
            topline.append(
                createEl("h3", "", product.name),
                createEl("span", `status-badge ${record.status}`, STATUS_LABELS[record.status] || "Chưa xác định")
            );

            const meta = createEl("div", "experience-meta");
            const dateFact = createEl("span", "fact-item");
            dateFact.append(createSvgIcon('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'), document.createTextNode(record.date));

            const guestFact = createEl("span", "fact-item");
            guestFact.append(createSvgIcon('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>'), document.createTextNode(`${record.guests} người`));

            const priceFact = createEl("span", "fact-item");
            priceFact.append(createSvgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 6v12"/>'), document.createTextNode(`${Number(product.price).toLocaleString("vi-VN")}đ/người`));

            meta.append(dateFact, guestFact, priceFact);

            const loc = createEl("div", "experience-location", `${product.location} · ${product.categoryName} · ${product.duration}`);
            topGroup.append(topline, meta, loc);

            const actions = createEl("div", "experience-actions");
            const detailLink = createEl("a", "secondary-button", "Xem chi tiết");
            detailLink.href = `product-detail.html?id=${encodeURIComponent(product.id)}`;

            const actionBtn = createEl(
                "button",
                "quiet-button",
                record.status === "upcoming" ? "Hủy đặt chỗ" : "Hỗ trợ"
            );
            actionBtn.type = "button";
            actionBtn.dataset.experienceAction = record.status;
            actionBtn.dataset.experienceName = product.name;

            actions.append(detailLink, actionBtn);
            info.append(topGroup, actions);
            card.append(photo, info);
            fragment.append(card);
        });

        experienceList.replaceChildren(fragment);
    }

    const experienceCards = $$(".experience-card[data-experience-status]");

    experienceFilters.forEach((btn) => {
        const filter = btn.dataset.experienceFilter;
        const count = filter === "all"
            ? experienceCards.length
            : experienceCards.filter((c) => c.dataset.experienceStatus === filter).length;
        btn.textContent = `${FILTER_LABELS[filter] || filter} (${count})`;

        btn.addEventListener("click", () => {
            let visible = 0;
            experienceCards.forEach((card) => {
                const show = filter === "all" || card.dataset.experienceStatus === filter;
                card.hidden = !show;
                if (show) visible += 1;
            });
            experienceFilters.forEach((f) => f.setAttribute("aria-pressed", String(f === btn)));
            if (experienceEmpty) experienceEmpty.hidden = visible > 0;
        });
    });

    if (experienceEmpty) experienceEmpty.hidden = experienceCards.length > 0;

    experienceList?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-experience-action]");
        if (!btn) return;
        const { experienceAction: status, experienceName: name } = btn.dataset;
        if (status === "upcoming") {
            openModal({
                title: "Hủy đặt chỗ?",
                description: `Bạn có chắc muốn gửi yêu cầu hủy trải nghiệm "${name}" không?`,
                confirmLabel: "Gửi yêu cầu hủy",
                onConfirm: () => showToast(`Đã ghi nhận yêu cầu hỗ trợ hủy "${name}".`)
            });
        } else {
            showToast(`Bộ phận CSKH Nét Việt sẵn sàng hỗ trợ cho trải nghiệm "${name}".`);
        }
    });
        /* ------------------------------------------------------------
       6b. Vouchers
    ------------------------------------------------------------ */
    const voucherList = $("#voucher-list");
    const voucherEmpty = $("#voucher-empty");
    const voucherFilters = $$("[data-voucher-filter]");
    const voucherAvailableCount = $("#voucher-available-count");

    const VOUCHER_STATUS_LABELS = {
        available: "Chưa sử dụng",
        used: "Đã sử dụng",
        expired: "Hết hạn"
    };

    const vouchers = [
        {
            code: "NETVIET20",
            value: "20%",
            stubLabel: "GIẢM GIÁ",
            eyebrow: "ƯU ĐÃI TRẢI NGHIỆM",
            title: "Giảm 20% cho hành trình khám phá",
            description: "Áp dụng cho các hành trình và trải nghiệm văn hóa được chọn trên Nét Việt.",
            minOrder: 500000,
            dateText: "Hạn sử dụng: 31/12/2026",
            status: "available"
        },
        {
            code: "CHAOMUNG100",
            value: "100K",
            stubLabel: "GIẢM GIÁ",
            eyebrow: "ƯU ĐÃI ĐẶC BIỆT",
            title: "Ưu đãi 100.000đ cho đơn hàng",
            description: "Dành cho thành viên khi đặt trải nghiệm hoặc hành trình trên nền tảng.",
            minOrder: 800000,
            dateText: "Hạn sử dụng: 15/01/2027",
            status: "available"
        },
        {
            code: "FFGIFT15",
            value: "15%",
            stubLabel: "GIẢM GIÁ",
            eyebrow: "ƯU ĐÃI THÀNH VIÊN",
            title: "Giảm 15% cho trải nghiệm đầu tiên",
            description: "Ưu đãi dành cho lần đặt trải nghiệm đầu tiên của bạn tại Nét Việt.",
            minOrder: 300000,
            dateText: "Đã sử dụng: 20/10/2026",
            status: "used"
        },
        {
            code: "UUD15050",
            value: "50K",
            stubLabel: "GIẢM GIÁ",
            eyebrow: "QUÀ TẶNG THÀNH VIÊN",
            title: "Giảm 50.000đ cho đơn hàng bất kỳ",
            description: "Voucher ưu đãi tích lũy dành cho khách hàng thân thiết.",
            minOrder: 250000,
            dateText: "Hết hạn: 30/09/2026",
            status: "expired"
        }
    ];

    let activeVoucherFilter = "all";

    const updateVoucherCounts = () => {
        const counts = {
            all: vouchers.length,
            available: vouchers.filter((v) => v.status === "available").length,
            used: vouchers.filter((v) => v.status === "used").length,
            expired: vouchers.filter((v) => v.status === "expired").length
        };
        if (voucherAvailableCount) {
            voucherAvailableCount.textContent = String(counts.available).padStart(2, "0");
        }
        Object.entries(counts).forEach(([key, count]) => {
            const el = $(`[data-voucher-count="${key}"]`);
            if (el) el.textContent = String(count);
        });
    };

    const renderVouchers = () => {
        if (!voucherList) return;
        const filtered = vouchers.filter(
            (v) => activeVoucherFilter === "all" || v.status === activeVoucherFilter
        );

        const fragment = document.createDocumentFragment();
        filtered.forEach((v) => {
            const isMuted = v.status !== "available";
            const card = createEl("article", `voucher-card${isMuted ? " is-muted" : ""}`);

            const stub = createEl("div", "voucher-stub");
            stub.append(
                createEl("span", "voucher-value", v.value),
                createEl("span", "voucher-stub-label", v.stubLabel)
            );

            const body = createEl("div", "voucher-body");
            const top = createEl("div");

            const topline = createEl("div", "voucher-topline");
            const titleBox = createEl("div");
            titleBox.append(
                createEl("span", "voucher-eyebrow", v.eyebrow),
                createEl("h3", "", v.title)
            );
            topline.append(
                titleBox,
                createEl("span", `status-badge ${v.status}`, VOUCHER_STATUS_LABELS[v.status] || "")
            );

            const desc = createEl("p", "voucher-desc", v.description);

            const meta = createEl("div", "voucher-meta");
            const codeBtn = createEl("button", "voucher-code-btn", `Mã: ${v.code}`);
            codeBtn.type = "button";
            codeBtn.dataset.copyVoucher = v.code;
            codeBtn.title = "Bấm để sao chép mã";
            meta.append(
                codeBtn,
                createEl("span", "", `Đơn tối thiểu: ${v.minOrder.toLocaleString("vi-VN")}đ`)
            );

            top.append(topline, desc, meta);

            const footer = createEl("div", "voucher-footer");
            footer.append(createEl("span", "", v.dateText));

            if (v.status === "available") {
                const useLink = createEl("a", "secondary-button", "Sử dụng ngay →");
                useLink.href = `products.html?voucher=${encodeURIComponent(v.code)}`;
                footer.append(useLink);
            } else {
                const note = v.status === "used" ? "Ưu đãi đã được áp dụng" : "Không còn hiệu lực";
                footer.append(createEl("span", "voucher-status-note", note));
            }

            body.append(top, footer);
            card.append(stub, body);
            fragment.append(card);
        });

        voucherList.replaceChildren(fragment);
        if (voucherEmpty) voucherEmpty.hidden = filtered.length > 0;
    };

    voucherFilters.forEach((btn) => {
        btn.addEventListener("click", () => {
            activeVoucherFilter = btn.dataset.voucherFilter;
            voucherFilters.forEach((f) => f.setAttribute("aria-pressed", String(f === btn)));
            renderVouchers();
        });
    });

    voucherList?.addEventListener("click", (e) => {
        const copyBtn = e.target.closest("[data-copy-voucher]");
        if (!copyBtn) return;
        const code = copyBtn.dataset.copyVoucher;
        navigator.clipboard?.writeText(code).catch(() => {});
        showToast(`Đã sao chép mã ưu đãi "${code}".`);
    });

    updateVoucherCounts();
    renderVouchers();
    /* ------------------------------------------------------------
       6c. Favorites (Trải nghiệm yêu thích)
    ------------------------------------------------------------ */
    const FAVORITES_KEY = "netviet_favorite_experiences";
    const DEFAULT_FAVORITES = [
        {
            id: 2,
            title: "Làng gốm Bát Tràng",
            location: "Bát Tràng, Hà Nội",
            duration: "3 giờ",
            price: 350000,
            desc: "Khám phá làng gốm lâu đời, tự tay làm gốm và tìm hiểu nét đẹp nghề thủ công truyền thống.",
            image: "images/pottery-main.jpg"
        },
        {
            id: 4,
            title: "Khám phá Sapa",
            location: "Sapa, Lào Cai",
            duration: "4 giờ",
            price: 1200000,
            desc: "Chiêm ngưỡng ruộng bậc thang, khám phá bản làng và đời sống văn hóa vùng cao.",
            image: "images/about-landscape.jpg"
        },
        {
            id: 7,
            title: "Khám phá ẩm thực Huế",
            location: "Thuận Hóa, Huế",
            duration: "2 giờ",
            price: 320000,
            desc: "Khám phá hương vị cố đô, tự tay chế biến món Huế và tìm hiểu tinh hoa ẩm thực truyền thống.",
            image: "images/related-1.jpg"
        }
    ];

    const favoritesList = $("#favorites-list");
    const favoritesEmpty = $("#favorites-empty");
    const favoritesCountLabel = $("#favorites-count-label");
    const favoritesTabBadge = $("#favorites-tab-count");

    let favoriteItems = storage.get(FAVORITES_KEY);
    if (!Array.isArray(favoriteItems)) {
        favoriteItems = DEFAULT_FAVORITES.slice();
    }

    const renderFavorites = () => {
        if (!favoritesList) return;
        if (favoritesTabBadge) favoritesTabBadge.textContent = String(favoriteItems.length);
        if (favoritesCountLabel) favoritesCountLabel.textContent = `${favoriteItems.length} trải nghiệm đã lưu`;

        if (!favoriteItems.length) {
            favoritesList.replaceChildren();
            if (favoritesEmpty) favoritesEmpty.hidden = false;
            return;
        }

        if (favoritesEmpty) favoritesEmpty.hidden = true;
        const fragment = document.createDocumentFragment();

        favoriteItems.forEach((item) => {
            const card = createEl("article", "experience-card");
            card.dataset.favoriteId = String(item.id);

            const photo = createEl("div", "experience-photo");
            const img = createEl("img");
            img.src = item.image;
            img.alt = item.title;
            img.loading = "lazy";
            img.addEventListener("error", () => {
                img.src = "images/pottery-main.jpg";
            }, { once: true });
            photo.append(img);

            const info = createEl("div", "experience-info");
            const topGroup = createEl("div");

            const topline = createEl("div", "experience-topline");
            const removeBtn = createEl("button", "favorite-toggle-btn");
            removeBtn.type = "button";
            removeBtn.dataset.removeFavorite = String(item.id);
            removeBtn.setAttribute("aria-label", `Bỏ ${item.title} khỏi danh sách yêu thích`);
            removeBtn.title = "Bỏ yêu thích";
            removeBtn.append(createSvgIcon('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'));

            topline.append(createEl("h3", "", item.title), removeBtn);

            const meta = createEl("div", "experience-meta");
            meta.append(
                createEl("span", "", `📍 ${item.location}`),
                createEl("span", "", `🕒 Thời lượng: ${item.duration}`),
                createEl("span", "experience-price", `🏷️ ${Number(item.price || 0).toLocaleString("vi-VN")}đ/người`)
            );

            const desc = createEl("p", "experience-desc", item.desc);
            topGroup.append(topline, meta, desc);

            const actions = createEl("div", "experience-actions");
            const detailLink = createEl("a", "primary-button", "Xem chi tiết");
            detailLink.href = `product-detail.html?id=${encodeURIComponent(item.id)}`;

            const bookBtn = createEl("button", "secondary-button", "Đặt trải nghiệm");
            bookBtn.type = "button";
            bookBtn.dataset.bookFavorite = String(item.id);

            actions.append(detailLink, bookBtn);
            info.append(topGroup, actions);
            card.append(photo, info);
            fragment.append(card);
        });

        favoritesList.replaceChildren(fragment);
    };

    favoritesList?.addEventListener("click", (e) => {
        const removeBtn = e.target.closest("[data-remove-favorite]");
        if (removeBtn) {
            const id = Number(removeBtn.dataset.removeFavorite);
            favoriteItems = favoriteItems.filter((item) => Number(item.id) !== id);
            storage.set(FAVORITES_KEY, favoriteItems);
            renderFavorites();
            showToast("Đã xóa khỏi trải nghiệm yêu thích.");
            return;
        }

        const bookBtn = e.target.closest("[data-book-favorite]");
        if (bookBtn) {
            const currentCart = storage.get(KEYS.cart);
            const nextCart = Array.isArray(currentCart) ? currentCart.slice() : [];
            const id = Number(bookBtn.dataset.bookFavorite);
            const existing = nextCart.find((c) => Number(c?.id) === id);
            if (existing) {
                existing.quantity = (Number(existing.quantity) || 1) + 1;
            } else {
                nextCart.push({ id, quantity: 1 });
            }
            storage.set(KEYS.cart, nextCart);
            updateCartBadge();
            showToast("Đã thêm trải nghiệm vào giỏ đặt chỗ.");
        }
    });

    renderFavorites();

    /* ------------------------------------------------------------
       7. Account Actions & Cart Badge
    ------------------------------------------------------------ */
    $("[data-password]")?.addEventListener("click", () => {
        showToast("Tính năng đổi mật khẩu sẽ mở khi kết nối hệ thống xác thực.");
    });

    $("[data-view-privacy]")?.addEventListener("click", () => {
        const current = storage.get(KEYS.settings);
        const summary = current
            ? `Hồ sơ công khai: ${current.publicProfile ? "Bật" : "Tắt"} · Chia sẻ hành trình: ${current.shareJourneys ? "Bật" : "Tắt"}`
            : "Đang sử dụng thiết lập quyền riêng tư mặc định.";
        showToast(summary);
    });

    $("[data-delete-account]")?.addEventListener("click", () => {
        openModal({
            title: "Yêu cầu xóa tài khoản",
            description: "Thao tác này sẽ xóa thông tin hồ sơ và cài đặt đã lưu trên thiết bị hiện tại. Bạn có chắc chắn muốn tiếp tục?",
            confirmLabel: "Xóa dữ liệu",
            onConfirm: () => {
                storage.remove(KEYS.profile);
                storage.remove(KEYS.settings);
                storage.remove(KEYS.avatar);
                showToast("Đã xóa dữ liệu tài khoản cục bộ trên thiết bị này.");
            }
        });
    });

    $("[data-signout]")?.addEventListener("click", () => {
        openModal({
            title: "Đăng xuất khỏi Nét Việt?",
            description: "Bạn sẽ kết thúc phiên truy cập hiện tại trên trình duyệt này.",
            confirmLabel: "Đăng xuất",
            onConfirm: () => showToast("Đã đăng xuất phiên làm việc hiện tại.")
        });
    });

    const updateCartBadge = () => {
        const badge = $("#cart-count-badge");
        if (!badge) return;
        const cart = storage.get(KEYS.cart);
        const count = Array.isArray(cart)
            ? cart.reduce((sum, item) => sum + (Number(item?.quantity) > 0 ? Number(item.quantity) : 0), 0)
            : 0;
        badge.textContent = String(count);
        badge.closest("a")?.setAttribute("aria-label", `Giỏ hàng, ${count} sản phẩm`);
    };

    updateCartBadge();
    window.addEventListener("storage", (e) => {
        if (e.key === KEYS.cart) updateCartBadge();
    });
})();