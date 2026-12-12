/* Night 7 writing tools: email templates, subject-line tester, readability,
 * repetition detector and passive-voice detector. All local, no uploads. */
import { copyText, downloadFile, esc } from '../ui.js';

/* ---- Email Template Library ---- */
export const EMAIL_TEMPLATES = [
  {
    id: 'meeting-request', title: 'Meeting Request', category: 'Work',
    subject: 'Meeting request: {topic}',
    body: 'Hello {name},\n\nI hope you are well. I would like to arrange a meeting to discuss {topic}. Please let me know a time that works for you this week, and I will send an invitation.\n\nThank you for your time.\n\nBest regards,\n{yourName}',
  },
  {
    id: 'follow-up', title: 'Polite Follow-Up', category: 'Work',
    subject: 'Following up on {topic}',
    body: 'Hello {name},\n\nI am following up on {topic}. Please let me know if you need any more information from my side, or if there is anything I can help with.\n\nThank you.\n\nBest regards,\n{yourName}',
  },
  {
    id: 'thank-you', title: 'Thank You', category: 'General',
    subject: 'Thank you, {name}',
    body: 'Hello {name},\n\nThank you very much for your help with {topic}. I really appreciate the time and effort you gave, and I hope we can work together again soon.\n\nWith gratitude,\n{yourName}',
  },
  {
    id: 'job-application', title: 'Job Application', category: 'Career',
    subject: 'Application for {topic}',
    body: 'Dear {name},\n\nI am writing to apply for {topic}. I believe my skills and experience make me a strong fit for this role, and I would welcome the chance to discuss how I can contribute to your team.\n\nMy CV is attached for your review. Thank you for your consideration.\n\nKind regards,\n{yourName}',
  },
  {
    id: 'apology', title: 'Apology', category: 'General',
    subject: 'My apologies regarding {topic}',
    body: 'Hello {name},\n\nI am sorry about {topic}. I understand the inconvenience this may have caused, and I take responsibility for putting it right. Please let me know what I can do to help.\n\nSincerely,\n{yourName}',
  },
  {
    id: 'introduction', title: 'Introduction', category: 'Networking',
    subject: 'Introduction: {yourName}',
    body: 'Hello {name},\n\nMy name is {yourName}, and I am reaching out about {topic}. I would value the chance to introduce myself properly and learn more about your work.\n\nWould you be open to a short call sometime soon?\n\nBest regards,\n{yourName}',
  },
  {
    id: 'invoice-reminder', title: 'Invoice Reminder', category: 'Business',
    subject: 'Friendly reminder: {topic}',
    body: 'Hello {name},\n\nI hope you are well. This is a friendly reminder about {topic}, which is now due. Please let me know if you have already sent payment, or if you need me to resend the details.\n\nThank you for your business.\n\nBest regards,\n{yourName}',
  },
  {
    id: 'leave-request', title: 'Leave Request', category: 'Work',
    subject: 'Leave request: {topic}',
    body: 'Dear {name},\n\nI would like to request leave for {topic}. I will make sure my current work is up to date before I go, and I will hand over anything urgent to the team.\n\nPlease let me know if this is approved. Thank you.\n\nKind regards,\n{yourName}',
  },
  {
    id: 'support-request', title: 'Support Request', category: 'Support',
    subject: 'Help needed with {topic}',
    body: 'Hello {name},\n\nI need some help with {topic}. I have already tried the usual steps, but the problem is still there. Could you please advise on the next step?\n\nThank you for your support.\n\nBest regards,\n{yourName}',
  },
  {
    id: 'invitation', title: 'Invitation', category: 'General',
    subject: 'You are invited: {topic}',
    body: 'Hello {name},\n\nYou are warmly invited to {topic}. It would be wonderful to see you there. Please reply to this email to confirm whether you can come.\n\nWarm regards,\n{yourName}',
  },
];

