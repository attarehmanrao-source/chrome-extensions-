/* Tool 7 — Clipboard Manager (read on user gesture only, history in local storage). */
import { storeGet, storeSet } from '../storage.js';
import { copyText, toast, esc } from '../ui.js';

const KEY = 'clipboard-history';
const MAX_ITEMS = 50;

/** Pure: add text to the top of the history (dedupe, cap, ignore empties). */
export function addClipboardEntry(list, text, max = MAX_ITEMS) {
  const t = String(text || '').trim();
  if (!t) return list;
  const entry = {
    id: 'cb-' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    text: t,
    saved: Date.now(),
  };
  return [entry, ...list.filter(e => e.text !== t)].slice(0, max);
}

/** Pure: remove one entry. */
export function deleteClipboardEntry(list, id) { return list.filter(e => e.id !== id); }

export const clipboardMeta = {
  id: 'clipboard-manager', name: 'Clipboard Manager', category: 'productivity',
  icon: 'copy', desc: 'Keep a history of copied text, saved only in this browser.',
};

export async function mountClipboard(el) {
  const canRead = typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function';
  el.innerHTML = `
    ${canRead ? '' : '<div class="result-box error-box">Clipboard reading is not available on this page. In the installed extension it works from the dashboard.</div>'}
    <p class="muted">The clipboard can only be read when <b>you</b> press the button — NEXORA never reads it in the background. History is stored only in this browser.</p>
    <div class="btn-row">
      <button class="btn primary" id="cb-read" ${canRead ? '' : 'disabled'}>Read Clipboard Now</button>
      <button class="btn danger" id="cb-clear">Clear History</button>
    </div>
    <div id="cb-list"></div>`;
  let history = await storeGet(KEY, []);
  const listEl = el.querySelector('#cb-list');

  function render() {
    if (!history.length) { listEl.innerHTML = '<div class="empty">Clipboard history is empty — press “Read Clipboard Now” after copying some text.</div>'; return; }
    listEl.innerHTML = history.map(e => `
      <div class="list-item" data-id="${e.id}">
        <div class="grow"><b>${esc(e.text.slice(0, 120))}${e.text.length > 120 ? '…' : ''}</b>
          <small>${e.text.length} characters · ${new Date(e.saved).toLocaleString()}</small></div>
        <button class="icon-btn sm" data-act="copy" title="Copy back to clipboard">⧉</button>
        <button class="icon-btn sm" data-act="del" title="Delete">✕</button>
      </div>`).join('');
    listEl.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async (ev) => {
      const id = b.closest('.list-item').dataset.id;
      const entry = history.find(x => x.id === id);
      if (b.dataset.act === 'del') {
        history = deleteClipboardEntry(history, id);
        await storeSet(KEY, history); render(); toast('Entry deleted');
      } else if (entry) {
        copyText(entry.text, ev.currentTarget);
      }
    }));
  }
  el.querySelector('#cb-read').addEventListener('click', async () => {
    let text;
    try { text = await navigator.clipboard.readText(); }
    catch { toast('Clipboard read was blocked — allow clipboard access for this page and try again.'); return; }
    if (!text || !text.trim()) { toast('The clipboard is empty or holds something other than text.'); return; }
    const before = history.length;
    history = addClipboardEntry(history, text);
    await storeSet(KEY, history);
    render();
    toast(history.length > before ? 'Saved to clipboard history' : 'Already in history — moved to the top');
  });
  el.querySelector('#cb-clear').addEventListener('click', async () => {
    history = [];
    await storeSet(KEY, history);
    render(); toast('Clipboard history cleared');
  });
  render();
}
