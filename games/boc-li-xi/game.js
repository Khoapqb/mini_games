/**
 * Boc Li Xi - Main Game Controller
 * Features:
 * - Setup list with 6 VND denominations + dynamic Custom rows (max 30 envelopes/session)
 * - Strict validation (no negatives/decimals, required label when custom qty > 0)
 * - Fisher-Yates shuffle + 5 playful traditional envelope motifs
 * - Schema-validated localStorage persistence + corrupt recovery + multi-tab sync
 * - Pointer Events pull-to-open gesture with mystery golden sleeve (0%..55%)
 * - Immediate anti-cheat commit on reveal threshold + mandatory "Cam on" dismiss
 * - Clean 3-item summary screen with self-hosted canvas-confetti fireworks
 */
(function initBocLiXiGame(global) {
  "use strict";

  const STORAGE_KEY = "tet_boc_li_xi_session_v1";
  const SCHEMA_VERSION = 1;
  const MAX_ENVELOPES = 30;
  const PULL_MAX_DISTANCE = 150;
  const PULL_THRESHOLD_RATIO = 0.55;

  const STANDARD_DENOMS = [
    { key: "10k", amount: 10000, label: "10.000đ", sub: "Mười nghìn đồng", img: "../../assets/images/money/10k.png" },
    { key: "20k", amount: 20000, label: "20.000đ", sub: "Hai mươi nghìn đồng", img: "../../assets/images/money/20k.png" },
    { key: "50k", amount: 50000, label: "50.000đ", sub: "Năm mươi nghìn đồng", img: "../../assets/images/money/50k.png" },
    { key: "100k", amount: 100000, label: "100.000đ", sub: "Một trăm nghìn đồng", img: "../../assets/images/money/100k.png" },
    { key: "200k", amount: 200000, label: "200.000đ", sub: "Hai trăm nghìn đồng", img: "../../assets/images/money/200k.png" },
    { key: "500k", amount: 500000, label: "500.000đ", sub: "Năm trăm nghìn đồng", img: "../../assets/images/money/500k.png" },
  ];

  const CUSTOM_IMG = "../../assets/images/money/custom.png";

  const ENVELOPE_MOTIFS = [
    { key: "phuc", word: "PHÚC", tag: "PHÚC ĐẦY NHÀ" },
    { key: "loc", word: "LỘC", tag: "TẤN TÀI LỘC" },
    { key: "tai", word: "TÀI", tag: "PHÁT TÀI TO" },
    { key: "an", word: "AN", tag: "VẠN SỰ AN" },
    { key: "tetvui", word: "TẾT", tag: "TẾT VUI VẺ" },
  ];

  const FUNNY_TET_WISHES = [
    "Tiền vào cửa trước, vàng vào cửa sau, hai cái gặp nhau chui tọt vào két sắt!",
    "Chúc năm mới ví lúc nào cũng dày cộm, ăn ngon ngủ kỹ không tăng cân!",
    "Lộc lá đầy tay, cả năm chạy deadline mượt như bơ, thưởng Tết gấp đôi!",
    "Chúc bạn năm mới tình duyên phơi phới, tài khoản ting ting suốt bốn mùa!",
    "Sức khỏe dồi dào như siêu nhân, tiền tiêu rủng rỉnh chẳng cần nhìn giá!",
    "Chúc năm mới cười nhiều hơn buồn, tiền về nhiều hơn đi, đi đâu cũng gặp quý nhân!",
    "Bốc được bao này là tín hiệu vũ trụ báo năm nay bạn trúng đậm đó nha!",
    "Chúc năm mới ăn bánh chưng không ngán, uống trà sữa không lo hết topping!",
    "An khang thịnh vượng, mọi điều suôn sẻ, sáng mở mắt thấy vui, tối đi ngủ thấy giàu!",
    "Chúc năm mới sự nghiệp lên hương, lương thưởng lên nóc, nhan sắc lên hạng!",
    "Đầu xuân rước lộc về nhà, cả năm may mắn cứ tự tìm tới gõ cửa!",
    "Chúc bạn năm mới ít họp hành, nhiều chuyến du lịch, ảnh đẹp ngập máy!",
    "Tấn tài tấn lộc, đi đâu cũng có người thương, làm gì cũng trúng lớn!",
    "Chúc năm mới tinh thần phơi phới, chuyện cũ bỏ qua, chuyện vui nhân ba!",
    "Cầm bao lì xì này trên tay, cả năm số đỏ đánh đâu thắng đó!",
    "Chúc bạn năm mới ngủ dậy không còn uể oải, mở ví ra lúc nào cũng thấy bất ngờ!",
    "Vạn sự như ý, tỷ sự như mơ, triệu điều bất ngờ, không giờ nào hết vui!",
    "Chúc gia đình sum vầy ấm áp, tiếng cười rộn rã từ mùng 1 tới tận sang năm!",
    "Lộc đầu xuân tuy nhỏ hay to đều mang theo cả bầu trời may mắn gửi tới bạn!",
    "Chúc năm mới công việc hanh thông, bạn bè dễ thương, chuyện gì khó có quý nhân lo!",
  ];

  // DOM References
  const dom = {
    remainingBadge: document.getElementById("remainingBadge"),
    remainingText: document.getElementById("remainingText"),
    newListHeaderBtn: document.getElementById("newListHeaderBtn"),
    audioToggleBtn: document.getElementById("audioToggleBtn"),
    backHomeBtn: document.getElementById("backHomeBtn"),

    emptyView: document.getElementById("emptyView"),
    openSetupPrimaryBtn: document.getElementById("openSetupPrimaryBtn"),

    corruptView: document.getElementById("corruptView"),
    recoverCorruptBtn: document.getElementById("recoverCorruptBtn"),

    gridView: document.getElementById("gridView"),
    envelopeGrid: document.getElementById("envelopeGrid"),

    summaryView: document.getElementById("summaryView"),
    summaryOpenedCount: document.getElementById("summaryOpenedCount"),
    summaryCashTotal: document.getElementById("summaryCashTotal"),
    summaryCustomList: document.getElementById("summaryCustomList"),
    playAgainBtn: document.getElementById("playAgainBtn"),

    setupModal: document.getElementById("setupModal"),
    closeSetupBtn: document.getElementById("closeSetupBtn"),
    setupLimitPill: document.getElementById("setupLimitPill"),
    standardRowsContainer: document.getElementById("standardRowsContainer"),
    customRowsContainer: document.getElementById("customRowsContainer"),
    addCustomRowBtn: document.getElementById("addCustomRowBtn"),
    setupGlobalError: document.getElementById("setupGlobalError"),
    setupTotalCount: document.getElementById("setupTotalCount"),
    setupTotalCash: document.getElementById("setupTotalCash"),
    setupCustomSummary: document.getElementById("setupCustomSummary"),
    submitLiXiBtn: document.getElementById("submitLiXiBtn"),

    confirmModal: document.getElementById("confirmModal"),
    confirmModalDesc: document.getElementById("confirmModalDesc"),
    closeConfirmBtn: document.getElementById("closeConfirmBtn"),
    cancelConfirmBtn: document.getElementById("cancelConfirmBtn"),
    proceedConfirmBtn: document.getElementById("proceedConfirmBtn"),

    openModal: document.getElementById("openModal"),
    closeOpenModalBtn: document.getElementById("closeOpenModalBtn"),
    pullPhase: document.getElementById("pullPhase"),
    pullHintText: document.getElementById("pullHintText"),
    pullProgressBar: document.getElementById("pullProgressBar"),
    pullStage: document.getElementById("pullStage"),
    mysteryTicket: document.getElementById("mysteryTicket"),
    envFront: document.getElementById("envFront"),
    popupEnvelopeWord: document.getElementById("popupEnvelopeWord"),

    revealPhase: document.getElementById("revealPhase"),
    revealPrizeMedia: document.getElementById("revealPrizeMedia"),
    revealPrizeValue: document.getElementById("revealPrizeValue"),
    revealWishText: document.getElementById("revealWishText"),
    thankYouBtn: document.getElementById("thankYouBtn"),

    toastContainer: document.getElementById("toastContainer"),
  };

  // App State
  let session = null; // Valid session object or null
  let lastWishIndex = -1;
  let customIdCounter = 1;
  let draftStandard = {};
  let draftCustoms = [];

  // Open Modal / Gesture State
  let activeEnvelope = null;
  let isRevealed = false;
  let pendingRemovalId = null;
  let isDragging = false;
  let activePointerId = null;
  let dragStartY = 0;
  let currentPullPx = 0;
  let lastFocusedTrigger = null;

  /* =========================================================
     Utilities
     ========================================================= */
  function formatVND(amount) {
    const safe = Math.max(0, Math.round(Number(amount) || 0));
    return safe.toLocaleString("vi-VN") + "đ";
  }

  function generateId(prefix) {
    return (
      prefix +
      "-" +
      Date.now().toString(36) +
      "-" +
      Math.random().toString(36).slice(2, 8)
    );
  }

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    return arr;
  }

  function pickRandomWish() {
    let idx = Math.floor(Math.random() * FUNNY_TET_WISHES.length);
    if (idx === lastWishIndex && FUNNY_TET_WISHES.length > 1) {
      idx = (idx + 1) % FUNNY_TET_WISHES.length;
    }
    lastWishIndex = idx;
    return FUNNY_TET_WISHES[idx];
  }

  function showToast(message) {
    if (!dom.toastContainer) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    while (dom.toastContainer.children.length > 2) {
      dom.toastContainer.removeChild(dom.toastContainer.firstChild);
    }

    setTimeout(function fade() {
      toast.classList.add("is-leaving");
      setTimeout(function cleanup() {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 230);
    }, 3000);
  }

  function createFallbackMoneyNode(denomKey, displayLabel, subText) {
    const fallback = document.createElement("div");
    fallback.className = "money-fallback money-fallback--" + denomKey;

    const val = document.createElement("span");
    val.className = "money-fallback__value";
    val.textContent = displayLabel;
    fallback.appendChild(val);

    if (subText) {
      const sub = document.createElement("span");
      sub.className = "money-fallback__sub";
      sub.textContent = subText;
      fallback.appendChild(sub);
    }
    return fallback;
  }

  function createMoneyImage(src, denomKey, displayLabel, subText) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = displayLabel;
    img.loading = "lazy";
    img.addEventListener("error", function handleImgError() {
      const fallback = createFallbackMoneyNode(denomKey, displayLabel, subText);
      if (img.parentNode) {
        img.parentNode.replaceChild(fallback, img);
      }
    });
    return img;
  }

  /* =========================================================
     Storage Persistence & Schema Validation
     ========================================================= */
  function isValidEnvelope(item) {
    if (!item || typeof item !== "object") return false;
    if (typeof item.id !== "string" || !item.id) return false;
    if (!Number.isInteger(item.number) || item.number < 1) return false;
    if (item.type !== "money" && item.type !== "custom") return false;
    if (typeof item.denominationKey !== "string" || !item.denominationKey) return false;
    if (typeof item.label !== "string" || !item.label.trim()) return false;
    if (typeof item.amount !== "number" || !Number.isFinite(item.amount) || item.amount < 0) {
      return false;
    }
    if (!item.motif || typeof item.motif.key !== "string" || typeof item.motif.word !== "string") {
      return false;
    }
    return true;
  }

  function validateSessionSchema(data) {
    if (!data || typeof data !== "object") return false;
    if (data.schemaVersion !== SCHEMA_VERSION) return false;
    if (typeof data.sessionId !== "string" || !data.sessionId) return false;
    if (!Number.isInteger(data.totalInitial) || data.totalInitial < 1 || data.totalInitial > MAX_ENVELOPES) {
      return false;
    }
    if (!Array.isArray(data.envelopes) || data.envelopes.length > data.totalInitial) {
      return false;
    }
    if (!data.envelopes.every(isValidEnvelope)) return false;

    const sum = data.openedSummary;
    if (!sum || typeof sum !== "object") return false;
    if (!Number.isInteger(sum.openedCount) || sum.openedCount < 0) return false;
    if (typeof sum.cashTotal !== "number" || !Number.isFinite(sum.cashTotal) || sum.cashTotal < 0) {
      return false;
    }
    if (!Array.isArray(sum.customRewards)) return false;
    if (!sum.customRewards.every(function isStr(x) { return typeof x === "string"; })) {
      return false;
    }
    return true;
  }

  function readSessionFromStorage() {
    let raw = null;
    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
    } catch (_err) {
      showToast("Trình duyệt đang chặn lưu trữ cục bộ - phiên sẽ chỉ giữ tạm trên tab này.");
      return { status: "empty", data: null };
    }

    if (raw === null || raw === "") {
      return { status: "empty", data: null };
    }

    try {
      const parsed = JSON.parse(raw);
      if (!validateSessionSchema(parsed)) {
        return { status: "corrupt", data: null };
      }
      return { status: "valid", data: parsed };
    } catch (_err) {
      return { status: "corrupt", data: null };
    }
  }

  function saveSessionToStorage(nextSession) {
    try {
      if (!nextSession) {
        global.localStorage.removeItem(STORAGE_KEY);
      } else {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
      }
      return true;
    } catch (_err) {
      showToast("Không thể lưu vào trình duyệt (có thể đầy bộ nhớ), game vẫn tiếp tục trên tab này.");
      return false;
    }
  }

  /* =========================================================
     Main View Rendering
     ========================================================= */
  function hideAllViews() {
    dom.emptyView.hidden = true;
    dom.corruptView.hidden = true;
    dom.gridView.hidden = true;
    dom.summaryView.hidden = true;
  }

  function updateToolbar() {
    if (!session) {
      dom.remainingBadge.hidden = true;
      dom.newListHeaderBtn.hidden = true;
      return;
    }

    const remaining = session.envelopes.length;
    dom.newListHeaderBtn.hidden = false;

    if (remaining > 0) {
      dom.remainingBadge.hidden = false;
      dom.remainingText.textContent = "Còn " + remaining + " / " + session.totalInitial + " bao";
    } else {
      dom.remainingBadge.hidden = false;
      dom.remainingText.textContent = "Đã mở " + session.totalInitial + " / " + session.totalInitial + " bao";
    }
  }

  function renderEnvelopeGrid() {
    dom.envelopeGrid.innerHTML = "";
    const fragment = document.createDocumentFragment();

    session.envelopes.forEach(function renderOne(env, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "envelope-tile envelope-tile--" + env.motif.key;
      btn.setAttribute("role", "listitem");
      btn.setAttribute("data-envelope-id", env.id);
      btn.setAttribute("aria-label", "Bao lì xì số " + env.number + " - " + env.motif.word);
      btn.style.setProperty("--tile-index", String(Math.min(idx, 18)));

      const card = document.createElement("span");
      card.className = "envelope-tile__card";

      const num = document.createElement("span");
      num.className = "envelope-tile__num";
      num.textContent = "#" + env.number;

      const seal = document.createElement("span");
      seal.className = "envelope-tile__seal";
      seal.textContent = env.motif.word;

      const tag = document.createElement("span");
      tag.className = "envelope-tile__tagline";
      tag.textContent = env.motif.tag;

      card.appendChild(num);
      card.appendChild(seal);
      card.appendChild(tag);
      btn.appendChild(card);

      btn.addEventListener("click", function onPick() {
        openEnvelopePopup(env, btn);
      });

      fragment.appendChild(btn);
    });

    dom.envelopeGrid.appendChild(fragment);
  }

  function renderSummaryView(triggerEffects) {
    hideAllViews();
    dom.summaryView.hidden = false;
    updateToolbar();

    const summary = session.openedSummary;
    dom.summaryOpenedCount.textContent = summary.openedCount + " bao";
    dom.summaryCashTotal.textContent = formatVND(summary.cashTotal);

    dom.summaryCustomList.innerHTML = "";
    if (!summary.customRewards || summary.customRewards.length === 0) {
      const emptyChip = document.createElement("span");
      emptyChip.className = "custom-chip custom-chip--empty";
      emptyChip.textContent = "Không có phần thưởng Custom trong lượt này";
      dom.summaryCustomList.appendChild(emptyChip);
    } else {
      // Group duplicate custom rewards nicely for readability while showing full list
      const counts = new Map();
      summary.customRewards.forEach(function tally(label) {
        counts.set(label, (counts.get(label) || 0) + 1);
      });
      counts.forEach(function renderChip(count, label) {
        const chip = document.createElement("span");
        chip.className = "custom-chip";
        chip.textContent = count > 1 ? label + " ×" + count : label;
        dom.summaryCustomList.appendChild(chip);
      });
    }

    if (triggerEffects) {
      if (global.TetEffects) global.TetEffects.playSummaryFireworks();
      if (global.TetAudio) global.TetAudio.playFanfare();
    }
  }

  function renderCurrentState(options) {
    const opts = options || {};
    hideAllViews();
    updateToolbar();

    if (!session) {
      dom.emptyView.hidden = false;
      return;
    }

    if (session.envelopes.length === 0) {
      renderSummaryView(Boolean(opts.celebrateSummary));
      return;
    }

    dom.gridView.hidden = false;
    renderEnvelopeGrid();
  }

  /* =========================================================
     Setup Modal (Denominations + Custom Rows + Validation)
     ========================================================= */
  function resetDraft() {
    draftStandard = {};
    STANDARD_DENOMS.forEach(function initZero(d) {
      draftStandard[d.key] = 0;
    });
    customIdCounter = 1;
    draftCustoms = [
      { id: "custom-" + customIdCounter, label: "", qty: 0, rawQty: "0" },
    ];
  }

  function parseQtyValue(rawStr) {
    const trimmed = String(rawStr === undefined || rawStr === null ? "" : rawStr).trim();
    if (trimmed === "") {
      return { valid: true, value: 0, normalized: "" };
    }
    if (!/^\d+$/.test(trimmed)) {
      return { valid: false, value: 0, normalized: trimmed };
    }
    const parsed = parseInt(trimmed, 10);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return { valid: false, value: 0, normalized: trimmed };
    }
    return { valid: true, value: parsed, normalized: String(parsed) };
  }

  function computeDraftStats() {
    let totalCount = 0;
    let totalCash = 0;
    let customCount = 0;
    let hasInvalidNumber = false;
    let hasMissingCustomLabel = false;

    STANDARD_DENOMS.forEach(function sumStd(d) {
      const val = draftStandard[d.key];
      if (typeof val === "object" && val !== null) {
        if (!val.valid) hasInvalidNumber = true;
        totalCount += val.value;
        totalCash += val.value * d.amount;
      } else {
        const n = Number(val) || 0;
        totalCount += n;
        totalCash += n * d.amount;
      }
    });

    draftCustoms.forEach(function sumCustom(row) {
      const parsed = parseQtyValue(row.rawQty);
      if (!parsed.valid) {
        hasInvalidNumber = true;
      }
      row.qty = parsed.value;
      totalCount += parsed.value;
      customCount += parsed.value;
      if (parsed.value > 0 && row.label.trim() === "") {
        hasMissingCustomLabel = true;
      }
    });

    const exceedsMax = totalCount > MAX_ENVELOPES;
    const isValid =
      totalCount > 0 &&
      !exceedsMax &&
      !hasInvalidNumber &&
      !hasMissingCustomLabel;

    return {
      totalCount: totalCount,
      totalCash: totalCash,
      customCount: customCount,
      exceedsMax: exceedsMax,
      hasInvalidNumber: hasInvalidNumber,
      hasMissingCustomLabel: hasMissingCustomLabel,
      isValid: isValid,
    };
  }

  function getStandardQty(key) {
    const entry = draftStandard[key];
    if (typeof entry === "object" && entry !== null) return entry.value;
    return Number(entry) || 0;
  }

  function updateSetupSummaryAndControls() {
    const stats = computeDraftStats();

    dom.setupLimitPill.textContent = stats.totalCount + " / " + MAX_ENVELOPES + " bao";
    dom.setupLimitPill.classList.toggle("is-max", stats.totalCount >= MAX_ENVELOPES);

    dom.setupTotalCount.textContent = String(stats.totalCount);
    dom.setupTotalCash.textContent = formatVND(stats.totalCash);
    dom.setupCustomSummary.textContent = "Phần thưởng Custom: " + stats.customCount + " bao";

    // Global error feedback
    if (stats.hasInvalidNumber) {
      dom.setupGlobalError.textContent =
        "Số lượng phải là số nguyên không âm (không nhập số âm, dấu chấm hoặc chữ cái).";
      dom.setupGlobalError.hidden = false;
    } else if (stats.exceedsMax) {
      dom.setupGlobalError.textContent =
        "Giới hạn tối đa " + MAX_ENVELOPES + " bao mỗi phiên (hiện đang có " + stats.totalCount + " bao). Hãy giảm bớt nhé!";
      dom.setupGlobalError.hidden = false;
    } else if (stats.hasMissingCustomLabel) {
      dom.setupGlobalError.textContent =
        "Có mục Custom có số lượng > 0 nhưng chưa nhập nội dung phần thưởng.";
      dom.setupGlobalError.hidden = false;
    } else {
      dom.setupGlobalError.hidden = true;
      dom.setupGlobalError.textContent = "";
    }

    dom.submitLiXiBtn.disabled = !stats.isValid;

    // Update row visual states & +/- button availability without re-rendering inputs (keeps focus smooth!)
    const atMax = stats.totalCount >= MAX_ENVELOPES;

    STANDARD_DENOMS.forEach(function syncStdRow(d) {
      const rowEl = dom.standardRowsContainer.querySelector('[data-std-row="' + d.key + '"]');
      if (!rowEl) return;
      const entry = draftStandard[d.key];
      const invalid = typeof entry === "object" && entry !== null && !entry.valid;
      const qty = getStandardQty(d.key);

      rowEl.classList.toggle("has-qty", qty > 0 && !invalid);
      rowEl.classList.toggle("has-error", invalid);

      const decBtn = rowEl.querySelector('[data-action="dec"]');
      const incBtn = rowEl.querySelector('[data-action="inc"]');
      if (decBtn) decBtn.disabled = qty <= 0;
      if (incBtn) incBtn.disabled = atMax;
    });

    draftCustoms.forEach(function syncCustomRow(row) {
      const rowEl = dom.customRowsContainer.querySelector('[data-custom-row="' + row.id + '"]');
      if (!rowEl) return;
      const parsed = parseQtyValue(row.rawQty);
      const missingLabel = parsed.value > 0 && row.label.trim() === "";
      const invalid = !parsed.valid || missingLabel;

      rowEl.classList.toggle("has-qty", parsed.value > 0 && !invalid);
      rowEl.classList.toggle("has-error", invalid);

      const errEl = rowEl.querySelector("[data-custom-error]");
      if (errEl) {
        if (missingLabel) {
          errEl.textContent = "Vui lòng nhập nội dung phần thưởng!";
          errEl.hidden = false;
        } else if (!parsed.valid) {
          errEl.textContent = "Số lượng không hợp lệ.";
          errEl.hidden = false;
        } else {
          errEl.textContent = "";
          errEl.hidden = true;
        }
      }

      const decBtn = rowEl.querySelector('[data-action="dec"]');
      const incBtn = rowEl.querySelector('[data-action="inc"]');
      if (decBtn) decBtn.disabled = parsed.value <= 0;
      if (incBtn) incBtn.disabled = atMax;
    });
  }

  function renderStandardRows() {
    dom.standardRowsContainer.innerHTML = "";
    const fragment = document.createDocumentFragment();

    STANDARD_DENOMS.forEach(function buildStdRow(denom) {
      const rowEl = document.createElement("div");
      rowEl.className = "money-row";
      rowEl.setAttribute("data-std-row", denom.key);

      const thumb = document.createElement("div");
      thumb.className = "money-row__thumb";
      thumb.appendChild(createMoneyImage(denom.img, denom.key, denom.label, denom.sub));

      const info = document.createElement("div");
      info.className = "money-row__info";
      const nameEl = document.createElement("div");
      nameEl.className = "money-row__name";
      nameEl.textContent = denom.label;
      const subEl = document.createElement("div");
      subEl.className = "money-row__sub";
      subEl.textContent = denom.sub;
      info.appendChild(nameEl);
      info.appendChild(subEl);

      const controls = document.createElement("div");
      controls.className = "money-row__controls";

      const stepper = document.createElement("div");
      stepper.className = "qty-stepper";

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "qty-btn";
      decBtn.setAttribute("data-action", "dec");
      decBtn.setAttribute("aria-label", "Giảm số lượng tờ " + denom.label);
      decBtn.textContent = "−";

      const qtyInput = document.createElement("input");
      qtyInput.type = "text";
      qtyInput.inputMode = "numeric";
      qtyInput.className = "qty-input";
      qtyInput.value = String(getStandardQty(denom.key));
      qtyInput.setAttribute("aria-label", "Số lượng tờ " + denom.label);
      qtyInput.setAttribute("data-std-input", denom.key);

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "qty-btn";
      incBtn.setAttribute("data-action", "inc");
      incBtn.setAttribute("aria-label", "Tăng số lượng tờ " + denom.label);
      incBtn.textContent = "+";

      decBtn.addEventListener("click", function onDec() {
        const cur = getStandardQty(denom.key);
        const next = Math.max(0, cur - 1);
        draftStandard[denom.key] = { valid: true, value: next };
        qtyInput.value = String(next);
        if (global.TetAudio) global.TetAudio.playClick();
        updateSetupSummaryAndControls();
      });

      incBtn.addEventListener("click", function onInc() {
        const stats = computeDraftStats();
        if (stats.totalCount >= MAX_ENVELOPES) return;
        const cur = getStandardQty(denom.key);
        const next = Math.min(MAX_ENVELOPES, cur + 1);
        draftStandard[denom.key] = { valid: true, value: next };
        qtyInput.value = String(next);
        if (global.TetAudio) global.TetAudio.playClick();
        updateSetupSummaryAndControls();
      });

      qtyInput.addEventListener("input", function onInput() {
        const parsed = parseQtyValue(qtyInput.value);
        draftStandard[denom.key] = { valid: parsed.valid, value: parsed.value };
        updateSetupSummaryAndControls();
      });

      qtyInput.addEventListener("blur", function onBlur() {
        const parsed = parseQtyValue(qtyInput.value);
        if (parsed.valid) {
          qtyInput.value = String(parsed.value);
          draftStandard[denom.key] = { valid: true, value: parsed.value };
          updateSetupSummaryAndControls();
        }
      });

      stepper.appendChild(decBtn);
      stepper.appendChild(qtyInput);
      stepper.appendChild(incBtn);
      controls.appendChild(stepper);

      rowEl.appendChild(thumb);
      rowEl.appendChild(info);
      rowEl.appendChild(controls);
      fragment.appendChild(rowEl);
    });

    dom.standardRowsContainer.appendChild(fragment);
  }

  function renderCustomRows() {
    dom.customRowsContainer.innerHTML = "";
    const fragment = document.createDocumentFragment();

    draftCustoms.forEach(function buildCustomRow(row, index) {
      const rowEl = document.createElement("div");
      rowEl.className = "money-row";
      rowEl.setAttribute("data-custom-row", row.id);

      const thumb = document.createElement("div");
      thumb.className = "money-row__thumb";
      thumb.appendChild(createMoneyImage(CUSTOM_IMG, "custom", "QUÀ BÍ MẬT", "CUSTOM"));

      const inputWrap = document.createElement("div");
      inputWrap.className = "custom-input-wrap";

      const textInput = document.createElement("input");
      textInput.type = "text";
      textInput.className = "custom-label-input";
      textInput.maxLength = 60;
      textInput.placeholder = "VD: 1.000.000đ, 1 ly trà sữa, Hát 1 bài...";
      textInput.value = row.label;
      textInput.setAttribute("aria-label", "Nội dung phần thưởng Custom " + (index + 1));

      const errEl = document.createElement("p");
      errEl.className = "field-error-text";
      errEl.setAttribute("data-custom-error", "");
      errEl.hidden = true;

      textInput.addEventListener("input", function onTextInput() {
        row.label = textInput.value;
        updateSetupSummaryAndControls();
      });

      inputWrap.appendChild(textInput);
      inputWrap.appendChild(errEl);

      const controls = document.createElement("div");
      controls.className = "money-row__controls";

      const stepper = document.createElement("div");
      stepper.className = "qty-stepper";

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "qty-btn";
      decBtn.setAttribute("data-action", "dec");
      decBtn.setAttribute("aria-label", "Giảm số lượng phần thưởng Custom " + (index + 1));
      decBtn.textContent = "−";

      const qtyInput = document.createElement("input");
      qtyInput.type = "text";
      qtyInput.inputMode = "numeric";
      qtyInput.className = "qty-input";
      qtyInput.value = row.rawQty;
      qtyInput.setAttribute("aria-label", "Số lượng phần thưởng Custom " + (index + 1));

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "qty-btn";
      incBtn.setAttribute("data-action", "inc");
      incBtn.setAttribute("aria-label", "Tăng số lượng phần thưởng Custom " + (index + 1));
      incBtn.textContent = "+";

      decBtn.addEventListener("click", function onDec() {
        const parsed = parseQtyValue(row.rawQty);
        const next = Math.max(0, parsed.value - 1);
        row.qty = next;
        row.rawQty = String(next);
        qtyInput.value = row.rawQty;
        if (global.TetAudio) global.TetAudio.playClick();
        updateSetupSummaryAndControls();
      });

      incBtn.addEventListener("click", function onInc() {
        const stats = computeDraftStats();
        if (stats.totalCount >= MAX_ENVELOPES) return;
        const parsed = parseQtyValue(row.rawQty);
        const next = Math.min(MAX_ENVELOPES, parsed.value + 1);
        row.qty = next;
        row.rawQty = String(next);
        qtyInput.value = row.rawQty;
        if (global.TetAudio) global.TetAudio.playClick();
        updateSetupSummaryAndControls();
      });

      qtyInput.addEventListener("input", function onQtyInput() {
        row.rawQty = qtyInput.value;
        updateSetupSummaryAndControls();
      });

      qtyInput.addEventListener("blur", function onQtyBlur() {
        const parsed = parseQtyValue(row.rawQty);
        if (parsed.valid) {
          row.qty = parsed.value;
          row.rawQty = String(parsed.value);
          qtyInput.value = row.rawQty;
          updateSetupSummaryAndControls();
        }
      });

      stepper.appendChild(decBtn);
      stepper.appendChild(qtyInput);
      stepper.appendChild(incBtn);
      controls.appendChild(stepper);

      if (draftCustoms.length > 1) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "remove-custom-btn";
        delBtn.setAttribute("aria-label", "Xóa dòng Custom " + (index + 1));
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", function onRemoveRow() {
          draftCustoms = draftCustoms.filter(function keep(item) {
            return item.id !== row.id;
          });
          if (global.TetAudio) global.TetAudio.playClick();
          renderCustomRows();
          updateSetupSummaryAndControls();
        });
        controls.appendChild(delBtn);
      }

      rowEl.appendChild(thumb);
      rowEl.appendChild(inputWrap);
      rowEl.appendChild(controls);
      fragment.appendChild(rowEl);
    });

    dom.customRowsContainer.appendChild(fragment);
  }

  function openSetupModal() {
    if (global.TetEffects) global.TetEffects.stopAll();
    resetDraft();
    renderStandardRows();
    renderCustomRows();
    updateSetupSummaryAndControls();

    dom.setupModal.classList.add("is-open");
    dom.setupModal.setAttribute("aria-hidden", "false");
    dom.closeSetupBtn.focus();
  }

  function closeSetupModal() {
    dom.setupModal.classList.remove("is-open");
    dom.setupModal.setAttribute("aria-hidden", "true");
  }

  function requestOpenSetupModal() {
    if (global.TetAudio) global.TetAudio.playClick();
    if (session && session.envelopes.length > 0) {
      dom.confirmModalDesc.textContent =
        "Hiện vẫn còn " +
        session.envelopes.length +
        " bao lì xì chưa mở. Tạo danh sách mới sẽ thay thế lượt chơi đang diễn ra, bạn có chắc không?";
      dom.confirmModal.classList.add("is-open");
      dom.confirmModal.setAttribute("aria-hidden", "false");
      dom.proceedConfirmBtn.focus();
      return;
    }
    openSetupModal();
  }

  function closeConfirmModal() {
    dom.confirmModal.classList.remove("is-open");
    dom.confirmModal.setAttribute("aria-hidden", "true");
  }

  function createSessionFromDraft() {
    const stats = computeDraftStats();
    if (!stats.isValid) {
      if (global.TetAudio) global.TetAudio.playError();
      updateSetupSummaryAndControls();
      return;
    }

    const rawEnvelopes = [];

    STANDARD_DENOMS.forEach(function expandStd(d) {
      const qty = getStandardQty(d.key);
      for (let i = 0; i < qty; i += 1) {
        rawEnvelopes.push({
          id: generateId("env"),
          type: "money",
          denominationKey: d.key,
          label: d.label,
          sub: d.sub,
          amount: d.amount,
          img: d.img,
        });
      }
    });

    draftCustoms.forEach(function expandCustom(row) {
      const parsed = parseQtyValue(row.rawQty);
      const cleanLabel = row.label.trim();
      for (let i = 0; i < parsed.value; i += 1) {
        rawEnvelopes.push({
          id: generateId("env"),
          type: "custom",
          denominationKey: "custom",
          label: cleanLabel,
          sub: "Phần thưởng Custom",
          amount: 0,
          img: CUSTOM_IMG,
        });
      }
    });

    const shuffled = shuffleArray(rawEnvelopes).map(function assignDisplay(item, index) {
      const motif = ENVELOPE_MOTIFS[Math.floor(Math.random() * ENVELOPE_MOTIFS.length)];
      return Object.assign({}, item, {
        number: index + 1,
        motif: { key: motif.key, word: motif.word, tag: motif.tag },
      });
    });

    session = {
      schemaVersion: SCHEMA_VERSION,
      sessionId: generateId("sess"),
      totalInitial: shuffled.length,
      envelopes: shuffled,
      openedSummary: {
        openedCount: 0,
        cashTotal: 0,
        customRewards: [],
      },
    };

    saveSessionToStorage(session);
    closeSetupModal();
    if (global.TetAudio) global.TetAudio.playReveal();
    renderCurrentState({ celebrateSummary: false });
    showToast("🧧 Đã xáo trộn " + session.totalInitial + " bao lì xì! Mời mọi người bốc lộc!");
  }

  /* =========================================================
     Pull-to-Open Envelope Popup & Pointer Gesture
     ========================================================= */
  function setPullVisualOffset(px) {
    currentPullPx = Math.max(0, Math.min(PULL_MAX_DISTANCE * 1.15, px));
    const ratioToThreshold = Math.min(
      1,
      currentPullPx / (PULL_MAX_DISTANCE * PULL_THRESHOLD_RATIO)
    );

    dom.mysteryTicket.style.transform =
      "translate3d(-50%, " + -Math.round(currentPullPx) + "px, 0)";
    dom.pullProgressBar.style.width = Math.round(ratioToThreshold * 100) + "%";
    dom.mysteryTicket.setAttribute("aria-valuenow", String(Math.round(ratioToThreshold * 100)));

    // Subtle envelope resistance tug
    const envShift = Math.round(currentPullPx * 0.06);
    const envTilt = (ratioToThreshold * 1.6).toFixed(2);
    dom.envFront.style.transform =
      "translateX(-50%) translateY(" + envShift + "px) rotate(" + envTilt + "deg)";

    if (ratioToThreshold > 0.65) {
      dom.pullHintText.textContent = "Sắp ra rồi, kéo thêm chút nữa!";
    } else if (ratioToThreshold > 0.12) {
      dom.pullHintText.textContent = "Tiếp tục kéo lên nào...";
    } else {
      dom.pullHintText.textContent = "Kéo lên để rút lì xì!";
    }
  }

  function resetPullVisuals() {
    isDragging = false;
    activePointerId = null;
    dom.mysteryTicket.classList.remove("is-dragging");
    setPullVisualOffset(0);
    dom.envFront.style.transform = "translateX(-50%)";
  }

  function openEnvelopePopup(env, triggerEl) {
    if (!session) return;
    // Double-check envelope still exists in active session
    const latestEnv = session.envelopes.find(function byId(item) {
      return item.id === env.id;
    });
    if (!latestEnv) {
      renderCurrentState();
      return;
    }

    if (global.TetAudio) global.TetAudio.playClick();

    activeEnvelope = latestEnv;
    isRevealed = false;
    pendingRemovalId = null;
    lastFocusedTrigger = triggerEl || null;

    dom.popupEnvelopeWord.textContent = latestEnv.motif.word;
    dom.pullPhase.hidden = false;
    dom.revealPhase.hidden = true;
    dom.closeOpenModalBtn.hidden = false;
    resetPullVisuals();

    dom.openModal.classList.add("is-open");
    dom.openModal.setAttribute("aria-hidden", "false");
    dom.mysteryTicket.focus();
  }

  function cancelUnopenedPopup() {
    if (isRevealed) return; // Locked once revealed!
    if (global.TetAudio) global.TetAudio.playClick();
    resetPullVisuals();
    activeEnvelope = null;
    dom.openModal.classList.remove("is-open");
    dom.openModal.setAttribute("aria-hidden", "true");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function revealActiveEnvelope() {
    if (!activeEnvelope || isRevealed) return;
    isRevealed = true;
    isDragging = false;
    activePointerId = null;
    dom.mysteryTicket.classList.remove("is-dragging");

    const claimed = activeEnvelope;
    pendingRemovalId = claimed.id;

    // ANTI-CHEAT IMMEDIATE COMMIT:
    // Remove envelope & record summary in localStorage right at reveal threshold,
    // so refreshing before clicking "Cam on" cannot re-roll the envelope.
    if (session) {
      const existsIdx = session.envelopes.findIndex(function match(item) {
        return item.id === claimed.id;
      });
      if (existsIdx !== -1) {
        session.envelopes.splice(existsIdx, 1);
        session.openedSummary.openedCount += 1;
        if (claimed.type === "money") {
          session.openedSummary.cashTotal += claimed.amount;
        } else {
          session.openedSummary.customRewards.push(claimed.label);
        }
        saveSessionToStorage(session);
      }
    }

    // Lock modal close actions until user clicks "Cam on"
    dom.closeOpenModalBtn.hidden = true;
    dom.pullPhase.hidden = true;
    dom.revealPhase.hidden = false;

    // Render prize media safely (with HTML/CSS fallback on error)
    dom.revealPrizeMedia.innerHTML = "";
    const prizeImg = createMoneyImage(
      claimed.img || (claimed.type === "custom" ? CUSTOM_IMG : "../../assets/images/money/" + claimed.denominationKey + ".png"),
      claimed.denominationKey,
      claimed.label,
      claimed.sub || ""
    );
    dom.revealPrizeMedia.appendChild(prizeImg);

    dom.revealPrizeValue.textContent = claimed.label;
    dom.revealWishText.textContent = pickRandomWish();

    // Non-blocking celebration effects (audio & canvas-confetti)
    if (global.TetAudio) global.TetAudio.playReveal();
    if (global.TetEffects) global.TetEffects.playOpenEnvelope();

    // Focus mandatory "Cam on" button for keyboard & screen-reader friendliness
    setTimeout(function focusThanks() {
      dom.thankYouBtn.focus();
    }, 60);
  }

  function handleThankYouClick() {
    if (!isRevealed) return;
    if (global.TetAudio) global.TetAudio.playThanks();

    const removeId = pendingRemovalId;
    activeEnvelope = null;
    isRevealed = false;
    pendingRemovalId = null;

    dom.openModal.classList.remove("is-open");
    dom.openModal.setAttribute("aria-hidden", "true");

    const tile = removeId
      ? dom.envelopeGrid.querySelector('[data-envelope-id="' + removeId + '"]')
      : null;

    function finishRemoval() {
      if (!session) {
        renderCurrentState();
        return;
      }
      updateToolbar();
      if (session.envelopes.length === 0) {
        renderSummaryView(true);
      } else if (tile && tile.parentNode) {
        tile.parentNode.removeChild(tile);
      } else {
        renderCurrentState();
      }
    }

    if (tile) {
      tile.classList.add("is-removing");
      setTimeout(finishRemoval, 260);
    } else {
      finishRemoval();
    }
  }

  // Pointer Events for smooth mouse & touch pulling
  function handlePullPointerDown(event) {
    if (!activeEnvelope || isRevealed) return;
    if (event.button !== undefined && event.button !== 0) return;

    event.preventDefault();
    isDragging = true;
    activePointerId = event.pointerId;
    dragStartY = event.clientY;
    dom.mysteryTicket.classList.add("is-dragging");

    try {
      dom.pullStage.setPointerCapture(event.pointerId);
    } catch (_err) {
      // Ignore if synthetic/unsupported pointer capture
    }
  }

  function handlePullPointerMove(event) {
    if (!isDragging || isRevealed) return;
    if (activePointerId !== null && event.pointerId !== activePointerId) return;

    event.preventDefault();
    const deltaUp = Math.max(0, dragStartY - event.clientY);
    setPullVisualOffset(deltaUp);

    const progress = deltaUp / PULL_MAX_DISTANCE;
    if (deltaUp > 8 && global.TetAudio) {
      global.TetAudio.playRustle(progress / PULL_THRESHOLD_RATIO);
    }

    if (progress >= PULL_THRESHOLD_RATIO) {
      try {
        dom.pullStage.releasePointerCapture(event.pointerId);
      } catch (_err) {
        // Ignore
      }
      revealActiveEnvelope();
    }
  }

  function handlePullPointerEnd(event) {
    if (!isDragging || isRevealed) return;
    if (activePointerId !== null && event.pointerId !== activePointerId) return;

    try {
      dom.pullStage.releasePointerCapture(event.pointerId);
    } catch (_err) {
      // Ignore
    }

    const progress = currentPullPx / PULL_MAX_DISTANCE;
    if (progress >= PULL_THRESHOLD_RATIO) {
      revealActiveEnvelope();
    } else {
      resetPullVisuals();
    }
  }

  // Keyboard support for accessibility on mystery ticket
  function handleTicketKeydown(event) {
    if (!activeEnvelope || isRevealed) return;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const nextPx = currentPullPx + PULL_MAX_DISTANCE * 0.3;
      setPullVisualOffset(nextPx);
      if (global.TetAudio) global.TetAudio.playRustle(nextPx / PULL_MAX_DISTANCE);
      if (nextPx / PULL_MAX_DISTANCE >= PULL_THRESHOLD_RATIO) {
        revealActiveEnvelope();
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setPullVisualOffset(PULL_MAX_DISTANCE);
      revealActiveEnvelope();
    }
  }

  /* =========================================================
     Multi-Tab Synchronization
     ========================================================= */
  function handleStorageEvent(event) {
    if (event.key !== STORAGE_KEY) return;

    const loaded = readSessionFromStorage();
    if (loaded.status === "corrupt") {
      session = null;
      if (!isRevealed) {
        dom.openModal.classList.remove("is-open");
        dom.openModal.setAttribute("aria-hidden", "true");
        activeEnvelope = null;
      }
      hideAllViews();
      dom.corruptView.hidden = false;
      updateToolbar();
      return;
    }

    session = loaded.data;

    // If an unopened envelope popup is currently open, verify it still exists
    if (activeEnvelope && !isRevealed) {
      const stillThere =
        session &&
        session.envelopes.some(function check(item) {
          return item.id === activeEnvelope.id;
        });
      if (!stillThere) {
        cancelUnopenedPopup();
        showToast("Bao lì xì này vừa được mở hoặc thay đổi ở tab khác!");
      }
    }

    // Don't interrupt a revealed prize mid-celebration; wait until "Cam on"
    if (!isRevealed) {
      renderCurrentState({ celebrateSummary: false });
      showToast("🔄 Phiên lì xì vừa được đồng bộ từ tab khác.");
    } else {
      updateToolbar();
    }
  }

  /* =========================================================
     Wire Events & Boot
     ========================================================= */
  function bindEvents() {
    if (global.TetAudio && dom.audioToggleBtn) {
      global.TetAudio.bindToggleButton(dom.audioToggleBtn);
    }

    dom.backHomeBtn.addEventListener("click", function onHomeClick() {
      if (global.TetAudio) global.TetAudio.playClick();
    });

    dom.openSetupPrimaryBtn.addEventListener("click", requestOpenSetupModal);
    dom.newListHeaderBtn.addEventListener("click", requestOpenSetupModal);
    dom.playAgainBtn.addEventListener("click", requestOpenSetupModal);

    dom.recoverCorruptBtn.addEventListener("click", function onRecover() {
      saveSessionToStorage(null);
      session = null;
      if (global.TetAudio) global.TetAudio.playClick();
      renderCurrentState();
      openSetupModal();
    });

    // Setup Modal controls
    dom.closeSetupBtn.addEventListener("click", function onCloseSetup() {
      if (global.TetAudio) global.TetAudio.playClick();
      closeSetupModal();
    });

    dom.setupModal.addEventListener("click", function onSetupBackdrop(event) {
      if (event.target === dom.setupModal) {
        closeSetupModal();
      }
    });

    dom.addCustomRowBtn.addEventListener("click", function onAddCustom() {
      customIdCounter += 1;
      draftCustoms.push({
        id: "custom-" + customIdCounter,
        label: "",
        qty: 0,
        rawQty: "0",
      });
      if (global.TetAudio) global.TetAudio.playClick();
      renderCustomRows();
      updateSetupSummaryAndControls();

      // Focus the newly added custom label input
      const lastInput = dom.customRowsContainer.querySelector(
        ".money-row:last-child .custom-label-input"
      );
      if (lastInput) lastInput.focus();
    });

    dom.submitLiXiBtn.addEventListener("click", createSessionFromDraft);

    // Confirm Modal controls
    dom.closeConfirmBtn.addEventListener("click", closeConfirmModal);
    dom.cancelConfirmBtn.addEventListener("click", function onCancelConfirm() {
      if (global.TetAudio) global.TetAudio.playClick();
      closeConfirmModal();
    });
    dom.confirmModal.addEventListener("click", function onConfirmBackdrop(event) {
      if (event.target === dom.confirmModal) closeConfirmModal();
    });
    dom.proceedConfirmBtn.addEventListener("click", function onProceedConfirm() {
      if (global.TetAudio) global.TetAudio.playClick();
      closeConfirmModal();
      openSetupModal();
    });

    // Pull-to-Open Popup controls
    dom.closeOpenModalBtn.addEventListener("click", cancelUnopenedPopup);
    dom.openModal.addEventListener("click", function onOpenBackdrop(event) {
      if (event.target === dom.openModal && !isRevealed) {
        cancelUnopenedPopup();
      }
    });

    dom.pullStage.addEventListener("pointerdown", handlePullPointerDown);
    dom.pullStage.addEventListener("pointermove", handlePullPointerMove);
    dom.pullStage.addEventListener("pointerup", handlePullPointerEnd);
    dom.pullStage.addEventListener("pointercancel", handlePullPointerEnd);
    dom.mysteryTicket.addEventListener("keydown", handleTicketKeydown);

    dom.thankYouBtn.addEventListener("click", handleThankYouClick);

    // Global Escape key handler (strictly disabled once envelope is revealed!)
    document.addEventListener("keydown", function onGlobalKeydown(event) {
      if (event.key !== "Escape") return;
      if (dom.confirmModal.classList.contains("is-open")) {
        closeConfirmModal();
        return;
      }
      if (dom.setupModal.classList.contains("is-open")) {
        closeSetupModal();
        return;
      }
      if (dom.openModal.classList.contains("is-open") && !isRevealed) {
        cancelUnopenedPopup();
      }
    });

    global.addEventListener("storage", handleStorageEvent);
  }

  function boot() {
    if (global.TetFestiveBg) {
      global.TetFestiveBg.init({ density: "light" });
    }
    bindEvents();

    const loaded = readSessionFromStorage();
    if (loaded.status === "corrupt") {
      session = null;
      hideAllViews();
      dom.corruptView.hidden = false;
      updateToolbar();
      return;
    }

    session = loaded.data;
    renderCurrentState({ celebrateSummary: false });
  }

  boot();
})(window);
