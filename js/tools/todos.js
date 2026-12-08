/* Tool 9 — To-Do List (local storage). */
import { storeGet, storeSet } from '../storage.js';
import { toast, esc } from '../ui.js';

const KEY = 'todos';

export function createTodo(text) {
  return { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), text: text.trim(), done: false, created: Date.now() };
}
export function addTodo(list, todo) { return [...list, todo]; }
export function toggleTodo(list, id) { return list.map(t => t.id === id ? { ...t, done: !t.done } : t); }
export function deleteTodo(list, id) { return list.filter(t => t.id !== id); }
export function clearDone(list) { return list.filter(t => !t.done); }

export const todosMeta = {
  id: 'todo-list', name: 'To-Do List', category: 'productivity',
  icon: 'check', desc: 'Simple tasks with check-off and delete — saved in this browser.',
};

export async function mountTodos(el) {
  el.innerHTML = `
    <label for="td-in">Add a task</label>
    <div class="row" style="align-items:flex-end">
      <div style="flex:3"><input id="td-in" placeholder="e.g. Finish the report"></div>
      <div style="flex:1;min-width:110px"><button class="btn primary" id="td-add" style="width:100%">Add Task</button></div>
    </div>
    <div id="td-count" class="muted" style="margin-top:10px"></div>
    <div id="td-list"></div>
    <div class="btn-row"><button class="btn" id="td-clear-done">Clear Completed</button></div>`;
  let todos = await storeGet(KEY, []);
  const listEl = el.querySelector('#td-list');
  const countEl = el.querySelector('#td-count');
  const input = el.querySelector('#td-in');

  function render() {
    const done = todos.filter(t => t.done).length;
    countEl.textContent = todos.length ? `${done} of ${todos.length} done` : 'No tasks yet.';
    if (!todos.length) { listEl.innerHTML = '<div class="empty">No tasks yet — add your first task above.</div>'; return; }
    listEl.innerHTML = todos.map(t => `
      <div class="list-item ${t.done ? 'done' : ''}" data-id="${t.id}">
        <input type="checkbox" data-act="toggle" ${t.done ? 'checked' : ''} aria-label="Mark done">
        <div class="grow"><b>${esc(t.text)}</b></div>
        <button class="icon-btn sm" data-act="del" title="Delete">🗑</button>
      </div>`).join('');
    listEl.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', async () => {
      const id = b.closest('.list-item').dataset.id;
      todos = b.dataset.act === 'del' ? deleteTodo(todos, id) : toggleTodo(todos, id);
      await storeSet(KEY, todos); render();
    }));
  }
  async function add() {
    if (!input.value.trim()) { toast('Type a task first.'); return; }
    todos = addTodo(todos, createTodo(input.value));
    await storeSet(KEY, todos);
    input.value = ''; render(); input.focus();
  }
  el.querySelector('#td-add').addEventListener('click', add);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  el.querySelector('#td-clear-done').addEventListener('click', async () => {
    todos = clearDone(todos); await storeSet(KEY, todos); render(); toast('Completed tasks cleared');
  });
  render();
}
