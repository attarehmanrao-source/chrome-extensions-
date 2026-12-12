/* Tools 44, 45 & 92 — Tab Manager, Duplicate Tab Cleaner, Session Saver.
 * Listing / closing / saving ALL tabs needs the "tabs" permission (see manifest).
 * Outside the installed extension every view shows an honest message. */
import { storeGet, storeSet } from '../storage.js';
import { toast, esc } from '../ui.js';

export function hasTabsPermission() {
  return typeof chrome !== 'undefined' && !!chrome.tabs && typeof chrome.tabs.query === 'function';
}

/* ---------- Pure helpers ---------- */

/** Pure: tabs whose title or URL contains the query (case-insensitive). */
export function filterTabs(tabs, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return tabs || [];
  return (tabs || []).filter(t => ((t.title || '') + ' ' + (t.url || '')).toLowerCase().includes(q));
}

/** Pure: URL used for duplicate detection — same page ignoring the #fragment. */
export function normalizeTabUrl(url) {
  const u = (url || '').trim();
  if (!u) return '';
  const hashAt = u.indexOf('#');
  return (hashAt === -1 ? u : u.slice(0, hashAt)).toLowerCase();
}

/** Pure: groups of tabs sharing a normalised URL (only groups of 2+). */
export function findDuplicateGroups(tabs) {
  const byUrl = new Map();
  for (const t of tabs || []) {
    const key = normalizeTabUrl(t.url);
    if (!key) continue;
    if (!byUrl.has(key)) byUrl.set(key, []);
    byUrl.get(key).push(t);
  }
  return [...byUrl.entries()]
    .filter(([, group]) => group.length > 1)
    .map(([url, group]) => ({ url, tabs: group }));
}

/**
 * Pure: tab ids to close for duplicate groups.
 * keep = 'first' (keep the first tab of each group) or 'active' (keep the
 * group's active tab when it has one, otherwise the first).
 */
export function tabsToClose(groups, keep = 'first') {
  const ids = [];
  for (const g of groups || []) {
    const list = g.tabs || [];
    if (list.length < 2) continue;
    let keepTab = list[0];
    if (keep === 'active') keepTab = list.find(t => t.active) || list[0];
    for (const t of list) if (t.id !== keepTab.id) ids.push(t.id);
  }
  return ids;
}

/** Pure: validate a session name. Returns { ok, name, error }. */
export function validateSessionName(name) {
  const n = (name || '').trim();
  if (!n) return { ok: false, name: '', error: 'Give the session a name first.' };
  if (n.length > 60) return { ok: false, name: n.slice(0, 60), error: 'Session name must be 60 characters or fewer.' };
  return { ok: true, name: n, error: '' };
}

/** Pure: build a session from the current window's tabs (only restorable http(s) tabs). */
export function createSession(name, tabs, id = null) {
  const restorable = (tabs || []).filter(t => t.url && /^https?:\/\//i.test(t.url));
  return {
    id: id || ('s' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36)),
    name: validateSessionName(name).name || 'Untitled session',
    createdAt: Date.now(),
    tabs: restorable.map(t => ({ url: t.url, title: t.title || t.url })),
  };
}