export function fillTemplate(template, values = {}) {
  const fill = text => String(text).replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g, (whole, key) =>
    values && Object.prototype.hasOwnProperty.call(values, key) && values[key] != null
      ? String(values[key])
      : whole);
  if (template && typeof template === 'object') {
    return { ...template, subject: fill(template.subject ?? ''), body: fill(template.body ?? '') };
  }
  return fill(template ?? '');
}
export const emailTemplateMeta = { id: 'email-template-library', name: 'Email Template Library', category: 'productivity', icon: 'note', desc: 'Ready-made email templates — fill in the names and copy the finished email.' };
export function mountEmailTemplates(el) {
  el.innerHTML = `
    <label for="et-select">Choose a template</label>
    <select id="et-select">${EMAIL_TEMPLATES.map(t =>
      `<option value="${esc(t.id)}">${esc(t.title)} (${esc(t.category)})</option>`).join('')}</select>
    <div class="row">
      <div><label for="et-name">Recipient name</label><input type="text" id="et-name" value="Ahmed"></div>
      <div><label for="et-topic">Topic</label><input type="text" id="et-topic" value="the new website launch"></div>
      <div><label for="et-your">Your name</label><input type="text" id="et-your" value="Atta"></div>
    </div>
    <label>Subject</label>
    <div id="et-subject" class="result-box plain" aria-live="polite"></div>
    <label>Email body</label>
    <div id="et-body" class="result-box plain" aria-live="polite"></div>
    <div class="btn-row"><button class="btn primary" id="et-copy-all">Copy Whole Email</button>
    <button class="btn" id="et-copy-subject">Copy Subject</button>
    <button class="btn" id="et-copy-body">Copy Body</button>
    <button class="btn" id="et-download">Download .txt</button></div>
    <p class="muted">Placeholders like {name} and {topic} are filled from the boxes above. Anything left unfilled stays visible so you can spot it before sending.</p>`;
  const subjectOut = el.querySelector('#et-subject');
  const bodyOut = el.querySelector('#et-body');
  let filled = { subject: '', body: '' };
  const run = () => {
    const template = EMAIL_TEMPLATES.find(t => t.id === el.querySelector('#et-select').value) || EMAIL_TEMPLATES[0];
    filled = fillTemplate(template, {
      name: el.querySelector('#et-name').value.trim(),
      topic: el.querySelector('#et-topic').value.trim(),
      yourName: el.querySelector('#et-your').value.trim(),
    });
    subjectOut.innerHTML = esc(filled.subject);
    bodyOut.innerHTML = esc(filled.body).replace(/\n/g, '<br>');
  };
  el.querySelectorAll('select, input').forEach(i => i.addEventListener('input', run));
  el.querySelector('#et-copy-all').addEventListener('click', e =>
    copyText(`Subject: ${filled.subject}\n\n${filled.body}`, e.currentTarget));
  el.querySelector('#et-copy-subject').addEventListener('click', e => copyText(filled.subject, e.currentTarget));
  el.querySelector('#et-copy-body').addEventListener('click', e => copyText(filled.body, e.currentTarget));
  el.querySelector('#et-download').addEventListener('click', () =>
    downloadFile('nexora-email.txt', `Subject: ${filled.subject}\n\n${filled.body}\n`));
  run();
}

