/* Night 7 data tools: CSV duplicate finder / cleaner / column mapper,
 * data format converter, MIME inspector, SVG optimizer, favicon preview.
 * Everything runs locally in the browser — no uploads, no external data. */
import { copyText, downloadFile, esc } from '../ui.js';
import { parseCSV } from './csv-viewer.js';

/* ---- Shared CSV writer (RFC 4180-style quoting) ---- */
/** Pure: serialise rows to CSV text, quoting fields that need it. */
export function toCSV(rows) {
  const cell = v => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return (rows || []).map(r => (r || []).map(cell).join(',')).join('\n');
}

function requireRows(rows, what = 'CSV data') {
  if (!Array.isArray(rows) || !rows.length)
    throw new Error(`Add ${what} with a header row first.`);
  return rows;
}

/* ---- 1. CSV Duplicate Row Finder ---- */
/**
 * Pure: find duplicate data rows (the first row is the header and is
 * excluded from the check). `indexes` are positions in the original
 * rows array, so the first data row is index 1. `duplicateRowCount`
 * is the number of extra copies beyond the first occurrence.
 */
export function findDuplicateRows(rows, { ignoreCase = false, trim = false } = {}) {
  if (!Array.isArray(rows) || rows.length < 2)
    return { totalRows: 0, duplicateGroups: [], duplicateRowCount: 0, uniqueRows: 0 };
  const keyOf = row => JSON.stringify((row || []).map(c => {
    let s = c === null || c === undefined ? '' : String(c);
    if (trim) s = s.trim();
    if (ignoreCase) s = s.toLowerCase();
    return s;
  }));
  const seen = new Map();
  rows.slice(1).forEach((row, i) => {
    const key = keyOf(row);
    if (!seen.has(key)) seen.set(key, { row: [...row], count: 0, indexes: [] });
    const g = seen.get(key);
    g.count++;
    g.indexes.push(i + 1);
  });
  const duplicateGroups = [...seen.values()].filter(g => g.count > 1);
  const totalRows = rows.length - 1;
  const duplicateRowCount = duplicateGroups.reduce((n, g) => n + g.count - 1, 0);
  return { totalRows, duplicateGroups, duplicateRowCount, uniqueRows: totalRows - duplicateRowCount };
}

