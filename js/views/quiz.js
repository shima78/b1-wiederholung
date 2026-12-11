/** Multiple-choice quiz, filtered by grammar topic. */
import { recordAnswer } from '../daily-score.js';
import { QUESTIONS } from '../data/questions.js';
import { $, escapeHtml, withGap } from '../dom.js';
import { gradeBadge, percent } from '../grade.js';
import { resultScreen, roundPanel } from '../progress.js';
import { praise, shuffle } from '../random.js';
import { Round } from '../round.js';
import { speakButton } from '../speech.js';
import { KEYS, load, save } from '../storage.js';

const ALL = 'Alle';
const TOPICS = [ALL, ...new Set(QUESTIONS.map((question) => question.topic))];

/** Question id → whether the latest answer was correct. */
const mastery = load(KEYS.quizMastery, {});
/** Topic → best percentage in a complete round. */
const best = load(KEYS.quizBest, {});

let topic = load(KEYS.quizTopic, ALL);
if (!TOPICS.includes(topic)) topic = ALL;
let round;
let isRetry = false;

const correctOption = (question) => question.options[0];
// Several questions share the text "Welcher Satz ist richtig?", so the answer is part of the id.
const idOf = (question) => `${question.question}|${correctOption(question)}`;
const questionsFor = (name) => QUESTIONS.filter((q) => name === ALL || q.topic === name);

function startRound(questions = questionsFor(topic), retry = false) {
  isRetry = retry;
  round = new Round(shuffle(questions).map((question) => ({
    question,
    options: shuffle(question.options),
  })));
  render();
}

export function selectTopic(name) {
  topic = TOPICS.includes(name) ? name : ALL;
  save(KEYS.quizTopic, topic);
  renderTopics();
  startRound();
}

/* ---------- rendering ---------- */

function buildTopics() {
  $('#quiz-topics').innerHTML = TOPICS.map((name) => `
    <button class="chip" data-topic="${escapeHtml(name)}">${escapeHtml(name)} <small></small></button>`).join('');
}

/** Updates the chips in place, so that their scroll position and focus are kept. */
function renderTopics() {
  document.querySelectorAll('#quiz-topics .chip').forEach((chip) => {
    const questions = questionsFor(chip.dataset.topic);
    const mastered = questions.filter((q) => mastery[idOf(q)]).length;
    chip.setAttribute('aria-pressed', chip.dataset.topic === topic);
    chip.style.setProperty('--done', `${(mastered / questions.length) * 100}%`);
    chip.title = `${mastered} von ${questions.length} Fragen sicher`;
    $('small', chip).textContent = `${mastered}/${questions.length}`;
  });
}

const renderProgress = () => {
  $('#quiz-progress').innerHTML = roundPanel(round, isRetry ? 'wiederholt' : 'beantwortet');
};

function render() {
  renderProgress();
  if (round.finished) {
    renderResult();
    return;
  }
  const { question, options } = round.current;
  $('#quiz-card').innerHTML = `
    <div class="card-head">
      <span class="tag">${escapeHtml(question.topic)}</span>
      <span>Frage ${round.index + 1} von ${round.total}</span>
    </div>
    <p class="question">${withGap(question.question)}</p>
    <div class="options">
      ${options.map((option, index) => `
        <button class="option" data-index="${index}"><b>${index + 1}</b><span>${escapeHtml(option)}</span></button>`).join('')}
    </div>
    <div class="feedback" id="quiz-feedback" aria-live="polite"></div>`;
}

function resultMessage(pct) {
  if (pct === 100) return 'Fehlerfrei – ausgezeichnet!';
  if (pct >= 70) return 'Gut gemacht! Wiederhole die falschen Fragen.';
  return 'Weiter üben – schau dir auch die Regeln an.';
}

/** Saves a new best result for the topic and returns a line about it. */
function updateBest(pct) {
  const previous = best[topic];
  if (previous === undefined || pct > previous) {
    best[topic] = pct;
    save(KEYS.quizBest, best);
  }
  if (previous === undefined) return '';
  return pct > previous
    ? `<p>Neuer Rekord! Bisher: ${previous} %</p>`
    : `<p>Dein bestes Ergebnis: ${previous} % ${gradeBadge(previous)}</p>`;
}

function renderResult() {
  const pct = percent(round.correct, round.total);
  const mistakes = round.wrong.length;
  $('#quiz-card').innerHTML = resultScreen({
    title: `${isRetry ? 'Wiederholung' : 'Runde'} fertig · ${escapeHtml(topic)}`,
    round,
    note: `<p>${resultMessage(pct)}</p>${isRetry ? '' : updateBest(pct)}`,
    actions: `
      ${mistakes ? `<button class="btn" data-action="retry">Falsche wiederholen (${mistakes})</button>` : ''}
      <button class="btn btn-ghost" data-action="restart">Neu mischen</button>`,
  });
}

/** The complete correct sentence, for reading aloud. */
function solvedSentence(question) {
  const text = question.question;
  if (text.includes('___')) return text.split(' – ')[0].replace('___', correctOption(question));
  return text.match(/„([^“]+)“/)?.[1] ?? correctOption(question);
}

/* ---------- interaction ---------- */

function answer(index) {
  const { question, options } = round.current;
  const isCorrect = options[index] === correctOption(question);
  round.answer(isCorrect);
  recordAnswer(isCorrect);
  mastery[idOf(question)] = isCorrect;
  save(KEYS.quizMastery, mastery);
  renderTopics();
  renderProgress();

  document.querySelectorAll('#quiz-card .option').forEach((button, i) => {
    button.disabled = true;
    if (options[i] === correctOption(question)) button.classList.add('is-correct');
    else if (i === index) button.classList.add('is-wrong');
  });
  $('#quiz-feedback').innerHTML = `
    <p><strong class="${isCorrect ? 'good' : 'bad'}">${isCorrect ? praise() : 'Nicht ganz.'}</strong>
      ${escapeHtml(question.explanation)}</p>
    <div class="actions">
      <button class="btn" data-action="next">${round.isLast ? 'Ergebnis' : 'Weiter →'}</button>
      ${speakButton(solvedSentence(question), 'Satz anhören')}
    </div>`;
  $('#quiz-feedback [data-action=next]').focus();
}

const actions = {
  next() { round.next(); render(); },
  retry() { startRound(round.wrong.map((item) => item.question), true); },
  restart() { startRound(); },
};

export function onKey(event) {
  if (!round.finished && !round.answered && /^[1-4]$/.test(event.key)) answer(Number(event.key) - 1);
}

export function init() {
  $('#quiz-topics').addEventListener('click', (event) => {
    const chip = event.target.closest('[data-topic]');
    if (chip) selectTopic(chip.dataset.topic);
  });
  $('#quiz-card').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.index !== undefined) answer(Number(button.dataset.index));
    else actions[button.dataset.action]?.();
  });
  buildTopics();
  renderTopics();
  startRound();
}
