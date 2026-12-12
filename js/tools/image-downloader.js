/* Tool 49 — Image Downloader (list and download images from the current tab).
 * Downloads use chrome.downloads, so the "downloads" permission is required. */
import { hasTabAccess, runInActiveTab } from './tab-helpers.js';
import { toast, esc } from '../ui.js';

export function hasDownloads() {
  return typeof chrome !== 'undefined' && !!chrome.downloads && typeof chrome.downloads.download === 'function';
}

/** Pure: remove duplicate images by source URL, keeping the first. */
export function dedupeImages(images) {
  const seen = new Set();
  return (images || []).filter(img => {
    if (!img || !img.src || seen.has(img.src)) return false;
    seen.add(img.src);
    return true;
  });
}

/** Pure: keep only images at least `minWidth` pixels wide (0 = keep all). */
export function filterImagesBySize(images, minWidth) {
  const min = Number(minWidth) || 0;
  return (images || []).filter(img => (Number(img.width) || 0) >= min);
}

/** Pure: a safe file name for an image, from its URL or a fallback. */
export function imageFileName(img, index) {
  const fallback = `image-${index + 1}.jpg`;
  try {
    const u = new URL(img.src);
    let base = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '');
    base = base.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '');
    if (!base || !/\.[A-Za-z0-9]{2,5}$/.test(base)) return fallback;
    return base;
  } catch { return fallback; }
}

/** Pure: how many of the listed images are selected. */
export function countSelected(images) {
  return (images || []).filter(img => img.selected).length;
}

/** Injected into the tab: collect every image's source, alt text and size. */
export function collectImagesFromPage() {
  return Array.from(document.querySelectorAll('img'))
    .map(img => ({
      src: img.currentSrc || img.src || '',
      alt: img.getAttribute('alt') || '',
      width: img.naturalWidth || 0,
      height: img.naturalHeight || 0,
    }))
    .filter(img => img.src && /^(https?:|data:image\/)/i.test(img.src));
}

export const imageDownloaderMeta = {
  id: 'image-downloader', name: 'Image Downloader', category: 'developer',
  icon: 'download', desc: 'List the images on the current page and download the ones you pick.',
};

export async function mountImageDownloader(el) {
  el.innerHTML = `
    ${hasTabAccess() ? '' : '<div class="result-box">This tool reads the current tab, so it only works inside the installed extension. Open a web page, then open NEXORA from the toolbar.</div>'}
    ${hasTabAccess() && !hasDownloads() ? '<div class="result-box">Downloads are not available in this browser context — images are listed below and can be opened individually instead.</div>' : ''}
    <p class="muted">Lists the images on the page in your active tab. Tick the ones you want and download them to your normal download folder.</p>
    <div class="btn-row"><button class="btn primary" id="id-read" ${hasTabAccess() ? '' : 'disabled'}>List Images on Current Tab</button></div>
    <div id="id-out"></div>`;
  const out = el.querySelector('#id-out');

  el.querySelector('#id-read').addEventListener('click', async () => {
    out.innerHTML = '<div class="empty">Reading the current tab…</div>';
    let data;
    try { data = await runInActiveTab(collectImagesFromPage); }
    catch (e) { out.innerHTML = `<div class="result-box error-box">Could not read this tab: ${esc(e.message)} (Chrome pages and the Web Store block this.)</div>`; return; }
    let images = dedupeImages(data).map(img => ({ ...img, selected: false }));
    if (!images.length) { out.innerHTML = '<div class="result-box">This page has no images to download.</div>'; return; }
    const canDownload = hasDownloads();
    out.innerHTML = `
      <p class="muted">${images.length} image${images.length === 1 ? '' : 's'} found · <span id="id-sel-count">0 selected</span></p>
      <div class="row"><div><label for="id-min">Minimum width (px, 0 = show all)</label>
        <input type="number" id="id-min" min="0" max="4000" step="50" value="0"></div></div>
      <div class="btn-row">
        <button class="btn" id="id-all">Select All</button>
        <button class="btn" id="id-none">Select None</button>
        <button class="btn primary" id="id-dl" ${canDownload ? '' : 'disabled'}>Download Selected</button>
      </div>
      <p class="muted" id="id-status"></p>
      <div id="id-list"></div>`;
    const listEl = out.querySelector('#id-list');
    const statusEl = out.querySelector('#id-status');

    function render() {
      const min = Number(out.querySelector('#id-min').value) || 0;
      const shown = filterImagesBySize(images, min);
      out.querySelector('#id-sel-count').textContent = `${countSelected(images)} selected`;
      if (!shown.length) { listEl.innerHTML = '<div class="empty">No images at that minimum width.</div>'; return; }
      listEl.innerHTML = shown.map(img => {
        const idx = images.indexOf(img);
        return `<div class="list-item" data-idx="${idx}">
          <input type="checkbox" data-check="${idx}" ${img.selected ? 'checked' : ''} aria-label="Select image ${idx + 1}" style="flex:none">
          <img src="${esc(img.src)}" alt="${esc(img.alt || 'image')}" width="48" height="48" style="object-fit:cover;flex:none;border-radius:6px">
          <div class="grow"><b>${esc(imageFileName(img, idx))}</b>
            <div class="note-body">${esc(img.alt || '(no alt text)')}</div>
            <small>${img.width} × ${img.height} px</small></div>
          <a class="btn" href="${esc(img.src)}" target="_blank" rel="noopener">Open</a>
        </div>`;
      }).join('');
      listEl.querySelectorAll('[data-check]').forEach(cb => cb.addEventListener('change', () => {
        images[Number(cb.dataset.check)].selected = cb.checked;
        out.querySelector('#id-sel-count').textContent = `${countSelected(images)} selected`;
      }));
    }
    out.querySelector('#id-min').addEventListener('input', render);
    out.querySelector('#id-all').addEventListener('click', () => { images.forEach(i => { i.selected = true; }); render(); });
    out.querySelector('#id-none').addEventListener('click', () => { images.forEach(i => { i.selected = false; }); render(); });
    out.querySelector('#id-dl').addEventListener('click', async () => {
      const picked = images.filter(i => i.selected);
      if (!picked.length) { statusEl.textContent = 'Select at least one image first.'; return; }
      let okCount = 0, failCount = 0;
      for (const img of picked) {
        try {
          await chrome.downloads.download({ url: img.src, filename: imageFileName(img, images.indexOf(img)), saveAs: false });
          okCount++;
        } catch { failCount++; }
      }
      statusEl.textContent = failCount
        ? `Downloaded ${okCount} image${okCount === 1 ? '' : 's'}; ${failCount} could not be downloaded (the site may block direct downloads).`
        : `Downloaded ${okCount} image${okCount === 1 ? '' : 's'} to your download folder.`;
      toast(`Downloaded ${okCount} image${okCount === 1 ? '' : 's'}`);
    });
    render();
    toast(`${images.length} images listed`);
  });
}
