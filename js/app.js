/* NEXORA dashboard app: router, sidebar, search, favorites, recents, theme. */
import { SECTIONS, AVAILABLE, allTools, getTool, toolsInSection, searchTools } from './registry.js';
import { icon } from './icons.js';
import { storeGet, storeSet } from './storage.js';
import { toast, copyText, CREDIT_LINE, esc } from './ui.js';

export const SUPPORT = {
  name: 'M ATTA UR REHMAN KHAN',
  whatsapp: '0348-2678524',
  easypaisa: 'PK39TMFB0000000055920232',
  bankName: 'Bank AL Habib',
  bankAccount: 'PK70BAHL5005004400854501',
};

const view = document.getElementById('view');
const nav = document.getElementById('side-nav');
const searchInput = document.getElementById('global-search');
const themeBtn = document.getElementById('theme-btn');

let favorites = [];
let recents = [];

async function loadState() {
  favorites = await storeGet('favorites', []);
  recents = await storeGet('recents', []);
  const theme = await storeGet('theme', 'dark');
  applyTheme(theme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeBtn.innerHTML = theme === 'dark' ? '&#9788;' : '&#9790;';
  themeBtn.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
}

async function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  await storeSet('theme', next);
}

async function toggleFavorite(id) {
  favorites = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
  await storeSet('favorites', favorites);
  route(); // re-render current view so the star updates
}

async function recordRecent(id) {
  recents = [id, ...recents.filter(r => r !== id)].slice(0, 8);
  await storeSet('recents', recents);
}

function toolCard(t) {
  const fav = favorites.includes(t.id) ? '★' : '☆';
  const tag = t.available
    ? '<span class="tag tag-ready">Available</span>'
    : '<span class="tag tag-soon">Coming in next update</span>';
  return `
  <article class="card ${t.available ? 'clickable' : ''}" data-tool="${t.id}" tabindex="0" role="button" aria-label="${esc(t.name)}">
    <span class="card-ico">${icon(t.icon, 26)}</span>
    <h3>${esc(t.name)}</h3>
    <p>${esc(t.desc)}</p>
    <div style="display:flex;justify-content:space-between;align-items:center">
      ${tag}
      ${t.available ? `<button class="icon-btn sm star-btn ${favorites.includes(t.id) ? 'faved' : ''}" data-fav="${t.id}" title="Add to favorites" aria-label="Favorite ${esc(t.name)}">${fav}</button>` : ''}
    </div>
  </article>`;
}

