/* Tool 1 — Smart Screenshot (chrome.tabs.captureVisibleTab).
 * Captures exactly what is visible in the active tab right now. Chrome's
 * capture API cannot screenshot beyond the viewport, so this tool says so
 * plainly instead of pretending to do full-page captures. */
import { toast, esc } from '../ui.js';

/** Pure: a safe file name for a screenshot: nexora-screenshot-YYYYMMDD-HHMMSS.png */
export function screenshotFileName(date = new Date(), format = 'png') {
  const p = (n) => String(n).padStart(2, '0');
  const stamp = `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}`;
  return `nexora-screenshot-${stamp}.${format === 'jpeg' ? 'jpg' : 'png'}`;
}

/** Pure: keep only the formats Chrome's capture API supports. */
export function validCaptureFormat(format) {
  return format === 'jpeg' ? 'jpeg' : 'png';
}

/** True only inside the installed extension with capture + downloads. */
export function hasScreenshotAccess() {
  return typeof chrome !== 'undefined' && !!chrome.tabs
    && typeof chrome.tabs.captureVisibleTab === 'function'
    && !!chrome.downloads && typeof chrome.downloads.download === 'function';
}

export const screenshotMeta = {
  id: 'smart-screenshot', name: 'Smart Screenshot', category: 'developer',
  icon: 'camera', desc: 'Capture what is visible in the active tab as a PNG or JPEG and save it to your downloads.',
};

export async function mountScreenshot(el) {
  el.innerHTML = `
    ${hasScreenshotAccess() ? '' : '<div class="result-box">Screenshots only work inside the installed extension — capturing needs the active tab.</div>'}
    <p class="muted">Captures the visible part of the page in your active tab. Chrome cannot capture below the fold, so this is a visible-area screenshot, not a full-page one.</p>
    <div class="row">
      <div><label for="ss-format">Image format</label>
        <select id="ss-format"><option value="png" selected>PNG</option><option value="jpeg">JPEG</option></select></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="ss-capture" ${hasScreenshotAccess() ? '' : 'disabled'}>Capture Visible Tab</button>
      <button class="btn" id="ss-download" disabled>Download Image</button>
    </div>
    <p class="muted" id="ss-status"></p>
    <div id="ss-preview"></div>`;
  const statusEl = el.querySelector('#ss-status');
  const previewEl = el.querySelector('#ss-preview');
  const downloadBtn = el.querySelector('#ss-download');
  let lastShot = null; // { dataUrl, filename }

  el.querySelector('#ss-capture').addEventListener('click', async () => {
    const format = validCaptureFormat(el.querySelector('#ss-format').value);
    statusEl.textContent = 'Capturing…';
    try {
      const dataUrl = await chrome.tabs.captureVisibleTab(null, { format });
      lastShot = { dataUrl, filename: screenshotFileName(new Date(), format) };
      previewEl.innerHTML = `<img src="${esc(dataUrl)}" alt="Screenshot preview" style="max-width:100%;border:1px solid var(--border,#334);border-radius:8px">`;
      downloadBtn.disabled = false;
      statusEl.textContent = 'Captured. Use Download Image to save it, or take another shot.';
      toast('Screenshot captured');
    } catch (e) {
      statusEl.textContent = 'Could not capture this tab: ' + e.message + ' (Chrome pages and the Web Store block capturing.)';
    }
  });
  downloadBtn.addEventListener('click', async () => {
    if (!lastShot) return;
    try {
      await chrome.downloads.download({ url: lastShot.dataUrl, filename: lastShot.filename, saveAs: false });
      statusEl.textContent = `Saved as ${lastShot.filename} in your downloads.`;
      toast('Screenshot saved');
    } catch (e) { statusEl.textContent = 'Could not save the screenshot: ' + e.message; }
  });
}
