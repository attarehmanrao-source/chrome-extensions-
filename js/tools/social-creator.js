/* Tools 52, 53, 54, 55 — Instagram Caption Formatter, YouTube Tag Generator,
 * YouTube Thumbnail Downloader, Social Media Bio Generator. All local;
 * thumbnails come from YouTube's own public image server. */
import { copyText, downloadFile, esc } from '../ui.js';

/* ---- YouTube tags ---- */
export function generateYoutubeTags(title, keywords = '') {
  const clean = s => s.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  const titleClean = clean(title);
  if (!titleClean) throw new Error('Enter your video title first.');
  const words = titleClean.split(' ').filter(w => w.length > 2);
  const extra = String(keywords || '').split(/[,\n]/).map(clean).filter(Boolean);
  const candidates = [];
  const add = t => { t = t.trim(); if (t && t.length <= 100 && !candidates.includes(t)) candidates.push(t); };
  add(titleClean);
  extra.forEach(add);
  for (let i = 0; i + 1 < words.length; i++) add(words[i] + ' ' + words[i + 1]);
  for (let i = 0; i + 2 < words.length; i++) add(words.slice(i, i + 3).join(' '));
  words.forEach(add);
  extra.forEach(k => { add(k + ' tutorial'); add('how to ' + k); add(k + ' for beginners'); });
  add(titleClean + ' tutorial');
  add('how to ' + titleClean);
  // YouTube allows 500 characters of tags in total.
  const tags = [];
  let total = 0;
  for (const t of candidates) {
    const cost = t.length + (tags.length ? 2 : 0);
    if (total + cost > 500) continue;
    tags.push(t); total += cost;
  }
  return { tags, totalChars: total, text: tags.join(', ') };
}

export const youtubeTagMeta = { id: 'youtube-tag-generator', name: 'YouTube Tag Generator', category: 'social', icon: 'megaphone', desc: 'Tag ideas built from your title and keywords, kept inside YouTube’s 500-character tag limit. Local suggestions, not live trend data.' };

export function mountYoutubeTags(el) {
  el.innerHTML = `
    <label for="yt-title">Video title</label><input id="yt-title" placeholder="How to make a website in 10 minutes">
    <label for="yt-kw">Extra keywords (comma separated, optional)</label><input id="yt-kw" placeholder="web design, html, css">
    <div class="btn-row"><button class="btn primary" id="yt-run">Generate Tags</button>
      <button class="btn" id="yt-copy">Copy Tags</button></div>
    <div id="yt-out" class="result-box" aria-live="polite">Tags appear here.</div>
    <p class="muted">These are suggestions built from your own words — not live search or trend data.</p>`;
  const out = el.querySelector('#yt-out');
  function run() {
    try {
      const r = generateYoutubeTags(el.querySelector('#yt-title').value, el.querySelector('#yt-kw').value);
      out.textContent = r.text + `\n\n${r.tags.length} tags · ${r.totalChars}/500 characters`;
      return r;
    } catch (e) { out.textContent = e.message; return null; }
  }
  el.querySelector('#yt-run').addEventListener('click', run);
  el.querySelector('#yt-copy').addEventListener('click', e => { const r = run(); if (r) copyText(r.text, e.currentTarget); });
}

/* ---- YouTube thumbnail ---- */
export function extractVideoId(input) {
  const s = String(input || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) { const m = p.exec(s); if (m) return m[1]; }
  return null;
}

export function thumbnailUrls(id) {
  return [
    { label: 'Max resolution (1280×720, if the video has one)', url: `https://img.youtube.com/vi/${id}/maxresdefault.jpg` },
    { label: 'High quality (480×360)', url: `https://img.youtube.com/vi/${id}/hqdefault.jpg` },
    { label: 'Medium (320×180)', url: `https://img.youtube.com/vi/${id}/mqdefault.jpg` },
    { label: 'Standard (120×90)', url: `https://img.youtube.com/vi/${id}/default.jpg` },
  ];
}

export const youtubeThumbMeta = { id: 'youtube-thumbnail-downloader', name: 'YouTube Thumbnail Downloader', category: 'social', icon: 'download', desc: 'Paste a YouTube link and save its thumbnail in the sizes YouTube itself serves.' };

export function mountYoutubeThumb(el) {
  el.innerHTML = `
    <label for="th-url">YouTube video link (or video ID)</label>
    <input id="th-url" placeholder="https://www.youtube.com/watch?v=…">
    <div class="btn-row"><button class="btn primary" id="th-run">Get Thumbnails</button></div>
    <div id="th-out" aria-live="polite"></div>
    <p class="muted">Images load from YouTube's own image server (img.youtube.com). Only download thumbnails you have the right to use.</p>`;
  const out = el.querySelector('#th-out');
  el.querySelector('#th-run').addEventListener('click', () => {
    const id = extractVideoId(el.querySelector('#th-url').value);
    if (!id) { out.innerHTML = '<div class="result-box plain">That does not look like a YouTube link or video ID. Check and try again.</div>'; return; }
    out.innerHTML = thumbnailUrls(id).map(t => `
      <div class="list-item"><div class="grow"><b>${esc(t.label)}</b>
      <img src="${t.url}" alt="Video thumbnail, ${esc(t.label)}" style="max-width:100%;border-radius:10px;margin-top:8px">
      </div><a class="btn" href="${t.url}" target="_blank" rel="noopener">Open / Save</a></div>`).join('');
  });
}

/* ---- Social bio ---- */
export const BIO_LIMITS = { Instagram: 150, X: 160, TikTok: 80, LinkedIn: 220, YouTube: 1000 };

