(() => {
  const byId = (id) => document.getElementById(id);

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }

  function setIconText(element, iconClass, text) {
    if (!element) return;
    const icon = createElement('i', iconClass);
    element.replaceChildren(icon, document.createTextNode(` ${text}`));
  }

  function formatDate(value) {
    if (!value) return 'Theo lịch đặt trải nghiệm';
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleDateString('vi-VN');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const selector = byId('puzzleJourneySelector');
    const journeySelect = byId('puzzleJourneySelect');
    const loadJourneyButton = byId('loadPuzzleJourneyBtn');
    const status = byId('puzzleStatus');
    const content = byId('puzzleExperienceContent');
    const challenges = byId('puzzleChallenges');

    if (!selector || !journeySelect || !loadJourneyButton || !status || !content || !challenges) {
      return;
    }

    let activeExperienceId = null;
    let experience = null;
    let puzzles = [];
    let progress = null;
    let reward = null;
    const answerDrafts = new Map();
    const orderSelections = new Map();
    const submittingPuzzleIds = new Set();
    const feedbackMessages = new Map();

    function hasSessionToken() {
      try {
        return Boolean(localStorage.getItem('netviet_token'));
      } catch {
        return false;
      }
    }

    function isAuthenticationError(error) {
      return !hasSessionToken() || /đăng nhập|token|phiên/i.test(error?.message || '');
    }

    function showStatus(message, type = 'info', link) {
      status.classList.remove('is-ok', 'is-warn');
      if (type === 'ok') status.classList.add('is-ok');
      if (type === 'warn') status.classList.add('is-warn');
      status.replaceChildren(document.createTextNode(message));

      if (link) {
        const anchor = createElement('a', '', link.label);
        anchor.href = link.href;
        status.append(document.createTextNode(' '), anchor);
      }

      status.hidden = false;
    }

    function hideStatus() {
      status.hidden = true;
      status.replaceChildren();
    }

    function showLoginRequired() {
      selector.hidden = true;
      content.hidden = true;
      showStatus(
        'Vui lòng đăng nhập để xem tiến độ và tham gia Hành trình Giải Mã.',
        'warn',
        { href: 'account.html?mode=login', label: 'Đăng nhập' }
      );
    }

    function getExperienceIdFromUrl() {
      const value = new URLSearchParams(window.location.search).get('experienceId');
      if (!value || !/^[1-9]\d*$/.test(value)) return null;
      const parsed = Number(value);
      return Number.isSafeInteger(parsed) ? parsed : null;
    }

    function renderJourneyPicker(items) {
      journeySelect.replaceChildren();
      const placeholder = createElement('option', '', 'Chọn một hành trình');
      placeholder.value = '';
      journeySelect.append(placeholder);

      items.forEach((item) => {
        const option = createElement(
          'option',
          '',
          `${item.experience_name} (${Number(item.solved_count) || 0}/${Number(item.total_count) || 0})`
        );
        option.value = String(item.experience_id);
        journeySelect.append(option);
      });

      loadJourneyButton.disabled = items.length === 0;
      selector.hidden = false;
      content.hidden = true;
      hideStatus();

      if (items.length === 0) {
        showStatus('Hiện chưa có hành trình giải mã nào được cấu hình.');
      }
    }

    async function loadJourneyPicker() {
      selector.hidden = false;
      content.hidden = true;
      journeySelect.replaceChildren(
        createElement('option', '', 'Đang tải danh sách…')
      );
      loadJourneyButton.disabled = true;
      showStatus('Đang tải danh sách hành trình giải mã…');

      try {
        const response = await apiRequest('/puzzles/progress');
        if (!Array.isArray(response?.data)) {
          throw new Error('Dữ liệu danh sách hành trình trả về không hợp lệ.');
        }
        renderJourneyPicker(response.data);
      } catch (error) {
        if (isAuthenticationError(error)) {
          showLoginRequired();
          return;
        }
        selector.hidden = true;
        showStatus(
          `Không tải được danh sách hành trình: ${error.message}`,
          'warn',
          { href: 'puzzle.html', label: 'Thử lại' }
        );
      }
    }

    function setFeedback(element, message, type = 'info') {
      if (!element) return;
      element.classList.remove('is-ok', 'is-warn');
      if (type === 'ok') element.classList.add('is-ok');
      if (type === 'warn') element.classList.add('is-warn');
      element.textContent = message;
    }

    function renderJourneySteps() {
      const container = byId('puzzleJourneySteps');
      if (!container) return;
      container.replaceChildren();

      puzzles.forEach((puzzle) => {
        const order = Number(puzzle.puzzle_order);
        const node = createElement('div', 'step-node');
        node.classList.toggle('is-done', Boolean(puzzle.is_solved));
        node.classList.toggle('is-current', Boolean(puzzle.is_unlocked && !puzzle.is_solved));

        const circle = createElement('span', 'step-circle', String(order).padStart(2, '0'));
        const meta = createElement('div', 'step-meta');
        meta.append(
          createElement('strong', '', puzzle.title || `Thử thách ${order}`),
          createElement('small', '', puzzle.is_solved
            ? 'Đã hoàn thành'
            : puzzle.is_unlocked
              ? `Thử thách ${String(order).padStart(2, '0')}`
              : 'Đang khóa')
        );
        node.append(circle, meta);
        container.append(node);
      });
    }

    function renderShards() {
      const container = byId('puzzleShardsGrid');
      const counter = byId('shardsCounter');
      const footer = byId('shardsFooterNote');
      if (!container || !counter || !footer) return;

      container.replaceChildren();
      puzzles.forEach((puzzle) => {
        const shard = puzzle.shard || {};
        const unlocked = Boolean(shard.unlocked);
        const slot = createElement('div', `shard-slot${unlocked ? ' is-unlocked' : ''}`);
        const icon = createElement('span', 'shard-icon');
        icon.append(createElement('i', unlocked ? 'fa-solid fa-key' : 'fa-solid fa-lock'));
        slot.append(
          icon,
          createElement('span', 'shard-code', shard.code || `MANH MỐI ${String(puzzle.puzzle_order).padStart(2, '0')}`),
          createElement('strong', 'shard-mark', unlocked ? (shard.mark || '✓') : '?'),
          createElement('small', '', shard.label || `Hoàn thành thử thách ${String(puzzle.puzzle_order).padStart(2, '0')}`)
        );
        container.append(slot);
      });

      const solved = Number(progress?.solved_count) || 0;
      const total = Number(progress?.total_count) || puzzles.length;
      counter.textContent = `${solved}/${total}`;
      footer.replaceChildren(
        createElement('i', progress?.all_completed ? 'fa-solid fa-sparkles' : 'fa-regular fa-lightbulb'),
        document.createTextNode(progress?.all_completed
          ? ' Bạn đã hoàn thành tất cả thử thách.'
          : ` Đã mở ${solved}/${total} manh mối. Hoàn thành thử thách tiếp theo để mở khóa.`)
      );
    }

    function renderChallenge(puzzle) {
      const order = Number(puzzle.puzzle_order);
      const section = createElement('section', 'puzzle-block');
      section.dataset.challenge = String(order);
      section.dataset.puzzleId = String(puzzle.puzzle_id);

      const header = createElement('div', 'puzzle-block-head');
      const badge = createElement('span', 'puzzle-num-badge', String(order).padStart(2, '0'));
      const titles = createElement('div', 'puzzle-block-titles');
      titles.append(
        createElement('span', 'puzzle-block-kicker', puzzle.kicker || 'THỬ THÁCH GIẢI MÃ'),
        createElement('h3', 'puzzle-card-title', puzzle.title || `Thử thách ${order}`),
        createElement('p', 'puzzle-block-sub', puzzle.subtitle || '')
      );
      header.append(badge, titles, createElement('span', 'puzzle-pts-tag', '+1 MANH MỐI'));

      const card = createElement('article', 'puzzle-card');
      card.append(
        createElement('span', 'puzzle-q-kicker', `CÂU HỎI ${String(order).padStart(2, '0')}`),
        createElement('h4', 'puzzle-question-heading', puzzle.question || puzzle.title || `Thử thách ${order}`)
      );

      if (!puzzle.is_unlocked) {
        const locked = createElement('p', 'puzzle-q-hint', puzzle.lock_reason || 'Hoàn thành thử thách trước để mở khóa câu này.');
        card.append(locked);
        section.append(header, card);
        return section;
      }

      if (puzzle.hint) {
        card.append(createElement('p', 'puzzle-q-hint', puzzle.hint));
      }

      if (puzzle.is_solved) {
        const savedFeedback = feedbackMessages.get(String(puzzle.puzzle_id));
        const feedback = createElement(
          'span',
          `puzzle-feedback${savedFeedback?.type === 'warn' ? ' is-warn' : ' is-ok'}`,
          savedFeedback?.message || 'Bạn đã hoàn thành thử thách này.'
        );
        feedback.dataset.puzzleFeedback = '';
        card.append(feedback);
        section.append(header, card);
        return section;
      }

      if (puzzle.has_answered) {
        const savedFeedback = feedbackMessages.get(String(puzzle.puzzle_id));
        const feedback = createElement(
          'span',
          'puzzle-feedback is-warn',
          savedFeedback?.message || 'Bạn đã gửi câu trả lời chính thức và không thể gửi lại thử thách này.'
        );
        feedback.dataset.puzzleFeedback = '';
        card.append(feedback);
        section.append(header, card);
        return section;
      }

      const answerDraft = answerDrafts.get(String(puzzle.puzzle_id));
      if (puzzle.puzzle_type === 'mcq') {
        const options = createElement('div', 'quiz-options-list');
        (Array.isArray(puzzle.options) ? puzzle.options : []).forEach((option) => {
          const key = String(option.key || '');
          const button = createElement('button', 'quiz-option-btn');
          button.type = 'button';
          button.dataset.answerOption = key;
          button.setAttribute('aria-pressed', String(answerDraft === key));
          button.classList.toggle('is-selected', answerDraft === key);
          button.append(
            createElement('span', 'option-key', key),
            createElement('span', 'option-label', option.label || ''),
            createElement('span', 'option-radio')
          );
          options.append(button);
        });
        card.append(options);
      } else if (puzzle.puzzle_type === 'keyword_text') {
        const label = createElement('label', 'puzzle-field-label', 'CÂU TRẢ LỜI CỦA BẠN');
        const input = createElement('input', 'puzzle-text-input');
        input.type = 'text';
        input.maxLength = 500;
        input.placeholder = 'Nhập câu trả lời tại đây...';
        input.dataset.answerText = '';
        input.value = typeof answerDraft === 'string' ? answerDraft : '';
        card.append(label, input);
      } else if (puzzle.puzzle_type === 'order') {
        const steps = createElement('div', 'order-step-list');
        const selected = orderSelections.get(String(puzzle.puzzle_id)) || [];
        (Array.isArray(puzzle.options) ? puzzle.options : []).forEach((step) => {
          const stepId = String(step.stepId || '');
          const selectedIndex = selected.indexOf(stepId);
          const item = createElement('div', `order-step-item${selectedIndex >= 0 ? ' is-picked' : ''}`);
          item.dataset.stepId = stepId;
          const icon = createElement('span', 'step-icon-box');
          icon.append(createElement('i', 'fa-solid fa-list-ol'));
          const text = createElement('div', 'step-text-group');
          text.append(
            createElement('strong', '', step.title || ''),
            createElement('small', '', step.desc || '')
          );
          const button = createElement(
            'button',
            `step-select-btn${selectedIndex >= 0 ? ' is-selected' : ''}`,
            selectedIndex >= 0 ? `Bước ${String(selectedIndex + 1).padStart(2, '0')}` : 'Chọn thứ tự'
          );
          button.type = 'button';
          button.dataset.orderStep = stepId;
          button.setAttribute('aria-pressed', String(selectedIndex >= 0));
          item.append(icon, text, button);
          steps.append(item);
        });
        card.append(steps);
      } else {
        card.append(createElement('p', 'puzzle-q-hint', 'Loại thử thách này hiện chưa được hỗ trợ trên giao diện.'));
      }

      const footer = createElement('div', 'puzzle-card-footer');
      const savedFeedback = feedbackMessages.get(String(puzzle.puzzle_id));
      const feedback = createElement(
        'span',
        `puzzle-feedback${savedFeedback?.type === 'ok' ? ' is-ok' : savedFeedback?.type === 'warn' ? ' is-warn' : ''}`,
        savedFeedback?.message || (puzzle.attempts
          ? `Bạn đã gửi ${puzzle.attempts} lần. Hãy xem lại gợi ý rồi thử tiếp.`
          : 'Chọn hoặc nhập đáp án rồi gửi để kiểm tra.')
      );
      feedback.dataset.puzzleFeedback = '';

      const submit = createElement('button', 'btn-puzzle-green', 'Gửi câu trả lời →');
      submit.type = 'button';
      submit.dataset.submitPuzzle = String(puzzle.puzzle_id);
      submit.disabled = !['mcq', 'keyword_text', 'order'].includes(puzzle.puzzle_type);
      footer.append(feedback, submit);
      card.append(footer);
      section.append(header, card);
      return section;
    }

    function renderExperience() {
      const total = Number(progress?.total_count) || puzzles.length;
      const solved = Number(progress?.solved_count) || 0;
      const percent = Math.max(0, Math.min(100, Number(progress?.percent) || 0));
      const complete = Boolean(progress?.all_completed);
      const locationText = experience?.location || 'Địa điểm chưa được cung cấp';
      const name = experience?.experience_name || 'Hành trình giải mã';
      const isBatTrang = String(experience?.journey_key || '').toLowerCase() === 'bat-trang';

      byId('puzzleJourneyTitle').textContent = name;
      byId('puzzleSolvedNum').textContent = String(solved);
      byId('puzzleTotalNum').textContent = String(total);
      byId('puzzleProgressBar').style.width = `${percent}%`;
      byId('puzzleExpName').textContent = name;
      byId('puzzleExpBtn').href = `product-detail.html?id=${encodeURIComponent(activeExperienceId)}`;
      byId('puzzleExpThumb').hidden = !isBatTrang;
      byId('puzzleExpThumb').alt = isBatTrang ? name : '';
      setIconText(byId('puzzleExpLocation'), 'fa-solid fa-location-dot', locationText);
      setIconText(byId('puzzleExpDate'), 'fa-regular fa-calendar', formatDate(experience?.experience_date));
      setIconText(byId('puzzleHeroLocation'), 'fa-solid fa-location-dot', locationText);
      setIconText(byId('puzzleHeroDate'), 'fa-regular fa-calendar', formatDate(experience?.experience_date));
      setIconText(byId('puzzleHeroCount'), 'fa-solid fa-puzzle-piece', `${total} thử thách`);
      byId('puzzleBookedStatus').hidden = false;
      byId('puzzleUnlockStatus').hidden = complete;

      const visual = document.querySelector('.puzzle-mid-visual');
      if (visual) visual.hidden = !isBatTrang;

      renderJourneySteps();
      renderShards();
      challenges.replaceChildren(...puzzles.map(renderChallenge));
      challenges.hidden = false;

      byId('puzzleMidTitle').textContent = complete ? 'Đã hoàn thành hành trình giải mã' : 'Hành trình đang được mở khóa';
      byId('puzzleMidSummary').textContent = complete
        ? `Bạn đã hoàn thành ${solved}/${total} thử thách.`
        : `Hoàn thành ${solved}/${total} thử thách để mở khóa toàn bộ manh mối.`;
      byId('puzzleMidActionBtn').classList.toggle('is-locked', !complete);
      byId('puzzleMidActionBtn').href = complete ? 'journey.html' : '#thu-thach';
      byId('puzzleMidActionBtn').textContent = complete ? 'Xem hành trình' : 'Tiếp tục giải mã';
      byId('puzzleResultTitle').textContent = complete ? 'Hành trình giải mã đã hoàn thành' : 'Phần thưởng hành trình';
      byId('puzzleResultDesc').textContent = complete
        ? reward?.voucher_code
          ? `Mã phần thưởng: ${reward.voucher_code}`
          : 'Tất cả thử thách đã hoàn thành. Kiểm tra tài khoản để xem phần thưởng nếu có.'
        : 'Hoàn thành các thử thách để kiểm tra phần thưởng theo cấu hình.';
      byId('puzzleTotalScore').textContent = complete ? (reward?.voucher_code || '✓') : '—';
      const rewardStatus = complete ? 'Đã hoàn thành' : 'Chưa hoàn thành';
      byId('puzzleRewardStatus').textContent =
        complete && reward?.newly_granted ? 'Voucher vừa được cấp' : rewardStatus;
      content.hidden = false;
    }

    function loadDraftsFromServer(items) {
      items.forEach((puzzle) => {
        const key = String(puzzle.puzzle_id);
        if (answerDrafts.has(key) || puzzle.last_answer === null || puzzle.last_answer === undefined) return;
        answerDrafts.set(key, puzzle.last_answer);
        if (puzzle.puzzle_type === 'order' && Array.isArray(puzzle.last_answer)) {
          orderSelections.set(key, puzzle.last_answer.map(String));
        }
      });
    }

    async function loadExperience(experienceId) {
      activeExperienceId = experienceId;
      selector.hidden = true;
      content.hidden = true;
      showStatus('Đang tải hành trình và tiến độ…');

      try {
        const response = await apiRequest(`/puzzles/experience/${experienceId}`);
        if (!Array.isArray(response?.puzzles) || !response?.progress || !response?.experience) {
          throw new Error('Dữ liệu hành trình giải mã trả về không hợp lệ.');
        }

        experience = response.experience;
        puzzles = response.puzzles;
        progress = response.progress;
        reward = null;
        feedbackMessages.clear();
        loadDraftsFromServer(puzzles);
        renderExperience();
        hideStatus();
      } catch (error) {
        content.hidden = true;
        if (isAuthenticationError(error)) {
          showLoginRequired();
          return;
        }
        showStatus(
          error.message || 'Không thể tải hành trình giải mã.',
          'warn',
          { href: 'puzzle.html', label: 'Chọn hành trình khác' }
        );
      }
    }

    function findPuzzle(puzzleId) {
      return puzzles.find((puzzle) => String(puzzle.puzzle_id) === String(puzzleId));
    }

    function findChallenge(puzzleId) {
      return Array.from(challenges.querySelectorAll('[data-puzzle-id]'))
        .find((element) => element.dataset.puzzleId === String(puzzleId));
    }

    async function submitAnswer(puzzleId, button) {
      const puzzle = findPuzzle(puzzleId);
      if (!puzzle || !puzzle.is_unlocked || puzzle.is_solved || puzzle.has_answered ||
          submittingPuzzleIds.has(String(puzzleId))) return;

      const key = String(puzzleId);
      let answer = answerDrafts.get(key);
      if (puzzle.puzzle_type === 'keyword_text') {
        const input = findChallenge(puzzleId)?.querySelector('[data-answer-text]');
        answer = input?.value.trim() || '';
        answerDrafts.set(key, answer);
      } else if (puzzle.puzzle_type === 'order') {
        answer = orderSelections.get(key) || [];
      }

      const feedback = findChallenge(puzzleId)?.querySelector('[data-puzzle-feedback]');
      if ((puzzle.puzzle_type === 'mcq' && !answer) ||
          (puzzle.puzzle_type === 'keyword_text' && !answer) ||
          (puzzle.puzzle_type === 'order' && answer.length !== (puzzle.options || []).length)) {
        setFeedback(feedback, 'Hãy nhập/chọn đủ câu trả lời trước khi gửi.', 'warn');
        return;
      }

      submittingPuzzleIds.add(key);
      button.disabled = true;
      setFeedback(feedback, 'Đang kiểm tra câu trả lời…');

      try {
        const response = await apiRequest(`/puzzles/${encodeURIComponent(puzzleId)}/submit`, {
          method: 'POST',
          body: JSON.stringify({ answer })
        });
        if (!Array.isArray(response?.puzzles) || !response?.progress) {
          throw new Error('Kết quả câu trả lời trả về không hợp lệ.');
        }

        answerDrafts.delete(key);
        orderSelections.delete(key);
        feedbackMessages.set(key, {
          message: response.is_correct
            ? (response.message || 'Đã nhận kết quả.')
            : `${response.message || 'Đáp án chưa chính xác.'} Thử thách chỉ nhận một câu trả lời chính thức, nên bạn không thể gửi lại.`,
          type: response.is_correct ? 'ok' : 'warn'
        });
        puzzles = response.puzzles;
        progress = response.progress;
        reward = response.reward || null;
        renderExperience();

      } catch (error) {
        if (error.code === 'PUZZLE_ALREADY_ANSWERED') {
          await loadExperience(activeExperienceId);
          return;
        }
        setFeedback(feedback, error.message || 'Không thể gửi câu trả lời.', 'warn');
        button.disabled = false;
      } finally {
        submittingPuzzleIds.delete(key);
      }
    }

    challenges.addEventListener('click', (event) => {
      const optionButton = event.target.closest('button[data-answer-option]');
      if (optionButton && !optionButton.disabled) {
        const challenge = optionButton.closest('[data-puzzle-id]');
        const puzzleId = challenge?.dataset.puzzleId;
        const key = String(puzzleId || '');
        answerDrafts.set(key, optionButton.dataset.answerOption);
        challenge.querySelectorAll('[data-answer-option]').forEach((button) => {
          const selected = button === optionButton;
          button.classList.toggle('is-selected', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
        return;
      }

      const stepButton = event.target.closest('button[data-order-step]');
      if (stepButton && !stepButton.disabled) {
        const challenge = stepButton.closest('[data-puzzle-id]');
        const puzzleId = String(challenge?.dataset.puzzleId || '');
        const selection = orderSelections.get(puzzleId) || [];
        const stepId = stepButton.dataset.orderStep;
        const currentIndex = selection.indexOf(stepId);

        if (currentIndex >= 0) {
          selection.splice(currentIndex, 1);
        } else if (selection.length < (findPuzzle(puzzleId)?.options || []).length) {
          selection.push(stepId);
        }
        orderSelections.set(puzzleId, selection);
        answerDrafts.set(puzzleId, [...selection]);

        challenge.querySelectorAll('[data-order-step]').forEach((button) => {
          const index = selection.indexOf(button.dataset.orderStep);
          const selected = index >= 0;
          button.classList.toggle('is-selected', selected);
          button.setAttribute('aria-pressed', String(selected));
          button.textContent = selected ? `Bước ${String(index + 1).padStart(2, '0')}` : 'Chọn thứ tự';
          button.closest('.order-step-item')?.classList.toggle('is-picked', selected);
        });
        return;
      }

      const submitButton = event.target.closest('button[data-submit-puzzle]');
      if (submitButton && !submitButton.disabled) {
        submitAnswer(submitButton.dataset.submitPuzzle, submitButton);
      }
    });

    challenges.addEventListener('input', (event) => {
      if (!event.target.matches('[data-answer-text]')) return;
      const challenge = event.target.closest('[data-puzzle-id]');
      if (challenge) answerDrafts.set(challenge.dataset.puzzleId, event.target.value);
    });

    journeySelect.addEventListener('change', () => {
      loadJourneyButton.disabled = !journeySelect.value;
    });

    loadJourneyButton.addEventListener('click', () => {
      const experienceId = Number(journeySelect.value);
      if (!Number.isSafeInteger(experienceId) || experienceId < 1) return;
      window.history.pushState({}, '', `?experienceId=${encodeURIComponent(experienceId)}`);
      loadExperience(experienceId);
    });

    window.addEventListener('popstate', () => {
      const experienceId = getExperienceIdFromUrl();
      if (experienceId) loadExperience(experienceId);
      else loadJourneyPicker();
    });

    function start() {
      if (!hasSessionToken()) {
        showLoginRequired();
        return;
      }

      const queryValue = new URLSearchParams(window.location.search).get('experienceId');
      if (queryValue && !getExperienceIdFromUrl()) {
        showStatus('ID trải nghiệm không hợp lệ.', 'warn', {
          href: 'puzzle.html',
          label: 'Chọn hành trình'
        });
        return;
      }

      const experienceId = getExperienceIdFromUrl();
      if (experienceId) loadExperience(experienceId);
      else loadJourneyPicker();
    }

    start();
  });
})();
