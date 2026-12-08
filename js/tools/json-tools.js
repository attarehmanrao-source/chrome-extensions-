/* Tools 61 & 62 — JSON Formatter and JSON Validator. */
import { copyText, downloadFile } from '../ui.js';

export function formatJSON(text, indent = 2) {
  const parsed = JSON.parse(text);
  return JSON.stringify(parsed, null, indent);
}
export function minifyJSON(text) {
  return JSON.stringify(JSON.parse(text));
}
/** Returns { valid, error?, line?, column?, value? } — never throws. */
export function validateJSON(text) {
  try {
    const value = JSON.parse(text);
    return { valid: true, value };
  } catch (e) {
    const posM = /position (\d+)/.exec(e.message);
    const lineColM = /line (\d+) column (\d+)/.exec(e.message);
    let line = null, column = null;
    if (lineColM) { line = Number(lineColM[1]); column = Number(lineColM[2]); }
    else if (posM) {
      const pos = Number(posM[1]);
      const before = text.slice(0, pos);
      line = before.split('\n').length;
      column = pos - before.lastIndexOf('\n');
    }
    return { valid: false, error: e.message, line, column };
  }
}

export const jsonFormatterMeta = {
  id: 'json-formatter', name: 'JSON Formatter', category: 'developer',
  icon: 'code', desc: 'Pretty-print or minify JSON with clear error messages.',
};
export const jsonValidatorMeta = {
  id: 'json-validator', name: 'JSON Validator', category: 'developer',
  icon: 'check', desc: 'Check whether text is valid JSON and find the exact error.',
};

const SAMPLE = '{\n  "name": "NEXORA",\n  "tools": 17,\n  "local": true\n}';

function mountJSON(el, mode) {
  const isFmt = mode === 'formatter';
  el.innerHTML = `
    <label for="json-in">JSON input</label>
    <textarea id="json-in" rows="9" placeholder='{"key": "value"}' spellcheck="false">${isFmt ? '' : ''}</textarea>
    <div class="row">
      <div><label for="json-indent">Indent</label>
        <select id="json-indent"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option></select></div>
      <div><label>&nbsp;</label>
        <div class="btn-row" style="margin-top:0">
          <button class="btn" id="json-sample">Load Sample</button>
          <button class="btn" id="json-clear">Clear</button>
        </div></div>
    </div>
    <div class="btn-row">
      ${isFmt ? '<button class="btn primary" id="json-run">Format JSON</button><button class="btn" id="json-min">Minify</button>'
              : '<button class="btn primary" id="json-run">Validate JSON</button>'}
      <button class="btn" id="json-copy">Copy Result</button>
      <button class="btn" id="json-dl">Download .json</button>
    </div>
    <div id="json-out" class="result-box" hidden></div>
    <p class="muted">Parsed locally in your browser — your JSON is never sent anywhere.</p>`;
  const input = el.querySelector('#json-in');
  const out = el.querySelector('#json-out');
  function show(text, ok) {
    out.hidden = false;
    out.textContent = text;
    out.classList.toggle('error-box', !ok);
    out.classList.toggle('success-box', ok);
  }
  el.querySelector('#json-sample').addEventListener('click', () => { input.value = SAMPLE; });
  el.querySelector('#json-clear').addEventListener('click', () => { input.value = ''; out.hidden = true; });
  el.querySelector('#json-run').addEventListener('click', () => {
    if (isFmt) {
      try {
        const ind = el.querySelector('#json-indent').value;
        show(formatJSON(input.value, ind === 'tab' ? '\t' : Number(ind)), true);
      } catch (e) { show('Invalid JSON: ' + e.message, false); }
    } else {
      const r = validateJSON(input.value);
      if (r.valid) show('Valid JSON ✓' + (r.line === null ? '' : ''), true);
      else show('Invalid JSON: ' + r.error + (r.line ? ` (line ${r.line}, column ${r.column})` : ''), false);
    }
  });
  if (isFmt) el.querySelector('#json-min').addEventListener('click', () => {
    try { show(minifyJSON(input.value), true); } catch (e) { show('Invalid JSON: ' + e.message, false); }
  });
  el.querySelector('#json-copy').addEventListener('click', e => copyText(out.hidden ? input.value : out.textContent, e.currentTarget));
  el.querySelector('#json-dl').addEventListener('click', () => downloadFile('output.json', out.hidden ? input.value : out.textContent, 'application/json'));
}

export function mountJSONFormatter(el) { mountJSON(el, 'formatter'); }
export function mountJSONValidator(el) { mountJSON(el, 'validator'); }
