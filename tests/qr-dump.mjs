/* Dump QR matrices (best mask + each forced mask) for independent verification. */
import { encodeQR } from '../js/tools/qr-encoder.js';
import { writeFileSync } from 'node:fs';

const cases = ['HELLO WORLD', 'https://example.com', 'NEXORA 123', 'A'.repeat(40)];
const out = {};
for (const text of cases) {
  out[text] = { best: encodeQR(text), byMask: {} };
  for (let m = 0; m < 8; m++) out[text].byMask[m] = encodeQR(text, { mask: m }).modules;
  // strip best to modules only for comparison
  out[text].best = out[text].best.modules;
}
writeFileSync('/tmp/qr-matrices.json', JSON.stringify(out));
console.log('dumped', Object.keys(out).length, 'cases to /tmp/qr-matrices.json');
