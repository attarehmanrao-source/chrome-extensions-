/* Tool 81 — Text to Speech (Web Speech API in the dashboard page). */
import { toast, esc } from '../ui.js';

const hasSpeech = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** Pure: clamp speech rate to the API range. */
export function clampRate(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(2, Math.max(0.5, n)) : 1;
}
/** Pure: clamp pitch to the API range. */
export function clampPitch(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(2, Math.max(0, n)) : 1;
}

/** Pure: pick the best voice for a preferred language, else the first voice. */
export function pickVoice(voices, preferredLang = 'en') {
  if (!voices || !voices.length) return null;
  const pref = String(preferredLang || 'en').toLowerCase();
  return voices.find(v => (v.lang || '').toLowerCase().startsWith(pref))
    || voices.find(v => v.default)
    || voices[0];
}

/** Pure: short label for a voice in the selector. */
export function voiceLabel(v) {
  return `${v.name} (${v.lang})${v.default ? ' — default' : ''}`;
}

export const ttsMeta = {
  id: 'text-to-speech', name: 'Text to Speech', category: 'text',
  icon: 'megaphone', desc: 'Hear any text read aloud, with voice, speed and pitch controls.',
};

export async function mountTTS(el) {
  if (!hasSpeech()) {
    el.innerHTML = '<div class="result-box error-box">Speech synthesis is not available in this browser. Text to Speech needs a browser with the Web Speech API (Chrome and Edge support it).</div>';
    return;
  }
  el.innerHTML = `
    <label for="tts-text">Text to read aloud</label>
    <textarea id="tts-text" rows="6" placeholder="Type or paste text here…"></textarea>
    <div class="row">
      <div><label for="tts-voice">Voice</label><select id="tts-voice"><option value="">Loading voices…</option></select></div>
      <div><label for="tts-rate">Speed: <span id="tts-rate-val">1.0×</span></label><input type="range" id="tts-rate" min="0.5" max="2" step="0.1" value="1"></div>
      <div><label for="tts-pitch">Pitch: <span id="tts-pitch-val">1.0</span></label><input type="range" id="tts-pitch" min="0" max="2" step="0.1" value="1"></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="tts-speak">Speak</button>
      <button class="btn" id="tts-stop">Stop</button>
    </div>
    <p class="muted" id="tts-status">Voices come from your browser and operating system — if the list is empty, your system has no speech voices installed.</p>`;
  const voiceSel = el.querySelector('#tts-voice');
  const statusEl = el.querySelector('#tts-status');

  function loadVoices() {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) {
      voiceSel.innerHTML = '<option value="">No voices available</option>';
      statusEl.textContent = 'No speech voices were found on this device. Install a voice in your operating system settings and reload the dashboard.';
      return;
    }
    const best = pickVoice(voices, 'en');
    voiceSel.innerHTML = voices.map(v => `<option value="${esc(v.name)}" ${best && v.name === best.name ? 'selected' : ''}>${esc(voiceLabel(v))}</option>`).join('');
    statusEl.textContent = `${voices.length} voice${voices.length === 1 ? '' : 's'} available from your browser.`;
  }
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;

  el.querySelector('#tts-rate').addEventListener('input', e => {
    el.querySelector('#tts-rate-val').textContent = clampRate(e.target.value).toFixed(1) + '×';
  });
  el.querySelector('#tts-pitch').addEventListener('input', e => {
    el.querySelector('#tts-pitch-val').textContent = clampPitch(e.target.value).toFixed(1);
  });
  el.querySelector('#tts-speak').addEventListener('click', () => {
    const text = el.querySelector('#tts-text').value.trim();
    if (!text) { toast('Type some text first.'); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const chosen = voices.find(v => v.name === voiceSel.value) || pickVoice(voices, 'en');
    if (chosen) u.voice = chosen;
    u.rate = clampRate(el.querySelector('#tts-rate').value);
    u.pitch = clampPitch(el.querySelector('#tts-pitch').value);
    u.onerror = () => toast('Speech failed — try another voice.');
    window.speechSynthesis.speak(u);
  });
  el.querySelector('#tts-stop').addEventListener('click', () => {
    window.speechSynthesis.cancel();
    toast('Speech stopped');
  });
}
