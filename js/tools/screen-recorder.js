/* Tool 2 — Screen Recorder. Uses the browser's own screen-share picker
 * (getDisplayMedia) + MediaRecorder. The recording never leaves the device;
 * you download it as a video file when you stop. */
import { esc } from '../ui.js';

export const RECORDER_MIMES = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4',
];

export function pickMimeType(isSupported) {
  for (const m of RECORDER_MIMES) if (isSupported(m)) return m;
  return '';
}

export function recordingFileName(date, mimeType) {
  const pad = n => String(n).padStart(2, '0');
  const ext = String(mimeType || '').includes('mp4') ? 'mp4' : 'webm';
  return `nexora-recording-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}.${ext}`;
}

export function formatElapsed(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const pad = n => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

export const screenRecorderMeta = { id: 'screen-recorder', name: 'Screen Recorder', category: 'developer', icon: 'eye', desc: 'Record a tab, window or your whole screen with the browser’s own picker — download the video when you stop.' };

export function mountScreenRecorder(el) {
  el.innerHTML = `
    <p class="muted">Chrome will ask what to share — a tab, a window, or your whole screen. Tick “Share tab audio” in that picker if you want sound from a tab. The recording stays on your device.</p>
    <div class="big-timer" id="rec-time">00:00:00</div>
    <div class="btn-row">
      <button class="btn primary" id="rec-start">Start Recording</button>
      <button class="btn danger" id="rec-stop" disabled>Stop</button>
    </div>
    <div id="rec-out" aria-live="polite"></div>`;
  const out = el.querySelector('#rec-out');
  const timeEl = el.querySelector('#rec-time');
  const startBtn = el.querySelector('#rec-start');
  const stopBtn = el.querySelector('#rec-stop');
  let recorder = null, stream = null, chunks = [], timer = null, startedAt = 0;

  function cleanup() {
    clearInterval(timer); timer = null;
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; recorder = null;
    startBtn.disabled = false; stopBtn.disabled = true;
  }

  startBtn.addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || typeof MediaRecorder === 'undefined') {
      out.innerHTML = '<div class="result-box plain">Screen recording is not supported in this browser. Use desktop Chrome.</div>';
      return;
    }
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    } catch {
      out.innerHTML = '<div class="result-box plain">Recording was cancelled or permission was denied — nothing was recorded.</div>';
      return;
    }
    const mimeType = pickMimeType(m => MediaRecorder.isTypeSupported(m));
    chunks = [];
    recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const type = recorder.mimeType || mimeType || 'video/webm';
      const blob = new Blob(chunks, { type });
      const url = URL.createObjectURL(blob);
      const name = recordingFileName(new Date(), type);
      out.innerHTML = `
        <div class="result-box plain">Recording finished (${(blob.size / 1024 / 1024).toFixed(2)} MB, ${esc(formatElapsed(Date.now() - startedAt))}). Preview below, then download.</div>
        <video controls src="${url}" style="width:100%;border-radius:12px;margin-top:12px"></video>
        <div class="btn-row"><a class="btn gold" href="${url}" download="${esc(name)}">Download ${esc(name)}</a></div>`;
      cleanup();
    };
    stream.getVideoTracks()[0].addEventListener('ended', () => { if (recorder && recorder.state !== 'inactive') recorder.stop(); });
    recorder.start(1000);
    startedAt = Date.now();
    startBtn.disabled = true; stopBtn.disabled = false;
    out.innerHTML = '<div class="result-box plain">Recording… press Stop here, or use Chrome’s “Stop sharing” bar.</div>';
    timer = setInterval(() => { timeEl.textContent = formatElapsed(Date.now() - startedAt); }, 500);
  });

  stopBtn.addEventListener('click', () => { if (recorder && recorder.state !== 'inactive') recorder.stop(); });
}
