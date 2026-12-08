/* Tools 68 & 69 — Colour Picker and CSS Gradient Generator. */
import { copyText } from '../ui.js';

export function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error('Enter a valid 6-digit HEX colour, e.g. #10b981.');
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
export function rgbToHex(r, g, b) {
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: Math.round(h * 60), s: Math.round(s * 100), l: Math.round(l * 100) };
}
export function hslString({ h, s, l }) { return `hsl(${h}, ${s}%, ${l}%)`; }
export function rgbString({ r, g, b }) { return `rgb(${r}, ${g}, ${b})`; }

export function buildGradient({ type = 'linear', angle = 135, colors, stops }) {
  if (!colors || colors.length < 2) throw new Error('A gradient needs at least two colours.');
  const parts = colors.map((c, i) => stops && stops[i] !== undefined ? `${c} ${stops[i]}%` : c);
  if (type === 'radial') return `radial-gradient(circle, ${parts.join(', ')})`;
  return `linear-gradient(${angle}deg, ${parts.join(', ')})`;
}

export const colorPickerMeta = {
  id: 'color-picker', name: 'Colour Picker', category: 'developer',
  icon: 'palette', desc: 'Pick a colour and copy its HEX, RGB or HSL value.',
};
export const gradientMeta = {
  id: 'gradient-generator', name: 'CSS Gradient Generator', category: 'developer',
  icon: 'gradient', desc: 'Build smooth CSS gradients with a live preview.',
};

export function mountColorPicker(el) {
  el.innerHTML = `
    <label for="cp-pick">Pick a colour</label>
    <input type="color" id="cp-pick" value="#10b981">
    <div class="row">
      <div><label for="cp-hex">HEX</label><input id="cp-hex" value="#10b981" spellcheck="false"></div>
      <div><label>RGB</label><input id="cp-rgb" readonly></div>
      <div><label>HSL</label><input id="cp-hsl" readonly></div>
    </div>
    <div class="btn-row">
      <button class="btn" data-copy="hex">Copy HEX</button>
      <button class="btn" data-copy="rgb">Copy RGB</button>
      <button class="btn" data-copy="hsl">Copy HSL</button>
    </div>
    <div id="cp-preview" class="grad-preview" style="height:80px"></div>
    <h3>Recent colours</h3>
    <div id="cp-recent" class="swatches"></div>
    <p class="muted">Recent colours are saved only in this browser.</p>`;
  const pick = el.querySelector('#cp-pick');
  const hexEl = el.querySelector('#cp-hex');
  const rgbEl = el.querySelector('#cp-rgb');
  const hslEl = el.querySelector('#cp-hsl');
  const preview = el.querySelector('#cp-preview');
  const recentEl = el.querySelector('#cp-recent');
  let recents = [];
  try { recents = JSON.parse(localStorage.getItem('nexora:recent-colors') || '[]'); } catch { recents = []; }
  function renderRecents() {
    recentEl.innerHTML = recents.length ? '' : '<span class="muted">No recent colours yet.</span>';
    recents.forEach(c => {
      const s = document.createElement('button');
      s.className = 'swatch'; s.style.background = c; s.title = c;
      s.setAttribute('aria-label', 'Use colour ' + c);
      s.addEventListener('click', () => update(c, false));
      recentEl.appendChild(s);
    });
  }
  function update(hex, save = true) {
    let h = hex.trim();
    if (!h.startsWith('#')) h = '#' + h;
    try {
      const rgb = hexToRgb(h);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      pick.value = h.toLowerCase();
      hexEl.value = h.toLowerCase();
      rgbEl.value = rgbString(rgb);
      hslEl.value = hslString(hsl);
      preview.style.background = h;
      if (save) {
        recents = [h.toLowerCase(), ...recents.filter(x => x !== h.toLowerCase())].slice(0, 12);
        try { localStorage.setItem('nexora:recent-colors', JSON.stringify(recents)); } catch { /* ignore */ }
        renderRecents();
      }
    } catch { /* invalid hex typed — wait for a valid value */ }
  }
  pick.addEventListener('input', () => update(pick.value));
  hexEl.addEventListener('input', () => update(hexEl.value));
  el.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const v = b.dataset.copy === 'hex' ? hexEl.value : b.dataset.copy === 'rgb' ? rgbEl.value : hslEl.value;
    copyText(v, b);
  }));
  renderRecents(); update('#10b981', false);
}

export function mountGradient(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="gr-c1">Colour 1</label><input type="color" id="gr-c1" value="#10b981"></div>
      <div><label for="gr-c2">Colour 2</label><input type="color" id="gr-c2" value="#d4af37"></div>
      <div><label for="gr-c3">Colour 3 (optional)</label><input type="color" id="gr-c3" value="#0b3d2e"></div>
    </div>
    <div class="check-row"><input type="checkbox" id="gr-use3"><label for="gr-use3" style="margin:0">Use third colour</label></div>
    <div class="row">
      <div><label for="gr-angle">Angle: <span id="gr-angle-val">135°</span></label>
        <input type="range" id="gr-angle" min="0" max="360" value="135"></div>
      <div><label for="gr-type">Type</label>
        <select id="gr-type"><option value="linear">Linear</option><option value="radial">Radial</option></select></div>
    </div>
    <div id="gr-preview" class="grad-preview"></div>
    <label for="gr-css">CSS</label>
    <textarea id="gr-css" rows="2" readonly></textarea>
    <div class="btn-row"><button class="btn primary" id="gr-copy">Copy CSS</button></div>`;
  const c1 = el.querySelector('#gr-c1'), c2 = el.querySelector('#gr-c2'), c3 = el.querySelector('#gr-c3');
  const use3 = el.querySelector('#gr-use3'), angle = el.querySelector('#gr-angle');
  const preview = el.querySelector('#gr-preview'), cssEl = el.querySelector('#gr-css');
  function update() {
    el.querySelector('#gr-angle-val').textContent = angle.value + '°';
    const colors = use3.checked ? [c1.value, c2.value, c3.value] : [c1.value, c2.value];
    const css = buildGradient({ type: el.querySelector('#gr-type').value, angle: Number(angle.value), colors });
    preview.style.background = css;
    cssEl.value = `background: ${css};`;
  }
  [c1, c2, c3, angle].forEach(i => i.addEventListener('input', update));
  use3.addEventListener('change', update);
  el.querySelector('#gr-type').addEventListener('change', update);
  el.querySelector('#gr-copy').addEventListener('click', e => copyText(cssEl.value, e.currentTarget));
  update();
}
