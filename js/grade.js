/** School-style grades; 60 % is the pass mark, as in common German B1 exams. */
const GRADES = [
  { min: 90, note: 1, label: 'sehr gut' },
  { min: 80, note: 2, label: 'gut' },
  { min: 70, note: 3, label: 'befriedigend' },
  { min: 60, note: 4, label: 'ausreichend' },
  { min: 0, note: 5, label: 'nicht bestanden' },
];

/** A grade after one or two answers says nothing, so live grades wait for this many. */
const MIN_ANSWERS = 5;

/** Rounds down, so that 89.9 % never counts as 90 %. */
export const percent = (correct, total) => (total ? Math.floor((correct / total) * 100) : 0);

/** Percentage for a live grade, or null while there are too few answers. */
export const livePercent = (correct, answered) =>
  (answered >= MIN_ANSWERS ? percent(correct, answered) : null);

export function gradeBadge(pct) {
  if (pct === null) return '<span class="grade">Noch keine Note</span>';
  const { note, label } = GRADES.find((grade) => pct >= grade.min);
  return `<span class="grade grade-${note}">Note ${note} · ${label}</span>`;
}
