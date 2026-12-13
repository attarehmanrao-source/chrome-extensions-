# NEXORA — All-in-One Chrome Browser Toolkit

One Chrome extension (Manifest V3) with many real tools in a single premium
dashboard. Tools are added in nightly batches, and a tool only appears as
**Available** after it has been built and tested. Nothing fake, no dummy
buttons — everything listed as "Coming in next update" is honestly not built
yet.

**118 tools available today.** The full plan covers 200 tools plus a few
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

## Available tools (Night 3 — 2026-12-09)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 31 | Tab Manager | Tabs & Sessions | Lists all open tabs (title, favicon, URL) with search, switch and close |
| 32 | Duplicate Tab Cleaner | Tabs & Sessions | Groups tabs on the same page and closes the extras, keeping the first or the active tab |
| 33 | Session Saver | Tabs & Sessions | Saves the current window's web tabs as a named session; restores or deletes them later |
| 34 | Reading Mode | Tabs & Sessions | Clean title/headings/paragraphs view of the current page, with font-size and width controls |
| 35 | Link Extractor | Developer Toolbox | Every link on the current page, grouped internal/external, with copy-all and .txt download |
| 36 | Image Downloader | Developer Toolbox | Lists images on the current page (size, alt text) and downloads the selected ones |
| 37 | Dark Mode | Tabs & Sessions | Forces a dark look on the current tab (colour inversion, media inverted back), with a per-site remember option |
| 38 | Flashcard Maker | Productivity | Decks and cards saved locally, flip/shuffle/study mode |
| 39 | Citation Generator | Text & Reading | APA / MLA / Chicago citations from the details you enter — clearly labelled as generated from your fields |
| 40 | HTML Formatter | Developer Toolbox | Own offline HTML indenter (no library, no CDN) |
| 41 | CSS Formatter | Developer Toolbox | Own offline CSS indenter |
| 42 | JavaScript Formatter | Developer Toolbox | Basic JS beautifier (indentation + spacing) — honestly labelled as basic, not a full parser |

