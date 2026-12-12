/* Night 6 calculators: EMI, compound interest, discount, split bill,
 * grade, GPA and a safe scientific calculator (own parser, never eval). */
import { copyText } from '../ui.js';
import { money } from './business.js';

const num = (el, id) => Number(el.querySelector(id).value);
function simpleCalc(el, html, run) {
  el.innerHTML = html + `
    <div class="btn-row"><button class="btn primary" data-run>Calculate</button>
    <button class="btn" data-copy>Copy Result</button></div>
    <div class="result-box plain" data-out aria-live="polite">Result appears here.</div>`;
  const out = el.querySelector('[data-out]');
  const go = () => { try { out.textContent = run(el); } catch (e) { out.textContent = e.message; } };
  el.querySelector('[data-run]').addEventListener('click', go);
  el.querySelector('[data-copy]').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
  go();
}
const curField = id => `<div><label for="${id}">Currency label</label><input id="${id}" value="Rs"></div>`;
const cur = (el, id) => el.querySelector(id).value.trim() || 'Rs';

/* ---- Loan EMI ---- */
export function calcEMI(principal, annualRatePct, months) {
  if (!(principal > 0)) throw new Error('Loan amount must be more than zero.');
  if (!(annualRatePct >= 0)) throw new Error('Interest rate cannot be negative.');
  if (!Number.isInteger(months) || months <= 0) throw new Error('Months must be a whole number above zero.');
  const r = annualRatePct / 1200;
  const emi = r === 0 ? principal / months : principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
  const total = emi * months;
  return { emi, total, interest: total - principal };
}
export const emiMeta = { id: 'loan-emi-calculator', name: 'Loan EMI Calculator', category: 'calculators', icon: 'calc', desc: 'Monthly instalment, total payable and total interest for any loan.' };
export function mountEMI(el) {
  simpleCalc(el, `<div class="row">
    <div><label for="emi-p">Loan amount</label><input type="number" id="emi-p" value="500000" min="0" step="any"></div>
    <div><label for="emi-r">Annual interest rate %</label><input type="number" id="emi-r" value="12" min="0" step="any"></div>
    <div><label for="emi-m">Months</label><input type="number" id="emi-m" value="24" min="1" step="1"></div>
    ${curField('emi-cur')}</div>
    <p class="muted">Standard reducing-balance EMI formula. Your bank may add fees or use its own schedule.</p>`,
  e => { const c = cur(e, '#emi-cur'); const r = calcEMI(num(e, '#emi-p'), num(e, '#emi-r'), num(e, '#emi-m'));
    return `Monthly instalment ${money(r.emi, c)} · Total payable ${money(r.total, c)} · Total interest ${money(r.interest, c)}`; });
}

/* ---- Compound interest ---- */
export function calcCompound(principal, annualRatePct, years, perYear = 12, monthlyAdd = 0) {
  if (!(principal >= 0)) throw new Error('Starting amount cannot be negative.');
  if (!(annualRatePct >= 0)) throw new Error('Rate cannot be negative.');
  if (!(years > 0)) throw new Error('Years must be more than zero.');
  if (![1, 2, 4, 12, 365].includes(perYear)) throw new Error('Choose yearly, half-yearly, quarterly, monthly or daily compounding.');
  if (!(monthlyAdd >= 0)) throw new Error('Monthly addition cannot be negative.');
  const periods = Math.round(years * perYear);
  const rate = annualRatePct / 100 / perYear;
  // Monthly additions are applied once per month, pro-rated into each period.
  const addPerPeriod = monthlyAdd * 12 / perYear;
  let balance = principal;
  for (let i = 0; i < periods; i++) balance = balance * (1 + rate) + addPerPeriod;
  const contributed = principal + monthlyAdd * 12 * years;
  return { balance, contributed, interest: balance - contributed };
}
export const compoundMeta = { id: 'compound-interest-calculator', name: 'Compound Interest Calculator', category: 'calculators', icon: 'calc', desc: 'See savings grow with compound interest and optional monthly additions.' };
export function mountCompound(el) {
  simpleCalc(el, `<div class="row">
    <div><label for="ci-p">Starting amount</label><input type="number" id="ci-p" value="100000" min="0" step="any"></div>
    <div><label for="ci-r">Annual rate %</label><input type="number" id="ci-r" value="10" min="0" step="any"></div>
    <div><label for="ci-y">Years</label><input type="number" id="ci-y" value="5" min="0" step="any"></div></div>
    <div class="row">
    <div><label for="ci-f">Compounding</label><select id="ci-f"><option value="1">Yearly</option><option value="2">Half-yearly</option><option value="4">Quarterly</option><option value="12" selected>Monthly</option><option value="365">Daily</option></select></div>
    <div><label for="ci-add">Add every month</label><input type="number" id="ci-add" value="0" min="0" step="any"></div>
    ${curField('ci-cur')}</div>`,
  e => { const c = cur(e, '#ci-cur'); const r = calcCompound(num(e, '#ci-p'), num(e, '#ci-r'), num(e, '#ci-y'), num(e, '#ci-f'), num(e, '#ci-add'));
    return `Final balance ${money(r.balance, c)} · You put in ${money(r.contributed, c)} · Interest earned ${money(r.interest, c)}`; });
}

