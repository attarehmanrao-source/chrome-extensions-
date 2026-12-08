/* Tool 8 — Notes Manager (local storage CRUD). */
import { storeGet, storeSet } from '../storage.js';
import { toast, esc } from '../ui.js';

const KEY = 'notes';

export function createNote(title, body) {
  return { id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), title: title.trim() || 'Untitled note', body: body || '', updated: Date.now() };
}
export function addNote(list, note) { return [note, ...list]; }
export function updateNote(list, id, patch) {
  return list.map(n => n.id === id ? { ...n, ...patch, updated: Date.now() } : n);
}
export function deleteNote(list, id) { return list.filter(n => n.id !== id); }
export function searchNotes(list, q) {
  const query = q.trim().toLowerCase();
  if (!query) return list;
  return list.filter(n => (n.title + ' ' + n.body).toLowerCase().includes(query));
}

export const notesMeta = {
  id: 'notes-manager', name: 'Notes Manager', category: 'productivity',
  icon: 'note', desc: 'Write, search and organise notes — saved only in this browser.',
};

export async function mountNotes(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="nt-title">Title</label><input id="nt-title" placeholder="Note title"></div>
      <div><label for="nt-search">Search notes</label><input id="nt-search" placeholder="Search…" type="search"></div>
    </div>
    <label for="nt-body">Note</label>
    <textarea id="nt-body" rows="4" placeholder="Write your note…"></textarea>
    <div class="btn-row">
      <button class="btn primary" id="nt-save">Save Note</button>
      <button class="btn" id="nt-new">New Note</button>
    </div>
    <div id="nt-list"></div>`;
  let notes = await storeGet(KEY, []);
  let editingId = null;
  const listEl = el.querySelector('#nt-list');
  const titleEl = el.querySelector('#nt-title');
  const bodyEl = el.querySelector('#nt-body');

  function render(filter = '') {
    const shown = searchNotes(notes, filter);
    if (!shown.length) { listEl.innerHTML = '<div class="empty">No notes yet — write your first note above.</div>'; return; }
    listEl.innerHTML = shown.map(n => `
      <div class="list-item" data-id="${n.id}">
        <div class="grow"><b>${esc(n.title)}</b><div class="note-body">${esc(n.body.slice(0, 200))}${n.body.length > 200 ? '…' : ''}</div>
        <small>Updated ${new Date(n.updated).toLocaleString()}</small></div>
        <button class="icon-btn sm" data-act="edit" title="Edit">✎</button>
        <button class="icon-btn sm" data-act="del" title="Delete">🗑</button>
      </div>`).join('');
    listEl.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
      const id = b.closest('.list-item').dataset.id;
      if (b.dataset.act === 'del') {
        notes = deleteNote(notes, id);
        await storeSet(KEY, notes); render(el.querySelector('#nt-search').value); toast('Note deleted');
      } else {
        const n = notes.find(x => x.id === id);
        editingId = id; titleEl.value = n.title; bodyEl.value = n.body;
        el.querySelector('#nt-save').textContent = 'Update Note'; titleEl.focus();
      }
    }));
  }
  el.querySelector('#nt-save').addEventListener('click', async () => {
    if (!titleEl.value.trim() && !bodyEl.value.trim()) { toast('Write something first.'); return; }
    if (editingId) {
      notes = updateNote(notes, editingId, { title: titleEl.value, body: bodyEl.value });
      editingId = null; el.querySelector('#nt-save').textContent = 'Save Note';
    } else {
      notes = addNote(notes, createNote(titleEl.value, bodyEl.value));
    }
    await storeSet(KEY, notes);
    titleEl.value = ''; bodyEl.value = '';
    render(el.querySelector('#nt-search').value); toast('Note saved');
  });
  el.querySelector('#nt-new').addEventListener('click', () => {
    editingId = null; titleEl.value = ''; bodyEl.value = '';
    el.querySelector('#nt-save').textContent = 'Save Note'; titleEl.focus();
  });
  el.querySelector('#nt-search').addEventListener('input', e => render(e.target.value));
  render();
}
