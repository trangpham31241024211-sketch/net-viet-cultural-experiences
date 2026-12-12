(() => {
  const STORAGE_KEY = 'netviet_puzzle_battrang_v1';

  const DEFAULT_STATE = {
    solved: {
      1: false,
      2: false,
      3: false
    },
    selectedOption: null,
    clueAnswer: '',
    orderSelection: [] // lưu stepId theo thứ tự người dùng chọn: ['clay', 'shape', 'glaze', 'kiln']
  };

  const CORRECT_ORDER = ['clay', 'shape', 'glaze', 'kiln'];

  const SHARD_META = {
    1: { code: 'MANH MỐI 01', mark: 'ĐẤT', label: 'Đất sét dẻo mịn là nền tảng' },
    2: { code: 'MANH MỐI 02', mark: 'XOAY', label: 'Tay giữ nhịp đều trên bàn xoay' },
    3: { code: 'MANH MỐI 03', mark: 'LỬA', label: 'Nhiệt lửa tôi luyện nên dáng gốm' }
  };

  function normalizeText(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        solved: {
          1: Boolean(parsed?.solved?.[1]),
          2: Boolean(parsed?.solved?.[2]),
          3: Boolean(parsed?.solved?.[3])
        },
        selectedOption: parsed?.selectedOption || null,
        clueAnswer: typeof parsed?.clueAnswer === 'string' ? parsed.clueAnswer : '',
        orderSelection: Array.isArray(parsed?.orderSelection) ? parsed.orderSelection : []
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  function setFeedback(el, type, message) {
    if (!el) return;
    el.classList.remove('is-ok', 'is-warn');
    if (type === 'ok') el.classList.add('is-ok');
    if (type === 'warn') el.classList.add('is-warn');

    const iconClass =
      type === 'ok'
        ? 'fa-solid fa-circle-check'
        : type === 'warn'
        ? 'fa-solid fa-circle-exclamation'
        : 'fa-solid fa-circle-info';

    el.innerHTML = `<i class="${iconClass}"></i> ${message}`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const state = loadState();

    // DOM elements - Challenge 01
    const quizList = document.getElementById('quizOptionsList');
    const quizBtns = quizList ? Array.from(quizList.querySelectorAll('.quiz-option-btn')) : [];
    const checkQuizBtn = document.getElementById('checkQuizBtn');
    const quizFeedback = document.getElementById('quizFeedback');

    // DOM elements - Challenge 02
    const clueInput = document.getElementById('clueAnswerInput');
    const checkClueBtn = document.getElementById('checkClueBtn');
    const clueFeedback = document.getElementById('clueFeedback');

    // DOM elements - Challenge 03
    const orderList = document.getElementById('orderStepList');
    const orderItems = orderList ? Array.from(orderList.querySelectorAll('.order-step-item')) : [];
    const checkOrderBtn = document.getElementById('checkOrderBtn');
    const orderFeedback = document.getElementById('orderFeedback');

    // Thêm nút "Chọn lại" gọn nhẹ bên cạnh nút hoàn thành thử thách 03
    let resetOrderBtn = null;
    if (checkOrderBtn && checkOrderBtn.parentElement) {
      resetOrderBtn = document.createElement('button');
      resetOrderBtn.type = 'button';
      resetOrderBtn.id = 'resetOrderBtn';
      resetOrderBtn.className = 'btn-puzzle-ghost-light';
      resetOrderBtn.textContent = 'Chọn lại';
      checkOrderBtn.parentElement.insertBefore(resetOrderBtn, checkOrderBtn);
    }

    // DOM elements - Progress, Shards, Reward
    const solvedNumEl = document.getElementById('puzzleSolvedNum');
    const progressBarEl = document.getElementById('puzzleProgressBar');
    const stepNodes = Array.from(document.querySelectorAll('.puzzle-journey-steps .step-node'));
    const shardsCounterEl = document.getElementById('shardsCounter');
    const shardSlots = Array.from(document.querySelectorAll('.shard-slot[data-shard]'));
    const shardsFooterNote = document.querySelector('.shards-footer-note');

    const midTitleEl = document.getElementById('puzzleMidTitle');
    const midSummaryEl = document.getElementById('puzzleMidSummary');
    const midActionBtn = document.getElementById('puzzleMidActionBtn');
    const midLockIcon = document.querySelector('.mid-lock-badge i');

    const resultTitleEl = document.getElementById('puzzleResultTitle');
    const resultDescEl = document.getElementById('puzzleResultDesc');
    const totalScoreEl = document.getElementById('puzzleTotalScore');
    const rewardStatusEl = document.getElementById('puzzleRewardStatus');

    function syncProgressAndRewards() {
      const solvedCount = [1, 2, 3].filter((n) => state.solved[n]).length;
      const pct = Math.round((solvedCount / 3) * 100);

      if (solvedNumEl) solvedNumEl.textContent = String(solvedCount);
      if (progressBarEl) progressBarEl.style.width = `${pct}%`;
      if (shardsCounterEl) shardsCounterEl.textContent = `${solvedCount}/3`;

      // Cập nhật thanh 3 bước hành trình
      let firstUnsolved = [1, 2, 3].find((n) => !state.solved[n]) || 3;
      stepNodes.forEach((node) => {
        const stepNum = Number(node.dataset.step);
        const isDone = Boolean(state.solved[stepNum]);
        const isCurrent = !isDone && stepNum === firstUnsolved;
        node.classList.toggle('is-done', isDone);
        node.classList.toggle('is-current', isCurrent);
      });

      // Cập nhật các ô manh mối
      shardSlots.forEach((slot) => {
        const shardNum = Number(slot.dataset.shard);
        const unlocked = Boolean(state.solved[shardNum]);
        const meta = SHARD_META[shardNum];
        const iconEl = slot.querySelector('.shard-icon i');
        const markEl = slot.querySelector('.shard-mark');
        const smallEl = slot.querySelector('small');

        slot.classList.toggle('is-unlocked', unlocked);
        if (iconEl) {
          iconEl.className = unlocked ? 'fa-solid fa-key' : 'fa-solid fa-lock';
        }
        if (markEl) {
          markEl.textContent = unlocked && meta ? meta.mark : '?';
        }
        if (smallEl) {
          smallEl.textContent = unlocked && meta ? meta.label : `Hoàn thành thử thách 0${shardNum}`;
        }
      });

      const allDone = solvedCount === 3;

      if (shardsFooterNote) {
        shardsFooterNote.innerHTML = allDone
          ? '<i class="fa-solid fa-sparkles"></i> Bạn đã thu thập đủ 3/3 manh mối! Mảnh ghép văn hóa đã sẵn sàng mở khóa.'
          : `<i class="fa-regular fa-lightbulb"></i> Đã mở ${solvedCount}/3 manh mối. Thu thập đủ 3 manh mối để mở khóa mảnh ghép!`;
      }

      if (midTitleEl && midSummaryEl && midActionBtn) {
        if (allDone) {
          midTitleEl.textContent = 'Mảnh ghép Gốm Bát Tràng đã sẵn sàng';
          midSummaryEl.textContent = 'Bạn đã hoàn thành 3/3 thử thách và mở khóa mảnh ghép';
          midActionBtn.classList.remove('is-locked');
          midActionBtn.href = 'journey.html';
          midActionBtn.innerHTML = '<i class="fa-solid fa-puzzle-piece"></i> Xem mảnh ghép & hành trình';
          if (midLockIcon) midLockIcon.className = 'fa-solid fa-lock-open';
        } else {
          midTitleEl.textContent = 'Mảnh ghép đang được khóa';
          midSummaryEl.textContent = `Cần thu thập đủ 3/3 manh mối để tiếp tục (hiện có ${solvedCount}/3)`;
          midActionBtn.classList.add('is-locked');
          midActionBtn.href = '#thu-thach';
          midActionBtn.innerHTML = '<i class="fa-solid fa-lock"></i> Chưa thể giải mã';
          if (midLockIcon) midLockIcon.className = 'fa-solid fa-lock';
        }
      }

      if (resultTitleEl && resultDescEl && totalScoreEl && rewardStatusEl) {
        if (allDone) {
          resultTitleEl.textContent = 'Mảnh ghép văn hóa Bát Tràng + Ưu đãi trải nghiệm';
          resultDescEl.textContent = 'Chúc mừng bạn đã giải mã thành công cả 3 thử thách tại làng gốm!';
          totalScoreEl.textContent = '-10%';
          rewardStatusEl.textContent = 'Đã mở khóa';
        } else {
          resultTitleEl.textContent = 'Một món quà nhỏ sau hành trình khám phá';
          resultDescEl.textContent = 'Hoàn thành các thử thách để nhận đủ bộ mảnh ghép nhé!';
          totalScoreEl.textContent = '?';
          rewardStatusEl.textContent = 'Đang chờ mở khóa';
        }
      }
    }

    // --- Khởi tạo & xử lý Thử thách 01 ---
    function renderQuizSelection() {
      quizBtns.forEach((btn) => {
        const opt = btn.dataset.option;
        btn.classList.toggle('is-selected', state.selectedOption === opt);
      });
    }

    quizBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedOption = btn.dataset.option || null;
        renderQuizSelection();
        saveState(state);
      });
    });

    if (checkQuizBtn) {
      checkQuizBtn.addEventListener('click', () => {
        if (!state.selectedOption) {
          setFeedback(quizFeedback, 'warn', 'Bạn hãy chọn một đáp án A, B, C hoặc D trước khi gửi nhé.');
          return;
        }
        if (state.selectedOption === 'B') {
          state.solved[1] = true;
          setFeedback(quizFeedback, 'ok', 'Chính xác! Đất sét được nhào và lọc kỹ giúp loại bỏ tạp chất và tăng độ dẻo khi tạo hình.');
        } else {
          state.solved[1] = false;
          setFeedback(quizFeedback, 'warn', 'Chưa đúng rồi! Hãy nghĩ xem đất cần làm gì để dẻo và mịn trước khi vuốt nặn.');
        }
        saveState(state);
        syncProgressAndRewards();
      });
    }

    // --- Khởi tạo & xử lý Thử thách 02 ---
    if (clueInput) {
      clueInput.value = state.clueAnswer;
      clueInput.addEventListener('input', () => {
        state.clueAnswer = clueInput.value;
        saveState(state);
      });
    }

    if (checkClueBtn && clueInput) {
      checkClueBtn.addEventListener('click', () => {
        const rawVal = clueInput.value.trim();
        state.clueAnswer = rawVal;

        if (!rawVal) {
          state.solved[2] = false;
          setFeedback(clueFeedback, 'warn', 'Bạn hãy nhập câu trả lời ngắn trước khi gửi nhé.');
          saveState(state);
          syncProgressAndRewards();
          return;
        }

        const norm = normalizeText(rawVal);
        const keywords = [
          'deu',
          'can doi',
          'nhe',
          'nhe nhang',
          'on dinh',
          'khop',
          'phoi hop',
          'hai tay',
          '2 tay',
          'giu vung',
          'toc do',
          'xoay',
          'vuot',
          'om'
        ];
        const matched = keywords.some((kw) => norm.includes(kw)) && norm.length >= 4;

        if (matched) {
          state.solved[2] = true;
          setFeedback(clueFeedback, 'ok', 'Rất chuẩn! Giữ hai tay vững, nhịp nhàng và điều tiết lực đều giúp dáng gốm cân đối.');
        } else {
          state.solved[2] = false;
          setFeedback(clueFeedback, 'warn', 'Gợi ý thêm: Hãy nhắc đến cách giữ hai tay cân đối, đều lực hoặc nhịp độ bàn xoay nhé.');
        }

        saveState(state);
        syncProgressAndRewards();
      });
    }

    // --- Khởi tạo & xử lý Thử thách 03 ---
    function renderOrderButtons() {
      orderItems.forEach((item) => {
        const stepId = item.dataset.stepId;
        const btn = item.querySelector('.step-select-btn');
        const idx = state.orderSelection.indexOf(stepId);
        const isPicked = idx !== -1;

        item.classList.toggle('is-picked', isPicked);
        if (btn) {
          btn.classList.toggle('is-selected', isPicked);
          btn.textContent = isPicked ? `Bước 0${idx + 1}` : 'Chọn thứ tự';
        }
      });
    }

    orderItems.forEach((item) => {
      const stepId = item.dataset.stepId;
      const btn = item.querySelector('.step-select-btn');
      if (!btn || !stepId) return;

      btn.addEventListener('click', () => {
        const existingIndex = state.orderSelection.indexOf(stepId);
        if (existingIndex !== -1) {
          // Bỏ chọn nếu bấm lại chính bước đó
          state.orderSelection.splice(existingIndex, 1);
        } else if (state.orderSelection.length < 4) {
          state.orderSelection.push(stepId);
        } else {
          setFeedback(orderFeedback, 'warn', 'Đã chọn đủ 4 bước. Bấm "Chọn lại" nếu bạn muốn sắp xếp lại từ đầu.');
          return;
        }
        renderOrderButtons();
        saveState(state);
      });
    });

    if (resetOrderBtn) {
      resetOrderBtn.addEventListener('click', () => {
        state.orderSelection = [];
        state.solved[3] = false;
        renderOrderButtons();
        setFeedback(orderFeedback, 'info', 'Đã đặt lại thứ tự. Hãy chọn các công đoạn từ bước 1 đến bước 4.');
        saveState(state);
        syncProgressAndRewards();
      });
    }

    if (checkOrderBtn) {
      checkOrderBtn.addEventListener('click', () => {
        if (state.orderSelection.length < 4) {
          setFeedback(orderFeedback, 'warn', `Bạn mới chọn ${state.orderSelection.length}/4 công đoạn. Hãy chọn đủ 4 bước nhé!`);
          return;
        }

        const isExactOrder = CORRECT_ORDER.every((id, i) => state.orderSelection[i] === id);
        if (isExactOrder) {
          state.solved[3] = true;
          setFeedback(
            orderFeedback,
            'ok',
            'Chính xác! Trình tự đúng là: Phơi & sửa sản phẩm → Tạo hình → Trang trí & tráng men → Nung sản phẩm.'
          );
        } else {
          state.solved[3] = false;
          setFeedback(
            orderFeedback,
            'warn',
            'Thứ tự chưa khớp. Gợi ý: Sản phẩm cần làm khô/chỉnh dáng trước khi tạo hình, trang trí men rồi mới đưa vào lò nung.'
          );
        }

        saveState(state);
        syncProgressAndRewards();
      });
    }

    // Khởi tạo giao diện ban đầu từ state đã lưu
    renderQuizSelection();
    renderOrderButtons();
    if (state.solved[1]) {
      setFeedback(quizFeedback, 'ok', 'Đã hoàn thành câu hỏi 01.');
    }
    if (state.solved[2]) {
      setFeedback(clueFeedback, 'ok', 'Đã hoàn thành câu hỏi 02.');
    }
    if (state.solved[3]) {
      setFeedback(orderFeedback, 'ok', 'Đã hoàn thành thử thách sắp xếp 03.');
    }
    syncProgressAndRewards();
  });
})();