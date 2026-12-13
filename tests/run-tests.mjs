/* NEXORA tool tests — pure logic only, no DOM. Exit non-zero on any failure. */
import { encodeQR } from '../js/tools/qr-encoder.js';
import { generatePassword, checkStrength } from '../js/tools/password.js';
import { countWords, countChars, countSentences, countParagraphs, readingTimeMinutes } from '../js/tools/counters.js';
import { formatJSON, minifyJSON, validateJSON } from '../js/tools/json-tools.js';
import { base64Encode, base64Decode, urlEncode, urlDecode } from '../js/tools/encoders.js';
import { percentOf, whatPercent, percentChange, addPercent, convertUnits, convertTemperature } from '../js/tools/calculators.js';
import { toUpper, toLower, toTitleCase, toSentenceCase, trimLines, removeExtraSpaces, removeEmptyLines, sortLinesAsc, sortLinesDesc, reverseLines, removeDuplicateLines } from '../js/tools/text-formatter.js';
import { hexToRgb, rgbToHex, rgbToHsl, buildGradient } from '../js/tools/color-tools.js';
import { createNote, addNote, updateNote, deleteNote, searchNotes } from '../js/tools/notes.js';
import { createTodo, addTodo, toggleTodo, deleteTodo, clearDone } from '../js/tools/todos.js';
import { remainingMs, formatDuration, formatRemaining } from '../js/tools/time-tools.js';
import { clampPomodoroSettings, pomodoroPhaseSeconds, pomodoroNextPhase, formatClock } from '../js/tools/pomodoro.js';
import { createReminder, reminderStatus, sortReminders, deleteReminder, markFired } from '../js/tools/reminders.js';
import { clampRate, clampPitch, pickVoice } from '../js/tools/text-to-speech.js';
import { relativeLuminance, contrastRatio, wcagVerdict } from '../js/tools/contrast.js';
import { EMOJI_DATA, EMOJI_CATEGORIES, emojisInCategory, searchEmojis } from '../js/tools/emoji-picker.js';
import { hashtagify, generateHashtags } from '../js/tools/hashtags.js';
import { parseCSV, csvStats } from '../js/tools/csv-viewer.js';
import { groupMetaTags } from '../js/tools/meta-tag-viewer.js';
import { sitemapCandidates, parseSitemapXml } from '../js/tools/sitemap-finder.js';
import { parseRobotsTxt } from '../js/tools/robots-viewer.js';
import { addClipboardEntry, deleteClipboardEntry } from '../js/tools/clipboard.js';
import { clampFontSize, fontSizeStyle, clampZoom, formatZoom } from '../js/tools/page-controls.js';
import { filterTabs, normalizeTabUrl, findDuplicateGroups, tabsToClose, validateSessionName, createSession, sortSessions, deleteSession, sessionTabCount } from '../js/tools/tab-tools.js';
import { clampReaderFont, clampReaderWidth, cleanBlocks, countReadableWords, estimateReadingMinutes } from '../js/tools/reading-mode.js';
import { dedupeLinks, classifyLinks, filterLinks, linksToText } from '../js/tools/link-extractor.js';
import { dedupeImages, filterImagesBySize, imageFileName, countSelected } from '../js/tools/image-downloader.js';
import { DARK_MODE_CSS, sitePreference, setSitePreference } from '../js/tools/dark-mode.js';
import { createDeck, addDeck, deleteDeck, renameDeck, createCard, addCard, deleteCard, shuffleCards, nextCardIndex } from '../js/tools/flashcards.js';
import { formatAPA, formatMLA, formatChicago, formatCitation, cleanCitationFields } from '../js/tools/citation.js';
import { formatHTML, formatCSS, formatJS } from '../js/tools/formatters.js';
import { normalizeDomain, cleanBlockList, addBlockedDomain, removeBlockedDomain, buildBlockRules, ownedRuleIds, BLOCK_RULE_BASE } from '../js/tools/blocker.js';
import { idleMinutes, isDiscardable, pickIdleTabs, formatIdle } from '../js/tools/tab-sleep.js';
import { flattenBookmarks, normalizeBookmarkUrl, findDuplicateBookmarks, searchBookmarks, countByFolder } from '../js/tools/bookmarks.js';
import { screenshotFileName, validCaptureFormat } from '../js/tools/screenshot.js';
import { groupFonts } from '../js/tools/font-identifier.js';
import { checkLimits, previewPost, analyzeHashtag, PLATFORM_LIMITS } from '../js/tools/social-tools.js';
import { clampRulerHeight, normalizeHighlightUrl, addHighlight, removeHighlight, DYSLEXIA_CSS } from '../js/tools/reading-helpers.js';
import { appendTranscript, STT_LANGUAGES } from '../js/tools/speech-to-text.js';
import { dictionaryUrl, validDictionaryWord, parseDictionaryEntry, pickVoiceForLang } from '../js/tools/dictionary.js';
import { parseItems, calcInvoice, buildInvoiceHtml, buildReceiptText, buildSignatureHtml, money } from '../js/tools/business.js';
import { calcSalary, calcTax, calcProfit, parseRatesResponse, convertCurrency, zonedTimeToUtc, formatInZone, TIME_ZONES } from '../js/tools/finance.js';
import { generateYoutubeTags, extractVideoId, thumbnailUrls, generateBios, normalizeHashtags, formatCaption } from '../js/tools/social-creator.js';
import { pickMimeType, recordingFileName, formatElapsed } from '../js/tools/screen-recorder.js';
import { analyzeSeo } from '../js/tools/seo-analyzer.js';
import { calcEMI, calcCompound, calcDiscount, calcSplitBill, calcGrade, parseGpaLines, calcGPA, evaluateExpression } from '../js/tools/night6-calculators.js';
import { diffLines, markdownToHtml, buildMarkdownTable, bytesToHex, shaHex, buildBoxShadow, buildBorderRadius } from '../js/tools/night6-dev.js';
import { buildContract, countPageText, summarizeResources, formatBytes, detectTech } from '../js/tools/night6-web.js';
import { EMAIL_TEMPLATES, fillTemplate, analyzeSubjectLine, countSyllables, analyzeReadability, findRepetitions, findPassiveVoice } from '../js/tools/night7-writing.js';
import { toCSV, findDuplicateRows, cleanCSVRows, parseMapping, mapCSVColumns, convertData, mimeForExtension, inspectFileSignature, optimizeSVG, faviconSizes, buildFaviconLinks } from '../js/tools/night7-data.js';
import { calcFuelCost, planSavings, requiredMonthly, createSubscription, monthlyEquivalent, totalMonthlyCost, daysUntil, upcomingRenewals, addSubscription, deleteSubscription } from '../js/tools/night7-finance.js';
import { buildOutline, generateHeadlines, writingGoalProgress, logWritingWords, parseSubjects, planStudySchedule, examCountdown, buildQuiz, scoreQuiz } from '../js/tools/night8-writing.js';
import { createShoppingItem, addShoppingItem, toggleShoppingItem, deleteShoppingItem, groupShoppingByStore, shoppingTotals, parseUnitPriceLines, compareUnitPrices, createWarranty, warrantyStatus, addWarranty, deleteWarranty, returnDeadline, buildAgenda } from '../js/tools/night8-life.js';
import { createBudgetEntry, addBudgetEntry, deleteBudgetEntry, summarizeBudget, categorizeExpense, categorizeExpenses, calcNetWorth, convertDistance, convertTemperatureValue } from '../js/tools/night8-finance.js';
import { AVAILABLE, COMING_SOON, allTools } from '../js/registry.js';

let pass = 0, fail = 0;
const failures = [];
function ok(name, cond, extra = '') {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; failures.push(name); console.log(`  FAIL ${name} ${extra}`); }
}
function eq(name, a, b) { ok(name, JSON.stringify(a) === JSON.stringify(b), `expected ${JSON.stringify(b)} got ${JSON.stringify(a)}`); }
function throws(name, fn) { let t = false; try { fn(); } catch { t = true; } ok(name, t); }
function approx(name, a, b, eps = 1e-9) { ok(name, Math.abs(a - b) < eps, `expected ${b} got ${a}`); }

/* ---------- QR encoder ---------- */
console.log('\n[QR Code Generator]');
{
  const qr = encodeQR('HELLO WORLD');
  eq('v1 size 21', qr.size, 21);
  eq('version 1', qr.version, 1);
  // Finder pattern top-left: 7x7 block
  const fp = [[1,1,1,1,1,1,1],[1,0,0,0,0,0,1],[1,0,1,1,1,0,1],[1,0,1,1,1,0,1],[1,0,1,1,1,0,1],[1,0,0,0,0,0,1],[1,1,1,1,1,1,1]];
  let fpOk = true;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (qr.modules[r][c] !== Boolean(fp[r][c])) fpOk = false;
  ok('top-left finder pattern', fpOk);
  ok('dark module set', qr.modules[qr.size - 8][8] === true);
  // Timing pattern row 6
  let timingOk = true;
  for (let i = 8; i < qr.size - 8; i++) if (qr.modules[6][i] !== (i % 2 === 0)) timingOk = false;
  ok('timing pattern', timingOk);
  // Deterministic
  eq('deterministic encode', encodeQR('HELLO WORLD').modules, qr.modules);
  // Forced masks differ and are valid sizes
  const masks = [0,1,2,3,4,5,6,7].map(m => encodeQR('test', { mask: m }));
  ok('all 8 masks produce matrices', masks.every(m => m.size === 21));
  ok('masks differ from each other', new Set(masks.map(m => JSON.stringify(m.modules))).size > 1);
  // Longer text bumps version
  const qr2 = encodeQR('https://sizesmarty.netlify.app/some/longer/path?x=1&y=2');
  ok('longer text uses higher version', qr2.version >= 2 && qr2.size === 21 + (qr2.version - 1) * 4);
  // Version 10 boundary: 271 bytes max at L (data capacity 274 incl. header)
  const big = 'x'.repeat(260);
  const qrBig = encodeQR(big);
  ok('260-byte text encodes at v10', qrBig.version === 10 && qrBig.size === 57);
  throws('empty text rejected', () => encodeQR(''));
  throws('too-long text rejected', () => encodeQR('x'.repeat(300)));
  // Alignment pattern present at v2
  const qrV2 = encodeQR('A'.repeat(30));
  ok('v2 alignment centre dark', qrV2.modules[18][18] === true);
}

