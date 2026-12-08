/* Tool 56 — Emoji Picker (local curated list; emojis are the tool's data here). */
import { copyText, esc } from '../ui.js';

/* [emoji, name, category] — curated locally, no network. */
export const EMOJI_DATA = [
  ['😀', 'grinning face', 'Smileys'], ['😃', 'grinning face with big eyes', 'Smileys'],
  ['😄', 'grinning face with smiling eyes', 'Smileys'], ['😁', 'beaming face with smiling eyes', 'Smileys'],
  ['😆', 'grinning squinting face', 'Smileys'], ['😅', 'grinning face with sweat', 'Smileys'],
  ['😂', 'face with tears of joy', 'Smileys'], ['🤣', 'rolling on the floor laughing', 'Smileys'],
  ['😊', 'smiling face with smiling eyes', 'Smileys'], ['😍', 'smiling face with heart-eyes', 'Smileys'],
  ['😘', 'face blowing a kiss', 'Smileys'], ['😎', 'smiling face with sunglasses', 'Smileys'],
  ['🤔', 'thinking face', 'Smileys'], ['😴', 'sleeping face', 'Smileys'],
  ['😢', 'crying face', 'Smileys'], ['😡', 'pouting face', 'Smileys'],
  ['🤗', 'smiling face with open hands', 'Smileys'], ['😜', 'winking face with tongue', 'Smileys'],
  ['🤩', 'star-struck', 'Smileys'], ['🥳', 'partying face', 'Smileys'],
  ['👍', 'thumbs up', 'People'], ['👎', 'thumbs down', 'People'],
  ['👏', 'clapping hands', 'People'], ['🙏', 'folded hands', 'People'],
  ['👋', 'waving hand', 'People'], ['🤝', 'handshake', 'People'],
  ['💪', 'flexed biceps', 'People'], ['👀', 'eyes', 'People'],
  ['🧑', 'person', 'People'], ['👨', 'man', 'People'],
  ['👩', 'woman', 'People'], ['👶', 'baby', 'People'],
  ['🐶', 'dog face', 'Animals'], ['🐱', 'cat face', 'Animals'],
  ['🦁', 'lion', 'Animals'], ['🐯', 'tiger face', 'Animals'],
  ['🐴', 'horse face', 'Animals'], ['🐮', 'cow face', 'Animals'],
  ['🐷', 'pig face', 'Animals'], ['🐵', 'monkey face', 'Animals'],
  ['🐔', 'chicken', 'Animals'], ['🐧', 'penguin', 'Animals'],
  ['🦋', 'butterfly', 'Animals'], ['🐝', 'honeybee', 'Animals'],
  ['🐘', 'elephant', 'Animals'], ['🦒', 'giraffe', 'Animals'],
  ['🍎', 'red apple', 'Food'], ['🍌', 'banana', 'Food'],
  ['🍓', 'strawberry', 'Food'], ['🍕', 'pizza', 'Food'],
  ['🍔', 'hamburger', 'Food'], ['🍟', 'french fries', 'Food'],
  ['🍦', 'soft ice cream', 'Food'], ['🍰', 'shortcake', 'Food'],
  ['☕', 'hot beverage', 'Food'], ['🍵', 'teacup without handle', 'Food'],
  ['🍩', 'doughnut', 'Food'], ['🎂', 'birthday cake', 'Food'],
  ['🍇', 'grapes', 'Food'], ['🍉', 'watermelon', 'Food'],
  ['⚽', 'soccer ball', 'Travel & Sport'], ['🏏', 'cricket game', 'Travel & Sport'],
  ['🏆', 'trophy', 'Travel & Sport'], ['🎯', 'direct hit', 'Travel & Sport'],
  ['✈️', 'airplane', 'Travel & Sport'], ['🚗', 'automobile', 'Travel & Sport'],
  ['🚲', 'bicycle', 'Travel & Sport'], ['🏖️', 'beach with umbrella', 'Travel & Sport'],
  ['🌍', 'globe showing Europe-Africa', 'Travel & Sport'], ['🌙', 'crescent moon', 'Travel & Sport'],
  ['☀️', 'sun', 'Travel & Sport'], ['🌧️', 'cloud with rain', 'Travel & Sport'],
  ['🎵', 'musical note', 'Activities'], ['🎬', 'clapper board', 'Activities'],
  ['🎨', 'artist palette', 'Activities'], ['📚', 'books', 'Activities'],
  ['💡', 'light bulb', 'Activities'], ['🎁', 'wrapped gift', 'Activities'],
  ['🎉', 'party popper', 'Activities'], ['🎊', 'confetti ball', 'Activities'],
  ['🎮', 'video game', 'Activities'], ['📷', 'camera', 'Activities'],
  ['🏠', 'house', 'Objects'], ['📱', 'mobile phone', 'Objects'],
  ['💻', 'laptop', 'Objects'], ['⌚', 'watch', 'Objects'],
  ['🔑', 'key', 'Objects'], ['🔒', 'locked', 'Objects'],
  ['💰', 'money bag', 'Objects'], ['🛒', 'shopping cart', 'Objects'],
  ['✏️', 'pencil', 'Objects'], ['📅', 'calendar', 'Objects'],
  ['❤️', 'red heart', 'Symbols'], ['💔', 'broken heart', 'Symbols'],
  ['⭐', 'star', 'Symbols'], ['🔥', 'fire', 'Symbols'],
  ['✅', 'check mark button', 'Symbols'], ['❌', 'cross mark', 'Symbols'],
  ['⚠️', 'warning', 'Symbols'], ['💯', 'hundred points', 'Symbols'],
  ['✨', 'sparkles', 'Symbols'], ['🎓', 'graduation cap', 'Symbols'],
];

