# The Meridian Edition — Friday, 4 December 2026

[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/kitworks-lab/mf-news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/kitworks-lab/mf-news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

Entry for the [**make.fun**](https://make.fun/bounty/news-image-20261204) competition *"Sum up 4 December's world news in one image"* (`news-image-20261204`).

## Edition Overview

`entry.png` is a lossless **1024×1024** editorial infographic front page summarizing **15 verified world news dispatches** from **Friday, 4 December 2026** across **all 6 inhabited continents** and **4 beats**:

- **Masthead & Ticker**: Bold serif date header (`4 DECEMBER 2026`), beat legend, and top-line market/world pulse (`BTC <$52K (-14%)`, `KYIV MOURNING`, `KIM RETURNS DAWN`, `CYCLONE XAVIER CAT 1`).
- **Global Meridian Atlas**: Miller Cylindrical vector world map with an astronomical **4 December 00:30 UTC solar terminator**, 15 non-overlapping beat-coded numbered pins, and a 4-stat key-figures bar.
- **Lead Spotlights (Pins 01–03)**: Three custom multi-layered editorial SVG artworks pairing visual storytelling with concise factual dispatches:
  1. **New York / Global** — NSA & 7 Big Tech firms warn frontier AI threatens legacy encryption; Bitcoin drops ~14% below $52K.
  2. **Kyiv, Ukraine** — Kyiv marks a December 4 day of mourning after a Russian strike hits Obolon's Oasis shopping mall, killing 4 civilians.
  3. **Pyongyang / Beijing** — Kim Jong Un returns home by armored train at dawn after a 4-day China state visit.
- **3-Column Global Matrix (Pins 04–15)**: Conflict & Diplomacy (Riyadh, Khartoum/UN, Caracas, Wellington/Hanoi), Tech, Markets & Law (Washington DC, Sydney/Melbourne, San Francisco, Seoul & New Delhi), and Climate, Science & Culture (Fiji Waters, Ottawa, Algiers/UNESCO, California & Space).

## Architecture

- `entry.png` — Pre-rendered 1024×1024 lossless PNG (≤ 1,048,576 bytes).
- `main.ts` — Zero-dependency Node 22+ TypeScript runtime entrypoint. Reads `entry.png`, runs full PNG structural + CRC-32 validation, and writes atomically to `${MAKEFUN_OUTPUT_DIR:-/output}/entry.png` with mode `0o644`.
- `src/png-validator.ts` — Zero-dependency PNG parser verifying the 8-byte signature, IHDR bounds, byte-size cap, CRC-32 checksum on every chunk, presence of `IDAT` and `IEND`, and absence of trailing bytes.
- `src/edition-data.ts` — Structured dataset for the 15 Friday, 4 December 2026 dispatches.
- `src/world-map.ts` — Vector world coastline projection, Dec 4 solar terminator, and numbered pin layout.
- `src/illustrations.ts` — Bespoke editorial SVG artworks for Spotlights 01–03.
- `src/layout.ts` — Self-contained 1024×1024 HTML5/CSS/SVG page builder using locally installed fonts.
- `scripts/render.mjs` — Headless Playwright Chromium renderer that regenerates `entry.png`, audits DOM overflow/clipping and pin collisions, and saves a gitignored 300×300 QA preview to `qa/preview-300.png`.
- `test/validator.test.ts` — `node:test` unit and integration suite.

## Local Build & Verification

Emit and verify the validated competition output:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run the unit and determinism test suite:

```sh
node --test
```

Regenerate `entry.png` from source (requires local Playwright Chromium):

```sh
node scripts/render.mjs
```

## License

MIT — see [LICENSE](./LICENSE).
