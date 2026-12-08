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

console.log(`\n==== ${pass} passed, ${fail} failed ====`);
if (fail) { console.log('Failed:', failures.join(', ')); process.exit(1); }