(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});

  function renderLearningPanel(container, algo) {
    if (!container || !algo) return;

    container.innerHTML = `
      <div class="learning-header">
        <div>
          <h2 id="learning-heading" class="learning-title">${algo.name}</h2>
        </div>
        <span class="learning-category">${algo.category}</span>
      </div>

      <p class="learning-description">${algo.explanation}</p>

      <div class="complexity-grid" aria-label="Time and space complexity">
        <div class="complexity-card">
          <span class="complexity-label">Best Time</span>
          <span class="complexity-value">${algo.complexity.best}</span>
        </div>
        <div class="complexity-card">
          <span class="complexity-label">Average Time</span>
          <span class="complexity-value">${algo.complexity.average}</span>
        </div>
        <div class="complexity-card">
          <span class="complexity-label">Worst Time</span>
          <span class="complexity-value">${algo.complexity.worst}</span>
        </div>
        <div class="complexity-card">
          <span class="complexity-label">Space Complexity</span>
          <span class="complexity-value">${algo.complexity.space}</span>
        </div>
      </div>

      <div class="traits-row" aria-label="Algorithm properties">
        <span class="trait-pill ${algo.stable ? "is-yes" : "is-no"}">
          ${algo.stable ? "✓ Stable" : "✕ Unstable"}
        </span>
        <span class="trait-pill ${algo.inPlace ? "is-yes" : "is-no"}">
          ${algo.inPlace ? "✓ In-Place" : "✕ Out-of-Place"}
        </span>
      </div>

      <div class="learning-note">
        <strong>Good to know:</strong> ${algo.note}
      </div>
    `;
  }

  SortViz.LearningPanel = {
    renderLearningPanel
  };
})(window);