/* ---------- Password ---------- */
console.log('\n[Password Generator + Strength]');
{
  const det = (n) => { let s = 0.5; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
  const pw = generatePassword({ length: 16 }, (() => { const r = det(); return (n) => Array.from({ length: n }, () => r()); })());
  eq('generated length 16', pw.length, 16);
  const pwLow = generatePassword({ length: 12, upper: false, digits: false, symbols: false }, (() => { const r = det(); return (n) => Array.from({ length: n }, () => r()); })());
  ok('lowercase-only respected', /^[a-z]{12}$/.test(pwLow));
  throws('no charset rejected', () => generatePassword({ lower: false, upper: false, digits: false, symbols: false }));
  throws('length < 4 rejected', () => generatePassword({ length: 3 }));
  const strong = checkStrength('Xk9#mQ2$vL8!pR4zW7@');
  ok('long mixed password is strong', strong.score >= 4 && strong.bits >= 80, JSON.stringify(strong));
  const weak = checkStrength('abc');
  ok('short password is weak', weak.score <= 1);
  eq('empty password bits 0', checkStrength('').bits, 0);
  ok('entropy grows with length', checkStrength('aB3$xY9!qW2#eR5&tY').bits > checkStrength('aB3$xY9!').bits);
}

/* ---------- Counters ---------- */
console.log('\n[Word & Character Counters]');
{
  eq('word count', countWords('Hello  world\nthis is NEXORA'), 5);
  eq('word count empty', countWords('   '), 0);
  eq('chars with spaces', countChars('ab cd'), 5);
  eq('chars without spaces', countChars('ab cd', { withSpaces: false }), 4);
  eq('sentences', countSentences('One. Two! Three?'), 3);
  eq('paragraphs', countParagraphs('a\n\nb\n\nc'), 3);
  eq('reading time', readingTimeMinutes('word '.repeat(450).trim()), 3);
}

/* ---------- JSON ---------- */
console.log('\n[JSON Formatter & Validator]');
{
  eq('format', formatJSON('{"a":1,"b":[1,2]}'), '{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}');
  eq('format 4-space', formatJSON('{"a":1}', 4), '{\n    "a": 1\n}');
  eq('minify', minifyJSON('{ "a" : 1 }'), '{"a":1}');
  ok('validate valid', validateJSON('{"a":[1,2,3]}').valid === true);
  const bad = validateJSON('{"a": }');
  ok('validate invalid', bad.valid === false && typeof bad.error === 'string');
  const bad2 = validateJSON('{"a": 1} trailing');
  ok('invalid reports line number', bad2.line === 1 && bad2.column === 10, JSON.stringify(bad2));
  const bad3 = validateJSON('{"a": }');
  ok('unexpected-token error still reported', bad3.valid === false && typeof bad3.error === 'string');
  throws('format invalid throws', () => formatJSON('{oops'));
}

/* ---------- Encoders ---------- */
console.log('\n[Base64 & URL]');
{
  eq('b64 encode', base64Encode('Hello, NEXORA!'), 'SGVsbG8sIE5FWE9SQSE=');
  eq('b64 round-trip', base64Decode(base64Encode('Ünïcödé ✓ 123')), 'Ünïcödé ✓ 123');
  eq('b64 unicode', base64Encode('✓'), '4pyT');
  throws('b64 invalid rejected', () => base64Decode('!!!not base64!!!'));
  eq('url encode', urlEncode('hello world & friends?'), 'hello%20world%20%26%20friends%3F');
  eq('url round-trip', urlDecode(urlEncode('a/b?c=d&e=f#g')), 'a/b?c=d&e=f#g');
  throws('url invalid rejected', () => urlDecode('%E0%A4%A'));
}

/* ---------- Calculators ---------- */
console.log('\n[Percentage & Unit Converter]');
{
  eq('20% of 250', percentOf(20, 250), 50);
  eq('50 is 20% of 250', whatPercent(50, 250), 20);
  eq('% change 100->150', percentChange(100, 150), 50);
  eq('% change 200->150', percentChange(200, 150), -25);
  approx('add 10% to 100', addPercent(100, 10), 110);
  throws('whole zero rejected', () => whatPercent(5, 0));
  approx('1 km to m', convertUnits('length', 1, 'km', 'm'), 1000);
  approx('1 mi to km', convertUnits('length', 1, 'mi', 'km'), 1.609344);
  approx('12 in to ft', convertUnits('length', 12, 'in', 'ft'), 1);
  approx('1 kg to lb', convertUnits('weight', 1, 'kg', 'lb'), 2.2046226218, 1e-6);
  approx('1 gal to L', convertUnits('volume', 1, 'gal', 'L'), 3.785411784);
  approx('0C to F', convertTemperature(0, '°C', '°F'), 32);
  approx('100C to F', convertTemperature(100, '°C', '°F'), 212);
  approx('32F to C', convertTemperature(32, '°F', '°C'), 0);
  approx('-40F to C', convertTemperature(-40, '°F', '°C'), -40);
  approx('0C to K', convertTemperature(0, '°C', 'K'), 273.15);
  approx('273.15K to C', convertTemperature(273.15, 'K', '°C'), 0);
  throws('unknown unit rejected', () => convertUnits('length', 1, 'km', 'parsec'));
}

/* ---------- Text Formatter ---------- */
console.log('\n[Text Formatter]');
{
  eq('upper', toUpper('hello'), 'HELLO');
  eq('lower', toLower('HELLO'), 'hello');
  eq('title case', toTitleCase('hello world from nexora'), 'Hello World From Nexora');
  eq('sentence case', toSentenceCase('HELLO WORLD. HOW ARE YOU?'), 'Hello world. How are you?');
  eq('trim lines', trimLines('  a  \n  b '), 'a\nb');
  eq('extra spaces', removeExtraSpaces('a   b\t\tc'), 'a b c');
  eq('remove empty lines', removeEmptyLines('a\n\n\nb\n'), 'a\nb');
  eq('sort asc', sortLinesAsc('c\na\nb'), 'a\nb\nc');
  eq('sort desc', sortLinesDesc('a\nb\nc'), 'c\nb\na');
  eq('reverse lines', reverseLines('a\nb\nc'), 'c\nb\na');
  eq('dedupe', removeDuplicateLines('a\nb\na\nc'), 'a\nb\nc');
}

/* ---------- Colour tools ---------- */
console.log('\n[Colour Picker & Gradient]');
{
  eq('hex to rgb', hexToRgb('#10b981'), { r: 16, g: 185, b: 129 });
  eq('rgb to hex', rgbToHex(16, 185, 129), '#10b981');
  eq('rgb to hsl green', rgbToHsl(0, 255, 0), { h: 120, s: 100, l: 50 });
  eq('rgb to hsl grey', rgbToHsl(128, 128, 128), { h: 0, s: 0, l: 50 });
  throws('bad hex rejected', () => hexToRgb('#zzz'));
  eq('gradient linear', buildGradient({ angle: 135, colors: ['#10b981', '#d4af37'] }), 'linear-gradient(135deg, #10b981, #d4af37)');
  eq('gradient radial', buildGradient({ type: 'radial', colors: ['#000000', '#ffffff'] }), 'radial-gradient(circle, #000000, #ffffff)');
  throws('one colour rejected', () => buildGradient({ colors: ['#000000'] }));
}

/* ---------- Notes ---------- */
console.log('\n[Notes Manager]');
{
  let list = [];
  const n1 = createNote('Shopping', 'milk, eggs');
  list = addNote(list, n1);
  list = addNote(list, createNote('Work', 'finish report'));
  eq('notes added', list.length, 2);
  eq('newest first', list[0].title, 'Work');
  list = updateNote(list, n1.id, { title: 'Shopping list' });
  ok('note updated', list.find(n => n.id === n1.id).title === 'Shopping list');
  eq('search finds', searchNotes(list, 'report').length, 1);
  eq('search empty query returns all', searchNotes(list, '').length, 2);
  list = deleteNote(list, n1.id);
  eq('note deleted', list.length, 1);
}

/* ---------- To-Dos ---------- */
console.log('\n[To-Do List]');
{
  let list = [];
  const t1 = createTodo('Buy milk');
  list = addTodo(list, t1);
  list = addTodo(list, createTodo('Call Ali'));
  eq('todos added', list.length, 2);
  list = toggleTodo(list, t1.id);
  ok('todo toggled done', list[0].done === true);
  list = toggleTodo(list, t1.id);
  ok('todo toggled back', list[0].done === false);
  list = toggleTodo(list, t1.id);
  list = clearDone(list);
  eq('clear done removes one', list.length, 1);
  list = deleteTodo(list, list[0].id);
  eq('all deleted', list.length, 0);
}

/* ---------- Countdown & Stopwatch ---------- */
console.log('\n[Countdown & Stopwatch]');
{
  const now = Date.parse('2026-12-07T00:00:00Z');
  const target = Date.parse('2026-12-08T01:02:03Z');
  const r = remainingMs(target, now);
  eq('remaining breakdown', { days: r.days, hours: r.hours, minutes: r.minutes, seconds: r.seconds }, { days: 1, hours: 1, minutes: 2, seconds: 3 });
  ok('past target done', remainingMs(now - 1000, now).done === true);
  eq('format duration', formatDuration(3723000 + 45), '01:02:03.04');
  eq('format remaining', formatRemaining({ days: 2, hours: 3, minutes: 4, seconds: 5 }), '02d 03h 04m 05s');
}

/* ---------- Pomodoro Timer ---------- */
console.log('\n[Pomodoro Timer]');
{
  eq('default focus 25m', pomodoroPhaseSeconds('focus', {}), 1500);
  eq('short break 5m', pomodoroPhaseSeconds('short', {}), 300);
  eq('long break 15m', pomodoroPhaseSeconds('long', {}), 900);
  eq('custom focus', pomodoroPhaseSeconds('focus', { focusMin: 50 }), 3000);
  eq('clamp focus min 1', clampPomodoroSettings({ focusMin: 0 }).focusMin, 1);
  eq('clamp focus max 180', clampPomodoroSettings({ focusMin: 999 }).focusMin, 180);
  eq('clamp longEvery', clampPomodoroSettings({ longEvery: 99 }).longEvery, 8);
  eq('bad input falls back', clampPomodoroSettings({ focusMin: 'nope' }).focusMin, 25);
  const after1 = pomodoroNextPhase({ mode: 'focus', completedFocus: 0 }, {});
  eq('after 1st focus: short break', after1, { mode: 'short', completedFocus: 1 });
  const after4 = pomodoroNextPhase({ mode: 'focus', completedFocus: 3 }, {});
  eq('after 4th focus: long break', after4, { mode: 'long', completedFocus: 4 });
  eq('after break: focus again', pomodoroNextPhase({ mode: 'short', completedFocus: 2 }, {}), { mode: 'focus', completedFocus: 2 });
  eq('clock 25:00', formatClock(1500), '25:00');
  eq('clock 00:05', formatClock(5), '00:05');
  eq('clock never negative', formatClock(-30), '00:00');
}

/* ---------- Reminder Tool ---------- */
console.log('\n[Reminder Tool]');
{
  const now = Date.parse('2026-12-08T00:00:00Z');
  const r = createReminder('Call Ali', now + 3600000, now);
  ok('reminder created', r.title === 'Call Ali' && r.whenMs === now + 3600000 && r.fired === false);
  throws('past reminder rejected', () => createReminder('Late', now - 1000, now));
  throws('invalid date rejected', () => createReminder('Bad', NaN, now));
  eq('blank title defaults', createReminder('   ', now + 1000, now).title, 'Reminder');
  eq('status upcoming', reminderStatus(r, now), 'upcoming');
  eq('status due', reminderStatus(r, now + 3600000), 'due');
  eq('status fired', reminderStatus({ ...r, fired: true }, now), 'fired');
  const a = createReminder('A', now + 3000, now);
  const b = createReminder('B', now + 1000, now);
  eq('sorted soonest first', sortReminders([a, b]).map(x => x.title), ['B', 'A']);
  eq('delete removes', deleteReminder([a, b], a.id).length, 1);
  ok('mark fired', markFired([a], a.id)[0].fired === true);
}

/* ---------- Text to Speech ---------- */
console.log('\n[Text to Speech]');
{
  eq('rate clamped high', clampRate(5), 2);
  eq('rate clamped low', clampRate(0.1), 0.5);
  eq('rate ok', clampRate(1.25), 1.25);
  eq('pitch clamped high', clampPitch(9), 2);
  eq('pitch clamped low', clampPitch(-1), 0);
  eq('pitch ok', clampPitch(1.5), 1.5);
  const voices = [
    { name: 'Google US English', lang: 'en-US', default: false },
    { name: 'Google UK English', lang: 'en-GB', default: true },
    { name: 'Google Deutsch', lang: 'de-DE', default: false },
  ];
  eq('picks preferred lang', pickVoice(voices, 'en').name, 'Google US English');
  eq('picks other lang', pickVoice(voices, 'de').name, 'Google Deutsch');
  eq('falls back to default', pickVoice(voices, 'fr').name, 'Google UK English');
  eq('no voices -> null', pickVoice([], 'en'), null);
}

/* ---------- Contrast Checker ---------- */
console.log('\n[Colour Contrast Checker]');
{
  approx('black on white is 21:1', contrastRatio('#000000', '#ffffff'), 21, 0.01);
  approx('same colour is 1:1', contrastRatio('#123456', '#123456'), 1, 0.01);
  approx('white on white is 1:1', contrastRatio('#ffffff', '#ffffff'), 1, 0.01);
  approx('black on black is 1:1', contrastRatio('#000000', '#000000'), 1, 0.01);
  const mid = contrastRatio('#777777', '#ffffff');
  ok('mid grey on white is between 3 and 5', mid > 3 && mid < 5, String(mid));
  const v21 = wcagVerdict(21);
  ok('21:1 passes everything', v21.aaNormal && v21.aaLarge && v21.aaaNormal && v21.aaaLarge);
  const v3 = wcagVerdict(3);
  ok('3:1 passes only AA large', v3.aaLarge && !v3.aaNormal && !v3.aaaNormal && !v3.aaaLarge);
  const v46 = wcagVerdict(4.6);
  ok('4.6:1 passes AA, AAA large, not AAA normal', v46.aaNormal && v46.aaLarge && v46.aaaLarge && !v46.aaaNormal);
  approx('luminance white 1', relativeLuminance({ r: 255, g: 255, b: 255 }), 1, 0.001);
  approx('luminance black 0', relativeLuminance({ r: 0, g: 0, b: 0 }), 0, 0.001);
  throws('bad hex rejected', () => contrastRatio('#zzz', '#ffffff'));
}

/* ---------- Emoji Picker ---------- */
console.log('\n[Emoji Picker]');
{
  ok('emoji list non-empty', EMOJI_DATA.length >= 100, String(EMOJI_DATA.length));
  ok('all entries have emoji, name, category', EMOJI_DATA.every(e => e.length === 3 && e[0] && e[1] && e[2]));
  ok('no duplicate emoji in list', new Set(EMOJI_DATA.map(e => e[0])).size === EMOJI_DATA.length);
  ok('categories cover all entries', EMOJI_DATA.every(e => EMOJI_CATEGORIES.includes(e[2])));
  ok('smileys category exists', emojisInCategory('Smileys').length >= 10);
  eq('search heart', searchEmojis('heart').map(e => e[0]).includes('❤️'), true);
  eq('search cricket', searchEmojis('cricket').length, 1);
  eq('search empty returns all', searchEmojis('').length, EMOJI_DATA.length);
  eq('search no match', searchEmojis('zzzznothing'), []);
}

/* ---------- Hashtag Generator ---------- */
console.log('\n[Hashtag Generator]');
{
  eq('hashtagify strips', hashtagify('Hello World!'), 'helloworld');
  eq('hashtagify keeps digits', hashtagify('PSL 2026'), 'psl2026');
  const fit = generateHashtags('gym workout fitness');
  ok('fitness topic matched', fit.matchedTopics.includes('fitness'));
  ok('fitness tags include gymlife', fit.tags.includes('gymlife'));
  const cr = generateHashtags('cricket match in Karachi');
  ok('cricket topic matched', cr.matchedTopics.includes('cricket'));
  ok('derived tag from word', cr.tags.includes('karachi'));
  const plain = generateHashtags('sunset');
  ok('no topic, still derived tags', plain.tags.includes('sunset') && plain.matchedTopics.length === 0);
  const capped = generateHashtags('fitness food travel tech fashion music education cricket photography business', { max: 10 });
  eq('max cap respected', capped.tags.length, 10);
  const dup = generateHashtags('gym gym gym');
  eq('no duplicate tags', new Set(dup.tags).size, dup.tags.length);
  eq('empty input', generateHashtags('').tags, []);
}

/* ---------- CSV Viewer ---------- */
console.log('\n[CSV Viewer]');
{
  eq('simple csv', parseCSV('a,b,c\n1,2,3'), [['a', 'b', 'c'], ['1', '2', '3']]);
  eq('quoted comma', parseCSV('name,note\n"Ali, Jr",hello'), [['name', 'note'], ['Ali, Jr', 'hello']]);
  eq('escaped quotes', parseCSV('a\n"say ""hi"""'), [['a'], ['say "hi"']]);
  eq('crlf', parseCSV('a,b\r\n1,2\r\n'), [['a', 'b'], ['1', '2']]);
  eq('quoted newline inside field', parseCSV('a,b\n"line1\nline2",x'), [['a', 'b'], ['line1\nline2', 'x']]);
  eq('ragged rows padded', parseCSV('a,b,c\n1,2'), [['a', 'b', 'c'], ['1', '2', '']]);
  eq('empty input', parseCSV(''), []);
  eq('trailing newline ok', parseCSV('a\n1\n'), [['a'], ['1']]);
  const s = csvStats(parseCSV('name,age\nAli,28\nSara,'));
  eq('stats rows', s.dataRows, 2);
  eq('stats cols', s.cols, 2);
  eq('stats empty cells', s.emptyCells, [0, 1]);
}

/* ---------- Meta Tag Viewer ---------- */
console.log('\n[Meta Tag Viewer]');
{
  const tags = [
    { name: 'description', property: '', httpEquiv: '', charset: '', content: 'A page' },
    { name: 'viewport', property: '', httpEquiv: '', charset: '', content: 'width=device-width' },
    { name: '', property: 'og:title', httpEquiv: '', charset: '', content: 'OG Title' },
    { name: '', property: 'og:image', httpEquiv: '', charset: '', content: 'https://x/img.png' },
    { name: 'twitter:card', property: '', httpEquiv: '', charset: '', content: 'summary' },
    { name: 'author', property: '', httpEquiv: '', charset: '', content: 'Atta' },
    { name: 'custom-thing', property: '', httpEquiv: '', charset: '', content: 'v' },
  ];
  const g = groupMetaTags(tags);
  eq('basic count', g.basic.length, 3);
  eq('og count', g.og.length, 2);
  eq('twitter count', g.twitter.length, 1);
  eq('other count', g.other.length, 1);
  eq('empty tags', groupMetaTags([]), { basic: [], og: [], twitter: [], other: [] });
}

/* ---------- Sitemap Finder ---------- */
console.log('\n[Sitemap Finder]');
{
  eq('candidates', sitemapCandidates('https://example.com/'), ['https://example.com/sitemap.xml', 'https://example.com/sitemap_index.xml', 'https://example.com/sitemap-index.xml']);
  eq('parse urlset', parseSitemapXml('<urlset><url><loc>https://a.com/1</loc></url><url><loc>https://a.com/2</loc></url></urlset>'), ['https://a.com/1', 'https://a.com/2']);
  eq('parse sitemapindex', parseSitemapXml('<sitemapindex><sitemap><loc>https://a.com/s.xml</loc></sitemap></sitemapindex>'), ['https://a.com/s.xml']);
  eq('parse dedupes', parseSitemapXml('<loc>https://a.com/</loc><loc>https://a.com/</loc>').length, 1);
  eq('parse empty', parseSitemapXml('<urlset></urlset>'), []);
  eq('parse non-xml', parseSitemapXml('not xml at all'), []);
}

/* ---------- Robots.txt Viewer ---------- */
console.log('\n[Robots.txt Viewer]');
{
  const p = parseRobotsTxt('User-agent: *\nDisallow: /admin/\nAllow: /public/\n\nUser-agent: Googlebot\nDisallow: /private/\nSitemap: https://example.com/sitemap.xml\n');
  eq('two groups', p.groups.length, 2);
  eq('first group agent', p.groups[0].agents, ['*']);
  eq('first group disallow', p.groups[0].disallow, ['/admin/']);
  eq('first group allow', p.groups[0].allow, ['/public/']);
  eq('second group agent', p.groups[1].agents, ['Googlebot']);
  eq('sitemaps', p.sitemaps, ['https://example.com/sitemap.xml']);
  const empty = parseRobotsTxt('');
  eq('empty robots', empty, { groups: [], sitemaps: [] });
  const comments = parseRobotsTxt('# a comment\nUser-agent: * # inline\nDisallow: /x/ # nope\n');
  eq('comments stripped', comments.groups[0].disallow, ['/x/']);
  const multi = parseRobotsTxt('User-agent: A\nUser-agent: B\nDisallow: /z/');
  eq('multi-agent group', multi.groups[0].agents, ['A', 'B']);
}

/* ---------- Clipboard Manager ---------- */
console.log('\n[Clipboard Manager]');
{
  let list = [];
  list = addClipboardEntry(list, 'hello');
  list = addClipboardEntry(list, 'world');
  eq('two entries', list.length, 2);
  eq('newest first', list[0].text, 'world');
  list = addClipboardEntry(list, 'hello');
  eq('dedupe moves to top', list[0].text, 'hello');
  eq('dedupe keeps count', list.length, 2);
  eq('empty ignored', addClipboardEntry(list, '   ').length, 2);
  const capped = [];
  let l2 = capped;
  for (let i = 0; i < 60; i++) l2 = addClipboardEntry(l2, 'item' + i);
  eq('cap at 50', l2.length, 50);
  eq('cap keeps newest', l2[0].text, 'item59');
  const id = list[0].id;
  eq('delete entry', deleteClipboardEntry(list, id).length, 1);
}

/* ---------- Font Size & Page Zoom ---------- */
console.log('\n[Font Size & Page Zoom Controllers]');
{
  eq('clamp font low', clampFontSize(5), 12);
  eq('clamp font high', clampFontSize(99), 32);
  eq('clamp font ok', clampFontSize(20), 20);
  eq('clamp font bad input', clampFontSize('nope'), 16);
  eq('font css', fontSizeStyle(20), 'html{font-size:20px !important}');
  eq('font css clamped', fontSizeStyle(100), 'html{font-size:32px !important}');
  eq('clamp zoom low', clampZoom(0.1), 0.25);
  eq('clamp zoom high', clampZoom(9), 5);
  eq('clamp zoom ok', clampZoom(1.5), 1.5);
  eq('zoom label', formatZoom(1.25), '125%');
  eq('zoom label 100', formatZoom(1), '100%');
}

/* ---------- Tab Manager, Duplicate Cleaner & Session Saver ---------- */
console.log('\n[Tab Manager, Duplicate Cleaner & Session Saver]');
{
  const tabs = [
    { id: 1, title: 'NEXORA Docs', url: 'https://example.com/docs', active: false },
    { id: 2, title: 'Example Home', url: 'https://example.com/', active: true },
    { id: 3, title: 'NEXORA Docs copy', url: 'https://example.com/docs#section-2', active: false },
    { id: 4, title: 'Other Site', url: 'https://other.org/page', active: false },
    { id: 5, title: 'Example Home again', url: 'https://example.com/', active: false },
  ];
  eq('filter by title', filterTabs(tabs, 'nexora').map(t => t.id), [1, 3]);
  eq('filter by url', filterTabs(tabs, 'other.org').map(t => t.id), [4]);
  eq('filter empty returns all', filterTabs(tabs, '').length, 5);
  eq('filter no match', filterTabs(tabs, 'zzz'), []);
  eq('normalize strips fragment', normalizeTabUrl('https://EXAMPLE.com/Docs#x'), 'https://example.com/docs');
  eq('normalize no fragment', normalizeTabUrl('https://a.com/'), 'https://a.com/');
  const groups = findDuplicateGroups(tabs);
  eq('two duplicate groups', groups.length, 2);
  eq('docs group has 2 tabs', groups.find(g => g.url === 'https://example.com/docs').tabs.length, 2);
  eq('home group has 2 tabs', groups.find(g => g.url === 'https://example.com/').tabs.length, 2);
  eq('no duplicates', findDuplicateGroups([tabs[0], tabs[3]]), []);
  eq('close keeping first', tabsToClose(groups, 'first').sort((a, b) => a - b), [3, 5]);
  eq('close keeping active', tabsToClose(groups, 'active').sort((a, b) => a - b), [3, 5]);
  const homeOnly = findDuplicateGroups([{ id: 1, url: 'https://a.com/', active: true }, { id: 2, url: 'https://a.com/' }]);
  eq('keep active keeps the active one', tabsToClose(homeOnly, 'active'), [2]);
  eq('keep first keeps the first', tabsToClose(homeOnly, 'first'), [2]);
  eq('validate name ok', validateSessionName(' Research ').ok, true);
  eq('validate name trimmed', validateSessionName(' Research ').name, 'Research');
  eq('validate empty rejected', validateSessionName('   ').ok, false);
  eq('validate long rejected', validateSessionName('x'.repeat(61)).ok, false);
  const session = createSession('Work', tabs, 's-test');
  eq('session keeps http tabs', session.tabs.length, 5);
  eq('session name', session.name, 'Work');
  const withChrome = createSession('Mixed', [{ url: 'chrome://extensions', title: 'Extensions' }, { url: 'https://a.com/', title: 'A' }], 's2');
  eq('chrome pages not saved', withChrome.tabs.length, 1);
  eq('session tab count', sessionTabCount(session), 5);
  const s1 = { id: 'a', createdAt: 100, tabs: [] };
  const s2 = { id: 'b', createdAt: 200, tabs: [] };
  eq('sessions newest first', sortSessions([s1, s2]).map(s => s.id), ['b', 'a']);
  eq('delete session', deleteSession([s1, s2], 'a').map(s => s.id), ['b']);
}

/* ---------- Reading Mode ---------- */
console.log('\n[Reading Mode]');
{
  eq('clamp font low', clampReaderFont(5), 14);
  eq('clamp font high', clampReaderFont(99), 28);
  eq('clamp font ok', clampReaderFont(20), 20);
  eq('clamp font bad input', clampReaderFont('nope'), 18);
  eq('clamp width low', clampReaderWidth(100), 480);
  eq('clamp width high', clampReaderWidth(5000), 900);
  eq('clamp width ok', clampReaderWidth(700), 700);
  const blocks = [
    { tag: 'h1', text: 'Title' },
    { tag: 'p', text: 'This is a long enough paragraph with real content in it.' },
    { tag: 'p', text: 'short' },
    { tag: 'p', text: '   ' },
    { tag: 'h2', text: 'Section' },
  ];
  eq('clean blocks drops short/empty', cleanBlocks(blocks).length, 3);
  eq('clean keeps headings', cleanBlocks(blocks)[0].tag, 'h1');
  eq('word count', countReadableWords([{ tag: 'p', text: 'one two three four five six seven' }]), 7);
  eq('reading minutes 200 words', estimateReadingMinutes(200), 1);
  eq('reading minutes 450 words', estimateReadingMinutes(450), 3);
  eq('reading minutes zero', estimateReadingMinutes(0), 1);
}

/* ---------- Link Extractor ---------- */
console.log('\n[Link Extractor]');
{
  const links = [
    { href: 'https://example.com/a', text: 'A' },
    { href: 'https://example.com/a', text: 'A again' },
    { href: 'https://example.com/b', text: 'B' },
    { href: 'https://other.org/x', text: 'X' },
    { href: 'mailto:hi@example.com', text: 'Mail' },
    { href: 'https://example.com/c', text: '' },
  ];
  eq('dedupe links', dedupeLinks(links).length, 5);
  const g = classifyLinks(links, 'https://example.com');
  eq('internal count', g.internal.length, 3);
  eq('external count', g.external.length, 1);
  eq('other count', g.other.length, 1);
  eq('filter links', filterLinks(links, 'other.org').length, 1);
  eq('filter empty returns all', filterLinks(links, '').length, 6);
  eq('links to text', linksToText([{ href: 'https://a.com/' }, { href: 'https://b.com/' }]), 'https://a.com/\nhttps://b.com/');
  eq('classify no origin -> all external', classifyLinks([{ href: 'https://a.com/' }], '').external.length, 1);
}

/* ---------- Image Downloader ---------- */
console.log('\n[Image Downloader]');
{
  const imgs = [
    { src: 'https://a.com/1.png', alt: 'One', width: 800, height: 600 },
    { src: 'https://a.com/1.png', alt: 'One dup', width: 800, height: 600 },
    { src: 'https://a.com/2.jpg', alt: '', width: 100, height: 100 },
    { src: 'https://a.com/3.gif', alt: 'Three', width: 0, height: 0 },
  ];
  eq('dedupe images', dedupeImages(imgs).length, 3);
  eq('filter min width 500', filterImagesBySize(imgs, 500).length, 2);
  eq('filter min width 0 keeps all', filterImagesBySize(imgs, 0).length, 4);
  eq('file name from url', imageFileName(imgs[0], 0), '1.png');
  eq('file name fallback for bare host', imageFileName({ src: 'https://a.com/' }, 4), 'image-5.jpg');
  eq('file name fallback for bad url', imageFileName({ src: 'not a url' }, 0), 'image-1.jpg');
  const sel = [{ selected: true }, { selected: false }, { selected: true }];
  eq('count selected', countSelected(sel), 2);
}

/* ---------- Dark Mode ---------- */
console.log('\n[Dark Mode]');
{
  ok('dark css inverts page', DARK_MODE_CSS.includes('filter:invert(1)'));
  ok('dark css restores images', DARK_MODE_CSS.includes('img,video'));
  eq('site pref true', sitePreference({ 'a.com': true }, 'a.com'), true);
  eq('site pref false', sitePreference({ 'a.com': false }, 'a.com'), false);
  eq('site pref missing', sitePreference({ 'a.com': true }, 'b.com'), null);
  eq('site pref no prefs', sitePreference(null, 'a.com'), null);
  const p1 = setSitePreference({}, 'a.com', true);
  eq('set pref adds', p1, { 'a.com': true });
  const p2 = setSitePreference(p1, 'a.com', null);
  eq('set pref null removes', p2, {});
  const p3 = setSitePreference({ 'a.com': true }, 'b.com', false);
  eq('set pref keeps others', p3, { 'a.com': true, 'b.com': false });
}

/* ---------- Flashcard Maker ---------- */
console.log('\n[Flashcard Maker]');
{
  const deck = createDeck('Urdu');
  ok('deck created', deck.name === 'Urdu' && deck.cards.length === 0 && !!deck.id);
  eq('blank deck name defaults', createDeck('   ').name, 'Untitled deck');
  let decks = addDeck([], deck);
  decks = addDeck(decks, createDeck('Maths'));
  eq('two decks', decks.length, 2);
  eq('newest first', decks[0].name, 'Maths');
  decks = renameDeck(decks, deck.id, 'Urdu Words');
  ok('deck renamed', decks.find(d => d.id === deck.id).name === 'Urdu Words');
  decks = renameDeck(decks, deck.id, '   ');
  ok('blank rename ignored', decks.find(d => d.id === deck.id).name === 'Urdu Words');
  const card = createCard('salam', 'hello');
  ok('card created', card.front === 'salam' && card.back === 'hello');
  let d2 = addCard(deck, card);
  d2 = addCard(d2, createCard('shukriya', 'thank you'));
  eq('two cards', d2.cards.length, 2);
  const noBlank = addCard(d2, createCard('', 'x'));
  eq('blank card rejected', noBlank.cards.length, 2);
  d2 = deleteCard(d2, card.id);
  eq('card deleted', d2.cards.length, 1);
  decks = deleteDeck(decks, deck.id);
  eq('deck deleted', decks.length, 1);
  const det = (seq) => { let i = 0; return () => seq[i++ % seq.length]; };
  const shuffled = shuffleCards([1, 2, 3, 4], det([0.9, 0.1, 0.5]));
  eq('shuffle deterministic with seeded rand', shuffled, [3, 2, 1, 4]);
  eq('shuffle keeps all cards', shuffleCards([1, 2, 3]).sort(), [1, 2, 3]);
  eq('next wraps', nextCardIndex(2, 3, 1), 0);
  eq('prev wraps', nextCardIndex(0, 3, -1), 2);
  eq('next empty', nextCardIndex(0, 0), -1);
}

/* ---------- Citation Generator ---------- */
console.log('\n[Citation Generator]');
{
  const full = { authors: 'Khan, M. A. U. R.', year: '2026', title: 'Learning to Code', publisher: 'NEXORA Press', url: 'https://example.com/book' };
  eq('APA full', formatAPA(full), 'Khan, M. A. U. R. (2026). Learning to Code. NEXORA Press. https://example.com/book');
  eq('MLA full', formatMLA(full), 'Khan, M. A. U. R. "Learning to Code." NEXORA Press, 2026. https://example.com/book.');
  eq('Chicago full', formatChicago(full), 'Khan, M. A. U. R. Learning to Code. NEXORA Press, 2026. https://example.com/book.');
  eq('APA title only', formatAPA({ title: 'Solo Title' }), 'Solo Title.');
  eq('MLA no year', formatMLA({ authors: 'Ali, S.', title: 'T', publisher: 'Pub' }), 'Ali, S. "T." Pub.');
  eq('Chicago no publisher', formatChicago({ authors: 'Ali, S.', year: '2020', title: 'T' }), 'Ali, S. T. 2020.');
  eq('formatCitation picks MLA', formatCitation('mla', full), formatMLA(full));
  eq('formatCitation defaults APA', formatCitation('weird', full), formatAPA(full));
  eq('clean trims fields', cleanCitationFields({ title: '  T  ', year: 2026 }).title, 'T');
  eq('clean missing year', cleanCitationFields({}).year, '');
}

/* ---------- HTML / CSS / JS Formatters ---------- */
console.log('\n[HTML / CSS / JS Formatters]');
{
  eq('html basic', formatHTML('<div><p>Hello</p></div>'), '<div>\n  <p>\n    Hello\n  </p>\n</div>');
  eq('html void elements', formatHTML('<div><br><img src="a.png"></div>'), '<div>\n  <br>\n  <img src="a.png">\n</div>');
  eq('html comment kept', formatHTML('<!-- note --><p>x</p>'), '<!-- note -->\n<p>\n  x\n</p>');
  eq('html empty', formatHTML('   '), '');
  eq('html nested lists', formatHTML('<ul><li>one</li><li>two</li></ul>'), '<ul>\n  <li>\n    one\n  </li>\n  <li>\n    two\n  </li>\n</ul>');
  eq('css basic', formatCSS('a{color:red;margin:0}'), 'a {\n  color: red;\n  margin: 0;\n}');
  eq('css two rules', formatCSS('h1{font-size:20px}p{color:#333}'), 'h1 {\n  font-size: 20px;\n}\np {\n  color: #333;\n}');
  eq('css media query', formatCSS('@media (max-width:600px){a{color:red}}'), '@media (max-width:600px) {\n  a {\n    color: red;\n  }\n}');
  eq('css strips comments', formatCSS('/* hi */a{color:red}'), 'a {\n  color: red;\n}');
  eq('css empty', formatCSS(''), '');
  eq('js function', formatJS('function add(a,b){return a+b;}'), 'function add(a, b) {\n  return a+b;\n}');
  eq('js if block', formatJS('if(x){doIt();}else{doOther();}'), 'if (x) {\n  doIt();\n} else {\n  doOther();\n}');
  eq('js braces in string untouched', formatJS('const s="{not code}";'), 'const s="{not code}";');
  eq('js nested blocks', formatJS('function f(){if(a){return 1;}return 2;}'), 'function f() {\n  if (a) {\n    return 1;\n  }\n  return 2;\n}');
  eq('js empty', formatJS('  '), '');
  eq('js for loop semicolons kept', formatJS('for(let i=0;i<3;i++){sum+=i;}'), 'for (let i=0; i<3; i++) {\n  sum+=i;\n}');
}

/* ---------- Website Blocker ---------- */
console.log('\n[Website Blocker]');
{
  eq('normalize strips scheme+path', normalizeDomain('https://www.facebook.com/some/page?x=1'), 'facebook.com');
  eq('normalize strips port+case', normalizeDomain('  YouTube.COM:443 '), 'youtube.com');
  eq('normalize subdomain kept', normalizeDomain('mail.example.co.uk'), 'mail.example.co.uk');
  eq('normalize rejects IPv4', normalizeDomain('192.168.0.1'), '');
  eq('normalize rejects single label', normalizeDomain('localhost'), '');
  eq('normalize rejects spaces', normalizeDomain('not a domain'), '');
  eq('normalize rejects empty', normalizeDomain(''), '');
  eq('clean dedupes+sorts', cleanBlockList(['B.com', 'a.com', 'B.com', '1.2.3.4', '']), ['a.com', 'b.com']);
  eq('add new domain', addBlockedDomain([], 'Example.COM').added, 'example.com');
  eq('add duplicate rejected', addBlockedDomain(['example.com'], 'example.com').added, null);
  eq('add bad input rejected', addBlockedDomain([], 'nope').added, null);
  eq('remove domain', removeBlockedDomain(['a.com', 'b.com'], 'a.com'), ['b.com']);
  const rules = buildBlockRules(['b.com', 'a.com']);
  eq('rules sorted', rules.map(r => r.id), [BLOCK_RULE_BASE + 1, BLOCK_RULE_BASE + 2]);
  eq('rule urlFilter', rules[0].condition.urlFilter, '||a.com^');
  eq('rule action is block', rules[0].action.type, 'block');
  ok('rule covers main+sub frame', rules[0].condition.resourceTypes.includes('main_frame') && rules[0].condition.resourceTypes.includes('sub_frame'));
  eq('owned rule ids', ownedRuleIds(2), [BLOCK_RULE_BASE + 1, BLOCK_RULE_BASE + 2]);
  eq('no rules for empty list', buildBlockRules([]), []);
}

/* ---------- Tab Sleep Manager ---------- */
console.log('\n[Tab Sleep Manager]');
{
  const now = 1700000000000;
  eq('idle 30 min', idleMinutes({ lastAccessed: now - 30 * 60000 }, now), 30);
  eq('idle missing lastAccessed', idleMinutes({}, now), null);
  ok('sleepable tab', isDiscardable({ id: 1, active: false, url: 'https://x.com' }));
  ok('active tab not sleepable', !isDiscardable({ id: 1, active: true, url: 'https://x.com' }));
  ok('discarded tab not sleepable', !isDiscardable({ id: 1, active: false, discarded: true }));
  ok('chrome page not sleepable', !isDiscardable({ id: 1, active: false, url: 'chrome://extensions' }));
  ok('tab without id not sleepable', !isDiscardable({ active: false, url: 'https://x.com' }));
  const tabs = [
    { id: 1, active: false, url: 'https://a.com', lastAccessed: now - 60 * 60000 },
    { id: 2, active: false, url: 'https://b.com', lastAccessed: now - 5 * 60000 },
    { id: 3, active: true, url: 'https://c.com', lastAccessed: now - 90 * 60000 },
    { id: 4, active: false, url: 'https://d.com', lastAccessed: now - 20 * 60000 },
  ];
  eq('picks idle tabs longest first', pickIdleTabs(tabs, 15, now).map(t => t.id), [1, 4]);
  eq('format just now', formatIdle(0), 'just now');
  eq('format minutes', formatIdle(45), '45 min ago');
  eq('format hours', formatIdle(90), '1h 30m ago');
  eq('format days', formatIdle(1500), '1d 1h ago');
  eq('format unknown', formatIdle(null), 'unknown');
}

/* ---------- Bookmark Organizer ---------- */
console.log('\n[Bookmark Organizer]');
{
  const tree = [
    { id: '1', title: 'Bookmarks bar', children: [
      { id: '2', title: 'Example', url: 'https://example.com/', dateAdded: 100 },
      { id: '3', title: 'Folder', children: [
        { id: '4', title: 'Example dup', url: 'https://www.example.com', dateAdded: 200 },
        { id: '5', title: 'Other', url: 'https://other.org/page', dateAdded: 300 },
      ] },
    ] },
  ];
  const flat = flattenBookmarks(tree);
  eq('flattens 3 bookmarks', flat.length, 3);
  eq('folder path nested', flat.find(b => b.id === '4').folder, 'Bookmarks bar / Folder');
  eq('normalize url drops www+slash', normalizeBookmarkUrl('https://www.example.com/page/'), 'https://example.com/page');
  eq('normalize url drops fragment', normalizeBookmarkUrl('https://example.com/page#top'), 'https://example.com/page');
  const dups = findDuplicateBookmarks(flat);
  eq('one duplicate group', dups.length, 1);
  eq('duplicate group size', dups[0].length, 2);
  eq('search case-insensitive', searchBookmarks(flat, 'OTHER').length, 1);
  eq('search empty returns all', searchBookmarks(flat, '').length, 3);
  eq('count by folder', countByFolder(flat).map(c => c.count).sort(), [1, 2]);
}

/* ---------- Smart Screenshot ---------- */
console.log('\n[Smart Screenshot]');
{
  eq('filename format', screenshotFileName(new Date(2026, 11, 10, 0, 5, 9), 'png'), 'nexora-screenshot-20261210-000509.png');
  ok('jpeg filename ends .jpg', screenshotFileName(new Date(2026, 0, 1, 12, 0, 0), 'jpeg').endsWith('.jpg'));
  eq('jpeg valid', validCaptureFormat('jpeg'), 'jpeg');
  eq('unknown format falls back to png', validCaptureFormat('webp'), 'png');
}

/* ---------- Font Identifier ---------- */
console.log('\n[Font Identifier]');
{
  const groups = groupFonts([
    { family: 'Arial', size: '16px', weight: '400', sample: 'hello', tag: 'p' },
    { family: 'Arial', size: '18px', weight: '700', sample: 'title', tag: 'h1' },
    { family: 'Verdana', size: '14px', weight: '400', sample: 'note', tag: 'span' },
    { family: '', size: '12px', weight: '400', sample: 'x', tag: 'div' },
  ]);
  eq('two families', groups.length, 2);
  eq('most used first', groups[0].family, 'Arial');
  eq('count 2', groups[0].count, 2);
  eq('sizes collected', groups[0].sizes, ['16px', '18px']);
  eq('weights collected', groups[0].weights, ['400', '700']);
  eq('empty entries ignored', groupFonts([]), []);
}

/* ---------- Social tools: Hashtag Analyzer, Post Preview, Limit Checker ---------- */
console.log('\n[Social Tools]');
{
  ok('X limit is 280', PLATFORM_LIMITS.X.post === 280);
  const rows = checkLimits('x'.repeat(300));
  const xPost = rows.find(r => r.platform === 'X' && r.field === 'post');
  eq('X over by 20', xPost.over, true);
  eq('X remaining -20', xPost.remaining, -20);
  const ig = rows.find(r => r.platform === 'Instagram' && r.field === 'caption');
  eq('Instagram caption fits', ig.over, false);
  const pv = previewPost('X', 'x'.repeat(300));
  eq('preview truncated', pv.truncated, true);
  eq('preview length 281 with ellipsis', pv.shown.length, 281);
  eq('short preview not truncated', previewPost('Instagram', 'short').truncated, false);
  eq('unknown platform null', previewPost('MySpace', 'hi'), null);
  const good = analyzeHashtag('#TravelTips');
  eq('good tag valid', good.valid, true);
  ok('good tag has a note', good.notes.length >= 1);
  eq('bad tag with space invalid', analyzeHashtag('#bad tag').valid, false);
  eq('empty tag invalid', analyzeHashtag('').valid, false);
  ok('numbers-only tag warns', analyzeHashtag('#12345').notes.some(n => n.includes('numbers')));
  ok('long tag warns', analyzeHashtag('#' + 'a'.repeat(35)).notes.some(n => n.includes('long')));
}

/* ---------- Reading helpers: Dyslexia, Highlighter, Line Focus ---------- */
console.log('\n[Reading Helpers]');
{
  eq('ruler clamp low', clampRulerHeight(30), 40);
  eq('ruler clamp high', clampRulerHeight(200), 160);
  eq('ruler normal', clampRulerHeight(90), 90);
  eq('highlight url strips hash', normalizeHighlightUrl('https://example.com/page?x=1#frag'), 'https://example.com/page?x=1');
  eq('add highlight', addHighlight([], { text: 'hello', color: '#ffeb3b' }).length, 1);
  eq('add duplicate highlight ignored', addHighlight([{ text: 'hello', color: '#ffeb3b', when: 1 }], { text: 'hello', color: '#ffeb3b' }).length, 1);
  eq('add blank highlight ignored', addHighlight([], { text: '   ', color: '#ffeb3b' }).length, 0);
  eq('remove highlight by index', removeHighlight([{ text: 'a' }, { text: 'b' }], 0).map(h => h.text), ['b']);
  ok('dyslexia css sets line height', DYSLEXIA_CSS.includes('line-height:1.8'));
  ok('dyslexia css sets letter spacing', DYSLEXIA_CSS.includes('letter-spacing'));
}

/* ---------- Speech to Text ---------- */
console.log('\n[Speech to Text]');
{
  eq('append to empty', appendTranscript('', 'hello'), 'hello');
  eq('append joins with space', appendTranscript('hello', 'world'), 'hello world');
  eq('append empty phrase', appendTranscript('hello', ''), 'hello');
  eq('append trims', appendTranscript('hello ', '  world  '), 'hello world');
  ok('ur-PK offered', STT_LANGUAGES.some(l => l.code === 'ur-PK'));
}

/* ---------- Online Dictionary & Pronunciation ---------- */
console.log('\n[Online Dictionary]');
{
  eq('dictionary url', dictionaryUrl(' Serendipity '), 'https://api.dictionaryapi.dev/api/v2/entries/en/serendipity');
  ok('valid word', validDictionaryWord('hello'));
  ok('valid hyphenated word', validDictionaryWord('well-known'));
  ok('two words invalid', !validDictionaryWord('hello world'));
  ok('digits invalid', !validDictionaryWord('123'));
  ok('empty invalid', !validDictionaryWord(''));
  const sample = [{
    word: 'serendipity',
    phonetics: [{ text: '/ˌser.ənˈdɪp.ə.ti/', audio: '' }],
    meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'The luck of finding something good by chance.', example: 'It was pure serendipity.', synonyms: ['luck'], antonyms: [] }], synonyms: [], antonyms: [] }],
    sourceUrls: ['https://en.wiktionary.org/wiki/serendipity'],
  }];
  const parsed = parseDictionaryEntry(sample);
  eq('parsed word', parsed.word, 'serendipity');
  eq('parsed phonetic', parsed.phonetic, '/ˌser.ənˈdɪp.ə.ti/');
  eq('parsed part of speech', parsed.meanings[0].partOfSpeech, 'noun');
  eq('parsed definition', parsed.meanings[0].definitions[0].definition, 'The luck of finding something good by chance.');
  eq('malformed entry null', parseDictionaryEntry({}), null);
  eq('empty array null', parseDictionaryEntry([]), null);
  eq('voice exact match', pickVoiceForLang([{ lang: 'en-GB' }, { lang: 'en-US', default: true }], 'en-US').lang, 'en-US');
  eq('voice falls back to same language', pickVoiceForLang([{ lang: 'en-GB' }], 'en-US').lang, 'en-GB');
  eq('no voices null', pickVoiceForLang([], 'en-US'), null);
}

