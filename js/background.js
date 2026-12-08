/* NEXORA background service worker (MV3): fires reminder alarms as desktop
 * notifications. No other work runs here — all tools live in the dashboard. */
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
