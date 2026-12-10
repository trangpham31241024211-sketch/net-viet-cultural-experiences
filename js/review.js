document.addEventListener('DOMContentLoaded', function () {
  const REVIEW_STORAGE_KEY = 'netviet_reviews';

  // 1. Đồng bộ thông tin trải nghiệm theo tham số ?id= trên URL
  const params = new URLSearchParams(window.location.search);
  const idParam = params.get('id') || '2';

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
          dataUrl: ev.target.result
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
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const commentVal = commentInput ? commentInput.value.trim() : '';
      if (!commentVal) {
        showFeedback('Vui lòng nhập cảm nhận của bạn ở mục 3 trước khi gửi.', true);
        commentInput?.focus();
        return;
      }

      const reviewRecord = {
        experienceId: expData ? expData.id : Number(idParam) || 2,
        experienceName: expData ? expData.name : 'Trải nghiệm làm gốm Bát Tràng',
        overallRating: overallScore,
        ratingText: ratingLabels[overallScore] || 'Rất hài lòng',
        criteria: { ...criteriaScores },
        comment: commentVal,
        moment: momentInput ? momentInput.value.trim() : '',
        isPublicName: Boolean(document.getElementById('publicNameCheck')?.checked),
        photoCount: uploadedPhotos.length,
        createdAt: new Date().toISOString()
      };

      try {
        const existing = JSON.parse(localStorage.getItem(REVIEW_STORAGE_KEY) || '[]');
        const list = Array.isArray(existing) ? existing : [];
        list.unshift(reviewRecord);
        localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(list));
      } catch (err) {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }

      showFeedback('Cảm ơn bạn! Đánh giá trải nghiệm đã được gửi và lưu lại.', false);
    });
  }
});