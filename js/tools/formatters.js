/* Tools 65, 66 & 67 — HTML, CSS and JavaScript formatters.
 * Own simple formatters, no libraries and no CDN. The JavaScript formatter is
 * a basic beautifier (indentation + spacing) — not a full parser — and its
 * view says so. */
import { toast, copyText, esc } from '../ui.js';

/* ---------- HTML ---------- */

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr',
]);

/** Pure: indent HTML — one token per line, depth from open/close tags. */
export function formatHTML(input) {
  if (!input || !input.trim()) return '';
  const tokens = input.match(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<[^>]+>|[^<]+/g) || [];
  const lines = [];
  let depth = 0;
  const pad = d => '  '.repeat(d);
  for (const raw of tokens) {
    const tok = raw.trim();
    if (!tok) continue;
    if (tok.startsWith('<!--') || tok.startsWith('<![CDATA[')) { lines.push(pad(depth) + tok); continue; }
    if (tok.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(pad(depth) + tok);
      continue;
    }
    if (tok.startsWith('<')) {
      const tagName = ((tok.match(/^<\s*([A-Za-z0-9-]+)/) || [])[1] || '').toLowerCase();
      const selfClosing = tok.endsWith('/>') || VOID_ELEMENTS.has(tagName);
      lines.push(pad(depth) + tok);
      if (!selfClosing) depth++;
      continue;
    }
    lines.push(pad(depth) + tok);
  }
  return lines.join('\n');
}

/* ---------- CSS ---------- */

/** Pure: indent CSS rules and declarations, comments stripped. */
export function formatCSS(input) {
  if (!input || !input.trim()) return '';
  const noComments = input.replace(/\/\*[\s\S]*?\*\//g, '');
  const chunked = noComments
    .replace(/\s*{\s*/g, ' {\n')
    .replace(/\s*}\s*/g, '\n}\n')
    .replace(/;\s*/g, ';\n');
  const lines = [];
  let depth = 0;
  const pad = d => '  '.repeat(d);
  for (const raw of chunked.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line === '}') {
      depth = Math.max(0, depth - 1);
      lines.push(pad(depth) + '}');
      continue;
    }
    if (line.endsWith('{')) { lines.push(pad(depth) + line); depth++; continue; }
    const m = line.match(/^([^:]+):\s*(.+?);?$/);
    if (depth > 0 && m) {
      lines.push(pad(depth) + m[1].trim() + ': ' + m[2].trim().replace(/;$/, '') + ';');
      continue;
    }
    lines.push(pad(depth) + line);
  }
  return lines.join('\n');
}

/* ---------- JavaScript (basic beautifier) ---------- */

const JS_KEYWORDS_BEFORE_PAREN = new Set(['if', 'for', 'while', 'switch', 'catch', 'with', 'return']);

