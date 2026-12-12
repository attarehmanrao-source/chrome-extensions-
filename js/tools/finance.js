/* Tools 33, 35, 36, 37, 38 — Salary, Currency, GST/Tax, Profit & Loss,
 * Time Zone. Currency uses the free no-key open.er-api.com route (verified
 * live, PKR included); the rate date is always shown. */
import { copyText } from '../ui.js';
import { money } from './business.js';

/* ---- Salary ---- */
export function calcSalary(monthlyGross, deductionPct = 0, hoursPerWeek = 40, daysPerWeek = 5) {
  if (!(monthlyGross > 0)) throw new Error('Enter a monthly salary greater than zero.');
  if (deductionPct < 0 || deductionPct >= 100) throw new Error('Deductions must be between 0 and 100%.');
  if (!(hoursPerWeek > 0) || !(daysPerWeek > 0)) throw new Error('Working hours and days must be more than zero.');
  const monthlyNet = monthlyGross * (1 - deductionPct / 100);
  const annualGross = monthlyGross * 12;
  const annualNet = monthlyNet * 12;
  const weeklyNet = annualNet / 52;
  return {
    monthlyGross, monthlyNet, annualGross, annualNet,
    deductionMonthly: monthlyGross - monthlyNet,
    weeklyNet, dailyNet: weeklyNet / daysPerWeek,
    hourlyNet: weeklyNet / hoursPerWeek,
  };
}

export const salaryMeta = { id: 'salary-calculator', name: 'Salary Calculator', category: 'calculators', icon: 'calc', desc: 'Monthly salary to annual, weekly, daily and hourly pay, with deductions.' };

