/* Tools 86, 87, 90 — Dyslexia Friendly Reading Mode, Text Highlighter,
 * Line Focus Reader. All three change the current tab through scripting and
 * show an honest message outside the installed extension. */
import { hasTabAccess, runInActiveTab, getActiveTab } from './tab-helpers.js';
import { storeGet, storeSet } from '../storage.js';
import { toast, esc } from '../ui.js';

/** The dyslexia-friendly stylesheet: roomy spacing, a plain sans font, soft background. */
export const DYSLEXIA_CSS = [
  'body{font-family:Verdana,Arial,Helvetica,sans-serif !important;line-height:1.8 !important;letter-spacing:0.12em !important;word-spacing:0.16em !important;background:#faf3e3 !important;color:#1a1a1a !important}',
  'p,li,td,th{line-height:1.8 !important;letter-spacing:0.12em !important;word-spacing:0.16em !important}',
  'a{color:#0b4f8a !important}',
].join('\n');
export const DYSLEXIA_STYLE_ID = 'nexora-dyslexia-style';

/** Pure: ruler band height for the line-focus reader, clamped to 40–160px. */
export function clampRulerHeight(px) {
  const n = Number(px);
  return Number.isFinite(n) ? Math.min(160, Math.max(40, Math.round(n))) : 90;
}

/** Pure: storage key for a page's highlights (hash stripped, the rest kept). */
export function normalizeHighlightUrl(url) {
  try {
    const u = new URL(String(url));
    u.hash = '';
    return u.toString();
  } catch { return String(url || '').split('#')[0]; }
}

/** Pure: add a highlight unless the same text+colour is already saved. */
export function addHighlight(list, item) {
  const next = Array.isArray(list) ? [...list] : [];
  if (!item || !String(item.text || '').trim()) return next;
  const exists = next.some(h => h.text === item.text && h.color === item.color);
  if (!exists) next.push({ text: item.text, color: item.color || '#ffeb3b', when: Date.now() });
  return next;
}

/** Pure: remove one highlight by index. */
export function removeHighlight(list, index) {
  return (Array.isArray(list) ? list : []).filter((_, i) => i !== index);
}

/**
 * Injected: add or remove the dyslexia-friendly style element.
 * `css`/`styleId` are passed as arguments (injected functions cannot import).
 */
export function applyDyslexiaInPage(on, css, styleId) {
  let style = document.getElementById(styleId);
  if (!on) { if (style) style.remove(); return 'off'; }
  if (!style) {
    style = document.createElement('style');
    style.id = styleId;
    (document.head || document.documentElement).appendChild(style);
  }
  style.textContent = css;
  return 'on';
}

/**
 * Injected: toggle the line-focus reader. When on, two dimmed overlays leave
 * one clear band that follows the mouse; the mouse handler and state live on
 * window so a later call can remove them cleanly.
 */
export function toggleLineFocusInPage(on, height) {
  const TOP_ID = 'nexora-focus-top';
  const BOTTOM_ID = 'nexora-focus-bottom';
  function remove() {
    const t = document.getElementById(TOP_ID);
    const b = document.getElementById(BOTTOM_ID);
    if (t) t.remove();
    if (b) b.remove();
    if (window.__nexoraFocusMove) {
      document.removeEventListener('mousemove', window.__nexoraFocusMove);
      window.__nexoraFocusMove = null;
    }
    window.__nexoraLineFocus = null;
  }
  if (!on) { remove(); return 'off'; }
  remove();
  const top = document.createElement('div');
  top.id = TOP_ID;
  const bottom = document.createElement('div');
  bottom.id = BOTTOM_ID;
  const base = 'position:fixed;left:0;right:0;background:rgba(0,0,0,0.55);z-index:2147483646;pointer-events:none;';
  top.style.cssText = base + 'top:0;height:40vh;';
  bottom.style.cssText = base + 'bottom:0;top:60vh;';
  document.body.appendChild(top);
  document.body.appendChild(bottom);
  window.__nexoraFocusMove = function (e) {
    const y = e.clientY;
    const half = height / 2;
    top.style.height = Math.max(0, y - half) + 'px';
    bottom.style.top = (y + half) + 'px';
  };
  document.addEventListener('mousemove', window.__nexoraFocusMove);
  window.__nexoraLineFocus = { on: true, height };
  return 'on';
}