function bindCards(root) {
  root.querySelectorAll('[data-fav]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); toggleFavorite(b.dataset.fav);
  }));
  root.querySelectorAll('.card.clickable').forEach(c => {
    const open = () => { location.hash = '#/tool/' + c.dataset.tool; };
    c.addEventListener('click', e => { if (e.target.closest('[data-fav]')) return; open(); });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}

function creditFooter() {
  return `<div class="tool-credit">${CREDIT_LINE}</div>`;
}

function renderHome() {
  const favTools = favorites.map(getTool).filter(Boolean);
  const recentTools = recents.map(getTool).filter(Boolean);
  const sectionCards = SECTIONS.filter(s => s.id !== 'dashboard' && s.id !== 'settings').map(s => {
    const tools = toolsInSection(s.id);
    const ready = tools.filter(t => t.available).length;
    return `<article class="card clickable" data-section="${s.id}" tabindex="0" role="button" aria-label="${esc(s.name)} section">
      <span class="card-ico">${icon(s.icon, 26)}</span>
      <h3>${esc(s.name)}</h3>
      <p>${ready} of ${tools.length} tools ready</p>
      <span class="tag ${ready ? 'tag-ready' : 'tag-soon'}">${ready ? ready + ' available' : 'Coming soon'}</span>
    </article>`;
  }).join('');
  view.innerHTML = `
    <div class="hero">
      <h1>Welcome to <span class="gold">NEXORA</span></h1>
      <p class="muted">Your all-in-one browser toolkit — real tools, built and tested one batch at a time.
      ${AVAILABLE.length} tools are ready today. Search above, or pick a section below.</p>
    </div>
    ${favTools.length ? `<h2>Favorites</h2><div class="grid">${favTools.map(toolCard).join('')}</div>` : ''}
    ${recentTools.length ? `<h2 style="margin-top:22px">Recently Used</h2><div class="grid">${recentTools.map(toolCard).join('')}</div>` : ''}
    <h2 style="margin-top:22px">Sections</h2>
    <div class="grid">${sectionCards}</div>
    <p class="muted" style="margin-top:18px">NEXORA is a growing toolkit. Tools appear here only after they are built and tested — nothing fake, no dummy buttons.</p>`;
  bindCards(view);
  view.querySelectorAll('[data-section]').forEach(c => {
    const open = () => { location.hash = '#/section/' + c.dataset.section; };
    c.addEventListener('click', open);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}

function renderSection(sectionId) {
  const section = SECTIONS.find(s => s.id === sectionId);
  if (!section) { renderHome(); return; }
  const tools = toolsInSection(sectionId);
  const ready = tools.filter(t => t.available).length;
  view.innerHTML = `
    <button class="back-link" id="back-home">← Back to Dashboard</button>
    <div class="section-head"><h1>${icon(section.icon, 26)} ${esc(section.name)}</h1>
      <span class="count">${ready} of ${tools.length} tools ready</span></div>
    <p class="muted">Tools marked “Coming in next update” are planned and listed honestly — they are not built yet.</p>
    <div class="grid">${tools.map(toolCard).join('')}</div>`;
  bindCards(view);
  view.querySelector('#back-home').addEventListener('click', () => { location.hash = '#/'; });
}

async function renderTool(toolId) {
  const t = getTool(toolId);
  if (!t || !t.available) { renderHome(); return; }
  await recordRecent(toolId);
  const fav = favorites.includes(toolId);
  view.innerHTML = `
    <div class="tool-view">
      <button class="back-link" id="back-section">← Back to ${esc(sectionName(t.category))}</button>
      <div class="tool-head">
        <h1>${icon(t.icon, 26)} ${esc(t.name)}</h1>
        <button class="icon-btn star-btn ${fav ? 'faved' : ''}" id="fav-btn" title="Add to favorites" aria-label="Favorite this tool">${fav ? '★' : '☆'}</button>
      </div>
      <p class="muted">${esc(t.desc)}</p>
      <div class="tool-panel" id="tool-panel"></div>
      ${creditFooter()}
    </div>`;
  view.querySelector('#back-section').addEventListener('click', () => { location.hash = '#/section/' + t.category; });
  view.querySelector('#fav-btn').addEventListener('click', () => toggleFavorite(toolId));
  const panel = view.querySelector('#tool-panel');
  try {
    await t.mount(panel);
  } catch (e) {
    panel.innerHTML = `<div class="result-box error-box">This tool failed to load: ${esc(e.message)}</div>`;
  }
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('scrim').hidden = true;
}

function sectionName(id) {
  const s = SECTIONS.find(x => x.id === id);
  return s ? s.name : 'Dashboard';
}

function renderSearch(query) {
  const results = searchTools(query);
  const available = results.filter(t => t.available);
  const soon = results.filter(t => !t.available);
  view.innerHTML = `
    <button class="back-link" id="back-home">← Back to Dashboard</button>
    <h1>Search results for “${esc(query)}”</h1>
    <p class="muted">${results.length} tool${results.length === 1 ? '' : 's'} found (${available.length} available now).</p>
    ${available.length ? `<h2>Available now</h2><div class="grid">${available.map(toolCard).join('')}</div>` : ''}
    ${soon.length ? `<h2 style="margin-top:22px">Coming in next update</h2><div class="grid">${soon.map(toolCard).join('')}</div>` : ''}
    ${!results.length ? '<div class="empty">No tools match that search yet. Try another word, e.g. “password”, “JSON” or “PDF”.</div>' : ''}`;
  bindCards(view);
  view.querySelector('#back-home').addEventListener('click', () => { location.hash = '#/'; });
}

function renderSettings() {
  view.innerHTML = `
    <h1>Settings</h1>
    <div class="tool-panel">
      <label for="set-theme">Appearance</label>
      <select id="set-theme">
        <option value="dark">Dark — Emerald &amp; Black</option>
        <option value="light">Light</option>
      </select>
      <p class="muted">Your theme, favorites and recently used tools are saved only in this browser.</p>
      <h3>Your data</h3>
      <div class="btn-row">
        <button class="btn" id="set-clear-recents">Clear Recently Used</button>
        <button class="btn" id="set-clear-favs">Clear Favorites</button>
        <button class="btn danger" id="set-clear-all">Clear All NEXORA Data</button>
      </div>
      <p class="muted">Clearing removes favorites, recents, notes, to-dos and recent colours stored by NEXORA in this browser.</p>
      <h3>About this extension</h3>
      <p><a href="#/about">About NEXORA</a> · <a href="#/support">Support the developer</a></p>
    </div>
    ${creditFooter()}`;
  const sel = view.querySelector('#set-theme');
  sel.value = document.documentElement.getAttribute('data-theme');
  sel.addEventListener('change', async () => { applyTheme(sel.value); await storeSet('theme', sel.value); });
  view.querySelector('#set-clear-recents').addEventListener('click', async () => { recents = []; await storeSet('recents', []); toast('Recently used cleared'); });
  view.querySelector('#set-clear-favs').addEventListener('click', async () => { favorites = []; await storeSet('favorites', []); toast('Favorites cleared'); });
  view.querySelector('#set-clear-all').addEventListener('click', async () => {
    if (!confirm('Delete all NEXORA data in this browser (favorites, recents, notes, to-dos, recent colours)?')) return;
    for (const k of ['favorites', 'recents', 'notes', 'todos', 'theme']) await storeSet(k, k === 'theme' ? 'dark' : []);
    try { localStorage.removeItem('nexora:recent-colors'); } catch { /* ignore */ }
    favorites = []; recents = []; applyTheme('dark'); toast('All NEXORA data cleared'); route();
  });
}

function renderAbout() {
  view.innerHTML = `
    <h1>About NEXORA</h1>
    <div class="tool-panel">
      <p><strong>NEXORA — All-in-One Chrome Browser Toolkit</strong>, version 0.1.0.</p>
      <p>One extension, many real tools: passwords, QR codes, JSON, converters, calculators, notes and more — all running locally in your browser. Tools are added in nightly batches, and a tool only appears as “Available” after it has been built and tested.</p>
      <p><strong>${AVAILABLE.length} tools available today.</strong> The full plan covers 200 tools; the rest are honestly labelled “Coming in next update”.</p>
      <h3>Privacy</h3>
      <p>NEXORA works offline wherever possible. Your notes, to-dos, favorites and recent colours stay in your browser. Nothing you type into a tool is uploaded anywhere.</p>
      <h3>Developer</h3>
      <p>Developed by M Atta Ur Rehman Khan<br>WhatsApp: 0348-2678524</p>
      <p><a href="#/support">Support the developer</a></p>
    </div>
    ${creditFooter()}`;
}

function renderSupport() {
  view.innerHTML = `
    <h1>Support NEXORA</h1>
    <div class="tool-panel">
      <p>NEXORA is built and maintained by one developer. If these tools help you, you can support the work directly:</p>
      <div class="stat-grid" style="grid-template-columns:1fr 1fr">
        <div class="stat" style="text-align:left"><b style="font-size:15px">Easypaisa</b>
          <span>Account title: ${esc(SUPPORT.name)}</span><br>
          <span>IBAN: ${esc(SUPPORT.easypaisa)}</span><br>
          <button class="btn" data-copy="${SUPPORT.easypaisa}" style="margin-top:8px">Copy IBAN</button></div>
        <div class="stat" style="text-align:left"><b style="font-size:15px">Bank Transfer — ${esc(SUPPORT.bankName)}</b>
          <span>Account title: ${esc(SUPPORT.name)}</span><br>
          <span>IBAN: ${esc(SUPPORT.bankAccount)}</span><br>
          <button class="btn" data-copy="${SUPPORT.bankAccount}" style="margin-top:8px">Copy IBAN</button></div>
      </div>
      <p style="margin-top:16px">WhatsApp: ${esc(SUPPORT.whatsapp)}<br>
      <button class="btn" data-copy="${SUPPORT.whatsapp}">Copy WhatsApp Number</button></p>
      <p class="muted">Thank you for supporting honest, free tools.</p>
    </div>
    ${creditFooter()}`;
  view.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copy, b)));
}

