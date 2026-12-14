/**
 * TetEffects - Safe wrapper around self-hosted canvas-confetti.
 * Handles celebration bursts, summary fireworks, prefers-reduced-motion,
 * tab visibility pausing, and zero-failure fallback when library is absent.
 */
(function initTetEffects(global) {
  "use strict";

  const TET_COLORS = ["#FFD15C", "#F5A623", "#D9262E", "#FF6B8B", "#FFF6E5"];
  let confettiCanvas = null;
  let confettiRunner = null;
  let fireworksTimer = null;
  let activeTimeouts = [];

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

  function getRunner() {
    if (typeof global.confetti !== "function") return null;
    if (confettiRunner) return confettiRunner;

    try {
      confettiCanvas = document.getElementById("tet-effects-canvas");
      if (!confettiCanvas) {
        confettiCanvas = document.createElement("canvas");
        confettiCanvas.id = "tet-effects-canvas";
        confettiCanvas.setAttribute("aria-hidden", "true");
        Object.assign(confettiCanvas.style, {
          position: "fixed",
          inset: "0",
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: "260",
        });
        document.body.appendChild(confettiCanvas);
      }

      confettiRunner = global.confetti.create(confettiCanvas, {
        resize: true,
        useWorker: false,
      });
      return confettiRunner;
    } catch (_err) {
      return null;
    }
  }

  function safeFire(options) {
    if (prefersReducedMotion() || document.hidden) return;
    const runner = getRunner();
    if (!runner) return;
    try {
      runner(
        Object.assign(
          {
            colors: TET_COLORS,
            disableForReducedMotion: true,
          },
          options
        )
      );
    } catch (_err) {
      // Visual effects must never disrupt game logic
    }
  }

  function stopAll() {
    if (fireworksTimer) {
      clearInterval(fireworksTimer);
      fireworksTimer = null;
    }
    activeTimeouts.forEach(function clearOne(id) {
      clearTimeout(id);
    });
    activeTimeouts = [];

    if (confettiRunner && typeof confettiRunner.reset === "function") {
      try {
        confettiRunner.reset();
      } catch (_err) {
        // Ignore
      }
    }
  }

  function playOpenEnvelope() {
    if (prefersReducedMotion() || document.hidden) return;
    // Cancel any leftover summary fireworks so only one celebration plays
    if (fireworksTimer) {
      clearInterval(fireworksTimer);
      fireworksTimer = null;
    }

    safeFire({
      particleCount: 72,
      spread: 78,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.56 },
      scalar: 1.05,
    });

    const t1 = setTimeout(function secondBurst() {
      safeFire({
        particleCount: 36,
        angle: 60,
        spread: 58,
        startVelocity: 38,
        origin: { x: 0.16, y: 0.68 },
      });
      safeFire({
        particleCount: 36,
        angle: 120,
        spread: 58,
        startVelocity: 38,
        origin: { x: 0.84, y: 0.68 },
      });
    }, 180);

    activeTimeouts.push(t1);
  }

  function playSummaryFireworks() {
    stopAll();
    if (prefersReducedMotion() || document.hidden) return;

    let rounds = 0;
    const maxRounds = 7;

    function launchBurst() {
      if (document.hidden || prefersReducedMotion()) {
        stopAll();
        return;
      }
      rounds += 1;
      safeFire({
        particleCount: 46,
        spread: 360,
        startVelocity: 28,
        ticks: 68,
        gravity: 0.72,
        scalar: 0.95,
        origin: {
          x: 0.18 + Math.random() * 0.64,
          y: 0.18 + Math.random() * 0.36,
        },
      });
      if (rounds >= maxRounds && fireworksTimer) {
        clearInterval(fireworksTimer);
        fireworksTimer = null;
      }
    }

    launchBurst();
    fireworksTimer = setInterval(launchBurst, 620);
  }

  document.addEventListener("visibilitychange", function handleVisibility() {
    if (document.hidden) {
      stopAll();
    }
  });

  global.TetEffects = {
    playOpenEnvelope: playOpenEnvelope,
    playSummaryFireworks: playSummaryFireworks,
    stopAll: stopAll,
  };
})(window);
