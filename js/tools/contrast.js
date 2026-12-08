/* Tool 85 — Colour Contrast Checker (WCAG 2.x ratios, pure local logic). */
import { hexToRgb } from './color-tools.js';
import { copyText, esc } from '../ui.js';

/** Pure: relative luminance of an sRGB colour (WCAG formula). */
export function relativeLuminance({ r, g, b }) {
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Pure: WCAG contrast ratio between two hex colours (1–21). */
export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pure: AA/AAA verdicts for normal and large text. */
export function wcagVerdict(ratio) {
  return {
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
  };
}

export const contrastMeta = {
  id: 'contrast-checker', name: 'Color Contrast Checker', category: 'text',
  icon: 'eye', desc: 'Check text contrast against WCAG AA and AAA for normal and large text.',
};

export function mountContrast(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="cc-fg">Text colour</label><input type="color" id="cc-fg" value="#111111">
        <input id="cc-fg-hex" value="#111111" style="margin-top:8px" aria-label="Text colour hex value"></div>
      <div><label for="cc-bg">Background colour</label><input type="color" id="cc-bg" value="#ffffff">
        <input id="cc-bg-hex" value="#ffffff" style="margin-top:8px" aria-label="Background colour hex value"></div>
    </div>
    <div class="btn-row">
      <button class="btn" id="cc-swap">Swap Colours</button>
      <button class="btn" id="cc-copy">Copy Ratio</button>
    </div>
    <div id="cc-result"></div>
    <p class="muted">WCAG 2.x: normal text needs 4.5:1 for AA and 7:1 for AAA; large text (18pt+ or 14pt bold+) needs 3:1 for AA and 4.5:1 for AAA.</p>`;
  const fg = el.querySelector('#cc-fg');
  const bg = el.querySelector('#cc-bg');
  const fgHex = el.querySelector('#cc-fg-hex');
  const bgHex = el.querySelector('#cc-bg-hex');
  const result = el.querySelector('#cc-result');

  function render() {
    let ratio;
    try { ratio = contrastRatio(fgHex.value.trim(), bgHex.value.trim()); }
    catch { result.innerHTML = '<div class="result-box error-box">Enter valid hex colours, e.g. #111111.</div>'; return; }
    const v = wcagVerdict(ratio);
    const mark = (ok) => ok ? 'Pass' : 'Fail';
    result.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><b>${ratio.toFixed(2)}:1</b><span>Contrast ratio</span></div>
        <div class="stat"><b>${mark(v.aaNormal)}</b><span>AA normal text</span></div>
        <div class="stat"><b>${mark(v.aaLarge)}</b><span>AA large text</span></div>
        <div class="stat"><b>${mark(v.aaaNormal)}</b><span>AAA normal text</span></div>
        <div class="stat"><b>${mark(v.aaaLarge)}</b><span>AAA large text</span></div>
      </div>
      <div class="result-box" style="background:${esc(bgHex.value.trim())};color:${esc(fgHex.value.trim())};margin-top:14px">
        <b style="font-size:18px">Sample heading — large text</b><br>
        Sample paragraph text at normal size. If this is hard to read, the contrast is too low.
      </div>`;
  }
  function syncFromPickers() { fgHex.value = fg.value; bgHex.value = bg.value; render(); }
  function syncFromHex() {
    if (/^#[0-9a-fA-F]{6}$/.test(fgHex.value.trim())) fg.value = fgHex.value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(bgHex.value.trim())) bg.value = bgHex.value.trim();
    render();
  }
  fg.addEventListener('input', syncFromPickers);
  bg.addEventListener('input', syncFromPickers);
  fgHex.addEventListener('input', syncFromHex);
  bgHex.addEventListener('input', syncFromHex);
  el.querySelector('#cc-swap').addEventListener('click', () => {
    const t = fg.value; fg.value = bg.value; bg.value = t;
    syncFromPickers();
  });
  el.querySelector('#cc-copy').addEventListener('click', (e) => {
    try { copyText(`${fgHex.value.trim()} on ${bgHex.value.trim()} — ${contrastRatio(fgHex.value.trim(), bgHex.value.trim()).toFixed(2)}:1`, e.currentTarget); }
    catch { toast('Enter valid hex colours first.'); }
  });
  render();
}