/* ---------- Night 5: Business (Invoice, Receipt, Signature) ---------- */
console.log('\n[Business Tools]');
{
  const items = parseItems('Website design | 1 | 25000\nHosting | 2 | 1500');
  eq('two items parsed', items.length, 2);
  eq('line total', items[1].total, 3000);
  throws('bad item line rejected', () => parseItems('just text'));
  throws('zero qty rejected', () => parseItems('Thing | 0 | 100'));
  throws('negative price rejected', () => parseItems('Thing | 1 | -5'));
  const calc = calcInvoice(items, 10, 0, 8000);
  eq('subtotal', calc.subtotal, 28000);
  eq('tax 10%', calc.tax, 2800);
  eq('total', calc.total, 30800);
  eq('balance after part payment', calc.balance, 22800);
  const disc = calcInvoice(items, 0, 50, 0);
  eq('discount halves total', disc.total, 14000);
  eq('money format', money(1234.5, 'Rs'), 'Rs 1,234.50');
  const html = buildInvoiceHtml({ from: 'A <b>', to: 'Client', number: 'INV-1', date: '2026-12-11', due: '', currency: 'Rs', notes: '', items, paid: 0, calc });
  ok('invoice html has total', html.includes('Rs 30,800.00'));
  ok('invoice html escapes sender', html.includes('A &lt;b&gt;') && !html.includes('A <b>'));
  ok('invoice html carries developer credit', html.includes('Developed by M Atta Ur Rehman Khan'));
  const receipt = buildReceiptText({ number: 'RC-1', date: '2026-12-11', from: 'Ali', amount: 5000, currency: 'Rs', purpose: 'Advance', method: 'Cash', by: 'Atta' });
  ok('receipt has amount', receipt.includes('Rs 5,000.00'));
  ok('receipt has payer', receipt.includes('Received from: Ali'));
  const sig = buildSignatureHtml({ name: 'Atta <script>', title: 'Developer', company: '', phone: '0348-2678524', email: 'a@b.com', website: 'example.com', color: '#065f46', tagline: '' });
  ok('signature escapes name', sig.includes('Atta &lt;script&gt;'));
  ok('signature website gets https', sig.includes('href="https://example.com"'));
  ok('signature mailto', sig.includes('href="mailto:a@b.com"'));
  ok('signature bad colour falls back', buildSignatureHtml({ name: 'X', color: 'red;evil' }).includes('#065f46'));
}

