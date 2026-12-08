/* Bonus tool — Countdown & Stopwatch. */
import { toast } from '../ui.js';

/** Pure: remaining time between now and a target (ms). */
export function remainingMs(targetMs, nowMs) {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSec = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor(totalSec / 3600) % 24,
    minutes: Math.floor(totalSec / 60) % 60,
    seconds: totalSec % 60,
    done: diff <= 0,
  };
}
export function formatDuration(ms) {
  const totalSec = Math.floor(ms / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  const cs = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
  return `${h}:${m}:${s}.${cs}`;
}
export function formatRemaining(r) {
  return `${String(r.days).padStart(2, '0')}d ${String(r.hours).padStart(2, '0')}h ${String(r.minutes).padStart(2, '0')}m ${String(r.seconds).padStart(2, '0')}s`;
}

export const timeMeta = {
  id: 'countdown-stopwatch', name: 'Countdown & Stopwatch', category: 'productivity',
  icon: 'clock', desc: 'Count down to a date and time, or time anything with a stopwatch.',
};

export function mountTimeTools(el) {
  el.innerHTML = `
    <h3>Countdown</h3>
    <div class="row">
      <div><label for="cd-date">Target date &amp; time</label><input type="datetime-local" id="cd-date"></div>
      <div><label for="cd-label">Label (optional)</label><input id="cd-label" placeholder="e.g. New Year"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="cd-start">Start Countdown</button>
      <button class="btn" id="cd-stop">Stop</button></div>
    <div class="big-timer" id="cd-display">00d 00h 00m 00s</div>
    <p class="center muted" id="cd-name"></p>
    <hr style="border-color:var(--border);margin:26px 0">
    <h3>Stopwatch</h3>
    <div class="big-timer" id="sw-display">00:00:00.00</div>
    <div class="btn-row" style="justify-content:center">
      <button class="btn primary" id="sw-start">Start</button>
      <button class="btn" id="sw-lap">Lap</button>
      <button class="btn" id="sw-reset">Reset</button>
    </div>
    <div id="sw-laps"></div>`;
  // --- Countdown ---
  let cdTimer = null;
  const cdDisplay = el.querySelector('#cd-display');
  const cdName = el.querySelector('#cd-name');
  el.querySelector('#cd-start').addEventListener('click', () => {
    const v = el.querySelector('#cd-date').value;
    if (!v) { toast('Pick a target date and time first.'); return; }
    const target = new Date(v).getTime();
    if (Number.isNaN(target)) { toast('That date is not valid.'); return; }
    cdName.textContent = el.querySelector('#cd-label').value.trim() || 'Countdown';
    clearInterval(cdTimer);
    const tick = () => {
      const r = remainingMs(target, Date.now());
      cdDisplay.textContent = formatRemaining(r);
      if (r.done) { clearInterval(cdTimer); cdTimer = null; toast('Countdown finished!'); }
    };
    tick(); cdTimer = setInterval(tick, 250);
  });
  el.querySelector('#cd-stop').addEventListener('click', () => {
    clearInterval(cdTimer); cdTimer = null; cdDisplay.textContent = '00d 00h 00m 00s'; cdName.textContent = '';
  });
  // --- Stopwatch ---
  let swTimer = null, swStart = 0, swElapsed = 0;
  const swDisplay = el.querySelector('#sw-display');
  const lapsEl = el.querySelector('#sw-laps');
  const startBtn = el.querySelector('#sw-start');
  function renderSw() { swDisplay.textContent = formatDuration(swElapsed); }
  startBtn.addEventListener('click', () => {
    if (swTimer) {
      clearInterval(swTimer); swTimer = null; swElapsed = Date.now() - swStart;
      startBtn.textContent = 'Resume';
    } else {
      swStart = Date.now() - swElapsed;
      swTimer = setInterval(() => { swElapsed = Date.now() - swStart; renderSw(); }, 31);
      startBtn.textContent = 'Pause';
    }
  });
  el.querySelector('#sw-lap').addEventListener('click', () => {
    const n = lapsEl.children.length + 1;
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `<div class="grow"><b>Lap ${n}</b></div><span>${formatDuration(swElapsed)}</span>`;
    lapsEl.prepend(div);
  });
  el.querySelector('#sw-reset').addEventListener('click', () => {
    clearInterval(swTimer); swTimer = null; swElapsed = 0; lapsEl.innerHTML = '';
    startBtn.textContent = 'Start'; renderSw();
  });
}
