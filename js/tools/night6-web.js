/* Night 6 web/business tools: contract drafting helper (template only),
 * website word counter, page size checker and technology detector.
 * Tab tools read the CURRENT tab via activeTab + scripting and say so
 * honestly when opened outside the installed extension. */
import { copyText, downloadFile, esc } from '../ui.js';
import { hasTabAccess, runInActiveTab } from './tab-helpers.js';

function tabTool(el, intro, buttonLabel, collector, render) {
  el.innerHTML = `
    <p class="muted">${intro}</p>
    <div class="btn-row"><button class="btn primary" data-run>${buttonLabel}</button></div>
    <div data-out aria-live="polite"></div>`;
  const out = el.querySelector('[data-out]');
  el.querySelector('[data-run]').addEventListener('click', async () => {
    if (!hasTabAccess()) {
      out.innerHTML = '<div class="result-box plain">This tool only works inside the installed extension, with the page you want to check open in a tab.</div>';
      return;
    }
    out.innerHTML = '<div class="result-box plain">Reading the current tab…</div>';
    try { out.innerHTML = render(await runInActiveTab(collector)); }
    catch (e) {
      out.innerHTML = `<div class="result-box plain">Could not read this tab (${esc(e.message)}). Chrome blocks extensions on some pages, like the Web Store and settings pages — try a normal website tab.</div>`;
    }
  });
}