/** Pure: basic JS beautify — newlines after { } ; and indentation by brace depth. */
export function formatJS(input) {
  if (!input || !input.trim()) return '';
  // Tokenise, keeping strings and comments intact so braces inside them count for nothing.
  const tokens = [];
  let i = 0;
  const n = input.length;
  while (i < n) {
    const c = input[i];
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < n) {
        if (input[j] === '\\') { j += 2; continue; }
        if (input[j] === c) break;
        j++;
      }
      tokens.push({ t: 'str', v: input.slice(i, Math.min(j + 1, n)) });
      i = Math.min(j + 1, n);
    } else if (c === '/' && input[i + 1] === '/') {
      let j = input.indexOf('\n', i);
      if (j === -1) j = n;
      tokens.push({ t: 'comment', v: input.slice(i, j) });
      i = j;
    } else if (c === '/' && input[i + 1] === '*') {
      let j = input.indexOf('*/', i + 2);
      if (j === -1) j = n - 2;
      tokens.push({ t: 'comment', v: input.slice(i, j + 2) });
      i = j + 2;
    } else if ('{}();,'.includes(c)) {
      tokens.push({ t: 'punct', v: c });
      i++;
    } else if (/\s/.test(c)) {
      i++;
    } else {
      let j = i;
      while (j < n && !'{}();,'.includes(input[j]) && !/['"`\s]/.test(input[j]) && !(input[j] === '/' && (input[j + 1] === '/' || input[j + 1] === '*'))) j++;
      tokens.push({ t: 'word', v: input.slice(i, j) });
      i = j;
    }
  }
  // Rebuild into lines.
  const lines = [];
  let depth = 0;
  let paren = 0;
  let cur = '';
  let needSpace = false; // set after an operator token, so the next token is spaced
  const OPERATORS = new Set(['=', '==', '===', '!=', '!==', '+', '-', '*', '/', '%', '<', '>', '<=', '>=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '=>', ':', '?', '&', '|', '^', '<<', '>>']);
  const pad = d => '  '.repeat(d);
  const pushLine = () => {
    if (cur.trim()) lines.push({ text: cur.trim(), depth });
    cur = '';
    needSpace = false;
  };
  for (let k = 0; k < tokens.length; k++) {
    const tok = tokens[k];
    const prev = tokens[k - 1];
    if (tok.t === 'punct' && tok.v === '(') {
      if (prev && prev.t === 'word' && JS_KEYWORDS_BEFORE_PAREN.has(prev.v) && !cur.endsWith(' ')) cur += ' ';
      cur += '(';
      paren++;
    } else if (tok.t === 'punct' && tok.v === ')') {
      cur = cur.trimEnd() + ')';
      paren = Math.max(0, paren - 1);
    } else if (tok.t === 'punct' && tok.v === '{') {
      if (cur.trim() && !cur.endsWith(' ')) cur += ' ';
      cur += '{';
      pushLine();
      depth++;
    } else if (tok.t === 'punct' && tok.v === '}') {
      pushLine();
      depth = Math.max(0, depth - 1);
      cur = pad(depth) + '}';
      // Keep a following else/catch/finally on the same line when it comes next.
      const next = tokens[k + 1];
      if (next && next.t === 'word' && ['else', 'catch', 'finally'].includes(next.v)) {
        cur += ' ';
      } else {
        pushLine();
      }
    } else if (tok.t === 'punct' && tok.v === ';') {
      cur = cur.trimEnd() + ';';
      if (paren === 0) pushLine();
    } else if (tok.t === 'punct' && tok.v === ',') {
      cur = cur.trimEnd() + ', ';
    } else if (tok.t === 'comment') {
      if (tok.v.startsWith('//')) {
        if (cur.trim()) cur += ' ';
        cur += tok.v;
        pushLine();
      } else {
        if (cur.trim() && !cur.endsWith(' ')) cur += ' ';
        cur += tok.v;
      }
    } else {
      const isOp = tok.t === 'word' && OPERATORS.has(tok.v);
      if (isOp) {
        if (cur.trim() && !cur.endsWith(' ') && !cur.endsWith('(')) cur += ' ';
        cur += tok.v;
        needSpace = true;
      } else {
        if (needSpace) {
          if (!cur.endsWith(' ')) cur += ' ';
          needSpace = false;
        } else if (cur.trim() && !cur.endsWith(' ') && !cur.endsWith('(') && !cur.endsWith('=')) cur += ' ';
        cur += tok.v;
      }
    }
  }
  pushLine();
  return lines.map(l => pad(l.depth) + l.text).join('\n');
}

/* ---------- Metas ---------- */

export const htmlFormatterMeta = {
  id: 'html-formatter', name: 'HTML Formatter', category: 'developer',
  icon: 'code', desc: 'Pretty-print HTML with clean indentation — runs fully offline.',
};
export const cssFormatterMeta = {
  id: 'css-formatter', name: 'CSS Formatter', category: 'developer',
  icon: 'code', desc: 'Pretty-print CSS rules and declarations with clean indentation.',
};
export const jsFormatterMeta = {
  id: 'js-formatter', name: 'JavaScript Formatter', category: 'developer',
  icon: 'code', desc: 'Basic JavaScript beautifier — indentation and spacing (not a full parser).',
};

function formatterView(el, { title, placeholder, format, note }) {
  el.innerHTML = `
    <p class="muted">${esc(note)}</p>
    <label for="fmt-in">Paste your code</label>
    <textarea id="fmt-in" rows="10" placeholder="${esc(placeholder)}" spellcheck="false"></textarea>
    <div class="btn-row">
      <button class="btn primary" id="fmt-run">Format</button>
      <button class="btn" id="fmt-copy" disabled>Copy Result</button>
      <button class="btn" id="fmt-clear">Clear</button>
    </div>
    <div id="fmt-out"></div>`;
  const out = el.querySelector('#fmt-out');
  const copyBtn = el.querySelector('#fmt-copy');
  let current = '';
  el.querySelector('#fmt-run').addEventListener('click', () => {
    const src = el.querySelector('#fmt-in').value;
    if (!src.trim()) { out.innerHTML = '<div class="result-box error-box">Paste some code first.</div>'; copyBtn.disabled = true; return; }
    current = format(src);
    out.innerHTML = `<h3>Formatted ${esc(title)}</h3><pre class="result-box plain" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(current)}</pre>`;
    copyBtn.disabled = false;
    toast('Formatted');
  });
  copyBtn.addEventListener('click', () => { if (current) copyText(current, copyBtn); });
  el.querySelector('#fmt-clear').addEventListener('click', () => {
    el.querySelector('#fmt-in').value = '';
    out.innerHTML = '';
    copyBtn.disabled = true;
    current = '';
  });
}

export async function mountHTMLFormatter(el) {
  formatterView(el, {
    title: 'HTML', placeholder: '<div><p>Hello</p></div>',
    format: formatHTML,
    note: 'Indents tags and text onto their own lines. Void elements (br, img, input…) are not treated as opening tags.',
  });
}

export async function mountCSSFormatter(el) {
  formatterView(el, {
    title: 'CSS', placeholder: 'a{color:red;margin:0}',
    format: formatCSS,
    note: 'Indents rules and declarations. Comments are removed from the output.',
  });
}

export async function mountJSFormatter(el) {
  formatterView(el, {
    title: 'JavaScript', placeholder: 'function add(a,b){return a+b;}',
    format: formatJS,
    note: 'A basic beautifier: it fixes indentation and spacing. It does not parse your code fully, so very unusual syntax may come out unchanged in places — the logic of your code is never changed.',
  });
}