/* ---------- Night 5: Finance calculators ---------- */
console.log('\n[Finance Calculators]');
{
  const sal = calcSalary(100000, 10, 40, 5);
  eq('salary monthly net', sal.monthlyNet, 90000);
  eq('salary annual gross', sal.annualGross, 1200000);
  eq('salary annual net', sal.annualNet, 1080000);
  approx('salary hourly net', sal.hourlyNet, (1080000 / 52) / 40, 1e-6);
  throws('salary zero rejected', () => calcSalary(0));
  throws('salary 100% deduction rejected', () => calcSalary(1000, 100));
  const add = calcTax(10000, 18, 'add');
  eq('tax added', add.tax, 1800);
  eq('total with tax', add.total, 11800);
  const rem = calcTax(11800, 18, 'remove');
  approx('tax removed base', rem.base, 10000, 1e-6);
  approx('tax removed tax', rem.tax, 1800, 1e-6);
  const prof = calcProfit(800, 1000, 10, 500);
  eq('profit revenue', prof.revenue, 10000);
  eq('profit amount', prof.profit, 1500);
  eq('profit per unit', prof.profitPerUnit, 150);
  approx('margin pct', prof.marginPct, 15, 1e-9);
  const loss = calcProfit(1000, 800, 2, 0);
  eq('loss flagged', loss.isProfit, false);
  eq('loss amount', loss.profit, -400);
  const parsed = parseRatesResponse({ result: 'success', base_code: 'USD', time_last_update_utc: 'Thu, 10 Dec 2026 00:02:32 +0000', rates: { USD: 1, PKR: 276.25, EUR: 0.92 } });
  eq('rates parsed base', parsed.base, 'USD');
  throws('bad rates response rejected', () => parseRatesResponse({ result: 'error' }));
  const conv = convertCurrency(100, parsed.rates, 'USD', 'PKR');
  eq('usd to pkr', conv.converted, 27625);
  approx('pkr to usd round trip', convertCurrency(conv.converted, parsed.rates, 'PKR', 'USD').converted, 100, 1e-6);
  throws('unknown currency rejected', () => convertCurrency(1, parsed.rates, 'USD', 'XXX'));
  // Karachi is UTC+5 year-round: 12:00 Karachi = 07:00 UTC.
  const d = zonedTimeToUtc('2026-12-11T12:00', 'Asia/Karachi');
  eq('karachi noon is 07 UTC', d.toISOString(), '2026-12-11T07:00:00.000Z');
  ok('format in zone shows time', formatInZone(d, 'Asia/Karachi').includes('12:00'));
  ok('karachi zone offered', TIME_ZONES.includes('Asia/Karachi'));
  throws('bad datetime rejected', () => zonedTimeToUtc('tomorrow', 'Asia/Karachi'));
}

