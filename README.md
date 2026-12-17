# Sorting Algorithm Visualizer

An interactive, responsive web application designed to help beginners understand how classic sorting algorithms work by animating every comparison, swap, write, partition, merge, and heap operation step by step.

---

## Features

- **9 Classic Sorting Algorithms** with real step-by-step execution traces and distinct pastel accent themes:
  1. **Bubble Sort** — Pastel Pink
  2. **Selection Sort** — Pastel Peach
  3. **Insertion Sort** — Pastel Yellow
  4. **Quick Sort** — Pastel Lavender
  5. **Merge Sort** — Pastel Blue
  6. **Heap Sort** — Pastel Mint
  7. **Shell Sort** — Pastel Coral
  8. **Counting Sort** — Pastel Lilac
  9. **Radix Sort** — Pastel Aqua

- **Interactive Controls & Validation**
  - Enter a custom comma-separated list of integers (`2` to `60` items, values from `-9999` to `9999`) with real-time validation messages.
  - Generate random arrays with adjustable size (`5` to `60`) and an optional **Negatives** toggle.
  - Playback controls: **Start**, **Pause / Resume**, **Step Forward** (single-step mode), and **Reset** (restores the original array and clears counters).
  - Adjustable **Speed** slider (`1×` to `10×`) and **Order** selector (**Ascending ↑** / **Descending ↓**).

- **Rich Visual States & Negative Number Support**
  - Vertical bars scaled to element values, with numeric labels rendered inside bars (or neatly above/below short bars).
  - Automatic proportional **zero axis** when negative numbers are present: positive bars extend upward, negative bars extend downward, and zeros sit cleanly on the baseline.
  - Distinct visual highlights and a color legend for **Unsorted**, **Comparing**, **Swapping**, **Writing / Merging**, **Pivot** (`P` tag in Quick Sort), **Active Root** (`R` tag and dashed heap boundary in Heap Sort), and **Sorted / Completed**.

- **Live Statistics & Learning Panel**
  - Displays selected algorithm, current status (`Ready`, `Sorting...`, `Paused`, `Stepping`, `Sorted!`), comparisons, swaps, writes/moves, and elapsed time.
  - Dynamic learning panel showing plain-language explanations, Best / Average / Worst-case time complexity, space complexity, stability, in-place status, and algorithm notes.

- **Light & Dark Modes + Animated Background**
  - **Light / Dark Mode Toggle** at the top right, persisted across refreshes in `localStorage` (`sortviz-theme`).
  - Continuous `<canvas>` background of twinkling stars and drifting snow crystals behind the UI (`pointer-events: none`), using black/charcoal particles in Light Mode and glowing soft white/icy blue/lavender particles in Dark Mode.
  - Traveling pastel outline indicator around the algorithm navigation tabs supporting mouse hover, touch taps, and keyboard arrow-key navigation.
  - Respects `prefers-reduced-motion: reduce` and includes a manual **Animations: On / Reduced** toggle.

---

## Algorithms & Complexity Reference

| Algorithm | Best Time | Average Time | Worst Time | Space | Stable | In-Place | Pastel Theme |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Bubble Sort** | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | Yes | Yes | Pastel Pink |
| **Selection Sort** | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` | No | Yes | Pastel Peach |
| **Insertion Sort** | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | Yes | Yes | Pastel Yellow |
| **Quick Sort** | `O(n log n)` | `O(n log n)` | `O(n²)` | `O(log n)` | No | Yes | Pastel Lavender |
| **Merge Sort** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` | Yes | No | Pastel Blue |
| **Heap Sort** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(1)` | No | Yes | Pastel Mint |
| **Shell Sort** | `O(n log n)` | `O(n^1.5)` | `O(n²)` | `O(1)` | No | Yes | Pastel Coral |
| **Counting Sort** | `O(n + k)` | `O(n + k)` | `O(n + k)` | `O(n + k)` | Yes | No | Pastel Lilac |
| **Radix Sort** | `O(d · (n + b))` | `O(d · (n + b))` | `O(d · (n + b))` | `O(n + b)` | Yes | No | Pastel Aqua |

> **Duplicate & Negative Number Support:** All 9 algorithms support duplicate values and negative integers. Counting Sort and Radix Sort shift values by `-min` so bucket keys remain non-negative; Counting Sort caps the integer span (`max - min + 1`) at `2,000` to keep memory and animation responsive.

---

## Project Structure

```text
sorting/
├── .github/workflows/deploy.yml      # GitHub Pages Actions workflow (publishes ./dist)
├── .nojekyll                         # Serves static files directly on GitHub Pages
├── index.html                        # App layout, semantic landmarks, and theme preloader
├── theme.css                         # Light/Dark palettes, pastel accents, responsive layout, tab animations
├── app.js                            # Application state, playback engine, theme & tab controllers
├── algorithms.js                     # Algorithm metadata, pastel color tokens, and learning content
├── arrayUtils.js                     # Comma-separated integer parser/validator and random array generator
├── sorters.js                        # Pure step-by-step generators for all 9 sorting algorithms
├── backgroundCanvas.js               # Twinkling stars & drifting snow crystals canvas controller
├── visualizer.js                     # Vertical bar renderer (with negative zero-axis) & color legend
├── statsPanel.js                     # Live operation counters & status cards
├── learningPanel.js                  # Dynamic explanation & complexity cards
└── README.md                         # Project documentation
```

---

## How to Use

1. **Select an algorithm** from the top navigation tabs (click, tap, or use Arrow keys).
2. **Choose your numbers** by typing comma-separated integers and clicking **Apply**, or adjust the **Array size** slider and click **Generate Random Array**.
3. Pick **Ascending ↑** or **Descending ↓** order and set your preferred **Speed**.
4. Click **Start** to watch the full animation, or **Step Forward** to inspect one operation at a time. Use **Pause / Resume** and **Reset** anytime.

---

## Opening on Laptop & Phone

- **On a Laptop (Offline / Direct):**
  Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) — no build tools or dependencies required.

- **On a Phone & Laptop (Anywhere):**
  Host the `sorting` folder as a static site (for example, drag and drop the folder onto [Netlify Drop](https://app.netlify.com/drop) or publish via GitHub Pages) to get a single `https://...` URL you can open on both devices.

- **On a Phone via Local Wi-Fi:**
  Serve the `sorting` folder over HTTP from your laptop (e.g., `python -m http.server 8080` or `npx serve -l 8080` if Python or Node.js is installed) and open `http://<laptop-lan-ip>:8080/index.html` from your phone on the same Wi-Fi network.
