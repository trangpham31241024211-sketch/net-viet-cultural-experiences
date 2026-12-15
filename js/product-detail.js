/**
 * DỰ ÁN: NÉT VIỆT
 * File: js/product-detail.js
 * Phụ trách: Huỳnh Khánh An
 * Nhiệm vụ: Đọc ID từ URL, tìm sản phẩm và hiển thị thông tin chi tiết
 */
const params = new URLSearchParams(window.location.search);
const productId = params.get('id');
const mainContent = document.getElementById('product-main') || document.querySelector('main');

if (!productId) {
  showNotFound(mainContent);
} else {
  const product = typeof getProductById === 'function' ? getProductById(productId) : null;

  if (!product) {
    showNotFound(mainContent);
  } else {
    const displayName = product.displayName || product.name;
    document.title = `${displayName} | Nét Việt`;

    const imgElem = document.getElementById('mainImage') || document.getElementById('detail-image');
    const titleElem = document.getElementById('detail-title') || document.querySelector('.product-title');
    const catElem = document.getElementById('detail-category') || document.querySelector('.product-meta-tag');
    const locElem = document.getElementById('detail-location') || document.querySelector('.product-location');
    const priceElem = document.getElementById('detail-price') || document.querySelector('.product-price strong');
    const descElem = document.getElementById('detail-description') || document.querySelector('.product-overview p');
    const ratingElem = document.getElementById('detail-rating');
    const durationElem = document.getElementById('detail-duration');
    const thumbnailsElem = document.getElementById('galleryThumbs');
    const thumbnails = Array.isArray(product.thumbnails) ? product.thumbnails : [];

    if (imgElem) {
      imgElem.src = product.image;
      imgElem.alt = displayName;
    }
    if (titleElem) {
      titleElem.textContent = displayName;
      if (displayName !== product.name) titleElem.title = product.name;
    }
    if (catElem) catElem.textContent = product.categoryName;
    if (locElem) locElem.textContent = product.location;
    if (priceElem && typeof formatCurrency === 'function') {
      priceElem.textContent = formatCurrency(product.price);
    }
    if (descElem) descElem.textContent = product.description;
    if (ratingElem) ratingElem.textContent = `★ ${Number(product.rating).toFixed(1)}`;
    if (durationElem) durationElem.textContent = product.duration;

    if (thumbnailsElem) {
      thumbnailsElem.replaceChildren();
      thumbnails.forEach((imagePath, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'thumb-item';
        button.setAttribute('aria-label', `Xem ảnh ${index + 2}: ${displayName}`);
        button.setAttribute('aria-pressed', 'false');

        const image = document.createElement('img');
        image.src = imagePath;
        image.alt = `${displayName} - Ảnh ${index + 2}`;
        image.loading = 'lazy';
        button.append(image);
        thumbnailsElem.append(button);
      });
      thumbnailsElem.hidden = thumbnails.length === 0;
    }

    const lightbox = document.getElementById('lightboxModal');
    if (lightbox) lightbox.setAttribute('aria-label', `Thư viện ảnh ${displayName}`);

    const lightboxImage = document.getElementById('lightboxImg');
    if (lightboxImage) {
      lightboxImage.src = product.image;
      lightboxImage.alt = displayName;
    }
    const lightboxCounter = document.getElementById('lightboxCounter');
    if (lightboxCounter) lightboxCounter.textContent = `1 / ${thumbnails.length + 1}`;

    // Bấm ảnh con để đổi ảnh chính + Lightbox
    const allImages = [product.image, ...thumbnails];
    let currentImgIndex = 0;

    const showImageAt = (index) => {
      currentImgIndex = (index + allImages.length) % allImages.length;
      if (imgElem) imgElem.src = allImages[currentImgIndex];
      if (lightboxImage) lightboxImage.src = allImages[currentImgIndex];
      if (lightboxCounter) lightboxCounter.textContent = `${currentImgIndex + 1} / ${allImages.length}`;
      thumbnailsElem?.querySelectorAll('.thumb-item').forEach((btn, i) => {
        btn.setAttribute('aria-pressed', String(i + 1 === currentImgIndex));
      });
    };

    const toggleLightbox = (open) => {
      if (!lightbox) return;
      lightbox.classList.toggle('is-open', open);
      lightbox.classList.toggle('active', open);
      lightbox.setAttribute('aria-hidden', String(!open));
    };

    thumbnailsElem?.addEventListener('click', (e) => {
      const btn = e.target.closest('.thumb-item');
      if (!btn) return;
      const idx = [...thumbnailsElem.children].indexOf(btn);
      if (idx >= 0) {
        showImageAt(idx + 1);
        toggleLightbox(true);
      }
    });

    document.getElementById('openGalleryBtn')?.addEventListener('click', () => toggleLightbox(true));
    imgElem?.addEventListener('click', () => { showImageAt(0); toggleLightbox(true); });
    document.getElementById('closeLightbox')?.addEventListener('click', () => toggleLightbox(false));
    lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) toggleLightbox(false); });
    document.getElementById('prevBtn')?.addEventListener('click', () => showImageAt(currentImgIndex - 1));
    document.getElementById('nextBtn')?.addEventListener('click', () => showImageAt(currentImgIndex + 1));
    document.addEventListener('keydown', (e) => {
      if (!lightbox?.classList.contains('is-open')) return;
      if (e.key === 'Escape') toggleLightbox(false);
      if (e.key === 'ArrowLeft') showImageAt(currentImgIndex - 1);
      if (e.key === 'ArrowRight') showImageAt(currentImgIndex + 1);
    });

    const storySection = document.getElementById('bat-trang-story');
    if (storySection) {
      storySection.hidden = !/bát tràng/i.test(`${product.name} ${product.location}`);
    }

    const relatedContainer = document.getElementById('related-experiences');
    if (relatedContainer) {
      const relatedCandidates = products
        .filter((candidate) => candidate.id !== product.id && candidate.category === product.category)
        .sort((first, second) =>
          Math.abs(first.price - product.price) - Math.abs(second.price - product.price)
        );
      const relatedImagePaths = new Set([product.image, ...thumbnails]);
      const relatedProducts = relatedCandidates.filter((candidate) => {
        if (relatedImagePaths.has(candidate.image)) return false;
        relatedImagePaths.add(candidate.image);
        return true;
      }).slice(0, 4);

      relatedContainer.replaceChildren();
      relatedProducts.forEach((relatedProduct) => {
        const relatedName = relatedProduct.displayName || relatedProduct.name;
        const card = document.createElement('article');
        card.className = 'product-card';

        const image = document.createElement('img');
        image.className = 'product-card-img';
        image.src = relatedProduct.image;
        image.alt = relatedName;
        image.loading = 'lazy';
        card.append(image);

        const body = document.createElement('div');
        body.className = 'product-card-body';

        const title = document.createElement('div');
        title.className = 'product-card-title';
        const link = document.createElement('a');
        link.href = `product-detail.html?id=${encodeURIComponent(relatedProduct.id)}`;
        link.textContent = relatedName;
        if (relatedName !== relatedProduct.name) link.title = relatedProduct.name;
        title.append(link);
        body.append(title);

        const location = document.createElement('div');
        location.style.cssText = 'font-size: 0.8rem; color: var(--text-muted);';
        const locationIcon = document.createElement('i');
        locationIcon.className = 'fa-solid fa-location-dot';
        locationIcon.setAttribute('aria-hidden', 'true');
        location.append(locationIcon, document.createTextNode(` ${relatedProduct.location}`));
        body.append(location);

        const meta = document.createElement('div');
        meta.className = 'product-card-meta';
        const duration = document.createElement('span');
        duration.textContent = `⏱ ${relatedProduct.duration}`;
        const price = document.createElement('span');
        price.style.cssText = 'font-weight: 700; color: var(--accent-gold);';
        price.textContent = `${formatCurrency(relatedProduct.price)}/người`;
        meta.append(duration, price);
        body.append(meta);

        card.append(body);
        relatedContainer.append(card);
      });
    }

    const getSelectedQuantity = () => {
      const countElem = document.getElementById('peopleCount');
      return countElem ? (parseInt(countElem.textContent, 10) || 1) : 1;
    };

    const btnAddToCart = document.getElementById('btn-add-to-cart') || document.getElementById('detail-add-to-cart');
    if (btnAddToCart) {
      btnAddToCart.addEventListener('click', (event) => {
        event.preventDefault();
        if (!localStorage.getItem('netviet_token')) {
          const msg = document.getElementById('bookingMessage');
          if (msg) {
            msg.style.color = '#b44332';
            msg.innerHTML = 'Vui lòng <a href="account.html" style="text-decoration:underline;font-weight:700;">đăng nhập</a> để thêm vào giỏ và đặt chỗ.';
          } else {
            window.location.href = 'account.html';
          }
          return;
        }
        const quantity = getSelectedQuantity();
        if (typeof addToCart === 'function') {
          addToCart(product.id, quantity);
        } else {
          alert(`Đã thêm ${quantity} vé "${product.name}" vào giỏ hàng!`);
        }
      });
    }

    const btnBookNow = document.getElementById('btn-book-now');
    if (btnBookNow) {
      btnBookNow.addEventListener('click', (event) => {
        event.preventDefault();
        if (!localStorage.getItem('netviet_token')) {
          window.location.href = 'account.html';
          return;
        }
        const quantity = getSelectedQuantity();
        if (typeof addToCart === 'function') {
          addToCart(product.id, quantity);
        }
        window.location.href = 'cart.html';
      });
    }
  }
}

