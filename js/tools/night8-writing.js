/* Night 8 writing & study tools: outline builder, headline ideas, writing
 * goal tracker, study schedule planner, exam countdown, quiz builder.
 * All local. Headline ideas are honest local templates, not AI. */
import { copyText, downloadFile, esc } from '../ui.js';
import { storeGet, storeSet } from '../storage.js';

function reqText(v, label) {
  const s = String(v ?? '').trim();
  if (!s) throw new Error(`${label} is required.`);
  return s;
}
function posNum(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${label} must be a number greater than 0.`);
  return n;
}
function parseDateOnly(s, label = 'Date') {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? '').trim());
  if (!m) throw new Error(`${label} must be in YYYY-MM-DD format.`);
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3])
    throw new Error(`${label} is not a real calendar date.`);
  return ms;
}
export function todayString(now = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
const isoOf = ms => new Date(ms).toISOString().slice(0, 10);

/* ---- Outline Builder ---- */
export function buildOutline({ title = '', lines = '' } = {}) {
  const raw = Array.isArray(lines) ? lines : String(lines ?? '').split('\n');
  const items = [];
  const counters = [0, 0, 0];
  for (const line of raw) {
    if (!String(line).trim()) continue;
    const indent = String(line).match(/^[ \t]*/)[0].replace(/\t/g, '  ').length;
    const level = Math.min(2, Math.floor(indent / 2));
    counters[level]++;
    for (let i = level + 1; i < 3; i++) counters[i] = 0;
    if (level > 0 && counters[level - 1] === 0) counters[level - 1] = 1;
    const number = counters.slice(0, level + 1).join('.');
    items.push({ level, text: String(line).trim(), number });
  }
  if (!items.length) throw new Error('Add at least one outline line. Indent with 2 spaces for a sub-point.');
  const head = String(title ?? '').trim();
  const text = (head ? head + '\n' : '') +
    items.map(i => `${'  '.repeat(i.level)}${i.number} ${i.text}`).join('\n');
  const markdown = (head ? `# ${head}\n\n` : '') +
    items.map(i => `${'  '.repeat(i.level)}- ${i.text}`).join('\n');
  return { title: head, items, text, markdown, topLevel: items.filter(i => i.level === 0).length };
}
export const outlineMeta = { id: 'outline-builder', name: 'Outline Builder', category: 'text', icon: 'note', desc: 'Turn indented lines into a numbered outline or Markdown list.' };
export function mountOutline(el) {
  el.innerHTML = `
    <label for="ol-title">Title</label><input id="ol-title" value="How to Start Freelancing">
    <label for="ol-lines">Outline lines (indent 2 spaces for a sub-point)</label>
    <textarea id="ol-lines" rows="8">Introduction
Choose a skill
  Check demand
  Learn the basics
Make your profile
Send proposals
Conclusion</textarea>
    <div class="btn-row"><button class="btn primary" id="ol-run">Build Outline</button>
    <button class="btn" id="ol-copy">Copy</button><button class="btn" id="ol-md">Copy Markdown</button>
    <button class="btn" id="ol-dl">Download .txt</button></div>
    <div id="ol-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#ol-out'); let last = null;
  const run = () => {
    try {
      last = buildOutline({ title: el.querySelector('#ol-title').value, lines: el.querySelector('#ol-lines').value });
      out.innerHTML = `<strong>${last.items.length} points, ${last.topLevel} main sections</strong><br>` +
        last.items.map(i => `${'&nbsp;&nbsp;'.repeat(i.level)}${esc(i.number)} ${esc(i.text)}`).join('<br>');
    } catch (e) { last = null; out.textContent = e.message; }
  };
  el.querySelector('#ol-run').addEventListener('click', run);
  el.querySelectorAll('input,textarea').forEach(i => i.addEventListener('input', run));
  el.querySelector('#ol-copy').addEventListener('click', e => last && copyText(last.text, e.currentTarget));
  el.querySelector('#ol-md').addEventListener('click', e => last && copyText(last.markdown, e.currentTarget));
  el.querySelector('#ol-dl').addEventListener('click', () => last && downloadFile('outline.txt', last.text));
  run();
}

/* ---- Headline Idea Generator (local templates, honestly labelled) ---- */
const HEADLINE_TEMPLATES = [
  'How to {topic} Without Wasting Time',
  '{n} Simple Ways to {topic} This Week',
  'The Beginner Guide to {topic}',
  'What Nobody Tells You About {topic}',
  '{topic}: A Step-by-Step Plan That Works',
  'Stop Making These {topic} Mistakes',
  'How {audience} Can {topic} With Confidence',
  'The Honest Truth About {topic}',
  '{n} {topic} Tips You Can Use Today',
  'From Zero to Results: {topic} Explained Simply',
  'Why {topic} Matters More Than You Think',
  'A Practical Checklist for {topic}',
];
export function generateHeadlines({ topic, audience = 'beginners', count = 10 } = {}) {
  const t = reqText(topic, 'Topic');
  const a = String(audience ?? '').trim() || 'beginners';
  const n = Math.max(1, Math.min(12, Math.floor(Number(count) || 10)));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const out = [];
  for (let i = 0; i < HEADLINE_TEMPLATES.length && out.length < n; i++) {
    const h = cap(HEADLINE_TEMPLATES[i]
      .replaceAll('{topic}', t).replaceAll('{audience}', a)
      .replaceAll('{n}', String(3 + (i % 8))));
    if (!out.includes(h)) out.push(h);
  }
  return out;
}
export const headlineMeta = { id: 'headline-idea-generator', name: 'Headline Idea Generator', category: 'text', icon: 'text', desc: 'Headline ideas from proven local templates. Not AI, no trend data.' };
export function mountHeadlines(el) {
  el.innerHTML = `
    <div class="row"><div><label for="hl-topic">Topic</label><input id="hl-topic" value="learn SEO"></div>
    <div><label for="hl-aud">Audience</label><input id="hl-aud" value="small business owners"></div></div>
    <div class="btn-row"><button class="btn primary" id="hl-run">Generate Ideas</button>
    <button class="btn" id="hl-copy">Copy All</button></div>
    <div id="hl-out" class="result-box plain" aria-live="polite"></div>
    <p class="muted">These are local headline templates filled with your topic. This is not AI and uses no live trend data.</p>`;
  const out = el.querySelector('#hl-out'); let last = [];
  const run = () => {
    try {
      last = generateHeadlines({ topic: el.querySelector('#hl-topic').value, audience: el.querySelector('#hl-aud').value });
      out.innerHTML = last.map((h, i) => `${i + 1}. ${esc(h)}`).join('<br>');
    } catch (e) { last = []; out.textContent = e.message; }
  };
  el.querySelector('#hl-run').addEventListener('click', run);
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  el.querySelector('#hl-copy').addEventListener('click', e => last.length && copyText(last.join('\n'), e.currentTarget));
  run();
}

/* ---- Writing Goal Tracker ---- */
export function writingGoalProgress({ dailyGoal, entries = [], today = todayString() } = {}) {
  const goal = posNum(dailyGoal, 'Daily word goal');
  parseDateOnly(today, 'Today');
  if (!Array.isArray(entries)) throw new Error('Entries must be a list.');
  const byDate = new Map();
  for (const e of entries) {
    if (!e || !e.date) continue;
    parseDateOnly(e.date, 'Entry date');
    const words = Number(e.words);
    if (!Number.isFinite(words) || words < 0) throw new Error('Entry words must be 0 or more.');
    byDate.set(e.date, (byDate.get(e.date) || 0) + words);
  }
  const todayWords = byDate.get(today) || 0;
  const total = [...byDate.values()].reduce((a, b) => a + b, 0);
  let streak = 0;
  let cursor = parseDateOnly(today);
  if ((byDate.get(isoOf(cursor)) || 0) < goal) cursor -= 86400000; // today still in progress
  while ((byDate.get(isoOf(cursor)) || 0) >= goal) { streak++; cursor -= 86400000; }
  let last7 = 0;
  for (let i = 0; i < 7; i++) last7 += byDate.get(isoOf(parseDateOnly(today) - i * 86400000)) || 0;
  return {
    goal, todayWords, remainingToday: Math.max(0, goal - todayWords),
    percentToday: Math.min(100, Math.round(todayWords / goal * 100)),
    goalMetToday: todayWords >= goal, streak, totalWords: total,
    last7Words: last7, dailyAverage7: Math.round(last7 / 7),
    daysLogged: byDate.size,
  };
}
export function logWritingWords(entries, date, words) {
  parseDateOnly(date, 'Date');
  const w = Number(words);
  if (!Number.isFinite(w) || w < 0) throw new Error('Words must be 0 or more.');
  const list = Array.isArray(entries) ? entries.filter(e => e && e.date !== date) : [];
  return [...list, { date, words: w }].sort((a, b) => a.date.localeCompare(b.date));
}
export const writingGoalMeta = { id: 'writing-goal-tracker', name: 'Writing Goal Tracker', category: 'text', icon: 'check', desc: 'Set a daily word goal, log words, and see your streak. Saved locally.' };
export async function mountWritingGoal(el) {
  el.innerHTML = `<div class="result-box plain">Loading your writing log…</div>`;
  let state = await storeGet('writingGoal', { goal: 500, entries: [] });
  const render = () => {
    const today = todayString();
    const todayEntry = state.entries.find(e => e.date === today);
    let summary = '';
    try {
      const p = writingGoalProgress({ dailyGoal: state.goal, entries: state.entries, today });
      summary = `<strong>Today: ${p.todayWords} / ${p.goal} words (${p.percentToday}%)</strong><br>` +
        (p.goalMetToday ? 'Goal met today. Well done.<br>' : `${p.remainingToday} words left today.<br>`) +
        `Streak: ${p.streak} day(s) · Last 7 days: ${p.last7Words} words (avg ${p.dailyAverage7}/day) · Total logged: ${p.totalWords} words`;
    } catch (e) { summary = esc(e.message); }
    el.innerHTML = `
      <div class="row"><div><label for="wg-goal">Daily word goal</label>
      <input type="number" id="wg-goal" min="1" value="${esc(String(state.goal))}"></div>
      <div><label for="wg-words">Words written today (${esc(today)})</label>
      <input type="number" id="wg-words" min="0" value="${todayEntry ? esc(String(todayEntry.words)) : ''}" placeholder="e.g. 350"></div></div>
      <div class="btn-row"><button class="btn primary" id="wg-save">Save</button></div>
      <div class="result-box plain" aria-live="polite">${summary}</div>
      <p class="muted">Your log is saved only in this browser.</p>`;
    el.querySelector('#wg-save').addEventListener('click', async () => {
      try {
        state = {
          goal: posNum(el.querySelector('#wg-goal').value, 'Daily word goal'),
          entries: logWritingWords(state.entries, today, el.querySelector('#wg-words').value || 0),
        };
        await storeSet('writingGoal', state); render();
      } catch (e) { el.querySelector('.result-box').textContent = e.message; }
    });
  };
  render();
}

/* ---- Study Schedule Planner ---- */
export function parseSubjects(text) {
  const out = [];
  for (const line of String(text ?? '').split('\n')) {
    if (!line.trim()) continue;
    const [name, weightRaw] = line.split('|').map(s => s.trim());
    if (!name) throw new Error('Every subject line needs a name, like "Math | 3".');
    const weight = weightRaw === undefined || weightRaw === '' ? 1 : Number(weightRaw);
    if (!Number.isFinite(weight) || weight < 1 || weight > 5)
      throw new Error(`Difficulty for "${name}" must be between 1 and 5.`);
    out.push({ name, weight });
  }
  if (!out.length) throw new Error('Add at least one subject, one per line.');
  return out;
}
export function planStudySchedule({ subjects, days, hoursPerDay, startDate = todayString() } = {}) {
  const list = Array.isArray(subjects) ? subjects : parseSubjects(subjects);
  if (!list.length) throw new Error('Add at least one subject.');
  const d = Math.floor(posNum(days, 'Study days'));
  if (d > 365) throw new Error('Study days must be 365 or fewer.');
  const hpd = posNum(hoursPerDay, 'Hours per day');
  if (hpd > 16) throw new Error('Hours per day must be 16 or fewer.');
  const startMs = parseDateOnly(startDate, 'Start date');
  const totalMinutes = Math.round(d * hpd * 60);
  const weightSum = list.reduce((a, s) => a + s.weight, 0);
  const allocations = list.map(s => ({
    name: s.name, weight: s.weight,
    minutes: Math.round(totalMinutes * s.weight / weightSum),
  }));
  // Daily plan: round-robin 50-minute focus blocks, harder subjects first each day.
  const remaining = allocations.map(a => ({ ...a, left: a.minutes }));
  const dayPlans = [];
  for (let day = 0; day < d; day++) {
    let budget = Math.round(hpd * 60);
    const sessions = [];
    const order = [...remaining].sort((a, b) => b.left - a.left);
    for (const item of order) {
      while (item.left > 0 && budget > 0) {
        const mins = Math.min(50, item.left, budget);
        sessions.push({ subject: item.name, minutes: mins });
        item.left -= mins; budget -= mins;
        if (sessions.length >= 12) break;
      }
      if (budget <= 0) break;
    }
    dayPlans.push({ date: isoOf(startMs + day * 86400000), sessions,
      minutes: sessions.reduce((a, s) => a + s.minutes, 0) });
  }
  return { totalMinutes, allocations, dayPlans };
}
export const studyScheduleMeta = { id: 'study-schedule-planner', name: 'Study Schedule Planner', category: 'text', icon: 'clock', desc: 'Split your study time across subjects by difficulty, day by day.' };
export function mountStudySchedule(el) {
  el.innerHTML = `
    <label for="ss-subjects">Subjects, one per line: Name | difficulty 1-5</label>
    <textarea id="ss-subjects" rows="4">Math | 5
English | 2
Science | 3</textarea>
    <div class="row"><div><label for="ss-days">Study days</label><input type="number" id="ss-days" min="1" value="7"></div>
    <div><label for="ss-hours">Hours per day</label><input type="number" id="ss-hours" min="0.5" step="0.5" value="3"></div></div>
    <div class="btn-row"><button class="btn primary" id="ss-run">Make Schedule</button>
    <button class="btn" id="ss-copy">Copy Schedule</button></div>
    <div id="ss-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#ss-out'); let lastText = '';
  const run = () => {
    try {
      const plan = planStudySchedule({
        subjects: el.querySelector('#ss-subjects').value,
        days: el.querySelector('#ss-days').value,
        hoursPerDay: el.querySelector('#ss-hours').value,
      });
      lastText = plan.dayPlans.map(dp =>
        `${dp.date}: ` + dp.sessions.map(s => `${s.subject} ${s.minutes}m`).join(', ')).join('\n');
      out.innerHTML = `<strong>Total study time: ${(plan.totalMinutes / 60).toFixed(1)} hours</strong><br>` +
        plan.allocations.map(a => `${esc(a.name)}: ${(a.minutes / 60).toFixed(1)} hours`).join('<br>') + '<br><br>' +
        plan.dayPlans.map(dp => `<strong>${esc(dp.date)}</strong> — ` +
          dp.sessions.map(s => `${esc(s.subject)} ${s.minutes}m`).join(', ')).join('<br>');
    } catch (e) { lastText = ''; out.textContent = e.message; }
  };
  el.querySelector('#ss-run').addEventListener('click', run);
  el.querySelectorAll('input,textarea').forEach(i => i.addEventListener('input', run));
  el.querySelector('#ss-copy').addEventListener('click', e => lastText && copyText(lastText, e.currentTarget));
  run();
}

