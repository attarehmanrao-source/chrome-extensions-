/* Tool 41 — Dark Mode (force a dark look on the current tab via scripting).
 * The style is injected and removed on demand; a per-site preference can be
 * remembered in local storage and auto-applied when the tool is opened. */
import { hasTabAccess, runInActiveTab, getActiveTab } from './tab-helpers.js';
import { storeGet, storeSet } from '../storage.js';
import { toast } from '../ui.js';

export const DARK_STYLE_ID = 'nexora-dark-mode-style';

/** The stylesheet applied to the page: invert the page, then invert media back. */
export const DARK_MODE_CSS = [
  'html{filter:invert(1) hue-rotate(180deg) !important;background:#111 !important}',
  'img,video,picture,svg,canvas,iframe{filter:invert(1) hue-rotate(180deg) !important}',
  '[style*="background-image"]{filter:invert(1) hue-rotate(180deg) !important}',
].join('\n');

/** Pure: the site's saved preference — true (dark), false (light) or null (none). */
export function sitePreference(prefs, host) {
  if (!prefs || !host) return null;
  const v = prefs[host];
  return v === true ? true : v === false ? false : null;
}

/** Pure: a new preferences map with one site's preference set. */
export function setSitePreference(prefs, host, value) {
  const next = { ...(prefs || {}) };
  if (!host) return next;
  if (value === null) delete next[host];
  else next[host] = value;
  return next;
}

/**
 * Injected into the tab: add or remove the dark-mode style element.
 * `css` is passed in as an argument (injected functions cannot import).
 */
export function applyDarkModeInPage(on, css, styleId) {
  let style = document.getElementById(styleId);
  if (!on) {
    if (style) style.remove();
    return 'off';
  }
  if (!style) {
    style = document.createElement('style');
    style.id = styleId;
    (document.head || document.documentElement).appendChild(style);
  }
  style.textContent = css;
  return 'on';
}

export const darkModeMeta = {
  id: 'dark-mode', name: 'Dark Mode', category: 'tabs',
  icon: 'moon', desc: 'Force a comfortable dark theme on bright sites, with a per-site remember option.',
};

const PREFS_KEY = 'dark-mode-sites';

export async function mountDarkMode(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">This tool changes the current tab, so it only works inside the installed extension. Open a web page, then open NEXORA from the toolbar.</div>'}
    <p class="muted">Applies a dark overlay to the page in your active tab by inverting its colours (images and video are inverted back, so photos look normal). Turn it off to restore the page exactly as it was.</p>
    <div class="check-row" style="margin-bottom:12px">
      <input type="checkbox" id="dm-remember" checked>
      <label for="dm-remember">Remember this choice for this site</label>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="dm-on" ${hasTabAccess() ? '' : 'disabled'}>Turn Dark Mode On</button>
      <button class="btn" id="dm-off" ${hasTabAccess() ? '' : 'disabled'}>Turn Dark Mode Off</button>
    </div>
    <p class="muted" id="dm-status"></p>
    <p class="muted">Note: some sites with their own dark theme or heavy custom styling may not look perfect — this is a simple colour inversion, not a redesign of the site.</p>`;
  const statusEl = el.querySelector('#dm-status');
  const rememberEl = el.querySelector('#dm-remember');
  let prefs = await storeGet(PREFS_KEY, {});
  let currentHost = '';

  async function apply(on) {
    try {
      const result = await runInActiveTab(applyDarkModeInPage, [on, DARK_MODE_CSS, DARK_STYLE_ID]);
      statusEl.textContent = result === 'on'
        ? 'Dark mode is on for this tab.'
        : 'Dark mode is off — the page is back to normal.';
      if (rememberEl.checked && currentHost) {
        prefs = setSitePreference(prefs, currentHost, on);
        await storeSet(PREFS_KEY, prefs);
        statusEl.textContent += ` Choice remembered for ${currentHost}.`;
      }
      toast(result === 'on' ? 'Dark mode on' : 'Dark mode off');
    } catch (e) {
      statusEl.textContent = 'Could not change this tab: ' + e.message + ' (Chrome pages and the Web Store block this.)';
    }
  }
  el.querySelector('#dm-on').addEventListener('click', () => apply(true));
  el.querySelector('#dm-off').addEventListener('click', () => apply(false));

  // If this site has a remembered preference, show it and apply it.
  if (hasTabAccess()) {
    try {
      const tab = await getActiveTab();
      if (tab && tab.url) {
        currentHost = new URL(tab.url).host;
        const saved = sitePreference(prefs, currentHost);
        if (saved === true) {
          statusEl.textContent = `Dark mode was remembered as ON for ${currentHost} — applying it now.`;
          await apply(true);
        } else if (saved === false) {
          statusEl.textContent = `Dark mode was remembered as OFF for ${currentHost}.`;
        }
      }
    } catch { /* leave the default state */ }
  }
}