/* ---- Contract Drafting Helper (plain template, NOT legal advice) ---- */
export function buildContract({ type = 'service', partyA = '', partyB = '', work = '', amount = '', currency = 'Rs', start = '', end = '', place = '' } = {}) {
  const a = partyA.trim(), b = partyB.trim(), w = work.trim();
  if (!a || !b) throw new Error('Enter both party names.');
  if (!w) throw new Error('Describe the work or service in one line.');
  const titles = { service: 'SERVICE AGREEMENT', freelance: 'FREELANCE WORK AGREEMENT', sale: 'SALE AGREEMENT', rent: 'RENT AGREEMENT' };
  const title = titles[type] || titles.service;
  const lines = [
    title, '',
    `This agreement is made${start ? ` on ${start}` : ''}${place ? ` at ${place}` : ''} between:`,
    `Party A: ${a}`,
    `Party B: ${b}`, '',
    '1. WORK / SUBJECT',
    w, '',
    '2. PAYMENT',
    amount ? `Party B will pay Party A ${currency} ${Number(amount).toLocaleString('en-US')} for the above work, as agreed between both parties.` : 'Payment will be as agreed in writing between both parties.', '',
    '3. TIME PERIOD',
    start || end ? `Start: ${start || 'as agreed'} · End: ${end || 'as agreed'}` : 'As agreed between both parties.', '',
    '4. RESPONSIBILITIES',
    'Both parties will act honestly, communicate clearly, and inform each other in writing about any change or delay.', '',
    '5. CANCELLATION',
    'Either party may end this agreement with written notice. Payment for work already completed remains due.', '',
    '6. DISPUTES',
    'Both parties will first try to settle any dispute by mutual discussion.', '',
    'Signed:',
    `Party A: ${a} ______________________    Date: ____________`,
    `Party B: ${b} ______________________    Date: ____________`, '',
    'Note: This is a simple general template made by NEXORA, not legal advice. For important matters, get it checked by a qualified lawyer before signing.',
  ];
  return lines.join('\n');
}
export const contractMeta = { id: 'contract-drafting-helper', name: 'Contract Drafting Helper', category: 'productivity', icon: 'note', desc: 'Draft a simple service, freelance, sale or rent agreement from a template — not legal advice.' };
export function mountContract(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="ct-type">Agreement type</label><select id="ct-type">
        <option value="service">Service agreement</option><option value="freelance">Freelance work</option>
        <option value="sale">Sale agreement</option><option value="rent">Rent agreement</option></select></div>
      <div><label for="ct-place">Place (city)</label><input id="ct-place" value="Karachi"></div></div>
    <div class="row">
      <div><label for="ct-a">Party A (who does the work / seller / owner)</label><input id="ct-a" value="M Atta Ur Rehman Khan"></div>
      <div><label for="ct-b">Party B (client / buyer / tenant)</label><input id="ct-b" placeholder="Client name"></div></div>
    <label for="ct-work">Work / subject (one or two lines)</label>
    <textarea id="ct-work" rows="2">Website design and development as discussed.</textarea>
    <div class="row">
      <div><label for="ct-amount">Amount (optional)</label><input type="number" id="ct-amount" min="0" step="any" placeholder="50000"></div>
      <div><label for="ct-cur">Currency label</label><input id="ct-cur" value="Rs"></div>
      <div><label for="ct-start">Start date</label><input type="date" id="ct-start"></div>
      <div><label for="ct-end">End date</label><input type="date" id="ct-end"></div></div>
    <div class="btn-row"><button class="btn primary" id="ct-run">Draft Agreement</button>
    <button class="btn" id="ct-copy">Copy</button><button class="btn" id="ct-dl">Download .txt</button></div>
    <div id="ct-out" class="result-box" aria-live="polite">Your draft appears here.</div>
    <p class="muted">A simple general template only — not legal advice. Get important agreements checked by a qualified lawyer.</p>`;
  const out = el.querySelector('#ct-out');
  const val = id => el.querySelector(id).value;
  const run = () => {
    try {
      out.textContent = buildContract({
        type: val('#ct-type'), partyA: val('#ct-a'), partyB: val('#ct-b'), work: val('#ct-work'),
        amount: val('#ct-amount'), currency: val('#ct-cur') || 'Rs',
        start: val('#ct-start'), end: val('#ct-end'), place: val('#ct-place'),
      });
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelector('#ct-run').addEventListener('click', run);
  el.querySelector('#ct-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  el.querySelector('#ct-dl').addEventListener('click', () => downloadFile('nexora-agreement.txt', out.textContent));
}

/* ---- Website Word Counter ---- */
export function countPageText(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  const words = clean ? clean.split(' ').length : 0;
  return {
    words,
    characters: clean.length,
    sentences: (clean.match(/[.!?]+(?=\s|$)/g) || []).length,
    readingMinutes: words === 0 ? 0 : Math.max(1, Math.round(words / 200)),
  };
}
export const websiteWordMeta = { id: 'website-word-counter', name: 'Website Word Counter', category: 'seo', icon: 'text', desc: 'Count the visible words, characters and reading time of the current page.' };
function collectPageText() {
  return { url: location.href, title: document.title || '', text: document.body ? document.body.innerText : '' };
}
export function mountWebsiteWordCounter(el) {
  tabTool(el,
    'Open the page in a tab, then count. It reads the visible text of that page only — nothing is uploaded.',
    'Count Words on Current Tab', collectPageText,
    data => {
      const c = countPageText(data.text);
      return `<div class="result-box plain"><strong>${c.words.toLocaleString()} words</strong> · ${c.characters.toLocaleString()} characters · ${c.sentences.toLocaleString()} sentences · about ${c.readingMinutes} min reading time<br><span class="muted">${esc(data.title)} — ${esc(data.url)}</span></div>`;
    });
}

/* ---- Page Size Checker ---- */
export function summarizeResources(entries) {
  const byType = {};
  let total = 0, known = 0;
  for (const e of entries || []) {
    const size = Number(e.transferSize) || 0;
    total += size;
    if (size > 0) known++;
    const type = e.initiatorType || 'other';
    byType[type] = byType[type] || { count: 0, bytes: 0 };
    byType[type].count++;
    byType[type].bytes += size;
  }
  return {
    totalBytes: total,
    resourceCount: (entries || []).length,
    measuredCount: known,
    byType: Object.entries(byType).map(([type, v]) => ({ type, ...v }))
      .sort((a, b) => b.bytes - a.bytes),
  };
}
export function formatBytes(n) {
  if (!(n >= 0)) return '0 B';
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}
export const pageSizeMeta = { id: 'page-size-checker', name: 'Page Size Checker', category: 'seo', icon: 'eye', desc: 'How heavy the current page is, by resource type, from the browser’s own performance data.' };
function collectResources() {
  const nav = performance.getEntriesByType('navigation')[0];
  const resources = performance.getEntriesByType('resource')
    .map(e => ({ initiatorType: e.initiatorType, transferSize: e.transferSize || 0 }));
  if (nav) resources.unshift({ initiatorType: 'document', transferSize: nav.transferSize || 0 });
  return { url: location.href, entries: resources };
}
export function mountPageSize(el) {
  tabTool(el,
    'Measures what the browser actually downloaded for the current tab (Performance API). Cached or cross-origin resources may report 0 bytes, so this is a floor, not an exact total.',
    'Measure Current Tab', collectResources,
    data => {
      const s = summarizeResources(data.entries);
      return `<div class="result-box plain"><strong>${formatBytes(s.totalBytes)}</strong> transferred across ${s.resourceCount} resources (${s.measuredCount} with a reported size)<br><span class="muted">${esc(data.url)}</span></div>` +
        s.byType.map(t => `<div class="list-item"><div class="grow"><b>${esc(t.type)} — ${formatBytes(t.bytes)}</b><small>${t.count} resource${t.count === 1 ? '' : 's'}</small></div></div>`).join('');
    });
}

/* ---- Website Technology Detector (honest signals only) ---- */
export function detectTech(signals) {
  const found = [];
  const scripts = (signals.scriptSrcs || []).join(' ').toLowerCase();
  const meta = (signals.generator || '').toLowerCase();
  const html = (signals.htmlHints || '').toLowerCase();
  const add = (name, evidence) => found.push({ name, evidence });
  if (meta.includes('wordpress') || scripts.includes('wp-content') || html.includes('wp-content')) add('WordPress', 'generator meta / wp-content paths');
  if (meta.includes('shopify') || scripts.includes('cdn.shopify')) add('Shopify', 'generator meta / Shopify CDN scripts');
  if (meta.includes('wix')) add('Wix', 'generator meta tag');
  if (meta.includes('squarespace')) add('Squarespace', 'generator meta tag');
  if (signals.hasReactRoot || scripts.includes('react')) add('React (likely)', 'React root element or React script');
  if (signals.hasVueApp || scripts.includes('vue')) add('Vue (likely)', 'Vue app element or Vue script');
  if (signals.hasAngular || scripts.includes('angular')) add('Angular (likely)', 'ng-version attribute or Angular script');
  if (scripts.includes('jquery')) add('jQuery', 'jQuery script file');
  if (scripts.includes('bootstrap')) add('Bootstrap', 'Bootstrap script/style file');
  if (scripts.includes('tailwind')) add('Tailwind CSS (likely)', 'Tailwind script/style reference');
  if (signals.hasNextData) add('Next.js', '__NEXT_DATA__ script on the page');
  if (scripts.includes('googletagmanager') || scripts.includes('gtag')) add('Google Tag Manager / Analytics', 'Google tag script');
  if (signals.charset) add(`Charset ${signals.charset}`, 'document character set');
  return found;
}
export const techDetectorMeta = { id: 'tech-detector', name: 'Website Technology Detector', category: 'seo', icon: 'search', desc: 'Detects common technologies on the current page from real page signals — labelled likely where it is a guess.' };
function collectTechSignals() {
  const gen = document.querySelector('meta[name="generator"]');
  return {
    url: location.href,
    generator: gen ? (gen.getAttribute('content') || '') : '',
    scriptSrcs: [...document.scripts].map(s => s.src).filter(Boolean).slice(0, 200),
    htmlHints: document.documentElement.innerHTML.slice(0, 20000),
    hasReactRoot: !!document.querySelector('[data-reactroot], #root[data-reactroot]') ||
      [...document.querySelectorAll('div')].some(d => Object.keys(d).some(k => k.startsWith('__react'))),
    hasVueApp: !!document.querySelector('[data-v-app]') || !!window.__VUE__,
    hasAngular: !!document.querySelector('[ng-version]'),
    hasNextData: !!document.getElementById('__NEXT_DATA__'),
    charset: document.characterSet || '',
  };
}
export function mountTechDetector(el) {
  tabTool(el,
    'Reads real signals from the current tab (generator tag, script files, framework markers). Detections marked “likely” are educated guesses from those signals, not certainty.',
    'Detect on Current Tab', collectTechSignals,
    data => {
      const found = detectTech(data);
      if (!found.length) return `<div class="result-box plain">No common technology signals found on ${esc(data.url)}. It may be a plain HTML site, or built with something this checker does not recognise.</div>`;
      return `<div class="result-box plain"><strong>${found.length} signal${found.length === 1 ? '' : 's'} found</strong> on ${esc(data.url)}</div>` +
        found.map(f => `<div class="list-item"><div class="grow"><b>${esc(f.name)}</b><small>Evidence: ${esc(f.evidence)}</small></div></div>`).join('');
    });
}
