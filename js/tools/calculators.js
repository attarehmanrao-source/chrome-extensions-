/* Tools 34 & Unit Converter — Percentage Calculator and Unit Converter. */
import { copyText } from '../ui.js';

/* ---- Percentage ---- */
export function percentOf(percent, value) { return (percent / 100) * value; }
export function whatPercent(part, whole) {
  if (whole === 0) throw new Error('The whole value cannot be zero.');
  return (part / whole) * 100;
}
export function percentChange(from, to) {
  if (from === 0) throw new Error('The starting value cannot be zero.');
  return ((to - from) / Math.abs(from)) * 100;
}
export function addPercent(value, percent) { return value * (1 + percent / 100); }

export const percentageMeta = {
  id: 'percentage-calculator', name: 'Percentage Calculator', category: 'calculators',
  icon: 'percent', desc: 'Find X% of Y, what percent one number is of another, and % change.',
};

export function mountPercentage(el) {
  el.innerHTML = `
    <label for="pc-mode">What do you want to calculate?</label>
    <select id="pc-mode">
      <option value="of">What is X% of Y?</option>
      <option value="what">X is what % of Y?</option>
      <option value="change">Percentage change from X to Y</option>
      <option value="add">Add / subtract X% to Y</option>
    </select>
    <div class="row">
      <div><label for="pc-x">X</label><input type="number" id="pc-x" value="20" step="any"></div>
      <div><label for="pc-y">Y</label><input type="number" id="pc-y" value="250" step="any"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pc-run">Calculate</button>
      <button class="btn" id="pc-copy">Copy Result</button></div>
    <div id="pc-out" class="result-box plain" aria-live="polite">Result appears here.</div>`;
  const out = el.querySelector('#pc-out');
  function fmt(n) { return Number.isInteger(n) ? String(n) : n.toFixed(4).replace(/\.?0+$/, ''); }
  function run() {
    const x = Number(el.querySelector('#pc-x').value);
    const y = Number(el.querySelector('#pc-y').value);
    const mode = el.querySelector('#pc-mode').value;
    if (!Number.isFinite(x) || !Number.isFinite(y)) { out.textContent = 'Enter two valid numbers.'; return; }
    try {
      if (mode === 'of') out.textContent = `${fmt(x)}% of ${fmt(y)} = ${fmt(percentOf(x, y))}`;
      else if (mode === 'what') out.textContent = `${fmt(x)} is ${fmt(whatPercent(x, y))}% of ${fmt(y)}`;
      else if (mode === 'change') out.textContent = `Change from ${fmt(x)} to ${fmt(y)} = ${fmt(percentChange(x, y))}%`;
      else out.textContent = `${fmt(y)} ${x >= 0 ? '+' : ''}${fmt(x)}% = ${fmt(addPercent(y, x))}`;
    } catch (e) { out.textContent = e.message; }
  }
  el.querySelector('#pc-run').addEventListener('click', run);
  el.querySelector('#pc-mode').addEventListener('change', run);
  el.querySelector('#pc-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  run();
}

/* ---- Unit conversion ---- */
export const UNIT_CATEGORIES = {
  length: { base: 'm', units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 } },
  weight: { base: 'kg', units: { mg: 0.000001, g: 0.001, kg: 1, t: 1000, oz: 0.028349523125, lb: 0.45359237 } },
  volume: { base: 'L', units: { mL: 0.001, L: 1, 'm³': 1000, tsp: 0.00492892159375, tbsp: 0.01478676478125, 'fl oz': 0.0295735295625, cup: 0.2365882365, pt: 0.473176473, qt: 0.946352946, gal: 3.785411784 } },
};
export const TEMP_UNITS = ['°C', '°F', 'K'];

export function convertUnits(category, value, from, to) {
  if (category === 'temperature') return convertTemperature(value, from, to);
  const cat = UNIT_CATEGORIES[category];
  if (!cat) throw new Error('Unknown category: ' + category);
  if (!(from in cat.units) || !(to in cat.units)) throw new Error('Unknown unit.');
  return (value * cat.units[from]) / cat.units[to];
}
export function convertTemperature(value, from, to) {
  let c;
  if (from === '°C') c = value;
  else if (from === '°F') c = (value - 32) * 5 / 9;
  else if (from === 'K') c = value - 273.15;
  else throw new Error('Unknown temperature unit.');
  if (to === '°C') return c;
  if (to === '°F') return c * 9 / 5 + 32;
  if (to === 'K') return c + 273.15;
  throw new Error('Unknown temperature unit.');
}

export const unitConverterMeta = {
  id: 'unit-converter', name: 'Unit Converter', category: 'calculators',
  icon: 'swap', desc: 'Convert length, weight, volume and temperature instantly.',
};

export function mountUnitConverter(el) {
  el.innerHTML = `
    <label for="uc-cat">Category</label>
    <select id="uc-cat">
      <option value="length">Length</option>
      <option value="weight">Weight</option>
      <option value="volume">Volume</option>
      <option value="temperature">Temperature</option>
    </select>
    <div class="row">
      <div><label for="uc-val">Value</label><input type="number" id="uc-val" value="1" step="any"></div>
      <div><label for="uc-from">From</label><select id="uc-from"></select></div>
      <div><label for="uc-to">To</label><select id="uc-to"></select></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="uc-run">Convert</button>
      <button class="btn" id="uc-swap">Swap Units</button>
      <button class="btn" id="uc-copy">Copy Result</button></div>
    <div id="uc-out" class="result-box plain" aria-live="polite">Result appears here.</div>
    <p class="muted">All conversions use exact standard factors — no internet needed.</p>`;
  const catEl = el.querySelector('#uc-cat');
  const fromEl = el.querySelector('#uc-from');
  const toEl = el.querySelector('#uc-to');
  const out = el.querySelector('#uc-out');
  function fillUnits() {
    const cat = catEl.value;
    const units = cat === 'temperature' ? TEMP_UNITS : Object.keys(UNIT_CATEGORIES[cat].units);
    fromEl.innerHTML = units.map(u => `<option>${u}</option>`).join('');
    toEl.innerHTML = units.map(u => `<option>${u}</option>`).join('');
    toEl.selectedIndex = Math.min(1, units.length - 1);
  }
  function fmt(n) { return Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-6 && n !== 0) ? n.toExponential(6) : String(Math.round(n * 1e10) / 1e10); }
  function run() {
    const v = Number(el.querySelector('#uc-val').value);
    if (!Number.isFinite(v)) { out.textContent = 'Enter a valid number.'; return; }
    try {
      const r = convertUnits(catEl.value, v, fromEl.value, toEl.value);
      out.textContent = `${fmt(v)} ${fromEl.value} = ${fmt(r)} ${toEl.value}`;
    } catch (e) { out.textContent = e.message; }
  }
  catEl.addEventListener('change', () => { fillUnits(); run(); });
  [fromEl, toEl].forEach(s => s.addEventListener('change', run));
  el.querySelector('#uc-val').addEventListener('input', run);
  el.querySelector('#uc-run').addEventListener('click', run);
  el.querySelector('#uc-swap').addEventListener('click', () => { const t = fromEl.value; fromEl.value = toEl.value; toEl.value = t; run(); });
  el.querySelector('#uc-copy').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  fillUnits(); run();
}