/* ---- Email Subject Line Tester ---- */
const SPAM_WORDS = [
  'free', 'winner', 'win', 'won', 'guaranteed', 'guarantee', 'act now', 'urgent',
  'limited time', 'click here', 'buy now', 'cash', 'prize', 'congratulations',
  'risk-free', 'no risk', '100%', '$$$', 'earn money', 'make money', 'cheap',
  'discount', 'offer expires', 'last chance', 'exclusive deal', 'miracle',
  'amazing deal', 'double your', 'extra income', 'no cost', 'satisfaction guaranteed',
];
export function analyzeSubjectLine(subject) {
  const text = String(subject ?? '').trim();
  const length = text.length;
  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
  if (!text) {
    return { length: 0, wordCount: 0, score: 0, issues: ['Subject line is empty.'], verdict: 'Poor' };
  }
  const issues = [];
  let score = 100;

  if (length < 30) { issues.push(`Too short (${length} characters) — aim for 30–60 so the subject says enough.`); score -= 10 + Math.min(20, 30 - length); }
  else if (length > 60) { issues.push(`Too long (${length} characters) — many inboxes cut subjects off after about 60.`); score -= 10 + Math.min(20, length - 60); }

  const letters = text.replace(/[^A-Za-z]/g, '');
  const upper = text.replace(/[^A-Z]/g, '').length;
  if (letters.length >= 4 && upper / letters.length > 0.5) {
    issues.push('Mostly ALL CAPS — this looks like shouting and can trigger spam filters.');
    score -= 20;
  }

  if (/!{2,}|\?{2,}/.test(text)) { issues.push('Repeated punctuation (!! or ??) looks spammy.'); score -= 15; }
  const bangCount = (text.match(/!/g) || []).length;
  if (bangCount > 1 && !/!{2,}/.test(text)) { issues.push('More than one exclamation mark — one is plenty.'); score -= 8; }

  const lower = ` ${text.toLowerCase()} `;
  const spamHits = SPAM_WORDS.filter(w => {
    if (/^[a-z ]+$/.test(w)) return new RegExp(`(^|[^a-z])${w.replace(/ /g, '\\s+')}([^a-z]|$)`).test(lower);
    return lower.includes(w);
  });
  if (spamHits.length) {
    issues.push(`Spam-trigger wording found: ${spamHits.join(', ')}.`);
    score -= Math.min(40, spamHits.length * 12);
  }

  if (/^(re|fwd|fw)\s*:/i.test(text)) {
    issues.push('Starts with Re:/Fwd: — only use this for a real reply or forward, never to fake one.');
    score -= 15;
  }

  const emojiCount = (text.match(/\p{Extended_Pictographic}/gu) || []).length;
  if (emojiCount > 1) { issues.push(`${emojiCount} emojis — more than one usually looks like marketing spam.`); score -= Math.min(15, emojiCount * 5); }
  else if (emojiCount === 1) { issues.push('One emoji can help in marketing mail, but keep it out of formal email.'); score -= 3; }

  if (wordCount > 12) { issues.push(`Long at ${wordCount} words — shorter subjects are read more often.`); score -= 8; }
  if (!issues.length) issues.push('No common problems found — clear length, no spam wording, no shouting.');

  score = Math.max(0, Math.min(100, Math.round(score)));
  const verdict = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Fair' : score >= 30 ? 'Needs work' : 'Poor';
  return { length, wordCount, score, issues, verdict };
}
export const emailSubjectMeta = { id: 'email-subject-tester', name: 'Email Subject Line Tester', category: 'productivity', icon: 'text', desc: 'Score an email subject line for length, shouting, spam words and fake Re:/Fwd:.' };
export function mountEmailSubject(el) {
  el.innerHTML = `
    <label for="es-in">Email subject line</label>
    <input type="text" id="es-in" value="Your invoice for March is ready to view">
    <div id="es-out" aria-live="polite"></div>
    <p class="muted">A guide based on common inbox and spam-filter habits — not a guarantee of delivery. Ideal length is roughly 30–60 characters.</p>`;
  const out = el.querySelector('#es-out');
  const run = () => {
    const r = analyzeSubjectLine(el.querySelector('#es-in').value);
    out.innerHTML = `<div class="result-box plain"><strong>Score: ${r.score}/100 — ${esc(r.verdict)}</strong><br>` +
      `${r.length} characters · ${r.wordCount} words</div>` +
      r.issues.map(i => `<div class="list-item"><div class="grow"><b>${esc(i)}</b></div></div>`).join('');
  };
  el.querySelector('#es-in').addEventListener('input', run);
  run();
}

