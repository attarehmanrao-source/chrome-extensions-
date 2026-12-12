/* Tools 58, 59, 60 — Social Post Preview, Character Limit Checker,
 * Hashtag Analyzer. All three are honest local tools: they measure and
 * preview text against the platforms' published limits. None of them claims
 * live trend, reach or engagement data. */
import { copyText, esc, downloadFile } from '../ui.js';

/** Published post-length limits (characters) for the main platforms. */
export const PLATFORM_LIMITS = {
  X: { post: 280, bio: 160 },
  Instagram: { caption: 2200, bio: 150, comment: 2200 },
  Facebook: { post: 63206, comment: 8000 },
  LinkedIn: { post: 3000, headline: 220 },
  TikTok: { caption: 2200, bio: 80 },
  YouTube: { title: 100, description: 5000, comment: 10000 },
};

/** Pure: length check of one text against every platform limit. */
export function checkLimits(text) {
  const len = String(text || '').length;
  const out = [];
  for (const [platform, fields] of Object.entries(PLATFORM_LIMITS)) {
    for (const [field, limit] of Object.entries(fields)) {
      out.push({ platform, field, limit, used: len, remaining: limit - len, over: len > limit });
    }
  }
  return out;
}

/** Pure: per-platform preview — how the post is cut off, if at all. */
export function previewPost(platform, text) {
  const t = String(text || '');
  const limits = PLATFORM_LIMITS[platform];
  if (!limits) return null;
  const main = limits.post !== undefined ? limits.post : limits.caption;
  const shown = t.length > main ? t.slice(0, main) + '…' : t;
  return { platform, limit: main, shown, truncated: t.length > main, total: t.length };
}

/**
 * Pure: analyse one hashtag. Checks format only — character set, length,
 * digits, readability. It never claims to know live popularity.
 */
