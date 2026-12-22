# FUT 16 Card Studio & Graduation X-Banner Lineup Builder

Interactive **FIFA 16 Ultimate Team Card Creator** and **EA FC-style Graduation X-Banner Lineup Studio (`60 cm × 160 cm`)** built with **React 19**, **Vite**, **Tailwind CSS v4**, **Strict TypeScript**, **Zod**, and **HTML5 Canvas**.

## Modes & Features

### 1. Card Creator Mode
- **18 Authentic FIFA 16 Card Rarities** — Rare/Non-Rare Gold, Silver, Bronze, TOTW (Gold/Silver/Bronze), TOTS, TOTY, Legend, Hero, MOTM, iMOTM, Record Breaker, St. Patrick's Day, and FUTTIES.
- **Local Photo Upload, Crop & Zoom (`50%–300%`)** — Upload `PNG`, `JPG`, `WEBP`, and `HEIC/HEIF` (iPhone photos decoded client-side via `heic-to`) directly from disk, drag to reposition on the cropper or directly on the card, scroll to zoom, toggle Full Shield vs Classic Box clipping, and optional soft bottom fade.
- **Authentic FIFA 16 Typography (`DINProCondensed`)** — Tall condensed card typography with automatic font-size scaling for long player names, 3-digit OVR ratings (`1–999`), and custom position labels.
- **Fully Editable Core Attributes** — Customize both values (`0–999`) and stat abbreviations (with quick Outfield & Goalkeeper label presets).
- **23 Authentic Chemistry Style Icons + Custom Skill Text** — Real vector chemistry style glyphs (`Basic`, `Hunter`, `Shadow`, `Hawk`, `Engine`, `Catalyst`, `Maestro`, `Sniper`, `Finisher`, `Anchor`, and more) paired with freely editable custom labels.
- **High-Resolution Transparent PNG Export (`681 × 1074 px`)** and **1-click Send to Lineup**.

### 2. X-Banner Lineup Mode (`60 cm × 160 cm` · `3:8`)
- **Multi-Card Bench Library (IndexedDB)** — Drag-and-drop multiple exported player card files (`PNG`, `JPG`, `WEBP`, `HEIC/HEIF`), import active cards directly from Card Creator, click or drag cards onto pitch slots, or click **Auto-Fill Pitch**.
- **7 Tactical Formations + Manager Slot + Free-Move** — `4-4-2`, `4-3-3`, `4-2-3-1`, `3-5-2`, `4-1-2-1-2`, `5-3-2`, `3-4-3`, optional `Manager (MGR)` slot, global Card Size Scale slider, editable position pill text, and drag-anywhere free-move mode.
- **EA FC Perspective Stadium Pitch (Procedural 150 DPI)** — 3 stadium pitch themes (*EA FC Night Stadium*, *EA FC Classic Turf*, *EA FC Companion Dark*) with volumetric floodlights, mowed turf stripes, chalk perspective lines, and goal frame.
- **Graduation Hero & Print Guides** — Customizable eyebrow tag, auto-fitting condensed headline, graduate name & degree subtitle, footer copy, optional University/Faculty crest upload, and preview-only **3 cm Safe Margin & 4 Corner Eyelet Guides**.
- **Print-Ready Export** — Export crisp `60 × 160 cm` vertical PNGs at `1800 × 4800`, `2400 × 6400` (Print HD), or `3543 × 9449 px` (**150 DPI** percetakan grade).

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