/* ---- Discount ---- */
export function calcDiscount(price, discountPct, extraPct = 0) {
  if (!(price >= 0)) throw new Error('Price cannot be negative.');
  for (const p of [discountPct, extraPct]) if (!(p >= 0 && p <= 100)) throw new Error('Discount must be between 0 and 100%.');
  const afterFirst = price * (1 - discountPct / 100);
  const final = afterFirst * (1 - extraPct / 100);
  return { final, saved: price - final, effectivePct: price === 0 ? 0 : (price - final) / price * 100 };
}
export const discountMeta = { id: 'discount-calculator', name: 'Discount Calculator', category: 'calculators', icon: 'percent', desc: 'Price after one or two stacked discounts, and exactly how much you save.' };
export function mountDiscount(el) {
  simpleCalc(el, `<div class="row">
    <div><label for="dc-p">Original price</label><input type="number" id="dc-p" value="2500" min="0" step="any"></div>
    <div><label for="dc-d">Discount %</label><input type="number" id="dc-d" value="20" min="0" max="100" step="any"></div>
    <div><label for="dc-x">Extra discount % (optional)</label><input type="number" id="dc-x" value="0" min="0" max="100" step="any"></div>
    ${curField('dc-cur')}</div>`,
  e => { const c = cur(e, '#dc-cur'); const r = calcDiscount(num(e, '#dc-p'), num(e, '#dc-d'), num(e, '#dc-x'));
    return `You pay ${money(r.final, c)} · You save ${money(r.saved, c)} · Effective discount ${r.effectivePct.toFixed(2)}%`; });
}

/* ---- Split bill ---- */
export function calcSplitBill(total, people, tipPct = 0) {
  if (!(total >= 0)) throw new Error('Bill total cannot be negative.');
  if (!Number.isInteger(people) || people <= 0) throw new Error('People must be a whole number above zero.');
  if (!(tipPct >= 0)) throw new Error('Tip cannot be negative.');
  const tip = total * tipPct / 100;
  const grand = total + tip;
  return { tip, grand, perPerson: grand / people };
}
export const splitBillMeta = { id: 'split-bill-calculator', name: 'Split Bill Calculator', category: 'calculators', icon: 'calc', desc: 'Split a bill and tip fairly between any number of people.' };
export function mountSplitBill(el) {
  simpleCalc(el, `<div class="row">
    <div><label for="sb-t">Bill total</label><input type="number" id="sb-t" value="3000" min="0" step="any"></div>
    <div><label for="sb-p">People</label><input type="number" id="sb-p" value="4" min="1" step="1"></div>
    <div><label for="sb-tip">Tip %</label><input type="number" id="sb-tip" value="10" min="0" step="any"></div>
    ${curField('sb-cur')}</div>`,
  e => { const c = cur(e, '#sb-cur'); const r = calcSplitBill(num(e, '#sb-t'), num(e, '#sb-p'), num(e, '#sb-tip'));
    return `Each person pays ${money(r.perPerson, c)} · Tip ${money(r.tip, c)} · Grand total ${money(r.grand, c)}`; });
}