export function mountSalary(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="sal-month">Monthly gross salary</label><input type="number" id="sal-month" value="100000" min="0" step="any"></div>
      <div><label for="sal-cur">Currency label</label><input id="sal-cur" value="Rs"></div>
    </div>
    <div class="row">
      <div><label for="sal-ded">Deductions % (tax etc.)</label><input type="number" id="sal-ded" value="0" min="0" max="99" step="any"></div>
      <div><label for="sal-hours">Hours per week</label><input type="number" id="sal-hours" value="40" min="1" step="any"></div>
      <div><label for="sal-days">Days per week</label><input type="number" id="sal-days" value="5" min="1" max="7" step="any"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="sal-run">Calculate</button>
      <button class="btn" id="sal-copy">Copy Result</button></div>
    <div id="sal-out" class="result-box plain" aria-live="polite">Result appears here.</div>`;
  const out = el.querySelector('#sal-out');
  function run() {
    try {
      const cur = el.querySelector('#sal-cur').value.trim() || 'Rs';
      const r = calcSalary(Number(el.querySelector('#sal-month').value), Number(el.querySelector('#sal-ded').value) || 0,
        Number(el.querySelector('#sal-hours').value), Number(el.querySelector('#sal-days').value));
      out.textContent = `Monthly net ${money(r.monthlyNet, cur)} · Annual gross ${money(r.annualGross, cur)} · Annual net ${money(r.annualNet, cur)} · Weekly net ${money(r.weeklyNet, cur)} · Daily net ${money(r.dailyNet, cur)} · Hourly net ${money(r.hourlyNet, cur)}`;
    } catch (e) { out.textContent = e.message; }
  }
  el.querySelector('#sal-run').addEventListener('click', run);
  el.querySelector('#sal-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- GST / Tax ---- */
export function calcTax(amount, ratePct, mode = 'add') {
  if (!(amount >= 0)) throw new Error('Enter a valid amount.');
  if (!(ratePct >= 0)) throw new Error('Tax rate cannot be negative.');
  if (mode === 'remove') {
    const base = amount / (1 + ratePct / 100);
    return { base, tax: amount - base, total: amount };
  }
  const tax = amount * ratePct / 100;
  return { base: amount, tax, total: amount + tax };
}

export const gstMeta = { id: 'gst-tax-calculator', name: 'GST and Tax Calculator', category: 'calculators', icon: 'percent', desc: 'Add tax to a price, or work out how much tax is already inside a price.' };

export function mountGST(el) {
  el.innerHTML = `
    <label for="gst-mode">What do you want?</label>
    <select id="gst-mode">
      <option value="add">Add tax to this amount</option>
      <option value="remove">This amount already includes tax — split it</option>
    </select>
    <div class="row">
      <div><label for="gst-amt">Amount</label><input type="number" id="gst-amt" value="10000" min="0" step="any"></div>
      <div><label for="gst-rate">Tax rate %</label><input type="number" id="gst-rate" value="18" min="0" step="any"></div>
      <div><label for="gst-cur">Currency label</label><input id="gst-cur" value="Rs"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="gst-run">Calculate</button>
      <button class="btn" id="gst-copy">Copy Result</button></div>
    <div id="gst-out" class="result-box plain" aria-live="polite">Result appears here.</div>
    <p class="muted">You enter the rate for your country/product — this tool never guesses a tax rate for you.</p>`;
  const out = el.querySelector('#gst-out');
  function run() {
    try {
      const cur = el.querySelector('#gst-cur').value.trim() || 'Rs';
      const r = calcTax(Number(el.querySelector('#gst-amt').value), Number(el.querySelector('#gst-rate').value), el.querySelector('#gst-mode').value);
      out.textContent = `Amount before tax ${money(r.base, cur)} · Tax ${money(r.tax, cur)} · Total with tax ${money(r.total, cur)}`;
    } catch (e) { out.textContent = e.message; }
  }
  el.querySelector('#gst-run').addEventListener('click', run);
  el.querySelector('#gst-mode').addEventListener('change', run);
  el.querySelector('#gst-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Profit & Loss ---- */
export function calcProfit(costPerUnit, sellPerUnit, qty = 1, otherCosts = 0) {
  if (!(costPerUnit >= 0) || !(sellPerUnit >= 0)) throw new Error('Prices cannot be negative.');
  if (!(qty > 0)) throw new Error('Quantity must be more than zero.');
  const revenue = sellPerUnit * qty;
  const totalCost = costPerUnit * qty + otherCosts;
  const profit = revenue - totalCost;
  return {
    revenue, totalCost, profit,
    profitPerUnit: profit / qty,
    marginPct: revenue === 0 ? 0 : (profit / revenue) * 100,
    markupPct: totalCost === 0 ? 0 : (profit / totalCost) * 100,
    isProfit: profit >= 0,
  };
}

export const profitMeta = { id: 'profit-loss-calculator', name: 'Profit and Loss Calculator', category: 'calculators', icon: 'calc', desc: 'Profit or loss, margin and markup on any sale, including extra costs.' };

export function mountProfit(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="pl-cost">Cost price (per unit)</label><input type="number" id="pl-cost" value="800" min="0" step="any"></div>
      <div><label for="pl-sell">Selling price (per unit)</label><input type="number" id="pl-sell" value="1000" min="0" step="any"></div>
    </div>
    <div class="row">
      <div><label for="pl-qty">Quantity</label><input type="number" id="pl-qty" value="10" min="1" step="any"></div>
      <div><label for="pl-other">Other costs (delivery, ads…)</label><input type="number" id="pl-other" value="0" min="0" step="any"></div>
      <div><label for="pl-cur">Currency label</label><input id="pl-cur" value="Rs"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pl-run">Calculate</button>
      <button class="btn" id="pl-copy">Copy Result</button></div>
    <div id="pl-out" class="result-box plain" aria-live="polite">Result appears here.</div>`;
  const out = el.querySelector('#pl-out');
  function run() {
    try {
      const cur = el.querySelector('#pl-cur').value.trim() || 'Rs';
      const r = calcProfit(Number(el.querySelector('#pl-cost').value), Number(el.querySelector('#pl-sell').value),
        Number(el.querySelector('#pl-qty').value), Number(el.querySelector('#pl-other').value) || 0);
      out.textContent = `${r.isProfit ? 'Profit' : 'Loss'} ${money(Math.abs(r.profit), cur)} (${money(r.profitPerUnit, cur)} per unit) · Revenue ${money(r.revenue, cur)} · Total cost ${money(r.totalCost, cur)} · Margin ${r.marginPct.toFixed(2)}% · Markup ${r.markupPct.toFixed(2)}%`;
    } catch (e) { out.textContent = e.message; }
  }
  el.querySelector('#pl-run').addEventListener('click', run);
  el.querySelector('#pl-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Currency (real free route: open.er-api.com, no key) ---- */
export const CURRENCIES = ['PKR', 'USD', 'EUR', 'GBP', 'INR', 'AED', 'SAR', 'CNY', 'JPY', 'CAD', 'AUD', 'CHF', 'TRY', 'BDT', 'QAR', 'KWD', 'MYR', 'SGD', 'ZAR', 'BRL'];

export function parseRatesResponse(data) {
  if (!data || data.result !== 'success' || !data.rates || typeof data.rates !== 'object') {
    throw new Error('The exchange-rate service did not return usable rates. Try again in a minute.');
  }
  return { rates: data.rates, updatedUtc: data.time_last_update_utc || '', base: data.base_code || 'USD' };
}

export function convertCurrency(amount, rates, from, to) {
  if (!(amount >= 0)) throw new Error('Enter a valid amount.');
  if (!(from in rates) || !(to in rates)) throw new Error('That currency is not in the latest rates list.');
  const rate = rates[to] / rates[from];
  return { converted: amount * rate, rate };
}

export const currencyMeta = { id: 'currency-converter', name: 'Currency Converter', category: 'calculators', icon: 'swap', desc: 'Real daily exchange rates (free open.er-api.com route, PKR included) — rate date always shown.' };

export function mountCurrency(el) {
  const opts = sel => CURRENCIES.map(c => `<option ${c === sel ? 'selected' : ''}>${c}</option>`).join('');
  el.innerHTML = `
    <div class="row">
      <div><label for="cur-amt">Amount</label><input type="number" id="cur-amt" value="100" min="0" step="any"></div>
      <div><label for="cur-from">From</label><select id="cur-from">${opts('USD')}</select></div>
      <div><label for="cur-to">To</label><select id="cur-to">${opts('PKR')}</select></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="cur-run">Convert with Latest Rates</button>
      <button class="btn" id="cur-swap">Swap</button>
      <button class="btn" id="cur-copy">Copy Result</button></div>
    <div id="cur-out" class="result-box plain" aria-live="polite">Press Convert — rates are fetched live from the free exchange-rate service.</div>
    <p class="muted">Rates by <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">ExchangeRate-API</a> (free, no account). Daily rates, not live trading prices — check the date shown with every result.</p>`;
  const out = el.querySelector('#cur-out');
  let cache = null;
  async function run() {
    const amount = Number(el.querySelector('#cur-amt').value);
    const from = el.querySelector('#cur-from').value;
    const to = el.querySelector('#cur-to').value;
    out.textContent = 'Fetching latest rates…';
    try {
      if (!cache) {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!res.ok) throw new Error('Rate service answered HTTP ' + res.status + '. Try again in a minute.');
        cache = parseRatesResponse(await res.json());
      }
      const r = convertCurrency(amount, cache.rates, from, to);
      out.textContent = `${amount.toLocaleString('en-US')} ${from} = ${r.converted.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${to} · 1 ${from} = ${r.rate.toLocaleString('en-US', { maximumFractionDigits: 6 })} ${to} · Rates updated: ${cache.updatedUtc}`;
    } catch (e) { out.textContent = e.message; }
  }
  el.querySelector('#cur-run').addEventListener('click', run);
  el.querySelector('#cur-swap').addEventListener('click', () => {
    const f = el.querySelector('#cur-from'); const t = el.querySelector('#cur-to');
    [f.value, t.value] = [t.value, f.value];
  });
  el.querySelector('#cur-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
}

/* ---- Time Zone ---- */
export const TIME_ZONES = [
  'Asia/Karachi', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Dhaka', 'Asia/Riyadh',
  'Asia/Singapore', 'Asia/Tokyo', 'Asia/Shanghai', 'Europe/London', 'Europe/Berlin',
  'Europe/Paris', 'America/New_York', 'America/Chicago', 'America/Denver',
  'America/Los_Angeles', 'America/Toronto', 'Australia/Sydney', 'Pacific/Auckland', 'UTC',
];

function zoneOffsetMs(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asUtc - date.getTime();
}

/** Interpret "YYYY-MM-DDTHH:mm" as wall-clock time in `timeZone`, return a Date. */
export function zonedTimeToUtc(local, timeZone) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(local || ''));
  if (!m) throw new Error('Pick a date and time first.');
  let guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  // Two passes settle DST boundaries.
  for (let i = 0; i < 2; i++) guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - zoneOffsetMs(new Date(guess), timeZone);
  return new Date(guess);
}