New permissions (Night 3, only for the tools that need them): `tabs`
(Tab Manager, Duplicate Tab Cleaner and Session Saver need to see every
tab's URL and title — `activeTab` alone only covers the active tab) and
`downloads` (Image Downloader). Tools that touch the current tab show a
clear, honest message when the dashboard is opened outside the installed
extension instead of inventing data. The `chrome.tabs` /
`chrome.scripting` / `chrome.downloads` calls themselves can only be
verified in the real installed extension, not over plain HTTP — the
user/parent should confirm them on first install.

## Available tools (Night 4 — 2026-12-10)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 43 | Website Blocker | Tabs & Sessions | Blocks sites with declarativeNetRequest `block` rules (no host permissions needed); the background worker re-applies the list on install and browser start |
| 44 | Tab Sleep Manager | Tabs & Sessions | Discards idle tabs to free memory — they stay in the tab bar and reload on click; active, pinned and chrome:// tabs are never slept |
| 45 | Bookmark Organizer | Tabs & Sessions | All bookmarks with folder paths, duplicate groups by URL, search, delete |
| 46 | Smart Screenshot | Developer Toolbox | Captures the visible tab as PNG/JPEG and saves it to downloads — honestly labelled as visible-area only, not full-page |
| 47 | Font Identifier | Developer Toolbox | Lists the font families a page really uses, with sizes, weights and a sample |
| 48 | Hashtag Analyzer | Social Toolkit | Local format check for a hashtag (characters, length, readability) — never claims live trend data |
| 49 | Social Post Preview | Social Toolkit | Previews a post per platform, showing where it gets cut off |
| 50 | Character Limit Checker | Social Toolkit | Checks text against every major platform's published character limit at once |
| 51 | Dyslexia Friendly Reading Mode | Text & Reading | Roomy spacing, plain sans font and soft background on the current tab, toggle on/off |
| 52 | Text Highlighter | Text & Reading | Highlights the current selection on a page and saves highlights per page for later restore |
| 53 | Line Focus Reader | Text & Reading | Dims the page except one clear band that follows the mouse |
| 54 | Speech to Text | Text & Reading | Chrome speech recognition with interim results and language choice; honest message where unsupported |
| 55 | Online Dictionary | Text & Reading | Meanings, examples and synonyms from the free dictionaryapi.dev service (verified live: real definitions, 404 for unknown words) |
| 56 | Word Pronunciation Tool | Text & Reading | Speaks a word aloud (Web Speech API) and shows its phonetic spelling from the same free dictionary |

New permissions (Night 4, only for the tools that need them): `bookmarks`
(Bookmark Organizer) and `declarativeNetRequest` (Website Blocker — the
`block` action works without host permissions; redirect rules were
deliberately avoided because they need host permissions and fail silently
without them). One host permission was added for a single free API:
`https://api.dictionaryapi.dev/*` (Online Dictionary + Word Pronunciation,
no key, no account). The `chrome.tabs` / `chrome.scripting` /
`chrome.bookmarks` / `chrome.declarativeNetRequest` / `chrome.downloads`
calls themselves can only be verified in the real installed extension, not
over plain HTTP — the user/parent should confirm them on first install.

## Available tools (Night 5 — 2026-12-11)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 57 | Invoice Generator | Productivity | Items, tax, discount and part-payment totals; downloads a printable HTML invoice (print to PDF from the browser) |
| 58 | Receipt Generator | Productivity | Simple payment receipt with copy and .txt download |
| 59 | Business Email Signature Generator | Productivity | HTML signature with live preview, copy and download |
| 60 | Salary Calculator | Calculators | Monthly salary to annual, weekly, daily and hourly pay, with deductions |
| 61 | Currency Converter | Calculators | Real daily rates from the free open.er-api.com route (PKR included, verified live) — rate date always shown, never claimed as live trading prices |
| 62 | GST and Tax Calculator | Calculators | Add tax to a price, or split tax already inside a price — you enter the rate |
| 63 | Profit and Loss Calculator | Calculators | Profit/loss, margin and markup including extra costs |
| 64 | Time Zone Converter | Calculators | Convert date/time between world zones; daylight saving handled by the browser |
| 65 | Instagram Caption Formatter | Social Toolkit | Caption + clean hashtag block, checked against Instagram's 2,200-character / 30-hashtag limits |
| 66 | YouTube Tag Generator | Social Toolkit | Tag ideas from your title and keywords, inside YouTube's 500-character limit — local suggestions, not trend data |
| 67 | YouTube Thumbnail Downloader | Social Toolkit | Thumbnail sizes served by YouTube's own image server, from any video link |
| 68 | Social Media Bio Generator | Social Toolkit | Bio options from role, city and interests, checked against platform limits |
| 69 | Screen Recorder | Developer Toolbox | Record a tab, window or screen with Chrome's own picker; download the video — it never leaves your device |
| 70 | SEO Analyzer | SEO Master | Honest on-page checks on the current tab (title, description, H1, alt text, canonical, viewport, HTTPS, OG, word count) with a simple checklist score — no ranking promise |

New host permission (Night 5): `https://open.er-api.com/*` (Currency
Converter only — free, no key, no account; rates by
[ExchangeRate-API](https://www.exchangerate-api.com)). No new Chrome
permissions. The Screen Recorder uses the browser's own screen-share picker,
and the SEO Analyzer reads the current tab with the existing
`activeTab` + `scripting` permissions.

## Available tools (Night 6 — 2026-12-12)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 71 | Contract Drafting Helper | Productivity | Simple service/freelance/sale/rent agreement template — clearly not legal advice |
| 72 | Website Word Counter | SEO Master | Visible words, characters, sentences and reading time of the current page |
| 73 | Page Size Checker | SEO Master | Transferred bytes by resource type from the browser Performance API (a floor: cached/cross-origin may report 0) |
| 74 | Website Technology Detector | SEO Master | WordPress/Shopify/React/Vue/etc. from real page signals; guesses labelled "likely" |
| 75 | Loan EMI Calculator | Calculators | Monthly instalment, total payable and total interest |
| 76 | Compound Interest Calculator | Calculators | Growth with compounding frequency and optional monthly additions |
| 77 | Discount Calculator | Calculators | One or two stacked discounts, saved amount and effective % |
| 78 | Split Bill Calculator | Calculators | Bill + tip split fairly per person |
| 79 | Grade Calculator | Calculators | Percentage and letter grade from marks (bands stated in the tool) |
| 80 | GPA Calculator | Calculators | 4.0-scale GPA from subjects, grades and credit hours |
| 81 | Scientific Calculator | Calculators | Own expression parser (brackets, powers, trig in degrees, log, factorial) — never eval |
| 82 | Text Diff Checker | Developer Toolbox | Line-by-line added/removed/unchanged comparison |
| 83 | Markdown Previewer | Developer Toolbox | Formatted preview; raw HTML escaped, never run |
| 84 | Markdown Table Generator | Developer Toolbox | Simple rows to a clean Markdown table |
| 85 | File Checksum Calculator | Developer Toolbox | SHA-256/384/512 of a file or text via WebCrypto, on-device (no MD5 — browsers do not provide it) |
| 86 | CSS Shadow Generator | Developer Toolbox | Box-shadow sliders with live preview and copyable CSS |
| 87 | Border Radius Playground | Developer Toolbox | Corner-by-corner border-radius with live preview |

No new permissions (Night 6): the three current-tab tools reuse the existing
`activeTab` + `scripting` permissions; everything else is local. New real
screenshots: `night6-dashboard-desktop.png`, `night6-scientific-desktop.png`,
`night6-diff-desktop.png`, `night6-checksum-mobile.png`.

## Available tools (Night 7 — 2026-12-13)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 88 | Email Template Library | Productivity | 10 ready-made email templates with {name}/{topic} placeholders filled live |
| 89 | Email Subject Line Tester | Productivity | Length, caps, punctuation and spam-word checks with an honest score |
| 90 | Readability Score Analyzer | Text & Reading | Flesch Reading Ease and Flesch-Kincaid grade from your text |
| 91 | Repetition Detector | Text & Reading | Repeated words and phrases, stopwords ignored |
| 92 | Passive Voice Detector | Text & Reading | Pattern-based passive-voice finder, honestly labelled as a helper |
| 93 | CSV Duplicate Row Finder | Developer Toolbox | Duplicate groups with counts, deduped CSV download |
| 94 | CSV Data Cleaner | Developer Toolbox | Trim cells, drop empty/duplicate rows, cleaned CSV out |
| 95 | CSV Column Mapper | Developer Toolbox | Rename and reorder columns with an "Old -> New" mapping |
| 96 | Data Format Converter | Developer Toolbox | JSON, CSV, YAML and Markdown table conversions, locally |
| 97 | MIME Type Inspector | Developer Toolbox | Extension lookup (82 types) plus magic-byte file detection |
| 98 | SVG Optimizer | Developer Toolbox | Strips comments/metadata/editor data, keeps viewBox, reports bytes saved |
| 99 | Favicon Preview Tester | Developer Toolbox | Preview an image at 16-180px on light and dark, copyable link tags |
| 100 | Fuel Cost Estimator | Calculators | Litres, total cost and per-person split from distance and mileage |
| 101 | Savings Goal Planner | Calculators | Months to goal and required monthly saving, optional interest |
| 102 | Subscription Renewal Tracker | Calculators | Renewals saved locally, true monthly/yearly cost, due-soon list |

No new permissions (Night 7): every tool is local; subscriptions are stored
with `chrome.storage.local` like notes and to-dos. New real screenshots:
`night7-dashboard-desktop.png`, `night7-readability-desktop.png`,
`night7-csv-cleaner-desktop.png`, `night7-subscriptions-mobile.png`.

## Available tools (Night 8 — 2026-12-14)

| # | Tool | Section | What it does |
|---|------|---------|--------------|
| 103 | Outline Builder | Text & Reading | Indented lines become a numbered outline or Markdown list |
| 104 | Headline Idea Generator | Text & Reading | Headline ideas from local templates (honestly not AI, no trend data) |
| 105 | Writing Goal Tracker | Text & Reading | Daily word goal, log and streak, saved locally |
| 106 | Study Schedule Planner | Text & Reading | Study time split across subjects by difficulty, day by day |
| 107 | Exam Countdown | Text & Reading | Days and weeks left until exam day |
| 108 | Quiz Question Builder | Text & Reading | Multiple-choice quiz from your lines, with scoring |
| 109 | Shopping List Organizer | Productivity | Lists grouped by store with estimated totals, saved locally |
| 110 | Unit Price Comparator | Productivity | Cheaper pack by price per kg, litre or piece |
| 111 | Warranty Expiry Tracker | Productivity | Warranty end dates and expiring-soon warnings, saved locally |
| 112 | Return Deadline Reminder | Productivity | Last return date from purchase date and shop window |
| 113 | Meeting Agenda Builder | Productivity | Timed agenda with owners, copyable |
| 114 | Monthly Budget Tracker | Calculators | Income, expenses, balance and savings rate per month, saved locally |
| 115 | Expense Categorizer | Calculators | Expense lines sorted into categories by keyword, with totals |
| 116 | Net Worth Worksheet | Calculators | Assets minus liabilities in one sheet |
| 117 | Distance Converter | Calculators | Metric and imperial distances with exact factors |
| 118 | Temperature Converter | Calculators | Celsius, Fahrenheit and Kelvin |

No new permissions (Night 8): every tool is local; writing log, shopping
list, warranties and budget entries are stored with `chrome.storage.local`.
New real screenshots: `night8-dashboard-desktop.png`,
`night8-study-desktop.png`, `night8-budget-desktop.png`,
`night8-shopping-mobile.png`.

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
node tests/run-tests.mjs        # 722 pure-logic checks — must all pass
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
`night2-emoji-mobile.png`, `night3-dashboard-desktop.png`,
`night3-tab-manager-desktop.png`, `night3-flashcards-desktop.png`,
`night3-html-formatter-desktop.png`, `night3-citation-desktop.png`,
`night3-dark-mode-mobile.png`). New in Night 4: `night4-dashboard-desktop.png`,
`night4-blocker-desktop.png`, `night4-dictionary-desktop.png`,
`night4-dictionary-mobile.png`, `night4-tab-sleep-desktop.png`. None are fabricated. (Binary files are uploaded separately — the GitHub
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