function renderSidebar(activeSection) {
  const counts = {};
  for (const s of SECTIONS) {
    if (s.id === 'dashboard' || s.id === 'settings') continue;
    const tools = toolsInSection(s.id);
    counts[s.id] = `${tools.filter(t => t.available).length}/${tools.length}`;
  }
  nav.innerHTML = SECTIONS.map(s => {
    const active = s.id === activeSection ? ' active' : '';
    const count = counts[s.id] ? `<span class="count">${counts[s.id]}</span>` : '';
    const hash = s.id === 'dashboard' ? '#/' : s.id === 'settings' ? '#/settings' : '#/section/' + s.id;
    return `<button class="nav-item${active}" data-hash="${hash}"><span class="ico">${icon(s.icon, 19)}</span>${esc(s.name)}${count}</button>`;
  }).join('') + `
    <button class="nav-item" data-hash="#/about"><span class="ico">${icon('info', 19)}</span>About</button>
    <button class="nav-item" data-hash="#/support"><span class="ico">${icon('heart', 19)}</span>Support</button>`;
  nav.querySelectorAll('[data-hash]').forEach(b => b.addEventListener('click', () => {
    location.hash = b.dataset.hash;
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('scrim').hidden = true;
  }));
  document.getElementById('tool-count-pill').textContent = `${AVAILABLE.length} tools ready`;
}

