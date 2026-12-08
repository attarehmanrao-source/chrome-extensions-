/* Tool 74 — Meta Tag Viewer (reads the CURRENT tab via activeTab + scripting). */
import { hasTabAccess, runInActiveTab } from './tab-helpers.js';
import { toast, esc } from '../ui.js';

/** Injected into the tab: collect every meta tag + title + canonical. */
export function collectMetaFromPage() {
  const tags = Array.from(document.querySelectorAll('meta')).map(m => ({
    name: m.getAttribute('name') || '',
    property: m.getAttribute('property') || '',
    httpEquiv: m.getAttribute('http-equiv') || '',
    charset: m.getAttribute('charset') || '',
    content: m.getAttribute('content') || '',
  }));
  const canonical = document.querySelector('link[rel="canonical"]');
  return {
    title: document.title || '',
    url: location.href,
    charset: document.characterSet || '',
    canonical: canonical ? canonical.getAttribute('href') || '' : '',
    tags,
  };
}

/** Pure: group raw meta tags into Basic / Open Graph / Twitter / Other. */
export function groupMetaTags(tags) {
  const basic = [], og = [], twitter = [], other = [];
  for (const t of tags || []) {
    const key = (t.property || t.name || t.httpEquiv || t.charset || '').toLowerCase();
    if (key.startsWith('og:')) og.push(t);
    else if (key.startsWith('twitter:')) twitter.push(t);
    else if (['description', 'viewport', 'robots', 'author', 'keywords', 'charset', 'content-type'].includes(key)) basic.push(t);
    else other.push(t);
  }
  return { basic, og, twitter, other };
}

export const metaTagViewerMeta = {
  id: 'meta-tag-viewer', name: 'Meta Tag Viewer', category: 'seo',
  icon: 'search', desc: 'View the current tab’s title, description, Open Graph and Twitter meta tags.',
};

export async function mountMetaTagViewer(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">This tool reads the current tab, so it only works inside the installed extension. Open a web page, then open NEXORA from the toolbar.</div>'}
    <p class="muted">Reads the meta tags of the page in your active tab — nothing is uploaded, and no data is invented.</p>
    <div class="btn-row"><button class="btn primary" id="mt-read" ${hasTabAccess() ? '' : 'disabled'}>Read Current Tab’s Meta Tags</button></div>
    <div id="mt-out"></div>`;
  const out = el.querySelector('#mt-out');
  el.querySelector('#mt-read').addEventListener('click', async () => {
    out.innerHTML = '<div class="empty">Reading the current tab…</div>';
    let data;
    try { data = await runInActiveTab(collectMetaFromPage); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">Could not read this tab: ${esc(e.message)} (Chrome pages and the Web Store block this.)</div>`; return; }
    if (!data) { out.innerHTML = '<div class="result-box error-box">The page returned no data.</div>'; return; }
    const g = groupMetaTags(data.tags);
    const rows = (list) => list.map(t => {
      const key = t.property || t.name || t.httpEquiv || (t.charset ? 'charset' : '');
      return `<tr><td style="padding:7px 10px;border-bottom:1px solid var(--border);white-space:nowrap"><b>${esc(key)}</b></td><td style="padding:7px 10px;border-bottom:1px solid var(--border);overflow-wrap:anywhere">${esc(t.content || t.charset || '')}</td></tr>`;
    }).join('');
    const section = (title, list) => list.length ? `<h3>${title} (${list.length})</h3><table style="border-collapse:collapse;width:100%;font-size:14px">${rows(list)}</table>` : '';
    out.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><b>${data.tags.length}</b><span>Meta tags found</span></div>
        <div class="stat"><b>${g.og.length}</b><span>Open Graph</span></div>
        <div class="stat"><b>${g.twitter.length}</b><span>Twitter</span></div>
      </div>
      <div class="result-box plain" style="margin-top:14px"><b>Title:</b> ${esc(data.title || '(none)')}<br>
      <b>URL:</b> ${esc(data.url)}<br>
      <b>Charset:</b> ${esc(data.charset || '(not set)')}<br>
      <b>Canonical:</b> ${esc(data.canonical || '(none)')}</div>
      ${section('Basic tags', g.basic)}
      ${section('Open Graph', g.og)}
      ${section('Twitter', g.twitter)}
      ${section('Other tags', g.other)}`;
    toast('Meta tags loaded');
  });
}
