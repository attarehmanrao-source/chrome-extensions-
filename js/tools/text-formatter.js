/* Tool 57 — Text Formatter. */
import { copyText, downloadFile } from '../ui.js';

export function toUpper(text) { return text.toUpperCase(); }
export function toLower(text) { return text.toLowerCase(); }
export function toTitleCase(text) {
  return text.toLowerCase().replace(/\b[\p{L}\p{N}]+/gu, w => w[0].toUpperCase() + w.slice(1));
}
export function toSentenceCase(text) {
  return text.toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, m => m.toUpperCase());
}
export function trimLines(text) {
  return text.split('\n').map(l => l.trim()).join('\n');
}
export function removeExtraSpaces(text) {
  return text.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n');
}
export function removeEmptyLines(text) {
  return text.split('\n').filter(l => l.trim() !== '').join('\n');
}
export function sortLinesAsc(text) {
  return text.split('\n').sort((a, b) => a.localeCompare(b)).join('\n');
}
export function sortLinesDesc(text) {
  return text.split('\n').sort((a, b) => b.localeCompare(a)).join('\n');
}
export function reverseLines(text) {
  return text.split('\n').reverse().join('\n');
}
export function removeDuplicateLines(text) {
  return [...new Set(text.split('\n'))].join('\n');
}

export const textFormatterMeta = {
  id: 'text-formatter', name: 'Text Formatter', category: 'text',
  icon: 'text', desc: 'Change case, clean spacing, sort and dedupe lines.',
};

const TRANSFORMS = [
  ['upper', 'UPPERCASE', toUpper],
  ['lower', 'lowercase', toLower],
  ['title', 'Title Case', toTitleCase],
  ['sentence', 'Sentence case', toSentenceCase],
  ['trim', 'Trim each line', trimLines],
  ['spaces', 'Remove extra spaces', removeExtraSpaces],
  ['empty', 'Remove empty lines', removeEmptyLines],
  ['sort-asc', 'Sort lines A → Z', sortLinesAsc],
  ['sort-desc', 'Sort lines Z → A', sortLinesDesc],
  ['reverse', 'Reverse line order', reverseLines],
  ['dedupe', 'Remove duplicate lines', removeDuplicateLines],
];

export function mountTextFormatter(el) {
  el.innerHTML = `
    <label for="tf-in">Input text</label>
    <textarea id="tf-in" rows="7" placeholder="Paste your text here…"></textarea>
    <label>Transform</label>
    <div class="btn-row" id="tf-buttons" style="margin-top:4px">
      ${TRANSFORMS.map(([k, label]) => `<button class="btn" data-t="${k}">${label}</button>`).join('')}
    </div>
    <label for="tf-out">Output</label>
    <textarea id="tf-out" rows="7" readonly placeholder="Formatted text appears here…"></textarea>
    <div class="btn-row">
      <button class="btn" id="tf-copy">Copy Output</button>
      <button class="btn" id="tf-dl">Download .txt</button>
      <button class="btn" id="tf-clear">Clear All</button>
    </div>`;
  const input = el.querySelector('#tf-in');
  const out = el.querySelector('#tf-out');
  el.querySelectorAll('#tf-buttons button').forEach(b => b.addEventListener('click', () => {
    const fn = TRANSFORMS.find(([k]) => k === b.dataset.t)[2];
    out.value = fn(input.value);
  }));
  el.querySelector('#tf-copy').addEventListener('click', e => copyText(out.value, e.currentTarget));
  el.querySelector('#tf-dl').addEventListener('click', () => downloadFile('formatted-text.txt', out.value));
  el.querySelector('#tf-clear').addEventListener('click', () => { input.value = ''; out.value = ''; });
}
