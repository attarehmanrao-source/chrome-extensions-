/* Tool 191 — CSV Viewer (proper parser: quoted fields, commas in quotes, CRLF). */
import { toast, esc } from '../ui.js';

const MAX_DISPLAY_ROWS = 500;

/** Pure: parse CSV text into rows of strings (RFC 4180-style). */
export function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false, i = 0;
  const src = String(text || '');
  const pushField = () => { row.push(field); field = ''; };
  const pushRow = () => { pushField(); rows.push(row); row = []; };
  while (i < src.length) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 2; }
        else { inQuotes = false; i++; }
      } else { field += ch; i++; }
    } else if (ch === '"') {
      // A quote only opens a quoted field at the start of a field.
      if (field === '') { inQuotes = true; i++; }
      else { field += ch; i++; }
    } else if (ch === ',') { pushField(); i++; }
    else if (ch === '\r') { if (src[i + 1] === '\n') i++; pushRow(); i++; }
    else if (ch === '\n') { pushRow(); i++; }
    else { field += ch; i++; }
  }
  // Trailing content (a file without a final newline still has a last row).
  if (field !== '' || row.length) pushRow();
  // Drop a single trailing empty row caused by a final newline.
  while (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') rows.pop();
  // Normalise ragged rows to the widest width.
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return rows.map(r => (r.length < width ? [...r, ...Array(width - r.length).fill('')] : r));
}

/** Pure: stats for parsed rows (first row treated as the header). */
export function csvStats(rows) {
  if (!rows.length) return { totalRows: 0, dataRows: 0, cols: 0, headers: [] };
  const headers = rows[0];
  return {
    totalRows: rows.length,
    dataRows: rows.length - 1,
    cols: headers.length,
    headers,
    emptyCells: headers.map((_, c) => rows.slice(1).filter(r => r[c] === '').length),
  };
}

export const csvViewerMeta = {
  id: 'csv-viewer', name: 'CSV Viewer', category: 'developer',
  icon: 'table', desc: 'Open CSV data as a clean table — paste it or pick a local file.',
};

export function mountCSVViewer(el) {
  el.innerHTML = `
    <label for="csv-text">Paste CSV data</label>
    <textarea id="csv-text" rows="6" placeholder="name,age,city&#10;Ali,28,Karachi&#10;Sara,31,Lahore"></textarea>
    <div class="row">
      <div><label for="csv-file">Or pick a local .csv file</label><input type="file" id="csv-file" accept=".csv,text/csv"></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="csv-parse">View as Table</button>
      <button class="btn" id="csv-clear">Clear</button>
    </div>
    <div id="csv-out"></div>
    <p class="muted">Your file is read only in this browser — nothing is uploaded.</p>`;
  const out = el.querySelector('#csv-out');
  const ta = el.querySelector('#csv-text');

  function render(text) {
    let rows;
    try { rows = parseCSV(text); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">Could not parse this CSV: ${esc(e.message)}</div>`; return; }
    if (!rows.length) { out.innerHTML = '<div class="empty">No rows found — paste CSV data or pick a file.</div>'; return; }
    const s = csvStats(rows);
    const shown = rows.slice(0, MAX_DISPLAY_ROWS);
    out.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><b>${s.dataRows}</b><span>Data rows</span></div>
        <div class="stat"><b>${s.cols}</b><span>Columns</span></div>
        <div class="stat"><b>${s.emptyCells.reduce((a, b) => a + b, 0)}</b><span>Empty cells</span></div>
      </div>
      ${rows.length > MAX_DISPLAY_ROWS ? `<p class="muted">Showing the first ${MAX_DISPLAY_ROWS} rows of ${rows.length}.</p>` : ''}
      <div style="overflow-x:auto;margin-top:14px">
      <table style="border-collapse:collapse;width:100%;font-size:14px">
        <thead><tr>${s.headers.map(h => `<th style="text-align:left;padding:8px 10px;border-bottom:2px solid var(--border);white-space:nowrap">${esc(h || '(empty)')}</th>`).join('')}</tr></thead>
        <tbody>${shown.slice(1).map(r => `<tr>${r.map(c => `<td style="padding:7px 10px;border-bottom:1px solid var(--border);white-space:nowrap">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`;
  }
  el.querySelector('#csv-parse').addEventListener('click', () => {
    if (!ta.value.trim()) { toast('Paste CSV data or pick a file first.'); return; }
    render(ta.value);
  });
  el.querySelector('#csv-clear').addEventListener('click', () => { ta.value = ''; out.innerHTML = ''; });
  el.querySelector('#csv-file').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      ta.value = await f.text();
      render(ta.value);
      toast(`Loaded ${f.name}`);
    } catch { toast('Could not read that file.'); }
  });
}