/* ---- Grade ---- */
export function calcGrade(obtained, total) {
  if (!(total > 0)) throw new Error('Total marks must be more than zero.');
  if (!(obtained >= 0) || obtained > total) throw new Error('Obtained marks must be between 0 and the total.');
  const pct = obtained / total * 100;
  const letter = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : pct >= 40 ? 'E' : 'F';
  return { pct, letter, passed: pct >= 40 };
}
export const gradeMeta = { id: 'grade-calculator', name: 'Grade Calculator', category: 'calculators', icon: 'percent', desc: 'Percentage and letter grade from obtained and total marks.' };
export function mountGrade(el) {
  simpleCalc(el, `<div class="row">
    <div><label for="gr-o">Marks obtained</label><input type="number" id="gr-o" value="425" min="0" step="any"></div>
    <div><label for="gr-t">Total marks</label><input type="number" id="gr-t" value="500" min="0" step="any"></div></div>
    <p class="muted">Letter bands: A+ 90+, A 80+, B 70+, C 60+, D 50+, E 40+, below that F. Your board may use different bands.</p>`,
  e => { const r = calcGrade(num(e, '#gr-o'), num(e, '#gr-t'));
    return `${r.pct.toFixed(2)}% · Grade ${r.letter} · ${r.passed ? 'Pass' : 'Below 40% — fail in most boards'}`; });
}

/* ---- GPA ---- */
export const GRADE_POINTS = { 'A+': 4.0, A: 4.0, 'A-': 3.7, 'B+': 3.3, B: 3.0, 'B-': 2.7, 'C+': 2.3, C: 2.0, 'C-': 1.7, 'D+': 1.3, D: 1.0, F: 0 };
export function parseGpaLines(text) {
  const rows = [];
  for (const raw of String(text).split('\n')) {
    const line = raw.trim(); if (!line) continue;
    const parts = line.split(/[|,\t]/).map(s => s.trim());
    if (parts.length < 2) throw new Error(`Line "${line}" needs a grade and credit hours, like: Maths | A | 3`);
    const credits = Number(parts[parts.length - 1]);
    const grade = parts[parts.length - 2].toUpperCase();
    const subject = parts.slice(0, -2).join(' ') || 'Subject';
    if (!(grade in GRADE_POINTS)) throw new Error(`Unknown grade "${grade}". Use A+, A, A-, B+, B, B-, C+, C, C-, D+, D or F.`);
    if (!(credits > 0)) throw new Error(`Credit hours must be above zero in line "${line}".`);
    rows.push({ subject, grade, credits, points: GRADE_POINTS[grade] });
  }
  if (!rows.length) throw new Error('Add at least one subject line.');
  return rows;
}
export function calcGPA(rows) {
  const credits = rows.reduce((s, r) => s + r.credits, 0);
  const weighted = rows.reduce((s, r) => s + r.points * r.credits, 0);
  return { gpa: weighted / credits, credits, subjects: rows.length };
}
export const gpaMeta = { id: 'gpa-calculator', name: 'GPA Calculator', category: 'calculators', icon: 'calc', desc: 'GPA from subjects, letter grades and credit hours (4.0 scale).' };
export function mountGPA(el) {
  simpleCalc(el, `<label for="gpa-in">One subject per line: Subject | Grade | Credit hours</label>
    <textarea id="gpa-in" rows="5">Maths | A | 3
English | B+ | 3
Physics | A- | 4</textarea>
    <p class="muted">Standard 4.0 scale (A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0). Your university may differ.</p>`,
  e => { const r = calcGPA(parseGpaLines(e.querySelector('#gpa-in').value));
    return `GPA ${r.gpa.toFixed(2)} / 4.00 · ${r.subjects} subjects · ${r.credits} credit hours`; });
}

