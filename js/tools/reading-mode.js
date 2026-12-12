/* Tool 46 — Reading Mode (clean readable view of the current tab). */
import { hasTabAccess, runInActiveTab } from './tab-helpers.js';
import { toast, esc } from '../ui.js';

/** Pure: clamp reader font size (px). */
export function clampReaderFont(px) {
  const n = Number(px);
  return Number.isFinite(n) ? Math.min(28, Math.max(14, Math.round(n))) : 18;
}

/** Pure: clamp reader column width (px). */
export function clampReaderWidth(px) {
  const n = Number(px);
  return Number.isFinite(n) ? Math.min(900, Math.max(480, Math.round(n))) : 680;
}

/** Pure: drop empty or tiny blocks and cap text length. */
export function cleanBlocks(blocks) {
  return (blocks || [])
    .filter(b => b && typeof b.text === 'string' && b.text.trim().length > 0)
    .filter(b => b.tag === 'h1' || b.tag === 'h2' || b.tag === 'h3' || b.text.trim().length >= 25)
    .map(b => ({ tag: b.tag, text: b.text.trim().slice(0, 8000) }));
}

/** Pure: word count across reader blocks. */
export function countReadableWords(blocks) {
  return cleanBlocks(blocks).reduce((n, b) => n + b.text.split(/\s+/).filter(Boolean).length, 0);
}

/** Pure: reading minutes at ~200 words per minute, minimum 1. */
export function estimateReadingMinutes(words) {
  return Math.max(1, Math.ceil(Math.max(0, words || 0) / 200));
}

/**
 * Injected into the tab: pull the page title plus headings and paragraphs,
 * skipping navigation, headers, footers and other chrome.
 */
export function extractReadableFromPage() {
  const SKIP = ['NAV', 'HEADER', 'FOOTER', 'ASIDE', 'SCRIPT', 'STYLE', 'NOSCRIPT', 'FORM', 'BUTTON'];
  const blocks = [];
  const els = document.querySelectorAll('h1, h2, h3, p');
  for (const el of els) {
    let node = el;
    let skip = false;
    while (node && node !== document.body) {
      if (SKIP.includes(node.tagName)) { skip = true; break; }
      node = node.parentElement;
    }
    if (skip) continue;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) continue;
    blocks.push({ tag: el.tagName.toLowerCase(), text });
  }
  return { title: document.title || '', url: location.href, blocks };
}

export const readingModeMeta = {
  id: 'reading-mode', name: 'Reading Mode', category: 'tabs',
  icon: 'book', desc: 'A clean, distraction-free reading view of the current page, with font and width controls.',
};

export async function mountReadingMode(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">This tool reads the current tab, so it only works inside the installed extension. Open a web page, then open NEXORA from the toolbar.</div>'}
    <p class="muted">Strips the page down to its title, headings and paragraphs — no menus, ads or sidebars. Nothing is uploaded.</p>
    <div class="btn-row"><button class="btn primary" id="rm-open" ${hasTabAccess() ? '' : 'disabled'}>Open Reading View</button></div>
    <div id="rm-out"></div>`;
  const out = el.querySelector('#rm-out');

  el.querySelector('#rm-open').addEventListener('click', async () => {
    out.innerHTML = '<div class="empty">Reading the current tab…</div>';
    let data;
    try { data = await runInActiveTab(extractReadableFromPage); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">Could not read this tab: ${esc(e.message)} (Chrome pages and the Web Store block this.)</div>`; return; }
    if (!data) { out.innerHTML = '<div class="result-box error-box">The page returned no data.</div>'; return; }
    const blocks = cleanBlocks(data.blocks);
    if (!blocks.length) {
      out.innerHTML = '<div class="result-box">This page has no readable article text to show (it may be mostly images, video or controls).</div>';
      return;
    }
    const words = countReadableWords(blocks);
    const minutes = estimateReadingMinutes(words);
    out.innerHTML = `
      <div class="row">
        <div><label for="rm-font">Font size: <span id="rm-font-val">18px</span></label>
          <input type="range" id="rm-font" min="14" max="28" step="1" value="18"></div>
        <div><label for="rm-width">Column width: <span id="rm-width-val">680px</span></label>
          <input type="range" id="rm-width" min="480" max="900" step="20" value="680"></div>
      </div>
      <p class="muted">${words.toLocaleString()} words · about ${minutes} minute${minutes === 1 ? '' : 's'} to read · from ${esc(data.url)}</p>
      <div class="btn-row"><button class="btn" id="rm-close">Close Reader</button></div>
      <article id="rm-article" style="max-width:680px;margin:0 auto;font-size:18px;line-height:1.75">
        <h2 style="line-height:1.3">${esc(data.title || 'Untitled page')}</h2>
        ${blocks.map(b => b.tag === 'p'
          ? `<p style="margin:0 0 1em">${esc(b.text)}</p>`
          : `<${b.tag} style="line-height:1.3;margin:1.2em 0 .5em">${esc(b.text)}</${b.tag}>`).join('')}
      </article>`;
    const article = out.querySelector('#rm-article');
    out.querySelector('#rm-font').addEventListener('input', e => {
      const px = clampReaderFont(e.target.value);
      out.querySelector('#rm-font-val').textContent = px + 'px';
      article.style.fontSize = px + 'px';
    });
    out.querySelector('#rm-width').addEventListener('input', e => {
      const px = clampReaderWidth(e.target.value);
      out.querySelector('#rm-width-val').textContent = px + 'px';
      article.style.maxWidth = px + 'px';
    });
    out.querySelector('#rm-close').addEventListener('click', () => mountReadingMode(el));
    toast('Reading view ready');
  });
}
