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
        if (text !== undefined && text !== null) element.textContent = text;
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
        modalCancel.hidden = false;
        modalDesc.style.cssText = "";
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
    let bookingsReady = false;
    let journeysReady = false;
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

        if (bookingsReady && name === "experiences") void loadBookings();
        if (journeysReady && name === "journeys") void loadJourneys();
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
            if (error && error.status === 401) {
                try {
                    localStorage.removeItem("netviet_token");
                    localStorage.removeItem("netviet_user");
                } catch {
                    /* ignore */
                }
                window.location.replace("account.html");
                return;
            }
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

    settingsForm?.querySelector('[name="language"]')?.closest(".settings-row")?.remove();
    settingsForm?.querySelector('section[aria-labelledby="privacy-title"]')?.remove();
    settingsForm?.querySelector('section[aria-labelledby="danger-title"]')?.remove();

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
       5. Journeys Filter, Search, Pagination & Detail Link
    ------------------------------------------------------------ */
    const journeyListView = $("#journey-list-view");
    const journeyDetailView = $("#journey-detail-view");
    const journeyList = $("#journey-list");
    const journeyFilters = $$("[data-journey-filter]");
    const journeySearchInput = $("#journey-search");
    const journeyPagination = $("#journey-pagination");
    const journeyEmpty = $("#journey-empty");

    const JOURNEY_STATUS_META = {
        planned: { label: "Sắp diễn ra", badgeClass: "" },
        ongoing: { label: "Đang trải nghiệm", badgeClass: "ongoing" },
        completed: { label: "Đã hoàn thành", badgeClass: "completed" },
        cancelled: { label: "Đã hủy", badgeClass: "cancelled" }
    };

    const journeysData = [
        {
            id: "01",
            bookingCode: "NV-2026-0915",
            productId: 2,
            title: "Làng gốm Bát Tràng",
            subtitle: "HÀ NỘI · 2 NGÀY 1 ĐÊM",
            status: "planned",
            dateRange: "16/11/2026 – 17/11/2026",
            sortDate: "2026-11-16",
            guests: 2,
            pricePerPerson: 850000,
            image: "images/pottery-main.jpg",
            route: "Chợ gốm → Làm gốm thủ công → Ăn trưa tại Bát Tràng → Bảo tàng Bát Tràng",
            stops: [
                { title: "Khám phá chợ gốm Bát Tràng", state: "Đã lên lịch", desc: "Tham quan không gian làng nghề, tìm hiểu câu chuyện gốm truyền thống.", time: "08:30 – 10:00 · 16/11/2026", price: 0 },
                { title: "Tự tay làm gốm thủ công", state: "Đã lên lịch", desc: "Thực hành xoay bàn gốm dưới sự hướng dẫn của nghệ nhân.", time: "10:00 – 12:00 · 16/11/2026", price: 350000 },
                { title: "Thưởng thức ẩm thực Bát Tràng", state: "Đã lên lịch", desc: "Dùng bữa trưa với mâm cơm cổ truyền đặc trưng làng gốm.", time: "12:00 – 13:30 · 16/11/2026", price: 250000 },
                { title: "Tham quan Bảo tàng Bát Tràng", state: "Đã lên lịch", desc: "Khám phá kiến trúc bàn xoay và không gian nghệ thuật đương đại.", time: "14:00 – 15:30 · 16/11/2026", price: 250000 }
            ],
            meetingPoint: "Cổng chợ gốm Bát Tràng, Gia Lâm, Hà Nội",
            rating: "4.8 (94 đánh giá)",
            intro: [
                "Một ngày hóa thân thành nghệ nhân tại làng gốm cổ truyền Bát Tràng bên bờ sông Hồng, tự tay xoay bàn gốm và vẽ men lam.",
                "Bạn sẽ được nghệ nhân hướng dẫn từng công đoạn từ chọn đất, tạo hình đến nung sản phẩm mang về."
            ],
            highlight: "Sản phẩm gốm tự tay làm sẽ được nung hoàn thiện và gửi tận nhà trong vòng 5–7 ngày.",
            prep: [
                { title: "Trang phục phù hợp", desc: "Nên mặc quần áo gọn gàng; xưởng có sẵn tạp dề bảo hộ." },
                { title: "Di chuyển & điểm hẹn", desc: "Có chỗ gửi xe máy và ô tô ngay gần cổng chợ gốm." },
                { title: "Chính sách đổi / hủy", desc: "Hỗ trợ dời lịch miễn phí trước 48 giờ." }
            ],
            contact: {
                guide: "Nghệ nhân Nguyễn Văn Hưng",
                phone: "0912 345 678",
                email: "battrang@netviet.vn",
                address: "Xóm 3, Giang Cao, Bát Tràng, Hà Nội"
            }
        },
        {
            id: "02",
            bookingCode: "NV-2026-0704",
            productId: 20,
            title: "Khám phá Sa Pa",
            subtitle: "LÀO CAI · 3 NGÀY 2 ĐÊM",
            status: "completed",
            dateRange: "20/10/2026 – 22/10/2026",
            sortDate: "2026-10-20",
            guests: 2,
            pricePerPerson: 3200000,
            image: "images/amthucsapa-5.jpg",
            route: "Ruộng bậc thang Lao Chải → Bản Tả Van → Homestay bản địa → Bản Cát Cát",
            stops: [
                { title: "Ngắm ruộng bậc thang Lao Chải", state: "Đã hoàn thành", desc: "Tìm hiểu văn hóa người H'Mông giữa thung lũng Mường Hoa.", time: "08:00 – 11:00 · 20/10/2026", price: 450000 },
                { title: "Ghé thăm bản Tả Van", state: "Đã hoàn thành", desc: "Gặp gỡ gia đình bản địa và tìm hiểu nghề dệt lanh.", time: "11:00 – 14:30 · 20/10/2026", price: 350000 },
                { title: "Nghỉ dưỡng tại homestay bản địa", state: "Đã hoàn thành", desc: "Trải nghiệm không gian nhà gỗ giữa thung lũng mây.", time: "15:00 – 08:00 hôm sau · 20/10/2026", price: 1850000 },
                { title: "Khám phá bản Cát Cát", state: "Đã hoàn thành", desc: "Tìm hiểu nghề thủ công chạm bạc và nhuộm chàm.", time: "09:00 – 12:00 · 22/10/2026", price: 550000 }
            ],
            meetingPoint: "Nhà thờ Đá Sa Pa, Lào Cai",
            rating: "4.9 (156 đánh giá)",
            intro: [
                "Hành trình 3 ngày 2 đêm khám phá bản làng Lao Chải – Tả Van, tìm hiểu nghề dệt lanh nhuộm chàm của người H'Mông đen."
            ],
            highlight: "Trải nghiệm nghỉ homestay view thung lũng Mường Hoa và bữa tối bên bếp lửa.",
            prep: [
                { title: "Trang phục phù hợp", desc: "Giày trekking có độ bám tốt và áo ấm chống gió." },
                { title: "Chính sách đổi / hủy", desc: "Đổi lịch trước 72 giờ để đảm bảo sắp xếp homestay." }
            ],
            contact: {
                guide: "Giàng A Páo",
                phone: "0988 222 333",
                email: "sapa@netviet.vn",
                address: "Thôn Tả Van Giáy, Sa Pa, Lào Cai"
            }
        },
        {
            id: "03",
            bookingCode: "NV-2026-0799",
            productId: 5,
            title: "Khám phá ẩm thực Huế",
            subtitle: "THỪA THIÊN HUẾ · 1 NGÀY",
            status: "cancelled",
            dateRange: "05/11/2026",
            sortDate: "2026-11-05",
            guests: 2,
            pricePerPerson: 650000,
            image: "images/nauanhue-4.jpg",
            route: "Chợ Đông Ba → Lớp học nấu món Huế → Ẩm thực cung đình Huế",
            stops: [
                { title: "Khám phá chợ Đông Ba", state: "Đã hủy", desc: "Chọn nguyên liệu và tìm hiểu gia vị địa phương.", time: "08:00 – 10:00 · 05/11/2026", price: 150000 },
                { title: "Lớp học nấu món Huế", state: "Đã hủy", desc: "Tự tay chế biến bánh bèo, bánh nậm và bún bò Huế.", time: "10:00 – 12:30 · 05/11/2026", price: 250000 },
                { title: "Thưởng thức ẩm thực cung đình Huế", state: "Đã hủy", desc: "Khép lại hành trình vị giác trong không gian nhã nhạc.", time: "13:00 – 15:00 · 05/11/2026", price: 250000 }
            ],
            meetingPoint: "Bến Tòa Khâm, TP. Huế",
            rating: "4.7 (62 đánh giá)",
            intro: [
                "Khám phá tinh hoa ẩm thực cung đình Huế từ khâu chọn nguyên liệu tại chợ Đông Ba đến chế biến và thưởng thức."
            ],
            highlight: "Đơn đặt chỗ đã được hủy theo yêu cầu và hoàn tiền về phương thức thanh toán ban đầu.",
            prep: [
                { title: "Trạng thái đơn", desc: "Đơn đã hủy; bạn có thể đặt lại bất cứ lúc nào." }
            ],
            contact: {
                guide: "Lê Thị Minh Tâm",
                phone: "0905 777 888",
                email: "hue@netviet.vn",
                address: "24 Lê Lợi, TP. Huế"
            }
        }
    ];

    const PAGE_SIZE = 2;

    const JOURNEY_STATUS_LABELS = {
        planned: "Sắp diễn ra",
        ongoing: "Đang trải nghiệm",
        completed: "Đã hoàn thành",
        cancelled: "Đã hủy"
    };
    const JOURNEY_FILTER_LABELS = {
        all: "Tất cả",
        ...JOURNEY_STATUS_LABELS
    };

    let journeyFilter = "all";
    let journeySearch = "";
    let journeyPage = 1;
    const cancellingJourneys = new Set();

    const escapeJourneyHtml = (value) =>
        String(value ?? "").replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    const formatJourneyDate = (value) => {
        if (!value) return "Chưa chọn";
        const date = new Date(`${value}T00:00:00`);
        return Number.isNaN(date.getTime())
            ? value
            : date.toLocaleDateString("vi-VN");
    };
    // Lấy các đánh giá mình đã gửi
    const loadMyReviews = async () => {
        try {
            const { data } = await apiRequest("/reviews/me");
            return new Map((data || []).map((review) => [Number(review.booking_detail_id), review]));
        } catch (error) {
            console.error("Không tải được đánh giá của tôi:", error);
            return new Map();
        }
    };

    // Tạo nút Đánh giá, hoặc chữ "Đã đánh giá"
    const createReviewAction = (booking, item, reviews, from, shortLabel = false) => {
        const review = reviews.get(Number(item.booking_detail_id));
        if (review) {
            return createEl(
                "span",
                "fact-item",
                shortLabel
                    ? `Đã đánh giá ★ ${review.rating}`
                    : `Đã đánh giá ★ ${review.rating} · ${item.experience_name}`
            );
        }
        const isCompleted =
            booking.booking_status === "completed" ||
            (booking.booking_status === "confirmed" && item.status === "completed");
        if (!isCompleted || booking.payment_status !== "paid") return null;

        const link = createEl(
            "a",
            "secondary-button",
            shortLabel ? "Đánh giá" : `Đánh giá · ${item.experience_name}`
        );
        link.href = `review.html?id=${item.experience_id}` +
            `&booking_detail_id=${item.booking_detail_id}&from=${from}`;
        return link;
    };

    // Gắn nút vào từng thẻ hành trình
    const renderJourneyReviews = async (journeys) => {
        const [bookings, reviews] = await Promise.all([
            apiRequest("/my-experiences?status=all&include_journey_bookings=true").then((result) => result.data || []),
            loadMyReviews()
        ]);

        journeys.forEach((journey) => {
            const box = journeyList.querySelector(`[data-journey-reviews="${journey.journey_id}"]`);
            if (!box) return;
            const names = (journey.stops || []).map((stop) => stop.title);

            bookings.forEach((booking) => booking.items.forEach((item) => {
                const belongs = item.experience_id === journey.experience_id ||
                    names.includes(item.experience_name);
                const inRange = item.experience_date >= journey.start_date &&
                    item.experience_date <= journey.end_date;
                if (!belongs || !inRange) return;

                const action = createReviewAction(booking, item, reviews, "journeys");
                if (action) box.append(action);
            }));
        });
    };
    const renderJourneyCard = (journey, index) => {
        const status = Object.prototype.hasOwnProperty.call(
            JOURNEY_STATUS_LABELS,
            journey.status
        ) ? journey.status : "planned";

        const stops = Array.isArray(journey.stops) ? journey.stops : [];
        const route = stops.map((stop) => stop.title).filter(Boolean).join(" → ");
        const latestBooking = journey.latest_booking;
        const bookingStatus = String(latestBooking?.booking_status || "").toLowerCase();
        const bookingStatusLabel = bookingStatus === "cancelled"
            ? "Đã hủy"
            : latestBooking?.booking_status || "";
        const bookingSummaryHtml = latestBooking ? `
            <div class="journey-route">
                <strong>Booking chung:</strong>
                #NV${String(latestBooking.booking_id).padStart(5, "0")} ·
                ${escapeJourneyHtml(bookingStatusLabel)} ·
                ${escapeJourneyHtml(latestBooking.payment_status)} ·
                ${Number(latestBooking.total_amount || 0).toLocaleString("vi-VN")}đ
            </div>
        ` : "";
        const today = new Intl.DateTimeFormat("sv-SE", {
            timeZone: "Asia/Ho_Chi_Minh",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());
        const journeyHasNotStarted =
            typeof journey.start_date === "string" && journey.start_date >= today;
        const hasTerminalBooking = latestBooking &&
            ["cancelled", "completed", "failed"].includes(bookingStatus);
        const canCancelBooking = journeyHasNotStarted && latestBooking && !hasTerminalBooking;
        const cancelButtonHtml = canCancelBooking ? `
            <button type="button" class="quiet-button danger-button"
                data-cancel-journey="${Number(journey.journey_id)}"
                aria-label="Hủy booking hành trình ${Number(journey.journey_id)}"
                ${cancellingJourneys.has(Number(journey.journey_id)) ? "disabled" : ""}>
                Hủy booking
            </button>
        ` : "";

        const stopsHtml = stops.map((stop, stopIndex) => `
        <div class="stop-row">
            <span class="stop-index">
                ${String(stop.stop_order || stopIndex + 1).padStart(2, "0")}
            </span>
            <div>
                <strong>${escapeJourneyHtml(stop.title || "Điểm dừng")}</strong>
                <small>${escapeJourneyHtml(
            [stop.stop_time, stop.description].filter(Boolean).join(" · ")
        )}</small>
            </div>
            <span class="stop-state">
                ${escapeJourneyHtml(stop.stop_status || "Đã lên lịch")}
            </span>
        </div>
    `).join("");

        return `
        <article class="journey-card" data-journey-status="${status}">
            <div class="journey-card-header">
                <div class="journey-title-wrap">
                    <span class="journey-number">
                        ${String((journeyPage - 1) * PAGE_SIZE + index + 1).padStart(2, "0")}
                    </span>
                    <div>
                        <h3>${escapeJourneyHtml(journey.title)}</h3>
                        <p>${escapeJourneyHtml(journey.destination)} ·
                           ${escapeJourneyHtml(journey.duration_label)}</p>
                    </div>
                </div>
                <div class="journey-header-side">
                    <span class="status-badge ${status}">
                        ${JOURNEY_STATUS_LABELS[status]}
                    </span>
                    <a class="journey-view-button" href="journey-detail.html?id=${Number(journey.journey_id)}">Xem hành trình</a>
                    ${cancelButtonHtml}
                </div>
            </div>
            <div class="journey-card-body">
                <div class="journey-facts">
                    <span class="fact-item">
                        ${formatJourneyDate(journey.start_date)} –
                        ${formatJourneyDate(journey.end_date)}
                    </span>
                    <span class="fact-item">${Number(journey.guests) || 0} người</span>
                    <span class="fact-item">
                        ${Number(journey.price_per_person || 0).toLocaleString("vi-VN")}đ/người
                    </span>
                </div>
                <div class="journey-route">
                    <strong>Lộ trình:</strong> ${escapeJourneyHtml(route || "Chưa có điểm dừng")}
                </div>
                ${bookingSummaryHtml}
                <div class="stop-list">${stopsHtml}</div>
                               <div class="journey-review-row" data-journey-reviews="${Number(journey.journey_id)}"></div>
                <div class="journey-card-footer">
                    <small>${stops.length} trải nghiệm trong hành trình này · Mã hành trình: #${Number(journey.journey_id)}</small>
                    <a class="journey-info-link" href="journey-detail.html?id=${Number(journey.journey_id)}">Xem thông tin hành trình →</a>
                </div>
                                        <div data-journey-reviews="${Number(journey.journey_id)}"></div>
                </div>
            </div>
        </article>
    `;
    };

    const updateJourneyFilterLabels = (counts = {}) => {
        journeyFilters.forEach((button) => {
            const filter = button.dataset.journeyFilter;
            button.textContent =
                `${JOURNEY_FILTER_LABELS[filter] || filter} (${Number(counts[filter]) || 0})`;
        });
    };

    const renderJourneyPagination = (page, totalPages) => {
        if (!journeyPagination) return;

        journeyPagination.hidden = totalPages <= 1;
        journeyPagination.innerHTML = [
            `<button type="button" data-journey-page="${page - 1}"
            aria-label="Trang trước" ${page <= 1 ? "disabled" : ""}>‹</button>`,
            ...Array.from({ length: totalPages }, (_, index) => {
                const number = index + 1;
                return `<button type="button" data-journey-page="${number}"
                ${number === page ? 'aria-current="page"' : ""}>${number}</button>`;
            }),
            `<button type="button" data-journey-page="${page + 1}"
            aria-label="Trang tiếp theo" ${page >= totalPages ? "disabled" : ""}>›</button>`
        ].join("");
    };

    const loadJourneys = async () => {
        if (!journeyList || !journeyEmpty) return;

        if (!localStorage.getItem("netviet_token")) {
            journeyList.replaceChildren();
            journeyEmpty.textContent = "Vui lòng đăng nhập để xem hành trình đã lưu.";
            journeyEmpty.hidden = false;
            if (journeyPagination) journeyPagination.hidden = true;
            return;
        }

        journeyList.textContent = "Đang tải hành trình…";
        journeyEmpty.hidden = true;

        const query = new URLSearchParams({
            status: journeyFilter,
            page: String(journeyPage),
            limit: String(PAGE_SIZE)
        });

        try {
            const response = await apiRequest(`/my-journeys?${query.toString()}`, {
                cache: "no-store"
            });
            const data = response?.data;

            if (!Array.isArray(data?.items) || !data?.pagination) {
                throw new Error("Dữ liệu hành trình trả về không hợp lệ.");
            }

            updateJourneyFilterLabels(data.counts);
            journeyPage = Number(data.pagination.page) || 1;

            journeyList.innerHTML = data.items
                .map(renderJourneyCard)
                .join("");
            renderJourneyReviews(data.items).catch(console.error);
            journeyEmpty.textContent = "Chưa có hành trình ở trạng thái này.";
            journeyEmpty.hidden = data.items.length > 0;

            renderJourneyPagination(
                journeyPage,
                Number(data.pagination.total_pages) || 1
            );
        } catch (error) {
            journeyList.replaceChildren();
            journeyEmpty.textContent =
                `Không tải được hành trình: ${error.message}`;
            journeyEmpty.hidden = false;
            if (journeyPagination) journeyPagination.hidden = true;
        }
    };

    const cancelJourneyBooking = async (journeyId, button) => {
        if (!journeyId || cancellingJourneys.has(journeyId)) return;
        cancellingJourneys.add(journeyId);
        button.disabled = true;
        try {
            await apiRequest(`/my-journeys/${encodeURIComponent(journeyId)}/cancel`, {
                method: "PATCH"
            });
            showToast("Đã hủy booking hành trình.");
        } catch (error) {
            showToast(errorText(error));
        } finally {
            cancellingJourneys.delete(journeyId);
            await loadJourneys();
        }
    };

    journeyList?.addEventListener("click", (event) => {
        const button = event.target.closest("[data-cancel-journey]");
        if (!button || button.disabled) return;
        const journeyId = Number(button.dataset.cancelJourney);
        if (!Number.isSafeInteger(journeyId) || journeyId <= 0) return;

        openModal({
            title: "Hủy booking hành trình?",
            description: "Bạn muốn hủy booking của hành trình này? Có thể hủy trước giờ bắt đầu tối thiểu 48 giờ. Trạng thái hoàn tiền (nếu có) chỉ được ghi nhận mô phỏng, không hoàn tiền thật.",
            confirmLabel: "Hủy booking",
            onConfirm: () => void cancelJourneyBooking(journeyId, button)
        });
    });

    journeyFilters.forEach((button) => {
        button.addEventListener("click", () => {
            journeyFilter = button.dataset.journeyFilter || "all";
            journeyPage = 1;

            journeyFilters.forEach((filterButton) => {
                filterButton.setAttribute(
                    "aria-pressed",
                    String(filterButton === button)
                );
            });

            journeysReady = true;
            loadJourneys();
            document.addEventListener("visibilitychange", () => {
                if (document.visibilityState === "visible" && journeysReady) {
                    void loadJourneys();
                }
            });
        });
    });

    journeyPagination?.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-journey-page]");
        if (!button || button.disabled) return;

        journeyPage = Number(button.dataset.journeyPage) || 1;
        loadJourneys();
        journeyList?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    loadJourneys();

    /* ------------------------------------------------------------
       6. Trải nghiệm của tôi
    ------------------------------------------------------------ */
    const experienceList = $("#experience-list");
    const experienceListView = $("#experience-list-view");
    const experienceDetailView = $("#experience-detail-view");
    const experienceFilters = $$("[data-experience-filter]");
    const experienceEmpty = $("#experience-empty");

    const STATUS_LABELS = {
        upcoming: "Sắp diễn ra",
        ongoing: "Đang trải nghiệm",
        completed: "Đã hoàn thành",
        cancelled: "Đã hủy"
    };
    const FILTER_LABELS = { all: "Tất cả", ...STATUS_LABELS };

    const createSvgIcon = (pathD) => {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");
        svg.innerHTML = pathD;
        return svg;
    };

    const bookingLabels = {
        pending: "Chờ xác nhận", confirmed: "Đã xác nhận", ...STATUS_LABELS,
        paid: "Đã thanh toán", unpaid: "Chưa thanh toán", refunded: "Đã hoàn tiền"
    };
    const money = value => Number(value).toLocaleString("vi-VN") + " đ";
    const dateText = item => item.experience_date.split("-").reverse().join("/") +
        (item.start_time ? " · " + item.start_time.slice(0, 5) : "");

    // Mỗi đơn chỉ có một trạng thái lọc, theo thứ tự ưu tiên của API.
    function bookingStatus(items) {
        return ["cancelled", "ongoing", "upcoming", "completed"]
            .find(status => items.some(item => item.status === status));
    }

    function cancellationError(items) {
        for (const item of items) {
            const start = Date.parse(item.experience_date + "T" + item.start_time + "+07:00");
            if (!Number.isFinite(start)) return "Chưa xác định được giờ bắt đầu. Vui lòng liên hệ hỗ trợ.";
            if (start - Date.now() < 48 * 3600000) {
                return "Chỉ được hủy khi tất cả trải nghiệm còn ít nhất 48 giờ trước khi bắt đầu.";
            }
        }
        return "";
    }

    let filter = "all";
    let requestId = 0;
    const cancelling = new Set();

        function renderBookings(bookings, reviews) {
        const fragment = document.createDocumentFragment();
        for (const booking of bookings) {
            const { items, booking_id: id } = booking;
            const status = bookingStatus(items);
            const item = items.find(entry => entry.status === status);
            const multiple = items.length > 1;
            const name = item.experience_name + (multiple ? " (+" + (items.length - 1) + ")" : "");
            const card = createEl("article", "experience-card");
            card.dataset.experienceStatus = status;

            const photo = createEl("div", "experience-photo");
            const img = createEl("img");
            const path = item.main_image || "";
            if (/^\/?uploads\//.test(path)) img.src = apiAssetUrl(path);
            else if (/^(?:\/?images\/|https?:\/\/)/i.test(path)) img.src = path;
            else img.hidden = true;
            img.alt = name;
            img.loading = "lazy";
            photo.append(img);

            const info = createEl("div", "experience-info");
            const topGroup = createEl("div");

            const topline = createEl("div", "experience-topline");
            topline.append(
                createEl("h3", "", name),
                createEl("span", `status-badge ${status}`, STATUS_LABELS[status] || "Chưa xác định")
            );

            const meta = createEl("div", "experience-meta");
            const dateFact = createEl("span", "fact-item");
            dateFact.append(createSvgIcon('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'), document.createTextNode(multiple ? 'Đơn #' + id : dateText(item)));

            const guestFact = createEl("span", "fact-item");
            guestFact.append(createSvgIcon('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>'), document.createTextNode(`${multiple ? items.length + ' trải nghiệm' : item.quantity + ' người'}`));

            const priceFact = createEl("span", "fact-item");
            priceFact.append(createSvgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 6v12"/>'), document.createTextNode(multiple ? money(booking.total_amount) : money(item.unit_price) + '/người'));

            meta.append(dateFact, guestFact, priceFact);

            const loc = createEl("div", "experience-location", multiple ? items.map(entry => entry.experience_name).join(' · ') : [item.location_name, item.category_name, item.duration_text].filter(Boolean).join(' · '));
            topGroup.append(topline, meta, loc);

            const actions = createEl("div", "experience-actions");
            const bookingDetailButton = createEl("button", "secondary-button", "Chi tiết đơn");
            bookingDetailButton.type = "button";
            bookingDetailButton.addEventListener("click", () => {
                void showBooking(id, bookingDetailButton, status);
            });
            actions.append(bookingDetailButton);

            const upcoming = status === "upcoming";
            const completed = status === "completed";

            if (completed) {
                const reviewActions = items
                    .map((entry) => createReviewAction(booking, entry, reviews, "experiences", items.length === 1))
                    .filter(Boolean);
                if (reviewActions.length) {
                    actions.append(...reviewActions);
                } else {
                    const reviewNoticeButton = createEl("button", "quiet-button", "Đánh giá");
                    reviewNoticeButton.type = "button";
                    reviewNoticeButton.addEventListener("click", () => {
                        const reason = booking.payment_status !== "paid"
                            ? "Đơn #" + id + " chưa xác nhận thanh toán nên chưa thể đánh giá."
                            : "Đơn #" + id + " chưa ở trạng thái hoàn thành hợp lệ để đánh giá.";
                        showToast(reason);
                    });
                    actions.append(reviewNoticeButton);
                }
            } else {
                const action = createEl("button", "quiet-button", upcoming ? "Hủy đặt chỗ" : "Hỗ trợ");
                action.type = "button";
                action.disabled = cancelling.has(id);
                action.addEventListener("click", () => {
                    if (!upcoming) return showToast("Bộ phận CSKH Nét Việt sẵn sàng hỗ trợ cho đơn #" + id + ".");
                    const reason = cancellationError(items);
                    if (reason) return showToast(reason);
                    openModal({
                        title: "Hủy đặt chỗ?",
                        description: "Bạn muốn hủy toàn bộ đơn #" + id + " gồm " + items.length +
                            " trải nghiệm? Điều kiện hủy là trước giờ bắt đầu ít nhất 48 giờ.",
                        confirmLabel: "Hủy toàn bộ đơn",
                        onConfirm: () => cancelBooking(booking, action)
                    });
                });
                actions.append(action);
            }
            info.append(topGroup, actions);
            card.append(photo, info);
            fragment.append(card);
        }
        experienceList.replaceChildren(fragment);
    }

    function errorText(error) {
        return error instanceof TypeError || error instanceof SyntaxError
            ? "Không tải được dữ liệu. Vui lòng thử lại." : error.message;
    }

    async function loadBookings() {
        const current = ++requestId;
        const token = getAuthToken();
        experienceList.replaceChildren();
        experienceEmpty.hidden = false;
        experienceEmpty.textContent = token ? "Đang tải lịch đặt…" : "Vui lòng đăng nhập để xem lịch đặt.";
        for (const btn of experienceFilters) {
            const key = btn.dataset.experienceFilter;
            btn.setAttribute("aria-pressed", String(key === filter));
            btn.textContent = FILTER_LABELS[key];
        }
        if (!token) return;
        try {
            const { data, counts } = await apiRequest("/my-experiences?status=" + encodeURIComponent(filter));
            if (current !== requestId || token !== getAuthToken()) return;
                        const reviews = await loadMyReviews();
            if (current !== requestId) return;
            renderBookings(data, reviews);
            for (const btn of experienceFilters) {
                const key = btn.dataset.experienceFilter;
                btn.textContent = FILTER_LABELS[key] + " (" + counts[key] + ")";
            }
            experienceEmpty.hidden = data.length > 0;
            experienceEmpty.textContent = counts.all ? "Không có trải nghiệm phù hợp với bộ lọc này." : "Bạn chưa đặt trải nghiệm nào.";
        } catch (error) {
            if (current === requestId) experienceEmpty.textContent = errorText(error);
        }
    }

    function renderBookingDetail(booking, experienceDetails, reviews, status, missingDetails) {
        const items = Array.isArray(booking.items) ? booking.items : [];
        const groupedItems = new Map();
        for (const item of items) {
            const key = [item.experience_id, item.experience_date, item.schedule_id].join("|");
            if (!groupedItems.has(key)) {
                groupedItems.set(key, {
                    experience_id: Number(item.experience_id),
                    experience_name: item.experience_name,
                    experience_date: item.experience_date,
                    schedule_id: item.schedule_id,
                    start_time: item.start_time,
                    end_time: item.end_time,
                    schedule_note: item.schedule_note,
                    location_name: item.location_name,
                    province: item.province,
                    district: item.district,
                    duration_text: item.duration_text,
                    main_image: item.main_image,
                    description: item.description,
                    quantity: 0,
                    items: []
                });
            }
            const group = groupedItems.get(key);
            group.quantity += Number(item.quantity) || 0;
            group.items.push(item);
        }

        const experiences = [...groupedItems.values()];
        const first = experiences[0];
        const firstItem = first?.items[0];
        if (!firstItem) throw new Error("Đơn đặt chỗ chưa có thông tin trải nghiệm.");

        const firstDetail = experienceDetails.get(first.experience_id) || {};
        const today = new Intl.DateTimeFormat("sv-SE", {
            timeZone: "Asia/Ho_Chi_Minh"
        }).format(new Date());
        const dateStatus = (date) => date < today ? "completed" : date === today ? "ongoing" : "upcoming";
        const displayStatus = status || (
            booking.booking_status === "cancelled"
                ? "cancelled"
                : booking.booking_status === "completed"
                    ? "completed"
                    : dateStatus(first.experience_date)
        );
        const statusLabel = STATUS_LABELS[displayStatus] || bookingLabels[booking.booking_status] || "Chưa xác định";
        const totalGuests = experiences.reduce((sum, experience) => sum + experience.quantity, 0);
        const unitPrices = [...new Set(items.map((item) => Number(item.unit_price)).filter(Number.isFinite))];
        const unitPriceLabel = unitPrices.length === 1 ? `${money(unitPrices[0])}/người` : "Theo hạng vé";
        const experienceLocation = (experience, detail) =>
            [detail.location_name || experience.location_name, detail.district || experience.district, detail.province || experience.province]
                .filter(Boolean)
                .join(", ") || "Chưa cập nhật";
        const dateLabel = (value) => {
            const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
            return match ? `${match[3]}/${match[2]}/${match[1]}` : String(value || "Chưa chọn");
        };
        const timeLabel = (value) => value ? String(value).slice(0, 5) : "";
        const imageSource = (path) => /^\/?uploads\//.test(path || "") ? apiAssetUrl(path) : path;
        const addInfoTile = (grid, label, value) => {
            const tile = createEl("div", "exp-info-tile");
            tile.append(createEl("small", "", label), createEl("strong", "", value || "Chưa cập nhật"));
            grid.append(tile);
        };
        const createPanel = (number, title) => {
            const section = createEl("section", "panel-card");
            const heading = createEl("div", "card-heading");
            const titleWrap = createEl("div", "exp-card-title");
            titleWrap.append(createEl("span", "exp-card-icon", number), createEl("h3", "", title));
            heading.append(titleWrap);
            section.append(heading);
            return section;
        };
        const addBackButton = (className, label) => {
            const button = createEl("button", className, label);
            button.type = "button";
            button.addEventListener("click", () => {
                experienceDetailView.hidden = true;
                experienceListView.hidden = false;
                experienceListView.scrollIntoView({ behavior: "smooth", block: "start" });
            });
            return button;
        };

        const fragment = document.createDocumentFragment();
        if (missingDetails.length) {
            fragment.append(createEl(
                "p",
                "form-note",
                "Một số ảnh hoặc thông tin giới thiệu chưa tải được. Thông tin booking vẫn được hiển thị."
            ));
        }

        const hero = createEl("div", "exp-detail-hero");
        const cover = createEl("div", "exp-detail-cover");
        const coverImage = createEl("img");
        const mainImages = Array.isArray(firstDetail.images) ? firstDetail.images : [];
        const mainImage = mainImages.find((image) => Number(image.is_main) === 1) || mainImages[0];
        coverImage.src = imageSource(mainImage?.image_url || first.main_image || "");
        coverImage.alt = first.experience_name;
        coverImage.loading = "lazy";
        coverImage.onerror = () => coverImage.remove();
        cover.append(coverImage, addBackButton("exp-back-btn", "← Quay lại danh sách"));

        const heroBody = createEl("div", "exp-detail-hero-body");
        const heroTopContent = createEl("div");
        const heroTop = createEl("div", "exp-hero-top");
        heroTop.append(
            createEl("span", `status-badge ${displayStatus}`, statusLabel),
            createEl("span", "exp-booking-code", `Mã đặt chỗ: ${booking.booking_code || `NV${booking.booking_id}`}`)
        );
        const title = createEl("h2", "", first.experience_name || "Trải nghiệm đã đặt");
        const description = firstDetail.detail || firstDetail.description || first.description;
        const categoryAndLocation = [
            firstDetail.category_name || firstItem.category_name,
            experienceLocation(first, firstDetail)
        ].filter(Boolean).join(" · ");
        heroTopContent.append(
            heroTop,
            createEl("span", "exp-related-cat", categoryAndLocation),
            title
        );
        if (description) heroTopContent.append(createEl("p", "exp-hero-desc", description));

        const rating = Number(firstDetail.rating_avg);
        const reviewCount = Number(firstDetail.review_count) || 0;
        if (rating > 0) {
            const ratingRow = createEl("div", "exp-hero-rating");
            ratingRow.append(
                createEl("span", "star", "★"),
                createEl("span", "", rating.toFixed(1)),
                createEl("span", "muted", `· ${reviewCount} đánh giá`)
            );
            heroTopContent.append(ratingRow);
        }

        const heroFacts = createEl("div", "exp-hero-facts");
        [
            ["Ngày tham gia", dateLabel(first.experience_date)],
            ["Số lượng khách", `${totalGuests} người`],
            ["Thời lượng", firstDetail.duration_text || first.duration_text || "Theo chương trình"],
            ["Giá mỗi người", unitPriceLabel]
        ].forEach(([label, value]) => {
            const fact = createEl("div", "exp-hero-fact");
            fact.append(createEl("small", "", label), createEl("strong", "", value));
            heroFacts.append(fact);
        });
        heroBody.append(heroTopContent, heroFacts);
        hero.append(cover, heroBody);
        fragment.append(hero);

        const detailGrid = createEl("div", "exp-detail-grid");
        const detailMain = createEl("div", "exp-detail-main");

        const bookingPanel = createPanel("01", "Thông tin đặt chỗ");
        const bookingTiles = createEl("div", "exp-info-grid");
        const firstTime = [timeLabel(first.start_time), timeLabel(first.end_time)].filter(Boolean).join(" – ");
        [
            ["Ngày tham gia", experiences.map((experience) => dateLabel(experience.experience_date)).join(", ")],
            ["Khung giờ", firstTime || "Theo lịch của đơn vị tổ chức"],
            ["Số lượng khách", `${totalGuests} người`],
            ["Trạng thái", statusLabel]
        ].forEach(([label, value]) => addInfoTile(bookingTiles, label, value));
        bookingPanel.append(bookingTiles);
        const itemRows = createEl("div", "exp-summary-rows");
        for (const item of items) {
            const ageGroup = ({ adult: "Người lớn", child: "Trẻ em" })[item.age_group] || item.price_label || "Khách";
            const row = createEl("div", "exp-summary-row");
            row.append(
                createEl("span", "", `${item.experience_name} · ${ageGroup} (${item.quantity} × ${money(item.unit_price)})`),
                createEl("strong", "", money(item.subtotal))
            );
            itemRows.append(row);
        }
        bookingPanel.append(itemRows);
        const totalBar = createEl("div", "exp-total-bar");
        totalBar.append(createEl("span", "", "Tổng thanh toán"), createEl("strong", "", money(booking.total_amount)));
        bookingPanel.append(totalBar);
        detailMain.append(bookingPanel);

        const introPanel = createPanel("02", "Giới thiệu trải nghiệm");
        for (const experience of experiences) {
            const detail = experienceDetails.get(experience.experience_id) || {};
            const intro = detail.detail || detail.description || experience.description;
            if (experiences.length > 1) {
                introPanel.append(createEl("h4", "", experience.experience_name));
            }
            if (intro) {
                const paragraph = createEl("p");
                paragraph.textContent = intro;
                const introText = createEl("div", "exp-intro-text");
                introText.append(paragraph);
                introPanel.append(introText);
            }
            const images = Array.isArray(detail.images) ? detail.images : [];
            const galleryImages = images
                .filter((image) => image.image_url && Number(image.is_main) !== 1)
                .slice(0, 2);
            if (galleryImages.length) {
                const gallery = createEl("div", "exp-gallery-2");
                galleryImages.forEach((image) => {
                    const img = createEl("img");
                    img.src = imageSource(image.image_url);
                    img.alt = experience.experience_name;
                    img.loading = "lazy";
                    img.onerror = () => img.remove();
                    gallery.append(img);
                });
                introPanel.append(gallery);
            }
        }
        detailMain.append(introPanel);

        const timelinePanel = createPanel("03", "Lịch trình trải nghiệm");
        const timeline = createEl("div", "exp-timeline");
        experiences.forEach((experience) => {
            const row = createEl("div", "exp-timeline-row");
            const start = createEl("span", "exp-time-badge", timeLabel(experience.start_time) || "—");
            const content = createEl("div");
            content.append(createEl("strong", "", experience.experience_name));
            const note = [
                experience.schedule_note,
                experience.end_time ? `Kết thúc ${timeLabel(experience.end_time)}` : ""
            ].filter(Boolean).join(" · ");
            if (note) content.append(createEl("small", "", note));
            row.append(start, content);
            timeline.append(row);
        });
        timelinePanel.append(timeline);
        detailMain.append(timelinePanel);

        const preparationRows = [];
        for (const experience of experiences) {
            const detail = experienceDetails.get(experience.experience_id) || {};
            const place = [detail.address, detail.location_name || experience.location_name, detail.district || experience.district, detail.province || experience.province]
                .filter(Boolean)
                .join(", ");
            [
                ["Địa điểm tập trung", place],
                ["Đối tượng tham gia", detail.target_audience],
                ["Sức chứa", detail.capacity_note]
            ].forEach(([label, value]) => {
                if (value && !preparationRows.some((entry) => entry.label === label && entry.value === value)) {
                    preparationRows.push({ label, value });
                }
            });
        }
        if (preparationRows.length) {
            const prepPanel = createPanel("04", "Thông tin trước khi tham gia");
            const prepList = createEl("div", "exp-prep-list");
            preparationRows.forEach((entry, index) => {
                const row = createEl("div", "exp-prep-row");
                row.append(
                    createEl("span", "exp-prep-dot", String(index + 1).padStart(2, "0")),
                    createEl("div")
                );
                const content = row.lastElementChild;
                content.append(createEl("strong", "", entry.label), createEl("small", "", entry.value));
                prepList.append(row);
            });
            prepPanel.append(prepList);
            detailMain.append(prepPanel);
        }

        const reviewPanel = createPanel("05", "Đánh giá trải nghiệm");
        const reviewBox = createEl("div", "exp-review-box");
        const reviewCopy = createEl("div");
        reviewCopy.append(
            createEl("strong", "", "Chia sẻ cảm nhận của bạn"),
            createEl("small", "", "Đánh giá chỉ mở sau khi trải nghiệm hoàn tất và thanh toán đã được xác nhận.")
        );
        reviewBox.append(reviewCopy);
        const reviewActions = experiences
            .map((experience) => experience.items[0])
            .map((item) => createReviewAction(booking, item, reviews, "experiences"))
            .filter(Boolean);
        if (reviewActions.length) reviewActions.forEach((action) => reviewBox.append(action));
        reviewPanel.append(reviewBox);
        detailMain.append(reviewPanel);

        const aside = createEl("aside", "exp-detail-aside");
        const summaryPanel = createEl("section", "panel-card");
        summaryPanel.append(createEl("h3", "", "Thông tin đặt chỗ"));
        const summaryMini = createEl("div", "exp-summary-mini");
        const summaryImage = createEl("img");
        summaryImage.src = coverImage.src;
        summaryImage.alt = first.experience_name;
        summaryMini.append(summaryImage);
        const summaryTitle = createEl("div");
        summaryTitle.append(
            createEl("span", "exp-related-cat", firstDetail.category_name || firstItem.category_name || "Trải nghiệm"),
            createEl("h4", "", first.experience_name)
        );
        summaryMini.append(summaryTitle);
        summaryPanel.append(summaryMini);

        const summaryRows = createEl("div", "exp-summary-rows");
        [
            ["Trạng thái", statusLabel],
            ["Mã đặt chỗ", booking.booking_code || `NV${booking.booking_id}`],
            ["Ngày tham gia", dateLabel(first.experience_date)],
            ["Khung giờ", firstTime || "Chưa cập nhật"],
            ["Số lượng khách", `${totalGuests} người`],
            ["Thanh toán", bookingLabels[booking.payment_status] || booking.payment_status || "Chưa cập nhật"]
        ].forEach(([label, value]) => {
            const row = createEl("div", "exp-summary-row");
            row.append(createEl("span", "", label), createEl("strong", "", value));
            summaryRows.append(row);
        });
        summaryPanel.append(summaryRows);
        const summaryTotal = createEl("div", "exp-summary-total");
        summaryTotal.append(createEl("span", "", "Tổng thanh toán"), createEl("strong", "", money(booking.total_amount)));
        summaryPanel.append(summaryTotal);
        const summaryActions = createEl("div", "exp-summary-actions");
        reviewActions.forEach((action) => summaryActions.append(action.cloneNode(true)));
        summaryActions.append(addBackButton("secondary-button", "Quay lại danh sách"));
        summaryPanel.append(summaryActions);
        aside.append(summaryPanel);
        detailGrid.append(detailMain, aside);
        fragment.append(detailGrid);
        experienceDetailView.replaceChildren(fragment);
    }

    async function showBooking(id, button, status) {
        button.disabled = true;
        if (!experienceListView || !experienceDetailView) {
            button.disabled = false;
            showToast("Không tìm thấy vùng hiển thị chi tiết đơn.");
            return;
        }

        experienceListView.hidden = true;
        experienceDetailView.hidden = false;
        experienceDetailView.replaceChildren(createEl("p", "empty-results", "Đang tải chi tiết đơn…"));
        experienceDetailView.scrollIntoView({ behavior: "smooth", block: "start" });

        try {
            const { data } = await apiRequest("/my-experiences/" + encodeURIComponent(id));
            const ids = [...new Set((data.items || []).map((item) => Number(item.experience_id)).filter(Boolean))];
            const missingDetails = [];
            const experienceDetails = new Map();
            await Promise.all(ids.map(async (experienceId) => {
                try {
                    const result = await apiRequest(`/experiences/${encodeURIComponent(experienceId)}`);
                    if (!result?.data) throw new Error("API không trả về thông tin trải nghiệm.");
                    experienceDetails.set(experienceId, result.data);
                } catch (error) {
                    console.error(`Không tải được thông tin mở rộng cho trải nghiệm ${experienceId}:`, error);
                    missingDetails.push(experienceId);
                }
            }));
            const reviews = await loadMyReviews();
            renderBookingDetail(data, experienceDetails, reviews, status, missingDetails);
        } catch (error) {
            experienceDetailView.hidden = true;
            experienceListView.hidden = false;
            experienceDetailView.replaceChildren();
            showToast(errorText(error));
        } finally {
            button.disabled = false;
        }
    }
    async function cancelBooking(booking, button) {
        const id = booking.booking_id;
        if (!button.isConnected || cancelling.has(id)) return;
        const reason = cancellationError(booking.items);
        if (reason) return showToast(reason);
        cancelling.add(id);
        button.disabled = true;
        try {
            await apiRequest("/my-experiences/" + encodeURIComponent(id) + "/cancel", { method: "PATCH" });
            showToast("Đã hủy đơn #" + id + ".");
        } catch (error) {
            showToast(errorText(error));
        } finally {
            cancelling.delete(id);
            await loadBookings();
        }
    }

    experienceFilters.forEach(btn => btn.addEventListener("click", () => {
        filter = btn.dataset.experienceFilter;
        void loadBookings();
    }));
    if (experienceList) {
        bookingsReady = true;
        experienceEmpty.setAttribute("role", "status");
        window.addEventListener("storage", event => {
            if (!event.key || event.key === "netviet_token") window.location.reload();
        });
        if (!$("#experiences").hidden) void loadBookings();
    }

    /* ------------------------------------------------------------
       6b. Vouchers
    ------------------------------------------------------------ */
    const voucherList = $("#voucher-list");
    const voucherEmpty = $("#voucher-empty");
    const voucherFilters = $$("[data-voucher-filter]");
    const voucherAvailableCount = $("#voucher-available-count");

    const VOUCHER_STATUS_LABELS = {
        available: "Chưa sử dụng",
        reserved: "Đang giữ",
        used: "Đã sử dụng",
        expired: "Hết hạn"
    };

    let vouchers = [];
    let activeVoucherFilter = "all";

    const updateVoucherCounts = () => {
        const counts = {
            all: vouchers.length,
            available: vouchers.filter(v => v.status === "available").length,
            reserved: vouchers.filter(v => v.status === "reserved").length,
            used: vouchers.filter(v => v.status === "used").length,
            expired: vouchers.filter(v => v.status === "expired").length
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
            v => activeVoucherFilter === "all" || v.status === activeVoucherFilter
        );

        const fragment = document.createDocumentFragment();

        filtered.forEach(v => {
            const isMuted = v.status !== "available";
            const card = createEl(
                "article",
                `voucher-card${isMuted ? " is-muted" : ""}`
            );

            const stub = createEl("div", "voucher-stub");
            stub.append(
                createEl("span", "voucher-value", v.value),
                createEl("span", "voucher-stub-label", "GIẢM GIÁ")
            );

            const body = createEl("div", "voucher-body");
            const top = createEl("div");
            const topline = createEl("div", "voucher-topline");
            const titleBox = createEl("div");

            titleBox.append(
                createEl("span", "voucher-eyebrow", v.eyebrow || "ƯU ĐÃI"),
                createEl("h3", "", v.title)
            );

            topline.append(
                titleBox,
                createEl(
                    "span",
                    `status-badge ${v.status}`,
                    VOUCHER_STATUS_LABELS[v.status] || ""
                )
            );

            const desc = createEl("p", "voucher-desc", v.description || "");
            const meta = createEl("div", "voucher-meta");

            const codeBtn = createEl("button", "voucher-code-btn", `Mã: ${v.code}`);
            codeBtn.type = "button";
            codeBtn.dataset.copyVoucher = v.code;
            codeBtn.title = "Bấm để sao chép mã";

            meta.append(
                codeBtn,
                createEl(
                    "span",
                    "",
                    `Đơn tối thiểu: ${v.minOrder.toLocaleString("vi-VN")}đ`
                )
            );

            top.append(topline, desc, meta);

            const footer = createEl("div", "voucher-footer");
            footer.append(createEl("span", "", v.dateText));

            if (v.status === "available") {
                const useLink = createEl("a", "primary-button", "Sử dụng ngay →");
                useLink.href = `products.html?voucher=${encodeURIComponent(v.code)}`;
                footer.append(useLink);
            } else {
                footer.append(
                    createEl(
                        "span",
                        "voucher-status-note",
                        v.status === "used"
    ? "Ưu đãi đã được áp dụng"
    : v.status === "reserved"
        ? "Đang được giữ cho đơn đặt chỗ"
        : "Không còn hiệu lực"
                    )
                );
            }

            body.append(top, footer);
            card.append(stub, body);
            fragment.append(card);
        });

        voucherList.replaceChildren(fragment);

        if (voucherEmpty) {
            voucherEmpty.hidden = filtered.length > 0;
        }
    };

    const formatVoucherDate = date => {
        if (!date) return "Không giới hạn thời gian";

        const d = new Date(date);
        return Number.isNaN(d.getTime())
            ? ""
            : d.toLocaleDateString("vi-VN");
    };

    const loadVouchers = async () => {
        if (voucherList) {
            voucherList.innerHTML = '<p class="loading-text">Đang tải voucher...</p>';
        }

        try {
            const response = await apiRequest("/vouchers");

            vouchers = (response.data || []).map(v => ({
                ...v,
                minOrder: Number(v.min_order_amount || 0),
                dateText: v.status === "used"
                    ? `Đã sử dụng: ${formatVoucherDate(v.used_at)}`
                    : `Hạn sử dụng: ${formatVoucherDate(v.expires_at)}`
            }));

            updateVoucherCounts();
            renderVouchers();
        } catch (error) {
            console.error("Không thể tải voucher:", error);
            vouchers = [];
            updateVoucherCounts();
            renderVouchers();
            if (voucherEmpty) {
                voucherEmpty.hidden = false;
                voucherEmpty.textContent = "Không thể tải voucher. Vui lòng đăng nhập lại hoặc thử lại sau.";
            }
            showToast(error.message || "Không thể tải voucher.");
        }
    };

    voucherFilters.forEach(btn => {
        btn.addEventListener("click", () => {
            activeVoucherFilter = btn.dataset.voucherFilter;

            voucherFilters.forEach(filterBtn => {
                filterBtn.setAttribute(
                    "aria-pressed",
                    String(filterBtn === btn)
                );
            });

            renderVouchers();
        });
    });

    voucherList?.addEventListener("click", async e => {
        const btn = e.target.closest("[data-copy-voucher]");
        if (!btn) return;

        try {
            await navigator.clipboard.writeText(btn.dataset.copyVoucher);
            showToast("Đã sao chép mã voucher.");
        } catch {
            showToast("Không thể sao chép mã voucher.");
        }
    });

    loadVouchers();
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
    const passwordPanel = $("[data-password-panel]");
    const passwordForm = $("[data-password-form]");
    const passwordMessage = $("[data-password-message]");
    const passwordSubmit = passwordForm?.querySelector('button[type="submit"]');

    $("[data-password]")?.addEventListener("click", () => {
        if (!passwordPanel) return;
        passwordPanel.hidden = false;
        passwordMessage.textContent = "";
        $("#current-password", passwordForm)?.focus();
    });

    $("[data-password-cancel]")?.addEventListener("click", () => {
        passwordForm.reset();
        passwordMessage.textContent = "";
        passwordPanel.hidden = true;
    });

    passwordForm?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(passwordForm);
        const currentPassword = String(formData.get("current_password") || "");
        const newPassword = String(formData.get("new_password") || "");
        const confirmPassword = String(formData.get("confirm_password") || "");

        if (newPassword !== confirmPassword) {
            passwordMessage.textContent = "Mật khẩu nhập lại không khớp.";
            return;
        }

        passwordSubmit.disabled = true;
        passwordMessage.textContent = "Đang cập nhật mật khẩu…";

        try {
            const result = await apiRequest("/auth/change-password", {
                method: "POST",
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword
                })
            });

            passwordForm.reset();
            passwordMessage.textContent = result.message || "Đổi mật khẩu thành công.";
        } catch (error) {
            passwordMessage.textContent = error.message || "Không thể đổi mật khẩu.";
        } finally {
            passwordSubmit.disabled = false;
        }
    });

    $("[data-signout]")?.addEventListener("click", () => {
        openModal({
            title: "Đăng xuất khỏi Nét Việt?",
            description: "Bạn sẽ kết thúc phiên truy cập hiện tại trên trình duyệt này.",
            confirmLabel: "Đăng xuất",
                        onConfirm: () => {
                localStorage.removeItem("netviet_token");
                localStorage.removeItem("netviet_user");
                window.location.replace("account.html");
            }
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
