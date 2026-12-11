/** Vocabulary flashcards. Cards you don't know come back after a few others. */
import { CARDS } from '../data/cards.js';
import { $, escapeHtml } from '../dom.js';
import { gradeBadge, livePercent, percent } from '../grade.js';
import { progressPanel } from '../progress.js';
import { shuffle } from '../random.js';
import { speakButton } from '../speech.js';
import { KEYS, load, save } from '../storage.js';

const known = new Set(load(KEYS.cardsKnown, []));
/** Card → whether it was known the first time it was shown. This is what gets graded. */
let firstTry = load(KEYS.cardsFirstTry, {});
let direction = load(KEYS.cardsDirection, 'de');
let deck = [];
let flipped = false;

function buildDeck() {
  deck = shuffle(CARDS.filter((card) => !known.has(card.de)));
  flipped = false;
  render();
  renderList();
}

/* ---------- rendering ---------- */

function firstTryStats() {
  const results = Object.values(firstTry);
  return { answered: results.length, correct: results.filter(Boolean).length };
}

function renderProgress() {
  const learned = CARDS.length - deck.length;
  const repeating = deck.filter((card) => card.de in firstTry).length;
  const { answered, correct } = firstTryStats();
  $('#card-progress').innerHTML = progressPanel({
    label: `${learned} von ${CARDS.length} gelernt`,
    total: CARDS.length,
    good: learned,
    bad: repeating,
    pct: livePercent(correct, answered),
    stats: [
      `<b class="good">✓ ${learned}</b> gelernt`,
      `<b class="bad">↻ ${repeating}</b> noch üben`,
      `<b>${deck.length - repeating}</b> neu`,
      ...(answered ? [`${percent(correct, answered)} % beim ersten Mal gewusst`] : []),
    ],
  });
}

function render() {
  renderProgress();
  $('#card-direction').textContent = direction === 'de' ? 'Deutsch → Englisch' : 'Englisch → Deutsch';
  if (deck.length) renderCard(deck[0]);
  else renderFinished();
}

function renderCard({ de, en, note }) {
  const german = `<div class="with-speaker">${speakButton(de)}<span>${escapeHtml(de)}</span></div>`;
  const english = escapeHtml(en);
  const [front, back] = direction === 'de' ? [german, english] : [english, german];
  const noteSpeaker = note && !note.startsWith('(') ? speakButton(note, 'Beispiel anhören') : '';

  $('#flashcard').innerHTML = `
    <div class="card-head">
      <span class="tag">${direction === 'de' ? 'Was bedeutet das?' : 'Wie sagt man das auf Deutsch?'}</span>
      <span>${deck.length} übrig</span>
    </div>
    <div class="face">${front}</div>
    ${flipped ? `
      <div class="back">
        ${back}
        ${note ? `<div class="with-speaker note">${noteSpeaker}<em>${escapeHtml(note)}</em></div>` : ''}
      </div>
      <div class="actions">
        <button class="btn btn-bad" data-action="repeat">← Nochmal</button>
        <button class="btn btn-good" data-action="know">Weiß ich →</button>
      </div>` : `
      <div class="actions"><button class="btn" data-action="flip">Umdrehen</button></div>`}`;
}

function renderFinished() {
  const { answered, correct } = firstTryStats();
  const pct = percent(correct, answered);
  $('#flashcard').innerHTML = `
    <div class="result">
      <p class="result-title">Stapel fertig</p>
      <p class="result-score">Alle gelernt!</p>
      ${answered ? `
        <p>${gradeBadge(pct)} <span class="result-pct">${pct} %</span></p>
        <p>${correct} von ${answered} Karten hast du beim ersten Mal gewusst.</p>` : ''}
      <div class="actions"><button class="btn" data-action="reset">Stapel zurücksetzen</button></div>
    </div>`;
}

function renderList() {
  const query = $('#card-search').value.trim().toLowerCase();
  const matches = CARDS.filter(({ de, en, note = '' }) => `${de} ${en} ${note}`.toLowerCase().includes(query));
  $('#card-list').innerHTML = matches.map(({ de, en, note }) => `
    <li class="${known.has(de) ? 'is-known' : ''}">
      ${speakButton(de)}
      <div>
        <span class="word">${escapeHtml(de)}</span>
        <span class="meaning">${escapeHtml(en)}${note ? ` · ${escapeHtml(note)}` : ''}</span>
      </div>
    </li>`).join('') || '<li>Nichts gefunden.</li>';
}

/* ---------- interaction ---------- */

const focusAction = (name) => $(`#flashcard [data-action=${name}]`)?.focus({ preventScroll: true });

function flip() {
  if (!deck.length || flipped) return;
  flipped = true;
  render();
  focusAction('know');
}

function answer(isKnown) {
  if (!flipped) return;
  const card = deck.shift();
  firstTry[card.de] ??= isKnown;
  save(KEYS.cardsFirstTry, firstTry);
  if (isKnown) {
    known.add(card.de);
    save(KEYS.cardsKnown, [...known]);
    renderList();
  } else {
    // Bring the card back after 3–6 others.
    deck.splice(3 + Math.floor(Math.random() * 4), 0, card);
  }
  flipped = false;
  render();
  focusAction('flip');
}

function reset() {
  known.clear();
  firstTry = {};
  save(KEYS.cardsKnown, []);
  save(KEYS.cardsFirstTry, firstTry);
  buildDeck();
}

const actions = {
  flip,
  know() { answer(true); },
  repeat() { answer(false); },
  reset,
};

export function onKey(event) {
  if (event.key === ' ' && !event.target.matches('button, summary')) {
    event.preventDefault();
    flip();
  } else if (event.key === 'ArrowRight') {
    answer(true);
  } else if (event.key === 'ArrowLeft') {
    answer(false);
  }
}

export function init() {
  $('#flashcard').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) actions[button.dataset.action]?.();
    else flip();
  });
  $('#card-direction').addEventListener('click', () => {
    direction = direction === 'de' ? 'en' : 'de';
    save(KEYS.cardsDirection, direction);
    flipped = false;
    render();
  });
  $('#card-reset').addEventListener('click', reset);
  $('#card-search').addEventListener('input', renderList);
  buildDeck();
}
