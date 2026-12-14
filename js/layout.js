(() => {
    "use strict";

    const pathname = window.location.pathname || "";
    const fileName = (pathname.split("/").pop() || "index.html").toLowerCase();

    // Không áp dụng header/footer người dùng cho trang Quản trị (admin)
    if (fileName === "admin.html") return;

    const NAV_ITEMS = [
        {
            href: "index.html",
            label: "Trang chủ",
            matches: ["", "index.html"]
        },
        {
            href: "products.html",
            label: "Khám phá trải nghiệm",
            matches: ["products.html", "product-detail.html", "booking-detail.html"]
        },
        {
            href: "journey.html",
            label: "Hành trình",
            matches: ["journey.html", "journey-detail.html", "journey-diary.html", "puzzle.html"]
        },
        {
            href: "guide.html",
            label: "Cẩm nang",
            matches: ["guide.html", "guide-detail.html"]
        },
        {
            href: "policies.html",
            label: "Chính sách",
            matches: ["policies.html"]
        },
        {
            href: "about.html",
            label: "Về chúng tôi",
            matches: ["about.html", "review.html"]
        }
    ];

    const decodeJwtPayload = (token) => {
        try {
            const parts = String(token || "").split(".");
            if (parts.length !== 3) return null;
            const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
            const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
            const json = decodeURIComponent(
                atob(padded)
                    .split("")
                    .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
                    .join("")
            );
            return JSON.parse(json);
        } catch {
            return null;
        }
    };

    const getAuthSession = () => {
        let token = "";
        try {
            token = localStorage.getItem("netviet_token") || "";
        } catch {
            return null;
        }
        if (!token) return null;

        const payload = decodeJwtPayload(token);
        if (payload && typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
            try {
                localStorage.removeItem("netviet_token");
                localStorage.removeItem("netviet_user");
            } catch {
                /* ignore storage restrictions */
            }
            return null;
        }

        let user = null;
        try {
            const raw = localStorage.getItem("netviet_user");
            user = raw ? JSON.parse(raw) : null;
        } catch {
            user = null;
        }
        return { token, user };
    };

    window.getNetVietAuthSession = getAuthSession;

    const getAccountLinkConfig = () => {
        const session = getAuthSession();
        if (!session) {
            return { href: "account.html", label: "Tài khoản của tôi" };
        }
        const role = session.user?.role;
        const name = session.user?.full_name ? ` (${session.user.full_name})` : "";
        if (role === "admin") {
            return { href: "admin.html", label: `Trang quản trị${name}` };
        }
        return { href: "profile.html", label: `Hồ sơ của tôi${name}` };
    };

    const syncAccountLink = () => {
        const link = document.querySelector(".nv-global-account-link");
        if (!link) return;
        const cfg = getAccountLinkConfig();
        link.setAttribute("href", cfg.href);
        link.setAttribute("aria-label", cfg.label);
        link.setAttribute("title", cfg.label);
    };

    const navHtml = NAV_ITEMS.map((item) => {
        const isActive = item.matches.includes(fileName);
        return `<li><a class="nv-global-link${isActive ? " is-active" : ""}" href="${item.href}"${isActive ? ' aria-current="page"' : ""}>${item.label}</a></li>`;
    }).join("");

    const announcementHtml = `
        <div class="nv-global-announcement">
            <p>VĂN HÓA KHÔNG CHỈ ĐỂ NGẮM NHÌN <span>– HÃY TRỰC TIẾP TRẢI NGHIỆM.</span></p>
        </div>
    `.trim();

    const headerHtml = `
        <header class="nv-global-header" id="top">
            <div class="nv-global-container nv-global-header-inner">
                <a class="nv-global-brand" href="index.html" aria-label="Nét Việt - Trang chủ">
                    <img src="images/logo-icon.jpg" alt="">
                    <span>Nét Việt</span>
                </a>

                <button class="nv-global-toggle" type="button" aria-expanded="false" aria-controls="nv-global-nav" aria-label="Mở menu">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 7h16M4 12h16M4 17h16"></path>
                    </svg>
                </button>

                <nav class="nv-global-nav" id="nv-global-nav" aria-label="Điều hướng chính">
                    <ul>${navHtml}</ul>
                </nav>

                <div class="nv-global-actions">
                    <a class="nv-global-icon" href="products.html#tim-kiem" aria-label="Tìm kiếm trải nghiệm">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 4.5 4.5"></path></svg>
                    </a>
                    <a class="nv-global-icon nv-global-account-link" href="account.html" aria-label="Tài khoản của tôi">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c.7-3.2 3.2-5 7-5s6.3 1.8 7 5"></path></svg>
                    </a>
                    <a class="nv-global-icon nv-global-cart" href="cart.html" aria-label="Giỏ trải nghiệm">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.5L22 8H6"></path><circle cx="10" cy="20" r="1"></circle><circle cx="18" cy="20" r="1"></circle></svg>
                        <span id="cart-count-badge" class="nv-global-badge" aria-live="polite">0</span>
                    </a>
                </div>
            </div>
        </header>
    `.trim();

    const ctaHref = fileName === "products.html" ? "#danh-sach" : "products.html";
    const ctaHtml = `
        <section class="nv-global-cta" aria-label="Khám phá Nét Việt">
            <div class="nv-global-cta-overlay"></div>
            <div class="nv-global-container nv-global-cta-content">
                <p class="nv-global-cta-eyebrow">MỖI HÀNH TRÌNH, MỘT CÂU CHUYỆN</p>
                <h2>Một chuyến đi. Nhiều điều<br><em>để khám phá.</em></h2>
                <p class="nv-global-cta-desc">Bắt đầu hành trình chạm đến những giá trị văn hóa Việt Nam.</p>
                <a class="nv-global-cta-btn" href="${ctaHref}">Tìm trải nghiệm của bạn <span aria-hidden="true">→</span></a>
            </div>
        </section>
    `.trim();

    const syncCartBadge = () => {
        const badge = document.getElementById("cart-count-badge");
        if (!badge) return;
        let count = 0;
        if (getAuthSession()) {
            try {
                const raw = localStorage.getItem("netviet_cart");
                const cart = raw ? JSON.parse(raw) : [];
                if (Array.isArray(cart)) {
                    count = cart.reduce((sum, item) => sum + (Number(item?.quantity) > 0 ? Number(item.quantity) : 0), 0);
                }
            } catch (err) {
                count = 0;
            }
        }
        badge.textContent = String(count);
        const cartLink = badge.closest("a");
        if (cartLink) {
            cartLink.setAttribute("aria-label", `Giỏ trải nghiệm, ${count} sản phẩm`);
        }
    };

    const footerHtml = `
        <footer class="nv-global-footer">
            <div class="nv-global-container nv-global-footer-grid">
                <div class="nv-global-footer-brand">
                    <a class="nv-global-footer-logo" href="index.html"><span>Nét Việt</span></a>
                    <p>Kết nối bạn với những trải nghiệm văn hóa bản địa, nơi mỗi vùng đất đều có câu chuyện đáng để khám phá.</p>
                </div>
                <div class="nv-global-footer-column">
                    <h3>NÉT VIỆT</h3>
                    <a href="about.html">Về chúng tôi</a>
                    <a href="journey.html">Hành trình</a>
                    <a href="guide.html">Cẩm nang</a>
                </div>
                <div class="nv-global-footer-column">
                    <h3>KHÁM PHÁ</h3>
                    <a href="products.html">Tất cả trải nghiệm</a>
                    <a href="products.html?category=craft#danh-sach">Làng nghề</a>
                    <a href="products.html?category=culture#danh-sach">Văn hóa</a>
                    <a href="products.html?category=nature#danh-sach">Thiên nhiên</a>
                    <a href="products.html?category=food#danh-sach">Ẩm thực</a>
                </div>
                <div class="nv-global-footer-column">
                    <h3>HỖ TRỢ</h3>
                    <a href="mailto:hello@netviet.vn">hello@netviet.vn</a>
                    <a href="about.html#contact">Liên hệ</a>
                    <a href="policies.html">Chính sách</a>
                </div>
            </div>
            <div class="nv-global-container nv-global-footer-bottom">
                <p>© 2026 Nét Việt. Lan tỏa giá trị văn hóa Việt Nam.</p>
                <p>Được xây dựng với tình yêu dành cho bản sắc Việt.</p>
            </div>
        </footer>
    `.trim();

    const toElement = (html) => {
        const tpl = document.createElement("template");
        tpl.innerHTML = html;
        return tpl.content.firstElementChild;
    };

    const mountSharedLayout = () => {
        if (!document.body) return;

        // 1. Announcement bar
        const existingAnn = document.querySelector(".announcement-bar, .nv-shared-announcement, .nv-global-announcement");
        const nextAnn = toElement(announcementHtml);
        if (existingAnn) {
            existingAnn.replaceWith(nextAnn);
        } else {
            document.body.prepend(nextAnn);
        }

        // 2. Header
        const existingHeader = document.querySelector("header.site-header, header.nv-shared-header, header.nv-global-header");
        const nextHeader = toElement(headerHtml);
        if (existingHeader) {
            existingHeader.replaceWith(nextHeader);
        } else {
            nextAnn.after(nextHeader);
        }

        // 3. Mobile menu toggle
        const toggleBtn = nextHeader.querySelector(".nv-global-toggle");
        const navEl = nextHeader.querySelector("#nv-global-nav");
        if (toggleBtn && navEl) {
            const setOpen = (open) => {
                toggleBtn.setAttribute("aria-expanded", String(open));
                toggleBtn.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
                navEl.classList.toggle("is-open", open);
            };
            toggleBtn.addEventListener("click", () => {
                setOpen(toggleBtn.getAttribute("aria-expanded") !== "true");
            });
            navEl.addEventListener("click", (event) => {
                if (event.target.closest("a")) setOpen(false);
            });
            window.addEventListener("resize", () => {
                if (window.innerWidth > 900) setOpen(false);
            });
        }

        // 4. Unified pre-footer CTA banner (cho mọi trang có banner kết thúc)
        const existingCta = document.querySelector("section.cta-banner, section.closing-banner, section.nv-global-cta");
        if (existingCta) {
            existingCta.replaceWith(toElement(ctaHtml));
        }

        // 5. Footer
        const existingFooter = document.querySelector("footer.site-footer, footer.nv-shared-footer, footer.nv-global-footer");
        const nextFooter = toElement(footerHtml);
        if (existingFooter) {
            existingFooter.replaceWith(nextFooter);
        } else {
            document.body.appendChild(nextFooter);
        }

        // 6. Cart badge & account link sync
        syncCartBadge();
        syncAccountLink();
    };

    window.addEventListener("storage", (event) => {
        if (event.key === "netviet_cart") {
            syncCartBadge();
        }
        if (event.key === "netviet_token" || event.key === "netviet_user") {
            syncAccountLink();
            syncCartBadge();
        }
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mountSharedLayout);
    } else {
        mountSharedLayout();
    }
})();
