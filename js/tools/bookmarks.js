/* Tool 93 — Bookmark Organizer (chrome.bookmarks).
 * Lists every bookmark, finds duplicates by URL, searches by title/URL, and
 * deletes bookmarks or whole empty folders. Deletions are immediate — the
 * view says so before any button is pressed. */
import { toast, esc } from '../ui.js';

/** Pure: flatten a chrome.bookmarks tree into rows with their folder path. */
export function flattenBookmarks(nodes, folder = '', out = []) {
  for (const n of Array.isArray(nodes) ? nodes : []) {
    if (n.url) {
      out.push({
        id: n.id, title: n.title || '', url: n.url,
        folder: folder || 'Bookmarks bar', dateAdded: n.dateAdded || 0,
      });
    } else if (n.children) {
      const nextFolder = folder ? `${folder} / ${n.title}` : (n.title || 'Bookmarks');
      flattenBookmarks(n.children, nextFolder, out);
    }
  }
  return out;
}

/** Pure: normalise a URL for duplicate comparison (drop fragment, trailing slash, www). */
export function normalizeBookmarkUrl(url) {
  try {
    const u = new URL(String(url).trim());
    let host = u.hostname.toLowerCase().replace(/^www\./, '');
    let path = u.pathname.replace(/\/+$/, '') || '';
    return `${u.protocol}//${host}${path}${u.search}`;
  } catch { return String(url || '').trim().toLowerCase(); }
}

/** Pure: groups of bookmarks sharing the same normalised URL (2+ entries). */
export function findDuplicateBookmarks(items) {
  const byUrl = new Map();
  for (const b of Array.isArray(items) ? items : []) {
    const key = normalizeBookmarkUrl(b.url);
    if (!key) continue;
    if (!byUrl.has(key)) byUrl.set(key, []);
    byUrl.get(key).push(b);
  }
  return [...byUrl.values()].filter(g => g.length > 1);
}

/** Pure: case-insensitive search across title, URL and folder. */
export function searchBookmarks(items, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return Array.isArray(items) ? items : [];
  return (Array.isArray(items) ? items : []).filter(b =>
    (b.title || '').toLowerCase().includes(q)
    || (b.url || '').toLowerCase().includes(q)
    || (b.folder || '').toLowerCase().includes(q));
}

/** Pure: count bookmarks per folder, most-used first. */
export function countByFolder(items) {
  const counts = {};
  for (const b of Array.isArray(items) ? items : []) counts[b.folder || 'Bookmarks bar'] = (counts[b.folder || 'Bookmarks bar'] || 0) + 1;
  return Object.entries(counts).map(([folder, count]) => ({ folder, count }))
    .sort((a, b) => b.count - a.count);
}

/** True only inside the installed extension with the bookmarks API. */
export function hasBookmarkAccess() {
  return typeof chrome !== 'undefined' && !!chrome.bookmarks
    && typeof chrome.bookmarks.getTree === 'function';
}

export const bookmarkMeta = {
  id: 'bookmark-organizer', name: 'Bookmark Organizer', category: 'tabs',
  icon: 'bookmark', desc: 'See all your bookmarks, find duplicates by URL, search them, and delete the ones you no longer need.',
};

export async function mountBookmarks(el) {
  el.innerHTML = `
    ${hasBookmarkAccess() ? '' : '<div class="result-box">Bookmark Organizer only works inside the installed extension — it needs the bookmarks permission.</div>'}
    <p class="muted">Deleting a bookmark here removes it from Chrome straight away. Duplicates are grouped by their web address (ignoring a trailing slash and www).</p>
    <div class="row">
      <div><label for="bm-search">Search bookmarks</label>
        <input id="bm-search" type="search" placeholder="Title, address or folder…" autocomplete="off"></div>
    </div>
    <div id="bm-stats"></div>
    <div id="bm-dups"></div>
    <p class="muted" id="bm-status"></p>
    <div id="bm-list"></div>`;
  const searchEl = el.querySelector('#bm-search');
  const statsEl = el.querySelector('#bm-stats');
  const dupsEl = el.querySelector('#bm-dups');
  const statusEl = el.querySelector('#bm-status');
  const listEl = el.querySelector('#bm-list');
  let items = [];

  function render() {
    const q = searchEl.value;
    const shown = searchBookmarks(items, q);
    const dups = findDuplicateBookmarks(items);
    const byFolder = countByFolder(items);
    statsEl.innerHTML = `<div class="stat-grid">
      <div class="stat"><b>${items.length}</b><span>Bookmarks</span></div>
      <div class="stat"><b>${byFolder.length}</b><span>Folders</span></div>
      <div class="stat"><b>${dups.length}</b><span>Duplicate groups</span></div>
    </div>`;
    dupsEl.innerHTML = dups.length ? `<h3>Duplicate addresses (${dups.length})</h3>` + dups.map(g => `
      <div class="result-box"><b>${esc(g[0].url)}</b> — ${g.length} copies
        ${g.map(b => `<div style="margin-top:6px">${esc(b.title || '(no title)')} <small class="muted">in ${esc(b.folder)}</small>
          <button class="btn small" data-del="${esc(b.id)}">Delete</button></div>`).join('')}
      </div>`).join('') : '';
    if (!shown.length) { listEl.innerHTML = '<p class="muted">No bookmarks match.</p>'; }
    else {
      listEl.innerHTML = `<ul class="item-list">${shown.slice(0, 200).map(b => `
        <li><span>${esc(b.title || '(no title)')}<br><small class="muted">${esc(b.url)} · ${esc(b.folder)}</small></span>
          <button class="btn small" data-del="${esc(b.id)}">Delete</button></li>`).join('')}</ul>
        ${shown.length > 200 ? `<p class="muted">Showing the first 200 of ${shown.length} matches.</p>` : ''}`;
    }
    el.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', async () => {
      try {
        await chrome.bookmarks.remove(String(btn.dataset.del));
        items = items.filter(b => String(b.id) !== String(btn.dataset.del));
        toast('Bookmark deleted');
        render();
      } catch (e) { statusEl.textContent = 'Could not delete that bookmark: ' + e.message; }
    }));
  }

  searchEl.addEventListener('input', render);
  if (hasBookmarkAccess()) {
    try {
      const tree = await chrome.bookmarks.getTree();
      items = flattenBookmarks(tree);
      render();
    } catch (e) { statusEl.textContent = 'Could not read bookmarks: ' + e.message; }
  }
}
