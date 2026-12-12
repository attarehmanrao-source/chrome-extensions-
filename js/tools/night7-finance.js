/* Night 7 finance tools: fuel cost estimator, savings goal planner and
 * subscription renewal tracker. All local, no external data or prices. */
import { copyText, downloadFile, esc } from '../ui.js';
import { storeGet, storeSet } from '../storage.js';

const fmt = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInt = n => Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });

function positive(value, label) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${label} must be a number greater than 0.`);
  return n;
}
function nonNegative(value, label) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${label} must be 0 or more.`);
  return n;
}

/* ---- Fuel Cost Estimator ---- */
export function calcFuelCost({ distanceKm, consumptionPer100Km, mileageKmPerLitre, pricePerLitre, passengers = 1 } = {}) {
  const distance = positive(distanceKm, 'Distance (km)');
  const price = positive(pricePerLitre, 'Fuel price per litre');
  const people = Number(passengers);
  if (!Number.isInteger(people) || people < 1) throw new Error('Passengers must be a whole number of 1 or more.');

  let litres, consumption, mileage;
  if (consumptionPer100Km !== undefined && consumptionPer100Km !== null && consumptionPer100Km !== '') {
    consumption = positive(consumptionPer100Km, 'Consumption (litres per 100 km)');
    mileage = 100 / consumption;
    litres = distance * consumption / 100;
  } else if (mileageKmPerLitre !== undefined && mileageKmPerLitre !== null && mileageKmPerLitre !== '') {
    mileage = positive(mileageKmPerLitre, 'Mileage (km per litre)');
    consumption = 100 / mileage;
    litres = distance / mileage;
  } else {
    throw new Error('Enter either consumption (litres per 100 km) or mileage (km per litre).');
  }

  const totalCost = litres * price;
  return {
    litres,
    totalCost,
    costPerKm: totalCost / distance,
    costPerPerson: totalCost / people,
    consumptionPer100Km: consumption,
    mileageKmPerLitre: mileage,
  };
}
export const fuelCostMeta = { id: 'fuel-cost-estimator', name: 'Fuel Cost Estimator', category: 'calculators', icon: 'calc', desc: 'Estimate litres needed and trip fuel cost from distance, mileage and your fuel price.' };
export function mountFuelCost(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="fuel-distance">Distance (km)</label><input type="number" id="fuel-distance" min="0" step="any" value="120"></div>
      <div><label for="fuel-mileage">Mileage (km per litre)</label><input type="number" id="fuel-mileage" min="0" step="any" value="15"></div></div>
    <div class="row">
      <div><label for="fuel-price">Fuel price per litre (your local price)</label><input type="number" id="fuel-price" min="0" step="any" value="280"></div>
      <div><label for="fuel-passengers">Passengers sharing the cost</label><input type="number" id="fuel-passengers" min="1" step="1" value="4"></div></div>
    <div class="btn-row"><button class="btn primary" id="fuel-run">Calculate</button>
    <button class="btn" id="fuel-copy">Copy Result</button></div>
    <div id="fuel-out" class="result-box plain" aria-live="polite"></div>
    <p class="muted">Sample values are prefilled. Enter your own current fuel price — this tool does not fetch live prices.</p>`;
  const out = el.querySelector('#fuel-out');
  const run = () => {
    try {
      const r = calcFuelCost({
        distanceKm: el.querySelector('#fuel-distance').value,
        mileageKmPerLitre: el.querySelector('#fuel-mileage').value,
        pricePerLitre: el.querySelector('#fuel-price').value,
        passengers: el.querySelector('#fuel-passengers').value,
      });
      out.innerHTML = `<strong>Total fuel cost: ${fmt(r.totalCost)}</strong><br>` +
        `Fuel needed: ${fmt(r.litres)} litres<br>` +
        `Cost per km: ${fmt(r.costPerKm)}<br>` +
        `Cost per person: ${fmt(r.costPerPerson)}<br>` +
        `Consumption: ${fmt(r.consumptionPer100Km)} litres per 100 km`;
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelector('#fuel-run').addEventListener('click', run);
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  el.querySelector('#fuel-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Savings Goal Planner ---- */
export function planSavings({ goal, saved = 0, monthly, annualRatePct = 0 } = {}) {
  const target = positive(goal, 'Savings goal');
  const start = nonNegative(saved, 'Already saved');
  const deposit = Number(monthly);
  if (!Number.isFinite(deposit)) throw new Error('Monthly saving must be a number.');
  const ratePct = nonNegative(annualRatePct, 'Annual interest rate (%)');
  const r = ratePct / 100 / 12;
  const remaining = Math.max(0, target - start);

  if (start >= target) {
    return {
      remaining: 0, monthsNeeded: 0, yearsNeeded: 0,
      projectedAtGoal: start, projectedBalance: start,
      totalContributed: 0, interestEarned: 0, alreadyReached: true,
    };
  }
  if (deposit <= 0 && (r === 0 || start === 0)) {
    return {
      remaining, monthsNeeded: null, yearsNeeded: null,
      projectedAtGoal: start, projectedBalance: start,
      totalContributed: 0, interestEarned: 0, alreadyReached: false,
    };
  }
  // Simulate month by month: interest on the balance, then the deposit.
  let balance = start, months = null;
  for (let m = 1; m <= 1200; m++) {
    balance = balance * (1 + r) + deposit;
    if (balance >= target) { months = m; break; }
    if (deposit <= 0 && r === 0) break;
  }
  const totalContributed = months === null ? 0 : deposit * months;
  return {
    remaining,
    monthsNeeded: months,
    yearsNeeded: months === null ? null : months / 12,
    projectedAtGoal: balance,
    projectedBalance: balance,
    totalContributed,
    interestEarned: months === null ? 0 : balance - start - totalContributed,
    alreadyReached: false,
  };
}

export function requiredMonthly({ goal, saved = 0, months, annualRatePct = 0 } = {}) {
  const target = positive(goal, 'Savings goal');
  const start = nonNegative(saved, 'Already saved');
  const n = Number(months);
  if (!Number.isInteger(n) || n < 1) throw new Error('Target time must be a whole number of months, 1 or more.');
  const ratePct = nonNegative(annualRatePct, 'Annual interest rate (%)');
  const r = ratePct / 100 / 12;
  const grown = start * Math.pow(1 + r, n);
  const remaining = target - grown;
  if (remaining <= 0) return 0;
  if (r === 0) return remaining / n;
  return remaining * r / (Math.pow(1 + r, n) - 1);
}

export const savingsGoalMeta = { id: 'savings-goal-planner', name: 'Savings Goal Planner', category: 'calculators', icon: 'percent', desc: 'See how long a savings goal takes, or the monthly amount needed to reach it on time.' };
export function mountSavingsGoal(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="save-goal">Savings goal</label><input type="number" id="save-goal" min="0" step="any" value="500000"></div>
      <div><label for="save-saved">Already saved</label><input type="number" id="save-saved" min="0" step="any" value="50000"></div></div>
    <div class="row">
      <div><label for="save-monthly">Saving per month</label><input type="number" id="save-monthly" min="0" step="any" value="20000"></div>
      <div><label for="save-rate">Annual interest / profit rate % (0 if none)</label><input type="number" id="save-rate" min="0" step="any" value="5"></div></div>
    <div class="row">
      <div><label for="save-months">Or reach it in (months)</label><input type="number" id="save-months" min="1" step="1" value="24"></div></div>
    <div class="btn-row"><button class="btn primary" id="save-run">Plan</button>
    <button class="btn" id="save-copy">Copy Result</button></div>
    <div id="save-out" class="result-box plain" aria-live="polite"></div>
    <p class="muted">Sample values are prefilled. Interest is an estimate with monthly compounding, not a guaranteed return.</p>`;
  const out = el.querySelector('#save-out');
  const run = () => {
    try {
      const goal = el.querySelector('#save-goal').value;
      const saved = el.querySelector('#save-saved').value;
      const monthly = el.querySelector('#save-monthly').value;
      const annualRatePct = el.querySelector('#save-rate').value;
      const months = el.querySelector('#save-months').value;
      const plan = planSavings({ goal, saved, monthly, annualRatePct });
      const needed = requiredMonthly({ goal, saved, months, annualRatePct });
      const when = plan.alreadyReached
        ? 'Goal already reached with what you have saved.'
        : plan.monthsNeeded === null
          ? 'At this monthly saving the goal is not reached within 100 years. Increase the monthly amount.'
          : `Goal reached in ${fmtInt(plan.monthsNeeded)} months (${fmt(plan.yearsNeeded)} years), ` +
            `with a projected balance of ${fmt(plan.projectedAtGoal)} ` +
            `(your deposits ${fmt(plan.totalContributed)}, estimated interest ${fmt(plan.interestEarned)}).`;
      out.innerHTML = `<strong>Still to save: ${fmt(plan.remaining)}</strong><br>${esc(when)}<br>` +
        `To reach it in ${esc(String(months))} months, save <strong>${fmt(needed)} per month</strong>.`;
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelector('#save-run').addEventListener('click', run);
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  el.querySelector('#save-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Subscription Renewal Tracker ---- */
export const SUBSCRIPTION_CYCLES = ['weekly', 'monthly', 'quarterly', 'yearly'];
const MONTHLY_FACTOR = { weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };
let subCounter = 0;

function parseDateOnly(dateStr, label = 'Date') {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr ?? '').trim());
  if (!m) throw new Error(`${label} must be in YYYY-MM-DD format.`);
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const ms = Date.UTC(y, mo - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d)
    throw new Error(`${label} is not a real calendar date.`);
  return ms;
}
function todayString() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function createSubscription({ id, name, amount, cycle, nextDate } = {}) {
  const cleanName = String(name ?? '').trim();
  if (!cleanName) throw new Error('Subscription name is required.');
  const cleanAmount = positive(amount, 'Subscription amount');
  const cleanCycle = String(cycle ?? '').trim().toLowerCase();
  if (!SUBSCRIPTION_CYCLES.includes(cleanCycle))
    throw new Error(`Billing cycle must be one of: ${SUBSCRIPTION_CYCLES.join(', ')}.`);
  parseDateOnly(nextDate, 'Next renewal date');
  const cleanId = id === undefined || id === null || id === ''
    ? `sub-${Date.now().toString(36)}-${(++subCounter).toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`
    : String(id);
  return { id: cleanId, name: cleanName, amount: cleanAmount, cycle: cleanCycle, nextDate: String(nextDate).trim() };
}

export function monthlyEquivalent(sub) {
  if (!sub || !SUBSCRIPTION_CYCLES.includes(sub.cycle))
    throw new Error(`Billing cycle must be one of: ${SUBSCRIPTION_CYCLES.join(', ')}.`);
  return positive(sub.amount, 'Subscription amount') * MONTHLY_FACTOR[sub.cycle];
}

export function totalMonthlyCost(subs) {
  if (!Array.isArray(subs)) throw new Error('Subscriptions must be a list.');
  return subs.reduce((sum, sub) => sum + monthlyEquivalent(sub), 0);
}

export function daysUntil(dateStr, todayStr = todayString()) {
  const diff = parseDateOnly(dateStr, 'Renewal date') - parseDateOnly(todayStr, 'Today');
  return Math.round(diff / 86400000);
}

export function upcomingRenewals(subs, todayStr = todayString(), withinDays = 30) {
  if (!Array.isArray(subs)) throw new Error('Subscriptions must be a list.');
  const window = nonNegative(withinDays, 'Within days');
  return subs
    .map(sub => ({ ...sub, daysUntil: daysUntil(sub.nextDate, todayStr) }))
    .filter(sub => sub.daysUntil >= 0 && sub.daysUntil <= window)
    .sort((a, b) => a.daysUntil - b.daysUntil || String(a.name).localeCompare(String(b.name)));
}

export function addSubscription(list, sub) {
  if (!Array.isArray(list)) throw new Error('Subscriptions must be a list.');
  const clean = createSubscription(sub);
  if (list.some(item => item && item.id === clean.id))
    throw new Error('A subscription with this id already exists.');
  return [...list, clean];
}

export function deleteSubscription(list, id) {
  if (!Array.isArray(list)) throw new Error('Subscriptions must be a list.');
  return list.filter(item => !item || item.id !== id);
}

export const subscriptionMeta = { id: 'subscription-tracker', name: 'Subscription Renewal Tracker', category: 'calculators', icon: 'bell', desc: 'Track subscriptions, see the true monthly and yearly cost, and spot renewals due soon.' };
export async function mountSubscriptions(el) {
  el.innerHTML = `<div class="result-box plain" aria-live="polite">Loading your subscriptions…</div>`;
  let subs = [];
  try {
    const stored = await storeGet('nexora-subscriptions', []);
    if (Array.isArray(stored)) {
      subs = stored.flatMap(item => {
        try { return [createSubscription(item)]; } catch { return []; }
      });
    }
  } catch { subs = []; }

  const soon = new Date(Date.now() + 7 * 86400000);
  const pad = n => String(n).padStart(2, '0');
  const sampleDate = `${soon.getFullYear()}-${pad(soon.getMonth() + 1)}-${pad(soon.getDate())}`;

  el.innerHTML = `
    <div class="row">
      <div><label for="sub-name">Subscription name</label><input type="text" id="sub-name" value="Example streaming plan"></div>
      <div><label for="sub-amount">Amount per billing cycle</label><input type="number" id="sub-amount" min="0" step="any" value="1200"></div></div>
    <div class="row">
      <div><label for="sub-cycle">Billing cycle</label>
        <select id="sub-cycle">
          <option value="weekly">Weekly</option>
          <option value="monthly" selected>Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="yearly">Yearly</option>
        </select></div>
      <div><label for="sub-date">Next renewal date</label><input type="date" id="sub-date" value="${sampleDate}"></div></div>
    <div class="btn-row"><button class="btn primary" id="sub-add">Add Subscription</button>
    <button class="btn" id="sub-copy">Copy Summary</button>
    <button class="btn" id="sub-download">Download List</button></div>
    <div id="sub-out" aria-live="polite"></div>
    <p class="muted">Sample values are prefilled. Your list is saved only in this browser extension storage.</p>`;
  const out = el.querySelector('#sub-out');

  const summaryText = () => {
    const monthly = totalMonthlyCost(subs);
    const lines = subs.map(s => `${s.name}: ${fmt(s.amount)} ${s.cycle}, next ${s.nextDate} (${fmt(monthlyEquivalent(s))}/month)`);
    return [`Subscriptions: ${subs.length}`, `Total monthly cost: ${fmt(monthly)}`, `Total yearly cost: ${fmt(monthly * 12)}`, ...lines].join('\n');
  };

  const render = (errorMsg = '') => {
    const monthly = totalMonthlyCost(subs);
    const dueSoon = upcomingRenewals(subs, todayString(), 30);
    const sorted = [...subs].sort((a, b) => daysUntil(a.nextDate) - daysUntil(b.nextDate));
    const items = sorted.map(s => {
      const days = daysUntil(s.nextDate);
      const when = days < 0 ? `${fmtInt(-days)} day(s) overdue` : days === 0 ? 'due today' : `in ${fmtInt(days)} day(s)`;
      const highlight = days < 0
        ? ' style="background:rgba(220,38,38,.14)"'
        : days <= 7 ? ' style="background:rgba(212,175,55,.18)"' : '';
      return `<div class="list-item"${highlight}><div class="grow"><b>${esc(s.name)}</b>` +
        `<small>${fmt(s.amount)} ${esc(s.cycle)} · next renewal ${esc(s.nextDate)} (${when}) · ${fmt(monthlyEquivalent(s))}/month</small></div>` +
        `<button class="btn" data-delete-sub="${esc(s.id)}">Delete</button></div>`;
    }).join('');
    out.innerHTML =
      (errorMsg ? `<div class="result-box plain">${esc(errorMsg)}</div>` : '') +
      `<div class="result-box plain"><strong>Total: ${fmt(monthly)} per month · ${fmt(monthly * 12)} per year</strong><br>` +
      `${fmtInt(subs.length)} subscription(s) tracked · ${fmtInt(dueSoon.length)} renewing in the next 30 days</div>` +
      (items || '<div class="result-box plain">No subscriptions yet. Add your first one above.</div>');
    out.querySelectorAll('[data-delete-sub]').forEach(btn => {
      btn.addEventListener('click', async () => {
        subs = deleteSubscription(subs, btn.getAttribute('data-delete-sub'));
        await storeSet('nexora-subscriptions', subs);
        render();
      });
    });
  };

  el.querySelector('#sub-add').addEventListener('click', async () => {
    try {
      subs = addSubscription(subs, {
        name: el.querySelector('#sub-name').value,
        amount: el.querySelector('#sub-amount').value,
        cycle: el.querySelector('#sub-cycle').value,
        nextDate: el.querySelector('#sub-date').value,
      });
      await storeSet('nexora-subscriptions', subs);
      el.querySelector('#sub-name').value = '';
      render();
    } catch (e) {
      render(e.message);
    }
  });
  el.querySelector('#sub-copy').addEventListener('click', e => copyText(summaryText(), e.currentTarget));
  el.querySelector('#sub-download').addEventListener('click', () =>
    downloadFile('nexora-subscriptions.txt', summaryText() + '\n'));
  render();
}
