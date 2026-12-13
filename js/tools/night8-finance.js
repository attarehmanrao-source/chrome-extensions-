/* Night 8 finance & converter tools: monthly budget tracker, expense
 * categorizer, net worth worksheet, distance converter, temperature
 * converter. All local; budget entries are stored only in this browser. */
import { copyText, esc } from '../ui.js';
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
let counter = 0;
const newId = prefix => `${prefix}-${Date.now().toString(36)}-${(++counter).toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;

/* ---- Monthly Budget Tracker ---- */
export const BUDGET_CATEGORIES = ['Salary', 'Freelance', 'Food', 'Rent', 'Bills', 'Transport',
  'Health', 'Education', 'Shopping', 'Family', 'Savings', 'Other'];
export function createBudgetEntry({ id, type, category, amount, month, note = '' } = {}) {
  const t = String(type ?? '').trim().toLowerCase();
  if (!['income', 'expense'].includes(t)) throw new Error('Entry type must be income or expense.');
  const m = String(month ?? '').trim();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) throw new Error('Month must be in YYYY-MM format.');
  return {
    id: id ? String(id) : newId('bud'), type: t,
    category: reqText(category, 'Category'),
    amount: posNum(amount, 'Amount'), month: m, note: String(note ?? '').trim(),
  };
}
export function addBudgetEntry(list, entry) {
  if (!Array.isArray(list)) throw new Error('Budget entries must be a list.');
  const clean = createBudgetEntry(entry);
  if (list.some(i => i && i.id === clean.id)) throw new Error('An entry with this id already exists.');
  return [...list, clean];
}
export function deleteBudgetEntry(list, id) {
  return (Array.isArray(list) ? list : []).filter(i => !i || i.id !== id);
}
export function summarizeBudget(entries, month) {
  if (!Array.isArray(entries)) throw new Error('Budget entries must be a list.');
  const m = String(month ?? '').trim();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) throw new Error('Month must be in YYYY-MM format.');
  const rows = entries.filter(e => e && e.month === m);
  const income = rows.filter(e => e.type === 'income').reduce((a, e) => a + e.amount, 0);
  const expenses = rows.filter(e => e.type === 'expense').reduce((a, e) => a + e.amount, 0);
  const byCategory = {};
  for (const e of rows.filter(r => r.type === 'expense'))
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0] || null;
  return {
    month: m, income, expenses, balance: income - expenses,
    savingsRatePercent: income > 0 ? Math.round((income - expenses) / income * 1000) / 10 : null,
    byCategory, entryCount: rows.length,
    topExpenseCategory: topCategory ? { category: topCategory[0], amount: topCategory[1] } : null,
  };
}
export const budgetMeta = { id: 'monthly-budget-tracker', name: 'Monthly Budget Tracker', category: 'calculators', icon: 'calc', desc: 'Income and expenses per month, balance and savings rate. Saved locally.' };
export async function mountBudget(el) {
  el.innerHTML = `<div class="result-box plain">Loading your budget…</div>`;
  let entries = await storeGet('budgetEntries', []);
  const now = new Date();
  let month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const render = () => {
    const s = summarizeBudget(entries, month);
    const rows = entries.filter(e => e.month === month);
    el.innerHTML = `
      <div class="row"><div><label for="bu-month">Month</label><input type="month" id="bu-month" value="${esc(month)}"></div>
      <div><label for="bu-type">Type</label><select id="bu-type">
        <option value="expense">Expense</option><option value="income">Income</option></select></div></div>
      <div class="row"><div><label for="bu-cat">Category</label><select id="bu-cat">
        ${BUDGET_CATEGORIES.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
      <div><label for="bu-amount">Amount</label><input type="number" id="bu-amount" min="0" step="any" placeholder="e.g. 5000"></div></div>
      <label for="bu-note">Note (optional)</label><input id="bu-note" placeholder="e.g. Electricity bill">
      <div class="btn-row"><button class="btn primary" id="bu-add">Add Entry</button></div>
      <div id="bu-msg" class="result-box plain" aria-live="polite">
        <strong>${esc(month)}: Income ${fmt(s.income)} · Expenses ${fmt(s.expenses)} · Balance ${fmt(s.balance)}</strong><br>
        ${s.savingsRatePercent === null ? 'Add income to see your savings rate.'
          : `Savings rate: ${s.savingsRatePercent}% of income.`}
        ${s.topExpenseCategory ? `<br>Biggest expense category: ${esc(s.topExpenseCategory.category)} (${fmt(s.topExpenseCategory.amount)})` : ''}
      </div>
      ${rows.length ? rows.map(e => `<div class="list-item"><span class="grow">
        ${e.type === 'income' ? '+' : '−'} ${fmt(e.amount)} · ${esc(e.category)}${e.note ? ` · ${esc(e.note)}` : ''}</span>
        <button class="btn sm danger" data-del="${esc(e.id)}">Delete</button></div>`).join('')
        : '<p class="muted">No entries for this month yet.</p>'}
      <p class="muted">Saved only in this browser. Nothing is uploaded.</p>`;
    el.querySelector('#bu-month').addEventListener('change', e => { month = e.target.value || month; render(); });
    el.querySelector('#bu-add').addEventListener('click', async () => {
      try {
        entries = addBudgetEntry(entries, {
          type: el.querySelector('#bu-type').value, category: el.querySelector('#bu-cat').value,
          amount: el.querySelector('#bu-amount').value, month, note: el.querySelector('#bu-note').value,
        });
        await storeSet('budgetEntries', entries); render();
      } catch (e) { el.querySelector('#bu-msg').textContent = e.message; }
    });
    el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async () => {
      entries = deleteBudgetEntry(entries, b.dataset.del);
      await storeSet('budgetEntries', entries); render();
    }));
  };
  render();
}

/* ---- Expense Categorizer ---- */
const EXPENSE_RULES = [
  ['Food', ['grocery', 'groceries', 'restaurant', 'food', 'milk', 'bread', 'rice', 'flour', 'sabzi', 'meat', 'chicken', 'fruit', 'tea', 'coffee', 'lunch', 'dinner']],
  ['Rent', ['rent', 'house rent', 'flat']],
  ['Bills', ['electric', 'electricity', 'gas bill', 'water bill', 'internet', 'wifi', 'mobile bill', 'phone bill', 'utility', 'kelectric', 'sui gas']],
  ['Transport', ['petrol', 'fuel', 'bus', 'rickshaw', 'taxi', 'uber', 'careem', 'fare', 'diesel']],
  ['Health', ['medicine', 'doctor', 'hospital', 'pharmacy', 'clinic', 'lab test']],
  ['Education', ['school', 'college', 'university', 'tuition', 'course', 'books', 'exam fee']],
  ['Shopping', ['clothes', 'shoes', 'shirt', 'dress', 'shopping', 'mobile phone', 'laptop']],
  ['Family', ['family', 'children', 'kids', 'parents', 'gift']],
];
export function categorizeExpense(description) {
  const text = reqText(description, 'Description').toLowerCase();
  for (const [category, keywords] of EXPENSE_RULES) {
    const hit = keywords.find(k => text.includes(k));
    if (hit) return { category, matchedKeyword: hit };
  }
  return { category: 'Other', matchedKeyword: null };
}
export function categorizeExpenses(text) {
  const rows = [];
  for (const line of String(text ?? '').split('\n')) {
    if (!line.trim()) continue;
    const [desc, amountRaw] = line.split('|').map(s => s.trim());
    if (!desc) throw new Error('Every line needs a description.');
    const amount = amountRaw === undefined || amountRaw === '' ? 0 : nonNeg(amountRaw, `Amount for "${desc}"`);
    rows.push({ description: desc, amount, ...categorizeExpense(desc) });
  }
  if (!rows.length) throw new Error('Add at least one expense line: Description | Amount');
  const totals = {};
  for (const r of rows) totals[r.category] = (totals[r.category] || 0) + r.amount;
  return { rows, totals, grandTotal: rows.reduce((a, r) => a + r.amount, 0) };
}
export const expenseCategorizerMeta = { id: 'expense-categorizer', name: 'Expense Categorizer', category: 'calculators', icon: 'table', desc: 'Sort expense lines into categories by keyword, with totals.' };
export function mountExpenseCategorizer(el) {
  el.innerHTML = `
    <label for="ec-lines">One expense per line: Description | Amount</label>
    <textarea id="ec-lines" rows="6">Grocery shopping | 8500
Electricity bill | 6200
Petrol for bike | 3000
Medicine from pharmacy | 1500
School tuition fee | 5000
Random purchase | 900</textarea>
    <div class="btn-row"><button class="btn primary" id="ec-run">Categorize</button>
    <button class="btn" id="ec-copy">Copy Summary</button></div>
    <div id="ec-out" class="result-box plain" aria-live="polite"></div>
    <p class="muted">Categories are matched by simple keywords on your device. Check anything marked Other.</p>`;
  const out = el.querySelector('#ec-out'); let lastText = '';
  const run = () => {
    try {
      const r = categorizeExpenses(el.querySelector('#ec-lines').value);
      lastText = Object.entries(r.totals).map(([c, a]) => `${c}: ${fmt(a)}`).join('\n') +
        `\nTotal: ${fmt(r.grandTotal)}`;
      out.innerHTML = `<strong>Total: ${fmt(r.grandTotal)}</strong><br>` +
        r.rows.map(row => `${esc(row.description)} → <strong>${esc(row.category)}</strong> (${fmt(row.amount)})`).join('<br>') +
        '<br><br>' + Object.entries(r.totals).map(([c, a]) => `${esc(c)}: ${fmt(a)}`).join('<br>');
    } catch (e) { lastText = ''; out.textContent = e.message; }
  };
  el.querySelector('#ec-run').addEventListener('click', run);
  el.querySelector('textarea').addEventListener('input', run);
  el.querySelector('#ec-copy').addEventListener('click', e => lastText && copyText(lastText, e.currentTarget));
  run();
}

/* ---- Net Worth Worksheet ---- */
export function parseMoneyLines(text, label) {
  const rows = [];
  for (const line of String(text ?? '').split('\n')) {
    if (!line.trim()) continue;
    const [name, amountRaw] = line.split('|').map(s => s.trim());
    if (!name) throw new Error(`Every ${label} line needs a name.`);
    rows.push({ name, amount: nonNeg(amountRaw, `Amount for "${name}"`) });
  }
  return rows;
}
export function calcNetWorth({ assets = '', liabilities = '' } = {}) {
  const a = Array.isArray(assets) ? assets : parseMoneyLines(assets, 'asset');
  const l = Array.isArray(liabilities) ? liabilities : parseMoneyLines(liabilities, 'liability');
  if (!a.length && !l.length) throw new Error('Add at least one asset or liability line: Name | Amount');
  const totalAssets = a.reduce((s, r) => s + r.amount, 0);
  const totalLiabilities = l.reduce((s, r) => s + r.amount, 0);
  return {
    assets: a, liabilities: l, totalAssets, totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    debtToAssetPercent: totalAssets > 0 ? Math.round(totalLiabilities / totalAssets * 1000) / 10 : null,
  };
}
export const netWorthMeta = { id: 'net-worth-worksheet', name: 'Net Worth Worksheet', category: 'calculators', icon: 'calc', desc: 'Assets minus liabilities, in one simple worksheet.' };
export function mountNetWorth(el) {
  el.innerHTML = `
    <label for="nw-assets">What you own (assets), one per line: Name | Amount</label>
    <textarea id="nw-assets" rows="4">Bank account | 85000
Cash at home | 12000
Mobile phone value | 45000</textarea>
    <label for="nw-liab">What you owe (liabilities), one per line: Name | Amount</label>
    <textarea id="nw-liab" rows="3">Loan from friend | 20000
Shop credit | 6500</textarea>
    <div class="btn-row"><button class="btn primary" id="nw-run">Calculate Net Worth</button>
    <button class="btn" id="nw-copy">Copy Result</button></div>
    <div id="nw-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#nw-out');
  const run = () => {
    try {
      const r = calcNetWorth({ assets: el.querySelector('#nw-assets').value, liabilities: el.querySelector('#nw-liab').value });
      out.innerHTML = `<strong>Net worth: ${fmt(r.netWorth)}</strong><br>` +
        `Total assets: ${fmt(r.totalAssets)}<br>Total liabilities: ${fmt(r.totalLiabilities)}` +
        (r.debtToAssetPercent === null ? '' : `<br>Debt is ${r.debtToAssetPercent}% of your assets.`);
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelector('#nw-run').addEventListener('click', run);
  el.querySelectorAll('textarea').forEach(t => t.addEventListener('input', run));
  el.querySelector('#nw-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Distance Converter ---- */
export const DISTANCE_UNITS = {
  mm: { label: 'Millimetres (mm)', metres: 0.001 },
  cm: { label: 'Centimetres (cm)', metres: 0.01 },
  m: { label: 'Metres (m)', metres: 1 },
  km: { label: 'Kilometres (km)', metres: 1000 },
  inch: { label: 'Inches (in)', metres: 0.0254 },
  foot: { label: 'Feet (ft)', metres: 0.3048 },
  yard: { label: 'Yards (yd)', metres: 0.9144 },
  mile: { label: 'Miles (mi)', metres: 1609.344 },
  nautical: { label: 'Nautical miles', metres: 1852 },
};
export function convertDistance(value, from, to) {
  const v = nonNeg(value, 'Distance');
  const f = DISTANCE_UNITS[from], t = DISTANCE_UNITS[to];
  if (!f) throw new Error(`Unknown distance unit: ${from}`);
  if (!t) throw new Error(`Unknown distance unit: ${to}`);
  return v * f.metres / t.metres;
}
export const distanceMeta = { id: 'distance-converter', name: 'Distance Converter', category: 'calculators', icon: 'swap', desc: 'Convert distances between metric and imperial units, exactly.' };
export function mountDistance(el) {
  const opts = sel => Object.entries(DISTANCE_UNITS)
    .map(([k, u]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(u.label)}</option>`).join('');
  el.innerHTML = `
    <div class="row"><div><label for="di-value">Value</label><input type="number" id="di-value" min="0" step="any" value="100"></div>
    <div><label for="di-from">From</label><select id="di-from">${opts('km')}</select></div>
    <div><label for="di-to">To</label><select id="di-to">${opts('mile')}</select></div></div>
    <div class="btn-row"><button class="btn" id="di-swap">Swap Units</button>
    <button class="btn" id="di-copy">Copy Result</button></div>
    <div id="di-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#di-out');
  const run = () => {
    try {
      const v = el.querySelector('#di-value').value;
      const from = el.querySelector('#di-from').value, to = el.querySelector('#di-to').value;
      const r = convertDistance(v, from, to);
      out.innerHTML = `<strong>${esc(String(v))} ${esc(from)} = ${r.toLocaleString('en-US', { maximumFractionDigits: 6 })} ${esc(to)}</strong>`;
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelectorAll('input,select').forEach(i => i.addEventListener('input', run));
  el.querySelector('#di-swap').addEventListener('click', () => {
    const f = el.querySelector('#di-from'), t = el.querySelector('#di-to');
    [f.value, t.value] = [t.value, f.value]; run();
  });
  el.querySelector('#di-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Temperature Converter ---- */
export function convertTemperatureValue(value, from, to) {
  const v = Number(value);
  if (!Number.isFinite(v)) throw new Error('Temperature must be a number.');
  const units = ['c', 'f', 'k'];
  if (!units.includes(from)) throw new Error(`Unknown temperature unit: ${from}`);
  if (!units.includes(to)) throw new Error(`Unknown temperature unit: ${to}`);
  const celsius = from === 'c' ? v : from === 'f' ? (v - 32) * 5 / 9 : v - 273.15;
  if (celsius < -273.15) throw new Error('That is below absolute zero (-273.15 °C), which is not physically possible.');
  return to === 'c' ? celsius : to === 'f' ? celsius * 9 / 5 + 32 : celsius + 273.15;
}
export const temperatureMeta = { id: 'temperature-converter', name: 'Temperature Converter', category: 'calculators', icon: 'swap', desc: 'Convert between Celsius, Fahrenheit and Kelvin.' };
export function mountTemperature(el) {
  const opts = sel => [['c', 'Celsius (°C)'], ['f', 'Fahrenheit (°F)'], ['k', 'Kelvin (K)']]
    .map(([k, label]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${label}</option>`).join('');
  el.innerHTML = `
    <div class="row"><div><label for="te-value">Value</label><input type="number" id="te-value" step="any" value="37"></div>
    <div><label for="te-from">From</label><select id="te-from">${opts('c')}</select></div>
    <div><label for="te-to">To</label><select id="te-to">${opts('f')}</select></div></div>
    <div class="btn-row"><button class="btn" id="te-swap">Swap Units</button>
    <button class="btn" id="te-copy">Copy Result</button></div>
    <div id="te-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#te-out');
  const symbol = { c: '°C', f: '°F', k: 'K' };
  const run = () => {
    try {
      const v = el.querySelector('#te-value').value;
      const from = el.querySelector('#te-from').value, to = el.querySelector('#te-to').value;
      const r = convertTemperatureValue(v, from, to);
      out.innerHTML = `<strong>${esc(String(v))} ${symbol[from]} = ${r.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${symbol[to]}</strong>`;
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelectorAll('input,select').forEach(i => i.addEventListener('input', run));
  el.querySelector('#te-swap').addEventListener('click', () => {
    const f = el.querySelector('#te-from'), t = el.querySelector('#te-to');
    [f.value, t.value] = [t.value, f.value]; run();
  });
  el.querySelector('#te-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}