/* ---- Exam Countdown ---- */
export function examCountdown({ examDate, subject = '', today = todayString() } = {}) {
  const examMs = parseDateOnly(examDate, 'Exam date');
  const todayMs = parseDateOnly(today, 'Today');
  const daysLeft = Math.round((examMs - todayMs) / 86400000);
  const status = daysLeft < 0 ? 'passed' : daysLeft === 0 ? 'today' : daysLeft <= 7 ? 'final-week' : 'upcoming';
  const advice = status === 'passed' ? 'This exam date has passed. Pick your next exam date.'
    : status === 'today' ? 'Exam is today. Stay calm, reach early, and trust your preparation.'
    : status === 'final-week' ? 'Final week: revise summaries and past papers, sleep well.'
    : 'Steady daily study beats last-night cramming. Plan your topics now.';
  return {
    subject: String(subject ?? '').trim(), examDate: String(examDate).trim(),
    daysLeft, weeksLeft: Math.floor(Math.max(0, daysLeft) / 7),
    extraDays: Math.max(0, daysLeft) % 7, status, advice,
  };
}
export const examCountdownMeta = { id: 'exam-countdown', name: 'Exam Countdown', category: 'text', icon: 'bell', desc: 'Days and weeks left until exam day, with honest study advice.' };
export function mountExamCountdown(el) {
  const soon = isoOf(Date.now() + 21 * 86400000);
  el.innerHTML = `
    <div class="row"><div><label for="ex-subject">Subject / exam name</label><input id="ex-subject" value="Math Final"></div>
    <div><label for="ex-date">Exam date</label><input type="date" id="ex-date" value="${soon}"></div></div>
    <div id="ex-out" class="result-box plain" aria-live="polite"></div>`;
  const out = el.querySelector('#ex-out');
  const run = () => {
    try {
      const r = examCountdown({ examDate: el.querySelector('#ex-date').value, subject: el.querySelector('#ex-subject').value });
      out.innerHTML = r.daysLeft < 0
        ? `<strong>${esc(r.subject || 'Exam')} was ${Math.abs(r.daysLeft)} day(s) ago.</strong><br>${esc(r.advice)}`
        : `<strong>${esc(r.subject || 'Exam')}: ${r.daysLeft} day(s) left</strong> (${r.weeksLeft} week(s) and ${r.extraDays} day(s))<br>${esc(r.advice)}`;
    } catch (e) { out.textContent = e.message; }
  };
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
  run();
}