export function analyzeHashtag(input) {
  const raw = String(input || '').trim();
  const tag = raw.replace(/^#+/, '');
  const notes = [];
  let valid = true;
  if (!tag) return { tag: '', valid: false, notes: ['Enter a hashtag, e.g. #photography.'] };
  if (raw.includes(' ')) { valid = false; notes.push('Hashtags cannot contain spaces — use one word or CamelCase.'); }
  if (/[^a-zA-Z0-9_]/.test(tag)) { valid = false; notes.push('Only letters, numbers and underscore are allowed in a hashtag.'); }
  if (tag.length > 30) { notes.push('Very long — most platforms work best under 20 characters.'); }
  if (tag.length < 3) { notes.push('Very short — short tags are crowded and hard to stand out in.'); }
  if (/^\d+$/.test(tag)) { notes.push('A tag of only numbers is hard to search and remember.'); }
  if (/\d/.test(tag) && !/^\d+$/.test(tag)) { notes.push('Contains numbers — fine, but letters-only tags are easier to read.'); }
  if (tag === tag.toLowerCase() && tag.length >= 8) { notes.push('Consider CamelCase (e.g. #TravelTips) so screen readers and readers can parse the words.'); }
  if (tag === tag.toUpperCase() && tag.length >= 4) { notes.push('All-caps can read as shouting — CamelCase is friendlier.'); }
  if (valid && !notes.length) notes.push('Well-formed: letters, numbers or underscore only, and a sensible length.');
  return { tag: '#' + tag, valid, notes };
}

export const hashtagAnalyzerMeta = {
  id: 'hashtag-analyzer', name: 'Hashtag Analyzer', category: 'social',
  icon: 'hash', desc: 'Check a hashtag’s format and readability. This is a local format check, not live trend data.',
};
export const socialPostPreviewMeta = {
  id: 'social-post-preview', name: 'Social Post Preview', category: 'social',
  icon: 'preview', desc: 'Preview a post the way each platform will cut it off, before you publish.',
};
export const characterLimitMeta = {
  id: 'character-limit-checker', name: 'Character Limit Checker', category: 'social',
  icon: 'ruler', desc: 'Check your text against every major platform’s character limit at once.',
};

export function mountHashtagAnalyzer(el) {
  el.innerHTML = `
    <p class="muted">Checks the format of one hashtag — allowed characters, length and readability. This is a local format check only: it cannot tell you how popular a tag is, because that needs live platform data NEXORA does not fetch.</p>
    <div class="row">
      <div><label for="ha-input">Hashtag</label>
        <input id="ha-input" type="text" placeholder="#travel" autocomplete="off"></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="ha-check">Analyse Hashtag</button>
    </div>
    <div id="ha-result"></div>`;
  const resultEl = el.querySelector('#ha-result');
  function check() {
    const r = analyzeHashtag(el.querySelector('#ha-input').value);
    resultEl.innerHTML = `
      <div class="result-box">
        <b>${esc(r.tag || '(empty)')}</b> — ${r.valid ? 'Valid format' : 'Invalid format'}
        <ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
      </div>`;
  }
  el.querySelector('#ha-check').addEventListener('click', check);
  el.querySelector('#ha-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
}

export function mountSocialPostPreview(el) {
  el.innerHTML = `
    <p class="muted">Type a post once and see how each platform shows it — including where it gets cut off. Character counts use each platform’s published post limit.</p>
    <div class="row">
      <div><label for="sp-text">Your post</label>
        <textarea id="sp-text" rows="4" placeholder="Write your post here…"></textarea></div>
    </div>
    <div id="sp-previews"></div>`;
  const textEl = el.querySelector('#sp-text');
  const outEl = el.querySelector('#sp-previews');
  function render() {
    const text = textEl.value;
    if (!text.trim()) { outEl.innerHTML = ''; return; }
    outEl.innerHTML = Object.keys(PLATFORM_LIMITS).map(p => {
      const pv = previewPost(p, text);
      return `<div class="result-box"><b>${esc(p)}</b> <span class="muted">(${pv.total}/${pv.limit} characters${pv.truncated ? ' — cut off' : ''})</span>
        <div style="margin-top:6px;white-space:pre-wrap">${esc(pv.shown)}</div></div>`;
    }).join('');
  }
  textEl.addEventListener('input', render);
}

export function mountCharacterLimit(el) {
  el.innerHTML = `
    <p class="muted">Paste your text and see at a glance which platforms it fits. Limits are the platforms’ published character limits.</p>
    <div class="row">
      <div><label for="cl-text">Your text</label>
        <textarea id="cl-text" rows="4" placeholder="Paste your post, bio or caption here…"></textarea></div>
    </div>
    <div class="btn-row">
      <button class="btn" id="cl-copy">Copy Text</button>
      <button class="btn" id="cl-download">Download as .txt</button>
    </div>
    <p class="muted" id="cl-count"></p>
    <div id="cl-results"></div>`;
  const textEl = el.querySelector('#cl-text');
  const countEl = el.querySelector('#cl-count');
  const outEl = el.querySelector('#cl-results');
  function render() {
    const text = textEl.value;
    const len = text.length;
    countEl.textContent = text ? `${len} character${len === 1 ? '' : 's'}, ${text.trim().split(/\s+/).filter(Boolean).length} words.` : '';
    if (!text) { outEl.innerHTML = ''; return; }
    const rows = checkLimits(text);
    const byPlatform = {};
    for (const r of rows) (byPlatform[r.platform] = byPlatform[r.platform] || []).push(r);
    outEl.innerHTML = Object.entries(byPlatform).map(([p, rs]) => `
      <div class="result-box"><b>${esc(p)}</b><br>
        ${rs.map(r => `<span class="muted">${esc(r.field)}: ${r.used}/${r.limit} — ${r.over ? '<b>over by ' + (r.used - r.limit) + '</b>' : r.remaining + ' left'}</span><br>`).join('')}
      </div>`).join('');
  }
  textEl.addEventListener('input', render);
  el.querySelector('#cl-copy').addEventListener('click', (e) => copyText(textEl.value, e.currentTarget));
  el.querySelector('#cl-download').addEventListener('click', () => downloadFile('nexora-text.txt', textEl.value));
}
