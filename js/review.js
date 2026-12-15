document.addEventListener('DOMContentLoaded', function () {
  const REVIEW_STORAGE_KEY = 'netviet_reviews';

  // 1. Đồng bộ thông tin trải nghiệm theo tham số ?id= trên URL
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get('id') || '2';
  const bookingDetailId = params.get('booking_detail_id');
let reviewEligibilityReady = false;
let reviewIsEligible = false;
  const expData =
    (typeof getProductById === 'function' && getProductById(idParam)) ||
    (typeof products !== 'undefined'
      ? products.find(function (item) { return String(item.id) === String(idParam); }) || products[0]
      : null);

  if (expData) {
    document.title = `Đánh giá trải nghiệm - ${expData.name} - Nét Việt`;
    const expImg = document.getElementById('reviewExpImg');
    const expTitle = document.getElementById('reviewExpTitle');
    const expLoc = document.getElementById('reviewExpLoc');
    const expDuration = document.getElementById('reviewExpDuration');

    if (expImg) {
      expImg.src = expData.image;
      expImg.alt = expData.name;
    }
    if (expTitle) expTitle.textContent = expData.name;
    if (expLoc) expLoc.textContent = expData.location;
    if (expDuration) expDuration.textContent = `Thời lượng: ${expData.duration}`;
  }

  // 2. Xử lý đánh giá sao tổng thể (mục 1) & đánh giá chi tiết (mục 2)
  const ratingLabels = {
    1: 'Chưa hài lòng',
    2: 'Tạm ổn',
    3: 'Bình thường',
    4: 'Hài lòng',
    5: 'Rất hài lòng'
  };

  let overallScore = 5;
  const criteriaScores = {
    guide: 5,
    culture: 5,
    organization: 5,
    value: 5
  };

  const overallButtons = [...document.querySelectorAll('#overallStarRating .star-btn')];
  const overallTextEl = document.getElementById('overallRatingText');

  function paintStars(buttons, score) {
    buttons.forEach(function (btn) {
      const val = Number(btn.dataset.value || 0);
      const active = val <= score;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(val === score));
    });
  }

  paintStars(overallButtons, overallScore);

  overallButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      overallScore = Number(btn.dataset.value || 5);
      paintStars(overallButtons, overallScore);
      if (overallTextEl) {
        overallTextEl.textContent = ratingLabels[overallScore] || 'Rất hài lòng';
      }
    });
  });

  document.querySelectorAll('.mini-stars').forEach(function (group) {
    const key = group.dataset.criteria;
    const btns = [...group.querySelectorAll('.mini-star')];
    paintStars(btns, 5);

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = Number(btn.dataset.value || 5);
        if (key) criteriaScores[key] = val;
        paintStars(btns, val);
      });
    });
  });

  // 3. Đếm ký tự cho mục 3 và mục 4
  const commentInput = document.getElementById('reviewComment');
  const momentInput = document.getElementById('reviewMoment');
  const commentCount = document.getElementById('commentCount');
  const momentCount = document.getElementById('momentCount');

  function bindCounter(textarea, counterEl) {
    if (!textarea || !counterEl) return;
    const sync = function () {
      counterEl.textContent = String(textarea.value.length);
    };
    textarea.addEventListener('input', sync);
    sync();
  }

  bindCounter(commentInput, commentCount);
  bindCounter(momentInput, momentCount);

  // 4. Tải ảnh, kéo thả, kiểm tra định dạng/dung lượng và xóa ảnh (mục 5)
  const fileInput = document.getElementById('reviewPhotoInput');
  const dropzone = document.getElementById('uploadDropzone');
  const previewList = document.getElementById('photoPreviewList');
  const feedbackEl = document.getElementById('reviewFeedback');
  const defaultPreviewHtml = previewList ? previewList.innerHTML : '';
  const maxPhotos = 5;
  const maxSizeBytes = 5 * 1024 * 1024;
  let uploadedPhotos = [];

  function showFeedback(message, isError) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.classList.toggle('is-error', Boolean(isError));
    feedbackEl.classList.toggle('is-success', !isError && Boolean(message));
  }
    const submitBtn = document.getElementById('submitReviewBtn');

  async function checkReviewEligibility() {
    if (!bookingDetailId || !Number.isSafeInteger(Number(bookingDetailId)) || Number(bookingDetailId) <= 0) {
      reviewEligibilityReady = true;
      showFeedback('Không tìm thấy mã đặt chỗ. Vui lòng mở đánh giá từ trải nghiệm đã hoàn thành.', true);
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang kiểm tra...';
    }

    try {
      const result = await apiRequest(
        `/reviews/eligibility?booking_detail_id=${encodeURIComponent(bookingDetailId)}`
      );

      reviewIsEligible = result.eligible === true;
      reviewEligibilityReady = true;

      if (!reviewIsEligible) {
        showFeedback(
          result.reason === 'ALREADY_REVIEWED'
            ? 'Bạn đã gửi đánh giá cho trải nghiệm này.'
            : (result.message || 'Bạn chưa đủ điều kiện đánh giá trải nghiệm này.'),
          true
        );
      }
    } catch (error) {
      reviewEligibilityReady = false;
      showFeedback(error.message || 'Không thể kiểm tra điều kiện đánh giá. Vui lòng tải lại trang.', true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = !reviewIsEligible;
        submitBtn.textContent = 'Gửi đánh giá';
      }
    }
  }

  checkReviewEligibility();

  function renderUploadedPhotos() {
    if (!previewList) return;
    if (uploadedPhotos.length === 0) {
      previewList.innerHTML = defaultPreviewHtml;
      return;
    }

    previewList.innerHTML = uploadedPhotos
      .map(function (photo, idx) {
        return `
          <div class="photo-thumb-card">
            <img src="${photo.dataUrl}" alt="${photo.name}">
            <button type="button" class="photo-remove-btn" data-index="${idx}" aria-label="Xóa ảnh ${photo.name}">&times;</button>
            <span class="photo-thumb-caption">ảnh_0${idx + 1}</span>
          </div>
        `;
      })
      .join('');

    previewList.querySelectorAll('.photo-remove-btn').forEach(function (delBtn) {
      delBtn.addEventListener('click', function () {
        const idx = Number(delBtn.dataset.index);
        uploadedPhotos.splice(idx, 1);
        renderUploadedPhotos();
      });
    });
  }

  function handleFiles(fileList) {
    if (!fileList || !fileList.length) return;
    const incoming = [...fileList];
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    for (const file of incoming) {
      if (uploadedPhotos.length >= maxPhotos) {
        showFeedback(`Chỉ được tải tối đa ${maxPhotos} ảnh.`, true);
        break;
      }
      if (!allowedTypes.includes(file.type)) {
        showFeedback(`File "${file.name}" không đúng định dạng JPG, PNG hoặc WebP.`, true);
        continue;
      }
      if (file.size > maxSizeBytes) {
        showFeedback(`Ảnh "${file.name}" vượt quá dung lượng 5MB.`, true);
        continue;
      }

      const reader = new FileReader();
      reader.onload = function (ev) {
        uploadedPhotos.push({
  name: file.name,
  dataUrl: ev.target.result,
  file: file
});
        renderUploadedPhotos();
      };
      reader.readAsDataURL(file);
    }
  }

  if (fileInput) {
    fileInput.addEventListener('change', function () {
      handleFiles(fileInput.files);
      fileInput.value = '';
    });
  }

  if (dropzone) {
    ['dragenter', 'dragover'].forEach(function (evtName) {
      dropzone.addEventListener(evtName, function (e) {
        e.preventDefault();
        dropzone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach(function (evtName) {
      dropzone.addEventListener(evtName, function (e) {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
      });
    });

    dropzone.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files) {
        handleFiles(e.dataTransfer.files);
      }
    });
  }

  // 5. Reset form khi bấm Hủy & lưu đánh giá khi bấm Gửi đánh giá
  const form = document.getElementById('reviewForm');
  const cancelBtn = document.getElementById('cancelReviewBtn');

  function resetReviewForm() {
    if (form) form.reset();
    overallScore = 5;
    paintStars(overallButtons, 5);
    if (overallTextEl) overallTextEl.textContent = ratingLabels[5];

    document.querySelectorAll('.mini-stars').forEach(function (group) {
      const key = group.dataset.criteria;
      if (key) criteriaScores[key] = 5;
      paintStars([...group.querySelectorAll('.mini-star')], 5);
    });

    uploadedPhotos = [];
    renderUploadedPhotos();
    bindCounter(commentInput, commentCount);
    bindCounter(momentInput, momentCount);
    showFeedback('', false);
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', resetReviewForm);
  }

  
if (form) {
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
        if (!reviewEligibilityReady) {
      showFeedback('Đang kiểm tra điều kiện đánh giá, vui lòng đợi.', true);
      return;
    }

    if (!reviewIsEligible) {
      showFeedback('Bạn chưa đủ điều kiện gửi đánh giá trải nghiệm này.', true);
      return;
    }

    const commentVal = commentInput ? commentInput.value.trim() : '';

    if (!commentVal) {
      showFeedback('Vui lòng nhập cảm nhận của bạn trước khi gửi.', true);
      commentInput?.focus();
      return;
    }

    if (!bookingDetailId || !Number.isSafeInteger(Number(bookingDetailId)) || Number(bookingDetailId) <= 0) {
      showFeedback('Không tìm thấy mã đặt chỗ. Vui lòng mở đánh giá từ mục trải nghiệm đã hoàn thành.', true);
      return;
    }

    const formData = new FormData();

    formData.append('booking_detail_id', bookingDetailId);
    formData.append('rating', String(overallScore));
    formData.append('guide_rating', String(criteriaScores.guide));
    formData.append('culture_rating', String(criteriaScores.culture));
    formData.append('organization_rating', String(criteriaScores.organization));
    formData.append('value_rating', String(criteriaScores.value));
    formData.append('comment', commentVal);
    formData.append('cultural_moment', momentInput ? momentInput.value.trim() : '');
    formData.append(
      'is_public_name',
      String(Boolean(document.getElementById('publicNameCheck')?.checked))
    );

    uploadedPhotos.forEach(function (photo) {
      if (photo.file) {
        formData.append('review_images', photo.file);
      }
    });

    const submitBtn = document.getElementById('submitReviewBtn');
    const originalText = submitBtn ? submitBtn.textContent : '';

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang gửi...';
      }

      const result = await apiRequest('/reviews', {
        method: 'POST',
        body: formData
      });

      if (result.success === false) {
        throw new Error(result.message || 'Không thể gửi đánh giá.');
      }

      showFeedback('Cảm ơn bạn! Đánh giá đã được gửi thành công.', false);
            reviewIsEligible = false;
      const tab = params.get('from') === 'journeys' ? 'journeys' : 'experiences';
      window.setTimeout(function () { window.location.href = `profile.html#${tab}`; }, 1500);
      uploadedPhotos = [];
      renderUploadedPhotos();

      if (form) form.reset();

      overallScore = 5;
      paintStars(overallButtons, 5);
      if (overallTextEl) overallTextEl.textContent = ratingLabels[5];

      document.querySelectorAll('.mini-stars').forEach(function (group) {
        const key = group.dataset.criteria;
        if (key) criteriaScores[key] = 5;
        paintStars([...group.querySelectorAll('.mini-star')], 5);
      });

      bindCounter(commentInput, commentCount);
      bindCounter(momentInput, momentCount);

    } catch (error) {
      showFeedback(error.message || 'Có lỗi khi gửi đánh giá. Vui lòng thử lại.', true);
    } finally {
      if (submitBtn) {
                submitBtn.disabled = !reviewIsEligible;
        submitBtn.textContent = originalText;
      }
    }
  });
}
});