export function sortSessions(sessions) {
  return [...(sessions || [])].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function deleteSession(sessions, id) {
  return (sessions || []).filter(s => s.id !== id);
}

export function sessionTabCount(session) {
  return (session && session.tabs ? session.tabs.length : 0);
}

/* ---------- Metas ---------- */

export const tabManagerMeta = {
  id: 'tab-manager', name: 'Tab Manager', category: 'tabs',
  icon: 'tabs', desc: 'See, search, switch to and close your open tabs in one place.',
};
export const duplicateCleanerMeta = {
  id: 'duplicate-tab-cleaner', name: 'Duplicate Tab Cleaner', category: 'tabs',
  icon: 'copy', desc: 'Find tabs open on the same page and close the duplicates, keeping one.',
};
export const sessionSaverMeta = {
  id: 'session-saver', name: 'Session Saver', category: 'tabs',
  icon: 'clock', desc: 'Save this window’s tabs as a named session and restore them later.',
};

const SESSIONS_KEY = 'sessions';

function tabNotice() {
  return hasTabsPermission()
    ? ''
    : '<div class="result-box">This tool works with your open tabs, so it only works inside the installed extension. Open it from the NEXORA toolbar icon.</div>';
}

async function queryAllTabs() {
  return chrome.tabs.query({});
}

/* ---------- Tab Manager ---------- */

export async function mountTabManager(el) {
  el.innerHTML = `
    ${tabNotice()}
    <p class="muted">Lists every tab open in every window. Click a tab to switch to it, or close it from here.</p>
    <div class="row"><div><label for="tm-search">Search tabs</label>
      <input id="tm-search" type="search" placeholder="Search by title or address…" ${hasTabsPermission() ? '' : 'disabled'}></div></div>
    <div class="btn-row"><button class="btn primary" id="tm-refresh" ${hasTabsPermission() ? '' : 'disabled'}>Refresh List</button></div>
    <p class="muted" id="tm-count"></p>
    <div id="tm-list"></div>`;
  const listEl = el.querySelector('#tm-list');
  const countEl = el.querySelector('#tm-count');
  let tabs = [];

  function render(filter = '') {
    const shown = filterTabs(tabs, filter);
    countEl.textContent = tabs.length
      ? `${shown.length} of ${tabs.length} tab${tabs.length === 1 ? '' : 's'} shown`
      : '';
    if (!tabs.length) { listEl.innerHTML = '<div class="empty">No tabs found.</div>'; return; }
    if (!shown.length) { listEl.innerHTML = '<div class="empty">No tabs match that search.</div>'; return; }
    listEl.innerHTML = shown.map(t => `
      <div class="list-item" data-id="${t.id}">
        ${t.favIconUrl ? `<img src="${esc(t.favIconUrl)}" alt="" width="16" height="16" style="flex:none">` : ''}
        <div class="grow"><b>${esc(t.title || '(no title)')}</b>
          <div class="note-body">${esc(t.url || '')}</div>
          <small>${t.active ? 'Active tab' : ''}${t.pinned ? ' · Pinned' : ''}${t.audible ? ' · Playing sound' : ''}</small></div>
        <button class="btn" data-act="switch">Switch</button>
        <button class="btn" data-act="close">Close</button>
      </div>`).join('');
    listEl.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
      const id = Number(b.closest('.list-item').dataset.id);
      const tab = tabs.find(t => t.id === id);
      if (!tab) return;
      try {
        if (b.dataset.act === 'switch') {
          await chrome.tabs.update(id, { active: true });
          await chrome.windows.update(tab.windowId, { focused: true });
          toast('Switched to that tab');
        } else {
          await chrome.tabs.remove(id);
          tabs = tabs.filter(t => t.id !== id);
          render(el.querySelector('#tm-search').value);
          toast('Tab closed');
        }
      } catch (e) { toast('Could not do that: ' + e.message); }
    }));
  }
  async function refresh() {
    try {
      tabs = await queryAllTabs();
      render(el.querySelector('#tm-search').value);
    } catch (e) {
      listEl.innerHTML = `<div class="result-box error-box">Could not list tabs: ${esc(e.message)}</div>`;
    }
  }
  el.querySelector('#tm-search').addEventListener('input', e => render(e.target.value));
  el.querySelector('#tm-refresh').addEventListener('click', refresh);
  if (hasTabsPermission()) await refresh();
}

/* ---------- Duplicate Tab Cleaner ---------- */

export async function mountDuplicateCleaner(el) {
  el.innerHTML = `
    ${tabNotice()}
    <p class="muted">Finds tabs open on the same page (same address, ignoring the # part). Closing duplicates keeps one copy open — nothing else is touched.</p>
    <div class="btn-row">
      <button class="btn primary" id="dc-scan" ${hasTabsPermission() ? '' : 'disabled'}>Scan for Duplicates</button>
      <button class="btn" id="dc-close-first" disabled>Close Duplicates — Keep First</button>
      <button class="btn" id="dc-close-active" disabled>Close Duplicates — Keep Active Tab</button>
    </div>
    <p class="muted" id="dc-status"></p>
    <div id="dc-list"></div>`;
  const listEl = el.querySelector('#dc-list');
  const statusEl = el.querySelector('#dc-status');
  const closeFirstBtn = el.querySelector('#dc-close-first');
  const closeActiveBtn = el.querySelector('#dc-close-active');
  let groups = [];

  function render() {
    if (!groups.length) { listEl.innerHTML = '<div class="empty">No duplicate tabs found — every tab is on a different page.</div>'; return; }
    const total = groups.reduce((n, g) => n + g.tabs.length, 0);
    const extra = groups.reduce((n, g) => n + g.tabs.length - 1, 0);
    statusEl.textContent = `${groups.length} duplicate group${groups.length === 1 ? '' : 's'} — ${total} tabs, ${extra} extra cop${extra === 1 ? 'y' : 'ies'} that can be closed.`;
    listEl.innerHTML = groups.map(g => `
      <div class="result-box plain" style="margin-bottom:10px">
        <b>${esc(g.tabs[0].title || g.url)}</b><br>
        <span class="muted">${esc(g.url)}</span><br>
        <small>${g.tabs.length} tabs open on this page${g.tabs.some(t => t.active) ? ' (one is the active tab)' : ''}</small>
      </div>`).join('');
  }
  async function closeDupes(keep) {
    const ids = tabsToClose(groups, keep);
    if (!ids.length) { toast('Nothing to close'); return; }
    try {
      await chrome.tabs.remove(ids);
      toast(`Closed ${ids.length} duplicate tab${ids.length === 1 ? '' : 's'}`);
      await scan();
    } catch (e) { statusEl.textContent = 'Could not close tabs: ' + e.message; }
  }
  async function scan() {
    try {
      const tabs = await queryAllTabs();
      groups = findDuplicateGroups(tabs);
      const hasDupes = groups.length > 0;
      closeFirstBtn.disabled = !hasDupes;
      closeActiveBtn.disabled = !hasDupes;
      if (!hasDupes) statusEl.textContent = 'No duplicate tabs right now.';
      render();
    } catch (e) {
      listEl.innerHTML = `<div class="result-box error-box">Could not scan tabs: ${esc(e.message)}</div>`;
    }
  }
  el.querySelector('#dc-scan').addEventListener('click', scan);
  closeFirstBtn.addEventListener('click', () => closeDupes('first'));
  closeActiveBtn.addEventListener('click', () => closeDupes('active'));
  if (hasTabsPermission()) await scan();
}

