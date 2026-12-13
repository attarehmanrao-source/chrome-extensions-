/* Night 8 life tools: shopping list organizer, unit price comparator,
 * warranty expiry tracker, return deadline reminder, meeting agenda builder.
 * All local; lists are stored only in this browser. */
import { copyText, downloadFile, esc } from '../ui.js';
import { storeGet, storeSet } from '../storage.js';

const fmt = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function reqText(v, label) {
  const s = String(v ?? '').trim();
  if (!s) throw new Error(`${label} is required.`);
  return s;
}
function posNum(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${label} must be a number greater than 0.`);
  return n;
}
function nonNeg(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${label} must be 0 or more.`);
  return n;
}
function parseDateOnly(s, label = 'Date') {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? '').trim());
  if (!m) throw new Error(`${label} must be in YYYY-MM-DD format.`);
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3])
    throw new Error(`${label} is not a real calendar date.`);
  return ms;
}
const isoOf = ms => new Date(ms).toISOString().slice(0, 10);
function todayString(now = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
let counter = 0;
const newId = prefix => `${prefix}-${Date.now().toString(36)}-${(++counter).toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;

/* ---- Shopping List Organizer ---- */
export function createShoppingItem({ id, name, store = 'General', qty = 1, price = 0, bought = false } = {}) {
  const q = posNum(qty, 'Quantity');
  return {
    id: id ? String(id) : newId('shop'),
    name: reqText(name, 'Item name'),
    store: String(store ?? '').trim() || 'General',
    qty: q, price: nonNeg(price, 'Estimated price'), bought: !!bought,
  };
}
export function addShoppingItem(list, item) {
  if (!Array.isArray(list)) throw new Error('Shopping list must be a list.');
  const clean = createShoppingItem(item);
  if (list.some(i => i && i.id === clean.id)) throw new Error('An item with this id already exists.');
  return [...list, clean];
}
export function toggleShoppingItem(list, id) {
  return (Array.isArray(list) ? list : []).map(i => i && i.id === id ? { ...i, bought: !i.bought } : i);
}
export function deleteShoppingItem(list, id) {
  return (Array.isArray(list) ? list : []).filter(i => !i || i.id !== id);
}
export function groupShoppingByStore(list) {
  const groups = new Map();
  for (const item of Array.isArray(list) ? list : []) {
    if (!item) continue;
    if (!groups.has(item.store)) groups.set(item.store, []);
    groups.get(item.store).push(item);
  }
  return [...groups.entries()].map(([store, items]) => ({ store, items }))
    .sort((a, b) => a.store.localeCompare(b.store));
}
export function shoppingTotals(list) {
  const items = Array.isArray(list) ? list.filter(Boolean) : [];
  const est = items.reduce((a, i) => a + i.qty * i.price, 0);
  const boughtEst = items.filter(i => i.bought).reduce((a, i) => a + i.qty * i.price, 0);
  return {
    count: items.length,
    boughtCount: items.filter(i => i.bought).length,
    remainingCount: items.filter(i => !i.bought).length,
    estimatedTotal: est, estimatedBought: boughtEst, estimatedRemaining: est - boughtEst,
  };
}
export const shoppingMeta = { id: 'shopping-list-organizer', name: 'Shopping List Organizer', category: 'productivity', icon: 'check', desc: 'Shopping lists grouped by store with quantities and estimated totals.' };
export async function mountShopping(el) {
  el.innerHTML = `<div class="result-box plain">Loading your shopping list…</div>`;
  let items = await storeGet('shoppingList', []);
  const render = () => {
    const t = shoppingTotals(items);
    const groups = groupShoppingByStore(items);
    el.innerHTML = `
      <div class="row"><div><label for="sh-name">Item</label><input id="sh-name" placeholder="e.g. Rice 5kg"></div>
      <div><label for="sh-store">Store</label><input id="sh-store" placeholder="e.g. Bazaar"></div></div>
      <div class="row"><div><label for="sh-qty">Quantity</label><input type="number" id="sh-qty" min="0.1" step="any" value="1"></div>
      <div><label for="sh-price">Estimated price each</label><input type="number" id="sh-price" min="0" step="any" value="0"></div></div>
      <div class="btn-row"><button class="btn primary" id="sh-add">Add Item</button>
      <button class="btn" id="sh-clear">Clear Bought</button></div>
      <div class="result-box plain" aria-live="polite"><strong>${t.remainingCount} to buy, ${t.boughtCount} bought.</strong>
      Estimated total ${fmt(t.estimatedTotal)} (remaining ${fmt(t.estimatedRemaining)}).</div>
      ${groups.length ? groups.map(g => `<h3>${esc(g.store)}</h3>` + g.items.map(i => `
        <div class="list-item"><label class="check-row grow">
        <input type="checkbox" data-toggle="${esc(i.id)}" ${i.bought ? 'checked' : ''}>
        <span class="${i.bought ? 'done' : ''}">${esc(i.name)} × ${esc(String(i.qty))}${i.price ? ` — est. ${fmt(i.qty * i.price)}` : ''}</span></label>
        <button class="btn sm danger" data-del="${esc(i.id)}">Delete</button></div>`).join('')).join('')
        : '<p class="muted">No items yet. Add your first item above.</p>'}
      <p class="muted">Saved only in this browser.</p>`;
    el.querySelector('#sh-add').addEventListener('click', async () => {
      try {
        items = addShoppingItem(items, {
          name: el.querySelector('#sh-name').value, store: el.querySelector('#sh-store').value,
          qty: el.querySelector('#sh-qty').value, price: el.querySelector('#sh-price').value,
        });
        await storeSet('shoppingList', items); render();
      } catch (e) { el.querySelector('.result-box').textContent = e.message; }
    });
    el.querySelector('#sh-clear').addEventListener('click', async () => {
      items = items.filter(i => !i.bought);
      await storeSet('shoppingList', items); render();
    });
    el.querySelectorAll('[data-toggle]').forEach(cb => cb.addEventListener('change', async () => {
      items = toggleShoppingItem(items, cb.dataset.toggle);
      await storeSet('shoppingList', items); render();
    }));
    el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
      items = deleteShoppingItem(items, b.dataset.del);
      await storeSet('shoppingList', items); render();
    }));
  };
  render();
}

/* ---- Unit Price Comparator ---- */
const UNIT_BASE = {
  g: { base: 'kg', factor: 0.001 }, kg: { base: 'kg', factor: 1 },
  ml: { base: 'litre', factor: 0.001 }, l: { base: 'litre', factor: 1 }, litre: { base: 'litre', factor: 1 },
  each: { base: 'each', factor: 1 }, pc: { base: 'each', factor: 1 }, piece: { base: 'each', factor: 1 },
};
export function parseUnitPriceLines(text) {
  const items = [];
  for (const line of String(text ?? '').split('\n')) {
    if (!line.trim()) continue;
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 4) throw new Error('Each line needs: Name | Price | Quantity | Unit (g, kg, ml, l, each)');
    const [name, price, qty, unitRaw] = parts;
    const unit = unitRaw.toLowerCase();
    if (!UNIT_BASE[unit]) throw new Error(`Unit "${unitRaw}" is not supported. Use g, kg, ml, l or each.`);
    items.push({ name: reqText(name, 'Item name'), price: posNum(price, `Price for ${name}`),
      quantity: posNum(qty, `Quantity for ${name}`), unit });
  }
  if (items.length < 2) throw new Error('Add at least two items to compare.');
  return items;
}
export function compareUnitPrices(items) {
  const list = Array.isArray(items) ? items : parseUnitPriceLines(items);
  if (list.length < 2) throw new Error('Add at least two items to compare.');
  const rows = list.map(i => {
    const u = UNIT_BASE[String(i.unit).toLowerCase()];
    if (!u) throw new Error(`Unit "${i.unit}" is not supported.`);
    const baseQty = posNum(i.quantity, 'Quantity') * u.factor;
    return { ...i, baseUnit: u.base, baseQty, pricePerBase: posNum(i.price, 'Price') / baseQty };
  });
  const bases = new Set(rows.map(r => r.baseUnit));
  if (bases.size > 1) throw new Error('Compare items of the same kind only (all weight, all volume, or all pieces).');
  const sorted = [...rows].sort((a, b) => a.pricePerBase - b.pricePerBase);
  const best = sorted[0], worst = sorted[sorted.length - 1];
  return {
    rows: sorted, baseUnit: best.baseUnit, best, worst,
    savingPercentVsWorst: worst.pricePerBase > 0
      ? Math.round((1 - best.pricePerBase / worst.pricePerBase) * 1000) / 10 : 0,
  };
}
export const unitPriceMeta = { id: 'unit-price-comparator', name: 'Unit Price Comparator', category: 'productivity', icon: 'percent', desc: 'Find the cheaper pack by price per kg, litre or piece.' };
export function mountUnitPrice(el) {
  el.innerHTML = `
    <label for="up-lines">One item per line: Name | Price | Quantity | Unit (g, kg, ml, l, each)</label>
    <textarea id="up-lines" rows="4">Rice small pack | 450 | 1 | kg
Rice family pack | 1900 | 5 | kg
Rice loose | 200 | 500 | g</textarea>
    <div class="btn-row"><button class="btn primary" id="up-run">Compare</button></div>
    <div id="up-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#up-out');
  const run = () => {
    try {
      const r = compareUnitPrices(el.querySelector('#up-lines').value);
      out.innerHTML = `<strong>Best value: ${esc(r.best.name)} at ${fmt(r.best.pricePerBase)} per ${esc(r.baseUnit)}</strong>` +
        (r.savingPercentVsWorst > 0 ? ` — ${r.savingPercentVsWorst}% cheaper per ${esc(r.baseUnit)} than the dearest option.` : '') + '<br>' +
        r.rows.map(row => `${esc(row.name)}: ${fmt(row.price)} for ${esc(String(row.quantity))}${esc(row.unit)} = ${fmt(row.pricePerBase)} per ${esc(row.baseUnit)}`).join('<br>');
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelector('#up-run').addEventListener('click', run);
  el.querySelector('textarea').addEventListener('input', run);
  run();
}

/* ---- Warranty Expiry Tracker ---- */
export function createWarranty({ id, product, purchaseDate, warrantyMonths, store = '' } = {}) {
  const months = Math.floor(posNum(warrantyMonths, 'Warranty months'));
  if (months > 600) throw new Error('Warranty months must be 600 or fewer.');
  const startMs = parseDateOnly(purchaseDate, 'Purchase date');
  const d = new Date(startMs);
  const expiry = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, d.getUTCDate()));
  return {
    id: id ? String(id) : newId('war'),
    product: reqText(product, 'Product name'),
    purchaseDate: String(purchaseDate).trim(), warrantyMonths: months,
    store: String(store ?? '').trim(), expiryDate: isoOf(expiry.getTime()),
  };
}
export function warrantyStatus(warranty, today = todayString()) {
  const daysLeft = Math.round((parseDateOnly(warranty.expiryDate, 'Expiry date') - parseDateOnly(today, 'Today')) / 86400000);
  return {
    daysLeft,
    status: daysLeft < 0 ? 'expired' : daysLeft <= 30 ? 'expiring-soon' : 'active',
  };
}
export function addWarranty(list, item) {
  if (!Array.isArray(list)) throw new Error('Warranties must be a list.');
  const clean = createWarranty(item);
  if (list.some(i => i && i.id === clean.id)) throw new Error('A warranty with this id already exists.');
  return [...list, clean].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
}
export function deleteWarranty(list, id) {
  return (Array.isArray(list) ? list : []).filter(i => !i || i.id !== id);
}
export const warrantyMeta = { id: 'warranty-expiry-tracker', name: 'Warranty Expiry Tracker', category: 'productivity', icon: 'shield', desc: 'Track product warranties and see what expires soon.' };
export async function mountWarranties(el) {
  el.innerHTML = `<div class="result-box plain">Loading your warranties…</div>`;
  let items = await storeGet('warranties', []);
  const render = () => {
    const today = todayString();
    el.innerHTML = `
      <div class="row"><div><label for="wa-product">Product</label><input id="wa-product" placeholder="e.g. Mobile phone"></div>
      <div><label for="wa-store">Shop (optional)</label><input id="wa-store" placeholder="e.g. Saddar market"></div></div>
      <div class="row"><div><label for="wa-date">Purchase date</label><input type="date" id="wa-date" value="${today}"></div>
      <div><label for="wa-months">Warranty (months)</label><input type="number" id="wa-months" min="1" value="12"></div></div>
      <div class="btn-row"><button class="btn primary" id="wa-add">Add Warranty</button></div>
      <div id="wa-msg" class="result-box plain" aria-live="polite">${items.length
        ? `${items.length} warranty record(s) saved.` : 'No warranties saved yet.'}</div>
      ${items.map(w => {
        const s = warrantyStatus(w, today);
        const label = s.status === 'expired' ? `Expired ${Math.abs(s.daysLeft)} day(s) ago`
          : s.status === 'expiring-soon' ? `Expires in ${s.daysLeft} day(s) — soon`
          : `${s.daysLeft} day(s) of warranty left`;
        return `<div class="list-item"><span class="grow"><strong>${esc(w.product)}</strong>${w.store ? ` (${esc(w.store)})` : ''}<br>
          Bought ${esc(w.purchaseDate)} · Warranty ends ${esc(w.expiryDate)} · ${esc(label)}</span>
          <button class="btn sm danger" data-del="${esc(w.id)}">Delete</button></div>`;
      }).join('')}
      <p class="muted">Saved only in this browser. Keep your paper warranty card safe too.</p>`;
    el.querySelector('#wa-add').addEventListener('click', async () => {
      try {
        items = addWarranty(items, {
          product: el.querySelector('#wa-product').value, store: el.querySelector('#wa-store').value,
          purchaseDate: el.querySelector('#wa-date').value, warrantyMonths: el.querySelector('#wa-months').value,
        });
        await storeSet('warranties', items); render();
      } catch (e) { el.querySelector('#wa-msg').textContent = e.message; }
    });
    el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
      items = deleteWarranty(items, b.dataset.del);
      await storeSet('warranties', items); render();
    }));
  };
  render();
}

