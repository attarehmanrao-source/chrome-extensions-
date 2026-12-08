/* Tools 5 & 6 — Password Generator and Password Strength Checker. */
import { copyText, toast } from '../ui.js';

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
};

/** Generate a password. `random` is injectable for tests (defaults to crypto). */
export function generatePassword({ length = 16, lower = true, upper = true, digits = true, symbols = true } = {}, random) {
  const pools = [];
  if (lower) pools.push(SETS.lower);
  if (upper) pools.push(SETS.upper);
  if (digits) pools.push(SETS.digits);
  if (symbols) pools.push(SETS.symbols);
  if (pools.length === 0) throw new Error('Choose at least one character set.');
  if (length < 4 || length > 128) throw new Error('Length must be between 4 and 128.');
  const all = pools.join('');
  const rand = random || ((n) => {
    const buf = new Uint32Array(n);
    crypto.getRandomValues(buf);
    return Array.from(buf, v => v / 4294967296);
  });
  const r = rand(length);
  // Guarantee at least one character from each selected set.
  const out = pools.map((p, i) => p[Math.floor(r[i] * p.length)]);
  for (let i = out.length; i < length; i++) out.push(all[Math.floor(r[i] * all.length)]);
  // Fisher–Yates shuffle using the same stream.
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand(1)[0] * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join('');
}

/** Entropy-based strength analysis. Returns bits, label and honest advice. */
export function checkStrength(password) {
  if (!password) return { bits: 0, label: 'Empty', score: 0, advice: 'Enter a password to check it.' };
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 33;
  const bits = Math.round(password.length * Math.log2(pool || 1));
  let label, score, advice;
  if (bits < 28) { label = 'Very weak'; score = 1; advice = 'Too short or too predictable — use at least 12 characters with mixed types.'; }
  else if (bits < 36) { label = 'Weak'; score = 2; advice = 'Add length and mix upper/lowercase, numbers and symbols.'; }
  else if (bits < 60) { label = 'Fair'; score = 3; advice = 'Decent, but longer is safer — aim for 16+ characters.'; }
  else if (bits < 80) { label = 'Strong'; score = 4; advice = 'Good password. Keep it unique to this account.'; }
  else { label = 'Very strong'; score = 5; advice = 'Excellent. Store it in a password manager and never reuse it.'; }
  return { bits, label, score, advice, length: password.length, pool };
}

export const passwordGeneratorMeta = {
  id: 'password-generator', name: 'Password Generator', category: 'developer',
  icon: 'key', desc: 'Create strong random passwords with the character sets you choose.',
};

export const passwordStrengthMeta = {
  id: 'password-strength', name: 'Password Strength Checker', category: 'developer',
  icon: 'shield', desc: 'Honest entropy-based strength rating — nothing is uploaded.',
};

export function mountGenerator(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="pw-len">Length: <span id="pw-len-val">16</span></label>
        <input type="range" id="pw-len" min="4" max="64" value="16"></div>
      <div><label>Character sets</label>
        <div class="check-row"><input type="checkbox" id="pw-lower" checked><label for="pw-lower" style="margin:0">Lowercase (a–z)</label></div>
        <div class="check-row"><input type="checkbox" id="pw-upper" checked><label for="pw-upper" style="margin:0">Uppercase (A–Z)</label></div>
        <div class="check-row"><input type="checkbox" id="pw-digits" checked><label for="pw-digits" style="margin:0">Numbers (0–9)</label></div>
        <div class="check-row"><input type="checkbox" id="pw-symbols" checked><label for="pw-symbols" style="margin:0">Symbols (!@#…)</label></div>
      </div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pw-gen">Generate Password</button>
      <button class="btn" id="pw-copy">Copy</button></div>
    <div id="pw-out" class="result-box pw-out" aria-live="polite"></div>
    <p class="muted">Passwords are generated locally with your browser's secure random generator and never leave your device.</p>`;
  const lenEl = el.querySelector('#pw-len');
  const outEl = el.querySelector('#pw-out');
  function gen() {
    try {
      outEl.textContent = generatePassword({
        length: Number(lenEl.value),
        lower: el.querySelector('#pw-lower').checked,
        upper: el.querySelector('#pw-upper').checked,
        digits: el.querySelector('#pw-digits').checked,
        symbols: el.querySelector('#pw-symbols').checked,
      });
    } catch (e) { toast(e.message); }
  }
  lenEl.addEventListener('input', () => { el.querySelector('#pw-len-val').textContent = lenEl.value; gen(); });
  el.querySelectorAll('input[type="checkbox"]').forEach(c => c.addEventListener('change', gen));
  el.querySelector('#pw-gen').addEventListener('click', gen);
  el.querySelector('#pw-copy').addEventListener('click', e => copyText(outEl.textContent, e.currentTarget));
  gen();
}

export function mountStrength(el) {
  el.innerHTML = `
    <label for="pw-check">Password to check <span class="hint">— checked locally, never sent anywhere</span></label>
    <input type="password" id="pw-check" placeholder="Type a password…" autocomplete="off">
    <div class="check-row"><input type="checkbox" id="pw-show"><label for="pw-show" style="margin:0">Show password</label></div>
    <div class="stat-grid">
      <div class="stat"><b id="st-label">—</b><span>Strength</span></div>
      <div class="stat"><b id="st-bits">0</b><span>Entropy (bits)</span></div>
      <div class="stat"><b id="st-len">0</b><span>Characters</span></div>
    </div>
    <meter id="st-meter" min="0" max="5" value="0"></meter>
    <div id="st-advice" class="result-box plain"></div>`;
  const input = el.querySelector('#pw-check');
  function update() {
    const r = checkStrength(input.value);
    el.querySelector('#st-label').textContent = r.label;
    el.querySelector('#st-bits').textContent = String(r.bits);
    el.querySelector('#st-len').textContent = String(r.length || 0);
    el.querySelector('#st-meter').value = String(r.score);
    el.querySelector('#st-advice').textContent = r.advice;
  }
  input.addEventListener('input', update);
  el.querySelector('#pw-show').addEventListener('change', e => { input.type = e.target.checked ? 'text' : 'password'; });
  update();
}
