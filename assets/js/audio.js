/**
 * TetAudio - Lightweight Web Audio API sound synthesizer for Tet Mini Games.
 * Zero external audio files, respects browser autoplay policies, persists mute toggle.
 */
(function initTetAudio(global) {
  "use strict";

  const STORAGE_KEY = "tet_mini_games_audio_enabled_v1";
  let audioCtx = null;
  let enabled = loadEnabledState();
  let lastRustleAt = 0;
  const boundButtons = new Set();

  function loadEnabledState() {
    try {
      const saved = global.localStorage.getItem(STORAGE_KEY);
      if (saved === "false") return false;
      return true;
    } catch (_err) {
      return true;
    }
  }

  function saveEnabledState(value) {
    try {
      global.localStorage.setItem(STORAGE_KEY, value ? "true" : "false");
    } catch (_err) {
      // Ignore storage quota or private mode errors
    }
  }

  function ensureContext() {
    if (!enabled) return null;
    try {
      const AudioContextCtor = global.AudioContext || global.webkitAudioContext;
      if (!AudioContextCtor) return null;
      if (!audioCtx) {
        audioCtx = new AudioContextCtor();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(function noop() {});
      }
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function playTone(freq, startOffset, duration, type, volume) {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume || 0.12, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_err) {
      // Audio playback must never break game flow
    }
  }

  function playClick() {
    playTone(540, 0, 0.075, "triangle", 0.1);
    playTone(760, 0.02, 0.06, "sine", 0.07);
  }

  function playRustle(progressRatio) {
    const nowMs = Date.now();
    if (nowMs - lastRustleAt < 95) return;
    lastRustleAt = nowMs;

    const ctx = ensureContext();
    if (!ctx) return;

    try {
      const sampleCount = Math.floor(ctx.sampleRate * 0.045);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      const ratio = Math.max(0, Math.min(1, Number(progressRatio) || 0));
      filter.frequency.value = 1400 + ratio * 1500;
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.value = 0.06 + ratio * 0.04;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    } catch (_err) {
      // Ignore audio errors
    }
  }

  function playReveal() {
    // Joyful Vietnamese pentatonic chime arpeggio (C5 D5 E5 G5 A5 C6)
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    notes.forEach(function scheduleNote(freq, idx) {
      playTone(freq, idx * 0.065, 0.34, "triangle", 0.13);
      playTone(freq * 2, idx * 0.065 + 0.01, 0.2, "sine", 0.045);
    });
  }

  function playThanks() {
    playTone(587.33, 0, 0.14, "sine", 0.11);
    playTone(880.0, 0.075, 0.22, "triangle", 0.12);
  }

  function playFanfare() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach(function scheduleChord(freq, idx) {
      playTone(freq, idx * 0.08, 0.55, "triangle", 0.12);
    });
    playTone(1318.51, 0.34, 0.65, "sine", 0.11);
  }

  function playError() {
    playTone(260, 0, 0.12, "sawtooth", 0.06);
    playTone(210, 0.09, 0.14, "sawtooth", 0.05);
  }

  function playBowlClose() {
    // Crisp ceramic lid thud
    playTone(210, 0, 0.09, "triangle", 0.14);
    playTone(135, 0.02, 0.11, "sine", 0.12);
    playTone(620, 0, 0.04, "sine", 0.05);
  }

  function playDiceShake() {
    // Rhythmic ceramic clacks simulating lively creatures/pieces rattling inside the bowl
    const ctx = ensureContext();
    if (!ctx) return;
    const clacks = [0, 0.11, 0.21, 0.34, 0.45, 0.56, 0.69, 0.81, 0.92];
    clacks.forEach(function scheduleClack(offset, idx) {
      const baseFreq = 720 + ((idx * 173) % 420);
      playTone(baseFreq, offset, 0.045, "triangle", 0.085);
      playTone(baseFreq * 1.48, offset + 0.012, 0.032, "sine", 0.055);
    });
  }

  function playBowlOpen() {
    // Bright upward lift-off chime
    playTone(440, 0, 0.11, "triangle", 0.11);
    playTone(659.25, 0.05, 0.16, "triangle", 0.12);
    playTone(880, 0.11, 0.22, "sine", 0.09);
  }

  function updateButtonUI(btn) {
    if (!btn) return;
    btn.setAttribute("aria-pressed", enabled ? "true" : "false");
    btn.setAttribute("aria-label", enabled ? "Tắt âm thanh" : "Bật âm thanh");
    const iconSpan = btn.querySelector("[data-audio-icon]");
    const textSpan = btn.querySelector("[data-audio-label]");
    if (iconSpan) iconSpan.textContent = enabled ? "🔊" : "🔇";
    if (textSpan) textSpan.textContent = enabled ? "Âm thanh: Bật" : "Âm thanh: Tắt";
  }

  function updateAllButtons() {
    boundButtons.forEach(updateButtonUI);
  }

  function setEnabled(nextState) {
    enabled = Boolean(nextState);
    saveEnabledState(enabled);
    updateAllButtons();
  }

  function toggle() {
    setEnabled(!enabled);
    if (enabled) {
      playClick();
    }
    return enabled;
  }

  function bindToggleButton(btn) {
    if (!btn) return;
    boundButtons.add(btn);
    updateButtonUI(btn);
    btn.addEventListener("click", function handleToggle() {
      toggle();
    });
  }

  // Sync mute state across open tabs
  global.addEventListener("storage", function handleStorage(event) {
    if (event.key === STORAGE_KEY) {
      enabled = event.newValue !== "false";
      updateAllButtons();
    }
  });

  global.TetAudio = {
    isEnabled: function isEnabled() {
      return enabled;
    },
    setEnabled: setEnabled,
    toggle: toggle,
    bindToggleButton: bindToggleButton,
    playClick: playClick,
    playRustle: playRustle,
    playReveal: playReveal,
    playThanks: playThanks,
    playFanfare: playFanfare,
    playError: playError,
    playBowlClose: playBowlClose,
    playDiceShake: playDiceShake,
    playBowlOpen: playBowlOpen,
  };
})(window);