(async () => {
  try {
    const id = new URLSearchParams(window.location.search).get("id");
    const { data: exp } = await apiRequest(`/experiences/${id}`);

    const defaultPrice =
      exp.pricing?.find((item) => Number(item.is_default) === 1)
      || exp.pricing?.[0];

    const priceElement = document.getElementById("detail-price");
    if (defaultPrice?.price_from != null && priceElement) {
      priceElement.textContent = `${Number(defaultPrice.price_from).toLocaleString("vi-VN")}đ`;
    }

    document.getElementById("detail-title").textContent = exp.experience_name;
    document.getElementById("detail-description").textContent = exp.description;
    document.getElementById("detail-location").textContent =
      [exp.location_name, exp.district, exp.province].filter(Boolean).join(", ");
    document.getElementById("detail-duration").textContent = exp.duration_text;

    const image = exp.images?.find((item) => Number(item.is_main) === 1) || exp.images?.[0];
    if (image?.image_url) {
      const path = image.image_url.startsWith("/uploads/")
        ? apiAssetUrl(image.image_url)
        : image.image_url;
      document.getElementById("detail-image").src = path;
    }
  } catch (error) {
    console.error("Không cập nhật được trang:", error);
  }
})();

(() => {
  const id = new URLSearchParams(window.location.search).get("id");
  const dateInput = document.getElementById("visitDate");
  const scheduleSelect = document.getElementById("visitSchedule");
  if (!id || !dateInput || !scheduleSelect) return;

  const loadAvailability = async () => {
    const date = dateInput.value;
    if (!date) {
      scheduleSelect.replaceChildren(new Option("Chọn ngày trước", ""));
      return;
    }
    scheduleSelect.replaceChildren(new Option("Đang tải lịch...", ""));
    try {
      const result = await apiRequest(
        `/availability/experiences/${encodeURIComponent(id)}?date=${encodeURIComponent(date)}`
      );
      if (!Array.isArray(result.data)) throw new Error("Dữ liệu lịch không đúng định dạng.");
      if (result.data.length === 0) {
        scheduleSelect.replaceChildren(new Option("Ngày này chưa có lịch", ""));
        return;
      }
      scheduleSelect.replaceChildren(new Option("Chọn khung giờ", ""));
      result.data.forEach((slot) => {
        const option = new Option(
          `${String(slot.start_time).slice(0, 5)} - ${String(slot.end_time).slice(0, 5)} | Còn ${slot.remaining}/${slot.max_capacity} chỗ`,
          String(slot.schedule_id)
        );
        option.disabled = Boolean(slot.is_full);
        scheduleSelect.add(option);
      });
    } catch (error) {
      console.error("Không tải được lịch và số chỗ:", error);
      scheduleSelect.replaceChildren(new Option("Không tải được lịch", ""));
    }
  };

  dateInput.addEventListener("change", loadAvailability);
})();

