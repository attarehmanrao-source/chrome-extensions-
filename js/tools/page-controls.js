/* Tools 83 & 84 — Font Size Controller and Page Zoom Controller (current tab). */
import { hasTabAccess, runInActiveTab } from './tab-helpers.js';
import { toast } from '../ui.js';

/** Pure: clamp a font size to the controller's range. */
export function clampFontSize(px) {
  const n = Number(px);
  return Number.isFinite(n) ? Math.min(32, Math.max(12, Math.round(n))) : 16;
}

/** Pure: CSS applied to the page for a base font size. */
export function fontSizeStyle(px) {
  return `html{font-size:${clampFontSize(px)}px !important}`;
}

/** Pure: clamp a zoom factor (Chrome zoom range 0.25–5). */
export function clampZoom(z) {
  const n = Number(z);
  return Number.isFinite(n) ? Math.min(5, Math.max(0.25, n)) : 1;
}

/** Pure: zoom factor as a percent label. */
export function formatZoom(z) {
  return `${Math.round(clampZoom(z) * 100)}%`;
}

/** Injected: set the page's base font size (or reset it). */
export function applyFontSizeInPage(px) {
  const id = 'nexora-font-size-style';
  let style = document.getElementById(id);
  if (px === null) {
    if (style) style.remove();
    document.documentElement.style.removeProperty('font-size');
    return 'reset';
  }
  if (!style) {
    style = document.createElement('style');
    style.id = id;
    document.head.appendChild(style);
  }
  style.textContent = 'html{font-size:' + px + 'px !important}';
  return 'applied';
}

/** Injected: read the page's current base font size. */
export function readFontSizeInPage() {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

export const fontSizeMeta = {
  id: 'font-size-controller', name: 'Font Size Controller', category: 'text',
  icon: 'text', desc: 'Make the current page’s text bigger or smaller, without changing zoom.',
};
export const pageZoomMeta = {
  id: 'page-zoom-controller', name: 'Page Zoom Controller', category: 'text',
  icon: 'zoom', desc: 'Control the current tab’s zoom level per site.',
};

function tabNotice() {
  return hasTabAccess()
    ? ''
    : '<div class="result-box">This tool changes the current tab, so it only works inside the installed extension.</div>';
}

export async function mountFontSize(el) {
  el.innerHTML = `
    ${tabNotice()}
    <p class="muted">Sets the base font size on the page in your active tab. It is separate from zoom — images and layout stay the same size.</p>
    <div class="row">
      <div><label for="fs-size">Font size: <span id="fs-val">16px</span></label>
        <input type="range" id="fs-size" min="12" max="32" step="1" value="16"></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="fs-apply" ${hasTabAccess() ? '' : 'disabled'}>Apply to Current Tab</button>
      <button class="btn" id="fs-reset" ${hasTabAccess() ? '' : 'disabled'}>Reset to Default</button>
    </div>
    <p class="muted" id="fs-status"></p>`;
  const slider = el.querySelector('#fs-size');
  slider.addEventListener('input', () => { el.querySelector('#fs-val').textContent = clampFontSize(slider.value) + 'px'; });
  el.querySelector('#fs-apply').addEventListener('click', async () => {
    const px = clampFontSize(slider.value);
    try {
      await runInActiveTab(applyFontSizeInPage, [px]);
      el.querySelector('#fs-status').textContent = `Font size set to ${px}px on the current tab.`;
      toast(`Font size set to ${px}px`);
    } catch (e) { el.querySelector('#fs-status').textContent = 'Could not change this tab: ' + e.message; }
  });
  el.querySelector('#fs-reset').addEventListener('click', async () => {
    try {
      await runInActiveTab(applyFontSizeInPage, [null]);
      el.querySelector('#fs-status').textContent = 'Font size reset to the page default.';
      toast('Font size reset');
    } catch (e) { el.querySelector('#fs-status').textContent = 'Could not change this tab: ' + e.message; }
  });
}

export async function mountPageZoom(el) {
  const canZoom = typeof chrome !== 'undefined' && chrome.tabs && typeof chrome.tabs.setZoom === 'function';
  el.innerHTML = `
    ${canZoom ? '' : '<div class="result-box">This tool controls tab zoom, so it only works inside the installed extension.</div>'}
    <p class="muted">Sets the zoom of the active tab. Chrome remembers zoom per site, so it stays until you change it.</p>
    <div class="row">
      <div><label for="pz-zoom">Zoom: <span id="pz-val">100%</span></label>
        <input type="range" id="pz-zoom" min="25" max="500" step="25" value="100"></div>
    </div>
    <div class="btn-row" style="justify-content:center">
      ${[50, 75, 100, 125, 150, 200].map(z => `<button class="btn" data-zoom="${z}">${z}%</button>`).join('')}
    </div>
    <div class="btn-row" style="justify-content:center">
      <button class="btn primary" id="pz-apply" ${canZoom ? '' : 'disabled'}>Apply Zoom</button>
      <button class="btn" id="pz-reset" ${canZoom ? '' : 'disabled'}>Reset to 100%</button>
    </div>
    <p class="muted" id="pz-status"></p>`;
  const slider = el.querySelector('#pz-zoom');
  slider.addEventListener('input', () => { el.querySelector('#pz-val').textContent = clampZoom(slider.value / 100) * 100 + '%'; });
  el.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    slider.value = b.dataset.zoom;
    el.querySelector('#pz-val').textContent = b.dataset.zoom + '%';
  }));
  async function setZoom(z) {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs || !tabs[0]) throw new Error('No active tab.');
    await chrome.tabs.setZoom(tabs[0].id, clampZoom(z));
    el.querySelector('#pz-status').textContent = `Zoom set to ${formatZoom(z)} on the current tab.`;
    toast(`Zoom set to ${formatZoom(z)}`);
  }
  el.querySelector('#pz-apply').addEventListener('click', async () => {
    try { await setZoom(slider.value / 100); }
    catch (e) { el.querySelector('#pz-status').textContent = 'Could not change zoom: ' + e.message; }
  });
  el.querySelector('#pz-reset').addEventListener('click', async () => {
    try { await setZoom(1); slider.value = 100; el.querySelector('#pz-val').textContent = '100%'; }
    catch (e) { el.querySelector('#pz-status').textContent = 'Could not change zoom: ' + e.message; }
  });
  // Show the tab's current zoom when available.
  if (canZoom) {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs && tabs[0]) {
        const z = await chrome.tabs.getZoom(tabs[0].id);
        slider.value = Math.round(clampZoom(z) * 100);
        el.querySelector('#pz-val').textContent = formatZoom(z);
        el.querySelector('#pz-status').textContent = 'Current zoom on this tab: ' + formatZoom(z) + '.';
      }
    } catch { /* leave the default 100% */ }
  }
}
