(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});

  const LEGEND_ITEMS = [
    { swatchClass: "swatch-default", label: "Unsorted (Algorithm Accent)" },
    { swatchClass: "swatch-comparing", label: "Comparing" },
    { swatchClass: "swatch-swapping", label: "Swapping" },
    { swatchClass: "swatch-writing", label: "Writing / Merging" },
    { swatchClass: "swatch-pivot", label: "Pivot (Quick Sort)" },
    { swatchClass: "swatch-root", label: "Active Root (Heap Sort)" },
    { swatchClass: "swatch-outside-heap", label: "Heap Boundary / Outside Heap" },
    { swatchClass: "swatch-sorted", label: "Sorted / Completed" }
  ];

  function renderLegend(listEl) {
    if (!listEl) return;
    listEl.innerHTML = LEGEND_ITEMS.map(
      (item) => `
      <li class="legend-item">
        <span class="legend-swatch ${item.swatchClass}" aria-hidden="true"></span>
        <span>${item.label}</span>
      </li>
    `
    ).join("");
  }

  function renderBars(stageEl, stepData, options) {
    if (!stageEl || !stepData || !stepData.array) return;

    const arr = stepData.array;
    const n = arr.length;
    const comparingSet = new Set(stepData.comparing || []);
    const swappingSet = new Set(stepData.swapping || []);
    const writingSet = new Set(stepData.writing || []);
    const sortedSet = new Set(stepData.sorted || []);
    const pivotIdx = typeof stepData.pivot === "number" ? stepData.pivot : null;
    const heapRootIdx = typeof stepData.heapRoot === "number" ? stepData.heapRoot : null;
    const heapEndIdx = typeof stepData.heapEnd === "number" ? stepData.heapEnd : null;
    const activeRange = stepData.range || null;

    const minVal = Math.min(...arr, 0);
    const maxVal = Math.max(...arr, 0);
    const hasNegatives = arr.some((v) => v < 0);

    stageEl.classList.toggle("has-negatives", hasNegatives);
    stageEl.classList.toggle("is-medium", n > 20 && n <= 36);
    stageEl.classList.toggle("is-dense", n > 36);
    stageEl.classList.toggle("is-very-dense", n > 48);

    const stageHeight = stageEl.clientHeight || 270;
    const usableHeight = Math.max(120, stageHeight - 28);

    let html = "";

    if (hasNegatives) {
      const span = Math.max(1, maxVal - minVal);
      const zeroFromBottomPct = ((0 - minVal) / span) * 100;
      html += `
        <div class="zero-axis" style="bottom: ${zeroFromBottomPct.toFixed(2)}%;">
          <span class="zero-axis-label">0</span>
        </div>
      `;

      for (let i = 0; i < n; i++) {
        const val = arr[i];
        const stateInfo = resolveBarState(i, {
          comparingSet,
          swappingSet,
          writingSet,
          sortedSet,
          pivotIdx,
          heapRootIdx,
          heapEndIdx
        });
        const inRange = activeRange && i >= activeRange[0] && i <= activeRange[1];
        const isHeapBoundary = heapEndIdx !== null && i === heapEndIdx && i < n - 1;

        const barHeightPct =
          val === 0 ? 2.5 : Math.max(4, (Math.abs(val) / span) * 100);
        const barPx = (barHeightPct / 100) * usableHeight;
        const isOutside = barPx < 22;

        let positionStyle = "";
        let signClass = "";
        let valuePosClass = "";

        if (val > 0) {
          positionStyle = `position: absolute; bottom: ${zeroFromBottomPct.toFixed(2)}%; height: ${barHeightPct.toFixed(2)}%;`;
          valuePosClass = isOutside ? "is-outside-top" : "";
        } else if (val < 0) {
          const topPct = 100 - zeroFromBottomPct;
          positionStyle = `position: absolute; top: ${topPct.toFixed(2)}%; height: ${barHeightPct.toFixed(2)}%;`;
          signClass = "is-negative";
          valuePosClass = isOutside ? "is-outside-bottom" : "";
        } else {
          positionStyle = `position: absolute; bottom: calc(${zeroFromBottomPct.toFixed(2)}% - 3px); height: 6px;`;
          signClass = "is-zero";
          valuePosClass = "is-outside-top";
        }

        html += `
          <div
            class="bar-slot ${inRange ? "in-range" : ""} ${isHeapBoundary ? "heap-boundary-end" : ""}"
            title="Index ${i}: ${val}"
          >
            <div class="bar-rect ${signClass} ${stateInfo.classes}" style="${positionStyle}">
              ${stateInfo.tag ? `<span class="bar-role-tag">${stateInfo.tag}</span>` : ""}
              <span class="bar-value ${valuePosClass}">${val}</span>
            </div>
          </div>
        `;
      }
    } else {
      const topVal = Math.max(...arr, 1);
      for (let i = 0; i < n; i++) {
        const val = arr[i];
        const stateInfo = resolveBarState(i, {
          comparingSet,
          swappingSet,
          writingSet,
          sortedSet,
          pivotIdx,
          heapRootIdx,
          heapEndIdx
        });
        const inRange = activeRange && i >= activeRange[0] && i <= activeRange[1];
        const isHeapBoundary = heapEndIdx !== null && i === heapEndIdx && i < n - 1;

        const barHeightPct = val === 0 ? 4 : Math.max(7, (val / topVal) * 92);
        const barPx = (barHeightPct / 100) * usableHeight;
        const isOutside = barPx < 24;

        html += `
          <div
            class="bar-slot ${inRange ? "in-range" : ""} ${isHeapBoundary ? "heap-boundary-end" : ""}"
            title="Index ${i}: ${val}"
          >
            <div
              class="bar-rect ${val === 0 ? "is-zero" : ""} ${stateInfo.classes}"
              style="height: ${barHeightPct.toFixed(2)}%;"
            >
              ${stateInfo.tag ? `<span class="bar-role-tag">${stateInfo.tag}</span>` : ""}
              <span class="bar-value ${isOutside ? "is-outside-top" : ""}">${val}</span>
            </div>
          </div>
        `;
      }
    }

    stageEl.innerHTML = html;

    if (options && options.captionEl) {
      options.captionEl.textContent = stepData.message || "Ready to sort.";
    }
    if (options && options.heapBadgeEl) {
      if (heapEndIdx !== null && heapEndIdx >= 0) {
        options.heapBadgeEl.textContent = `Active Heap: [0 .. ${heapEndIdx}]`;
        options.heapBadgeEl.classList.remove("is-hidden");
      } else {
        options.heapBadgeEl.classList.add("is-hidden");
      }
    }
    if (options && options.rangeBadgeEl) {
      if (activeRange) {
        options.rangeBadgeEl.textContent = `Active Range: [${activeRange[0]} .. ${activeRange[1]}]`;
        options.rangeBadgeEl.classList.remove("is-hidden");
      } else {
        options.rangeBadgeEl.classList.add("is-hidden");
      }
    }
  }

  function resolveBarState(idx, sets) {
    const classes = [];
    let tag = "";

    if (sets.heapEndIdx !== null && idx > sets.heapEndIdx && !sets.sortedSet.has(idx)) {
      classes.push("state-outside-heap");
    }

    if (sets.sortedSet.has(idx)) {
      classes.push("state-sorted");
    }

    if (sets.pivotIdx === idx) {
      classes.push("state-pivot");
      tag = "P";
    }
    if (sets.heapRootIdx === idx) {
      classes.push("state-heap-root");
      tag = "R";
    }

    // Active operation colors override base/sorted for clear step visibility
    if (sets.comparingSet.has(idx)) {
      classes.push("state-comparing");
    }
    if (sets.writingSet.has(idx)) {
      classes.push("state-writing");
    }
    if (sets.swappingSet.has(idx)) {
      classes.push("state-swapping");
    }

    return { classes: classes.join(" "), tag };
  }

  SortViz.Visualizer = {
    renderLegend,
    renderBars
  };
})(window);