(() => {
  const listEl = document.getElementById('reviews-list');
  const formEl = document.getElementById('detail-review-form');
  const summaryEl = document.getElementById('review-summary');
  if (!listEl || !productId) return;

  const STORAGE_KEY = `netviet_reviews_${productId}`;
  const defaultReviews = [
    { author: 'Minh Anh', stars: 5, date: '10/11/2026', comment: 'Trải nghiệm rất chân thực, hướng dẫn viên nhiệt tình và am hiểu văn hóa.' },
    { author: 'Quốc Bảo', stars: 5, date: '02/11/2026', comment: 'Không gian bản địa tuyệt vời, rất đáng để tham gia cùng gia đình.' }
  ];

  const getReviews = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? [...saved, ...defaultReviews] : defaultReviews;
    } catch {
      return defaultReviews;
    }
  };

  const renderReviews = () => {
    const items = getReviews();
    const avg = (items.reduce((s, r) => s + Number(r.stars || 5), 0) / items.length).toFixed(1);
    if (summaryEl) summaryEl.textContent = `★ ${avg} / 5.0 (${items.length} đánh giá)`;
    listEl.innerHTML = items.map((r) => `
      <article class="nv-review-card">
        <div class="nv-review-head">
          <strong>${r.author}</strong>
          <span class="nv-review-stars">${'★'.repeat(r.stars)}</span>
        </div>
        <p style="margin:0 0 6px;font-size:0.88rem;color:var(--text-muted);">${r.comment}</p>
        <small style="color:#888;">${r.date}</small>
      </article>
    `).join('');
  };

  let selectedStars = 5;
  const starPicker = document.getElementById('review-star-picker');
  const starLabel = document.getElementById('review-star-label');
  const starBtns = starPicker ? [...starPicker.querySelectorAll('.nv-star-btn')] : [];

  const paintStars = (count, cls = 'is-active') => {
    starBtns.forEach((b) => b.classList.toggle(cls, Number(b.dataset.star) <= count));
  };

  starBtns.forEach((btn) => {
    const val = Number(btn.dataset.star);
    btn.addEventListener('mouseenter', () => paintStars(val, 'is-hover'));
    btn.addEventListener('mouseleave', () => paintStars(0, 'is-hover'));
    btn.addEventListener('click', () => {
      selectedStars = val;
      paintStars(selectedStars, 'is-active');
      if (starLabel) starLabel.textContent = `${selectedStars}/5`;
    });
  });

  formEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    const msgEl = document.getElementById('review-form-msg');
    if (!localStorage.getItem('netviet_token')) {
      if (msgEl) msgEl.innerHTML = 'Vui lòng <a href="account.html" style="text-decoration:underline;color:#b44332;">đăng nhập</a> để gửi đánh giá.';
      return;
    }
    const comment = document.getElementById('review-comment-input')?.value.trim();
    if (!comment) return;

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const user = JSON.parse(localStorage.getItem('netviet_user') || '{}');
    saved.unshift({ author: user.full_name || 'Thành viên Nét Việt', stars: selectedStars, date: new Date().toLocaleDateString('vi-VN'), comment });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    formEl.reset();
    selectedStars = 5;
    paintStars(5, 'is-active');
    if (starLabel) starLabel.textContent = '5/5';
    if (msgEl) msgEl.textContent = 'Đã gửi đánh giá của bạn!';
    renderReviews();
  });

  renderReviews();
})();

function showNotFound(container) {
  if (!container) return;
  container.innerHTML = `
    <div style="text-align: center; padding: 80px 20px; min-height: 50vh;">
      <h2 style="font-size: 1.8rem; color: #b35e27; margin-bottom: 12px;">Không tìm thấy trải nghiệm!</h2>
      <p style="color: #666; margin-bottom: 24px;">Trải nghiệm bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ.</p>
      <a href="products.html" class="button button-gold" style="padding: 10px 20px; text-decoration: none; border-radius: 6px;">
        &larr; Quay lại danh sách trải nghiệm
      </a>
    </div>
  `;
}