/* Tools 27 & 28 — Word Counter and Character Counter (separate entries, shared module). */
import { copyText } from '../ui.js';

export function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
export function countChars(text, { withSpaces = true } = {}) {
  return withSpaces ? text.length : text.replace(/\s/g, '').length;
}
export function countSentences(text) {
  const m = text.match(/[^.!?]+[.!?]+["')\]]*\s*/g);
  return m ? m.length : (text.trim() ? 1 : 0);
}
export function countParagraphs(text) {
  return text.trim() ? text.trim().split(/\n\s*\n/).length : 0;
}
export function readingTimeMinutes(text, wpm = 200) {
  return Math.max(1, Math.ceil(countWords(text) / wpm));
}

export const wordCounterMeta = {
  id: 'word-counter', name: 'Word Counter', category: 'text',
  icon: 'text', desc: 'Count words, sentences and paragraphs, with reading time.',
};
export const charCounterMeta = {
  id: 'character-counter', name: 'Character Counter', category: 'text',
  icon: 'hash', desc: 'Count characters with and without spaces.',
};

function statsHtml(text) {
  return `
    <div class="stat-grid">
      <div class="stat"><b>${countWords(text)}</b><span>Words</span></div>
      <div class="stat"><b>${countChars(text)}</b><span>Characters</span></div>
      <div class="stat"><b>${countChars(text, { withSpaces: false })}</b><span>Without spaces</span></div>
      <div class="stat"><b>${countSentences(text)}</b><span>Sentences</span></div>
      <div class="stat"><b>${countParagraphs(text)}</b><span>Paragraphs</span></div>
      <div class="stat"><b>~${readingTimeMinutes(text)} min</b><span>Reading time</span></div>
    </div>`;
}

function mountCounter(el, focus) {
  el.innerHTML = `
    <label for="cnt-text">Paste or type your text</label>
    <textarea id="cnt-text" rows="8" placeholder="Type or paste text here…"></textarea>
    <div class="btn-row">
      <button class="btn" id="cnt-clear">Clear</button>
      <button class="btn" id="cnt-copy">Copy Text</button>
    </div>
    <div id="cnt-stats">${statsHtml('')}</div>
    <p class="muted">Counting happens locally as you type — nothing is uploaded.</p>`;
  const ta = el.querySelector('#cnt-text');
  const stats = el.querySelector('#cnt-stats');
  ta.addEventListener('input', () => { stats.innerHTML = statsHtml(ta.value); });
  el.querySelector('#cnt-clear').addEventListener('click', () => { ta.value = ''; stats.innerHTML = statsHtml(''); ta.focus(); });
  el.querySelector('#cnt-copy').addEventListener('click', e => copyText(ta.value, e.currentTarget));
  if (focus) ta.focus();
}

export function mountWordCounter(el) { mountCounter(el, true); }
export function mountCharCounter(el) { mountCounter(el, false); }
