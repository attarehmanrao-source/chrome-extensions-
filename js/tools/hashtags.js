/* Tool 51 — Hashtag Generator (local suggestion-based tags; never live trend data). */
import { copyText, esc, toast } from '../ui.js';

/* Topic -> [keywords that match it, curated suggestion tags]. */
export const TOPIC_TAGS = {
  fitness: {
    keywords: ['fitness', 'gym', 'workout', 'exercise', 'health', 'weight', 'training', 'yoga'],
    tags: ['fitness', 'gymlife', 'workout', 'fitspo', 'healthylifestyle', 'gymmotivation', 'fitnessmotivation', 'trainhard', 'fitlife', 'exercise'],
  },
  food: {
    keywords: ['food', 'recipe', 'cooking', 'eat', 'restaurant', 'kitchen', 'baking', 'snack'],
    tags: ['foodie', 'foodlover', 'recipe', 'homemade', 'delicious', 'foodblogger', 'cooking', 'yum', 'instafood', 'foodphotography'],
  },
  travel: {
    keywords: ['travel', 'trip', 'tour', 'vacation', 'holiday', 'journey', 'adventure', 'explore', 'pakistan', 'karachi'],
    tags: ['travel', 'wanderlust', 'travelgram', 'adventure', 'explore', 'vacation', 'trip', 'travelphotography', 'instatravel', 'tourism'],
  },
  photography: {
    keywords: ['photo', 'photography', 'camera', 'picture', 'portrait', 'landscape', 'shot'],
    tags: ['photography', 'photooftheday', 'photographer', 'instagood', 'capture', 'photo', 'pics', 'lens', 'portrait', 'landscape'],
  },
  business: {
    keywords: ['business', 'startup', 'entrepreneur', 'marketing', 'brand', 'sales', 'shop', 'store'],
    tags: ['business', 'entrepreneur', 'startup', 'marketing', 'smallbusiness', 'success', 'branding', 'entrepreneurlife', 'hustle', 'growth'],
  },
  tech: {
    keywords: ['tech', 'ai', 'coding', 'programming', 'software', 'app', 'developer', 'computer', 'web'],
    tags: ['tech', 'technology', 'coding', 'programming', 'developer', 'software', 'ai', 'innovation', 'webdev', 'techlife'],
  },
  fashion: {
    keywords: ['fashion', 'style', 'outfit', 'clothes', 'dress', 'shoes', 'beauty', 'makeup'],
    tags: ['fashion', 'style', 'ootd', 'fashionblogger', 'outfit', 'beauty', 'trendy', 'instafashion', 'look', 'stylish'],
  },
  cricket: {
    keywords: ['cricket', 'psl', 'batsman', 'bowler', 'match', 'babar', 'pakistan cricket'],
    tags: ['cricket', 'cricketlover', 'psl', 'cricketfans', 'pakistancricket', 'cricketlife', 'cricketmatch', 'batsman', 'bowler', 'cricketworld'],
  },
  education: {
    keywords: ['education', 'study', 'student', 'learn', 'school', 'exam', 'teacher', 'course'],
    tags: ['education', 'learning', 'study', 'student', 'knowledge', 'studygram', 'learn', 'school', 'exam', 'motivation'],
  },
  music: {
    keywords: ['music', 'song', 'singer', 'poetry', 'shayari', 'singer', 'guitar', 'singer'],
    tags: ['music', 'song', 'musiclover', 'singer', 'melody', 'instamusic', 'songwriter', 'poetry', 'shayari', 'musician'],
  },
};

/** Pure: normalise one word into a hashtag body. */
export function hashtagify(word) {
  return word.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Pure: generate suggestion hashtags from free-form input. */
export function generateHashtags(input, { max = 30 } = {}) {
  const text = String(input || '').toLowerCase();
  const words = text.split(/[^a-z0-9]+/).filter(w => w.length >= 3);
  const matchedTopics = [];
  const tags = [];
  const add = (t) => { const h = hashtagify(t); if (h && !tags.includes(h)) tags.push(h); };
  for (const [topic, data] of Object.entries(TOPIC_TAGS)) {
    if (data.keywords.some(k => text.includes(k))) {
      matchedTopics.push(topic);
      data.tags.forEach(add);
    }
  }
  words.forEach(add);
  return { tags: tags.slice(0, max), matchedTopics };
}

export const hashtagMeta = {
  id: 'hashtag-generator', name: 'Hashtag Generator', category: 'social',
  icon: 'hash', desc: 'Hashtag suggestions for your posts — from a local list, not live trend data.',
};

export function mountHashtags(el) {
  el.innerHTML = `
    <label for="hg-input">Topic or keywords</label>
    <input id="hg-input" placeholder="e.g. cricket match in Karachi">
    <div class="btn-row">
      <button class="btn primary" id="hg-gen">Generate Hashtags</button>
      <button class="btn" id="hg-copy">Copy All</button>
    </div>
    <div id="hg-out"></div>
    <p class="muted">These are suggestions from a built-in list, based on your words — <b>not live trend data</b>. NEXORA does not check what is trending right now.</p>`;
  const out = el.querySelector('#hg-out');
  let current = [];

  function render() {
    if (!current.length) { out.innerHTML = '<div class="empty">Enter a topic above and press Generate Hashtags.</div>'; return; }
    out.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px">${current.map(t =>
      `<button class="btn" data-tag="#${esc(t)}" title="Copy #${esc(t)}">#${esc(t)}</button>`).join('')}</div>
      <p class="muted" style="margin-top:12px">${current.length} hashtag${current.length === 1 ? '' : 's'} — click any tag to copy it.</p>`;
    out.querySelectorAll('[data-tag]').forEach(b => b.addEventListener('click', (e) => copyText(b.dataset.tag, e.currentTarget)));
  }
  el.querySelector('#hg-gen').addEventListener('click', () => {
    const input = el.querySelector('#hg-input').value;
    if (!input.trim()) { toast('Type a topic or a few keywords first.'); return; }
    const { tags, matchedTopics } = generateHashtags(input);
    current = tags;
    render();
    if (matchedTopics.length) toast(`Matched topics: ${matchedTopics.join(', ')}`);
  });
  el.querySelector('#hg-copy').addEventListener('click', (e) => {
    if (!current.length) { toast('Generate hashtags first.'); return; }
    copyText(current.map(t => '#' + t).join(' '), e.currentTarget);
  });
  render();
}
