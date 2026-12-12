/* Tool 48 — Link Extractor (every link on the current tab, grouped). */
import { hasTabAccess, runInActiveTab, getActiveTab } from './tab-helpers.js';
import { toast, copyText, downloadFile, esc } from '../ui.js';

/** Pure: remove duplicate links by URL, keeping the first occurrence. */
export function dedupeLinks(links) {
  const seen = new Set();
  return (links || []).filter(l => {
    if (!l || !l.href || seen.has(l.href)) return false;
    seen.add(l.href);
    return true;
  });
}

/**
 * Pure: group links into internal (same origin), external, and other
 * (non http/https). `origin` is the current tab's origin, e.g. "https://example.com".
 */
export function classifyLinks(links, origin) {
  const internal = [], external = [], other = [];
  for (const l of dedupeLinks(links)) {
    let u;
    try { u = new URL(l.href); } catch { other.push(l); continue; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') { other.push(l); continue; }
    if (origin && u.origin === origin) internal.push(l);
    else external.push(l);
  }
  return { internal, external, other };
}

/** Pure: links whose URL or anchor text contains the query. */
export function filterLinks(links, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return links || [];
  return (links || []).filter(l => ((l.href || '') + ' ' + (l.text || '')).toLowerCase().includes(q));
}

/** Pure: one URL per line, for copy/download. */
export function linksToText(links) {
  return (links || []).map(l => l.href).join('\n');
}

/** Injected into the tab: collect every http(s) link with its anchor text. */
export function collectLinksFromPage() {
  return Array.from(document.querySelectorAll('a[href]'))
    .map(a => ({ href: a.href, text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120) }))
    .filter(l => /^https?:\/\//i.test(l.href));
}

export const linkExtractorMeta = {
  id: 'link-extractor', name: 'Link Extractor', category: 'developer',
  icon: 'link', desc: 'Extract every link from the current page, grouped into internal and external, with copy and download.',
};

export async function mountLinkExtractor(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">This tool reads the current tab, so it only works inside the installed extension. Open a web page, then open NEXORA from the toolbar.</div>'}
    <p class="muted">Reads the links on the page in your active tab — nothing is uploaded, and no data is invented.</p>
    <div class="btn-row"><button class="btn primary" id="le-read" ${hasTabAccess() ? '' : 'disabled'}>Extract Links from Current Tab</button></div>
    <div id="le-out"></div>`;
  const out = el.querySelector('#le-out');

  el.querySelector('#le-read').addEventListener('click', async () => {
    out.innerHTML = '<div class="empty">Reading the current tab…</div>';
    let data;
    try { data = await runInActiveTab(collectLinksFromPage); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">Could not read this tab: ${esc(e.message)} (Chrome pages and the Web Store block this.)</div>`; return; }
    let origin = '';
    try { const tab = await getActiveTab(); if (tab && tab.url) origin = new URL(tab.url).origin; } catch { /* origin stays empty */ }
    const groups = classifyLinks(data, origin);
    const all = [...groups.internal, ...groups.external, ...groups.other];
    if (!all.length) { out.innerHTML = '<div class="result-box">This page has no http or https links.</div>'; return; }
    const row = (l) => `<tr><td style="padding:7px 10px;border-bottom:1px solid var(--border);overflow-wrap:anywhere"><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.href)}</a>${l.text ? `<br><small class="muted">${esc(l.text)}</small>` : ''}</td></tr>`;
    const section = (title, list) => list.length
      ? `<h3>${title} (${list.length})</h3><table style="border-collapse:collapse;width:100%;font-size:14px">${list.map(row).join('')}</table>` : '';
    out.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><b>${all.length}</b><span>Total links</span></div>
        <div class="stat"><b>${groups.internal.length}</b><span>Internal</span></div>
        <div class="stat"><b>${groups.external.length}</b><span>External</span></div>
      </div>
      <div class="row" style="margin-top:14px"><div><label for="le-search">Filter links</label>
        <input id="le-search" type="search" placeholder="Filter by URL or text…"></div></div>
      <div class="btn-row">
        <button class="btn primary" id="le-copy">Copy All URLs</button>
        <button class="btn" id="le-download">Download as .txt</button>
      </div>
      <div id="le-lists">
        ${section('Internal links', groups.internal)}
        ${section('External links', groups.external)}
        ${section('Other links', groups.other)}
      </div>`;
    const listsEl = out.querySelector('#le-lists');
    out.querySelector('#le-search').addEventListener('input', e => {
      const q = e.target.value;
      listsEl.innerHTML = section('Internal links', filterLinks(groups.internal, q))
        + section('External links', filterLinks(groups.external, q))
        + section('Other links', filterLinks(groups.other, q))
        || '<div class="empty">No links match that filter.</div>';
    });
    out.querySelector('#le-copy').addEventListener('click', () => copyText(linksToText(all), out.querySelector('#le-copy')));
    out.querySelector('#le-download').addEventListener('click', () => {
      downloadFile('nexora-links.txt', linksToText(all));
      toast('Links downloaded as nexora-links.txt');
    });
    toast(`${all.length} links extracted`);
  });
}
