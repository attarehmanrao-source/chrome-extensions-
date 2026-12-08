# NEXORA — All-in-One Chrome Browser Toolkit

One Chrome extension (Manifest V3) with many real tools in a single premium
dashboard. Tools are added in nightly batches, and a tool only appears as
**Available** after it has been built and tested. Nothing fake, no dummy
buttons — everything listed as "Coming in next update" is honestly not built
yet.

**30 tools available today.** The full plan covers 200 tools plus a few
bonuses; the rest are listed in the dashboard as coming soon.

## Available tools (Night 1 — 2026-12-07)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 1 | QR Code Generator | Developer Toolbox | Turn any text or link into a scannable QR code, fully offline (own QR encoder, byte mode, level L, versions 1–10) |
| 2 | Password Generator | Developer Toolbox | Strong random passwords, length 4–64, your choice of character sets |
| 3 | Password Strength Checker | Developer Toolbox | Honest entropy-based rating — nothing is uploaded |
| 4 | Word Counter | Text & Reading | Words, sentences, paragraphs, reading time |
| 5 | Character Counter | Text & Reading | Characters with and without spaces |
| 6 | JSON Formatter | Developer Toolbox | Pretty-print or minify JSON |
| 7 | JSON Validator | Developer Toolbox | Valid/invalid verdict with the exact error and line/column when available |
| 8 | Base64 Encoder & Decoder | Developer Toolbox | UTF-8 safe encode/decode |
| 9 | URL Encoder & Decoder | Developer Toolbox | Percent-encode and decode URLs |
| 10 | Percentage Calculator | Calculators | X% of Y, what % one number is of another, % change, add/subtract % |
| 11 | Unit Converter | Calculators | Length, weight, volume, temperature (exact standard factors) |
| 12 | Text Formatter | Text & Reading | Case transforms, trim, clean spaces, sort/dedupe/reverse lines |
| 13 | Colour Picker | Developer Toolbox | HEX / RGB / HSL with copy buttons and recent colours |
| 14 | CSS Gradient Generator | Developer Toolbox | Linear/radial gradients with live preview and copyable CSS |
| 15 | Notes Manager | Productivity | Notes saved only in this browser (search, edit, delete) |
| 16 | To-Do List | Productivity | Tasks with check-off and delete, saved locally |
| 17 | Countdown & Stopwatch | Productivity | Count down to any date/time; stopwatch with laps |

## Available tools (Night 2 — 2026-12-08)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 18 | Focus Pomodoro Timer | Productivity | Focus / short-break / long-break cycles with settings and a cycle count (in-page timer) |
| 19 | Reminder Tool | Productivity | One-off reminders via chrome.alarms + desktop notifications (background service worker) |
| 20 | Text to Speech | Text & Reading | Web Speech API read-aloud with voice, speed and pitch controls; honest message when no voices exist |
| 21 | Color Contrast Checker | Text & Reading | WCAG contrast ratio with AA/AAA pass/fail for normal and large text |
| 22 | Emoji Picker | Social Toolkit | 102 emojis by category, search, click-to-copy (emojis are the tool's data) |
| 23 | Hashtag Generator | Social Toolkit | Suggestion-based hashtag sets from keywords — honestly labelled, never live trend data |
| 24 | CSV Viewer | Developer Toolbox | Proper CSV parser (quoted fields, commas in quotes, CRLF) rendered as a table with stats |
| 25 | Meta Tag Viewer | SEO Master | Reads the current tab's title, description, OG/Twitter tags, viewport, charset and canonical |
| 26 | Sitemap Finder | SEO Master | Fetches /sitemap.xml from the current site (in-tab, same-origin) and lists its URLs |
| 27 | Robots.txt Viewer | SEO Master | Fetches /robots.txt from the current site and shows raw text + parsed rules per user-agent |
| 28 | Clipboard Manager | Productivity | Clipboard history on user gesture only, saved locally, click to copy back |
| 29 | Font Size Controller | Text & Reading | Sets the current tab's base font size (zoom-independent), with reset |
| 30 | Page Zoom Controller | Text & Reading | Sets the current tab's zoom (25–500%) via chrome.tabs; Chrome remembers it per site |

New permissions (Night 2, only for the tools that need them): `alarms` +
`notifications` (Reminder Tool), `activeTab` + `scripting` (current-tab
tools), `clipboardRead` + `clipboardWrite` (Clipboard Manager). Page Zoom
uses `chrome.tabs.setZoom` on the active tab, which works with `activeTab`
alone — no `tabs` permission was added. Tab-dependent tools show a clear,
honest message when the dashboard is opened outside the installed extension
instead of inventing data.

Everything runs locally in your browser. Notes, to-dos, favorites, recently
used tools and recent colours are stored with `chrome.storage.local` and never
leave your device.

## Install (load unpacked)

1. Download or clone this folder (`nexora-toolkit/`).
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `nexora-toolkit/` folder.
5. Click the NEXORA icon in the toolbar — the dashboard opens. The small
   popup also links into the dashboard and its most-used tools.

## Dashboard

Dark Emerald + Black theme with Gold + Green accents, left sidebar sections
(Dashboard, Productivity, PDF Master, Developer Toolbox, SEO Master, Social
Toolkit, Calculators, Text & Reading, Tabs & Sessions, Settings), global
search (`Ctrl+K` or `/`), Favorites, Recently Used, and Light/Dark mode.
Every tool opens in its own clean, dedicated view.

## Tests

```sh
node tests/run-tests.mjs        # 209 pure-logic checks — must all pass
python3 tests/verify-qr.py      # QR matrices vs the reference `qrcode` library
```

The QR encoder is verified byte-for-byte against the reference Python
`qrcode` library (same version, error-correction level and mask): data
codewords, error-correction codewords, placement, format information and
mask choice all match.

## Screenshots

`docs/screenshots/` holds real screenshots captured from the loaded
extension in Chrome (`dashboard-desktop.png`, `qr-tool-mobile.png`,
`night2-dashboard-desktop.png`, `night2-pomodoro-desktop.png`,
`night2-contrast-desktop.png`, `night2-csv-desktop.png`,
`night2-emoji-mobile.png`). None are fabricated. (Binary files are uploaded separately — the GitHub
connector used for the nightly push handles text files only, so the
screenshots and the PNG icons land in the repo with the next
binary-capable upload; until then the folder may look empty in a fresh
clone, even though the shots exist and were inspected during testing.)

## Developer

Developed by **M Atta Ur Rehman Khan** — WhatsApp: 0348-2678524.

Support the developer (details also inside the dashboard under Support):

- **Easypaisa** — M ATTA UR REHMAN KHAN — IBAN `PK39TMFB0000000055920232`
- **Bank AL Habib** — M ATTA UR REHMAN KHAN — IBAN `PK70BAHL5005004400854501`

## Honesty rules (standing)

- AI tools ship only when a genuine free route exists (e.g. Chrome built-in
  on-device AI where available) — never a fake AI result.
- Tools needing external data ship only with a real free data route, or an
  honestly labelled local version.
- A tool that fails its tests never ships and never appears as available.
