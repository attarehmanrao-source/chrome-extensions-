/* Tool 10 — Reminder Tool (chrome.alarms + chrome.notifications via background worker). */
import { storeGet, storeSet } from '../storage.js';
import { toast, esc } from '../ui.js';

export const REMINDERS_KEY = 'reminders';
const hasAlarms = () => typeof chrome !== 'undefined' && chrome.alarms && chrome.notifications;

/** Pure: build a reminder; throws when the time is not in the future. */
export function createReminder(title, whenMs, nowMs = Date.now()) {
  const when = Number(whenMs);
  if (!Number.isFinite(when)) throw new Error('Invalid date/time.');
  if (when <= nowMs) throw new Error('Pick a time in the future.');
  return {
    id: 'rem-' + when.toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    title: String(title || '').trim() || 'Reminder',
    whenMs: when,
    fired: false,
    created: nowMs,
  };
}

/** Pure: status of a reminder at a given moment. */
export function reminderStatus(r, nowMs = Date.now()) {
  if (r.fired) return 'fired';
  return r.whenMs <= nowMs ? 'due' : 'upcoming';
}

/** Pure: soonest first. */
export function sortReminders(list) {
  return [...list].sort((a, b) => a.whenMs - b.whenMs);
}

export function deleteReminder(list, id) { return list.filter(r => r.id !== id); }
export function markFired(list, id) {
  return list.map(r => (r.id === id ? { ...r, fired: true } : r));
}

export const reminderMeta = {
  id: 'reminder-tool', name: 'Reminder Tool', category: 'productivity',
  icon: 'bell', desc: 'Set reminders that notify you in the browser, even with the dashboard closed.',
};

export async function mountReminders(el) {
  const alarmsOk = hasAlarms();
  el.innerHTML = `
    ${alarmsOk ? '' : '<div class="result-box">Reminders need the installed extension (chrome.alarms is not available on this page). Reminders you save here are stored and will be scheduled once the extension is installed.</div>'}
    <div class="row">
      <div><label for="rm-title">Reminder</label><input id="rm-title" placeholder="e.g. Call the client back"></div>
      <div><label for="rm-when">Date &amp; time</label><input type="datetime-local" id="rm-when"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="rm-add">Set Reminder</button>
      <button class="btn" id="rm-clear-fired">Clear Fired</button></div>
    <div id="rm-list"></div>
    <p class="muted">Reminders are stored only in this browser. When the time comes, Chrome shows a desktop notification — even if the dashboard is closed.</p>`;
  let reminders = await storeGet(REMINDERS_KEY, []);
  const listEl = el.querySelector('#rm-list');

  function render() {
    const shown = sortReminders(reminders);
    if (!shown.length) { listEl.innerHTML = '<div class="empty">No reminders yet — set your first one above.</div>'; return; }
    const now = Date.now();
    listEl.innerHTML = shown.map(r => `
      <div class="list-item" data-id="${r.id}">
        <div class="grow"><b>${esc(r.title)}</b>
          <small>${new Date(r.whenMs).toLocaleString()} · ${reminderStatus(r, now) === 'fired' ? 'Notified' : reminderStatus(r, now) === 'due' ? 'Due now' : 'Upcoming'}</small></div>
        <button class="icon-btn sm" data-act="del" title="Delete reminder">✕</button>
      </div>`).join('');
    listEl.querySelectorAll('[data-act="del"]').forEach(b => b.addEventListener('click', async () => {
      const id = b.closest('.list-item').dataset.id;
      reminders = deleteReminder(reminders, id);
      await storeSet(REMINDERS_KEY, reminders);
      if (alarmsOk) { try { await chrome.alarms.clear(id); } catch { /* already fired */ } }
      render(); toast('Reminder deleted');
    }));
  }

  el.querySelector('#rm-add').addEventListener('click', async () => {
    const title = el.querySelector('#rm-title').value;
    const whenVal = el.querySelector('#rm-when').value;
    if (!whenVal) { toast('Pick a date and time first.'); return; }
    let r;
    try { r = createReminder(title, new Date(whenVal).getTime()); }
    catch (e) { toast(e.message); return; }
    reminders = [...reminders, r];
    await storeSet(REMINDERS_KEY, reminders);
    if (alarmsOk) {
      try { await chrome.alarms.create(r.id, { when: r.whenMs }); }
      catch (e) { toast('Could not schedule the notification: ' + e.message); }
    }
    el.querySelector('#rm-title').value = '';
    el.querySelector('#rm-when').value = '';
    render(); toast('Reminder set for ' + new Date(r.whenMs).toLocaleString());
  });
  el.querySelector('#rm-clear-fired').addEventListener('click', async () => {
    reminders = reminders.filter(r => !r.fired);
    await storeSet(REMINDERS_KEY, reminders);
    render(); toast('Fired reminders cleared');
  });
  render();
}
