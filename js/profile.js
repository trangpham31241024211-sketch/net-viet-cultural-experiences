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
    const createEl = (tag, className = "", text = "") => {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined && text !== null) {
        element.textContent = text;
    }

    return element;
};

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

    
    (async () => {
        if (!experienceList) return;

        experienceList.textContent = "Đang tải trải nghiệm...";

        try {
            const result = await apiRequest("/my-experiences?status=all");
            const bookings = Array.isArray(result.data) ? result.data : [];

            const items = bookings.flatMap((booking) =>
                (booking.items || []).map((item) => ({
                    ...item,
                    booking_id: booking.booking_id
                }))
            );

            const fragment = document.createDocumentFragment();

            const formatDate = (value) => {
                if (!value) return "Chưa xác định";
                const datePart = String(value).split("T")[0];
                const parts = datePart.split("-");
                if (parts.length !== 3) return datePart;
                return `${parts[2]}/${parts[1]}/${parts[0]}`;
            };

            items.forEach((record) => {
                const product = catalog.find(
                    (p) => Number(p.id) === Number(record.experience_id)
                );

                const name = record.experience_name || product?.name || "Trải nghiệm";
                const status = record.status || "upcoming";
                const imagePath = record.main_image || product?.image || "";
                const location = [
                    record.location_name || product?.location,
                    record.category_name || product?.categoryName,
                    record.duration_text || product?.duration
                ].filter(Boolean).join(" · ");

                const card = createEl("article", "experience-card");
                card.dataset.experienceStatus = status;

                const photo = createEl("div", "experience-photo");
                const img = createEl("img");
                if (imagePath) img.src = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
                img.alt = name;
                img.loading = "lazy";
                photo.append(img);

                const info = createEl("div", "experience-info");
                const topGroup = createEl("div");

                const topline = createEl("div", "experience-topline");
                topline.append(
                    createEl("h3", "", name),
                    createEl(
                        "span",
                        `status-badge ${status}`,
                        STATUS_LABELS[status] || "Chưa xác định"
                    )
                );

                const meta = createEl("div", "experience-meta");

                const dateFact = createEl("span", "fact-item");
                dateFact.textContent = `Ngày trải nghiệm: ${formatDate(record.experience_date)}`;

                const guestFact = createEl("span", "fact-item");
                guestFact.textContent = `${record.quantity || 1} khách`;

                const priceFact = createEl("span", "fact-item");
                priceFact.textContent = `${Number(record.subtotal ?? record.unit_price ?? 0).toLocaleString("vi-VN")}đ`;

                meta.append(dateFact, guestFact, priceFact);

                const loc = createEl("div", "experience-location", location);
                topGroup.append(topline, meta, loc);

                const actions = createEl("div", "experience-actions");

                const detailLink = createEl("a", "secondary-button", "Xem chi tiết");
                detailLink.href = `product-detail.html?id=${encodeURIComponent(record.experience_id)}`;
                actions.append(detailLink);

                if (status === "completed") {
                    const reviewLink = createEl("a", "secondary-button", "Đánh giá");
                    reviewLink.href =
                        `review.html?id=${encodeURIComponent(record.experience_id)}` +
                        `&booking_detail_id=${encodeURIComponent(record.booking_detail_id)}`;
                    actions.append(reviewLink);
                } else {
                    const actionBtn = createEl(
                        "button",
                        "quiet-button",
                        status === "upcoming" ? "Hủy đặt chỗ" : "Hỗ trợ"
                    );
                    actionBtn.type = "button";
                    actionBtn.dataset.experienceAction = status;
                    actionBtn.dataset.experienceName = name;
                    actions.append(actionBtn);
                }

                info.append(topGroup, actions);
                card.append(photo, info);
                fragment.append(card);
            });

            experienceList.replaceChildren(fragment);

            const experienceCards = $$(".experience-card[data-experience-status]");

            experienceFilters.forEach((btn) => {
                const filter = btn.dataset.experienceFilter;
                const count = filter === "all"
                    ? experienceCards.length
                    : experienceCards.filter(
                        (card) => card.dataset.experienceStatus === filter
                    ).length;

                btn.textContent = `${FILTER_LABELS[filter] || filter} (${count})`;

                btn.addEventListener("click", () => {
                    let visible = 0;

                    experienceCards.forEach((card) => {
                        const show = filter === "all" ||
                            card.dataset.experienceStatus === filter;
                        card.hidden = !show;
                        if (show) visible++;
                    });

                    experienceFilters.forEach((f) =>
                        f.setAttribute("aria-pressed", String(f === btn))
                    );

                    if (experienceEmpty) experienceEmpty.hidden = visible > 0;
                });
            });

            if (experienceEmpty) {
                experienceEmpty.hidden = experienceCards.length > 0;
            }
        } catch (error) {
            console.error("Load my experiences failed:", error);
            experienceList.replaceChildren(
                createEl("p", "empty-results", error.message || "Không thể tải trải nghiệm.")
            );
            if (experienceEmpty) experienceEmpty.hidden = true;
        }
    })();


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