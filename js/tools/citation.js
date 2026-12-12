/* Tool 29 — Citation Generator (APA / MLA / Chicago, from the fields you enter). */
import { toast, copyText, esc } from '../ui.js';

/** Normalise the citation fields: trim everything, keep missing parts empty. */
export function cleanCitationFields(raw = {}) {
  const pick = v => (v === undefined || v === null ? '' : String(v).trim());
  return {
    authors: pick(raw.authors),
    year: pick(raw.year),
    title: pick(raw.title),
    publisher: pick(raw.publisher),
    url: pick(raw.url),
  };
}

function authorWithPeriod(authors) {
  if (!authors) return '';
  return authors.endsWith('.') ? authors : authors + '.';
}

/** APA 7th (book / web page shape): Author. (Year). Title. Publisher. URL */
export function formatAPA(raw) {
  const f = cleanCitationFields(raw);
  const parts = [];
  if (f.authors) parts.push(authorWithPeriod(f.authors));
  if (f.year) parts.push(`(${f.year}).`);
  if (f.title) parts.push(f.title + '.');
  if (f.publisher) parts.push(f.publisher + '.');
  if (f.url) parts.push(f.url);
  return parts.join(' ');
}

/** MLA 9th: Author. "Title." Publisher, Year. URL */
export function formatMLA(raw) {
  const f = cleanCitationFields(raw);
  const parts = [];
  if (f.authors) parts.push(authorWithPeriod(f.authors));
  if (f.title) parts.push(`"${f.title}."`);
  const pubYear = [f.publisher, f.year].filter(Boolean).join(', ');
  if (pubYear) parts.push(pubYear + '.');
  if (f.url) parts.push(f.url + '.');
  return parts.join(' ');
}

/** Chicago (notes-bibliography shape): Author. Title. Publisher, Year. URL */
export function formatChicago(raw) {
  const f = cleanCitationFields(raw);
  const parts = [];
  if (f.authors) parts.push(authorWithPeriod(f.authors));
  if (f.title) parts.push(f.title + '.');
  const pubYear = [f.publisher, f.year].filter(Boolean).join(', ');
  if (pubYear) parts.push(pubYear + '.');
  if (f.url) parts.push(f.url + '.');
  return parts.join(' ');
}

export function formatCitation(style, fields) {
  if (style === 'mla') return formatMLA(fields);
  if (style === 'chicago') return formatChicago(fields);
  return formatAPA(fields);
}

export const citationGeneratorMeta = {
  id: 'citation-generator', name: 'Citation Generator', category: 'text',
  icon: 'text', desc: 'Build a formatted citation in APA, MLA or Chicago style from the details you enter.',
};

export async function mountCitationGenerator(el) {
  el.innerHTML = `
    <p class="muted">Fill in what you know — empty fields are simply left out. This builds a formatted citation from the details you enter; check it against your style guide before submitting it.</p>
    <div class="row">
      <div><label for="cg-authors">Author(s) — e.g. Khan, M. A. U. R.</label>
        <input id="cg-authors" placeholder="Last name, initials"></div>
      <div><label for="cg-year">Year</label>
        <input id="cg-year" placeholder="e.g. 2026" maxlength="4" inputmode="numeric"></div>
    </div>
    <div class="row">
      <div><label for="cg-title">Title</label>
        <input id="cg-title" placeholder="Title of the book or page"></div>
      <div><label for="cg-publisher">Publisher / Website</label>
        <input id="cg-publisher" placeholder="e.g. Oxford University Press"></div>
    </div>
    <div class="row">
      <div><label for="cg-url">URL (if online)</label>
        <input id="cg-url" placeholder="https://example.com/page"></div>
      <div><label for="cg-style">Citation style</label>
        <select id="cg-style">
          <option value="apa">APA (7th edition)</option>
          <option value="mla">MLA (9th edition)</option>
          <option value="chicago">Chicago</option>
        </select></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="cg-make">Generate Citation</button>
      <button class="btn" id="cg-copy" disabled>Copy Citation</button></div>
    <div id="cg-out"></div>`;
  const out = el.querySelector('#cg-out');
  let current = '';
  el.querySelector('#cg-make').addEventListener('click', () => {
    const fields = {
      authors: el.querySelector('#cg-authors').value,
      year: el.querySelector('#cg-year').value,
      title: el.querySelector('#cg-title').value,
      publisher: el.querySelector('#cg-publisher').value,
      url: el.querySelector('#cg-url').value,
    };
    const style = el.querySelector('#cg-style').value;
    if (!fields.title && !fields.authors) {
      out.innerHTML = '<div class="result-box error-box">Enter at least a title or an author.</div>';
      el.querySelector('#cg-copy').disabled = true;
      current = '';
      return;
    }
    current = formatCitation(style, fields);
    out.innerHTML = `<div class="result-box plain" style="font-size:16px;line-height:1.6">${esc(current)}</div>`;
    el.querySelector('#cg-copy').disabled = false;
  });
  el.querySelector('#cg-copy').addEventListener('click', () => {
    if (current) copyText(current, el.querySelector('#cg-copy'));
  });
}