export function generateBios(d) {
  const name = (d.name || '').trim();
  const role = (d.role || '').trim();
  const city = (d.city || '').trim();
  const interests = (d.interests || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!role) throw new Error('Enter your role or profession first.');
  const interestText = interests.join(' · ');
  const bios = [
    [role, city && '📍 ' + city, interestText].filter(Boolean).join('\n'),
    `${role}${city ? ' based in ' + city : ''}. ${interests.length ? 'Into ' + interests.join(', ') + '.' : ''}`.trim(),
    [name && 'I am ' + name, role, interestText && 'Passionate about ' + interests.join(' & ')].filter(Boolean).join(' | '),
    `${role} ✦ ${interests.slice(0, 3).join(' ✦ ') || 'Always learning'}${city ? ' ✦ ' + city : ''}`,
    `Helping people with ${role.toLowerCase()}${city ? ' from ' + city : ''}. DM for work.`,
  ].filter(b => b.trim());
  return [...new Set(bios)];
}

export const socialBioMeta = { id: 'social-bio-generator', name: 'Social Media Bio Generator', category: 'social', icon: 'text', desc: 'Short bio options from your role, city and interests, checked against platform limits.' };

export function mountSocialBio(el) {
  el.innerHTML = `
    <div class="row">
      <div><label for="bio-name">Your name</label><input id="bio-name" value="M Atta Ur Rehman Khan"></div>
      <div><label for="bio-role">Role / profession</label><input id="bio-role" placeholder="Web Developer & SEO Specialist"></div>
    </div>
    <div class="row">
      <div><label for="bio-city">City (optional)</label><input id="bio-city" value="Karachi"></div>
      <div><label for="bio-int">Interests (comma separated)</label><input id="bio-int" placeholder="cricket, technology, poetry"></div>
      <div><label for="bio-platform">Platform</label><select id="bio-platform">${Object.keys(BIO_LIMITS).map(p => `<option>${p}</option>`).join('')}</select></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="bio-run">Generate Bios</button></div>
    <div id="bio-out" aria-live="polite"></div>`;
  const out = el.querySelector('#bio-out');
  el.querySelector('#bio-run').addEventListener('click', () => {
    try {
      const platform = el.querySelector('#bio-platform').value;
      const limit = BIO_LIMITS[platform];
      const bios = generateBios({
        name: el.querySelector('#bio-name').value, role: el.querySelector('#bio-role').value,
        city: el.querySelector('#bio-city').value, interests: el.querySelector('#bio-int').value,
      });
      out.innerHTML = bios.map((b, i) => `
        <div class="list-item"><div class="grow"><b style="white-space:pre-wrap">${esc(b)}</b>
        <small>${b.length}/${limit} characters for ${esc(platform)}${b.length > limit ? ' — too long for this platform' : ''}</small></div>
        <button class="btn" data-copy="${i}">Copy</button></div>`).join('');
      out.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', e => copyText(bios[Number(btn.dataset.copy)], e.currentTarget)));
    } catch (e) { out.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  });
}

/* ---- Instagram caption ---- */
export function normalizeHashtags(text) {
  const tags = String(text || '').split(/[\s,]+/).map(t => t.replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, '')).filter(Boolean);
  return [...new Set(tags.map(t => '#' + t))];
}

export function formatCaption(caption, hashtags = '', separator = 'blank') {
  const body = String(caption || '').replace(/\r\n/g, '\n').trim();
  if (!body) throw new Error('Write your caption first.');
  const tags = normalizeHashtags(hashtags);
  const joiner = separator === 'dots' ? '\n.\n.\n.\n' : '\n\n';
  const text = tags.length ? body + joiner + tags.join(' ') : body;
  return { text, hashtagCount: tags.length, charCount: text.length, overHashtags: tags.length > 30, overChars: text.length > 2200 };
}

export const instaCaptionMeta = { id: 'instagram-caption-formatter', name: 'Instagram Caption Formatter', category: 'social', icon: 'text', desc: 'Format a caption with a clean hashtag block, checked against Instagram’s 2,200-character and 30-hashtag limits.' };

export function mountInstaCaption(el) {
  el.innerHTML = `
    <label for="ig-cap">Caption</label><textarea id="ig-cap" rows="5" placeholder="Write your caption here…"></textarea>
    <label for="ig-tags">Hashtags (with or without #)</label><input id="ig-tags" placeholder="travel pakistan photography">
    <label for="ig-sep">Space before hashtags</label>
    <select id="ig-sep"><option value="blank">Blank line</option><option value="dots">Dots (classic style)</option></select>
    <div class="btn-row"><button class="btn primary" id="ig-run">Format Caption</button>
      <button class="btn" id="ig-copy">Copy Caption</button>
      <button class="btn" id="ig-dl">Download (.txt)</button></div>
    <div id="ig-out" class="result-box" aria-live="polite">Formatted caption appears here.</div>`;
  const out = el.querySelector('#ig-out');
  function run() {
    try {
      const r = formatCaption(el.querySelector('#ig-cap').value, el.querySelector('#ig-tags').value, el.querySelector('#ig-sep').value);
      out.textContent = r.text + `\n\n— ${r.charCount}/2200 characters · ${r.hashtagCount}/30 hashtags${r.overChars ? ' · TOO LONG for Instagram' : ''}${r.overHashtags ? ' · TOO MANY hashtags (Instagram allows 30)' : ''}`;
      return r;
    } catch (e) { out.textContent = e.message; return null; }
  }
  el.querySelector('#ig-run').addEventListener('click', run);
  el.querySelector('#ig-copy').addEventListener('click', e => { const r = run(); if (r) copyText(r.text, e.currentTarget); });
  el.querySelector('#ig-dl').addEventListener('click', () => { const r = run(); if (r) downloadFile('instagram-caption.txt', r.text); });
}
