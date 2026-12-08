/* Tool 3 — QR Code Generator (uses the local encoder in qr-encoder.js). */
import { encodeQR, drawQR } from './qr-encoder.js';
import { copyText, downloadFile, toast } from '../ui.js';

export const meta = {
  id: 'qr-generator', name: 'QR Code Generator', category: 'developer',
  icon: 'qr', desc: 'Turn any text or link into a scannable QR code, fully offline.',
};

export function mount(el) {
  el.innerHTML = `
    <label for="qr-text">Text or link to encode</label>
    <textarea id="qr-text" rows="3" placeholder="https://example.com">https://sizesmarty.netlify.app</textarea>
    <div class="row">
      <div><label for="qr-scale">QR size</label>
        <select id="qr-scale"><option value="6">Small</option><option value="8" selected>Medium</option><option value="12">Large</option></select></div>
      <div><label for="qr-ec">Error correction</label>
        <select id="qr-ec" disabled><option>Level L (7%) — built-in</option></select></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="qr-gen">Generate QR Code</button>
      <button class="btn" id="qr-download" disabled>Download PNG</button>
      <button class="btn" id="qr-copy-text" disabled>Copy Text</button>
    </div>
    <div class="center"><canvas id="qr-canvas" class="qr-canvas" hidden></canvas></div>
    <div id="qr-info" class="result-box plain" hidden></div>
    <p class="muted">Generated entirely on your device — nothing is uploaded. Works with any standard QR scanner.</p>`;
  const textEl = el.querySelector('#qr-text');
  const canvas = el.querySelector('#qr-canvas');
  const info = el.querySelector('#qr-info');
  const dlBtn = el.querySelector('#qr-download');
  const copyBtn = el.querySelector('#qr-copy-text');
  let lastQR = null;

  function generate() {
    const text = textEl.value.trim();
    try {
      const qr = encodeQR(text);
      lastQR = qr;
      drawQR(canvas, qr, Number(el.querySelector('#qr-scale').value));
      canvas.hidden = false;
      info.hidden = false;
      info.textContent = `Version ${qr.version} · ${qr.size}×${qr.size} modules · Mask ${qr.mask} · Error correction L · ${text.length} characters encoded.`;
      dlBtn.disabled = false; copyBtn.disabled = false;
    } catch (e) {
      canvas.hidden = true; info.hidden = true; lastQR = null;
      dlBtn.disabled = true; copyBtn.disabled = true;
      toast(e.message);
    }
  }
  el.querySelector('#qr-gen').addEventListener('click', generate);
  el.querySelector('#qr-scale').addEventListener('change', () => { if (lastQR) generate(); });
  dlBtn.addEventListener('click', () => {
    canvas.toBlob(b => {
      const url = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = url; a.download = 'nexora-qr.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  });
  copyBtn.addEventListener('click', () => copyText(textEl.value.trim(), copyBtn));
  generate();
}
