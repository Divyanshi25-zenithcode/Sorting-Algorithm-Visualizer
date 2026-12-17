(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});

  function formatElapsed(ms) {
    if (!ms || ms < 0) return "0.00 s";
    if (ms < 1000) return `${Math.round(ms)} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  }

  function renderStats(container, stats) {
    if (!container) return;

    const statusClassMap = {
      Ready: "status-ready",
      "Sorting...": "status-sorting",
      Paused: "status-paused",
      Stepping: "status-stepping",
      "Sorted!": "status-sorted"
    };

    const statusClass = statusClassMap[stats.status] || "status-ready";

    const items = [
      { label: "Algorithm", value: stats.algorithmName, accent: true },
      { label: "Status", value: stats.status, valueClass: statusClass },
      { label: "Comparisons", value: String(stats.comparisons) },
      { label: "Swaps", value: String(stats.swaps) },
      { label: "Writes / Moves", value: String(stats.writes) },
      { label: "Elapsed Time", value: formatElapsed(stats.elapsedMs) }
    ];

    container.innerHTML = items
      .map(
        (item) => `
        <div class="stat-card ${item.accent ? "is-accent" : ""}">
          <span class="stat-label">${item.label}</span>
          <span class="stat-value ${item.valueClass || ""}">${item.value}</span>
        </div>
      `
      )
      .join("");
  }

  SortViz.StatsPanel = {
    renderStats,
    formatElapsed
  };
})(window);