export const csvDuplicateMeta = { id: 'csv-duplicate-finder', name: 'CSV Duplicate Row Finder', category: 'developer', icon: 'table', desc: 'Find repeated rows in CSV data and download a de-duplicated copy.' };
export function mountCSVDuplicates(el) {
  el.innerHTML = `
    <label for="dup-in">Paste CSV data (first row is the header)</label>
    <textarea id="dup-in" rows="7">name,city,score
Atta,Karachi,95
Ali,Lahore,88
Atta,Karachi,95
Sara,Islamabad,91
Ali,Lahore,88</textarea>
    <div class="check-row"><input type="checkbox" id="dup-case"><label for="dup-case" style="margin:0">Ignore letter case</label></div>
    <div class="check-row"><input type="checkbox" id="dup-trim" checked><label for="dup-trim" style="margin:0">Ignore spaces at cell edges</label></div>
    <div class="btn-row"><button class="btn primary" id="dup-run">Find Duplicates</button>
    <button class="btn" id="dup-dl">Download De-duplicated CSV</button></div>
    <div id="dup-out" aria-live="polite"></div>`;
  const out = el.querySelector('#dup-out');
  let deduped = '';
  const run = () => {
    try {
      const rows = requireRows(parseCSV(el.querySelector('#dup-in').value));
      const opts = { ignoreCase: el.querySelector('#dup-case').checked, trim: el.querySelector('#dup-trim').checked };
      const r = findDuplicateRows(rows, opts);
      const kept = new Set();
      const keyOf = row => JSON.stringify(row.map(c => {
        let s = String(c ?? '');
        if (opts.trim) s = s.trim();
        if (opts.ignoreCase) s = s.toLowerCase();
        return s;
      }));
      deduped = toCSV([rows[0], ...rows.slice(1).filter(row => {
        const k = keyOf(row);
        if (kept.has(k)) return false;
        kept.add(k); return true;
      })]);
      out.innerHTML = `<div class="result-box plain"><strong>${r.totalRows} data rows · ${r.uniqueRows} unique · ${r.duplicateRowCount} duplicate ${r.duplicateRowCount === 1 ? 'copy' : 'copies'} in ${r.duplicateGroups.length} ${r.duplicateGroups.length === 1 ? 'group' : 'groups'}</strong></div>` +
        (r.duplicateGroups.length
          ? r.duplicateGroups.map(g => `<div class="list-item"><div class="grow"><b>${esc(g.row.join(', '))}</b><small>appears ${g.count} times — data rows ${g.indexes.join(', ')}</small></div></div>`).join('')
          : '<p class="muted">No duplicate rows found.</p>');
    } catch (e) { deduped = ''; out.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  };
  el.querySelector('#dup-run').addEventListener('click', run);
  el.querySelector('#dup-dl').addEventListener('click', () => { if (!deduped) run(); if (deduped) downloadFile('nexora-deduped.csv', deduped + '\n', 'text/csv'); });
  run();
}

/* ---- 2. CSV Data Cleaner ---- */
/**
 * Pure: clean parsed CSV rows. The header row is always kept.
 * `trimmedCells` counts cells changed by trimming edge spaces.
 */
export function cleanCSVRows(rows, options = {}) {
  const opts = { trim: true, removeEmptyRows: true, removeDuplicateRows: false, normalizeSpaces: false, lowerHeaders: false, ...options };
  requireRows(rows);
  let trimmedCells = 0, removedEmpty = 0, removedDuplicates = 0;
  const cleanCell = c => {
    let s = c === null || c === undefined ? '' : String(c);
    if (opts.normalizeSpaces) s = s.replace(/\s+/g, ' ');
    if (opts.trim) { const t = s.trim(); if (t !== s) trimmedCells++; s = t; }
    return s;
  };
  let out = rows.map(r => (r || []).map(cleanCell));
  if (opts.lowerHeaders && out.length) out[0] = out[0].map(h => h.toLowerCase());
  if (opts.removeEmptyRows) {
    const before = out.length;
    out = out.filter((r, i) => i === 0 || r.some(c => c.trim() !== ''));
    removedEmpty = before - out.length;
  }
  if (opts.removeDuplicateRows) {
    const seen = new Set();
    const before = out.length;
    out = out.filter((r, i) => {
      if (i === 0) return true;
      const k = JSON.stringify(r);
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
    removedDuplicates = before - out.length;
  }
  return { rows: out, removedEmpty, removedDuplicates, trimmedCells };
}

export const csvCleanerMeta = { id: 'csv-data-cleaner', name: 'CSV Data Cleaner', category: 'developer', icon: 'check', desc: 'Trim spaces, drop empty and duplicate rows, and tidy CSV headers.' };
export function mountCSVCleaner(el) {
  el.innerHTML = `
    <label for="clean-in">Paste CSV data (first row is the header)</label>
    <textarea id="clean-in" rows="7">Name , City , Score
 Atta , Karachi , 95

Ali,Lahore,88
Atta,Karachi,95
 , , </textarea>
    <div class="check-row"><input type="checkbox" id="clean-trim" checked><label for="clean-trim" style="margin:0">Trim spaces at cell edges</label></div>
    <div class="check-row"><input type="checkbox" id="clean-empty" checked><label for="clean-empty" style="margin:0">Remove empty rows</label></div>
    <div class="check-row"><input type="checkbox" id="clean-dup"><label for="clean-dup" style="margin:0">Remove duplicate rows</label></div>
    <div class="check-row"><input type="checkbox" id="clean-norm"><label for="clean-norm" style="margin:0">Collapse repeated spaces inside cells</label></div>
    <div class="check-row"><input type="checkbox" id="clean-lower"><label for="clean-lower" style="margin:0">Make headers lowercase</label></div>
    <div class="btn-row"><button class="btn primary" id="clean-run">Clean CSV</button>
    <button class="btn" id="clean-copy">Copy Cleaned CSV</button>
    <button class="btn" id="clean-dl">Download Cleaned CSV</button></div>
    <div id="clean-stats" aria-live="polite"></div>
    <label for="clean-out">Cleaned CSV</label>
    <textarea id="clean-out" rows="7"></textarea>`;
  const stats = el.querySelector('#clean-stats'), outTa = el.querySelector('#clean-out');
  const run = () => {
    try {
      const r = cleanCSVRows(requireRows(parseCSV(el.querySelector('#clean-in').value)), {
        trim: el.querySelector('#clean-trim').checked,
        removeEmptyRows: el.querySelector('#clean-empty').checked,
        removeDuplicateRows: el.querySelector('#clean-dup').checked,
        normalizeSpaces: el.querySelector('#clean-norm').checked,
        lowerHeaders: el.querySelector('#clean-lower').checked,
      });
      outTa.value = toCSV(r.rows);
      stats.innerHTML = `<div class="result-box plain"><strong>${r.rows.length - 1} data rows kept · ${r.removedEmpty} empty removed · ${r.removedDuplicates} duplicates removed · ${r.trimmedCells} cells trimmed</strong></div>`;
    } catch (e) { outTa.value = ''; stats.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  };
  el.querySelector('#clean-run').addEventListener('click', run);
  el.querySelector('#clean-copy').addEventListener('click', e => copyText(outTa.value, e.currentTarget));
  el.querySelector('#clean-dl').addEventListener('click', () => { if (outTa.value) downloadFile('nexora-cleaned.csv', outTa.value + '\n', 'text/csv'); });
  run();
}

/* ---- 3. CSV Column Mapper ---- */
/** Pure: parse "Old Name -> New Name" lines ( "=" also accepted ). */
export function parseMapping(text) {
  const mapping = [];
  String(text ?? '').split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const m = /^(.+?)\s*(?:->|=)\s*(.*)$/.exec(line);
    if (!m || !m[1].trim())
      throw new Error(`Mapping line ${i + 1} is not valid. Use the form: Old Name -> New Name`);
    const from = m[1].trim();
    mapping.push({ from, to: m[2].trim() || from });
  });
  if (!mapping.length) throw new Error('Add at least one mapping line, like: name -> Full Name');
  return mapping;
}

/**
 * Pure: pick, reorder and rename columns. `mapping` is an array of
 * {from, to} in the desired output order. Throws if a `from` header
 * is not present in the CSV header row.
 */
export function mapCSVColumns(rows, mapping) {
  requireRows(rows);
  if (!Array.isArray(mapping) || !mapping.length)
    throw new Error('Add at least one column mapping.');
  const headers = rows[0].map(h => String(h ?? ''));
  const indexes = mapping.map(({ from }) => {
    let idx = headers.indexOf(from);
    if (idx === -1) idx = headers.findIndex(h => h.trim() === String(from).trim());
    if (idx === -1)
      throw new Error(`Column not found: "${from}". Available columns: ${headers.join(', ')}`);
    return idx;
  });
  return [
    mapping.map(({ from, to }) => (to === undefined || to === null || to === '' ? from : to)),
    ...rows.slice(1).map(r => indexes.map(i => r[i] ?? '')),
  ];
}

export const csvMapperMeta = { id: 'csv-column-mapper', name: 'CSV Column Mapper', category: 'developer', icon: 'swap', desc: 'Pick, reorder and rename CSV columns with simple mapping lines.' };
export function mountCSVMapper(el) {
  el.innerHTML = `
    <label for="map-in">Paste CSV data (first row is the header)</label>
    <textarea id="map-in" rows="5">name,city,score
Atta,Karachi,95
Ali,Lahore,88</textarea>
    <label for="map-lines">Column mapping — one per line, in the order you want them</label>
    <textarea id="map-lines" rows="4">name -> Full Name
score -> Score
city -> City</textarea>
    <div class="btn-row"><button class="btn primary" id="map-run">Map Columns</button>
    <button class="btn" id="map-copy">Copy Result</button>
    <button class="btn" id="map-dl">Download Mapped CSV</button></div>
    <div id="map-msg" aria-live="polite"></div>
    <label for="map-out">Mapped CSV</label>
    <textarea id="map-out" rows="5"></textarea>`;
  const msg = el.querySelector('#map-msg'), outTa = el.querySelector('#map-out');
  const run = () => {
    try {
      const rows = mapCSVColumns(
        requireRows(parseCSV(el.querySelector('#map-in').value)),
        parseMapping(el.querySelector('#map-lines').value));
      outTa.value = toCSV(rows);
      msg.innerHTML = `<div class="result-box plain"><strong>${rows.length - 1} data rows · ${rows[0].length} columns: ${esc(rows[0].join(', '))}</strong></div>`;
    } catch (e) { outTa.value = ''; msg.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  };
  el.querySelector('#map-run').addEventListener('click', run);
  el.querySelector('#map-copy').addEventListener('click', e => copyText(outTa.value, e.currentTarget));
  el.querySelector('#map-dl').addEventListener('click', () => { if (outTa.value) downloadFile('nexora-mapped.csv', outTa.value + '\n', 'text/csv'); });
  run();
}

/* ---- 4. Data Format Converter (JSON / CSV / YAML / Markdown) ---- */
function yamlScalar(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  const s = String(v);
  const plain = s !== '' && s === s.trim() && !/[:#\[\]{}&*!|>'"%@`,\n\r\t]/.test(s)
    && !/^[-?:](\s|$)/.test(s)
    && !/^(true|false|null|yes|no|on|off|~)$/i.test(s)
    && !/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(s);
  return plain ? s : JSON.stringify(s);
}
function emitYAML(value, indent = 0) {
  const pad = ' '.repeat(indent);
  if (Array.isArray(value)) {
    if (!value.length) return pad + '[]';
    const lines = [];
    for (const item of value) {
      if (item === null || typeof item !== 'object') lines.push(`${pad}- ${yamlScalar(item)}`);
      else {
        const nested = emitYAML(item, indent + 2).split('\n');
        nested[0] = `${pad}- ` + nested[0].slice(indent + 2);
        lines.push(...nested);
      }
    }
    return lines.join('\n');
  }
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value);
    if (!keys.length) return pad + '{}';
    const lines = [];
    for (const k of keys) {
      const v = value[k];
      if (v === null || typeof v !== 'object') lines.push(`${pad}${yamlScalar(k)}: ${yamlScalar(v)}`);
      else if (Array.isArray(v) && !v.length) lines.push(`${pad}${yamlScalar(k)}: []`);
      else if (!Array.isArray(v) && !Object.keys(v).length) lines.push(`${pad}${yamlScalar(k)}: {}`);
      else { lines.push(`${pad}${yamlScalar(k)}:`); lines.push(emitYAML(v, indent + 2)); }
    }
    return lines.join('\n');
  }
  return pad + yamlScalar(value);
}
function flatObjectsToRows(data) {
  if (!Array.isArray(data) || !data.length)
    throw new Error('JSON must be a non-empty array of flat objects, like [{"name":"Atta","city":"Karachi"}].');
  const headers = [];
  for (const item of data) {
    if (item === null || typeof item !== 'object' || Array.isArray(item))
      throw new Error('JSON must be an array of flat objects — every item must be an object.');
    for (const [k, v] of Object.entries(item)) {
      if (v !== null && typeof v === 'object')
        throw new Error(`Field "${k}" holds a nested value. Only flat objects (text, numbers, true/false, null) can become CSV or a Markdown table.`);
      if (!headers.includes(k)) headers.push(k);
    }
  }
  if (!headers.length) throw new Error('Those JSON objects have no fields to convert.');
  return [headers, ...data.map(item => headers.map(h => {
    const v = item[h];
    return v === null || v === undefined ? '' : String(v);
  }))];
}
function rowsToObjects(rows) {
  requireRows(rows);
  const seen = new Map();
  const headers = rows[0].map((h, i) => {
    let name = String(h ?? '').trim() || `column_${i + 1}`;
    const n = (seen.get(name) || 0) + 1;
    seen.set(name, n);
    if (n > 1) name = `${name}_${n}`;
    return name;
  });
  return rows.slice(1).map(r => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ''])));
}
function rowsToMarkdown(rows) {
  requireRows(rows);
  const cell = v => String(v ?? '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');
  const fmt = r => '| ' + r.map(cell).join(' | ') + ' |';
  return [fmt(rows[0]), '| ' + rows[0].map(() => '---').join(' | ') + ' |', ...rows.slice(1).map(fmt)].join('\n');
}

