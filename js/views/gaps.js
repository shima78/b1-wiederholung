/** Gap-fill sentences: type the missing word. */
import { recordAnswer } from '../daily-score.js';
import { GAPS } from '../data/gaps.js';
import { $, escapeHtml } from '../dom.js';
import { resultScreen, roundPanel } from '../progress.js';
import { praise, shuffle } from '../random.js';
import { Round } from '../round.js';
import { speakButton } from '../speech.js';

let round;

/** Ignores case, extra spaces, final punctuation and ß/ss. */
const normalize = (text) => text.trim().toLowerCase()
  .replace(/ß/g, 'ss').replace(/\s+/g, ' ').replace(/[.!?]$/, '');

function startRound(gaps = GAPS) {
  round = new Round(shuffle(gaps));
  render();
}

/* ---------- rendering ---------- */

const renderProgress = () => {
  $('#gap-progress').innerHTML = roundPanel(round, 'ausgefüllt');
};

function render() {
  renderProgress();
  if (round.finished) {
    renderResult();
    return;
  }
  const { sentence, answers, hint } = round.current;
  const [before, after] = sentence.split('___');
  const width = Math.max(...answers.map((answer) => answer.length)) + 3;
  $('#gap-card').innerHTML = `
    <div class="card-head">
      <span class="tag">Lückentext</span>
      <span>Satz ${round.index + 1} von ${round.total}</span>
    </div>
    <p class="question">${escapeHtml(before)}<input class="gap-input" id="gap-input" style="width:${width}ch"
      autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Fehlendes Wort">${escapeHtml(after)}</p>
    <p class="hint">Tipp: ${escapeHtml(hint)}</p>
    <div class="actions" id="gap-actions">
      <button class="btn" data-action="check">Prüfen</button>
      <button class="btn btn-ghost" data-action="reveal">Lösung zeigen</button>
    </div>
    <div class="feedback" id="gap-feedback" aria-live="polite"></div>`;
}

function renderResult() {
  const mistakes = round.wrong.length;
  $('#gap-card').innerHTML = resultScreen({
    title: 'Alle Sätze geschafft',
    round,
    actions: `
      ${mistakes ? `<button class="btn" data-action="retry">Falsche wiederholen (${mistakes})</button>` : ''}
      <button class="btn btn-ghost" data-action="restart">Noch einmal</button>`,
  });
}

function renderFeedback({ isCorrect, wrongCase, reveal }) {
  const { sentence, answers } = round.current;
  let verdict = 'Nicht ganz.';
  if (isCorrect) verdict = praise();
  else if (reveal) verdict = 'Lösung:';
  const showAnswers = !isCorrect || wrongCase || answers.length > 1;
  // Some sentences read "original = rephrased with a gap"; only the last part is spoken.
  const spoken = sentence.split(' = ').pop().replace('___', answers[0]);

  $('#gap-feedback').innerHTML = `
    <p><strong class="${isCorrect ? 'good' : 'bad'}">${verdict}</strong>
      ${showAnswers ? `Richtig: <b>${answers.map(escapeHtml).join(' / ')}</b>` : ''}
      ${wrongCase ? '– achte auf Groß- und Kleinschreibung.' : ''}</p>
    <div class="actions">
      <button class="btn" data-action="next">${round.isLast ? 'Ergebnis' : 'Weiter →'}</button>
      ${speakButton(spoken, 'Satz anhören')}
    </div>`;
  $('#gap-feedback [data-action=next]').focus();
}

/* ---------- interaction ---------- */

const focusInput = () => $('#gap-input')?.focus({ preventScroll: true });

function submit({ reveal = false } = {}) {
  if (round.answered) return;
  const input = $('#gap-input');
  const typed = input.value.trim();
  if (!reveal && !typed) {
    focusInput();
    return;
  }
  const { answers } = round.current;
  const isCorrect = !reveal && answers.some((answer) => normalize(answer) === normalize(typed));
  const wrongCase = isCorrect && !answers.includes(typed);
  round.answer(isCorrect);
  recordAnswer(isCorrect);

  renderProgress();
  input.disabled = true;
  input.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
  $('#gap-actions').remove();
  renderFeedback({ isCorrect, wrongCase, reveal });
}

const actions = {
  check() { submit(); },
  reveal() { submit({ reveal: true }); },
  next() { round.next(); render(); focusInput(); },
  retry() { startRound(round.wrong); focusInput(); },
  restart() { startRound(); focusInput(); },
};

export function onShow() {
  // On phones this would open the keyboard before the sentence has been read.
  if (matchMedia('(hover: hover)').matches) focusInput();
}

export function init() {
  $('#gap-card').addEventListener('click', (event) => {
    actions[event.target.closest('button')?.dataset.action]?.();
  });
  $('#gap-card').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.id === 'gap-input') {
      event.preventDefault();
      submit();
    }
  });
  startRound();
}
