/* Tool 91 — Tab Sleep Manager (chrome.tabs.discard).
 * A "slept" tab is discarded from memory but stays in the tab bar; Chrome
 * reloads it when you click it again. Nothing is closed, nothing is lost. */
import { toast, esc } from '../ui.js';

/** Pure: whole minutes since a tab was last used (lastAccessed is ms since epoch). */
export function idleMinutes(tab, nowMs = Date.now()) {
  if (!tab || !Number.isFinite(tab.lastAccessed)) return null;
  return Math.max(0, Math.floor((nowMs - tab.lastAccessed) / 60000));
}

/** Pure: a tab can be slept when it is not the active tab and can be reloaded. */
export function isDiscardable(tab) {
  if (!tab || !tab.id) return false;
  if (tab.active) return false;
  if (tab.discarded) return false;
  if (typeof tab.url === 'string' && tab.url.startsWith('chrome://')) return false;
  return true;
}

/** Pure: tabs idle at least `minutes`, sleepable ones first by longest idle. */
export function pickIdleTabs(tabs, minutes, nowMs = Date.now()) {
  const min = Math.max(0, Number(minutes) || 0);
  return (Array.isArray(tabs) ? tabs : [])
    .filter(t => isDiscardable(t))
    .map(t => ({ tab: t, idle: idleMinutes(t, nowMs) }))
    .filter(x => x.idle !== null && x.idle >= min)
    .sort((a, b) => b.idle - a.idle)
    .map(x => x.tab);
}

/** Pure: human label for an idle time in minutes. */
export function formatIdle(minutes) {
  if (minutes === null || minutes === undefined) return 'unknown';
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const h = Math.floor(minutes / 60);
  if (h < 24) return `${h}h ${minutes % 60}m ago`;
  return `${Math.floor(h / 24)}d ${h % 24}h ago`;
}

/** True only inside the installed extension with the tabs API. */
export function hasTabSleepAccess() {
  return typeof chrome !== 'undefined' && !!chrome.tabs
    && typeof chrome.tabs.query === 'function' && typeof chrome.tabs.discard === 'function';
}

export const tabSleepMeta = {
  id: 'tab-sleep-manager', name: 'Tab Sleep Manager', category: 'tabs',
  icon: 'moon', desc: 'Sleep idle tabs to free memory — they stay in the tab bar and reload when you click them.',
};

export async function mountTabSleep(el) {
  el.innerHTML = `
    ${hasTabSleepAccess() ? '' : '<div class="result-box">Tab Sleep Manager only works inside the installed extension — it needs to see your open tabs.</div>'}
    <p class="muted">Sleeping a tab removes it from memory without closing it. The tab stays in your tab bar and reloads the moment you click it. Pinned tabs and the tab you are on are never slept.</p>
    <div class="row">
      <div><label for="ts-min">Sleep tabs idle for at least</label>
        <select id="ts-min">
          <option value="5">5 minutes</option>
          <option value="15" selected>15 minutes</option>
          <option value="30">30 minutes</option>
          <option value="60">1 hour</option>
          <option value="120">2 hours</option>
        </select></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="ts-sleep" ${hasTabSleepAccess() ? '' : 'disabled'}>Sleep Idle Tabs</button>
      <button class="btn" id="ts-refresh" ${hasTabSleepAccess() ? '' : 'disabled'}>Refresh List</button>
    </div>
    <p class="muted" id="ts-status"></p>
    <div id="ts-list"></div>`;
  const statusEl = el.querySelector('#ts-status');
  const listEl = el.querySelector('#ts-list');
  let tabs = [];

  async function load() {
    try {
      tabs = await chrome.tabs.query({});
      render();
    } catch (e) { statusEl.textContent = 'Could not list tabs: ' + e.message; }
  }

  function render() {
    const now = Date.now();
    const rows = tabs.filter(t => !t.active).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    if (!rows.length) { listEl.innerHTML = '<p class="muted">No other tabs open.</p>'; return; }
    listEl.innerHTML = `<ul class="item-list">${rows.map(t => {
      const idle = idleMinutes(t, now);
      const can = isDiscardable(t);
      return `<li><span>${t.discarded ? '[Slept] ' : ''}${esc(t.title || t.url || 'Untitled tab')}
        <br><small class="muted">${esc(t.url || '')} · last used ${formatIdle(idle)}</small></span>
        <button class="btn small" data-sleep="${t.id}" ${can ? '' : 'disabled'}>${t.discarded ? 'Slept' : 'Sleep'}</button></li>`;
    }).join('')}</ul>`;
    listEl.querySelectorAll('[data-sleep]').forEach(b => b.addEventListener('click', async () => {
      try {
        await chrome.tabs.discard(Number(b.dataset.sleep));
        toast('Tab slept — click it to reload');
        await load();
      } catch (e) { statusEl.textContent = 'Could not sleep that tab: ' + e.message; }
    }));
  }

  el.querySelector('#ts-refresh').addEventListener('click', load);
  el.querySelector('#ts-sleep').addEventListener('click', async () => {
    const idle = pickIdleTabs(tabs, Number(el.querySelector('#ts-min').value));
    if (!idle.length) { statusEl.textContent = 'No tabs are idle long enough to sleep.'; return; }
    let slept = 0;
    for (const t of idle) {
      try { await chrome.tabs.discard(t.id); slept++; } catch { /* one tab failing must not stop the rest */ }
    }
    statusEl.textContent = `Slept ${slept} tab${slept === 1 ? '' : 's'} — they reload when you click them.`;
    toast(`Slept ${slept} tab${slept === 1 ? '' : 's'}`);
    await load();
  });
  if (hasTabSleepAccess()) await load();
}