/** Injected: wrap the current selection in a <mark> and return its text. */
export function highlightSelectionInPage(color) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return { ok: false, reason: 'Select some text on the page first.' };
  const range = sel.getRangeAt(0);
  const text = range.toString();
  if (!text.trim()) return { ok: false, reason: 'Select some text on the page first.' };
  const mark = document.createElement('mark');
  mark.className = 'nexora-highlight';
  mark.style.backgroundColor = color;
  mark.setAttribute('data-nexora-highlight', '1');
  try {
    const frag = range.extractContents();
    mark.appendChild(frag);
    range.insertNode(mark);
    sel.removeAllRanges();
    return { ok: true, text };
  } catch (e) {
    return { ok: false, reason: 'That selection cannot be highlighted: ' + String(e && e.message ? e.message : e) };
  }
}

/** Injected: re-apply saved highlights by wrapping their first occurrence. */
export function restoreHighlightsInPage(highlights) {
  let restored = 0;
  const list = Array.isArray(highlights) ? highlights : [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const h of list) {
    if (!h || !h.text) continue;
    for (const node of nodes) {
      if (node.parentElement && node.parentElement.closest && node.parentElement.closest('mark[data-nexora-highlight]')) continue;
      const idx = node.nodeValue.indexOf(h.text);
      if (idx === -1) continue;
      const range = document.createRange();
      range.setStart(node, idx);
      range.setEnd(node, idx + h.text.length);
      const mark = document.createElement('mark');
      mark.className = 'nexora-highlight';
      mark.style.backgroundColor = h.color || '#ffeb3b';
      mark.setAttribute('data-nexora-highlight', '1');
      try {
        const frag = range.extractContents();
        mark.appendChild(frag);
        range.insertNode(mark);
        restored++;
      } catch { /* skip highlights that cannot be wrapped */ }
      break;
    }
  }
  return restored;
}

export const dyslexiaMeta = {
  id: 'dyslexia-reading-mode', name: 'Dyslexia Friendly Reading Mode', category: 'text',
  icon: 'book', desc: 'Easier reading on the current page: roomy line spacing, wider letter spacing and a soft background.',
};
export const textHighlighterMeta = {
  id: 'text-highlighter', name: 'Text Highlighter', category: 'text',
  icon: 'marker', desc: 'Highlight text on any page and save the highlights for that page.',
};
export const lineFocusMeta = {
  id: 'line-focus-reader', name: 'Line Focus Reader', category: 'text',
  icon: 'focus', desc: 'Dim the page except for one line that follows your mouse, so you can read without losing your place.',
};

const HIGHLIGHTS_KEY = 'text-highlights';

function tabNotice() {
  return hasTabAccess() ? '' : '<div class="result-box">This tool changes the current tab, so it only works inside the installed extension.</div>';
}

export async function mountDyslexia(el) {
  el.innerHTML = `
    ${tabNotice()}
    <p class="muted">Applies a dyslexia-friendly style to the page in your active tab: a plain sans-serif font, generous line height and letter spacing, and a soft cream background. Turn it off to restore the page exactly as it was. This is a reading aid, not a medical tool.</p>
    <div class="btn-row">
      <button class="btn primary" id="dx-on" ${hasTabAccess() ? '' : 'disabled'}>Turn Friendly Reading On</button>
      <button class="btn" id="dx-off" ${hasTabAccess() ? '' : 'disabled'}>Turn It Off</button>
    </div>
    <p class="muted" id="dx-status"></p>`;
  const statusEl = el.querySelector('#dx-status');
  async function apply(on) {
    try {
      const result = await runInActiveTab(applyDyslexiaInPage, [on, DYSLEXIA_CSS, DYSLEXIA_STYLE_ID]);
      statusEl.textContent = result === 'on'
        ? 'Friendly reading is on for this tab.'
        : 'Friendly reading is off — the page is back to normal.';
      toast(result === 'on' ? 'Friendly reading on' : 'Friendly reading off');
    } catch (e) { statusEl.textContent = 'Could not change this tab: ' + e.message + ' (Chrome pages and the Web Store block this.)'; }
  }
  el.querySelector('#dx-on').addEventListener('click', () => apply(true));
  el.querySelector('#dx-off').addEventListener('click', () => apply(false));
}

