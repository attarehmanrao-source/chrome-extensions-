/* Shared helpers for tools that read the CURRENT tab (activeTab + scripting).
 * All functions degrade gracefully when the extension APIs are unavailable
 * (e.g. the dashboard opened over plain HTTP for a render test). */

/** True only inside the installed extension with tab access. */
export function hasTabAccess() {
  return typeof chrome !== 'undefined' && !!chrome.tabs && !!chrome.scripting;
}

/** The active tab in the current window, or null. */
export async function getActiveTab() {
  if (!hasTabAccess()) return null;
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    return tabs && tabs[0] ? tabs[0] : null;
  } catch { return null; }
}

/**
 * Run a self-contained function in the active tab and return its result.
 * `fn` must not reference anything outside itself (it is serialised).
 */
export async function runInActiveTab(fn, args = []) {
  const tab = await getActiveTab();
  if (!tab) throw new Error('No active tab — open this tool from the installed extension with a web page open.');
  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: fn,
    args,
  });
  if (!results || !results.length) throw new Error('The page did not return a result.');
  return results[0].result;
}

/** Injected into the tab: same-origin fetch of a path, returns text + status. */
export async function fetchTextFromOrigin(path) {
  try {
    const res = await fetch(path, { credentials: 'same-origin' });
    if (!res.ok) return { ok: false, status: res.status, text: '' };
    return { ok: true, status: res.status, text: await res.text() };
  } catch (e) {
    return { ok: false, status: 0, text: '', error: String(e && e.message ? e.message : e) };
  }
}
