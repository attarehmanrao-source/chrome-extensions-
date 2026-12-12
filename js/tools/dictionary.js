/* Tools 88 & 89 — Online Dictionary and Word Pronunciation.
 * Definitions come from dictionaryapi.dev — a free public dictionary API
 * that needs no key. The extension requests host permission for that one
 * API only. When the API cannot be reached, the view says so instead of
 * inventing a definition. Pronunciation uses the Web Speech API to speak
 * the word aloud. */
import { copyText, esc } from '../ui.js';

/** The one external host this tool talks to (host permission in the manifest). */
export const DICTIONARY_API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

/** Pure: the API URL for a word (lowercased, trimmed, encoded). */
export function dictionaryUrl(word) {
  return DICTIONARY_API + encodeURIComponent(String(word || '').trim().toLowerCase());
}

/** Pure: a single word is letters, hyphens or apostrophes only. */
export function validDictionaryWord(word) {
  return /^[a-zA-Z][a-zA-Z'-]*$/.test(String(word || '').trim());
}

/**
 * Pure: reshape one dictionaryapi.dev entry into the fields the view needs.
 * Returns null for an empty or malformed entry — never a made-up definition.
 */
export function parseDictionaryEntry(json) {
  const entry = Array.isArray(json) ? json[0] : json;
  if (!entry || typeof entry !== 'object' || !entry.word) return null;
  const phonetic = (entry.phonetics || []).find(p => p && p.text);
  const meanings = (entry.meanings || []).map(m => ({
    partOfSpeech: m.partOfSpeech || '',
    definitions: (m.definitions || []).slice(0, 5).map(d => ({
      definition: d.definition || '',
      example: d.example || '',
      synonyms: (d.synonyms || []).slice(0, 6),
      antonyms: (d.antonyms || []).slice(0, 6),
    })),
    synonyms: (m.synonyms || []).slice(0, 8),
    antonyms: (m.antonyms || []).slice(0, 8),
  })).filter(m => m.definitions.length);
  if (!meanings.length) return null;
  return {
    word: entry.word,
    phonetic: phonetic ? phonetic.text : '',
    meanings,
    sourceUrls: (entry.sourceUrls || []).slice(0, 2),
  };
}

/** Pure: pick a voice for a language, preferring an exact language match. */
export function pickVoiceForLang(voices, lang) {
  const list = Array.isArray(voices) ? voices : [];
  if (!list.length) return null;
  return list.find(v => v.lang === lang)
    || list.find(v => v.lang && v.lang.startsWith(String(lang).split('-')[0]))
    || list.find(v => v.default)
    || list[0];
}

export const dictionaryMeta = {
  id: 'online-dictionary', name: 'Online Dictionary', category: 'text',
  icon: 'book', desc: 'Meanings, examples and synonyms for any English word, from the free dictionaryapi.dev service.',
};
export const pronunciationMeta = {
  id: 'word-pronunciation', name: 'Word Pronunciation Tool', category: 'text',
  icon: 'speaker', desc: 'Hear how a word is pronounced and see its phonetic spelling.',
};

async function fetchEntry(word) {
  const res = await fetch(dictionaryUrl(word));
  if (res.status === 404) throw new Error('not-found');
  if (!res.ok) throw new Error('The dictionary service answered with HTTP ' + res.status + '.');
  const data = await res.json();
  const parsed = parseDictionaryEntry(data);
  if (!parsed) throw new Error('The dictionary service returned a reply NEXORA could not read.');
  return parsed;
}

export async function mountDictionary(el) {
  el.innerHTML = `
    <p class="muted">Meanings come from <b>dictionaryapi.dev</b>, a free public dictionary service — this tool needs internet. If the service is down, the view says so; NEXORA never invents a definition.</p>
    <div class="row">
      <div><label for="dict-word">Word</label>
        <input id="dict-word" type="text" placeholder="serendipity" autocomplete="off"></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="dict-lookup">Look Up</button>
    </div>
    <p class="muted" id="dict-status"></p>
    <div id="dict-result"></div>`;
  const statusEl = el.querySelector('#dict-status');
  const resultEl = el.querySelector('#dict-result');
  async function lookup() {
    const word = el.querySelector('#dict-word').value;
    if (!validDictionaryWord(word)) {
      statusEl.textContent = 'Enter a single English word (letters, hyphens and apostrophes only).';
      return;
    }
    statusEl.textContent = 'Looking up…';
    resultEl.innerHTML = '';
    try {
      const entry = await fetchEntry(word);
      statusEl.textContent = '';
      resultEl.innerHTML = `
        <div class="result-box">
          <b style="font-size:20px">${esc(entry.word)}</b>
          ${entry.phonetic ? `<span class="muted"> ${esc(entry.phonetic)}</span>` : ''}
          ${entry.meanings.map(m => `
            <div style="margin-top:10px"><b>${esc(m.partOfSpeech)}</b>
              <ol>${m.definitions.map(d => `<li>${esc(d.definition)}
                ${d.example ? `<br><i>“${esc(d.example)}”</i>` : ''}
                ${d.synonyms.length ? `<br><span class="muted">Similar: ${esc(d.synonyms.join(', '))}</span>` : ''}
                ${d.antonyms.length ? `<br><span class="muted">Opposite: ${esc(d.antonyms.join(', '))}</span>` : ''}
              </li>`).join('')}</ol>
            </div>`).join('')}
          ${entry.sourceUrls.length ? `<p class="muted">Source: ${esc(entry.sourceUrls[0])}</p>` : ''}
        </div>`;
    } catch (e) {
      statusEl.textContent = e.message === 'not-found'
        ? `No definition found for “${word}”. Check the spelling, or try another word.`
        : 'Could not reach the dictionary service: ' + e.message + ' Check your internet connection and try again.';
    }
  }
  el.querySelector('#dict-lookup').addEventListener('click', lookup);
  el.querySelector('#dict-word').addEventListener('keydown', (e) => { if (e.key === 'Enter') lookup(); });
}

export async function mountPronunciation(el) {
  const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;
  el.innerHTML = `
    ${hasTTS ? '' : '<div class="result-box">Speech is not available in this browser. Pronunciation works in Chrome on desktop.</div>'}
    <p class="muted">Type a word to hear it spoken aloud and see its phonetic spelling (from dictionaryapi.dev, which needs internet). If this browser has no voices installed, the view says so.</p>
    <div class="row">
      <div><label for="pr-word">Word</label>
        <input id="pr-word" type="text" placeholder="pronunciation" autocomplete="off"></div>
      <div><label for="pr-rate">Speed</label>
        <select id="pr-rate"><option value="0.7">Slow</option><option value="1" selected>Normal</option><option value="1.3">Fast</option></select></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="pr-speak" ${hasTTS ? '' : 'disabled'}>Hear It</button>
      <button class="btn" id="pr-copy">Copy Word</button>
    </div>
    <p class="muted" id="pr-phonetic"></p>
    <p class="muted" id="pr-status"></p>`;
  const statusEl = el.querySelector('#pr-status');
  const phoneticEl = el.querySelector('#pr-phonetic');
  el.querySelector('#pr-speak').addEventListener('click', async () => {
    const word = el.querySelector('#pr-word').value.trim();
    if (!validDictionaryWord(word)) {
      statusEl.textContent = 'Enter a single English word first.';
      return;
    }
    // Phonetic spelling from the free dictionary (best effort — speech still works without it).
    try {
      const entry = await fetchEntry(word);
      phoneticEl.textContent = entry.phonetic ? `Phonetic: ${entry.phonetic}` : 'No phonetic spelling was listed for this word.';
    } catch {
      phoneticEl.textContent = 'Phonetic spelling is unavailable right now (dictionary service unreachable) — the spoken version below still works.';
    }
    const voices = speechSynthesis.getVoices();
    const voice = pickVoiceForLang(voices, 'en-US');
    if (!voices.length) {
      statusEl.textContent = 'This browser reports no speech voices — install a voice in your system settings, then try again.';
      return;
    }
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = 'en-US';
    utter.rate = Number(el.querySelector('#pr-rate').value) || 1;
    if (voice) utter.voice = voice;
    utter.onerror = () => { statusEl.textContent = 'Speech failed on this device.'; };
    speechSynthesis.speak(utter);
    statusEl.textContent = `Speaking “${word}”.`;
  });
  el.querySelector('#pr-copy').addEventListener('click', (e) => copyText(el.querySelector('#pr-word').value.trim(), e.currentTarget));
  if (hasTTS && typeof speechSynthesis.getVoices === 'function') {
    speechSynthesis.getVoices();
    speechSynthesis.onvoiceschanged = () => { /* voices load async — picked at speak time */ };
  }
}