/* ---- Quiz Question Builder ---- */
export function buildQuiz(text) {
  const questions = [];
  for (const line of String(text ?? '').split('\n')) {
    if (!line.trim()) continue;
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 3)
      throw new Error('Each line needs: Question | Correct answer | Wrong option 1; Wrong option 2');
    const [question, correct, wrongRaw] = parts;
    if (!question || !correct) throw new Error('Every question needs a question and a correct answer.');
    const wrong = wrongRaw.split(';').map(s => s.trim()).filter(Boolean);
    if (!wrong.length) throw new Error(`"${question}" needs at least one wrong option.`);
    if (wrong.some(w => w.toLowerCase() === correct.toLowerCase()))
      throw new Error(`"${question}" has the correct answer also listed as a wrong option.`);
    // Deterministic rotation so the correct answer is not always first.
    const options = [correct, ...wrong];
    const shift = questions.length % options.length;
    const rotated = options.slice(shift).concat(options.slice(0, shift));
    questions.push({ question, options: rotated, answerIndex: rotated.indexOf(correct) });
  }
  if (!questions.length) throw new Error('Add at least one question line.');
  return questions;
}
export function scoreQuiz(questions, answers) {
  if (!Array.isArray(questions) || !questions.length) throw new Error('Quiz has no questions.');
  let correct = 0;
  const results = questions.map((q, i) => {
    const given = answers ? answers[i] : undefined;
    const ok = given === q.answerIndex;
    if (ok) correct++;
    return { question: q.question, given: given ?? null, answerIndex: q.answerIndex, correct: ok };
  });
  return { correct, total: questions.length, percent: Math.round(correct / questions.length * 100), results };
}
export const quizMeta = { id: 'quiz-question-builder', name: 'Quiz Question Builder', category: 'text', icon: 'book', desc: 'Build a multiple-choice quiz from your lines and test yourself.' };
export function mountQuiz(el) {
  el.innerHTML = `
    <label for="qz-lines">One question per line: Question | Correct answer | Wrong 1; Wrong 2; Wrong 3</label>
    <textarea id="qz-lines" rows="5">Capital of Pakistan? | Islamabad | Karachi; Lahore; Peshawar
2 + 2 = ? | 4 | 3; 5; 22
Water formula? | H2O | CO2; O2; NaCl</textarea>
    <div class="btn-row"><button class="btn primary" id="qz-build">Build Quiz</button></div>
    <div id="qz-out" aria-live="polite"></div>`;
  const out = el.querySelector('#qz-out');
  el.querySelector('#qz-build').addEventListener('click', () => {
    try {
      const quiz = buildQuiz(el.querySelector('#qz-lines').value);
      out.innerHTML = quiz.map((q, qi) => `
        <div class="result-box plain"><strong>${qi + 1}. ${esc(q.question)}</strong><br>
        ${q.options.map((o, oi) => `<label class="check-row"><input type="radio" name="qz-${qi}" value="${oi}"> ${esc(o)}</label>`).join('')}
        </div>`).join('') +
        `<div class="btn-row"><button class="btn primary" id="qz-check">Check Answers</button></div>
         <div id="qz-score" class="result-box plain" aria-live="polite"></div>`;
      out.querySelector('#qz-check').addEventListener('click', () => {
        const answers = quiz.map((q, qi) => {
          const sel = out.querySelector(`input[name="qz-${qi}"]:checked`);
          return sel ? Number(sel.value) : null;
        });
        const s = scoreQuiz(quiz, answers);
        out.querySelector('#qz-score').innerHTML =
          `<strong>Score: ${s.correct} / ${s.total} (${s.percent}%)</strong><br>` +
          s.results.map((r, i) => `${i + 1}. ${r.correct ? 'Correct' : `Wrong — correct answer: ${esc(quiz[i].options[r.answerIndex])}`}`).join('<br>');
      });
    } catch (e) { out.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  });
}