/* ---------- Session Saver ---------- */

export async function mountSessionSaver(el) {
  el.innerHTML = `
    ${tabNotice()}
    <p class="muted">Save every tab in this window as a named session, then restore the whole set later. Only normal web pages (http/https) are saved — Chrome’s own pages can’t be reopened this way.</p>
    <div class="row"><div><label for="ss-name">Session name</label>
      <input id="ss-name" placeholder="e.g. Research — SEO tools" maxlength="60" ${hasTabsPermission() ? '' : 'disabled'}></div></div>
    <div class="btn-row"><button class="btn primary" id="ss-save" ${hasTabsPermission() ? '' : 'disabled'}>Save Current Window as Session</button></div>
    <p class="muted" id="ss-status"></p>
    <div id="ss-list"></div>`;
  const listEl = el.querySelector('#ss-list');
  const statusEl = el.querySelector('#ss-status');
  let sessions = sortSessions(await storeGet(SESSIONS_KEY, []));

  function render() {
    if (!sessions.length) { listEl.innerHTML = '<div class="empty">No saved sessions yet.</div>'; return; }
    listEl.innerHTML = sessions.map(s => `
      <div class="list-item" data-id="${s.id}">
        <div class="grow"><b>${esc(s.name)}</b>
          <div class="note-body">${sessionTabCount(s)} tab${sessionTabCount(s) === 1 ? '' : 's'} · saved ${new Date(s.createdAt).toLocaleString()}</div>
          <small>${esc((s.tabs || []).slice(0, 3).map(t => t.title || t.url).join(' · '))}${(s.tabs || []).length > 3 ? ' …' : ''}</small></div>
        <button class="btn" data-act="restore">Restore</button>
        <button class="btn" data-act="delete">Delete</button>
      </div>`).join('');
    listEl.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
      const id = b.closest('.list-item').dataset.id;
      const s = sessions.find(x => x.id === id);
      if (!s) return;
      if (b.dataset.act === 'delete') {
        sessions = deleteSession(sessions, id);
        await storeSet(SESSIONS_KEY, sessions);
        render(); toast('Session deleted');
        return;
      }
      try {
        let opened = 0;
        for (const t of s.tabs) { await chrome.tabs.create({ url: t.url }); opened++; }
        toast(`Restored ${opened} tab${opened === 1 ? '' : 's'} from “${s.name}”`);
      } catch (e) { statusEl.textContent = 'Could not restore: ' + e.message; }
    }));
  }
  el.querySelector('#ss-save').addEventListener('click', async () => {
    const v = validateSessionName(el.querySelector('#ss-name').value);
    if (!v.ok) { statusEl.textContent = v.error; return; }
    try {
      const tabs = await chrome.tabs.query({ currentWindow: true });
      const session = createSession(v.name, tabs);
      if (!session.tabs.length) { statusEl.textContent = 'This window has no normal web pages to save.'; return; }
      sessions = sortSessions([session, ...sessions]);
      await storeSet(SESSIONS_KEY, sessions);
      el.querySelector('#ss-name').value = '';
      statusEl.textContent = `Saved “${session.name}” with ${session.tabs.length} tab${session.tabs.length === 1 ? '' : 's'}.`;
      render(); toast('Session saved');
    } catch (e) { statusEl.textContent = 'Could not save: ' + e.message; }
  });
  render();
}