function route() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/');
  let active = 'dashboard';
  if (parts[0] === 'section' && parts[1]) { active = parts[1]; renderSection(parts[1]); }
  else if (parts[0] === 'tool' && parts[1]) { active = getTool(parts[1]) ? getTool(parts[1]).category : 'dashboard'; renderTool(parts[1]); }
  else if (parts[0] === 'settings') { active = 'settings'; renderSettings(); }
  else if (parts[0] === 'about') { renderAbout(); }
  else if (parts[0] === 'support') { renderSupport(); }
  else if (parts[0] === 'search') {
    const q = decodeURIComponent(parts.slice(1).join('/') || '');
    searchInput.value = q;
    renderSearch(q);
  } else { renderHome(); }
  renderSidebar(active);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim();
  if (q.length >= 2) renderSearch(q);
  else if (q.length === 0 && (location.hash === '' || location.hash === '#/')) renderHome();
});
searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && searchInput.value.trim()) {
    location.hash = '#/search/' + encodeURIComponent(searchInput.value.trim());
  }
});

document.addEventListener('keydown', e => {
  const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target.tagName || ''));
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchInput.focus(); searchInput.select(); }
  else if (e.key === '/' && !typing) { e.preventDefault(); searchInput.focus(); }
});

themeBtn.addEventListener('click', toggleTheme);
document.getElementById('menu-btn').addEventListener('click', () => {
  const sb = document.getElementById('sidebar');
  const open = sb.classList.toggle('open');
  document.getElementById('scrim').hidden = !open;
});
document.getElementById('scrim').addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('scrim').hidden = true;
});

loadState().then(route);
