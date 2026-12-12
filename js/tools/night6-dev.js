/* Night 6 developer tools: text diff, Markdown preview/table, file checksum,
 * CSS shadow and border-radius generators. All local, no uploads. */
import { copyText, downloadFile, esc } from '../ui.js';

/* ---- Text Diff (line-level LCS) ---- */
export function diffLines(aText, bText) {
  const a = String(aText).split('\n');
  const b = String(bText).split('\n');
  if (a.length > 2000 || b.length > 2000) throw new Error('Keep each text under 2,000 lines for the diff.');
  const dp = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let x = a.length - 1; x >= 0; x--)
    for (let y = b.length - 1; y >= 0; y--)
      dp[x][y] = a[x] === b[y] ? dp[x + 1][y + 1] + 1 : Math.max(dp[x + 1][y], dp[x][y + 1]);
  const rows = [];
  let x = 0, y = 0;
  while (x < a.length && y < b.length) {
    if (a[x] === b[y]) { rows.push({ type: 'same', text: a[x] }); x++; y++; }
    else if (dp[x + 1][y] >= dp[x][y + 1]) { rows.push({ type: 'removed', text: a[x] }); x++; }
    else { rows.push({ type: 'added', text: b[y] }); y++; }
  }
  while (x < a.length) rows.push({ type: 'removed', text: a[x++] });
  while (y < b.length) rows.push({ type: 'added', text: b[y++] });
  return {
    rows,
    added: rows.filter(r => r.type === 'added').length,
    removed: rows.filter(r => r.type === 'removed').length,
    same: rows.filter(r => r.type === 'same').length,
  };
}
export const textDiffMeta = { id: 'text-diff-checker', name: 'Text Diff Checker', category: 'developer', icon: 'text', desc: 'Compare two texts line by line — added, removed and unchanged lines.' };
export function mountTextDiff(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="diff-a">Original text</label><textarea id="diff-a" rows="7">Line one
Line two
Line three</textarea></div>
      <div><label for="diff-b">New text</label><textarea id="diff-b" rows="7">Line one
Line 2 changed
Line three
Line four</textarea></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="diff-run">Compare</button></div>
    <div id="diff-out" aria-live="polite"></div>`;
  const out = el.querySelector('#diff-out');
  const run = () => {
    try {
      const d = diffLines(el.querySelector('#diff-a').value, el.querySelector('#diff-b').value);
      const sign = { added: '+', removed: '−', same: ' ' };
      out.innerHTML = `<div class="result-box plain"><strong>${d.added} added · ${d.removed} removed · ${d.same} unchanged</strong></div>` +
        d.rows.map(r => `<div class="list-item"><div class="grow"><b>${sign[r.type]} ${esc(r.text) || '&nbsp;'}</b><small>${r.type}</small></div></div>`).join('');
    } catch (e) { out.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  };
  el.querySelector('#diff-run').addEventListener('click', run);
  run();
}

/* ---- Markdown Previewer (escape first, then format — no raw HTML) ---- */
function inlineMd(s) {
  return s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}
export function markdownToHtml(md) {
  const lines = esc(String(md)).split('\n');
  const html = [];
  let inList = false, inCode = false, codeBuf = [];
  const closeList = () => { if (inList) { html.push('</ul>'); inList = false; } };
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) { html.push(`<pre><code>${codeBuf.join('\n')}</code></pre>`); codeBuf = []; inCode = false; }
      else { closeList(); inCode = true; }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { closeList(); html.push(`<h${h[1].length}>${inlineMd(h[2])}</h${h[1].length}>`); continue; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { closeList(); html.push('<hr>'); continue; }
    const li = /^\s*[-*]\s+(.*)$/.exec(line);
    if (li) { if (!inList) { html.push('<ul>'); inList = true; } html.push(`<li>${inlineMd(li[1])}</li>`); continue; }
    closeList();
    if (/^&gt;\s?/.test(line)) { html.push(`<blockquote>${inlineMd(line.replace(/^&gt;\s?/, ''))}</blockquote>`); continue; }
    if (line.trim()) html.push(`<p>${inlineMd(line)}</p>`);
  }
  closeList();
  if (inCode) html.push(`<pre><code>${codeBuf.join('\n')}</code></pre>`);
  return html.join('\n');
}
export const markdownPreviewMeta = { id: 'markdown-previewer', name: 'Markdown Previewer', category: 'developer', icon: 'text', desc: 'Preview Markdown as formatted text — raw HTML is escaped, never run.' };
export function mountMarkdownPreview(el) {
  el.innerHTML = `
    <label for="md-in">Markdown</label>
    <textarea id="md-in" rows="8"># Hello NEXORA
This is **bold**, this is *italic*, and \`code\` works too.
- First point
- Second point
> A wise quote</textarea>
    <div class="btn-row"><button class="btn primary" id="md-run">Preview</button>
    <button class="btn" id="md-copy">Copy HTML</button></div>
    <div id="md-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#md-out');
  let lastHtml = '';
  const run = () => { lastHtml = markdownToHtml(el.querySelector('#md-in').value); out.innerHTML = lastHtml || 'Nothing to preview.'; };
  el.querySelector('#md-run').addEventListener('click', run);
  el.querySelector('#md-copy').addEventListener('click', e => copyText(lastHtml, e.currentTarget));
  run();
}

/* ---- Markdown Table Generator ---- */
export function buildMarkdownTable(text, alignments = []) {
  const rows = String(text).split('\n').map(l => l.trim()).filter(Boolean)
    .map(l => l.split(/[|,\t]/).map(c => c.trim().replace(/\|/g, '\\|')));
  if (!rows.length) throw new Error('Add at least a header row, like: Name | City | Age');
  const cols = Math.max(...rows.map(r => r.length));
  const pad = r => [...r, ...Array(cols - r.length).fill('')];
  const sep = Array.from({ length: cols }, (_, i) =>
    alignments[i] === 'center' ? ':---:' : alignments[i] === 'right' ? '---:' : '---');
  const fmt = r => '| ' + pad(r).join(' | ') + ' |';
  return [fmt(rows[0]), '| ' + sep.join(' | ') + ' |', ...rows.slice(1).map(fmt)].join('\n');
}
export const markdownTableMeta = { id: 'markdown-table-generator', name: 'Markdown Table Generator', category: 'developer', icon: 'table', desc: 'Turn simple rows into a clean Markdown table.' };
export function mountMarkdownTable(el) {
  el.innerHTML = `
    <label for="mt-in">One row per line, cells separated by | (first row is the header)</label>
    <textarea id="mt-in" rows="5">Name | City | Score
Atta | Karachi | 95
Ali | Lahore | 88</textarea>
    <div class="btn-row"><button class="btn primary" id="mt-run">Build Table</button>
    <button class="btn" id="mt-copy">Copy Markdown</button></div>
    <div id="mt-out" class="result-box" aria-live="polite"></div>`;
  const out = el.querySelector('#mt-out');
  const run = () => {
    try { out.textContent = buildMarkdownTable(el.querySelector('#mt-in').value); }
    catch (e) { out.textContent = e.message; }
  };
  el.querySelector('#mt-run').addEventListener('click', run);
  el.querySelector('#mt-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- File Checksum (SHA family via WebCrypto; MD5 is not in WebCrypto) ---- */
export function bytesToHex(buffer) {
  return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export async function shaHex(algorithm, buffer, subtle) {
  const digest = await subtle.digest(algorithm, buffer);
  return bytesToHex(digest);
}
export const checksumMeta = { id: 'file-checksum-calculator', name: 'File Checksum Calculator', category: 'developer', icon: 'hash', desc: 'SHA-256 / SHA-384 / SHA-512 checksum of any file or text — computed on your device.' };
export function mountChecksum(el) {
  el.innerHTML = `
    <label for="cs-file">Choose a file (it never leaves your device)</label>
    <input type="file" id="cs-file">
    <label for="cs-text">…or type text to hash</label>
    <textarea id="cs-text" rows="3">Hello NEXORA</textarea>
    <div class="btn-row"><button class="btn primary" id="cs-run">Calculate Checksums</button>
    <button class="btn" id="cs-copy">Copy Result</button></div>
    <div id="cs-out" class="result-box" aria-live="polite">Result appears here.</div>
    <p class="muted">SHA-256, SHA-384 and SHA-512 via your browser's WebCrypto. MD5 is not offered: browsers do not provide it and it is too weak to verify files.</p>`;
  const out = el.querySelector('#cs-out');
  el.querySelector('#cs-run').addEventListener('click', async () => {
    try {
      if (!globalThis.crypto?.subtle) throw new Error('WebCrypto is not available in this browser context.');
      const file = el.querySelector('#cs-file').files[0];
      const buffer = file ? await file.arrayBuffer()
        : new TextEncoder().encode(el.querySelector('#cs-text').value).buffer;
      const lines = [];
      for (const algo of ['SHA-256', 'SHA-384', 'SHA-512'])
        lines.push(`${algo}: ${await shaHex(algo, buffer, crypto.subtle)}`);
      out.textContent = (file ? `File: ${file.name} (${file.size.toLocaleString()} bytes)\n` : 'Text input\n') + lines.join('\n');
    } catch (e) { out.textContent = e.message; }
  });
  el.querySelector('#cs-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
}

/* ---- CSS Shadow Generator ---- */
export function buildBoxShadow({ x = 0, y = 8, blur = 24, spread = 0, color = '#000000', opacity = 25, inset = false } = {}) {
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || 0));
  const m = /^#([0-9a-f]{6})$/i.exec(String(color).trim());
  const hex = m ? m[1] : '000000';
  const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
  const a = (clamp(opacity, 0, 100) / 100).toFixed(2).replace(/0$/, '');
  return `${inset ? 'inset ' : ''}${clamp(x, -100, 100)}px ${clamp(y, -100, 100)}px ${clamp(blur, 0, 200)}px ${clamp(spread, -100, 100)}px rgba(${r}, ${g}, ${b}, ${a})`;
}
export const shadowMeta = { id: 'css-shadow-generator', name: 'CSS Shadow Generator', category: 'developer', icon: 'palette', desc: 'Build a CSS box-shadow with sliders and a live preview.' };
export function mountShadow(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="sh-x">X offset (px)</label><input type="range" id="sh-x" min="-50" max="50" value="0"></div>
      <div><label for="sh-y">Y offset (px)</label><input type="range" id="sh-y" min="-50" max="50" value="8"></div>
      <div><label for="sh-blur">Blur (px)</label><input type="range" id="sh-blur" min="0" max="100" value="24"></div></div>
    <div class="row">
      <div><label for="sh-spread">Spread (px)</label><input type="range" id="sh-spread" min="-30" max="30" value="0"></div>
      <div><label for="sh-op">Opacity %</label><input type="range" id="sh-op" min="0" max="100" value="25"></div>
      <div><label for="sh-color">Colour</label><input type="color" id="sh-color" value="#000000"></div></div>
    <div id="sh-preview" style="margin:28px auto;width:180px;height:110px;border-radius:14px;background:var(--surface,#fff);border:1px solid var(--border,#ccc);display:flex;align-items:center;justify-content:center">Preview</div>
    <div id="sh-out" class="result-box" aria-live="polite"></div>
    <div class="btn-row"><button class="btn" id="sh-copy">Copy CSS</button></div>`;
  const out = el.querySelector('#sh-out'), preview = el.querySelector('#sh-preview');
  const run = () => {
    const css = buildBoxShadow({
      x: el.querySelector('#sh-x').value, y: el.querySelector('#sh-y').value,
      blur: el.querySelector('#sh-blur').value, spread: el.querySelector('#sh-spread').value,
      opacity: el.querySelector('#sh-op').value, color: el.querySelector('#sh-color').value,
    });
    preview.style.boxShadow = css;
    out.textContent = `box-shadow: ${css};`;
  };
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  el.querySelector('#sh-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Border Radius Playground ---- */
export function buildBorderRadius({ tl = 16, tr = 16, br = 16, bl = 16 } = {}) {
  const c = v => Math.min(200, Math.max(0, Number(v) || 0));
  const vals = [c(tl), c(tr), c(br), c(bl)];
  return vals.every(v => v === vals[0]) ? `${vals[0]}px` : vals.map(v => `${v}px`).join(' ');
}
export const radiusMeta = { id: 'border-radius-playground', name: 'Border Radius Playground', category: 'developer', icon: 'palette', desc: 'Try border-radius corner by corner with a live preview.' };
export function mountRadius(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="br-tl">Top-left (px)</label><input type="range" id="br-tl" min="0" max="100" value="16"></div>
      <div><label for="br-tr">Top-right (px)</label><input type="range" id="br-tr" min="0" max="100" value="16"></div></div>
    <div class="row">
      <div><label for="br-bl">Bottom-left (px)</label><input type="range" id="br-bl" min="0" max="100" value="16"></div>
      <div><label for="br-br">Bottom-right (px)</label><input type="range" id="br-br" min="0" max="100" value="16"></div></div>
    <div id="br-preview" style="margin:28px auto;width:200px;height:120px;background:linear-gradient(135deg,#065f46,#d4af37);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700">NEXORA</div>
    <div id="br-out" class="result-box" aria-live="polite"></div>
    <div class="btn-row"><button class="btn" id="br-copy">Copy CSS</button>
    <button class="btn" id="br-dl">Download CSS</button></div>`;
  const out = el.querySelector('#br-out'), preview = el.querySelector('#br-preview');
  const run = () => {
    const css = buildBorderRadius({
      tl: el.querySelector('#br-tl').value, tr: el.querySelector('#br-tr').value,
      br: el.querySelector('#br-br').value, bl: el.querySelector('#br-bl').value,
    });
    preview.style.borderRadius = css;
    out.textContent = `border-radius: ${css};`;
  };
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  el.querySelector('#br-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  el.querySelector('#br-dl').addEventListener('click', () => downloadFile('nexora-border-radius.css', out.textContent + '\n', 'text/css'));
  run();
}