export async function mountLineFocus(el) {
  el.innerHTML = `
    ${tabNotice()}
    <p class="muted">Dims the page above and below one clear band that follows your mouse, so your eyes stay on the line you are reading. Move your mouse to move the band. Turn it off to remove the dimming.</p>
    <div class="row">
      <div><label for="lf-height">Clear band height: <span id="lf-val">90px</span></label>
        <input type="range" id="lf-height" min="40" max="160" step="10" value="90"></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="lf-on" ${hasTabAccess() ? '' : 'disabled'}>Turn Line Focus On</button>
      <button class="btn" id="lf-off" ${hasTabAccess() ? '' : 'disabled'}>Turn It Off</button>
    </div>
    <p class="muted" id="lf-status"></p>`;
  const statusEl = el.querySelector('#lf-status');
  const slider = el.querySelector('#lf-height');
  slider.addEventListener('input', () => { el.querySelector('#lf-val').textContent = clampRulerHeight(slider.value) + 'px'; });
  async function apply(on) {
    try {
      const result = await runInActiveTab(toggleLineFocusInPage, [on, clampRulerHeight(slider.value)]);
      statusEl.textContent = result === 'on'
        ? 'Line focus is on — move your mouse over the page to move the clear band.'
        : 'Line focus is off — the page is back to normal.';
      toast(result === 'on' ? 'Line focus on' : 'Line focus off');
    } catch (e) { statusEl.textContent = 'Could not change this tab: ' + e.message + ' (Chrome pages and the Web Store block this.)'; }
  }
  el.querySelector('#lf-on').addEventListener('click', () => apply(true));
  el.querySelector('#lf-off').addEventListener('click', () => apply(false));
}

export async function mountHighlighter(el) {
  el.innerHTML = `
    ${tabNotice()}
    <p class="muted">Select text on the page in your active tab, pick a colour, and highlight it. Highlights are saved for that page, so you can restore them later with one click.</p>
    <div class="row">
      <div><label for="hl-color">Highlight colour</label>
        <select id="hl-color">
          <option value="#ffeb3b" selected>Yellow</option>
          <option value="#a5d6a7">Green</option>
          <option value="#f8bbd0">Pink</option>
          <option value="#90caf9">Blue</option>
          <option value="#ffcc80">Orange</option>
        </select></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="hl-add" ${hasTabAccess() ? '' : 'disabled'}>Highlight My Selection</button>
      <button class="btn" id="hl-restore" ${hasTabAccess() ? '' : 'disabled'}>Restore Saved Highlights</button>
    </div>
    <p class="muted" id="hl-status"></p>
    <div id="hl-list"></div>`;
  const statusEl = el.querySelector('#hl-status');
  const listEl = el.querySelector('#hl-list');
  let all = await storeGet(HIGHLIGHTS_KEY, {});
  let pageUrl = '';

  function pageList() { return pageUrl ? (all[pageUrl] || []) : []; }
  function render() {
    const items = pageList();
    if (!pageUrl) { listEl.innerHTML = ''; return; }
    if (!items.length) { listEl.innerHTML = '<p class="muted">No highlights saved for this page yet.</p>'; return; }
    listEl.innerHTML = `<ul class="item-list">${items.map((h, i) => `
      <li><span style="background:${esc(h.color)};padding:2px 4px;border-radius:3px">${esc(h.text)}</span>
        <button class="btn small" data-del="${i}">Delete</button></li>`).join('')}</ul>`;
    listEl.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
      all = { ...all, [pageUrl]: removeHighlight(pageList(), Number(b.dataset.del)) };
      await storeSet(HIGHLIGHTS_KEY, all);
      render();
      toast('Highlight deleted');
    }));
  }

  el.querySelector('#hl-add').addEventListener('click', async () => {
    const color = el.querySelector('#hl-color').value;
    try {
      const result = await runInActiveTab(highlightSelectionInPage, [color]);
      if (!result || !result.ok) { statusEl.textContent = result && result.reason ? result.reason : 'Nothing was highlighted.'; return; }
      all = { ...all, [pageUrl]: addHighlight(pageList(), { text: result.text, color }) };
      await storeSet(HIGHLIGHTS_KEY, all);
      statusEl.textContent = 'Highlighted and saved for this page.';
      render();
      toast('Highlighted');
    } catch (e) { statusEl.textContent = 'Could not highlight this tab: ' + e.message; }
  });
  el.querySelector('#hl-restore').addEventListener('click', async () => {
    try {
      const n = await runInActiveTab(restoreHighlightsInPage, [pageList()]);
      statusEl.textContent = n ? `Restored ${n} highlight${n === 1 ? '' : 's'} on this page.` : 'No saved highlights could be found on this page (the page text may have changed).';
    } catch (e) { statusEl.textContent = 'Could not restore highlights: ' + e.message; }
  });

  if (hasTabAccess()) {
    try {
      const tab = await getActiveTab();
      if (tab && tab.url) {
        pageUrl = normalizeHighlightUrl(tab.url);
        render();
      }
    } catch { /* leave the default state */ }
  }
}
