/* Minimal QR Code encoder (byte mode, error-correction level L, versions 1–10).
 * Written from the QR specification (ISO/IEC 18004). No dependencies, fully local.
 * encodeQR(text) -> { version, size, modules } where modules is a 2D boolean array
 * (true = dark module), WITHOUT quiet zone. Use encodeQR(text, { mask }) to force a mask.
 */

const EC_TABLE = {
  // version: [ecCodewordsPerBlock, [group1Blocks, group1DataCodewords], [group2Blocks, group2DataCodewords]]
  1: [7, [1, 19], [0, 0]],
  2: [10, [1, 34], [0, 0]],
  3: [15, [1, 55], [0, 0]],
  4: [20, [1, 80], [0, 0]],
  5: [26, [1, 108], [0, 0]],
  6: [18, [2, 68], [0, 0]],
  7: [20, [2, 78], [0, 0]],
  8: [24, [2, 97], [0, 0]],
  9: [30, [2, 116], [0, 0]],
  10: [18, [2, 68], [2, 69]],
};

const ALIGNMENT = {
  2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
  7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50],
};

/* ---- Galois field GF(256), primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 ---- */
const EXP = new Array(512);
const LOG = new Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();
function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }

/* Reed–Solomon generator polynomial of given degree. */
function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= gfMul(poly[j], EXP[i]);
      next[j + 1] ^= poly[j];
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, degree) {
  const gen = rsGenerator(degree); // lowest-degree-first coefficients
  const res = new Array(degree).fill(0);
  for (const byte of data) {
    const factor = byte ^ res.shift();
    res.push(0);
    // Divide by x^degree + g_{d-1}x^{d-1} + ... + g_0: use coefficients
    // highest-first, excluding the leading 1 -> gen[degree-1-i].
    for (let i = 0; i < degree; i++) res[i] ^= gfMul(gen[degree - 1 - i], factor);
  }
  return res;
}

/* ---- Bit buffer ---- */
class BitBuffer {
  constructor() { this.bits = []; }
  put(value, length) {
    for (let i = length - 1; i >= 0; i--) this.bits.push((value >>> i) & 1);
  }
  putBytes(bytes) { for (const b of bytes) this.put(b, 8); }
  get length() { return this.bits.length; }
}

function utf8Bytes(str) {
  return new TextEncoder().encode(str);
}

function dataCodewords(version, text) {
  const bytes = utf8Bytes(text);
  const [, [g1n, g1d], [g2n, g2d]] = EC_TABLE[version];
  const totalData = g1n * g1d + g2n * g2d;
  const ccBits = version <= 9 ? 8 : 16;
  const bb = new BitBuffer();
  bb.put(0b0100, 4);            // byte mode
  bb.put(bytes.length, ccBits); // character count
  bb.putBytes(bytes);
  const capacityBits = totalData * 8;
  const remaining = capacityBits - bb.length;
  bb.put(0, Math.min(4, remaining));           // terminator
  while (bb.length % 8 !== 0) bb.put(0, 1);    // pad to byte
  const pads = [0xec, 0x11];
  let pi = 0;
  const out = [];
  for (let i = 0; i < bb.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bb.bits[i + j];
    out.push(b);
  }
  while (out.length < totalData) out.push(pads[pi++ % 2]);
  return out;
}

function pickVersion(text) {
  const len = utf8Bytes(text).length;
  for (let v = 1; v <= 10; v++) {
    const [, [g1n, g1d], [g2n, g2d]] = EC_TABLE[v];
    const totalData = g1n * g1d + g2n * g2d;
    const ccBits = v <= 9 ? 8 : 16;
    const needed = 4 + ccBits + len * 8;
    if (needed <= totalData * 8) return v;
  }
  return null;
}

/* ---- Format information ---- */
function formatBits(ecLevelBits, mask) {
  let data = (ecLevelBits << 3) | mask; // 5 bits
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  return bits & 0x7fff;
}

