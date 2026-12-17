(function (global) {
  "use strict";

  const SortViz = (global.SortViz = global.SortViz || {});

  const ALGORITHMS = [
    {
      id: "bubble",
      name: "Bubble Sort",
      category: "Comparison Sort",
      pastelName: "Pastel Pink",
      colors: {
        accent: "#f9b8d0",
        soft: "#fef0f5",
        border: "#e47aa3",
        strong: "#c84b7b",
        ink: "#5a1d37"
      },
      explanation:
        "Repeatedly steps through the list, compares neighboring items, and swaps them if they are in the wrong order. Larger (or smaller, in descending mode) values gradually 'bubble' to the end on each pass.",
      complexity: {
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)"
      },
      stable: true,
      inPlace: true,
      note:
        "Uses an early-exit check: if an entire pass finishes with zero swaps, the list is already sorted and Bubble Sort stops early."
    },
    {
      id: "selection",
      name: "Selection Sort",
      category: "Comparison Sort",
      pastelName: "Pastel Peach",
      colors: {
        accent: "#ffd1b3",
        soft: "#fff3eb",
        border: "#ea9160",
        strong: "#c75b28",
        ink: "#5e260c"
      },
      explanation:
        "Divides the list into a sorted front section and an unsorted remainder. On each pass, it scans the unsorted section to find the extreme value (smallest for ascending, largest for descending) and swaps it into the next position.",
      complexity: {
        best: "O(n²)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)"
      },
      stable: false,
      inPlace: true,
      note:
        "Performs at most one swap per outer pass, making it easy to follow when swaps are costly, though it always scans all remaining elements."
    },
    {
      id: "insertion",
      name: "Insertion Sort",
      category: "Comparison Sort",
      pastelName: "Pastel Yellow",
      colors: {
        accent: "#fff0a5",
        soft: "#fffbe6",
        border: "#dbb63a",
        strong: "#a6820f",
        ink: "#4f3d05"
      },
      explanation:
        "Builds the sorted list one item at a time—much like sorting playing cards in your hand. Each new item is compared backward and shifted past larger items until it lands in its proper spot.",
      complexity: {
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)"
      },
      stable: true,
      inPlace: true,
      note:
        "Very fast on small or nearly sorted arrays because inner shifts stop as soon as an element is already in order."
    },
    {
      id: "quick",
      name: "Quick Sort",
      category: "Divide & Conquer",
      pastelName: "Pastel Lavender",
      colors: {
        accent: "#dec9f7",
        soft: "#f6f0fe",
        border: "#a57ce0",
        strong: "#7444bc",
        ink: "#381d66"
      },
      explanation:
        "Picks one element as a pivot and partitions the array around it so items belonging before the pivot move to its left and the rest move to its right. The pivot is then in its final spot, and Quick Sort repeats on both halves.",
      complexity: {
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n²)",
        space: "O(log n)"
      },
      stable: false,
      inPlace: true,
      note:
        "Uses Lomuto partitioning (the rightmost element of the active range is highlighted as the Pivot). Watch the 'P' tag settle into its permanent green spot after each partition."
    },
    {
      id: "merge",
      name: "Merge Sort",
      category: "Divide & Conquer",
      pastelName: "Pastel Blue",
      colors: {
        accent: "#bbe0ff",
        soft: "#eff7ff",
        border: "#61a8ea",
        strong: "#2c78c4",
        ink: "#123963"
      },
      explanation:
        "Splits the array into halves recursively until each piece has one element, then merges pairs of sorted halves back together by picking the next ordered item from either side.",
      complexity: {
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n log n)",
        space: "O(n)"
      },
      stable: true,
      inPlace: false,
      note:
        "Guaranteed O(n log n) performance even on worst-case inputs. Blue 'Writing / Merging' bars show elements being written back from temporary merge buffers."
    },
    {
      id: "heap",
      name: "Heap Sort",
      category: "Selection / Tree Heap",
      pastelName: "Pastel Mint",
      colors: {
        accent: "#bcead5",
        soft: "#eefbf5",
        border: "#55b890",
        strong: "#248861",
        ink: "#0f4430"
      },
      explanation:
        "First rearranges the array into a binary heap (max-heap for ascending, min-heap for descending) so the extreme value sits at index 0. It then repeatedly swaps that root to the end, shrinks the heap boundary, and restores the heap.",
      complexity: {
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n log n)",
        space: "O(1)"
      },
      stable: false,
      inPlace: true,
      note:
        "The 'R' tag marks the active parent root being sifted down, while the dashed boundary line shows where the active heap ends and sorted elements begin."
    },
    {
      id: "shell",
      name: "Shell Sort",
      category: "Comparison Sort",
      pastelName: "Pastel Coral",
      colors: {
        accent: "#ffc1b6",
        soft: "#fff1ee",
        border: "#e87e6d",
        strong: "#c44a38",
        ink: "#5f1d14"
      },
      explanation:
        "Generalizes Insertion Sort by comparing and shifting elements that are far apart first (using a shrinking gap size). Moving elements across large gaps early dramatically reduces work on the final gap = 1 pass.",
      complexity: {
        best: "O(n log n)",
        average: "O(n^1.5)",
        worst: "O(n²)",
        space: "O(1)"
      },
      stable: false,
      inPlace: true,
      note:
        "Uses Shell's classic halving gap sequence (n/2, n/4, ..., 1). Complexity depends on the chosen gap sequence."
    },
    {
      id: "counting",
      name: "Counting Sort",
      category: "Non-Comparison Sort",
      pastelName: "Pastel Lilac",
      colors: {
        accent: "#e6ccff",
        soft: "#f8f1ff",
        border: "#b380e6",
        strong: "#8048bd",
        ink: "#3d1d63"
      },
      explanation:
        "Counts how many times each integer appears, turns those counts into prefix positions, and places every item directly into its sorted slot without comparing elements against one another.",
      complexity: {
        best: "O(n + k)",
        average: "O(n + k)",
        worst: "O(n + k)",
        space: "O(n + k)"
      },
      stable: true,
      inPlace: false,
      note:
        "Handles duplicates and negative integers by shifting values by -min so buckets start at 0. Because memory depends on range k = max - min + 1, inputs with a span over 2,000 are blocked here to keep the browser fast."
    },
    {
      id: "radix",
      name: "Radix Sort",
      category: "Non-Comparison Sort",
      pastelName: "Pastel Aqua",
      colors: {
        accent: "#b2f0eb",
        soft: "#ecfcfa",
        border: "#4bc1b8",
        strong: "#1e8c84",
        ink: "#0d4541"
      },
      explanation:
        "Sorts integers digit by digit from the least significant digit (ones, tens, hundreds...) using a stable counting pass at each digit place—never comparing two full numbers directly.",
      complexity: {
        best: "O(d · (n + b))",
        average: "O(d · (n + b))",
        worst: "O(d · (n + b))",
        space: "O(n + b)"
      },
      stable: true,
      inPlace: false,
      note:
        "Uses base b = 10 and d digit passes. Handles duplicates and negative integers cleanly by offsetting every value by -min so all keys are non-negative before bucketing digits."
    }
  ];

  const ALGO_MAP = Object.fromEntries(ALGORITHMS.map((a) => [a.id, a]));

  SortViz.ALGORITHMS = ALGORITHMS;
  SortViz.ALGO_MAP = ALGO_MAP;
})(window);