/* ---- Scientific calculator: recursive-descent parser, never eval ---- */
const SCI_FUNCS = {
  sin: x => Math.sin(x * Math.PI / 180), cos: x => Math.cos(x * Math.PI / 180),
  tan: x => Math.tan(x * Math.PI / 180),
  asin: x => Math.asin(x) * 180 / Math.PI, acos: x => Math.acos(x) * 180 / Math.PI,
  atan: x => Math.atan(x) * 180 / Math.PI,
  sqrt: Math.sqrt, abs: Math.abs, log: Math.log10, ln: Math.log,
  exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round,
};
export function evaluateExpression(expr) {
  const s = String(expr).trim().toLowerCase().replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!s) throw new Error('Type an expression, for example 2*(3+4)^2 or sqrt(144).');
  if (s.length > 200) throw new Error('Expression is too long.');
  let i = 0;
  const peek = () => s[i] || '';
  const skip = () => { while (s[i] === ' ') i++; };
  function parseExpr() {
    let v = parseTerm();
    for (;;) { skip(); if (peek() === '+') { i++; v += parseTerm(); } else if (peek() === '-') { i++; v -= parseTerm(); } else return v; }
  }
  function parseTerm() {
    let v = parsePower();
    for (;;) {
      skip();
      if (peek() === '*') { i++; v *= parsePower(); }
      else if (peek() === '/') { i++; const d = parsePower(); if (d === 0) throw new Error('Division by zero.'); v /= d; }
      else if (peek() === '%') { i++; const d = parsePower(); if (d === 0) throw new Error('Division by zero.'); v %= d; }
      else return v;
    }
  }
  function parsePower() {
    const base = parseUnary();
    skip();
    if (peek() === '^') { i++; return Math.pow(base, parsePower()); }
    return base;
  }
  function parseUnary() {
    skip();
    if (peek() === '-') { i++; return -parseUnary(); }
    if (peek() === '+') { i++; return parseUnary(); }
    let v = parseAtom();
    skip();
    if (peek() === '!') { i++; v = factorial(v); }
    return v;
  }
  function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('Factorial needs a whole number from 0 to 170.');
    let r = 1; for (let k = 2; k <= n; k++) r *= k; return r;
  }
  function parseAtom() {
    skip();
    if (peek() === '(') { i++; const v = parseExpr(); skip(); if (peek() !== ')') throw new Error('Missing closing bracket ).'); i++; return v; }
    const numMatch = /^[0-9]*\.?[0-9]+/.exec(s.slice(i));
    if (numMatch) { i += numMatch[0].length; return Number(numMatch[0]); }
    const word = /^[a-z]+/.exec(s.slice(i));
    if (word) {
      const name = word[0]; i += name.length;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (name in SCI_FUNCS) {
        skip(); if (peek() !== '(') throw new Error(`${name} needs brackets, like ${name}(30).`);
        i++; const arg = parseExpr(); skip();
        if (peek() !== ')') throw new Error('Missing closing bracket ).');
        i++; return SCI_FUNCS[name](arg);
      }
      throw new Error(`Unknown name "${name}". Use pi, e, sin, cos, tan, sqrt, log, ln, abs.`);
    }
    throw new Error(`Unexpected character "${peek() || 'end'}" in the expression.`);
  }
  const value = parseExpr();
  skip();
  if (i < s.length) throw new Error(`Unexpected "${s.slice(i)}" at the end of the expression.`);
  if (!Number.isFinite(value)) throw new Error('That calculation has no finite answer (check sqrt/log inputs).');
  return value;
}
export const scientificMeta = { id: 'scientific-calculator', name: 'Scientific Calculator', category: 'calculators', icon: 'calc', desc: 'Safe expression calculator: brackets, powers, roots, trig (degrees), log, factorial — parsed locally, never eval.' };
export function mountScientific(el) {
  simpleCalc(el, `<label for="sci-in">Expression</label>
    <input id="sci-in" value="2*(3+4)^2 + sqrt(144)">
    <p class="muted">Try sin(30), log(1000), 5!, pi*10^2, 17%5. Trig uses degrees. Operators: + - * / % ^ and brackets.</p>`,
  e => { const v = evaluateExpression(e.querySelector('#sci-in').value);
    return `= ${Number(v.toPrecision(12)).toLocaleString('en-US', { maximumFractionDigits: 10 })}`; });
  el.querySelector('#sci-in').addEventListener('keydown', ev => {
    if (ev.key === 'Enter') el.querySelector('[data-run]').click();
  });
}
