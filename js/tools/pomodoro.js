/* Tool 43 — Focus Pomodoro Timer (local, in-page timer + visual alert). */
import { storeGet, storeSet } from '../storage.js';
import { toast } from '../ui.js';

const SETTINGS_KEY = 'pomodoro-settings';
export const DEFAULT_SETTINGS = { focusMin: 25, shortMin: 5, longMin: 15, longEvery: 4 };

/** Pure: clamp user settings to sane ranges. */
export function clampPomodoroSettings(raw = {}) {
  const clamp = (v, lo, hi, dflt) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : dflt;
  };
  return {
    focusMin: clamp(raw.focusMin, 1, 180, DEFAULT_SETTINGS.focusMin),
    shortMin: clamp(raw.shortMin, 1, 60, DEFAULT_SETTINGS.shortMin),
    longMin: clamp(raw.longMin, 1, 90, DEFAULT_SETTINGS.longMin),
    longEvery: clamp(raw.longEvery, 2, 8, DEFAULT_SETTINGS.longEvery),
  };
}

/** Pure: seconds for a phase under given settings. */
export function pomodoroPhaseSeconds(mode, settings) {
  const s = clampPomodoroSettings(settings);
  if (mode === 'short') return s.shortMin * 60;
  if (mode === 'long') return s.longMin * 60;
  return s.focusMin * 60;
}

/** Pure: next phase after the current one ends. */
export function pomodoroNextPhase({ mode, completedFocus }, settings) {
  const s = clampPomodoroSettings(settings);
  if (mode === 'focus') {
    const done = completedFocus + 1;
    return { mode: done % s.longEvery === 0 ? 'long' : 'short', completedFocus: done };
  }
  return { mode: 'focus', completedFocus };
}

/** Pure: MM:SS clock string. */
export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function phaseLabel(mode) {
  return mode === 'focus' ? 'Focus' : mode === 'short' ? 'Short Break' : 'Long Break';
}

export const pomodoroMeta = {
  id: 'pomodoro-timer', name: 'Focus Pomodoro Timer', category: 'productivity',
  icon: 'clock', desc: 'Timed focus sessions with short and long breaks, and a cycle count.',
};

export async function mountPomodoro(el) {
  const settings = clampPomodoroSettings(await storeGet(SETTINGS_KEY, DEFAULT_SETTINGS));
  el.innerHTML = `
    <div class="row">
      <div><label for="pm-focus">Focus (minutes)</label><input type="number" id="pm-focus" min="1" max="180" value="${settings.focusMin}"></div>
      <div><label for="pm-short">Short break (minutes)</label><input type="number" id="pm-short" min="1" max="60" value="${settings.shortMin}"></div>
      <div><label for="pm-long">Long break (minutes)</label><input type="number" id="pm-long" min="1" max="90" value="${settings.longMin}"></div>
      <div><label for="pm-every">Long break every (focus sessions)</label><input type="number" id="pm-every" min="2" max="8" value="${settings.longEvery}"></div>
    </div>
    <div class="btn-row"><button class="btn primary" id="pm-apply">Apply Settings</button></div>
    <div class="big-timer" id="pm-display">${formatClock(pomodoroPhaseSeconds('focus', settings))}</div>
    <p class="center"><b id="pm-mode">Focus</b> · <span id="pm-cycles">0 focus sessions done</span></p>
    <div class="btn-row" style="justify-content:center">
      <button class="btn primary" id="pm-start">Start</button>
      <button class="btn" id="pm-reset">Reset</button>
    </div>
    <p class="muted center" id="pm-note">The timer runs on this page. Keep the dashboard open — when a phase ends the timer flashes and shows a message.</p>`;
  let current = { mode: 'focus', completedFocus: 0 };
  let remaining = pomodoroPhaseSeconds('focus', settings);
  let timer = null;
  let liveSettings = settings;
  const display = el.querySelector('#pm-display');
  const modeEl = el.querySelector('#pm-mode');
  const cyclesEl = el.querySelector('#pm-cycles');
  const startBtn = el.querySelector('#pm-start');

  function render() {
    display.textContent = formatClock(remaining);
    modeEl.textContent = phaseLabel(current.mode);
    cyclesEl.textContent = `${current.completedFocus} focus session${current.completedFocus === 1 ? '' : 's'} done`;
  }
  function flash() {
    display.style.color = 'var(--gold)';
    setTimeout(() => { display.style.color = ''; }, 3000);
  }
  function tick() {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(timer); timer = null;
      const finished = phaseLabel(current.mode);
      current = pomodoroNextPhase(current, liveSettings);
      remaining = pomodoroPhaseSeconds(current.mode, liveSettings);
      render(); flash();
      startBtn.textContent = 'Start';
      toast(`${finished} finished — ${phaseLabel(current.mode)} started.`);
    }
    render();
  }
  startBtn.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer); timer = null; startBtn.textContent = 'Resume';
    } else {
      timer = setInterval(tick, 1000); startBtn.textContent = 'Pause';
    }
  });
  el.querySelector('#pm-reset').addEventListener('click', () => {
    clearInterval(timer); timer = null;
    current = { mode: 'focus', completedFocus: 0 };
    remaining = pomodoroPhaseSeconds('focus', liveSettings);
    startBtn.textContent = 'Start'; render(); toast('Pomodoro reset');
  });
  el.querySelector('#pm-apply').addEventListener('click', async () => {
    liveSettings = clampPomodoroSettings({
      focusMin: el.querySelector('#pm-focus').value,
      shortMin: el.querySelector('#pm-short').value,
      longMin: el.querySelector('#pm-long').value,
      longEvery: el.querySelector('#pm-every').value,
    });
    await storeSet(SETTINGS_KEY, liveSettings);
    clearInterval(timer); timer = null;
    current = { mode: 'focus', completedFocus: 0 };
    remaining = pomodoroPhaseSeconds('focus', liveSettings);
    startBtn.textContent = 'Start'; render(); toast('Pomodoro settings saved');
  });
  render();
}
