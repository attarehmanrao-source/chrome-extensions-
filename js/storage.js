/* Storage helper: chrome.storage.local in the extension, localStorage fallback elsewhere. */
const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

export async function storeGet(key, fallback = null) {
  if (hasChrome) {
    const r = await chrome.storage.local.get(key);
    return r[key] === undefined ? fallback : r[key];
  }
  try {
    const raw = localStorage.getItem('nexora:' + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch { return fallback; }
}

export async function storeSet(key, value) {
  if (hasChrome) { await chrome.storage.local.set({ [key]: value }); return; }
  try { localStorage.setItem('nexora:' + key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

export async function storeGetMany(keys) {
  const out = {};
  for (const k of keys) out[k] = await storeGet(k, null);
  return out;
}
