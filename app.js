(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});
  const { ALGORITHMS, ALGO_MAP, ArrayUtils, Sorters, BackgroundCanvas, StatsPanel, Visualizer, LearningPanel } =
    SortViz;

  const DEFAULT_ARRAY = [28, 14, 42, 9, 28, 36, 5, 21, 47, 17, 31, 11];

  function speedToDelayMs(speed, isReducedMotion) {
    // Speed 1 (slowest: 680ms) to 10 (fastest: 22ms)
    const delays = [680, 520, 390, 280, 195, 135, 92, 60, 38, 22];
    const base = delays[Math.max(0, Math.min(9, speed - 1))];
    return isReducedMotion ? Math.max(40, Math.round(base * 0.85)) : base;
  }

  function init() {
    const appRoot = document.getElementById("app-root");
    const bgCanvas = document.getElementById("bg-canvas");
    const themeToggleBtn = document.getElementById("theme-toggle-btn");
    const themeToggleIcon = document.getElementById("theme-toggle-icon");
    const themeToggleLabel = document.getElementById("theme-toggle-label");
    const motionToggleBtn = document.getElementById("motion-toggle-btn");
    const motionToggleLabel = document.getElementById("motion-toggle-label");

    const algoSelectorEl = document.getElementById("algo-selector");
    const selectedAlgoPill = document.getElementById("selected-algo-pill");

    const arrayInput = document.getElementById("array-input");
    const applyArrayBtn = document.getElementById("apply-array-btn");
    const arrayInputError = document.getElementById("array-input-error");

    const sizeSlider = document.getElementById("size-slider");
    const sizeValueEl = document.getElementById("size-value");
    const allowNegativesCheckbox = document.getElementById("allow-negatives-checkbox");
    const generateBtn = document.getElementById("generate-btn");

    const startBtn = document.getElementById("start-btn");
    const pauseBtn = document.getElementById("pause-btn");
    const pauseBtnLabel = document.getElementById("pause-btn-label");
    const stepBtn = document.getElementById("step-btn");
    const resetBtn = document.getElementById("reset-btn");

    const speedSlider = document.getElementById("speed-slider");
    const speedValueEl = document.getElementById("speed-value");
    const orderAscBtn = document.getElementById("order-asc-btn");
    const orderDescBtn = document.getElementById("order-desc-btn");

    const statsGridEl = document.getElementById("stats-grid");
    const stepCaptionEl = document.getElementById("step-caption");
    const heapBadgeEl = document.getElementById("heap-boundary-badge");
    const rangeBadgeEl = document.getElementById("range-badge");
    const sortedBannerEl = document.getElementById("sorted-banner");
    const barsStageEl = document.getElementById("bars-stage");
    const legendEl = document.getElementById("color-legend");
    const learningPanelEl = document.getElementById("learning-panel");

    const THEME_STORAGE_KEY = "sortviz-theme";

    function loadSavedTheme() {
      try {
        const saved = global.localStorage ? global.localStorage.getItem(THEME_STORAGE_KEY) : null;
        if (saved === "dark" || saved === "light") return saved;
      } catch (e) {}
      return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }

    function saveTheme(nextTheme) {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        }
      } catch (e) {}
    }

    const bgController = BackgroundCanvas.createBackgroundController(bgCanvas);
    let reducedMotion = bgController.isReducedMotion ? bgController.isReducedMotion() : false;

    const state = {
      theme: loadSavedTheme(),
      selectedAlgoId: "bubble",
      order: "asc",
      originalArray: DEFAULT_ARRAY.slice(),
      steps: [],
      stepIndex: -1,
      mode: "idle", // "idle" | "running" | "paused" | "completed"
      speed: Number(speedSlider.value) || 5,
      timerId: null,
      elapsedTimerId: null,
      runStartedAt: null,
      elapsedAccumulatedMs: 0,
      lastStepSource: "auto" // "auto" | "manual"
    };

    function syncThemeUI() {
      const isDark = state.theme === "dark";
      document.documentElement.setAttribute("data-theme", state.theme);
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      themeToggleIcon.textContent = isDark ? "☀️" : "🌙";
      themeToggleLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
      if (bgController.setTheme) {
        bgController.setTheme(state.theme);
      }
    }

    function syncMotionUI() {
      appRoot.classList.toggle("reduced-motion", reducedMotion);
      motionToggleBtn.setAttribute("aria-pressed", String(reducedMotion));
      motionToggleLabel.textContent = reducedMotion ? "Animations: Reduced" : "Animations: On";
    }

    function clearValidationMessage() {
      arrayInput.classList.remove("is-invalid");
      arrayInputError.textContent = "";
      arrayInputError.classList.remove("is-hint");
    }

    function showValidationError(message) {
      arrayInput.classList.add("is-invalid");
      arrayInputError.classList.remove("is-hint");
      arrayInputError.textContent = message;
    }

    let tabIndicatorEl = null;
    let hoveredTabBtn = null;
    let focusedTabBtn = null;

    function moveTabIndicatorTo(targetBtn) {
      if (!tabIndicatorEl || !targetBtn) return;
      const algo = ALGO_MAP[targetBtn.dataset.algoId];
      const left = targetBtn.offsetLeft;
      const top = targetBtn.offsetTop;
      const width = targetBtn.offsetWidth;
      const height = targetBtn.offsetHeight;
      if (width <= 0 || height <= 0) return;

      tabIndicatorEl.style.width = `${width}px`;
      tabIndicatorEl.style.height = `${height}px`;
      tabIndicatorEl.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      if (algo) {
        tabIndicatorEl.style.setProperty("--indicator-border", algo.colors.strong);
        tabIndicatorEl.style.setProperty("--indicator-glow", `${algo.colors.border}66`);
      }
      tabIndicatorEl.classList.add("is-visible");
    }

    function syncTabIndicator() {
      const target =
        hoveredTabBtn ||
        focusedTabBtn ||
        algoSelectorEl.querySelector(`.algo-btn[data-algo-id="${state.selectedAlgoId}"]`);
      moveTabIndicatorTo(target);
    }

    function renderAlgorithmButtons() {
      const buttonsHtml = ALGORITHMS.map((algo) => {
        const isSelected = algo.id === state.selectedAlgoId;
        const styleVars = [
          `--btn-accent: ${algo.colors.accent}`,
          `--btn-accent-soft: ${algo.colors.soft}`,
          `--btn-accent-border: ${algo.colors.border}`,
          `--btn-accent-strong: ${algo.colors.strong}`,
          `--btn-accent-ink: ${algo.colors.ink}`,
          `--btn-accent-glow: ${algo.colors.border}59`
        ].join("; ");

        return `
          <button
            type="button"
            class="algo-btn ${isSelected ? "is-selected" : ""}"
            role="radio"
            aria-checked="${isSelected}"
            data-algo-id="${algo.id}"
            style="${styleVars}"
          >
            <span class="algo-swatch" aria-hidden="true"></span>
            <span>${algo.name}</span>
          </button>
        `;
      }).join("");

      algoSelectorEl.innerHTML = `<div id="algo-tab-indicator" class="algo-tab-indicator" aria-hidden="true"></div>${buttonsHtml}`;
      tabIndicatorEl = document.getElementById("algo-tab-indicator");
    }

    function getCurrentElapsedMs() {
      if (state.runStartedAt !== null) {
        return state.elapsedAccumulatedMs + (performance.now() - state.runStartedAt);
      }
      return state.elapsedAccumulatedMs;
    }

    function getStatusLabel() {
      if (state.mode === "running") return "Sorting...";
      if (state.mode === "paused") {
        return state.lastStepSource === "manual" ? "Stepping" : "Paused";
      }
      if (state.mode === "completed") return "Sorted!";
      return "Ready";
    }

    function getCurrentStepSnapshot() {
      if (state.stepIndex >= 0 && state.stepIndex < state.steps.length) {
        return state.steps[state.stepIndex];
      }
      return {
        array: state.originalArray.slice(),
        comparing: [],
        swapping: [],
        writing: [],
        pivot: null,
        heapEnd: null,
        heapRoot: null,
        range: null,
        sorted: [],
        message: "Ready to sort. Press Start or Step Forward.",
        comparisons: 0,
        swaps: 0,
        writes: 0
      };
    }

    function updateControlStates() {
      const isRunning = state.mode === "running";
      const isPaused = state.mode === "paused";
      const isCompleted = state.mode === "completed";
      const isBusy = isRunning || isPaused;

      // Algorithm selection & array modifications locked while actively sorting or paused mid-run
      const algoButtons = algoSelectorEl.querySelectorAll(".algo-btn");
      algoButtons.forEach((btn) => {
        btn.disabled = isBusy;
      });

      arrayInput.disabled = isBusy;
      applyArrayBtn.disabled = isBusy;
      sizeSlider.disabled = isBusy;
      allowNegativesCheckbox.disabled = isBusy;
      generateBtn.disabled = isBusy;
      orderAscBtn.disabled = isBusy;
      orderDescBtn.disabled = isBusy;

      // Playback controls
      startBtn.disabled = isBusy || isCompleted;
      pauseBtn.disabled = !isBusy;
      pauseBtnLabel.textContent = isPaused ? "Resume" : "Pause";
      pauseBtn.setAttribute("aria-pressed", String(isPaused));
      stepBtn.disabled = isRunning || isCompleted;
      resetBtn.disabled = state.mode === "idle";

      sortedBannerEl.classList.toggle("is-hidden", !isCompleted);
    }

    function renderAll() {
      const algo = ALGO_MAP[state.selectedAlgoId];
      appRoot.setAttribute("data-algo", algo.id);
      selectedAlgoPill.textContent = `${algo.name} • ${algo.pastelName}`;

      const algoButtons = algoSelectorEl.querySelectorAll(".algo-btn");
      algoButtons.forEach((btn) => {
        const active = btn.dataset.algoId === state.selectedAlgoId;
        btn.classList.toggle("is-selected", active);
        btn.setAttribute("aria-checked", String(active));
      });

      orderAscBtn.classList.toggle("is-active", state.order === "asc");
      orderAscBtn.setAttribute("aria-checked", String(state.order === "asc"));
      orderDescBtn.classList.toggle("is-active", state.order === "desc");
      orderDescBtn.setAttribute("aria-checked", String(state.order === "desc"));

      const step = getCurrentStepSnapshot();

      Visualizer.renderBars(barsStageEl, step, {
        captionEl: stepCaptionEl,
        heapBadgeEl: heapBadgeEl,
        rangeBadgeEl: rangeBadgeEl
      });

      StatsPanel.renderStats(statsGridEl, {
        algorithmName: algo.name,
        status: getStatusLabel(),
        comparisons: step.comparisons,
        swaps: step.swaps,
        writes: step.writes,
        elapsedMs: getCurrentElapsedMs()
      });

      LearningPanel.renderLearningPanel(learningPanelEl, algo);
      updateControlStates();
      syncTabIndicator();
    }

    function stopTimers() {
      if (state.timerId !== null) {
        global.clearTimeout(state.timerId);
        state.timerId = null;
      }
      if (state.elapsedTimerId !== null) {
        global.clearInterval(state.elapsedTimerId);
        state.elapsedTimerId = null;
      }
      if (state.runStartedAt !== null) {
        state.elapsedAccumulatedMs += performance.now() - state.runStartedAt;
        state.runStartedAt = null;
      }
    }

    function prepareStepsIfNeeded() {
      if (state.steps.length > 0 && state.stepIndex >= 0) {
        return true;
      }
      const compat = ArrayUtils.checkAlgorithmCompatibility(state.selectedAlgoId, state.originalArray);
      if (!compat.ok) {
        showValidationError(compat.error);
        return false;
      }
      clearValidationMessage();
      state.steps = Sorters.generateSteps(state.selectedAlgoId, state.originalArray, state.order);
      state.stepIndex = -1;
      return true;
    }

    function finishSorting() {
      stopTimers();
      state.mode = "completed";
      renderAll();
    }

    function scheduleNextAutoStep() {
      if (state.mode !== "running") return;
      const delay = speedToDelayMs(state.speed, reducedMotion);
      state.timerId = global.setTimeout(() => {
        if (state.mode !== "running") return;
        state.stepIndex += 1;
        if (state.stepIndex >= state.steps.length - 1) {
          state.stepIndex = state.steps.length - 1;
          finishSorting();
          return;
        }
        renderAll();
        scheduleNextAutoStep();
      }, delay);
    }

    function startElapsedTicker() {
      if (state.elapsedTimerId !== null) {
        global.clearInterval(state.elapsedTimerId);
      }
      state.elapsedTimerId = global.setInterval(() => {
        if (state.mode !== "running") return;
        const step = getCurrentStepSnapshot();
        const algo = ALGO_MAP[state.selectedAlgoId];
        StatsPanel.renderStats(statsGridEl, {
          algorithmName: algo.name,
          status: getStatusLabel(),
          comparisons: step.comparisons,
          swaps: step.swaps,
          writes: step.writes,
          elapsedMs: getCurrentElapsedMs()
        });
      }, 60);
    }

    function handleStart() {
      if (state.mode !== "idle") return;
      if (!prepareStepsIfNeeded()) return;

      state.mode = "running";
      state.lastStepSource = "auto";
      state.elapsedAccumulatedMs = 0;
      state.runStartedAt = performance.now();

      // Advance immediately to step 0 so visual feedback is instant
      state.stepIndex = 0;
      if (state.stepIndex >= state.steps.length - 1) {
        finishSorting();
        return;
      }

      renderAll();
      startElapsedTicker();
      scheduleNextAutoStep();
    }

    function handlePauseOrResume() {
      if (state.mode === "running") {
        stopTimers();
        state.mode = "paused";
        state.lastStepSource = "auto";
        renderAll();
      } else if (state.mode === "paused") {
        state.mode = "running";
        state.lastStepSource = "auto";
        state.runStartedAt = performance.now();
        renderAll();
        startElapsedTicker();
        scheduleNextAutoStep();
      }
    }

    function handleStepForward() {
      if (state.mode === "running" || state.mode === "completed") return;
      if (state.mode === "idle") {
        if (!prepareStepsIfNeeded()) return;
        state.elapsedAccumulatedMs = 0;
      }

      state.mode = "paused";
      state.lastStepSource = "manual";
      state.stepIndex += 1;

      if (state.stepIndex >= state.steps.length - 1) {
        state.stepIndex = state.steps.length - 1;
        finishSorting();
        return;
      }

      renderAll();
    }

    function resetToIdle() {
      stopTimers();
      state.steps = [];
      state.stepIndex = -1;
      state.mode = "idle";
      state.elapsedAccumulatedMs = 0;
      state.runStartedAt = null;
      state.lastStepSource = "auto";
      renderAll();
    }

    function setArrayValues(newValues) {
      state.originalArray = newValues.slice();
      arrayInput.value = ArrayUtils.formatArrayString(newValues);
      sizeSlider.value = String(Math.max(5, Math.min(60, newValues.length)));
      sizeValueEl.textContent = sizeSlider.value;
      clearValidationMessage();
      resetToIdle();
    }

    // Event Listeners
    function selectAlgorithmById(newAlgoId) {
      if (!ALGO_MAP[newAlgoId] || newAlgoId === state.selectedAlgoId) return;
      state.selectedAlgoId = newAlgoId;
      clearValidationMessage();
      if (state.mode === "completed") {
        resetToIdle();
      } else {
        renderAll();
      }
    }

    algoSelectorEl.addEventListener("click", (event) => {
      const btn = event.target.closest(".algo-btn");
      if (!btn || btn.disabled) return;
      hoveredTabBtn = null;
      selectAlgorithmById(btn.dataset.algoId);
    });

    algoSelectorEl.addEventListener("pointerover", (event) => {
      const btn = event.target.closest(".algo-btn");
      if (!btn || btn.disabled) return;
      if (event.pointerType === "mouse") {
        hoveredTabBtn = btn;
        syncTabIndicator();
      }
    });

    algoSelectorEl.addEventListener("pointerdown", (event) => {
      const btn = event.target.closest(".algo-btn");
      if (!btn || btn.disabled) return;
      moveTabIndicatorTo(btn);
    });

    algoSelectorEl.addEventListener("mouseleave", () => {
      hoveredTabBtn = null;
      syncTabIndicator();
    });

    algoSelectorEl.addEventListener("focusin", (event) => {
      const btn = event.target.closest(".algo-btn");
      if (!btn) return;
      focusedTabBtn = btn;
      syncTabIndicator();
    });

    algoSelectorEl.addEventListener("focusout", (event) => {
      if (!algoSelectorEl.contains(event.relatedTarget)) {
        focusedTabBtn = null;
        syncTabIndicator();
      }
    });

    algoSelectorEl.addEventListener("keydown", (event) => {
      const buttons = Array.from(algoSelectorEl.querySelectorAll(".algo-btn"));
      const currentIdx = buttons.indexOf(document.activeElement);
      if (currentIdx === -1) return;

      let nextIdx = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        nextIdx = (currentIdx + 1) % buttons.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        nextIdx = (currentIdx - 1 + buttons.length) % buttons.length;
      } else if (event.key === "Home") {
        nextIdx = 0;
      } else if (event.key === "End") {
        nextIdx = buttons.length - 1;
      }

      if (nextIdx !== -1) {
        event.preventDefault();
        const nextBtn = buttons[nextIdx];
        nextBtn.focus();
        if (!nextBtn.disabled) {
          selectAlgorithmById(nextBtn.dataset.algoId);
        }
      }
    });

    applyArrayBtn.addEventListener("click", () => {
      if (state.mode === "running" || state.mode === "paused") return;
      const parsed = ArrayUtils.parseIntegerListInput(arrayInput.value);
      if (!parsed.ok) {
        showValidationError(parsed.error);
        return;
      }
      const compat = ArrayUtils.checkAlgorithmCompatibility(state.selectedAlgoId, parsed.values);
      if (!compat.ok) {
        showValidationError(compat.error);
        return;
      }
      setArrayValues(parsed.values);
    });

    arrayInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        applyArrayBtn.click();
      }
    });

    arrayInput.addEventListener("input", () => {
      if (arrayInput.classList.contains("is-invalid")) {
        clearValidationMessage();
      }
    });

    sizeSlider.addEventListener("input", () => {
      sizeValueEl.textContent = sizeSlider.value;
    });

    generateBtn.addEventListener("click", () => {
      if (state.mode === "running" || state.mode === "paused") return;
      const size = Number(sizeSlider.value) || 16;
      const allowNegatives = allowNegativesCheckbox.checked;
      const randomArr = ArrayUtils.generateRandomArray(size, allowNegatives);
      setArrayValues(randomArr);
    });

    startBtn.addEventListener("click", handleStart);
    pauseBtn.addEventListener("click", handlePauseOrResume);
    stepBtn.addEventListener("click", handleStepForward);
    resetBtn.addEventListener("click", () => {
      clearValidationMessage();
      resetToIdle();
    });

    speedSlider.addEventListener("input", () => {
      state.speed = Number(speedSlider.value) || 5;
      speedValueEl.textContent = `${state.speed}×`;
      if (state.mode === "running") {
        if (state.timerId !== null) {
          global.clearTimeout(state.timerId);
          state.timerId = null;
        }
        scheduleNextAutoStep();
      }
    });

    function handleOrderChange(newOrder) {
      if (state.mode === "running" || state.mode === "paused") return;
      if (state.order === newOrder) return;
      state.order = newOrder;
      if (state.mode === "completed") {
        resetToIdle();
      } else {
        renderAll();
      }
    }

    orderAscBtn.addEventListener("click", () => handleOrderChange("asc"));
    orderDescBtn.addEventListener("click", () => handleOrderChange("desc"));

    themeToggleBtn.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveTheme(state.theme);
      syncThemeUI();
    });

    motionToggleBtn.addEventListener("click", () => {
      reducedMotion = !reducedMotion;
      bgController.setReducedMotion(reducedMotion);
      syncMotionUI();
    });

    global.addEventListener("resize", () => {
      const step = getCurrentStepSnapshot();
      Visualizer.renderBars(barsStageEl, step, {
        captionEl: stepCaptionEl,
        heapBadgeEl: heapBadgeEl,
        rangeBadgeEl: rangeBadgeEl
      });
      syncTabIndicator();
    });

    // Initial render
    syncThemeUI();
    syncMotionUI();
    renderAlgorithmButtons();
    Visualizer.renderLegend(legendEl);
    arrayInput.value = ArrayUtils.formatArrayString(state.originalArray);
    sizeSlider.value = String(state.originalArray.length);
    sizeValueEl.textContent = String(state.originalArray.length);
    speedValueEl.textContent = `${state.speed}×`;
    renderAll();
    global.requestAnimationFrame(syncTabIndicator);
    global.addEventListener("load", syncTabIndicator);
    if (global.ResizeObserver) {
      const tabResizeObserver = new global.ResizeObserver(() => {
        syncTabIndicator();
      });
      tabResizeObserver.observe(algoSelectorEl);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
