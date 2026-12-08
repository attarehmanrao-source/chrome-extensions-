/* Tool 77 — Robots.txt Viewer (fetches the current tab origin's robots.txt in-tab). */
import { hasTabAccess, getActiveTab, runInActiveTab, fetchTextFromOrigin } from './tab-helpers.js';
import { toast, esc } from '../ui.js';

/** Pure: parse robots.txt into per-agent rule groups + sitemap lines. */
export function parseRobotsTxt(text) {
  const groups = [];
  const sitemaps = [];
  let current = null;
  const flush = () => { if (current) { groups.push(current); current = null; } };
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.split('#')[0].trim();
    if (!line) continue;
    const colon = line.indexOf(':');
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === 'user-agent') {
      if (current && current.agents.length && (current.allow.length || current.disallow.length)) flush();
      if (!current) current = { agents: [], allow: [], disallow: [] };
      current.agents.push(value);
    } else if (key === 'allow') {
      if (!current) current = { agents: ['*'], allow: [], disallow: [] };
      current.allow.push(value);
    } else if (key === 'disallow') {
      if (!current) current = { agents: ['*'], allow: [], disallow: [] };
      current.disallow.push(value);
    } else if (key === 'sitemap') {
      sitemaps.push(value);
    }
  }
  flush();
  return { groups, sitemaps };
}

export const robotsMeta = {
  id: 'robots-viewer', name: 'Robots.txt Viewer', category: 'seo',
  icon: 'shield', desc: 'View the current site’s robots.txt, with rules grouped per user-agent.',
};

export async function mountRobotsViewer(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">This tool fetches from the current tab’s site, so it only works inside the installed extension.</div>'}
    <p class="muted">Fetches <code>/robots.txt</code> from the site open in your active tab and shows the raw text plus a parsed rules summary.</p>
    <div class="btn-row"><button class="btn primary" id="rb-fetch" ${hasTabAccess() ? '' : 'disabled'}>Fetch Current Site’s Robots.txt</button></div>
    <div id="rb-out"></div>`;
  const out = el.querySelector('#rb-out');
  el.querySelector('#rb-fetch').addEventListener('click', async () => {
    out.innerHTML = '<div class="empty">Fetching robots.txt…</div>';
    let tab;
    try { tab = await getActiveTab(); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">${esc(e.message)}</div>`; return; }
    if (!tab || !tab.url) { out.innerHTML = '<div class="result-box error-box">No active tab found. Open a web page first.</div>'; return; }
    let origin;
    try { origin = new URL(tab.url).origin; }
    catch { out.innerHTML = `<div class="result-box error-box">The active tab is not a normal web page (URL: ${esc(tab.url)}).</div>`; return; }
    if (origin === 'null' || origin.startsWith('chrome')) {
      out.innerHTML = '<div class="result-box error-box">This tab is a Chrome internal page — robots.txt only exists on real websites.</div>';
      return;
    }
    const url = origin + '/robots.txt';
    let res;
    try { res = await runInActiveTab(fetchTextFromOrigin, [url]); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">Could not fetch from this site: ${esc(e.message)}</div>`; return; }
    if (!res || !res.ok) {
      out.innerHTML = `<div class="result-box">No robots.txt at <b>${esc(url)}</b> (HTTP ${res ? res.status : 'error'}). The site may not publish one — that means crawlers are not restricted by robots.txt here.</div>`;
      return;
    }
    const parsed = parseRobotsTxt(res.text);
    const groupHtml = parsed.groups.length
      ? parsed.groups.map(g => `
        <div class="list-item"><div class="grow">
          <b>User-agent: ${esc(g.agents.join(', ') || '*')}</b><br>
          <small>Allow (${g.allow.length}): ${esc(g.allow.join(', ') || '—')}</small><br>
          <small>Disallow (${g.disallow.length}): ${esc(g.disallow.join(', ') || '—')}</small>
        </div></div>`).join('')
      : '<div class="empty">No user-agent rules found in this file.</div>';
    out.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><b>${parsed.groups.length}</b><span>Agent groups</span></div>
        <div class="stat"><b>${parsed.sitemaps.length}</b><span>Sitemap lines</span></div>
      </div>
      ${parsed.sitemaps.length ? `<p class="muted" style="margin-top:10px">Sitemaps listed: ${parsed.sitemaps.map(s => esc(s)).join(', ')}</p>` : ''}
      <h3 style="margin-top:18px">Rules summary</h3>${groupHtml}
      <h3 style="margin-top:18px">Raw robots.txt</h3>
      <pre class="result-box plain" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(res.text)}</pre>`;
    toast('robots.txt loaded');
  });
}
