/** "Richtig heute" and "Trefferquote" in the header. Resets every day. */
import { $ } from './dom.js';
import { percent } from './grade.js';
import { KEYS, load, save } from './storage.js';

const now = new Date();
const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

const stored = load(KEYS.dailyScore, null);
const score = stored?.d === today ? stored : { d: today, ok: 0, n: 0 };

export function renderDailyScore() {
  $('#score-correct').textContent = score.ok;
  $('#score-percent').textContent = score.n ? `${percent(score.ok, score.n)} %` : '–';
}

export function recordAnswer(isCorrect) {
  score.n++;
  if (isCorrect) score.ok++;
  save(KEYS.dailyScore, score);
  renderDailyScore();
}