function versionBits(version) {
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
  return ((version << 12) | rem) & 0x3ffff;
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r, c) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function penalty(modules) {
  const n = modules.length;
  let score = 0;
  // Rule 1: runs of 5+ same-colour modules in rows/columns.
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (modules[r][c] === modules[r][c - 1]) { run++; } else { if (run >= 5) score += 3 + (run - 5); run = 1; }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (modules[r][c] === modules[r - 1][c]) { run++; } else { if (run >= 5) score += 3 + (run - 5); run = 1; }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  // Rule 2: 2x2 blocks of same colour.
  for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) {
    const v = modules[r][c];
    if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
  }
  // Rule 3: finder-like patterns 1011101 with 4 light modules before/after.
  const pat = [1, 0, 1, 1, 1, 0, 1];
  function checkLine(line) {
    for (let i = 0; i + 7 <= line.length; i++) {
      let ok = true;
      for (let j = 0; j < 7; j++) if (line[i + j] !== pat[j]) { ok = false; break; }
      if (!ok) continue;
      const before = i >= 4 && line.slice(i - 4, i).every(v => v === 0);
      const after = i + 11 <= line.length && line.slice(i + 7, i + 11).every(v => v === 0);
      if (before || after) score += 40;
    }
  }
  for (let r = 0; r < n; r++) checkLine(modules[r].map(v => v ? 1 : 0));
  for (let c = 0; c < n; c++) checkLine(modules.map(row => row[c] ? 1 : 0));
  // Rule 4: proportion of dark modules.
  let dark = 0;
  for (const row of modules) for (const v of row) if (v) dark++;
  const percent = (dark * 100) / (n * n);
  const prev = Math.floor(percent / 5) * 5, next = Math.ceil(percent / 5) * 5;
  score += Math.min(Math.abs(prev - 50), Math.abs(next - 50)) / 5 * 10;
  return score;
}

/* Debug/test helper: returns the final codeword stream for a text. */
export function debugStream(text) {
  const version = pickVersion(text);
  const data = dataCodewords(version, text);
  const [ecPerBlock, [g1n, g1d], [g2n, g2d]] = EC_TABLE[version];
  const blocks = [];
  let off = 0;
  for (let i = 0; i < g1n; i++) { blocks.push(data.slice(off, off + g1d)); off += g1d; }
  for (let i = 0; i < g2n; i++) { blocks.push(data.slice(off, off + g2d)); off += g2d; }
  const ecBlocks = blocks.map(b => rsRemainder(b, ecPerBlock));
  return { version, data, ecBlocks };
}