/* ---- Readability Score Analyzer ---- */
export function countSyllables(word) {
  let w = String(word ?? '').toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  // Silent -ed (walked, played) unless it follows t/d (wanted, needed).
  if (/[^td]ed$/.test(w)) w = w.slice(0, -2) + 'd';
  // Silent final e, except consonant + le (table, syllable) which is spoken.
  else if (/e$/.test(w) && !/[^aeiouy]le$/.test(w)) w = w.slice(0, -1);
  const groups = w.match(/[aeiouy]+/g);
  return Math.max(1, groups ? groups.length : 1);
}
export function analyzeReadability(text) {
  const words = String(text ?? '').match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
  if (!words.length) throw new Error('Add some text with at least a few words to analyse.');
  const sentenceParts = String(text).split(/[.!?]+/).filter(s => /[A-Za-z]/.test(s));
  const sentences = Math.max(1, sentenceParts.length);
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const avgWordsPerSentence = words.length / sentences;
  const avgSyllablesPerWord = syllables / words.length;
  const fleschReadingEase = 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;
  const fleschKincaidGrade = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
  const label = fleschReadingEase >= 90 ? 'Very easy'
    : fleschReadingEase >= 80 ? 'Easy'
    : fleschReadingEase >= 70 ? 'Fairly easy'
    : fleschReadingEase >= 60 ? 'Standard (plain English)'
    : fleschReadingEase >= 50 ? 'Fairly difficult'
    : fleschReadingEase >= 30 ? 'Difficult'
    : 'Very difficult';
  return {
    words: words.length,
    sentences,
    syllables,
    avgWordsPerSentence: round(avgWordsPerSentence, 2),
    avgSyllablesPerWord: round(avgSyllablesPerWord, 2),
    fleschReadingEase: round(fleschReadingEase, 1),
    fleschKincaidGrade: round(fleschKincaidGrade, 1),
    label,
  };
}
export const readabilityMeta = { id: 'readability-analyzer', name: 'Readability Score Analyzer', category: 'text', icon: 'book', desc: 'Flesch Reading Ease and grade level for any text, counted on your device.' };
export function mountReadability(el) {
  el.innerHTML = `
    <label for="ra-in">Text to analyse</label>
    <textarea id="ra-in" rows="7">The cat sat on the mat. It was a warm and sunny day. The cat liked to sleep in the sun all afternoon.</textarea>
    <div class="btn-row"><button class="btn primary" id="ra-run">Analyse Readability</button></div>
    <div id="ra-out" aria-live="polite"></div>
    <p class="muted">Scores use the standard Flesch formulas. Syllables are estimated by a spelling rule, so treat the score as a guide, not an exact measure.</p>`;
  const out = el.querySelector('#ra-out');
  const run = () => {
    try {
      const r = analyzeReadability(el.querySelector('#ra-in').value);
      out.innerHTML = `<div class="result-box plain"><strong>${esc(r.label)} — Flesch Reading Ease ${r.fleschReadingEase}, grade level ${r.fleschKincaidGrade}</strong><br>` +
        `${r.words} words · ${r.sentences} sentences · ${r.syllables} syllables<br>` +
        `Average ${r.avgWordsPerSentence} words per sentence · ${r.avgSyllablesPerWord} syllables per word</div>`;
    } catch (e) { out.innerHTML = `<div class="result-box plain">${esc(e.message)}</div>`; }
  };
  el.querySelector('#ra-run').addEventListener('click', run);
  run();
}

/* ---- Repetition Detector ---- */
const STOPWORDS = new Set(('the a an and or but if then else when while of at by for with about into through after over ' +
  'between out against during without before under around among is are was were be been being am do does did have has had ' +
  'having will would shall should can could may might must i you he she it we they me him her us them my your his its our their ' +
  'mine yours hers ours theirs this that these those as so than too very just not no nor on in to from up down off again ' +
  'further once here there all any both each few more most other some such only own same s t don should now').split(' '));
