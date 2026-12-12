/* Tool 50 — Font Identifier (current tab).
 * Reads the computed font of elements on the active page and reports which
 * font families the page actually uses, with their sizes and weights. It
 * identifies fonts by what the browser resolved — not by guessing from a
 * screenshot. */
import { hasTabAccess, runInActiveTab } from './tab-helpers.js';
import { esc } from '../ui.js';

/**
 * Injected into the tab: sample elements and return their resolved fonts.
 * Caps the scan so big pages stay fast; the first font in a stack is the one
 * the browser actually used.
 */
export function collectPageFonts() {
  const els = document.querySelectorAll('body *');
  const out = [];
  const limit = 400;
  for (let i = 0; i < els.length && out.length < limit; i++) {
    const el = els[i];
    const cs = getComputedStyle(el);
    const family = (cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
    if (!family) continue;
    const text = (el.textContent || '').trim();
    if (!text) continue;
    out.push({
      family,
      size: cs.fontSize || '',
      weight: cs.fontWeight || '',
      sample: text.slice(0, 60),
      tag: el.tagName.toLowerCase(),
    });
  }
  return out;
}

/** Pure: group sampled fonts by family — count, sizes, weights, one example. */
export function groupFonts(entries) {
  const byFamily = new Map();
  for (const e of Array.isArray(entries) ? entries : []) {
    if (!e || !e.family) continue;
    if (!byFamily.has(e.family)) {
      byFamily.set(e.family, { family: e.family, count: 0, sizes: new Set(), weights: new Set(), sample: e.sample || '', tag: e.tag || '' });
    }
    const g = byFamily.get(e.family);
    g.count++;
    if (e.size) g.sizes.add(e.size);
    if (e.weight) g.weights.add(e.weight);
    if (!g.sample && e.sample) g.sample = e.sample;
  }
  return [...byFamily.values()]
    .map(g => ({ family: g.family, count: g.count, sizes: [...g.sizes].sort(), weights: [...g.weights].sort(), sample: g.sample, tag: g.tag }))
    .sort((a, b) => b.count - a.count);
}

export const fontIdentifierMeta = {
  id: 'font-identifier', name: 'Font Identifier', category: 'developer',
  icon: 'font', desc: 'Find out which fonts a page is really using, with sizes and weights.',
};

export async function mountFontIdentifier(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">Font Identifier reads the current tab, so it only works inside the installed extension.</div>'}
    <p class="muted">Scans the text on the page in your active tab and lists every font family the browser actually resolved, most-used first, with the sizes and weights it found.</p>
    <div class="btn-row">
      <button class="btn primary" id="fi-scan" ${hasTabAccess() ? '' : 'disabled'}>Identify Fonts on This Page</button>
    </div>
    <p class="muted" id="fi-status"></p>
    <div id="fi-results"></div>`;
  const statusEl = el.querySelector('#fi-status');
  const resultsEl = el.querySelector('#fi-results');

  el.querySelector('#fi-scan').addEventListener('click', async () => {
    statusEl.textContent = 'Scanning the page…';
    try {
      const entries = await runInActiveTab(collectPageFonts, []);
      const groups = groupFonts(entries || []);
      if (!groups.length) {
        statusEl.textContent = 'No text fonts found on this page.';
        resultsEl.innerHTML = '';
        return;
      }
      statusEl.textContent = `Found ${groups.length} font ${groups.length === 1 ? 'family' : 'families'} on this page.`;
      resultsEl.innerHTML = groups.map(g => `
        <div class="result-box">
          <b style="font-family:${esc(g.family)};font-size:18px">${esc(g.family)}</b>
          <span class="muted"> — used on ${g.count} element${g.count === 1 ? '' : 's'}</span><br>
          <span class="muted">Sizes: ${g.sizes.length ? esc(g.sizes.join(', ')) : '—'} · Weights: ${g.weights.length ? esc(g.weights.join(', ')) : '—'}</span><br>
          <span style="font-family:${esc(g.family)}">Sample: ${esc(g.sample)}</span>
        </div>`).join('');
    } catch (e) {
      statusEl.textContent = 'Could not read this tab: ' + e.message + ' (Chrome pages and the Web Store block this.)';
    }
  });
}