/* ---------- Night 5: Social creator tools ---------- */
console.log('\n[Social Creator Tools]');
{
  const tags = generateYoutubeTags('How to Make a Website Fast', 'web design, html');
  ok('tags generated', tags.tags.length >= 5);
  ok('tags within 500 chars', tags.totalChars <= 500);
  ok('keyword tag included', tags.tags.includes('web design'));
  ok('tags deduped', new Set(tags.tags).size === tags.tags.length);
  throws('empty title rejected', () => generateYoutubeTags('   '));
  eq('video id from watch url', extractVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10'), 'dQw4w9WgXcQ');
  eq('video id from short url', extractVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  eq('video id from shorts', extractVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  eq('raw id accepted', extractVideoId('dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  eq('garbage rejected', extractVideoId('https://example.com/hello'), null);
  const thumbs = thumbnailUrls('dQw4w9WgXcQ');
  eq('four thumbnail sizes', thumbs.length, 4);
  ok('maxres url', thumbs[0].url === 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg');
  const bios = generateBios({ name: 'Atta', role: 'Web Developer', city: 'Karachi', interests: 'cricket, poetry' });
  ok('bios generated', bios.length >= 4);
  ok('bio mentions role', bios.every(b => b.toLowerCase().includes('web developer')));
  throws('bio without role rejected', () => generateBios({ name: 'Atta' }));
  eq('hashtags normalised', normalizeHashtags('travel #Pakistan, travel'), ['#travel', '#Pakistan']);
  const cap = formatCaption('Hello world', 'travel pakistan', 'blank');
  eq('caption with hashtag block', cap.text, 'Hello world\n\n#travel #pakistan');
  eq('caption hashtag count', cap.hashtagCount, 2);
  const dots = formatCaption('Hi', 'x', 'dots');
  ok('dots separator', dots.text.includes('\n.\n.\n.\n#x'));
  const many = formatCaption('Hi', Array.from({ length: 31 }, (_, i) => 'tag' + i).join(' '), 'blank');
  eq('over 30 hashtags flagged', many.overHashtags, true);
  throws('empty caption rejected', () => formatCaption('  '));
}

/* ---------- Night 5: Screen Recorder helpers ---------- */
console.log('\n[Screen Recorder]');
{
  eq('vp9 preferred', pickMimeType(() => true), 'video/webm;codecs=vp9,opus');
  eq('mp4 fallback', pickMimeType(m => m === 'video/mp4'), 'video/mp4');
  eq('no mime supported', pickMimeType(() => false), '');
  eq('webm filename', recordingFileName(new Date(2026, 11, 11, 1, 2, 3), 'video/webm'), 'nexora-recording-20261211-010203.webm');
  ok('mp4 filename', recordingFileName(new Date(2026, 11, 11), 'video/mp4').endsWith('.mp4'));
  eq('elapsed format', formatElapsed(3661000), '01:01:01');
  eq('elapsed zero', formatElapsed(0), '00:00:00');
}

/* ---------- Night 5: SEO Analyzer ---------- */
console.log('\n[SEO Analyzer]');
{
  const good = analyzeSeo({
    title: 'A Perfectly Sized Page Title Here', description: 'x'.repeat(150),
    h1Count: 1, headingCount: 6, imageCount: 4, imagesMissingAlt: 0,
    canonical: 'https://example.com/', viewport: 'width=device-width', lang: 'en',
    isHttps: true, ogCount: 4, wordCount: 800, internalLinks: 10, externalLinks: 2,
  });
  eq('perfect page scores 100', good.score, 100);
  const bad = analyzeSeo({
    title: '', description: '', h1Count: 0, headingCount: 0, imageCount: 3,
    imagesMissingAlt: 3, canonical: '', viewport: '', lang: '', isHttps: false,
    ogCount: 0, wordCount: 20, internalLinks: 0, externalLinks: 0,
  });
  ok('bad page scores low', bad.score < 40);
  ok('missing title is a fail', bad.checks.find(c => c.label === 'Title tag').status === 'fail');
  ok('missing alt text warned', bad.checks.find(c => c.label === 'Image alt text').status === 'warn');
  eq('twelve checks', good.checks.length, 12);
}


/* ---------- Night 6: Calculators ---------- */
console.log('\n[Night 6 Calculators]');
{
  const emi = calcEMI(120000, 0, 12);
  eq('emi zero interest', emi.emi, 10000);
  const emi2 = calcEMI(500000, 12, 24);
  approx('emi known value', emi2.emi, 23536.74, 0.01);
  ok('emi interest positive', emi2.interest > 0 && emi2.total > 500000);
  throws('emi zero principal rejected', () => calcEMI(0, 12, 24));
  throws('emi fractional months rejected', () => calcEMI(1000, 12, 2.5));
  const ci = calcCompound(100000, 10, 1, 1, 0);
  approx('compound yearly', ci.balance, 110000, 1e-6);
  const ci2 = calcCompound(0, 0, 1, 12, 1000);
  eq('compound monthly adds only', ci2.balance, 12000);
  ok('compound interest earned', calcCompound(100000, 10, 5, 12, 0).interest > 60000);
  throws('compound bad frequency rejected', () => calcCompound(100, 5, 1, 7, 0));
  const dc = calcDiscount(2500, 20, 10);
  eq('stacked discount final', dc.final, 1800);
  eq('stacked discount saved', dc.saved, 700);
  approx('effective discount pct', dc.effectivePct, 28, 1e-9);
  throws('discount over 100 rejected', () => calcDiscount(100, 101));
  const sb = calcSplitBill(3000, 4, 10);
  eq('split per person', sb.perPerson, 825);
  eq('split tip', sb.tip, 300);
  throws('split zero people rejected', () => calcSplitBill(100, 0));
  eq('grade A', calcGrade(425, 500).letter, 'A');
  approx('grade pct', calcGrade(425, 500).pct, 85, 1e-9);
  eq('grade fail', calcGrade(100, 500).passed, false);
  throws('grade over total rejected', () => calcGrade(600, 500));
  const rows = parseGpaLines('Maths | A | 3\nEnglish | B | 3');
  eq('gpa rows parsed', rows.length, 2);
  approx('gpa value', calcGPA(rows).gpa, 3.5, 1e-9);
  throws('gpa bad grade rejected', () => parseGpaLines('Maths | Z | 3'));
  throws('gpa empty rejected', () => parseGpaLines('  '));
  eq('sci brackets power', evaluateExpression('2*(3+4)^2'), 98);
  eq('sci sqrt', evaluateExpression('sqrt(144)'), 12);
  approx('sci sin degrees', evaluateExpression('sin(30)'), 0.5, 1e-12);
  eq('sci log10', evaluateExpression('log(1000)'), 3);
  eq('sci factorial', evaluateExpression('5!'), 120);
  eq('sci modulo', evaluateExpression('17%5'), 2);
  approx('sci pi', evaluateExpression('pi'), Math.PI, 1e-12);
  eq('sci unary minus', evaluateExpression('-3+5'), 2);
  eq('sci right assoc power', evaluateExpression('2^3^2'), 512);
  throws('sci division by zero', () => evaluateExpression('1/0'));
  throws('sci injection rejected', () => evaluateExpression('alert(1)'));
  throws('sci trailing junk rejected', () => evaluateExpression('2+2 x'));
  throws('sci sqrt negative rejected', () => evaluateExpression('sqrt(-1)'));
}

/* ---------- Night 6: Developer tools ---------- */
console.log('\n[Night 6 Developer Tools]');
{
  const d = diffLines('a\nb\nc', 'a\nB\nc\nd');
  eq('diff added', d.added, 2);
  eq('diff removed', d.removed, 1);
  eq('diff same', d.same, 2);
  eq('diff identical', diffLines('x\ny', 'x\ny').added, 0);
  const html = markdownToHtml('# Title\nHello **bold** and *italic*\n- one\n- two\n<script>alert(1)</script>');
  ok('md heading', html.includes('<h1>Title</h1>'));
  ok('md bold italic', html.includes('<strong>bold</strong>') && html.includes('<em>italic</em>'));
  ok('md list', html.includes('<ul>') && html.includes('<li>one</li>'));
  ok('md raw html escaped', !html.includes('<script>') && html.includes('&lt;script&gt;'));
  ok('md safe link only', markdownToHtml('[x](https://example.com)').includes('href="https://example.com"'));
  ok('md javascript link not linked', !markdownToHtml('[x](javascript:alert(1))').includes('href="javascript:'));
  const table = buildMarkdownTable('Name | City\nAtta | Karachi');
  eq('md table lines', table.split('\n').length, 3);
  ok('md table header', table.startsWith('| Name | City |'));
  ok('md table pads ragged rows', buildMarkdownTable('A | B | C\n1').split('\n')[2] === '| 1 |  |  |');
  throws('md table empty rejected', () => buildMarkdownTable(' '));
  eq('bytes to hex', bytesToHex(new Uint8Array([0, 255, 16]).buffer), '00ff10');
  const shadow = buildBoxShadow({ x: 0, y: 8, blur: 24, spread: 0, color: '#000000', opacity: 25 });
  eq('box shadow css', shadow, '0px 8px 24px 0px rgba(0, 0, 0, 0.25)');
  ok('box shadow bad colour falls back', buildBoxShadow({ color: 'red;evil' }).includes('rgba(0, 0, 0,'));
  eq('radius uniform', buildBorderRadius({ tl: 16, tr: 16, br: 16, bl: 16 }), '16px');
  eq('radius corners', buildBorderRadius({ tl: 0, tr: 10, br: 20, bl: 30 }), '0px 10px 20px 30px');
  eq('radius clamps negative', buildBorderRadius({ tl: -5, tr: -5, br: -5, bl: -5 }), '0px');
}
// SHA-256 of "abc" is a published test vector.
{
  const hex = await shaHex('SHA-256', new TextEncoder().encode('abc').buffer, globalThis.crypto.subtle);
  eq('sha256 abc vector', hex, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
}

/* ---------- Night 6: Web & contract tools ---------- */
console.log('\n[Night 6 Web Tools]');
{
  const contract = buildContract({ type: 'freelance', partyA: 'Atta', partyB: 'Client', work: 'Build a website.', amount: 50000, currency: 'Rs', place: 'Karachi' });
  ok('contract title', contract.startsWith('FREELANCE WORK AGREEMENT'));
  ok('contract parties', contract.includes('Party A: Atta') && contract.includes('Party B: Client'));
  ok('contract amount formatted', contract.includes('Rs 50,000'));
  ok('contract not legal advice note', contract.includes('not legal advice'));
  throws('contract missing party rejected', () => buildContract({ partyA: 'A', work: 'x' }));
  throws('contract missing work rejected', () => buildContract({ partyA: 'A', partyB: 'B' }));
  const c = countPageText('Hello world. This is NEXORA!');
  eq('page words', c.words, 5);
  eq('page sentences', c.sentences, 2);
  eq('page empty words', countPageText('').words, 0);
  const s = summarizeResources([
    { initiatorType: 'script', transferSize: 1000 },
    { initiatorType: 'script', transferSize: 500 },
    { initiatorType: 'img', transferSize: 0 },
  ]);
  eq('page size total', s.totalBytes, 1500);
  eq('page size measured', s.measuredCount, 2);
  eq('page size top type', s.byType[0].type, 'script');
  eq('format kb', formatBytes(1536), '1.5 KB');
  eq('format mb', formatBytes(2 * 1024 * 1024), '2.00 MB');
  const tech = detectTech({ generator: 'WordPress 6.5', scriptSrcs: ['https://x/wp-content/a.js', 'https://cdn/jquery.min.js'], htmlHints: '', charset: 'UTF-8' });
  ok('detects wordpress', tech.some(t => t.name === 'WordPress'));
  ok('detects jquery', tech.some(t => t.name === 'jQuery'));
  eq('no signals no detections except charset', detectTech({ scriptSrcs: [], charset: '' }).length, 0);
  ok('nextjs detected', detectTech({ hasNextData: true, scriptSrcs: [] }).some(t => t.name === 'Next.js'));
}


/* ---------- Night 7: Writing & email tools ---------- */
console.log('\n[Night 7 Writing Tools]');
{
  ok('email templates at least 8', EMAIL_TEMPLATES.length >= 8);
  eq('fill template placeholders', fillTemplate('Hello {name}, about {topic}', { name: 'Ali', topic: 'the launch' }), 'Hello Ali, about the launch');
  eq('fill template unknown left as-is', fillTemplate('Hi {name} {missing}', { name: 'Ali' }), 'Hi Ali {missing}');
  const good = analyzeSubjectLine('Meeting notes and next steps for Tuesday');
  ok('good subject scores high', good.score >= 80, 'score=' + good.score);
  const spammy = analyzeSubjectLine('Re: FREE!!! WINNER guaranteed $$$ act now');
  ok('spammy subject scores low', spammy.score < 50, 'score=' + spammy.score);
  ok('spammy subject issues listed', spammy.issues.length >= 3);
  eq('empty subject score zero', analyzeSubjectLine('').score, 0);
  eq('syllables hello', countSyllables('hello'), 2);
  eq('syllables computer', countSyllables('computer'), 3);
  const read = analyzeReadability('The cat sat on the mat. The dog ran fast.');
  eq('readability words', read.words, 10);
  eq('readability sentences', read.sentences, 2);
  ok('readability easy text high flesch', read.fleschReadingEase > 90);
  throws('readability empty rejected', () => analyzeReadability('  '));
  const rep = findRepetitions('clear writing is clear writing and clear writing wins');
  ok('repetition finds clear', rep.repeated.some(r => r.word === 'clear' && r.count === 3));
  ok('repetition finds phrase', rep.repeatedPhrases.some(r => r.phrase === 'clear writing'));
  const passive = findPassiveVoice('The report was written by Ali. Ali wrote it.');
  eq('passive count', passive.passiveCount, 1);
  eq('passive pct', passive.passivePct, 50);
  eq('passive none in active text', findPassiveVoice('Ali wrote the report.').passiveCount, 0);
}

/* ---------- Night 7: Data & developer tools ---------- */
console.log('\n[Night 7 Data Tools]');
{
  eq('csv quoting', toCSV([['a', 'b,c'], ['x"y', 'line\nbreak']]), 'a,"b,c"\n"x""y","line\nbreak"');
  const dup = findDuplicateRows([['name', 'city'], ['Ali', 'Karachi'], ['Sara', 'Lahore'], ['Ali', 'Karachi']]);
  eq('dup groups', dup.duplicateGroups.length, 1);
  eq('dup extra count', dup.duplicateRowCount, 1);
  eq('dup unique rows', dup.uniqueRows, 2);
  eq('dup case option', findDuplicateRows([['h'], ['Ali'], ['ali']], { ignoreCase: true }).duplicateRowCount, 1);
  const cleaned = cleanCSVRows([[' name ', 'city'], [' Ali ', ' Karachi '], ['', ''], ['Ali', 'Karachi']], { removeDuplicateRows: true });
  eq('cleaner removes empty row', cleaned.removedEmpty, 1);
  eq('cleaner removes duplicate after trim', cleaned.removedDuplicates, 1);
  eq('cleaner header trimmed', cleaned.rows[0][0], 'name');
  const mapping = parseMapping('name -> Full Name\ncity -> City');
  eq('mapping parsed', mapping.length, 2);
  const mapped = mapCSVColumns([['name', 'age', 'city'], ['Ali', '28', 'Karachi']], mapping);
  eq('mapper header order', mapped[0], ['Full Name', 'City']);
  eq('mapper values', mapped[1], ['Ali', 'Karachi']);
  throws('mapper missing column rejected', () => mapCSVColumns([['name'], ['Ali']], [{ from: 'city', to: 'City' }]));
  eq('json to csv', convertData('[{"a":1,"b":"x"}]', 'json', 'csv'), 'a,b\n1,x');
  ok('csv to json', convertData('a,b\n1,x', 'csv', 'json').includes('"a": "1"'));
  ok('json to yaml', convertData('{"name":"Ali","age":28}', 'json', 'yaml').includes('name: Ali'));
  ok('csv to markdown', convertData('a,b\n1,x', 'csv', 'markdown').includes('| a | b |'));
  throws('bad conversion rejected', () => convertData('x', 'yaml', 'json'));
  throws('invalid json rejected', () => convertData('{bad', 'json', 'csv'));
  eq('mime png', mimeForExtension('photo.PNG'), 'image/png');
  eq('mime pdf', mimeForExtension('.pdf'), 'application/pdf');
  eq('mime unknown null', mimeForExtension('file.zzzqq'), null);
  eq('signature png', inspectFileSignature(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])).extension, 'png');
  eq('signature pdf', inspectFileSignature(new TextEncoder().encode('%PDF-1.7')).extension, 'pdf');
  const svg = optimizeSVG('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100.12345 100"><!-- note --><rect width="10.12345"/></svg>');
  ok('svg comment removed', !svg.svg.includes('note'));
  ok('svg viewBox kept', svg.svg.includes('viewBox'));
  ok('svg smaller', svg.optimizedBytes < svg.originalBytes);
  throws('non-svg rejected', () => optimizeSVG('<html></html>'));
  eq('favicon sizes', faviconSizes(), [16, 32, 48, 64, 128, 180]);
  ok('favicon links include apple touch', buildFaviconLinks('favicon.png').includes('apple-touch-icon'));
}

/* ---------- Night 7: Finance tools ---------- */
console.log('\n[Night 7 Finance Tools]');
{
  const fuel = calcFuelCost({ distanceKm: 120, mileageKmPerLitre: 15, pricePerLitre: 280, passengers: 4 });
  eq('fuel litres', fuel.litres, 8);
  eq('fuel total', fuel.totalCost, 2240);
  eq('fuel per person', fuel.costPerPerson, 560);
  eq('fuel consumption style', calcFuelCost({ distanceKm: 200, consumptionPer100Km: 8, pricePerLitre: 300 }).litres, 16);
  throws('fuel zero distance rejected', () => calcFuelCost({ distanceKm: 0, mileageKmPerLitre: 15, pricePerLitre: 280 }));
  throws('fuel missing efficiency rejected', () => calcFuelCost({ distanceKm: 100, pricePerLitre: 280 }));
  const plan = planSavings({ goal: 120000, saved: 20000, monthly: 5000 });
  eq('savings months', plan.monthsNeeded, 20);
  eq('savings remaining', plan.remaining, 100000);
  eq('savings unreachable null', planSavings({ goal: 100000, saved: 0, monthly: 0 }).monthsNeeded, null);
  ok('savings interest helps', planSavings({ goal: 120000, saved: 20000, monthly: 5000, annualRatePct: 10 }).monthsNeeded < 20);
  eq('required monthly plain', requiredMonthly({ goal: 120000, saved: 20000, months: 20 }), 5000);
  const sub = createSubscription({ id: 's1', name: 'Hosting', amount: 1200, cycle: 'yearly', nextDate: '2027-01-15' });
  eq('subscription monthly equivalent', monthlyEquivalent(sub), 100);
  eq('subscription weekly equivalent', monthlyEquivalent(createSubscription({ name: 'Gym', amount: 300, cycle: 'weekly', nextDate: '2026-12-20' })), 1300);
  eq('total monthly cost', totalMonthlyCost([sub, createSubscription({ name: 'Music', amount: 500, cycle: 'monthly', nextDate: '2026-12-20' })]), 600);
  eq('days until', daysUntil('2026-12-20', '2026-12-13'), 7);
  const list = addSubscription([], sub);
  eq('add subscription', list.length, 1);
  throws('duplicate subscription id rejected', () => addSubscription(list, sub));
  eq('delete subscription', deleteSubscription(list, 's1').length, 0);
  const upcoming = upcomingRenewals([
    createSubscription({ id: 'a', name: 'A', amount: 100, cycle: 'monthly', nextDate: '2026-12-25' }),
    createSubscription({ id: 'b', name: 'B', amount: 100, cycle: 'monthly', nextDate: '2027-03-01' }),
  ], '2026-12-13', 30);
  eq('upcoming within 30 days', upcoming.length, 1);
  throws('bad subscription cycle rejected', () => createSubscription({ name: 'X', amount: 100, cycle: 'daily', nextDate: '2026-12-20' }));
  throws('bad subscription date rejected', () => createSubscription({ name: 'X', amount: 100, cycle: 'monthly', nextDate: '20-12-2026' }));
}


/* ---------- Night 8: Writing & study tools ---------- */
console.log('\n[Night 8 Writing Tools]');
{
  const ol = buildOutline({ title: 'Plan', lines: 'Intro\nBody\n  Point A\n  Point B\nEnd' });
  eq('outline items', ol.items.length, 5);
  eq('outline numbering', ol.items.map(i => i.number), ['1', '2', '2.1', '2.2', '3']);
  eq('outline top level', ol.topLevel, 3);
  ok('outline markdown', ol.markdown.includes('# Plan') && ol.markdown.includes('  - Point A'));
  throws('empty outline rejected', () => buildOutline({ lines: '  \n ' }));
  const heads = generateHeadlines({ topic: 'learn SEO', audience: 'shop owners', count: 10 });
  eq('headline count', heads.length, 10);
  eq('headlines unique', new Set(heads).size, 10);
  ok('headline contains topic', heads.every(h => h.toLowerCase().includes('learn seo') || h.toLowerCase().includes('shop owners')));
  throws('headline topic required', () => generateHeadlines({ topic: '' }));
  const entries = [
    { date: '2026-12-11', words: 600 }, { date: '2026-12-12', words: 500 },
    { date: '2026-12-13', words: 250 },
  ];
  const prog = writingGoalProgress({ dailyGoal: 500, entries, today: '2026-12-13' });
  eq('writing today words', prog.todayWords, 250);
  eq('writing percent', prog.percentToday, 50);
  eq('writing streak counts finished days', prog.streak, 2);
  eq('writing total', prog.totalWords, 1350);
  const logged = logWritingWords(entries, '2026-12-13', 700);
  eq('log replaces same day', logged.find(e => e.date === '2026-12-13').words, 700);
  eq('streak includes today when met', writingGoalProgress({ dailyGoal: 500, entries: logged, today: '2026-12-13' }).streak, 3);
  throws('bad goal rejected', () => writingGoalProgress({ dailyGoal: 0, entries: [] }));
  eq('subjects parsed', parseSubjects('Math | 5\nEnglish').map(x => x.weight), [5, 1]);
  throws('subject weight range', () => parseSubjects('Math | 9'));
  const plan = planStudySchedule({ subjects: 'Math | 3\nEnglish | 1', days: 4, hoursPerDay: 2, startDate: '2026-12-14' });
  eq('study total minutes', plan.totalMinutes, 480);
  eq('study allocation by weight', plan.allocations.map(a => a.minutes), [360, 120]);
  eq('study day plans', plan.dayPlans.length, 4);
  eq('study first date', plan.dayPlans[0].date, '2026-12-14');
  ok('study daily budget respected', plan.dayPlans.every(d => d.minutes <= 120));
  throws('study hours cap', () => planStudySchedule({ subjects: 'Math', days: 2, hoursPerDay: 20 }));
  const exam = examCountdown({ examDate: '2026-12-24', subject: 'Math', today: '2026-12-14' });
  eq('exam days left', exam.daysLeft, 10);
  eq('exam weeks', [exam.weeksLeft, exam.extraDays], [1, 3]);
  eq('exam today status', examCountdown({ examDate: '2026-12-14', today: '2026-12-14' }).status, 'today');
  eq('exam passed status', examCountdown({ examDate: '2026-12-01', today: '2026-12-14' }).status, 'passed');
  throws('exam bad date rejected', () => examCountdown({ examDate: '2026-02-30', today: '2026-12-14' }));
  const quiz = buildQuiz('Capital of Pakistan? | Islamabad | Karachi; Lahore\n2+2? | 4 | 3; 5');
  eq('quiz questions', quiz.length, 2);
  eq('quiz correct option present', quiz[0].options[quiz[0].answerIndex], 'Islamabad');
  ok('quiz answer not always first', quiz.some(q => q.answerIndex !== 0));
  eq('quiz perfect score', scoreQuiz(quiz, quiz.map(q => q.answerIndex)).percent, 100);
  eq('quiz zero score', scoreQuiz(quiz, [null, null]).correct, 0);
  throws('quiz duplicate correct rejected', () => buildQuiz('Q? | A | A; B'));
  throws('quiz missing wrong rejected', () => buildQuiz('Q? | A | '));
}

/* ---------- Night 8: Life tools ---------- */
console.log('\n[Night 8 Life Tools]');
{
  let list = addShoppingItem([], { id: 'a', name: 'Rice', store: 'Bazaar', qty: 2, price: 500 });
  list = addShoppingItem(list, { id: 'b', name: 'Milk', store: 'Dairy', qty: 1, price: 200, bought: true });
  eq('shopping count', shoppingTotals(list).count, 2);
  eq('shopping estimated total', shoppingTotals(list).estimatedTotal, 1200);
  eq('shopping remaining estimate', shoppingTotals(list).estimatedRemaining, 1000);
  eq('shopping groups', groupShoppingByStore(list).map(g => g.store), ['Bazaar', 'Dairy']);
  eq('shopping toggle', toggleShoppingItem(list, 'a').find(i => i.id === 'a').bought, true);
  eq('shopping delete', deleteShoppingItem(list, 'a').length, 1);
  throws('shopping duplicate id rejected', () => addShoppingItem(list, { id: 'a', name: 'Tea' }));
  throws('shopping name required', () => createShoppingItem({ name: '' }));
  const cmp = compareUnitPrices('Small | 450 | 1 | kg\nFamily | 1900 | 5 | kg\nLoose | 200 | 500 | g');
  eq('unit price best', cmp.best.name, 'Family');
  eq('unit price best per kg', cmp.best.pricePerBase, 380);
  approx('unit price saving percent', cmp.savingPercentVsWorst, 15.6, 0.01);
  throws('unit price mixed kinds rejected', () => compareUnitPrices('Rice | 100 | 1 | kg\nMilk | 100 | 1 | l'));
  throws('unit price bad unit rejected', () => parseUnitPriceLines('Rice | 100 | 1 | sack\nTea | 50 | 1 | kg'));
  const war = createWarranty({ id: 'w1', product: 'Phone', purchaseDate: '2026-01-15', warrantyMonths: 12 });
  eq('warranty expiry date', war.expiryDate, '2027-01-15');
  eq('warranty active', warrantyStatus(war, '2026-12-14').status, 'active');
  eq('warranty expiring soon', warrantyStatus(war, '2027-01-01').status, 'expiring-soon');
  eq('warranty expired', warrantyStatus(war, '2027-02-01').status, 'expired');
  const wars = addWarranty([], war);
  eq('warranty delete', deleteWarranty(wars, 'w1').length, 0);
  throws('warranty months required positive', () => createWarranty({ product: 'X', purchaseDate: '2026-01-01', warrantyMonths: 0 }));
  const rd = returnDeadline({ purchaseDate: '2026-12-01', windowDays: 14, today: '2026-12-14' });
  eq('return deadline date', rd.deadlineDate, '2026-12-15');
  eq('return days left', rd.daysLeft, 1);
  eq('return closed', returnDeadline({ purchaseDate: '2026-11-01', windowDays: 7, today: '2026-12-14' }).status, 'closed');
  const agenda = buildAgenda({ title: 'Team', startTime: '10:00', attendees: 'Ali, Sara', topics: 'Progress | 10 | Ali\nPlan | 20 | Sara' });
  eq('agenda total minutes', agenda.totalMinutes, 30);
  eq('agenda end time', agenda.endTime, '10:30');
  ok('agenda text has topics', agenda.text.includes('1. Progress (10 min, Ali)'));
  throws('agenda topic required', () => buildAgenda({ title: 'X', topics: '' }));
  throws('agenda bad time rejected', () => buildAgenda({ title: 'X', startTime: '25:00', topics: 'A | 5' }));
}

/* ---------- Night 8: Finance & converters ---------- */
console.log('\n[Night 8 Finance Tools]');
{
  let entries = addBudgetEntry([], { id: 'i1', type: 'income', category: 'Salary', amount: 80000, month: '2026-12' });
  entries = addBudgetEntry(entries, { id: 'e1', type: 'expense', category: 'Food', amount: 15000, month: '2026-12' });
  entries = addBudgetEntry(entries, { id: 'e2', type: 'expense', category: 'Rent', amount: 25000, month: '2026-12' });
  entries = addBudgetEntry(entries, { id: 'e3', type: 'expense', category: 'Food', amount: 9999, month: '2026-11' });
  const sum = summarizeBudget(entries, '2026-12');
  eq('budget income', sum.income, 80000);
  eq('budget expenses month only', sum.expenses, 40000);
  eq('budget balance', sum.balance, 40000);
  eq('budget savings rate', sum.savingsRatePercent, 50);
  eq('budget top category', sum.topExpenseCategory.category, 'Rent');
  eq('budget delete', deleteBudgetEntry(entries, 'e1').length, 3);
  throws('budget bad month rejected', () => createBudgetEntry({ type: 'income', category: 'Salary', amount: 1, month: '2026-13' }));
  throws('budget bad type rejected', () => createBudgetEntry({ type: 'gift', category: 'X', amount: 1, month: '2026-12' }));
  eq('categorize food', categorizeExpense('Grocery shopping').category, 'Food');
  eq('categorize bills', categorizeExpense('Electricity bill').category, 'Bills');
  eq('categorize other', categorizeExpense('Random purchase').category, 'Other');
  const cats = categorizeExpenses('Petrol | 3000\nMedicine | 1500\nBus fare | 500');
  eq('categorize grand total', cats.grandTotal, 5000);
  eq('categorize transport total', cats.totals.Transport, 3500);
  const nw = calcNetWorth({ assets: 'Bank | 85000\nCash | 12000', liabilities: 'Loan | 20000' });
  eq('net worth value', nw.netWorth, 77000);
  approx('net worth debt percent', nw.debtToAssetPercent, 20.6, 0.01);
  throws('net worth empty rejected', () => calcNetWorth({ assets: '', liabilities: '' }));
  approx('distance km to mile', convertDistance(100, 'km', 'mile'), 62.1371, 0.001);
  eq('distance inch to cm', convertDistance(1, 'inch', 'cm'), 2.54);
  eq('distance same unit', convertDistance(5, 'm', 'm'), 5);
  throws('distance negative rejected', () => convertDistance(-1, 'km', 'm'));
  throws('distance bad unit rejected', () => convertDistance(1, 'km', 'parsec'));
  eq('temp boiling c to f', convertTemperatureValue(100, 'c', 'f'), 212);
  eq('temp freezing f to c', convertTemperatureValue(32, 'f', 'c'), 0);
  approx('temp body c to k', convertTemperatureValue(37, 'c', 'k'), 310.15, 1e-9);
  throws('temp below absolute zero rejected', () => convertTemperatureValue(-300, 'c', 'f'));
}

/* ---------- Registry integrity (Night 8) ---------- */
console.log('\n[Registry]');
{
  eq('available count 118', AVAILABLE.length, 118);
  eq('total entries 206', allTools().length, 206);
  eq('coming soon 88', COMING_SOON.length, 88);
  const ids = allTools().map(t => t.id);
  eq('unique ids', new Set(ids).size, ids.length);
  ok('every available has mount', AVAILABLE.every(t => typeof t.mount === 'function'));
  ok('every available has name/desc/category', AVAILABLE.every(t => t.name && t.desc && t.category));
}

console.log(`\n==== ${pass} passed, ${fail} failed ====`);
if (fail) { console.log('Failed:', failures.join(', ')); process.exit(1); }