/**
 * Pure: convert between JSON, CSV, YAML and Markdown tables.
 * Supported: json->csv, json->yaml, json->markdown,
 * csv->json, csv->yaml, csv->markdown. Anything else throws.
 */
export function convertData(text, from, to) {
  const norm = f => ({ md: 'markdown', yml: 'yaml' }[String(f || '').trim().toLowerCase()] || String(f || '').trim().toLowerCase());
  const src = norm(from), dst = norm(to);
  const supported = ['json>csv', 'json>yaml', 'json>markdown', 'csv>json', 'csv>yaml', 'csv>markdown'];
  if (!supported.includes(`${src}>${dst}`))
    throw new Error(`Converting ${src || '?'} to ${dst || '?'} is not supported. Supported: JSON to CSV/YAML/Markdown, and CSV to JSON/YAML/Markdown.`);
  if (!String(text ?? '').trim()) throw new Error('Paste some data to convert first.');
  if (src === 'json') {
    let data;
    try { data = JSON.parse(text); }
    catch (e) { throw new Error(`That is not valid JSON: ${e.message}`); }
    if (dst === 'yaml') return emitYAML(data);
    const rows = flatObjectsToRows(data);
    return dst === 'csv' ? toCSV(rows) : rowsToMarkdown(rows);
  }
  const rows = requireRows(parseCSV(text));
  if (dst === 'json') return JSON.stringify(rowsToObjects(rows), null, 2);
  if (dst === 'yaml') return emitYAML(rowsToObjects(rows));
  return rowsToMarkdown(rows);
}

