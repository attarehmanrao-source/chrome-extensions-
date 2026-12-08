/* Tool 76 — Sitemap Finder (fetches the current tab origin's sitemap in-tab). */
import { hasTabAccess, getActiveTab, runInActiveTab, fetchTextFromOrigin } from './tab-helpers.js';
import { toast, esc } from '../ui.js';

/** Pure: candidate sitemap URLs for an origin. */
export function sitemapCandidates(origin) {
  const o = String(origin || '').replace(/\/$/, '');
  return [o + '/sitemap.xml', o + '/sitemap_index.xml', o + '/sitemap-index.xml'];
}

/** Pure: extract <loc> URLs from sitemap XML (works for urlset and sitemapindex). */
export function parseSitemapXml(xml) {
  const text = String(xml || '');
  const urls = [];
  const re = /<loc>([^<]*)<\/loc>/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const u = m[1].trim();
    if (u && !urls.includes(u)) urls.push(u);
  }
  return urls;
}

export const sitemapMeta = {
  id: 'sitemap-finder', name: 'Sitemap Finder', category: 'seo',
  icon: 'link', desc: 'Find and list the URLs in the current site’s sitemap.',
};

const SHOW_N = 50;

export async function mountSitemapFinder(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">This tool fetches from the current tab’s site, so it only works inside the installed extension.</div>'}
    <p class="muted">Tries <code>/sitemap.xml</code> (then <code>/sitemap_index.xml</code>) on the site open in your active tab. Only URLs the site really publishes are listed — nothing is invented.</p>
    <div class="btn-row"><button class="btn primary" id="sm-find" ${hasTabAccess() ? '' : 'disabled'}>Find Sitemap of Current Site</button></div>
    <div id="sm-out"></div>`;
  const out = el.querySelector('#sm-out');
  el.querySelector('#sm-find').addEventListener('click', async () => {
    out.innerHTML = '<div class="empty">Checking the current site…</div>';
    let tab;
    try { tab = await getActiveTab(); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">${esc(e.message)}</div>`; return; }
    if (!tab || !tab.url) { out.innerHTML = '<div class="result-box error-box">No active tab found. Open a web page first.</div>'; return; }
    let origin;
    try { origin = new URL(tab.url).origin; }
    catch { out.innerHTML = `<div class="result-box error-box">The active tab is not a normal web page (URL: ${esc(tab.url)}).</div>`; return; }
    if (origin === 'null' || origin.startsWith('chrome')) {
      out.innerHTML = '<div class="result-box error-box">This tab is a Chrome internal page — sitemaps only exist on real websites.</div>';
      return;
    }
    for (const candidate of sitemapCandidates(origin)) {
      let res;
      try { res = await runInActiveTab(fetchTextFromOrigin, [candidate]); }
      catch (e) { out.innerHTML = `<div class="result-box error-box">Could not fetch from this site: ${esc(e.message)}</div>`; return; }
      if (!res || !res.ok) continue;
      const urls = parseSitemapXml(res.text);
      if (!urls.length) {
        out.innerHTML = `<div class="result-box">Found a sitemap at <b>${esc(candidate)}</b>, but it contains no URLs.</div>`;
        return;
      }
      out.innerHTML = `
        <div class="stat-grid">
          <div class="stat"><b>${urls.length}</b><span>URLs in sitemap</span></div>
          <div class="stat"><b style="font-size:14px;overflow-wrap:anywhere">${esc(candidate)}</b><span>Source</span></div>
        </div>
        ${urls.length > SHOW_N ? `<p class="muted">Showing the first ${SHOW_N} of ${urls.length} URLs.</p>` : ''}
        <div style="margin-top:12px">${urls.slice(0, SHOW_N).map(u => `<div class="list-item"><div class="grow" style="overflow-wrap:anywhere">${esc(u)}</div></div>`).join('')}</div>`;
      toast(`Sitemap found: ${urls.length} URLs`);
      return;
    }
    out.innerHTML = `<div class="result-box">No sitemap found at <b>${esc(origin)}</b> — tried /sitemap.xml, /sitemap_index.xml and /sitemap-index.xml. The site may not publish one.</div>`;
  });
}
