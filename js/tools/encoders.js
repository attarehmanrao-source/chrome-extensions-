/* Tools 63 & 64 — Base64 Encoder & Decoder, URL Encoder & Decoder. */
import { copyText } from '../ui.js';

export function base64Encode(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin);
}
export function base64Decode(text) {
  const clean = text.replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 !== 0) {
    throw new Error('Not valid Base64 (check characters and padding).');
  }
  const bin = atob(clean);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
export function urlEncode(text) { return encodeURIComponent(text); }
export function urlDecode(text) {
  try { return decodeURIComponent(text); }
  catch { throw new Error('Not valid URL-encoded text (bad % sequence).'); }
}

export const base64Meta = {
  id: 'base64', name: 'Base64 Encoder & Decoder', category: 'developer',
  icon: 'swap', desc: 'Encode text to Base64 and decode it back, UTF-8 safe.',
};
export const urlMeta = {
  id: 'url-encoder', name: 'URL Encoder & Decoder', category: 'developer',
  icon: 'link', desc: 'Percent-encode and decode URLs and query text.',
};

function mountCodec(el, kind) {
  const isB64 = kind === 'base64';
  el.innerHTML = `
    <label for="cd-in">Input text</label>
    <textarea id="cd-in" rows="5" placeholder="${isB64 ? 'Hello, NEXORA!' : 'https://example.com/search?q=hello world'}"></textarea>
    <div class="btn-row">
      <button class="btn primary" id="cd-enc">Encode</button>
      <button class="btn" id="cd-dec">Decode</button>
      <button class="btn" id="cd-swap">Swap ↑↓</button>
      <button class="btn" id="cd-clear">Clear</button>
    </div>
    <label for="cd-out">Output</label>
    <textarea id="cd-out" rows="5" readonly placeholder="Result appears here…"></textarea>
    <div class="btn-row"><button class="btn" id="cd-copy">Copy Output</button></div>
    <div id="cd-err" class="result-box error-box" hidden></div>`;
  const input = el.querySelector('#cd-in');
  const out = el.querySelector('#cd-out');
  const err = el.querySelector('#cd-err');
  function run(fn) {
    err.hidden = true;
    try { out.value = fn(input.value); }
    catch (e) { err.hidden = false; err.textContent = e.message; out.value = ''; }
  }
  el.querySelector('#cd-enc').addEventListener('click', () => run(isB64 ? base64Encode : urlEncode));
  el.querySelector('#cd-dec').addEventListener('click', () => run(isB64 ? base64Decode : urlDecode));
  el.querySelector('#cd-swap').addEventListener('click', () => { const v = input.value; input.value = out.value; out.value = v; });
  el.querySelector('#cd-clear').addEventListener('click', () => { input.value = ''; out.value = ''; err.hidden = true; });
  el.querySelector('#cd-copy').addEventListener('click', e => copyText(out.value, e.currentTarget));
}

export function mountBase64(el) { mountCodec(el, 'base64'); }
export function mountURL(el) { mountCodec(el, 'url'); }