export const dataFormatMeta = { id: 'data-format-converter', name: 'Data Format Converter', category: 'developer', icon: 'swap', desc: 'Convert between JSON, CSV, YAML and Markdown tables — all locally.' };
export function mountDataFormat(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="fmt-from">From</label><select id="fmt-from">
        <option value="json" selected>JSON</option><option value="csv">CSV</option></select></div>
      <div><label for="fmt-to">To</label><select id="fmt-to">
        <option value="csv" selected>CSV</option><option value="json">JSON</option>
        <option value="yaml">YAML</option><option value="markdown">Markdown table</option></select></div>
    </div>
    <label for="fmt-in">Data to convert</label>
    <textarea id="fmt-in" rows="7">[
  {"name": "Atta", "city": "Karachi", "score": 95},
  {"name": "Ali", "city": "Lahore", "score": 88}
]</textarea>
    <div class="btn-row"><button class="btn primary" id="fmt-run">Convert</button>
    <button class="btn" id="fmt-copy">Copy Result</button>
    <button class="btn" id="fmt-dl">Download Result</button></div>
    <div id="fmt-msg" aria-live="polite"></div>
    <label for="fmt-out">Converted data</label>
    <textarea id="fmt-out" rows="7"></textarea>`;
  const msg = el.querySelector('#fmt-msg'), outTa = el.querySelector('#fmt-out');
  const extMime = { csv: ['csv', 'text/csv'], json: ['json', 'application/json'], yaml: ['yaml', 'text/yaml'], markdown: ['md', 'text/markdown'] };
  const run = () => {
    try {
      outTa.value = convertData(el.querySelector('#fmt-in').value,
        el.querySelector('#fmt-from').value, el.querySelector('#fmt-to').value);
      msg.innerHTML = '';
    } catch (e) { outTa.value = ''; msg.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  };
  el.querySelector('#fmt-run').addEventListener('click', run);
  el.querySelector('#fmt-copy').addEventListener('click', e => copyText(outTa.value, e.currentTarget));
  el.querySelector('#fmt-dl').addEventListener('click', () => {
    if (!outTa.value) return;
    const [ext, mime] = extMime[el.querySelector('#fmt-to').value] || ['txt', 'text/plain'];
    downloadFile(`nexora-converted.${ext}`, outTa.value + '\n', mime);
  });
  run();
}

/* ---- 5. MIME Type Inspector ---- */
export const MIME_TYPES = {
  html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript',
  mjs: 'text/javascript', ts: 'text/typescript', jsx: 'text/jsx', tsx: 'text/tsx',
  json: 'application/json', map: 'application/json', xml: 'application/xml',
  txt: 'text/plain', log: 'text/plain', md: 'text/markdown', csv: 'text/csv',
  yaml: 'text/yaml', yml: 'text/yaml', toml: 'application/toml', ini: 'text/plain',
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp', ico: 'image/x-icon',
  bmp: 'image/bmp', avif: 'image/avif', tif: 'image/tiff', tiff: 'image/tiff',
  mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
  flac: 'audio/flac', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
  avi: 'video/x-msvideo', mkv: 'video/x-matroska',
  zip: 'application/zip', gz: 'application/gzip', tar: 'application/x-tar',
  rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  odt: 'application/vnd.oasis.opendocument.text', rtf: 'application/rtf',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
  eot: 'application/vnd.ms-fontobject', wasm: 'application/wasm',
  bin: 'application/octet-stream', exe: 'application/x-msdownload',
  dmg: 'application/x-apple-diskimage', iso: 'application/x-iso9660-image',
  apk: 'application/vnd.android.package-archive', epub: 'application/epub+zip',
  jar: 'application/java-archive', sh: 'application/x-sh', py: 'text/x-python',
  php: 'application/x-httpd-php', rb: 'text/x-ruby', go: 'text/x-go',
  rs: 'text/rust', c: 'text/x-c', cpp: 'text/x-c++', h: 'text/x-c',
  java: 'text/x-java-source', webmanifest: 'application/manifest+json',
  rss: 'application/rss+xml', atom: 'application/atom+xml',
  ics: 'text/calendar', vcf: 'text/vcard',
};

/** Pure: MIME type for an extension or filename, or null if unknown. */
export function mimeForExtension(extOrFilename) {
  const s = String(extOrFilename ?? '').trim().toLowerCase();
  if (!s) return null;
  const ext = s.includes('.') ? s.split('.').pop() : s.replace(/^\./, '');
  return MIME_TYPES[ext] || null;
}

/**
 * Pure: identify a file from its first bytes (magic numbers).
 * Returns {detected, type, mime, extension}. Plain text is reported
 * as Text; anything unrecognised is honestly Unknown.
 */
export function inspectFileSignature(bytes) {
  let b;
  if (bytes instanceof ArrayBuffer) b = new Uint8Array(bytes);
  else if (ArrayBuffer.isView(bytes)) b = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  else if (Array.isArray(bytes)) b = Uint8Array.from(bytes);
  else b = new Uint8Array(0);
  const starts = sig => sig.every((v, i) => b[i] === v);
  const ascii = (from, len) => String.fromCharCode(...b.slice(from, from + len));
  const found = (type, mime, extension) => ({ detected: true, type, mime, extension });
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return found('PNG image', 'image/png', 'png');
  if (starts([0xff, 0xd8, 0xff])) return found('JPEG image', 'image/jpeg', 'jpg');
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return found('GIF image', 'image/gif', 'gif');
  if (ascii(0, 4) === '%PDF') return found('PDF document', 'application/pdf', 'pdf');
  if (starts([0x50, 0x4b, 0x03, 0x04]) || starts([0x50, 0x4b, 0x05, 0x06]) || starts([0x50, 0x4b, 0x07, 0x08]))
    return found('ZIP archive', 'application/zip', 'zip');
  if (ascii(0, 3) === 'ID3' || starts([0xff, 0xfb]) || starts([0xff, 0xf3]) || starts([0xff, 0xf2]))
    return found('MP3 audio', 'audio/mpeg', 'mp3');
  if (b.length >= 8 && ascii(4, 4) === 'ftyp') return found('MP4 video', 'video/mp4', 'mp4');
  if (b.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') return found('WebP image', 'image/webp', 'webp');
  if (b.length) {
    let text = null;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { text = null; }
    if (text !== null && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text))
      return found('Plain text', 'text/plain', 'txt');
  }
  return { detected: false, type: 'Unknown', mime: null, extension: null };
}

export const mimeMeta = { id: 'mime-type-inspector', name: 'MIME Type Inspector', category: 'developer', icon: 'hash', desc: 'Look up a file extension MIME type and check a real file signature against it.' };
export function mountMime(el) {
  el.innerHTML = `
    <label for="mime-name">Filename or extension</label>
    <input type="text" id="mime-name" value="photo.png">
    <div class="btn-row"><button class="btn primary" id="mime-lookup">Look Up MIME Type</button></div>
    <div id="mime-lookup-out" aria-live="polite"></div>
    <label for="mime-file">Or pick a real file to inspect its first bytes (it never leaves your device)</label>
    <input type="file" id="mime-file">
    <div id="mime-file-out" aria-live="polite"></div>`;
  const lookupOut = el.querySelector('#mime-lookup-out');
  const lookup = () => {
    const name = el.querySelector('#mime-name').value.trim();
    const mime = mimeForExtension(name);
    lookupOut.innerHTML = mime
      ? `<div class="result-box plain"><strong>${esc(name)}</strong> → <strong>${esc(mime)}</strong></div>`
      : `<div class="result-box plain">No known MIME type for "${esc(name || '(empty)')}". Try a filename like report.pdf or just an extension like pdf.</div>`;
  };
  el.querySelector('#mime-lookup').addEventListener('click', lookup);
  el.querySelector('#mime-file').addEventListener('change', async e => {
    const file = e.target.files[0];
    const out = el.querySelector('#mime-file-out');
    if (!file) return;
    try {
      const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
      const detected = inspectFileSignature(head);
      const declared = mimeForExtension(file.name);
      const browserType = file.type || 'not reported by the browser';
      const mismatch = declared && detected.mime && declared !== detected.mime;
      out.innerHTML = `<div class="result-box plain">
        <strong>${esc(file.name)}</strong> (${file.size.toLocaleString()} bytes)<br>
        Declared by extension: <strong>${esc(declared || 'unknown')}</strong><br>
        Browser-reported type: <strong>${esc(browserType)}</strong><br>
        Detected from file signature: <strong>${esc(detected.type)}${detected.mime ? ' (' + esc(detected.mime) + ')' : ''}</strong>
        ${mismatch ? '<br><strong>Warning: the extension does not match the real file content.</strong>' : ''}
        ${!detected.detected ? '<br>The signature is not one this tool recognises, so no content type is claimed.' : ''}
      </div>`;
    } catch { out.innerHTML = '<div class="result-box plain">Could not read that file.</div>'; }
  });
  lookup();
}

/* ---- 6. SVG Optimizer ---- */
/**
 * Pure: shrink SVG markup — removes comments, <metadata> and editor
 * (Inkscape/Sodipodi) elements and attributes, collapses whitespace
 * between tags and rounds long decimals to 2 places. The viewBox is
 * always kept. Throws if the input has no <svg> element.
 */
export function optimizeSVG(svg) {
  const input = String(svg ?? '');
  if (!/<svg[\s>]/i.test(input))
    throw new Error('That does not look like SVG — no <svg> element found.');
  const byteLen = s => new TextEncoder().encode(s).length;
  const originalBytes = byteLen(input);
  let out = input
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata\s*>/gi, '')
    .replace(/<metadata[^>]*\/>/gi, '')
    .replace(/<(?:inkscape|sodipodi):[\w-]+(?:\s[^>]*)?>[\s\S]*?<\/(?:inkscape|sodipodi):[\w-]+\s*>/gi, '')
    .replace(/<(?:inkscape|sodipodi):[\w-]+(?:\s[^>]*)?\/>/gi, '')
    .replace(/\s+(?:xmlns:(?:inkscape|sodipodi)|(?:inkscape|sodipodi):[\w-]+)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/\s+(?:inkscape|sodipodi):[\w-]+(?=[\s/>])/gi, '');
  // Round long decimals and tidy spacing inside tags only (quote-aware,
  // so text content and attribute values keep their meaning).
  out = out.replace(/<[^>]+>/g, tag => {
    const rounded = tag.replace(/-?\d+\.\d{3,}/g, m => {
      const n = Number(m).toFixed(2).replace(/\.?0+$/, '');
      return n === '-0' ? '0' : n;
    });
    return rounded.replace(/\s+(\/?>)$/, '$1');
  });
  out = out.replace(/>\s+</g, '><').trim();
  const optimizedBytes = byteLen(out);
  const savedPct = originalBytes
    ? Math.round(((originalBytes - optimizedBytes) / originalBytes) * 1000) / 10
    : 0;
  return { svg: out, originalBytes, optimizedBytes, savedPct };
}

export const svgOptimizerMeta = { id: 'svg-optimizer', name: 'SVG Optimizer', category: 'developer', icon: 'palette', desc: 'Shrink SVG markup by removing editor clutter and rounding decimals — viewBox kept.' };
export function mountSVGOptimizer(el) {
  el.innerHTML = `
    <label for="svg-in">Paste SVG markup</label>
    <textarea id="svg-in" rows="8"><!-- Created with an editor -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 100.00000 100.00000" width="100" height="100">
  <metadata><rdf>Editor metadata that nobody needs</rdf></metadata>
  <circle inkscape:label="dot" cx="50.123456" cy="49.987654" r="40.555555" fill="#065f46" />
</svg></textarea>
    <div class="btn-row"><button class="btn primary" id="svg-run">Optimize SVG</button>
    <button class="btn" id="svg-copy">Copy Optimized SVG</button>
    <button class="btn" id="svg-dl">Download .svg</button></div>
    <div id="svg-stats" aria-live="polite"></div>
    <label for="svg-out">Optimized SVG</label>
    <textarea id="svg-out" rows="6"></textarea>`;
  const stats = el.querySelector('#svg-stats'), outTa = el.querySelector('#svg-out');
  const run = () => {
    try {
      const r = optimizeSVG(el.querySelector('#svg-in').value);
      outTa.value = r.svg;
      stats.innerHTML = `<div class="result-box plain"><strong>${r.originalBytes} bytes → ${r.optimizedBytes} bytes · saved ${r.savedPct}%</strong></div>`;
    } catch (e) { outTa.value = ''; stats.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  };
  el.querySelector('#svg-run').addEventListener('click', run);
  el.querySelector('#svg-copy').addEventListener('click', e => copyText(outTa.value, e.currentTarget));
  el.querySelector('#svg-dl').addEventListener('click', () => { if (outTa.value) downloadFile('nexora-optimized.svg', outTa.value + '\n', 'image/svg+xml'); });
  run();
}

/* ---- 7. Favicon Preview Tester ---- */
/** Pure: the favicon sizes this tool previews and generates tags for. */
export function faviconSizes() {
  return [16, 32, 48, 64, 128, 180];
}

/** Pure: ready-to-paste <link> tags for a favicon file. */
export function buildFaviconLinks(filename) {
  const name = String(filename ?? '').trim() || 'favicon.ico';
  const href = name.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const type = mimeForExtension(name);
  const typeAttr = type ? ` type="${type}"` : '';
  return faviconSizes().map(size => size === 180
    ? `<link rel="apple-touch-icon" sizes="180x180" href="${href}">`
    : `<link rel="icon"${typeAttr} sizes="${size}x${size}" href="${href}">`).join('\n');
}

export const faviconMeta = { id: 'favicon-preview-tester', name: 'Favicon Preview Tester', category: 'developer', icon: 'eye', desc: 'Preview your favicon at real browser sizes on light and dark, with ready link tags.' };
export function mountFavicon(el) {
  el.innerHTML = `
    <label for="fav-file">Choose your favicon image (PNG, ICO or SVG — it never leaves your device)</label>
    <input type="file" id="fav-file" accept="image/*,.ico">
    <label for="fav-name">Favicon filename used in the link tags</label>
    <input type="text" id="fav-name" value="favicon.ico">
    <div id="fav-preview" aria-live="polite"><p class="muted">Choose an image above to preview it at ${faviconSizes().join(', ')} px on light and dark backgrounds.</p></div>
    <label for="fav-links">Link tags to paste into your page head</label>
    <textarea id="fav-links" rows="6"></textarea>
    <div class="btn-row"><button class="btn" id="fav-copy">Copy Link Tags</button></div>`;
  const preview = el.querySelector('#fav-preview');
  const nameInput = el.querySelector('#fav-name');
  const linksTa = el.querySelector('#fav-links');
  let objectUrl = null;
  const updateLinks = () => { linksTa.value = buildFaviconLinks(nameInput.value); };
  nameInput.addEventListener('input', updateLinks);
  el.querySelector('#fav-file').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    nameInput.value = file.name;
    updateLinks();
    const box = (size, dark) => `
      <div style="display:inline-flex;flex-direction:column;align-items:center;gap:6px;margin:6px">
        <span style="display:flex;align-items:center;justify-content:center;width:${Math.max(size, 40)}px;height:${Math.max(size, 40)}px;border-radius:8px;background:${dark ? '#111827' : '#ffffff'};border:1px solid var(--border,#ccc)">
          <img src="${objectUrl}" alt="Favicon preview at ${size} pixels on ${dark ? 'dark' : 'light'}" width="${size}" height="${size}" style="width:${size}px;height:${size}px">
        </span><small>${size}×${size} ${dark ? 'dark' : 'light'}</small>
      </div>`;
    preview.innerHTML = `<div class="result-box plain"><strong>${esc(file.name)}</strong> — check the small sizes stay readable.</div>`
      + faviconSizes().map(s => box(s, false)).join('')
      + '<div>' + faviconSizes().map(s => box(s, true)).join('') + '</div>';
  });
  el.querySelector('#fav-copy').addEventListener('click', e => copyText(linksTa.value, e.currentTarget));
  updateLinks();
}
