/* Tool 75 — SEO Analyzer. Reads the CURRENT tab (activeTab + scripting)
 * and runs honest on-page checks on what is really there. No ranking
 * promises — it reports facts about the page. */
import { esc } from '../ui.js';
import { hasTabAccess, runInActiveTab } from './tab-helpers.js';

export function analyzeSeo(d) {
  const checks = [];
  const add = (label, status, detail) => checks.push({ label, status, detail });
  const title = (d.title || '').trim();
  if (!title) add('Title tag', 'fail', 'No title — every page needs one.');
  else if (title.length < 15) add('Title tag', 'warn', `Title is short (${title.length} characters): “${title}”`);
  else if (title.length > 65) add('Title tag', 'warn', `Title is long (${title.length} characters) and may be cut off in search results.`);
  else add('Title tag', 'pass', `${title.length} characters: “${title}”`);

  const desc = (d.description || '').trim();
  if (!desc) add('Meta description', 'fail', 'No meta description found.');
  else if (desc.length < 70) add('Meta description', 'warn', `Description is short (${desc.length} characters). Aim for about 140–160.`);
  else if (desc.length > 170) add('Meta description', 'warn', `Description is long (${desc.length} characters) and may be cut off.`);
  else add('Meta description', 'pass', `${desc.length} characters.`);

  if (d.h1Count === 1) add('H1 heading', 'pass', 'Exactly one H1.');
  else if (d.h1Count === 0) add('H1 heading', 'fail', 'No H1 heading on the page.');
  else add('H1 heading', 'warn', `${d.h1Count} H1 headings — usually one main H1 is clearer.`);

  add('Headings structure', d.headingCount > 0 ? 'pass' : 'warn', `${d.headingCount} headings (H1–H6) found.`);

  if (d.imageCount === 0) add('Image alt text', 'pass', 'No images on this page.');
  else if (d.imagesMissingAlt === 0) add('Image alt text', 'pass', `All ${d.imageCount} images have alt text.`);
  else add('Image alt text', 'warn', `${d.imagesMissingAlt} of ${d.imageCount} images are missing alt text.`);

  add('Canonical URL', d.canonical ? 'pass' : 'warn', d.canonical ? d.canonical : 'No canonical link tag found.');
  add('Mobile viewport', d.viewport ? 'pass' : 'fail', d.viewport ? 'Viewport meta tag present.' : 'No viewport meta tag — the page may not fit phones.');
  add('Page language', d.lang ? 'pass' : 'warn', d.lang ? `lang="${d.lang}"` : 'No lang attribute on the html tag.');
  add('HTTPS', d.isHttps ? 'pass' : 'fail', d.isHttps ? 'Served over HTTPS.' : 'Not HTTPS — browsers and search engines penalise this.');
  add('Open Graph tags', d.ogCount >= 3 ? 'pass' : 'warn', `${d.ogCount} Open Graph tags (title/description/image help social sharing).`);
  if (d.wordCount < 100) add('Visible text', 'warn', `Only about ${d.wordCount} words of visible text — thin content.`);
  else add('Visible text', 'pass', `About ${d.wordCount} words of visible text.`);
  add('Links', 'pass', `${d.internalLinks} internal links, ${d.externalLinks} external links.`);

  const points = checks.reduce((s, c) => s + (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0);
  const score = Math.round((points / checks.length) * 100);
  return { checks, score };
}

export const seoAnalyzerMeta = { id: 'seo-analyzer', name: 'SEO Analyzer', category: 'seo', icon: 'search', desc: 'Honest on-page SEO checks on the current tab — title, description, headings, alt text and more, with a simple score.' };

function collectPageSeo() {
  const meta = name => {
    const el = document.querySelector(`meta[name="${name}"]`);
    return el ? (el.getAttribute('content') || '') : '';
  };
  const images = [...document.images];
  const links = [...document.querySelectorAll('a[href]')];
  const internal = links.filter(a => { try { return new URL(a.href).origin === location.origin; } catch { return false; } }).length;
  return {
    title: document.title || '',
    description: meta('description'),
    h1Count: document.querySelectorAll('h1').length,
    headingCount: document.querySelectorAll('h1,h2,h3,h4,h5,h6').length,
    imageCount: images.length,
    imagesMissingAlt: images.filter(i => !i.getAttribute('alt')).length,
    canonical: (document.querySelector('link[rel="canonical"]') || {}).href || '',
    viewport: meta('viewport'),
    lang: document.documentElement.getAttribute('lang') || '',
    isHttps: location.protocol === 'https:',
    ogCount: document.querySelectorAll('meta[property^="og:"]').length,
    wordCount: (document.body ? document.body.innerText : '').trim().split(/\s+/).filter(Boolean).length,
    internalLinks: internal,
    externalLinks: links.length - internal,
    url: location.href,
  };
}

export function mountSeoAnalyzer(el) {
  el.innerHTML = `
    <p class="muted">Open the page you want to check in a tab, then run the analysis. It reads that page only — nothing is uploaded, and no ranking is promised.</p>
    <div class="btn-row"><button class="btn primary" id="seo-run">Analyze Current Tab</button></div>
    <div id="seo-out" aria-live="polite"></div>`;
  const out = el.querySelector('#seo-out');
  el.querySelector('#seo-run').addEventListener('click', async () => {
    if (!hasTabAccess()) {
      out.innerHTML = '<div class="result-box plain">This tool only works inside the installed extension, with the page you want to check open in a tab.</div>';
      return;
    }
    out.innerHTML = '<div class="result-box plain">Reading the current tab…</div>';
    try {
      const data = await runInActiveTab(collectPageSeo);
      const { checks, score } = analyzeSeo(data);
      const badge = s => s === 'pass' ? '✓ Pass' : s === 'warn' ? '⚠ Check' : '✗ Fix';
      out.innerHTML = `
        <div class="result-box plain"><strong>On-page score: ${score}/100</strong> for ${esc(data.url)}<br>
        <span class="muted">A simple checklist score of what is on the page — not a ranking guarantee.</span></div>
        ${checks.map(c => `<div class="list-item"><div class="grow"><b>${esc(c.label)} — ${badge(c.status)}</b><small>${esc(c.detail)}</small></div></div>`).join('')}`;
    } catch (e) {
      out.innerHTML = `<div class="result-box plain">Could not read this tab (${esc(e.message)}). Chrome blocks extensions on some pages, like the Web Store and settings pages — try a normal website tab.</div>`;
    }
  });
}