export function formatInZone(date, timeZone) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone, weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short',
  }).format(date);
}

export const timeZoneMeta = { id: 'time-zone-converter', name: 'Time Zone Converter', category: 'calculators', icon: 'clock', desc: 'Convert a date and time between world time zones, daylight saving handled by the browser.' };

export function mountTimeZone(el) {
  const opts = sel => TIME_ZONES.map(z => `<option ${z === sel ? 'selected' : ''}>${z}</option>`).join('');
  el.innerHTML = `
    <label for="tz-when">Date and time</label><input type="datetime-local" id="tz-when">
    <div class="row">
      <div><label for="tz-from">In this time zone</label><select id="tz-from">${opts('Asia/Karachi')}</select></div>
      <div><label for="tz-to">Convert to</label><select id="tz-to">${opts('Europe/London')}</select></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="tz-run">Convert</button>
      <button class="btn" id="tz-now">Use Current Time</button>
      <button class="btn" id="tz-copy">Copy Result</button></div>
    <div id="tz-out" class="result-box plain" aria-live="polite">Result appears here.</div>`;
  const out = el.querySelector('#tz-out');
  const when = el.querySelector('#tz-when');
  function setNow() {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    when.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }
  function run() {
    try {
      const from = el.querySelector('#tz-from').value;
      const to = el.querySelector('#tz-to').value;
      const date = zonedTimeToUtc(when.value, from);
      out.textContent = `${formatInZone(date, from)} (${from}) = ${formatInZone(date, to)} (${to})`;
    } catch (e) { out.textContent = e.message; }
  }
  el.querySelector('#tz-run').addEventListener('click', run);
  el.querySelector('#tz-now').addEventListener('click', () => { setNow(); run(); });
  el.querySelector('#tz-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  setNow(); run();
}