export function encodeQR(text, opts = {}) {
  if (typeof text !== 'string' || text.length === 0) throw new Error('Enter some text or a link to encode.');
  const version = pickVersion(text);
  if (version === null) throw new Error('Text is too long for this QR encoder (max ~271 bytes at version 10, level L).');
  const size = 21 + (version - 1) * 4;
  const [ecPerBlock, [g1n, g1d], [g2n, g2d]] = EC_TABLE[version];

  // Final codeword stream (data + error correction, interleaved).
  const data = dataCodewords(version, text);
  const blocks = [];
  let off = 0;
  for (let i = 0; i < g1n; i++) { blocks.push(data.slice(off, off + g1d)); off += g1d; }
  for (let i = 0; i < g2n; i++) { blocks.push(data.slice(off, off + g2d)); off += g2d; }
  const ecBlocks = blocks.map(b => rsRemainder(b, ecPerBlock));
  const stream = [];
  const maxDataLen = Math.max(g1d, g2d);
  for (let i = 0; i < maxDataLen; i++) for (const b of blocks) if (i < b.length) stream.push(b[i]);
  for (let i = 0; i < ecPerBlock; i++) for (const eb of ecBlocks) stream.push(eb[i]);

  // Build matrix with function patterns; null = data area.
  const modules = Array.from({ length: size }, () => new Array(size).fill(null));
  const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));
  function set(r, c, v) { modules[r][c] = v; isFunc[r][c] = true; }
  function finder(cx, cy) {
    for (let dr = -4; dr <= 4; dr++) for (let dc = -4; dc <= 4; dc++) {
      const r = cy + dr, c = cx + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const d = Math.max(Math.abs(dr), Math.abs(dc));
      set(r, c, d !== 2 && d !== 4);
    }
  }
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  // Timing patterns.
  for (let i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  // Alignment patterns.
  const centers = ALIGNMENT[version] || [];
  for (const r of centers) for (const c of centers) {
    if (isFunc[r][c]) continue; // overlaps a finder pattern
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
  // Dark module + reserved format areas.
  set(size - 8, 8, true);
  for (let i = 0; i < 9; i++) { if (!isFunc[8][i]) set(8, i, false); if (!isFunc[i][8]) set(i, 8, false); }
  for (let i = 0; i < 8; i++) { set(8, size - 1 - i, false); set(size - 1 - i, 8, false); }
  // Version information (v7+).
  if (version >= 7) {
    const vb = versionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vb >>> i) & 1;
      set(Math.floor(i / 3), size - 11 + (i % 3), bit === 1);
      set(size - 11 + (i % 3), Math.floor(i / 3), bit === 1);
    }
  }

  // Place data bits (zigzag, two columns at a time, skipping column 6).
  let bitIndex = 0;
  const totalBits = stream.length * 8;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let row = 0; row < size; row++) {
      for (let k = 0; k < 2; k++) {
        const c = col - k;
        const r = ((col + 1) & 2) === 0 ? size - 1 - row : row; // upward on even pairs
        if (modules[r][c] !== null) continue;
        const byte = bitIndex < totalBits ? stream[bitIndex >> 3] : 0;
        const bit = (byte >>> (7 - (bitIndex & 7))) & 1;
        modules[r][c] = bit === 1;
        bitIndex++;
      }
    }
  }

  // Choose mask (or use forced mask) and apply format info.
  const masksToTry = opts.mask !== undefined ? [opts.mask] : [0, 1, 2, 3, 4, 5, 6, 7];
  let best = null;
  for (const mask of masksToTry) {
    const trial = modules.map(row => row.slice());
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
      if (!isFunc[r][c] && MASKS[mask](r, c)) trial[r][c] = !trial[r][c];
    }
    const fb = formatBits(0b01, mask); // EC level L = 01
    // Format info, first copy: column 8 (top) + row 8 (right).
    for (let i = 0; i <= 5; i++) trial[i][8] = ((fb >>> i) & 1) === 1;
    trial[7][8] = ((fb >>> 6) & 1) === 1;
    trial[8][8] = ((fb >>> 7) & 1) === 1;
    trial[8][7] = ((fb >>> 8) & 1) === 1;
    for (let i = 9; i < 15; i++) trial[8][14 - i] = ((fb >>> i) & 1) === 1;
    // Second copy: row 8 (left, bits 0-7 at the far right) + column 8 (bottom).
    for (let i = 0; i < 8; i++) trial[8][size - 1 - i] = ((fb >>> i) & 1) === 1;
    for (let i = 8; i < 15; i++) trial[size - 15 + i][8] = ((fb >>> i) & 1) === 1;
    trial[size - 8][8] = true; // dark module
    const score = opts.mask !== undefined ? 0 : penalty(trial);
    if (!best || score < best.score) best = { modules: trial, mask, score };
  }
  return { version, size, mask: best.mask, modules: best.modules, ecLevel: 'L' };
}

/* Draw the encoded matrix onto a canvas (adds a quiet zone). Returns the canvas. */
export function drawQR(canvas, qr, scale = 8) {
  const quiet = 4;
  const n = qr.size + quiet * 2;
  canvas.width = n * scale;
  canvas.height = n * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000000';
  for (let r = 0; r < qr.size; r++) for (let c = 0; c < qr.size; c++) {
    if (qr.modules[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
  }
  return canvas;
}
