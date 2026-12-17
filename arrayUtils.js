(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});

  const MIN_LENGTH = 2;
  const MAX_LENGTH = 60;
  const MIN_VALUE = -9999;
  const MAX_VALUE = 9999;
  const COUNTING_SORT_MAX_SPAN = 2000;

  function parseIntegerListInput(rawText) {
    if (typeof rawText !== "string" || rawText.trim() === "") {
      return {
        ok: false,
        error: "Please enter at least 2 comma-separated integers (for example: 24, 10, 24, -5, 38)."
      };
    }

    const parts = rawText.split(",").map((part) => part.trim());

    if (parts.some((p) => p === "")) {
      return {
        ok: false,
        error: "Found an empty item between commas. Remove extra or trailing commas and try again."
      };
    }

    if (parts.length < MIN_LENGTH) {
      return {
        ok: false,
        error: `Please enter at least ${MIN_LENGTH} integers so there is something to sort.`
      };
    }

    if (parts.length > MAX_LENGTH) {
      return {
        ok: false,
        error: `Please enter at most ${MAX_LENGTH} integers so every bar stays readable.`
      };
    }

    const values = [];
    for (let i = 0; i < parts.length; i++) {
      const token = parts[i];
      if (!/^-?\d+$/.test(token)) {
        return {
          ok: false,
          error: `"${token}" is not a valid integer. Use whole numbers separated by commas (e.g. 12, -4, 7).`
        };
      }
      const num = Number(token);
      if (!Number.isSafeInteger(num) || num < MIN_VALUE || num > MAX_VALUE) {
        return {
          ok: false,
          error: `Each integer must be between ${MIN_VALUE} and ${MAX_VALUE}.`
        };
      }
      values.push(num);
    }

    return { ok: true, values };
  }

  function generateRandomArray(size, allowNegatives) {
    const clampedSize = Math.max(MIN_LENGTH, Math.min(MAX_LENGTH, Math.round(size)));
    const result = [];
    const min = allowNegatives ? -45 : 4;
    const max = allowNegatives ? 65 : 95;

    for (let i = 0; i < clampedSize; i++) {
      const val = Math.floor(Math.random() * (max - min + 1)) + min;
      result.push(val);
    }

    // Ensure at least one duplicate when size >= 6 so duplicate handling is visible naturally
    if (clampedSize >= 6 && new Set(result).size === result.length) {
      result[clampedSize - 1] = result[1];
    }

    return result;
  }

  function checkAlgorithmCompatibility(algoId, values) {
    if (!values || values.length < MIN_LENGTH) {
      return { ok: false, error: `Array must contain at least ${MIN_LENGTH} integers.` };
    }
    if (algoId === "counting") {
      const min = Math.min(...values);
      const max = Math.max(...values);
      const span = max - min + 1;
      if (span > COUNTING_SORT_MAX_SPAN) {
        return {
          ok: false,
          error: `Counting Sort needs a value span (max - min + 1) of at most ${COUNTING_SORT_MAX_SPAN} (current span is ${span}). Narrow the range or choose Radix Sort.`
        };
      }
    }
    return { ok: true };
  }

  function formatArrayString(values) {
    return values.join(", ");
  }

  SortViz.ArrayUtils = {
    MIN_LENGTH,
    MAX_LENGTH,
    MIN_VALUE,
    MAX_VALUE,
    COUNTING_SORT_MAX_SPAN,
    parseIntegerListInput,
    generateRandomArray,
    checkAlgorithmCompatibility,
    formatArrayString
  };
})(window);
