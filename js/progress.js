/** Progress panel and result screen shared by quiz, gap-fill and flashcards. */
import { gradeBadge, livePercent, percent } from './grade.js';

/**
 * @param {object} options
 * @param {string} options.label     e.g. "12 von 80 beantwortet"
 * @param {number} options.total     size of the whole bar
 * @param {number} options.good      green part
 * @param {number} options.bad       red part
 * @param {number|null} options.pct  percentage to grade, or null for no grade yet
 * @param {string[]} options.stats   short facts (HTML) shown under the bar
 */
export function progressPanel({ label, total, good, bad, pct, stats }) {
  const width = (count) => `${(count / total) * 100}%`;
  return `
    <div class="progress-head"><strong>${label}</strong>${gradeBadge(pct)}</div>
    <div class="progress-bar" role="progressbar" aria-label="Fortschritt"
         aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${good + bad}" aria-valuetext="${label}">
      <i class="good" style="width:${width(good)}"></i><i class="bad" style="width:${width(bad)}"></i>
    </div>
    <p class="progress-stats">${stats.map((stat) => `<span>${stat}</span>`).join('')}</p>`;
}

export function roundPanel(round, verb) {
  const bad = round.wrong.length;
  const answered = round.correct + bad;
  return progressPanel({
    label: `${answered} von ${round.total} ${verb}`,
    total: round.total,
    good: round.correct,
    bad,
    pct: livePercent(round.correct, answered),
    stats: [
      `<b class="good">✓ ${round.correct}</b> richtig`,
      `<b class="bad">✗ ${bad}</b> falsch`,
      ...(answered ? [`${percent(round.correct, answered)} % Trefferquote`] : []),
    ],
  });
}

/** Result screen at the end of a round. `note` and `actions` are HTML. */
export function resultScreen({ title, round, note = '', actions }) {
  const pct = percent(round.correct, round.total);
  return `
    <div class="result">
      <p class="result-title">${title}</p>
      <p class="result-score">${round.correct} / ${round.total}</p>
      <p>${gradeBadge(pct)} <span class="result-pct">${pct} %</span></p>
      ${note}
      <div class="actions">${actions}</div>
    </div>`;
}
