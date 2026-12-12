/* NEXORA background service worker (MV3).
 * 1. Fires reminder alarms as desktop notifications.
 * 2. Keeps the Website Blocker's dynamic rules in sync with the stored list
 *    (re-applied on install and on browser start). The rule builder here is a
 *    small self-contained copy — the canonical pure version lives in
 *    js/tools/blocker.js; both use rule ids 10001+. */
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith('rem-')) return;
  try {
    const { reminders = [] } = await chrome.storage.local.get('reminders');
    const r = reminders.find(x => x.id === alarm.name);
    if (!r) return;
    await chrome.notifications.create(alarm.name, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'NEXORA Reminder',
      message: r.title,
      priority: 2,
    });
    await chrome.storage.local.set({
      reminders: reminders.map(x => (x.id === r.id ? { ...x, fired: true } : x)),
    });
  } catch { /* notification failed — reminder stays stored, dashboard shows it as due */ }
});

/* ---- Website Blocker: sync dynamic block rules from storage ---- */
const BLOCK_RULE_BASE = 10000;

function cleanDomains(list) {
  const out = [];
  for (const item of Array.isArray(list) ? list : []) {
    let s = String(item || '').trim().toLowerCase()
      .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
      .split('/')[0].split(':')[0].replace(/^\.+|\.+$/g, '').replace(/^www\./, '');
    if (s && s.split('.').length >= 2 && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s) && !out.includes(s)) out.push(s);
  }
  return out.sort();
}

async function syncBlockRules() {
  if (!chrome.declarativeNetRequest) return;
  try {
    const { 'blocked-sites': sites = [], 'blocker-enabled': enabled = true } = await chrome.storage.local.get(['blocked-sites', 'blocker-enabled']);
    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const owned = existing.filter(r => r.id > BLOCK_RULE_BASE && r.id < BLOCK_RULE_BASE + 5000).map(r => r.id);
    const addRules = enabled ? cleanDomains(sites).map((domain, i) => ({
      id: BLOCK_RULE_BASE + i + 1,
      priority: 1,
      action: { type: 'block' },
      condition: { urlFilter: `||${domain}^`, resourceTypes: ['main_frame', 'sub_frame'] },
    })) : [];
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: owned, addRules });
  } catch { /* blocking stays off until the dashboard re-applies the list */ }
}

chrome.runtime.onInstalled.addListener(syncBlockRules);
chrome.runtime.onStartup.addListener(syncBlockRules);