export function findRepetitions(text, { minCount = 3 } = {}) {
  const tokens = (String(text ?? '').toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []);
  const totalWords = tokens.length;
  const uniqueWords = new Set(tokens).size;

  const counts = new Map();
  for (const w of tokens) {
    if (STOPWORDS.has(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  const repeated = [...counts.entries()]
    .filter(([, count]) => count >= minCount)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));

  // Bigrams within sentences only, so phrases never jump a full stop.
  const phraseCounts = new Map();
  for (const sentence of String(text ?? '').toLowerCase().split(/[.!?\n]+/)) {
    const words = sentence.match(/[a-z]+(?:'[a-z]+)?/g) || [];
    for (let i = 0; i + 1 < words.length; i++) {
      if (STOPWORDS.has(words[i]) && STOPWORDS.has(words[i + 1])) continue;
      const phrase = `${words[i]} ${words[i + 1]}`;
      phraseCounts.set(phrase, (phraseCounts.get(phrase) || 0) + 1);
    }
  }
  const repeatedPhrases = [...phraseCounts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([phrase, count]) => ({ phrase, count }))
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase));

  return { totalWords, uniqueWords, repeated, repeatedPhrases };
}
export const repetitionMeta = { id: 'repetition-detector', name: 'Repetition Detector', category: 'text', icon: 'search', desc: 'Find words and two-word phrases you repeat too often in a piece of writing.' };
export function mountRepetition(el) {
  el.innerHTML = `
    <label for="rd-in">Text to check</label>
    <textarea id="rd-in" rows="7">Good writing is clear writing. Clear writing helps the reader, and clear writing is kind to the reader. When writing is clear, the reader trusts the writer.</textarea>
    <div class="row"><div><label for="rd-min">Show words used at least this many times</label>
    <input type="number" id="rd-min" min="2" max="50" value="3"></div></div>
    <div class="btn-row"><button class="btn primary" id="rd-run">Find Repetitions</button></div>
    <div id="rd-out" aria-live="polite"></div>
    <p class="muted">Common joining words (the, and, of…) are ignored for single words. Phrases are two-word pairs used at least twice.</p>`;
  const out = el.querySelector('#rd-out');
  const run = () => {
    const min = Math.max(2, Number(el.querySelector('#rd-min').value) || 3);
    const r = findRepetitions(el.querySelector('#rd-in').value, { minCount: min });
    if (!r.totalWords) { out.innerHTML = '<div class="result-box plain">Add some text first.</div>'; return; }
    let html = `<div class="result-box plain"><strong>${r.totalWords} words · ${r.uniqueWords} unique</strong></div>`;
    html += r.repeated.length
      ? r.repeated.map(x => `<div class="list-item"><div class="grow"><b>${esc(x.word)}</b><small>used ${x.count} times</small></div></div>`).join('')
      : '<div class="result-box plain">No content word reaches that count.</div>';
    if (r.repeatedPhrases.length) {
      html += '<label>Repeated phrases</label>' + r.repeatedPhrases.slice(0, 20)
        .map(x => `<div class="list-item"><div class="grow"><b>${esc(x.phrase)}</b><small>used ${x.count} times</small></div></div>`).join('');
    }
    out.innerHTML = html;
  };
  el.querySelector('#rd-run').addEventListener('click', run);
  run();
}

/* ---- Passive Voice Detector ---- */
const IRREGULAR_PARTICIPLES = new Set([
  'done', 'made', 'taken', 'given', 'seen', 'known', 'written', 'built', 'sent',
  'paid', 'shown', 'chosen', 'broken', 'spoken', 'forgotten',
]);
export function findPassiveVoice(text) {
  const raw = String(text ?? '').trim();
  if (!raw) return { sentences: 0, passiveCount: 0, passivePct: 0, findings: [] };
  const sentenceList = (raw.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [])
    .map(s => s.trim()).filter(s => /[A-Za-z]/.test(s));
  const sentences = sentenceList.length;
  const findings = [];
  const passiveSentences = new Set();
  // be-verb + optional adverb(s) + past participle (-ed / -en / irregular list)
  const pattern = /\b(am|is|are|was|were|be|been|being|gets|got)\s+(?:(?:\w+ly|also|just|already|still|often|always|never|now|then|not)\s+){0,2}([A-Za-z]+)\b/gi;
  sentenceList.forEach((sentence, idx) => {
    pattern.lastIndex = 0;
    let m;
    while ((m = pattern.exec(sentence)) !== null) {
      const participle = m[2].toLowerCase();
      const isParticiple = IRREGULAR_PARTICIPLES.has(participle) ||
        (/^[a-z]{3,}$/.test(participle) && (participle.endsWith('ed') || participle.endsWith('en')));
      if (isParticiple) {
        findings.push({ sentence, match: m[0] });
        passiveSentences.add(idx);
      }
    }
  });
  const passiveCount = passiveSentences.size;
  const passivePct = sentences ? Math.round((passiveCount / sentences) * 1000) / 10 : 0;
  return { sentences, passiveCount, passivePct, findings };
}
export const passiveVoiceMeta = { id: 'passive-voice-detector', name: 'Passive Voice Detector', category: 'text', icon: 'eye', desc: 'Spot likely passive-voice sentences so you can make your writing more direct.' };
export function mountPassiveVoice(el) {
  el.innerHTML = `
    <label for="pv-in">Text to check</label>
    <textarea id="pv-in" rows="6">The report was written by the team. The manager reviewed it carefully. Mistakes were made, but the final version was approved by everyone.</textarea>
    <div class="btn-row"><button class="btn primary" id="pv-run">Check for Passive Voice</button></div>
    <div id="pv-out" aria-live="polite"></div>
    <p class="muted">Honest note: this is a pattern-based helper (be-verb + past participle), not perfect grammar. It can flag sentences that are fine and miss some passive ones — use it as a prompt to re-read, not as a final judge.</p>`;
  const out = el.querySelector('#pv-out');
  const run = () => {
    const r = findPassiveVoice(el.querySelector('#pv-in').value);
    if (!r.sentences) { out.innerHTML = '<div class="result-box plain">Add some text first.</div>'; return; }
    let html = `<div class="result-box plain"><strong>${r.passiveCount} of ${r.sentences} sentences look passive (${r.passivePct}%)</strong></div>`;
    html += r.findings.length
      ? r.findings.map(f => `<div class="list-item"><div class="grow"><b>${esc(f.sentence)}</b><small>pattern: ${esc(f.match)}</small></div></div>`).join('')
      : '<div class="result-box plain">No passive patterns found.</div>';
    out.innerHTML = html;
  };
  el.querySelector('#pv-run').addEventListener('click', run);
  run();
}
