# TempConvert — Climate Glass Premium

**Oasis Infobyte — Web Development & Designing · Level 1 · Task 3**

## Overview

An original, responsive internship project built without a framework, build system, backend, or database. This project runs directly from its static files and has no remote font or design-library dependency.

## Technologies

HTML5 + CSS3 + Vanilla JavaScript. Browser-native Grid, Flexbox, fluid sizing, media queries, CSS hover effects, and reduced-motion support. No runtime packages to install.

## Features

- Dark navy climate gradients with blue, cyan, violet, pink, and warm-orange accents.
- Frosted-glass input panel, clear Celsius/Fahrenheit/Kelvin selector, glowing Convert action, Reset, and three labelled result cards.
- Full-number parsing, finite-input validation, absolute-zero limits, clear errors, and rejection of conversion overflow.
- Enter submits; Reset clears input/errors/results and restores Celsius; editing input or changing scale clears stale results.
- Invalid numbers and temperatures below absolute zero are flagged as you type or change units. Live preview is optional and off by default; use Convert to display and save a conversion.
- A focused result selector with Swap Units, Celsius/Fahrenheit/Kelvin result highlighting, three per-unit copy actions and Copy All.
- Display precision choice (2, 4 or 6 maximum fractional digits) with full-precision calculation preserved.
- Local last-12 conversion history, clickable Use Again actions, clear history and CSV export. Browser storage may be unavailable under restricted/file origins; in that case the history remains session-only.
- Accessible dark/light appearance toggle, saved when browser storage is available, plus an illustrative temperature-range indicator.
- Five functional quick examples: 0 °C, 25 °C, 100 °C, 98.6 °F, and 0 K. Each uses the same form and calculation path as manual input.
- Accessible live results, input labels, error focus, reference values, and expandable formulas.

## Folder structure

```text
WebDev-L1-TemperatureConverter/
index.html
styles.css
README.md
screenshots/
  desktop.png
  mobile.png
converter.js
script.js
```

## Run locally

Clone the repository and use the `main` branch:

```sh
git clone https://github.com/VarmithaYogananthan/OIBSIP.git
cd OIBSIP
git checkout main
python3 -m http.server 8000
```

Open `http://localhost:8000/WebDev-L1-TemperatureConverter/`. Alternatively open this folder’s `index.html` directly in an unrestricted modern browser. Keep all three task folders together for the portfolio’s sibling-project links. Python is optional, used only as a convenient local static server.

## Responsive design and accessibility

Layouts are verified at 320, 375, 390, 768, 1024, 1440, and 1920 CSS pixels. Navigation remains visible without a menu script. Sections/cards stack on phones; flexible fields, fluid typography, and capped content widths support larger displays.

Semantic headings/landmarks, skip links, visible keyboard focus, meaningful link labels, accessible color choices, sticky-header anchor offsets, and reduced-motion preferences are implemented. Decorative SVGs are hidden from assistive technology. Automated checks do not constitute a full accessibility audit.

## Validation and testing

See [TESTING.md](../TESTING.md) for actual browser results, test commands, scope, and limitations. The browser checks cover navigation/CTA destinations, local assets and CSS loading, keyboard focus, overflow, interactive controls, console errors, and screenshots.

## Screenshots

- [Desktop](screenshots/desktop.png) — actual Chromium capture, 1440 × 1000 viewport.
- [Mobile](screenshots/mobile.png) — actual Chromium capture, 390 × 844 viewport.

To refresh: serve the repository, open the page in Chromium, set each viewport in developer tools, return to the page top, and use **Capture full size screenshot**. Save the exact filenames above. Full-page images extend beyond the viewport height. For the converter, select the **Mild day 25 °C** example before capturing to show real calculated output.

## Known limitations

JavaScript is required for calculations. A noscript message and static reference formulas remain available without it. JavaScript uses IEEE-754 floating point; tiny rounding differences are possible. Results display up to six decimals, with scientific notation for very large or very small values. Not intended for precision-critical scientific use.

Chromium checks used a static local server. The managed environment blocks `file://` browser navigation; direct-file rendering was not verified here. Firefox, Safari, physical-device, and screen-reader testing have not been performed.

## Submission

 fix/level1-final-verification
The original [PR #1](https://github.com/VarmithaYogananthan/OIBSIP/pull/1) is merged into `main`. Final audit fixes are reviewed separately on `fix/level1-final-verification`; do not reopen PR #1 or merge follow-up changes automatically. Review the current screenshots and TESTING.md before internship submission.

Both [PR #1](https://github.com/VarmithaYogananthan/OIBSIP/pull/1) and final-verification [PR #2](https://github.com/VarmithaYogananthan/OIBSIP/pull/2) are merged into `main`. Review the current screenshots, personal details and TESTING.md before internship submission.
 main

## Formulas and accepted input

- `K = C + 273.15`
- `K = (F + 459.67) × 5/9`
- `C = K − 273.15`
- `F = K × 9/5 − 459.67`

No intermediate rounding. Lower bounds: −273.15 °C, −459.67 °F, and 0 K. Signed decimals and scientific notation are accepted; blank input, commas, hexadecimal, partial numeric strings, non-finite values, and numeric overflow are rejected. No validation tolerance admits below-limit numeric input.

`converter.js` contains the pure calculations; `script.js` manages the form and examples. Existing calculation logic and tests are preserved. Optional checks, from the repository root with Node.js 18+:

```sh
node --test tests/converter.test.cjs
```

## V2 browser verification completed — 12 November 2026

Live preview, all swap combinations, every copy action, actual CSV contents, all precision options, bounded/persistent history, theme persistence and storage/clipboard fallbacks passed real Chromium checks. Reset now reconciles focus/precision-dependent UI after native defaults, and fallback copying retains keyboard focus. Both screenshots show the current controls and actual conversion output. See [TESTING.md](../TESTING.md); reproduce with `tests/browser-check.py`, `tests/feature-check.py`, and the existing Node tests. Clipboard and download permissions remain browser-dependent; denied behavior was also tested.
