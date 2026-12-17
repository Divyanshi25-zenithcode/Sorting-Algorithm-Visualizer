(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});

  function createStepBuilder(initialArray) {
    const arr = initialArray.slice();
    const steps = [];
    let comparisons = 0;
    let swaps = 0;
    let writes = 0;

    function pushStep(opts) {
      const o = opts || {};
      steps.push({
        array: arr.slice(),
        comparing: o.comparing ? o.comparing.slice() : [],
        swapping: o.swapping ? o.swapping.slice() : [],
        writing: o.writing ? o.writing.slice() : [],
        pivot: typeof o.pivot === "number" ? o.pivot : null,
        heapEnd: typeof o.heapEnd === "number" ? o.heapEnd : null,
        heapRoot: typeof o.heapRoot === "number" ? o.heapRoot : null,
        range: o.range ? o.range.slice() : null,
        sorted: o.sorted ? Array.from(o.sorted) : [],
        message: o.message || "",
        comparisons,
        swaps,
        writes
      });
    }

    function allIndices() {
      return arr.map((_, idx) => idx);
    }

    function swap(i, j) {
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
      swaps += 1;
      writes += 2;
    }

    function compare(a, b, order) {
      comparisons += 1;
      return order === "asc" ? a - b : b - a;
    }

    return {
      arr,
      steps,
      pushStep,
      allIndices,
      swap,
      compare,
      incWrites(n = 1) {
        writes += n;
      }
    };
  }

  function bubbleSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;
    const sorted = new Set();

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j++) {
        const cmp = ctx.compare(arr[j], arr[j + 1], order);
        ctx.pushStep({
          comparing: [j, j + 1],
          sorted,
          message: `Comparing ${arr[j]} and ${arr[j + 1]}`
        });

        if (cmp > 0) {
          ctx.swap(j, j + 1);
          swapped = true;
          ctx.pushStep({
            swapping: [j, j + 1],
            sorted,
            message: `Swapped ${arr[j + 1]} and ${arr[j]}`
          });
        }
      }
      sorted.add(n - 1 - i);
      if (!swapped) {
        for (let k = 0; k < n - 1 - i; k++) sorted.add(k);
        ctx.pushStep({
          sorted,
          message: "No swaps in this pass — remaining elements are already in order!"
        });
        break;
      }
    }

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Bubble Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function selectionSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;
    const sorted = new Set();
    const targetWord = order === "asc" ? "smallest" : "largest";

    for (let i = 0; i < n - 1; i++) {
      let bestIdx = i;
      for (let j = i + 1; j < n; j++) {
        const cmp = ctx.compare(arr[j], arr[bestIdx], order);
        ctx.pushStep({
          comparing: [bestIdx, j],
          sorted,
          message: `Scanning for ${targetWord}: comparing ${arr[j]} with current best ${arr[bestIdx]}`
        });
        if (cmp < 0) {
          bestIdx = j;
        }
      }

      if (bestIdx !== i) {
        ctx.swap(i, bestIdx);
        ctx.pushStep({
          swapping: [i, bestIdx],
          sorted,
          message: `Placed ${arr[i]} into index ${i} by swapping with index ${bestIdx}`
        });
      }
      sorted.add(i);
    }

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Selection Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function insertionSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;

      while (j >= 0) {
        const cmp = ctx.compare(arr[j], key, order);
        ctx.pushStep({
          comparing: [j, j + 1],
          range: [0, i],
          message: `Inserting ${key}: comparing against ${arr[j]}`
        });

        if (cmp > 0) {
          arr[j + 1] = arr[j];
          ctx.incWrites(1);
          ctx.pushStep({
            writing: [j + 1],
            range: [0, i],
            message: `Shifted ${arr[j]} right to index ${j + 1}`
          });
          j--;
        } else {
          break;
        }
      }

      arr[j + 1] = key;
      ctx.incWrites(1);
      ctx.pushStep({
        writing: [j + 1],
        range: [0, i],
        message: `Placed ${key} at index ${j + 1}`
      });
    }

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Insertion Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function quickSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;
    const sorted = new Set();

    function partition(lo, hi) {
      const pivotVal = arr[hi];
      ctx.pushStep({
        pivot: hi,
        range: [lo, hi],
        sorted,
        message: `Partitioning [${lo}..${hi}] with pivot ${pivotVal} at index ${hi}`
      });

      let i = lo;
      for (let j = lo; j < hi; j++) {
        const cmp = ctx.compare(arr[j], pivotVal, order);
        ctx.pushStep({
          comparing: [j, hi],
          pivot: hi,
          range: [lo, hi],
          sorted,
          message: `Comparing ${arr[j]} against pivot ${pivotVal}`
        });

        if (cmp <= 0) {
          if (i !== j) {
            ctx.swap(i, j);
            ctx.pushStep({
              swapping: [i, j],
              pivot: hi,
              range: [lo, hi],
              sorted,
              message: `Moved ${arr[i]} before partition boundary (swapped indices ${i} and ${j})`
            });
          }
          i++;
        }
      }

      if (i !== hi) {
        ctx.swap(i, hi);
        ctx.pushStep({
          swapping: [i, hi],
          pivot: i,
          range: [lo, hi],
          sorted,
          message: `Moved pivot ${pivotVal} into final sorted index ${i}`
        });
      }

      sorted.add(i);
      ctx.pushStep({
        sorted,
        range: [lo, hi],
        message: `Pivot ${arr[i]} is now locked at index ${i}`
      });

      return i;
    }

    function quickSort(lo, hi) {
      if (lo > hi) return;
      if (lo === hi) {
        sorted.add(lo);
        ctx.pushStep({
          sorted,
          message: `Single element ${arr[lo]} at index ${lo} is in its sorted position`
        });
        return;
      }
      const p = partition(lo, hi);
      quickSort(lo, p - 1);
      quickSort(p + 1, hi);
    }

    quickSort(0, n - 1);

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Quick Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function mergeSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;
    const sorted = new Set();

    function merge(lo, mid, hi) {
      const left = arr.slice(lo, mid + 1);
      const right = arr.slice(mid + 1, hi + 1);
      const isFinalMerge = lo === 0 && hi === n - 1;
      let i = 0;
      let j = 0;
      let k = lo;

      while (i < left.length && j < right.length) {
        const cmp = ctx.compare(left[i], right[j], order);
        ctx.pushStep({
          comparing: [lo + i, mid + 1 + j],
          range: [lo, hi],
          sorted,
          message: `Merging [${lo}..${hi}]: comparing ${left[i]} and ${right[j]}`
        });

        if (cmp <= 0) {
          arr[k] = left[i];
          i++;
        } else {
          arr[k] = right[j];
          j++;
        }
        ctx.incWrites(1);
        if (isFinalMerge) sorted.add(k);
        ctx.pushStep({
          writing: [k],
          range: [lo, hi],
          sorted,
          message: `Merged ${arr[k]} into index ${k}`
        });
        k++;
      }

      while (i < left.length) {
        arr[k] = left[i];
        i++;
        ctx.incWrites(1);
        if (isFinalMerge) sorted.add(k);
        ctx.pushStep({
          writing: [k],
          range: [lo, hi],
          sorted,
          message: `Copied remaining left value ${arr[k]} into index ${k}`
        });
        k++;
      }

      while (j < right.length) {
        arr[k] = right[j];
        j++;
        ctx.incWrites(1);
        if (isFinalMerge) sorted.add(k);
        ctx.pushStep({
          writing: [k],
          range: [lo, hi],
          sorted,
          message: `Copied remaining right value ${arr[k]} into index ${k}`
        });
        k++;
      }
    }

    function mergeSort(lo, hi) {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      mergeSort(lo, mid);
      mergeSort(mid + 1, hi);
      merge(lo, mid, hi);
    }

    mergeSort(0, n - 1);

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Merge Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function heapSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;
    const sorted = new Set();
    const heapType = order === "asc" ? "max-heap" : "min-heap";

    function heapify(heapSize, rootIdx, heapEnd) {
      let best = rootIdx;
      const left = 2 * rootIdx + 1;
      const right = 2 * rootIdx + 2;

      ctx.pushStep({
        heapRoot: rootIdx,
        heapEnd,
        sorted,
        message: `Checking ${heapType} property at root index ${rootIdx} (heap [0..${heapEnd}])`
      });

      if (left < heapSize) {
        const cmp = ctx.compare(arr[left], arr[best], order);
        ctx.pushStep({
          comparing: [best, left],
          heapRoot: rootIdx,
          heapEnd,
          sorted,
          message: `Comparing root/best ${arr[best]} with left child ${arr[left]}`
        });
        if (cmp > 0) {
          best = left;
        }
      }

      if (right < heapSize) {
        const cmp = ctx.compare(arr[right], arr[best], order);
        ctx.pushStep({
          comparing: [best, right],
          heapRoot: rootIdx,
          heapEnd,
          sorted,
          message: `Comparing current best ${arr[best]} with right child ${arr[right]}`
        });
        if (cmp > 0) {
          best = right;
        }
      }

      if (best !== rootIdx) {
        ctx.swap(rootIdx, best);
        ctx.pushStep({
          swapping: [rootIdx, best],
          heapRoot: best,
          heapEnd,
          sorted,
          message: `Sifted ${arr[best]} down: swapped index ${rootIdx} and ${best}`
        });
        heapify(heapSize, best, heapEnd);
      }
    }

    // Build initial heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(n, i, n - 1);
    }

    // Extract elements from heap one by one
    for (let end = n - 1; end > 0; end--) {
      ctx.swap(0, end);
      sorted.add(end);
      ctx.pushStep({
        swapping: [0, end],
        heapRoot: 0,
        heapEnd: end - 1,
        sorted,
        message: `Extracted heap root ${arr[end]} to sorted index ${end}; heap shrinks to [0..${end - 1}]`
      });
      heapify(end, 0, end - 1);
    }

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Heap Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function shellSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;

    for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
      for (let i = gap; i < n; i++) {
        const temp = arr[i];
        let j = i;

        while (j >= gap) {
          const cmp = ctx.compare(arr[j - gap], temp, order);
          ctx.pushStep({
            comparing: [j - gap, j],
            message: `Gap = ${gap}: comparing ${arr[j - gap]} (index ${j - gap}) with ${temp}`
          });

          if (cmp > 0) {
            arr[j] = arr[j - gap];
            ctx.incWrites(1);
            ctx.pushStep({
              writing: [j],
              message: `Gap = ${gap}: shifted ${arr[j]} to index ${j}`
            });
            j -= gap;
          } else {
            break;
          }
        }

        arr[j] = temp;
        ctx.incWrites(1);
        ctx.pushStep({
          writing: [j],
          message: `Gap = ${gap}: placed ${temp} at index ${j}`
        });
      }
    }

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Shell Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function countingSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    const range = max - min + 1;
    const count = new Array(range).fill(0);

    for (let i = 0; i < n; i++) {
      const bucket = arr[i] - min;
      count[bucket] += 1;
      ctx.pushStep({
        comparing: [i],
        message: `Counting ${arr[i]} into bucket ${bucket} (count = ${count[bucket]})`
      });
    }

    if (order === "asc") {
      for (let k = 1; k < range; k++) {
        count[k] += count[k - 1];
      }
    } else {
      for (let k = range - 2; k >= 0; k--) {
        count[k] += count[k + 1];
      }
    }

    const inputSnapshot = arr.slice();
    const sorted = new Set();

    for (let i = n - 1; i >= 0; i--) {
      const val = inputSnapshot[i];
      const bucket = val - min;
      const pos = count[bucket] - 1;
      count[bucket] -= 1;

      arr[pos] = val;
      ctx.incWrites(1);
      sorted.add(pos);
      ctx.pushStep({
        writing: [pos],
        sorted,
        message: `Placed ${val} directly into sorted index ${pos}`
      });
    }

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Counting Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  function radixSortSteps(initialArray, order) {
    const ctx = createStepBuilder(initialArray);
    const { arr } = ctx;
    const n = arr.length;
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    const offset = min < 0 ? -min : 0;
    const maxKey = max + offset;

    if (maxKey === 0) {
      ctx.pushStep({
        sorted: ctx.allIndices(),
        message: "All values are identical — array is already sorted!"
      });
      return ctx.steps;
    }

    const passes = [];
    for (let exp = 1; Math.floor(maxKey / exp) > 0; exp *= 10) {
      passes.push(exp);
    }

    for (let p = 0; p < passes.length; p++) {
      const exp = passes[p];
      const isLastPass = p === passes.length - 1;
      const count = new Array(10).fill(0);

      for (let i = 0; i < n; i++) {
        const key = arr[i] + offset;
        const digit = Math.floor(key / exp) % 10;
        count[digit] += 1;
        ctx.pushStep({
          comparing: [i],
          message:
            offset > 0
              ? `Place ${exp} (shifted by +${offset}): reading digit ${digit} of ${arr[i]} (key ${key})`
              : `Place ${exp}: reading digit ${digit} of ${arr[i]}`
        });
      }

      if (order === "asc") {
        for (let d = 1; d < 10; d++) {
          count[d] += count[d - 1];
        }
      } else {
        for (let d = 8; d >= 0; d--) {
          count[d] += count[d + 1];
        }
      }

      const output = new Array(n);
      for (let i = n - 1; i >= 0; i--) {
        const key = arr[i] + offset;
        const digit = Math.floor(key / exp) % 10;
        const pos = count[digit] - 1;
        count[digit] -= 1;
        output[pos] = arr[i];
      }

      const sorted = new Set();
      for (let i = 0; i < n; i++) {
        arr[i] = output[i];
        ctx.incWrites(1);
        if (isLastPass) sorted.add(i);
        ctx.pushStep({
          writing: [i],
          sorted,
          message: `Place ${exp}: wrote ${arr[i]} to index ${i}`
        });
      }
    }

    ctx.pushStep({
      sorted: ctx.allIndices(),
      message: `Radix Sort complete (${order === "asc" ? "ascending" : "descending"}).`
    });
    return ctx.steps;
  }

  const STEP_GENERATORS = {
    bubble: bubbleSortSteps,
    selection: selectionSortSteps,
    insertion: insertionSortSteps,
    quick: quickSortSteps,
    merge: mergeSortSteps,
    heap: heapSortSteps,
    shell: shellSortSteps,
    counting: countingSortSteps,
    radix: radixSortSteps
  };

  function generateSteps(algoId, array, order) {
    const fn = STEP_GENERATORS[algoId];
    if (!fn) {
      throw new Error(`Unknown algorithm: ${algoId}`);
    }
    return fn(array, order === "desc" ? "desc" : "asc");
  }

  SortViz.Sorters = {
    generateSteps
  };
})(window);
