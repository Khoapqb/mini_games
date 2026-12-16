/**
 * Bo Cua Tom Ca - Game Controller
 * Features:
 * - State machine: READY -> SHAKING -> COVERED -> (PEEKING) -> OPEN
 * - 3 live multi-layer animated meme animals directly on the porcelain plate (no dice)
 * - 360° free drag-to-peek ("nặn bát") with Pointer Events & spring-back below 65% threshold
 * - 3-beat animation cycle: Peeking shiver/eye-dart -> Reveal dizzy bounce -> Signature goofy idle
 * - Tam Co confetti celebration & current-round result strip
 * - Dedicated Soi Cau modal (6-animal frequency + hot/cold tags + last 20 rounds)
 * - Schema-validated localStorage persistence, corruption recovery, and multi-tab sync
 */
(function initBoCuaGame(global) {
  "use strict";

  const STORAGE_KEY = "tet_bo_cua_history_v1";
  const SCHEMA_VERSION = 1;
  const MAX_HISTORY = 20;
  const OPEN_THRESHOLD_RATIO = 0.65;
  const SHAKE_DURATION_MS = 1050;
  const REVEAL_BEAT_MS = 650;

  const Animals = global.BoCuaAnimals;
  const VALID_KEYS = new Set(
    Animals.LIST.map(function getKey(item) {
      return item.key;
    })
  );

  const dom = {
    backHomeBtn: document.getElementById("backHomeBtn"),
    soiCauBtn: document.getElementById("soiCauBtn"),
    soiCauCountBadge: document.getElementById("soiCauCountBadge"),
    audioToggleBtn: document.getElementById("audioToggleBtn"),

    stageHint: document.getElementById("stageHint"),
    plateBase: document.getElementById("plateBase"),
    fleeLayer: document.getElementById("fleeLayer"),
    animalsLayer: document.getElementById("animalsLayer"),
    animalSlots: [
      document.querySelector('[data-slot="0"]'),
      document.querySelector('[data-slot="1"]'),
      document.querySelector('[data-slot="2"]'),
    ],
    bowlLid: document.getElementById("bowlLid"),
    peekMeter: document.getElementById("peekMeter"),
    peekMeterFill: document.getElementById("peekMeterFill"),

    shakeBtn: document.getElementById("shakeBtn"),
    shakingBtn: document.getElementById("shakingBtn"),
    quickOpenBtn: document.getElementById("quickOpenBtn"),
    reshakeBtn: document.getElementById("reshakeBtn"),

    resultHeading: document.getElementById("resultHeading"),
    resultComboBadge: document.getElementById("resultComboBadge"),
    resultPlaceholder: document.getElementById("resultPlaceholder"),
    resultCards: document.getElementById("resultCards"),

    soiCauModal: document.getElementById("soiCauModal"),
    closeSoiCauBtn: document.getElementById("closeSoiCauBtn"),
    freqSubtitle: document.getElementById("freqSubtitle"),
    freqGrid: document.getElementById("freqGrid"),
    historyList: document.getElementById("historyList"),
    soiTotalRounds: document.getElementById("soiTotalRounds"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),

    confirmClearModal: document.getElementById("confirmClearModal"),
    closeConfirmClearBtn: document.getElementById("closeConfirmClearBtn"),
    cancelClearBtn: document.getElementById("cancelClearBtn"),
    proceedClearBtn: document.getElementById("proceedClearBtn"),

    toastContainer: document.getElementById("toastContainer"),
  };

  // Runtime State
  let phase = "READY"; // "READY" | "SHAKING" | "COVERED" | "OPEN"
  let currentRoll = ["bo", "cua", "ga"];
  let rollCommitted = false;
  let shakeTimerId = null;
  let revealBeatTimerId = null;

  // Drag ("Nặn bát") State
  let isDragging = false;
  let activePointerId = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let currentDx = 0;
  let currentDy = 0;
  let openThresholdPx = 190;
  let fleeCritters = [];

  // Persisted Soi Cau State
  let historyState = createEmptyHistory();

  /* =========================================================
     Utilities
     ========================================================= */
  function createEmptyHistory() {
    return {
      schemaVersion: SCHEMA_VERSION,
      totalRolls: 0,
      rounds: [], // newest first: [{ roundNumber, items: [k1, k2, k3], ts }]
    };
  }

  function prefersReducedMotion() {
    try {
      return Boolean(
        global.matchMedia &&
          global.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    } catch (_err) {
      return false;
    }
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

    setTimeout(function fadeOut() {
      toast.classList.add("is-leaving");
      setTimeout(function removeNode() {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 230);
    }, 2900);
  }

  function randomAnimalKey() {
    const idx = Math.floor(Math.random() * Animals.LIST.length);
    return Animals.LIST[idx].key;
  }

  function analyzeCombo(items) {
    const counts = {};
    items.forEach(function tally(k) {
      counts[k] = (counts[k] || 0) + 1;
    });
    const entries = Object.entries(counts);
    for (let i = 0; i < entries.length; i += 1) {
      const key = entries[i][0];
      const count = entries[i][1];
      if (count === 3) {
        return { kind: "triple", key: key, name: Animals.BY_KEY[key].name };
      }
      if (count === 2) {
        return { kind: "pair", key: key, name: Animals.BY_KEY[key].name };
      }
    }
    return { kind: "none", key: null, name: "" };
  }

  /* =========================================================
     Storage Persistence, Schema Validation & Multi-Tab Sync
     ========================================================= */
  function isValidRound(round) {
    if (!round || typeof round !== "object") return false;
    if (!Number.isInteger(round.roundNumber) || round.roundNumber < 1) return false;
    if (!Array.isArray(round.items) || round.items.length !== 3) return false;
    return round.items.every(function validKey(k) {
      return typeof k === "string" && VALID_KEYS.has(k);
    });
  }

  function validateHistorySchema(data) {
    if (!data || typeof data !== "object") return false;
    if (data.schemaVersion !== SCHEMA_VERSION) return false;
    if (!Number.isInteger(data.totalRolls) || data.totalRolls < 0) return false;
    if (!Array.isArray(data.rounds) || data.rounds.length > MAX_HISTORY) return false;
    return data.rounds.every(isValidRound);
  }

  function loadHistoryFromStorage() {
    let raw = null;
    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
    } catch (_err) {
      return { status: "empty", data: createEmptyHistory() };
    }

    if (!raw) {
      return { status: "empty", data: createEmptyHistory() };
    }

    try {
      const parsed = JSON.parse(raw);
      if (!validateHistorySchema(parsed)) {
        return { status: "corrupt", data: createEmptyHistory() };
      }
      return { status: "valid", data: parsed };
    } catch (_err) {
      return { status: "corrupt", data: createEmptyHistory() };
    }
  }

  function saveHistoryToStorage() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(historyState));
    } catch (_err) {
      showToast("Không thể lưu lịch sử soi cầu vào trình duyệt, ván chơi vẫn tiếp tục bình thường.");
    }
  }

  function recordRollInHistory(items) {
    historyState.totalRolls += 1;
    historyState.rounds.unshift({
      roundNumber: historyState.totalRolls,
      items: items.slice(),
      ts: Date.now(),
    });
    if (historyState.rounds.length > MAX_HISTORY) {
      historyState.rounds = historyState.rounds.slice(0, MAX_HISTORY);
    }
    saveHistoryToStorage();
    updateSoiCauBadge();
    if (dom.soiCauModal.classList.contains("is-open")) {
      renderSoiCauModalContent();
    }
  }

  /* =========================================================
     Fleeing Generic Silhouettes (Zero Identity Spoiler While Peeking < 65%)
     ========================================================= */
  function initFleeCritters() {
    if (!dom.fleeLayer) return;
    dom.fleeLayer.innerHTML = "";
    fleeCritters = [];

    const silhouetteSVG =
      '<svg viewBox="0 0 100 100" class="flee-critter__svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        // Trailing comic dust puffs behind the running silhouette
        '<g class="flee-dust">' +
          '<circle cx="14" cy="74" r="8" fill="#E6D7BE" stroke="#2A2022" stroke-width="2.4"/>' +
          '<circle cx="6" cy="64" r="5.5" fill="#F2E7D3" stroke="#2A2022" stroke-width="2"/>' +
        "</g>" +
        // Frantic spinning running legs
        '<g class="flee-legs">' +
          '<path d="M40 70 L28 84 L38 86" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M58 70 L72 82 L64 88" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        "</g>" +
        // Generic dark cartoon shadow blob (identical for all 3 - zero identity clues!)
        '<g class="flee-blob">' +
          '<path d="M26 56 C26 34 38 24 52 24 C68 24 78 36 78 56 C78 72 68 78 52 78 C36 78 26 72 26 56 Z" fill="#2A2022"/>' +
          // Little frantic flailing shadow arms
          '<path d="M32 54 L20 44 M74 52 L86 42" stroke="#2A2022" stroke-width="5.5" stroke-linecap="round"/>' +
          // Panicked wide white eyes looking forward in the direction they run
          '<circle cx="52" cy="46" r="8.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.5"/>' +
          '<circle cx="66" cy="46" r="7.5" fill="#FFFFFF" stroke="#2A2022" stroke-width="2.5"/>' +
          '<circle cx="55" cy="45" r="2.2" fill="#2A2022"/>' +
          '<circle cx="69" cy="45" r="2.1" fill="#2A2022"/>' +
          // Sweat drop flying off
          '<path d="M34 30 C31 35 30 39 34 40 C38 39 37 35 34 30 Z" fill="#D4F0FF" stroke="#2A2022" stroke-width="2"/>' +
        "</g>" +
      "</svg>";

    for (let i = 0; i < 3; i += 1) {
      const el = document.createElement("div");
      el.className = "flee-critter flee-critter--" + i;
      el.innerHTML = silhouetteSVG;
      dom.fleeLayer.appendChild(el);
      fleeCritters.push(el);
    }
  }

  function updateFleeCrittersPosition(dx, dy) {
    if (!dom.fleeLayer || fleeCritters.length === 0) return;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) {
      resetFleeCritters();
      return;
    }

    const plateRect = dom.plateBase.getBoundingClientRect();
    const bowlRect = dom.bowlLid.getBoundingClientRect();
    const bowlRadius = bowlRect.width * 0.5;
    const maxRadius = Math.max(60, plateRect.width * 0.36);

    const ux = dx / dist;
    const uy = dy / dist;
    // Perpendicular unit vector to fan out the 3 scurrying shadows cleanly along the exposed crescent
    const px = -uy;
    const py = ux;

    // Position right along the retreating edge of the bowl (dist - bowlRadius)
    // so the 3 panicked silhouettes & dust trails are unmistakably visible diving under the bowl rim!
    const rimPos = dist - bowlRadius;
    const runDir = dx < -4 ? -1 : 1;

    const offsets = [
      { along: -24, perp: -46 },
      { along: -6, perp: 0 },
      { along: -20, perp: 46 },
    ];

    fleeCritters.forEach(function moveOne(el, idx) {
      const cfg = offsets[idx] || { along: -14, perp: 0 };
      let fx = ux * (rimPos + cfg.along) + px * cfg.perp;
      let fy = uy * (rimPos + cfg.along) + py * cfg.perp;

      // Clamp cleanly inside the circular inner porcelain plate
      const mag = Math.hypot(fx, fy);
      if (mag > maxRadius) {
        const s = maxRadius / mag;
        fx *= s;
        fy *= s;
      }

      el.style.setProperty("--flee-x", Math.round(fx) + "px");
      el.style.setProperty("--flee-y", Math.round(fy) + "px");
      el.style.setProperty("--flee-dir", String(runDir));
    });
  }

  function resetFleeCritters() {
    if (!dom.fleeLayer) return;
    dom.fleeLayer.classList.remove("is-active", "is-dragging");
    fleeCritters.forEach(function centerOne(el) {
      el.style.setProperty("--flee-x", "0px");
      el.style.setProperty("--flee-y", "0px");
      el.style.setProperty("--flee-dir", "1");
    });
  }

  /* =========================================================
     Plate Animals & Result Strip Rendering
     ========================================================= */
  function renderAnimalsOnPlate(items, randomizePlacement) {
    dom.animalSlots.forEach(function fillSlot(slotEl, idx) {
      if (!slotEl) return;
      const key = items[idx] || "bo";
      const spec = Animals.BY_KEY[key] || Animals.LIST[0];

      // Subtle organic jitter without ever overlapping neighbors
      if (randomizePlacement) {
        const ox = Math.round((Math.random() - 0.5) * 8);
        const oy = Math.round((Math.random() - 0.5) * 8);
        const tilt = ((Math.random() - 0.5) * 8).toFixed(1);
        slotEl.style.setProperty("--offset-x", ox + "px");
        slotEl.style.setProperty("--offset-y", oy + "px");
        slotEl.style.setProperty("--tilt", tilt + "deg");
      } else {
        slotEl.style.setProperty("--offset-x", "0px");
        slotEl.style.setProperty("--offset-y", "0px");
        slotEl.style.setProperty("--tilt", "0deg");
      }

      slotEl.innerHTML = "";
      const fig = document.createElement("div");
      fig.className = "animal-figure";

      const bang = document.createElement("span");
      bang.className = "busted-bang";
      bang.setAttribute("aria-hidden", "true");
      bang.textContent = "!";

      const shadow = document.createElement("div");
      shadow.className = "animal-shadow";
      shadow.setAttribute("aria-hidden", "true");

      const art = Animals.createAnimalElement(spec.key, { mode: "stage" });

      const tag = document.createElement("span");
      tag.className = "animal-tag";
      tag.textContent = spec.name;

      fig.appendChild(bang);
      fig.appendChild(shadow);
      fig.appendChild(art);
      fig.appendChild(tag);
      slotEl.appendChild(fig);
    });
  }

  function applyCornerScatterOrigin(exitDx, exitDy) {
    // Cluster real animals briefly at the corner where the bowl was pulled so they burst outward!
    const dist = Math.hypot(exitDx, exitDy);
    const ux = dist > 5 ? exitDx / dist : 0.72;
    const uy = dist > 5 ? exitDy / dist : -0.68;

    const plateRect = dom.plateBase.getBoundingClientRect();
    const cornerX = ux * Math.min(82, plateRect.width * 0.25);
    const cornerY = uy * Math.min(82, plateRect.width * 0.25);

    // Relative positions of the 3 slots from plate center (px)
    const slotBaseOffsets = [
      { x: 0, y: -plateRect.height * 0.21 },
      { x: -plateRect.width * 0.22, y: plateRect.height * 0.18 },
      { x: plateRect.width * 0.22, y: plateRect.height * 0.18 },
    ];

    dom.animalSlots.forEach(function setOrigin(slotEl, idx) {
      if (!slotEl) return;
      const base = slotBaseOffsets[idx] || { x: 0, y: 0 };
      const scatterX = Math.round(cornerX - base.x);
      const scatterY = Math.round(cornerY - base.y);
      slotEl.style.setProperty("--scatter-x", scatterX + "px");
      slotEl.style.setProperty("--scatter-y", scatterY + "px");
    });
  }

  function clearAnimalBeatClasses() {
    dom.animalsLayer.classList.remove("is-peeking", "is-just-revealed", "is-idle", "is-tam-co");
    dom.plateBase.classList.remove("is-tam-co-glow");
  }

  function renderResultStrip() {
    if (phase === "SHAKING") {
      dom.resultHeading.textContent = "Đang lắc bát...";
      dom.resultComboBadge.hidden = true;
      dom.resultCards.hidden = true;
      dom.resultPlaceholder.hidden = false;
      dom.resultPlaceholder.innerHTML =
        "🎲 Xào xào lạch cạch... Chuẩn bị tinh thần nặn bát nhé!";
      return;
    }

    if (phase === "COVERED") {
      dom.resultHeading.textContent = "Đang úp bát bí mật";
      dom.resultComboBadge.hidden = true;
      dom.resultCards.hidden = true;
      dom.resultPlaceholder.hidden = false;
      dom.resultPlaceholder.innerHTML =
        "❓ Giữ và kéo chiếc bát theo bất kỳ hướng nào để <strong>nặn bát</strong>, hoặc bấm <strong>Mở nhanh</strong>!";
      return;
    }

    if (phase === "READY" || historyState.totalRolls === 0) {
      dom.resultHeading.textContent = "Kết quả ván hiện tại";
      dom.resultComboBadge.hidden = true;
      dom.resultCards.hidden = true;
      dom.resultPlaceholder.hidden = false;
      dom.resultPlaceholder.innerHTML =
        "Chưa có ván nào được mở - hãy bấm <strong>Úp bát &amp; Lắc</strong> để khai xuân ván đầu tiên!";
      return;
    }

    // phase === "OPEN" with a completed roll
    const latestRoundNum = historyState.totalRolls;
    dom.resultHeading.textContent = "Kết quả ván #" + latestRoundNum;
    dom.resultPlaceholder.hidden = true;
    dom.resultCards.hidden = false;

    const combo = analyzeCombo(currentRoll);
    if (combo.kind === "triple") {
      dom.resultComboBadge.hidden = false;
      dom.resultComboBadge.className = "combo-badge combo-badge--triple";
      dom.resultComboBadge.textContent = "🔥 TAM CÔ! 3 × " + combo.name;
    } else if (combo.kind === "pair") {
      dom.resultComboBadge.hidden = false;
      dom.resultComboBadge.className = "combo-badge combo-badge--pair";
      dom.resultComboBadge.textContent = "✨ Cặp đôi! 2 × " + combo.name;
    } else {
      dom.resultComboBadge.hidden = true;
    }

    dom.resultCards.innerHTML = "";
    currentRoll.forEach(function renderCard(key) {
      const spec = Animals.BY_KEY[key];
      const card = document.createElement("div");
      card.className = "result-card";

      const art = Animals.createAnimalElement(spec.key, { mode: "mini" });
      const nameEl = document.createElement("div");
      nameEl.className = "result-card__name";
      nameEl.textContent = spec.name;

      const nickEl = document.createElement("div");
      nickEl.className = "result-card__nick";
      nickEl.textContent = spec.nickname;

      card.appendChild(art);
      card.appendChild(nameEl);
      card.appendChild(nickEl);
      dom.resultCards.appendChild(card);
    });
  }

  function updateControlsAndHint() {
    dom.shakeBtn.hidden = !(phase === "READY" || phase === "OPEN");
    dom.shakingBtn.hidden = phase !== "SHAKING";
    dom.quickOpenBtn.hidden = phase !== "COVERED";
    dom.reshakeBtn.hidden = phase !== "COVERED";

    if (phase === "READY") {
      dom.stageHint.innerHTML = "Bấm <strong>Úp bát &amp; Lắc</strong> để khai xuân ván mới!";
    } else if (phase === "SHAKING") {
      dom.stageHint.textContent = "Đang lắc bát mạnh tay... Chờ xíu nhé!";
    } else if (phase === "COVERED") {
      dom.stageHint.innerHTML =
        "Giữ và <strong>kéo bát 360° để nặn</strong>, hoặc bấm <strong>Mở nhanh</strong>!";
    } else {
      dom.stageHint.innerHTML =
        "Mở bát rồi! Bấm <strong>Úp bát &amp; Lắc</strong> để chiến ván tiếp theo!";
    }
  }

  function updateSoiCauBadge() {
    dom.soiCauCountBadge.textContent = String(historyState.totalRolls);
  }

  /* =========================================================
     Core Game Flow: Shake -> Covered -> Peek 360° -> Open
     ========================================================= */
  function startShake() {
    if (phase === "SHAKING") return;

    if (shakeTimerId) {
      clearTimeout(shakeTimerId);
      shakeTimerId = null;
    }
    if (revealBeatTimerId) {
      clearTimeout(revealBeatTimerId);
      revealBeatTimerId = null;
    }
    if (global.TetEffects) global.TetEffects.stopAll();

    phase = "SHAKING";
    rollCommitted = false;
    isDragging = false;
    activePointerId = null;

    dom.peekMeter.classList.remove("is-visible");
    dom.peekMeterFill.style.width = "0%";
    clearAnimalBeatClasses();
    resetFleeCritters();
    // Keep real animals 100% hidden until bowl is fully opened (>= 65%)
    dom.animalsLayer.classList.add("is-hidden-under-bowl");

    // Place lid over plate & run shake animation
    dom.bowlLid.style.transform = "";
    dom.bowlLid.classList.remove("is-open", "is-covered", "is-dragging");
    // Force reflow so re-shaking restarts CSS animation cleanly
    void dom.bowlLid.offsetWidth;
    dom.bowlLid.classList.add("is-shaking");

    updateControlsAndHint();
    renderResultStrip();

    if (global.TetAudio) {
      global.TetAudio.playBowlClose();
      global.TetAudio.playDiceShake();
    }

    // Generate next 3 random animals underneath the closed bowl
    currentRoll = [randomAnimalKey(), randomAnimalKey(), randomAnimalKey()];
    renderAnimalsOnPlate(currentRoll, true);

    const duration = prefersReducedMotion() ? 220 : SHAKE_DURATION_MS;
    shakeTimerId = setTimeout(function finishShake() {
      shakeTimerId = null;
      phase = "COVERED";
      dom.bowlLid.classList.remove("is-shaking", "is-open", "is-dragging");
      dom.bowlLid.classList.add("is-covered");
      dom.bowlLid.style.transform = "";
      updateControlsAndHint();
      renderResultStrip();
    }, duration);
  }

  function openBowl(exitDx, exitDy) {
    if (phase !== "COVERED") return;

    phase = "OPEN";
    isDragging = false;
    activePointerId = null;
    dom.peekMeter.classList.remove("is-visible");
    dom.peekMeterFill.style.width = "0%";

    // Compute clean fly-out vector along user's drag direction (or top-right default)
    let outX = 145;
    let outY = -115;
    if (typeof exitDx === "number" && typeof exitDy === "number") {
      const dist = Math.hypot(exitDx, exitDy);
      if (dist > 10) {
        const scale = 260 / dist;
        outX = Math.round(exitDx * scale);
        outY = Math.round(exitDy * scale);
      }
    }

    dom.bowlLid.classList.remove("is-covered", "is-dragging", "is-shaking");
    dom.bowlLid.classList.add("is-open");
    dom.bowlLid.style.transform =
      "translate3d(" + outX + "px, " + outY + "px, 0) scale(0.84) rotate(" + (outX >= 0 ? 15 : -15) + "deg)";

    // Hide fleeing shadows & burst the 3 real animals out from the dragged corner!
    resetFleeCritters();
    applyCornerScatterOrigin(outX, outY);
    dom.animalsLayer.classList.remove("is-hidden-under-bowl");

    // Record once in Soi Cau history
    if (!rollCommitted) {
      rollCommitted = true;
      recordRollInHistory(currentRoll);
    }

    const combo = analyzeCombo(currentRoll);

    // Beat 2: Scatter out from dragged corner with comic "!" + dizzy stars, then Beat 3 idle loop!
    clearAnimalBeatClasses();
    if (combo.kind === "triple") {
      dom.animalsLayer.classList.add("is-tam-co");
      dom.plateBase.classList.add("is-tam-co-glow");
    }

    if (prefersReducedMotion()) {
      dom.animalsLayer.classList.add("is-idle");
    } else {
      dom.animalsLayer.classList.add("is-just-revealed");
      if (revealBeatTimerId) clearTimeout(revealBeatTimerId);
      revealBeatTimerId = setTimeout(function transitionToIdle() {
        revealBeatTimerId = null;
        if (phase === "OPEN") {
          dom.animalsLayer.classList.remove("is-just-revealed");
          dom.animalsLayer.classList.add("is-idle");
        }
      }, REVEAL_BEAT_MS);
    }

    if (combo.kind === "triple") {
      if (global.TetAudio) global.TetAudio.playReveal();
      if (global.TetEffects) global.TetEffects.playOpenEnvelope();
    } else if (global.TetAudio) {
      global.TetAudio.playBowlOpen();
    }

    updateControlsAndHint();
    renderResultStrip();
  }

  /* =========================================================
     360° Free Drag ("Nặn Bát") Pointer Events
     ========================================================= */
  function handleBowlPointerDown(event) {
    if (phase !== "COVERED") return;
    if (event.button !== undefined && event.button !== 0) return;

    event.preventDefault();
    isDragging = true;
    activePointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    currentDx = 0;
    currentDy = 0;

    const plateRect = dom.plateBase.getBoundingClientRect();
    openThresholdPx = Math.max(120, Math.round(plateRect.width * OPEN_THRESHOLD_RATIO));

    dom.bowlLid.classList.add("is-dragging");
    dom.peekMeter.classList.add("is-visible");
    dom.peekMeterFill.style.width = "0%";

    try {
      dom.bowlLid.setPointerCapture(event.pointerId);
    } catch (_err) {
      // Ignore synthetic events
    }
  }

  function handleBowlPointerMove(event) {
    if (!isDragging || phase !== "COVERED") return;
    if (activePointerId !== null && event.pointerId !== activePointerId) return;

    event.preventDefault();
    const rawDx = event.clientX - dragStartX;
    const rawDy = event.clientY - dragStartY;
    const rawDist = Math.hypot(rawDx, rawDy);

    const maxVisualDist = openThresholdPx * 1.25;
    let dx = rawDx;
    let dy = rawDy;
    if (rawDist > maxVisualDist && rawDist > 0) {
      const clampScale = maxVisualDist / rawDist;
      dx = rawDx * clampScale;
      dy = rawDy * clampScale;
    }

    currentDx = dx;
    currentDy = dy;

    const rot = Math.max(-14, Math.min(14, dx * 0.06)).toFixed(2);
    dom.bowlLid.style.transform =
      "translate3d(" + Math.round(dx) + "px, " + Math.round(dy) + "px, 0) rotate(" + rot + "deg)";

    const ratio = Math.min(1, rawDist / openThresholdPx);
    dom.peekMeterFill.style.width = Math.round(ratio * 100) + "%";

    // Beat 1: Show 3 generic dark silhouettes frantically fleeing toward the retreating bowl rim!
    // Real animals remain 100% hidden until drag >= 65%.
    if (rawDist > 6) {
      dom.animalsLayer.classList.add("is-peeking");
      if (dom.fleeLayer) {
        dom.fleeLayer.classList.add("is-active", "is-dragging");
      }
      updateFleeCrittersPosition(dx, dy);
    } else {
      dom.animalsLayer.classList.remove("is-peeking");
      resetFleeCritters();
    }

    // Auto-open immediately when dragged past 65% threshold
    if (rawDist >= openThresholdPx) {
      try {
        dom.bowlLid.releasePointerCapture(event.pointerId);
      } catch (_err) {
        // Ignore
      }
      openBowl(dx, dy);
    }
  }

  function handleBowlPointerEnd(event) {
    if (!isDragging || phase !== "COVERED") return;
    if (activePointerId !== null && event.pointerId !== activePointerId) return;

    try {
      dom.bowlLid.releasePointerCapture(event.pointerId);
    } catch (_err) {
      // Ignore
    }

    const dist = Math.hypot(currentDx, currentDy);
    isDragging = false;
    activePointerId = null;

    if (dist >= openThresholdPx) {
      openBowl(currentDx, currentDy);
      return;
    }

    // Released below 65%: spring bowl smoothly back over plate & scurry shadows back under cover!
    dom.bowlLid.classList.remove("is-dragging");
    dom.bowlLid.style.transform = "";
    dom.animalsLayer.classList.remove("is-peeking");
    resetFleeCritters();
    dom.peekMeter.classList.remove("is-visible");
    dom.peekMeterFill.style.width = "0%";
    if (dist > 14 && global.TetAudio) {
      global.TetAudio.playBowlClose();
    }
  }

  function handleBowlKeydown(event) {
    if (phase !== "COVERED") return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openBowl(145, -115);
    }
  }

  /* =========================================================
     Soi Cau Modal Rendering & Actions
     ========================================================= */
  function computeSoiCauStats() {
    const counts = {};
    const lastSeenIdx = {};
    Animals.LIST.forEach(function init(item) {
      counts[item.key] = 0;
      lastSeenIdx[item.key] = Infinity; // rounds since last seen (0 = latest round)
    });

    const totalSlots = historyState.rounds.length * 3;

    historyState.rounds.forEach(function scanRound(round, rIdx) {
      round.items.forEach(function scanItem(key) {
        if (counts[key] !== undefined) {
          counts[key] += 1;
          if (lastSeenIdx[key] === Infinity) {
            lastSeenIdx[key] = rIdx;
          }
        }
      });
    });

    const countValues = Object.values(counts);
    const maxCount = Math.max.apply(null, countValues);
    const minCount = Math.min.apply(null, countValues);

    const maxAbsence = Math.max.apply(
      null,
      Object.values(lastSeenIdx).map(function cap(v) {
        return v === Infinity ? historyState.rounds.length + 1 : v;
      })
    );

    const enableTags = historyState.rounds.length >= 3 && maxCount > minCount;

    return Animals.LIST.map(function buildStat(item) {
      const count = counts[item.key];
      const pct = totalSlots > 0 ? Math.round((count / totalSlots) * 100) : 0;
      const absence =
        lastSeenIdx[item.key] === Infinity
          ? historyState.rounds.length + 1
          : lastSeenIdx[item.key];

      const isHot = enableTags && count === maxCount;
      const isCold = enableTags && !isHot && (count === 0 || absence === maxAbsence);

      return {
        spec: item,
        count: count,
        pct: pct,
        isHot: isHot,
        isCold: isCold,
      };
    });
  }

  function renderSoiCauModalContent() {
    const roundCount = historyState.rounds.length;
    dom.freqSubtitle.textContent =
      roundCount > 0 ? "Trong " + roundCount + " ván gần nhất" : "Chưa có dữ liệu";
    dom.soiTotalRounds.textContent = "Tổng đã lắc: " + historyState.totalRolls + " ván";
    dom.clearHistoryBtn.disabled = historyState.totalRolls === 0;

    // 1. 6-Animal Frequency Grid
    const stats = computeSoiCauStats();
    dom.freqGrid.innerHTML = "";
    stats.forEach(function renderFreqCard(st) {
      const card = document.createElement("div");
      card.className =
        "freq-card" +
        (st.isHot ? " freq-card--hot" : "") +
        (st.isCold ? " freq-card--cold" : "");

      const art = Animals.createAnimalElement(st.spec.key, { mode: "mini" });
      const name = document.createElement("div");
      name.className = "freq-card__name";
      name.textContent = st.spec.name;

      const meta = document.createElement("div");
      meta.className = "freq-card__meta";
      meta.textContent = st.count + " lần (" + st.pct + "%)";

      card.appendChild(art);
      card.appendChild(name);
      card.appendChild(meta);

      if (st.isHot) {
        const tag = document.createElement("span");
        tag.className = "freq-tag freq-tag--hot";
        tag.textContent = "🔥 Đang nóng";
        card.appendChild(tag);
      } else if (st.isCold) {
        const tag = document.createElement("span");
        tag.className = "freq-tag freq-tag--cold";
        tag.textContent = "❄️ Lâu chưa về";
        card.appendChild(tag);
      }

      dom.freqGrid.appendChild(card);
    });

    // 2. Last 20 Rounds List
    dom.historyList.innerHTML = "";
    if (roundCount === 0) {
      const empty = document.createElement("div");
      empty.className = "history-empty";
      empty.textContent = "Chưa có ván nào được ghi nhận - hãy úp bát lắc ván đầu tiên nhé!";
      dom.historyList.appendChild(empty);
      return;
    }

    historyState.rounds.forEach(function renderRow(round) {
      const row = document.createElement("div");
      row.className = "history-row";

      const num = document.createElement("span");
      num.className = "history-row__num";
      num.textContent = "#Ván " + round.roundNumber;

      const itemsWrap = document.createElement("div");
      itemsWrap.className = "history-row__items";

      round.items.forEach(function renderChip(key) {
        const spec = Animals.BY_KEY[key];
        const chip = document.createElement("span");
        chip.className = "history-chip";
        chip.appendChild(Animals.createAnimalElement(spec.key, { mode: "mini" }));
        const label = document.createElement("span");
        label.textContent = spec.name;
        chip.appendChild(label);
        itemsWrap.appendChild(chip);
      });

      row.appendChild(num);
      row.appendChild(itemsWrap);

      const combo = analyzeCombo(round.items);
      if (combo.kind === "triple") {
        const tag = document.createElement("span");
        tag.className = "combo-badge combo-badge--triple";
        tag.textContent = "🔥 Tam cô";
        row.appendChild(tag);
      } else if (combo.kind === "pair") {
        const tag = document.createElement("span");
        tag.className = "combo-badge combo-badge--pair";
        tag.textContent = "Cặp đôi";
        row.appendChild(tag);
      }

      dom.historyList.appendChild(row);
    });
  }

  function openSoiCauModal() {
    if (global.TetAudio) global.TetAudio.playClick();
    renderSoiCauModalContent();
    dom.soiCauModal.classList.add("is-open");
    dom.soiCauModal.setAttribute("aria-hidden", "false");
    dom.closeSoiCauBtn.focus();
  }

  function closeSoiCauModal() {
    dom.soiCauModal.classList.remove("is-open");
    dom.soiCauModal.setAttribute("aria-hidden", "true");
    dom.soiCauBtn.focus();
  }

  function openConfirmClearModal() {
    if (global.TetAudio) global.TetAudio.playClick();
    dom.confirmClearModal.classList.add("is-open");
    dom.confirmClearModal.setAttribute("aria-hidden", "false");
    dom.proceedClearBtn.focus();
  }

  function closeConfirmClearModal() {
    dom.confirmClearModal.classList.remove("is-open");
    dom.confirmClearModal.setAttribute("aria-hidden", "true");
  }

  function clearHistoryConfirmed() {
    if (global.TetAudio) global.TetAudio.playClick();
    historyState = createEmptyHistory();
    saveHistoryToStorage();
    updateSoiCauBadge();
    renderSoiCauModalContent();
    if (phase === "OPEN") {
      phase = "READY";
      clearAnimalBeatClasses();
      dom.animalsLayer.classList.add("is-idle");
      updateControlsAndHint();
      renderResultStrip();
    }
    closeConfirmClearModal();
    showToast("🗑 Đã xóa sạch lịch sử soi cầu!");
  }

  /* =========================================================
     Multi-Tab Sync
     ========================================================= */
  function handleStorageSync(event) {
    if (event.key !== STORAGE_KEY) return;
    const loaded = loadHistoryFromStorage();
    historyState = loaded.data;
    updateSoiCauBadge();
    if (dom.soiCauModal.classList.contains("is-open")) {
      renderSoiCauModalContent();
    }
    if (phase === "OPEN" && historyState.rounds.length > 0) {
      currentRoll = historyState.rounds[0].items.slice();
      renderAnimalsOnPlate(currentRoll, false);
      renderResultStrip();
    }
    showToast("🔄 Bảng Soi cầu vừa được đồng bộ từ tab khác.");
  }

  /* =========================================================
     Event Binding & Boot
     ========================================================= */
  function bindEvents() {
    if (global.TetAudio && dom.audioToggleBtn) {
      global.TetAudio.bindToggleButton(dom.audioToggleBtn);
    }

    dom.backHomeBtn.addEventListener("click", function onHome() {
      if (global.TetAudio) global.TetAudio.playClick();
    });

    dom.shakeBtn.addEventListener("click", startShake);
    dom.reshakeBtn.addEventListener("click", startShake);
    dom.quickOpenBtn.addEventListener("click", function onQuickOpen() {
      openBowl(145, -115);
    });

    dom.bowlLid.addEventListener("pointerdown", handleBowlPointerDown);
    dom.bowlLid.addEventListener("pointermove", handleBowlPointerMove);
    dom.bowlLid.addEventListener("pointerup", handleBowlPointerEnd);
    dom.bowlLid.addEventListener("pointercancel", handleBowlPointerEnd);
    dom.bowlLid.addEventListener("keydown", handleBowlKeydown);

    dom.soiCauBtn.addEventListener("click", openSoiCauModal);
    dom.closeSoiCauBtn.addEventListener("click", function onCloseSoi() {
      if (global.TetAudio) global.TetAudio.playClick();
      closeSoiCauModal();
    });
    dom.soiCauModal.addEventListener("click", function onSoiBackdrop(event) {
      if (event.target === dom.soiCauModal) closeSoiCauModal();
    });

    dom.clearHistoryBtn.addEventListener("click", openConfirmClearModal);
    dom.closeConfirmClearBtn.addEventListener("click", closeConfirmClearModal);
    dom.cancelClearBtn.addEventListener("click", function onCancelClear() {
      if (global.TetAudio) global.TetAudio.playClick();
      closeConfirmClearModal();
    });
    dom.confirmClearModal.addEventListener("click", function onConfirmBackdrop(event) {
      if (event.target === dom.confirmClearModal) closeConfirmClearModal();
    });
    dom.proceedClearBtn.addEventListener("click", clearHistoryConfirmed);

    document.addEventListener("keydown", function onEsc(event) {
      if (event.key !== "Escape") return;
      if (dom.confirmClearModal.classList.contains("is-open")) {
        closeConfirmClearModal();
        return;
      }
      if (dom.soiCauModal.classList.contains("is-open")) {
        closeSoiCauModal();
      }
    });

    global.addEventListener("storage", handleStorageSync);
  }

  function boot() {
    if (global.TetFestiveBg) {
      global.TetFestiveBg.init({ density: "light" });
    }

    const loaded = loadHistoryFromStorage();
    historyState = loaded.data;
    if (loaded.status === "corrupt") {
      saveHistoryToStorage();
      showToast("Dữ liệu soi cầu cũ không hợp lệ đã được làm mới an toàn.");
    }

    if (historyState.rounds.length > 0) {
      currentRoll = historyState.rounds[0].items.slice();
      phase = "OPEN";
    } else {
      currentRoll = ["bo", "cua", "ga"];
      phase = "READY";
    }

    initFleeCritters();
    renderAnimalsOnPlate(currentRoll, false);
    dom.animalsLayer.classList.add("is-idle");
    updateSoiCauBadge();
    updateControlsAndHint();
    renderResultStrip();
    bindEvents();
  }

  boot();
})(window);