/* ---- Return Deadline Reminder ---- */
export function returnDeadline({ purchaseDate, windowDays, today = todayString(), item = '' } = {}) {
  const startMs = parseDateOnly(purchaseDate, 'Purchase date');
  const days = Math.floor(nonNeg(windowDays, 'Return window (days)'));
  if (days > 3650) throw new Error('Return window must be 3650 days or fewer.');
  const deadlineMs = startMs + days * 86400000;
  const daysLeft = Math.round((deadlineMs - parseDateOnly(today, 'Today')) / 86400000);
  return {
    item: String(item ?? '').trim(), purchaseDate: String(purchaseDate).trim(),
    windowDays: days, deadlineDate: isoOf(deadlineMs), daysLeft,
    status: daysLeft < 0 ? 'closed' : daysLeft === 0 ? 'last-day' : daysLeft <= 3 ? 'closing-soon' : 'open',
  };
}
export const returnDeadlineMeta = { id: 'return-deadline-reminder', name: 'Return Deadline Reminder', category: 'productivity', icon: 'clock', desc: 'Work out the last return date from the purchase date and shop window.' };
export function mountReturnDeadline(el) {
  el.innerHTML = `
    <div class="row"><div><label for="rd-item">Item</label><input id="rd-item" value="Shoes"></div>
    <div><label for="rd-date">Purchase date</label><input type="date" id="rd-date" value="${todayString()}"></div></div>
    <label for="rd-days">Shop return window (days)</label><input type="number" id="rd-days" min="0" value="14">
    <div id="rd-out" class="result-box plain" aria-live="polite"></div>
    <p class="muted">Check the shop policy on your receipt — this tool only does the date maths.</p>`;
  const out = el.querySelector('#rd-out');
  const run = () => {
    try {
      const r = returnDeadline({
        item: el.querySelector('#rd-item').value, purchaseDate: el.querySelector('#rd-date').value,
        windowDays: el.querySelector('#rd-days').value,
      });
      out.innerHTML = r.daysLeft < 0
        ? `<strong>Return window closed on ${esc(r.deadlineDate)}</strong> (${Math.abs(r.daysLeft)} day(s) ago).`
        : `<strong>Last return date: ${esc(r.deadlineDate)}</strong> — ${r.daysLeft} day(s) left${r.status === 'last-day' ? ' (today is the last day)' : ''}.`;
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  run();
}

/* ---- Meeting Agenda Builder ---- */
export function buildAgenda({ title, date = '', startTime = '', attendees = '', topics = '' } = {}) {
  const head = reqText(title, 'Meeting title');
  const items = [];
  for (const line of String(topics ?? '').split('\n')) {
    if (!line.trim()) continue;
    const [topic, minsRaw, owner = ''] = line.split('|').map(s => s.trim());
    if (!topic) throw new Error('Every agenda line needs a topic.');
    const minutes = minsRaw === undefined || minsRaw === '' ? 10 : posNum(minsRaw, `Minutes for "${topic}"`);
    items.push({ topic, minutes: Math.round(minutes), owner });
  }
  if (!items.length) throw new Error('Add at least one agenda topic, one per line.');
  const totalMinutes = items.reduce((a, i) => a + i.minutes, 0);
  let endTime = '';
  const tm = /^(\d{1,2}):(\d{2})$/.exec(String(startTime ?? '').trim());
  if (String(startTime ?? '').trim() && !tm) throw new Error('Start time must be in HH:MM format.');
  if (tm) {
    const start = (+tm[1]) * 60 + (+tm[2]);
    if (+tm[1] > 23 || +tm[2] > 59) throw new Error('Start time must be a real time of day.');
    const end = start + totalMinutes;
    const p = n => String(n).padStart(2, '0');
    endTime = `${p(Math.floor(end / 60) % 24)}:${p(end % 60)}${end >= 1440 ? ' (next day)' : ''}`;
  }
  const people = String(attendees ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const lines = [
    `Meeting: ${head}`,
    date ? `Date: ${String(date).trim()}` : '',
    startTime ? `Time: ${String(startTime).trim()}${endTime ? ` – ${endTime}` : ''} (${totalMinutes} minutes)` : `Duration: ${totalMinutes} minutes`,
    people.length ? `Attendees: ${people.join(', ')}` : '',
    '', 'Agenda:',
    ...items.map((i, idx) => `${idx + 1}. ${i.topic} (${i.minutes} min${i.owner ? `, ${i.owner}` : ''})`),
  ].filter((l, idx, arr) => l !== '' || arr[idx - 1] !== '');
  return { title: head, items, totalMinutes, endTime, attendees: people, text: lines.join('\n') };
}
export const agendaMeta = { id: 'meeting-agenda-builder', name: 'Meeting Agenda Builder', category: 'productivity', icon: 'note', desc: 'Build a timed meeting agenda you can copy and share.' };
export function mountAgenda(el) {
  el.innerHTML = `
    <div class="row"><div><label for="ag-title">Meeting title</label><input id="ag-title" value="Weekly Team Meeting"></div>
    <div><label for="ag-start">Start time</label><input type="time" id="ag-start" value="10:00"></div></div>
    <label for="ag-attendees">Attendees (comma separated)</label><input id="ag-attendees" value="Ali, Sara, Ahmed">
    <label for="ag-topics">Topics, one per line: Topic | minutes | owner</label>
    <textarea id="ag-topics" rows="5">Last week progress | 10 | Ali
New client work | 20 | Sara
Problems and help needed | 15 | Ahmed
Next week plan | 10 | Ali</textarea>
    <div class="btn-row"><button class="btn primary" id="ag-run">Build Agenda</button>
    <button class="btn" id="ag-copy">Copy Agenda</button>
    <button class="btn" id="ag-dl">Download .txt</button></div>
    <div id="ag-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#ag-out'); let last = null;
  const run = () => {
    try {
      last = buildAgenda({
        title: el.querySelector('#ag-title').value, startTime: el.querySelector('#ag-start').value,
        attendees: el.querySelector('#ag-attendees').value, topics: el.querySelector('#ag-topics').value,
      });
      out.innerHTML = esc(last.text).replaceAll('\n', '<br>');
    } catch (e) { last = null; out.textContent = e.message; }
  };
  el.querySelector('#ag-run').addEventListener('click', run);
  el.querySelectorAll('input,textarea').forEach(i => i.addEventListener('input', run));
  el.querySelector('#ag-copy').addEventListener('click', e => last && copyText(last.text, e.currentTarget));
  el.querySelector('#ag-dl').addEventListener('click', () => last && downloadFile('meeting-agenda.txt', last.text));
  run();
}
