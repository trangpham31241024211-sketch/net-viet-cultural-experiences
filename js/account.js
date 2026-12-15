(() => {
    "use strict";

    const readActiveSession = () => {
        if (typeof window.getNetVietAuthSession === "function") {
            return window.getNetVietAuthSession();
        }
        try {
            const token = window.localStorage.getItem("netviet_token") || "";
            if (!token) return null;
            const rawUser = window.localStorage.getItem("netviet_user");
            return { token, user: rawUser ? JSON.parse(rawUser) : null };
        } catch {
            return null;
        }
    };

    // Duy trì phiên đăng nhập: khách hàng đã đăng nhập không bị quay lại form đăng nhập/đăng ký
    const activeSession = readActiveSession();
    if (activeSession?.token) {
        const requestedMode = new URLSearchParams(window.location.search).get("mode");
        if (activeSession.user?.role === "admin") {
            window.location.replace("admin.html");
            return;
        }
        if (requestedMode !== "admin") {
            window.location.replace("profile.html");
            return;
        }
    }

    const REMEMBERED_EMAIL_KEY = "netviet_account_remembered_email_v1";
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

    const views = $$("[data-auth-view]");
    const modeTriggers = $$("[data-auth-mode]");
    const modeTabs = $$(".auth-mode-tab[data-auth-mode]");
    const loginForm = $("#login-form");
    const registerForm = $("#register-form");
    const loginFeedback = $("#login-feedback");
    const registerFeedback = $("#register-feedback");
    const loginEmail = $("#login-email");
    const rememberEmail = $("#remember-email");
    const registerPassword = $("#register-password");
    const registerConfirm = $("#register-confirm");
    const menuToggle = $(".auth-menu-toggle");
    const mainNav = $("#main-nav");

    const EYE_OPEN_SVG = '<path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/>';
    const EYE_CLOSED_SVG = '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.3 0-9.5-7-9.5-7a19.3 19.3 0 0 1 4.18-5.11M9.9 4.24A10.4 10.4 0 0 1 12 4c6.3 0 9.5 8 9.5 8a19.3 19.3 0 0 1-2.55 3.63"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24M2 2l20 20"/>';

    /* ------------------------------------------------------------
       1. Helpers: Validation & Feedback
    ------------------------------------------------------------ */
    const setFieldError = (input, message = "") => {
        if (!input) return;
        const errorEl = $(`[data-error-for="${input.id}"]`);
        input.setAttribute("aria-invalid", message ? "true" : "false");
        if (errorEl) errorEl.textContent = message;
    };

    const clearAllErrors = (form) => {
        if (!form) return;
        $$("input", form).forEach((input) => setFieldError(input, ""));
    };

    const setFeedback = (el, message, isInfo = false) => {
        if (!el) return;
        el.classList.toggle("is-info", isInfo);
        el.textContent = message;
    };

    const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    const isValidPhone = (value) => {
        const phone = value.trim();
        if (!phone) return true;
        const digits = phone.replace(/\D/g, "");
        return /^[0-9+\s().-]+$/.test(phone) && digits.length >= 9 && digits.length <= 15;
    };

    /* ------------------------------------------------------------
       2. Mode Switching (Login / Register)
    ------------------------------------------------------------ */
    const artImg = $(".auth-art > img");
   const artKicker = $(".auth-art-kicker");
   const artHeading = $(".auth-art h1");
   const artDesc = $(".auth-art-description");
   const artNote = $(".auth-art-note");
   const ART_CONTENT = {
       customer: {
           img: "images/about-landscape.jpg",
           kicker: "Hành trình chạm đến bản sắc",
           heading: "Mỗi vùng đất,<br><em>một câu chuyện.</em>",
           desc: "Gặp gỡ con người bản địa, tự tay trải nghiệm làng nghề và khám phá những câu chuyện làm nên vẻ đẹp văn hóa Việt Nam.",
           note: "Đi để hiểu. Trải nghiệm để nhớ."
       },
       admin: {
           img: "images/about-heritage.jpg",
           kicker: "HỆ THỐNG QUẢN TRỊ NÉT VIỆT",
           heading: "Quản trị<br><em>Nét Việt</em>",
           desc: "Quản lý đặt chỗ, lịch tổ chức, nội dung và vận hành toàn bộ hệ thống Nét Việt.",
           note: "“Kết nối trải nghiệm Việt một cách bền vững.”"
       }
   };
   const getModeFromUrl = () => {
       const m = new URLSearchParams(window.location.search).get("mode");
       if (m === "register" || m === "admin") return m;
       return "login";
   };
   const setMode = (mode, updateHistory = false) => {
       const activeMode = (mode === "register" || mode === "admin") ? mode : "login";
       views.forEach((view) => {
           view.hidden = view.dataset.authView !== activeMode;
       });
       modeTabs.forEach((tab) => {
           tab.setAttribute("aria-selected", String(tab.dataset.authMode === activeMode));
       });
       // Đổi ảnh & nội dung cột bên trái khi chuyển sang Admin
       const art = activeMode === "admin" ? ART_CONTENT.admin : ART_CONTENT.customer;
       if (artImg) artImg.src = art.img;
       if (artKicker) artKicker.textContent = art.kicker;
       if (artHeading) artHeading.innerHTML = art.heading;
       if (artDesc) artDesc.textContent = art.desc;
       if (artNote) artNote.textContent = art.note;
       clearAllErrors(loginForm);
       clearAllErrors(registerForm);
       clearAllErrors($("#admin-login-form"));
       setFeedback(loginFeedback, "");
       setFeedback(registerFeedback, "");
       setFeedback($("#admin-feedback"), "");
       if (activeMode === "register") document.title = "Tạo tài khoản | Nét Việt";
       else if (activeMode === "admin") document.title = "Đăng nhập quản trị | Nét Việt";
       else document.title = "Đăng nhập | Nét Việt";
       if (updateHistory) {
           const url = new URL(window.location.href);
           url.searchParams.set("mode", activeMode);
           window.history.pushState({ mode: activeMode }, "", url);
       }
   };

    modeTriggers.forEach((trigger) => {
        trigger.addEventListener("click", (e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            const targetMode = trigger.dataset.authMode;
            setMode(targetMode, true);
            $(`#${targetMode}-title`)?.focus({ preventScroll: true });
        });
    });

    window.addEventListener("popstate", () => setMode(getModeFromUrl()));
    setMode(getModeFromUrl());

    /* ------------------------------------------------------------
       3. Remembered Email & Mobile Nav
    ------------------------------------------------------------ */
    try {
        const savedEmail = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
        if (savedEmail && loginEmail && rememberEmail) {
            loginEmail.value = savedEmail;
            rememberEmail.checked = true;
        }
    } catch {
        /* ignore storage restrictions */
    }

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

    /* ------------------------------------------------------------
       4. Password Toggle (Eye / Eye-Off)
    ------------------------------------------------------------ */
    $$("[data-password-toggle]").forEach((toggle) => {
        toggle.addEventListener("click", () => {
            const input = document.getElementById(toggle.dataset.passwordToggle);
            const svg = $("svg", toggle);
            if (!input) return;

            const show = input.type === "password";
            input.type = show ? "text" : "password";
            toggle.setAttribute("aria-pressed", String(show));
            toggle.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
            if (svg) svg.innerHTML = show ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
        });
    });

    /* ------------------------------------------------------------
       5. Login Form Submission
    ------------------------------------------------------------ */
    loginForm?.addEventListener("input", (e) => {
        if (e.target.matches("input")) setFieldError(e.target, "");
    });

loginForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;

  const email = document.querySelector('#login-email').value.trim();
  const password = document.querySelector('#login-password').value;

  try {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    // Lưu JWT Token và thông tin user vào trình duyệt
    localStorage.setItem('netviet_token', result.data.token);
    localStorage.setItem('netviet_user', JSON.stringify(result.data.user));

    alert('Đăng nhập thành công!');
    window.location.href = 'profile.html';
  } catch (err) {
    if (loginFeedback) loginFeedback.textContent = err.message;
  }
});

    $$("[data-social-provider]").forEach((btn) => {
        btn.addEventListener("click", () => {
            setFeedback(
                loginFeedback,
                `Cổng đăng nhập ${btn.dataset.socialProvider} chưa được kích hoạt trong bản xem trước.`,
                true
            );
        });
    });

    /* ------------------------------------------------------------
       6. Register Form Validation & Submission
    ------------------------------------------------------------ */
    const checkPasswordMatch = () => {
        if (!registerPassword || !registerConfirm) return true;
        if (registerConfirm.value && registerConfirm.value !== registerPassword.value) {
            setFieldError(registerConfirm, "Mật khẩu nhập lại chưa khớp.");
            return false;
        }
        setFieldError(registerConfirm, "");
        return true;
    };

    registerPassword?.addEventListener("input", () => {
        setFieldError(registerPassword, "");
        checkPasswordMatch();
    });
    registerConfirm?.addEventListener("input", checkPasswordMatch);

    registerForm?.addEventListener("input", (e) => {
        if (e.target.matches("input") && e.target !== registerConfirm) {
            setFieldError(e.target, "");
        }
    });

    registerForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        setFeedback(registerFeedback, "");

        const nameInput = $("#register-name");
        const emailInput = $("#register-email");
        const phoneInput = $("#register-phone");
        const consentInput = $("#register-consent");
        let hasError = false;

        if (!nameInput?.value.trim()) {
            setFieldError(nameInput, "Vui lòng nhập họ và tên.");
            hasError = true;
        }
        if (!isValidEmail(emailInput?.value || "")) {
            setFieldError(emailInput, "Vui lòng nhập địa chỉ email hợp lệ.");
            hasError = true;
        }
        if (!isValidPhone(phoneInput?.value || "")) {
            setFieldError(phoneInput, "Vui lòng nhập số điện thoại hợp lệ.");
            hasError = true;
        }
        if ((registerPassword?.value.length || 0) < 8) {
            setFieldError(registerPassword, "Mật khẩu cần có ít nhất 8 ký tự.");
            hasError = true;
        }
        if (!registerConfirm?.value) {
            setFieldError(registerConfirm, "Vui lòng nhập lại mật khẩu.");
            hasError = true;
        } else if (!checkPasswordMatch()) {
            hasError = true;
        }
        if (consentInput && !consentInput.checked) {
            setFeedback(registerFeedback, "Vui lòng xác nhận thông tin đăng ký trước khi tiếp tục.");
            hasError = true;
        }

        if (hasError) return;

               apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                full_name: nameInput.value.trim(),
                email: emailInput.value.trim(),
                phone: phoneInput?.value.trim() || null,
                password: registerPassword.value
            })
        })
        .then(res => {
            localStorage.setItem('netviet_token', res.data.token);
            localStorage.setItem('netviet_user', JSON.stringify(res.data.user));
            alert('Đăng ký tài khoản thành công!');
            window.location.href = 'profile.html';
        })
        .catch(err => {
            const message = err?.message === "Failed to fetch"
                ? "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại."
                : err?.message || "Đăng ký không thành công. Vui lòng thử lại.";
            setFeedback(registerFeedback, message);
        });
            }); 
    /* ------------------------------------------------------------
       7. Forgot Password Modal
    ------------------------------------------------------------ */
    const resetModal = $("#reset-modal");
    const resetForm = $("#reset-form");
    const resetEmail = $("#reset-email");
    const resetFeedback = $("#reset-feedback");
    const resetCancel = $("#reset-cancel");

    const closeResetModal = () => {
        if (!resetModal) return;
        resetModal.hidden = true;
        setFieldError(resetEmail, "");
        setFeedback(resetFeedback, "");
    };

    $("[data-password-reset]")?.addEventListener("click", () => {
        if (!resetModal) return;
        if (resetEmail && loginEmail?.value.trim()) {
            resetEmail.value = loginEmail.value.trim();
        }
        resetModal.hidden = false;
        resetEmail?.focus();
    });
    registerConfirm?.addEventListener("input", checkPasswordMatch);

    resetCancel?.addEventListener("click", closeResetModal);
    resetModal?.addEventListener("click", (e) => {
        if (e.target === resetModal) closeResetModal();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && resetModal && !resetModal.hidden) closeResetModal();
    });

    resetForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailVal = resetEmail?.value.trim() || "";
        if (!isValidEmail(emailVal)) {
            setFieldError(resetEmail, "Vui lòng nhập địa chỉ email hợp lệ.");
            return;
        }
        setFieldError(resetEmail, "");
        setFeedback(
            resetFeedback,
            `Nếu email ${emailVal} tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu sẽ được gửi (chế độ xem trước).`,
            true
        );
    });
      /* ------------------------------------------------------------
      8. Admin Login Form
   ------------------------------------------------------------ */
   const adminForm = $("#admin-login-form");
   const adminEmail = $("#admin-email");
   const adminPassword = $("#admin-password");
   const adminFeedback = $("#admin-feedback");
   adminForm?.addEventListener("input", (e) => {
       if (e.target.matches("input")) setFieldError(e.target, "");
   });
   adminForm?.addEventListener("submit", async (e) => {
       e.preventDefault();
       setFeedback(adminFeedback, "");
       const emailVal = adminEmail?.value.trim() || "";
       const passVal = adminPassword?.value || "";
       let hasError = false;
       if (!isValidEmail(emailVal)) {
           setFieldError(adminEmail, "Vui lòng nhập email quản trị hợp lệ.");
           hasError = true;
       }
       if (!passVal) {
           setFieldError(adminPassword, "Vui lòng nhập mật khẩu.");
           hasError = true;
       }
       if (hasError) return;
       if (typeof apiRequest !== "function") {
           setFeedback(adminFeedback, "Chưa kết nối được js/api.js hoặc máy chủ Backend.", false);
           return;
       }
       try {
           const result = await apiRequest("/auth/login", {
               method: "POST",
               body: JSON.stringify({ email: emailVal, password: passVal })
           });
           if (result.data?.user?.role !== "admin") {
               setFeedback(adminFeedback, "Tài khoản này không có quyền Quản trị viên (Admin)!", false);
               return;
           }
           localStorage.setItem("netviet_token", result.data.token);
           localStorage.setItem("netviet_user", JSON.stringify(result.data.user));
           alert("Đăng nhập quản trị thành công!");
           window.location.href = "admin.html";
       } catch (err) {
           setFeedback(adminFeedback, err.message, false);
       }
   });
})();