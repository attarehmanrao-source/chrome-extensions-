/* Tool 82 — Speech to Text (Web Speech API, Chrome's speech recognition).
 * Runs entirely in the dashboard page; Chrome sends the audio to Google's
 * speech service for recognition, so this tool needs a microphone and an
 * internet connection. The view says so plainly. Nothing is stored anywhere
 * except the transcript you keep in this browser. */
import { copyText } from '../ui.js';

/** Pure: append a final recognised phrase to the transcript (one space between parts). */
export function appendTranscript(existing, phrase) {
  const base = String(existing || '').trim();
  const add = String(phrase || '').trim();
  if (!add) return base;
  return base ? `${base} ${add}` : add;
}

/** The recognition languages offered in the view. */
export const STT_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'ur-PK', label: 'Urdu (Pakistan)' },
  { code: 'ar-SA', label: 'Arabic (Saudi Arabia)' },
  { code: 'hi-IN', label: 'Hindi (India)' },
  { code: 'es-ES', label: 'Spanish (Spain)' },
  { code: 'fr-FR', label: 'French (France)' },
  { code: 'de-DE', label: 'German (Germany)' },
];

/** True only where the browser offers speech recognition. */
export function hasSpeechRecognition() {
  return typeof window !== 'undefined'
    && (typeof window.SpeechRecognition === 'function' || typeof window.webkitSpeechRecognition === 'function');
}

export const speechToTextMeta = {
  id: 'speech-to-text', name: 'Speech to Text', category: 'text',
  icon: 'mic', desc: 'Turn your voice into text with the microphone. Chrome’s speech recognition needs internet access.',
};

export function mountSpeechToText(el) {
  el.innerHTML = `
    ${hasSpeechRecognition() ? '' : '<div class="result-box">Speech recognition is not available in this browser. It works in Chrome on desktop — other browsers may not offer it.</div>'}
    <p class="muted">Press Start and speak — your words appear below as you talk. Chrome’s speech recognition sends audio to Google to recognise it, so this needs a microphone and internet. Your transcript stays in this browser.</p>
    <div class="row">
      <div><label for="stt-lang">Language</label>
        <select id="stt-lang">${STT_LANGUAGES.map(l => `<option value="${l.code}">${l.label}</option>`).join('')}</select></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="stt-start" ${hasSpeechRecognition() ? '' : 'disabled'}>Start Listening</button>
      <button class="btn" id="stt-stop" disabled>Stop</button>
      <button class="btn" id="stt-copy">Copy Transcript</button>
      <button class="btn" id="stt-clear">Clear</button>
    </div>
    <div class="row">
      <div><label for="stt-out">Transcript</label>
        <textarea id="stt-out" rows="6" placeholder="Your speech will appear here…"></textarea></div>
    </div>
    <p class="muted" id="stt-status"></p>`;
  const statusEl = el.querySelector('#stt-status');
  const outEl = el.querySelector('#stt-out');
  const startBtn = el.querySelector('#stt-start');
  const stopBtn = el.querySelector('#stt-stop');
  let recognition = null;
  let finalText = '';
  let interimText = '';

  function show() { outEl.value = appendTranscript(finalText, interimText); }

  startBtn.addEventListener('click', () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SR();
    recognition.lang = el.querySelector('#stt-lang').value;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) finalText = appendTranscript(finalText, res[0].transcript);
        else interim += res[0].transcript;
      }
      interimText = interim;
      show();
    };
    recognition.onerror = (event) => {
      const msg = event && event.error ? event.error : 'unknown error';
      statusEl.textContent = msg === 'not-allowed'
        ? 'Microphone access was blocked — allow microphone access for this page and try again.'
        : msg === 'no-speech'
          ? 'No speech was heard — try again, closer to the microphone.'
          : 'Speech recognition stopped: ' + msg;
      stopListening();
    };
    recognition.onend = () => { stopListening(); };
    try {
      recognition.start();
      startBtn.disabled = true;
      stopBtn.disabled = false;
      statusEl.textContent = 'Listening… speak now.';
    } catch (e) {
      statusEl.textContent = 'Could not start listening: ' + e.message;
      recognition = null;
    }
  });
  function stopListening() {
    if (recognition) { try { recognition.stop(); } catch { /* already stopped */ } recognition = null; }
    interimText = '';
    show();
    startBtn.disabled = !hasSpeechRecognition();
    stopBtn.disabled = true;
    if (!statusEl.textContent.startsWith('Microphone') && !statusEl.textContent.startsWith('No speech') && !statusEl.textContent.startsWith('Speech recognition stopped')) {
      statusEl.textContent = 'Stopped listening.';
    }
  }
  stopBtn.addEventListener('click', stopListening);
  el.querySelector('#stt-copy').addEventListener('click', (e) => copyText(outEl.value, e.currentTarget));
  el.querySelector('#stt-clear').addEventListener('click', () => {
    finalText = ''; interimText = ''; outEl.value = ''; statusEl.textContent = 'Transcript cleared.';
  });
}