export const EMOJI_CATEGORIES = [...new Set(EMOJI_DATA.map(e => e[2]))];

/** Pure: emojis in one category. */
export function emojisInCategory(category) {
  return EMOJI_DATA.filter(e => e[2] === category);
}

/** Pure: search by name (case-insensitive substring). */
export function searchEmojis(query) {
  const q = query.trim().toLowerCase();
  if (!q) return EMOJI_DATA;
  return EMOJI_DATA.filter(e => e[1].toLowerCase().includes(q) || e[2].toLowerCase().includes(q));
}

export const emojiPickerMeta = {
  id: 'emoji-picker', name: 'Emoji Picker', category: 'social',
  icon: 'smile', desc: 'Find any emoji by name or category and copy it in one click.',
};

export function mountEmojiPicker(el) {
  el.innerHTML = `
    <label for="em-search">Search emojis</label>
    <input id="em-search" type="search" placeholder="e.g. heart, fire, cricket…">
    <div class="btn-row" id="em-cats" style="margin-top:12px"></div>
    <div id="em-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;margin-top:16px"></div>
    <p class="muted">Click an emoji to copy it. ${EMOJI_DATA.length} emojis, stored locally — nothing is downloaded.</p>`;
  const grid = el.querySelector('#em-grid');
  const catsEl = el.querySelector('#em-cats');
  let activeCat = 'All';

  function render() {
    const q = el.querySelector('#em-search').value;
    let list = q.trim() ? searchEmojis(q) : (activeCat === 'All' ? EMOJI_DATA : emojisInCategory(activeCat));
    if (!list.length) { grid.innerHTML = '<div class="empty" style="grid-column:1/-1">No emoji matches that search.</div>'; return; }
    grid.innerHTML = list.map(([emoji, name]) =>
      `<button class="btn" data-emoji="${emoji}" title="${esc(name)}" style="font-size:26px;padding:10px 4px">${emoji}</button>`).join('');
    grid.querySelectorAll('[data-emoji]').forEach(b => b.addEventListener('click', (e) => copyText(b.dataset.emoji, e.currentTarget)));
  }
  catsEl.innerHTML = ['All', ...EMOJI_CATEGORIES].map(c =>
    `<button class="btn${c === activeCat ? ' primary' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  catsEl.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
    activeCat = b.dataset.cat;
    el.querySelector('#em-search').value = '';
    catsEl.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('primary', x.dataset.cat === activeCat));
    render();
  }));
  el.querySelector('#em-search').addEventListener('input', render);
  render();
}
