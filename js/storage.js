/** localStorage wrapper that keeps working when storage is blocked or corrupt. */

export const KEYS = {
  dailyScore: 'b1-score',
  speechRate: 'b1-rate',
  quizTopic: 'b1-topic',
  quizMastery: 'b1-quiz-mastery',
  quizBest: 'b1-quiz-best',
  cardsKnown: 'b1-known',
  cardsFirstTry: 'b1-cards-first-try',
  cardsDirection: 'b1-dir',
};

export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: progress just lasts until the page is closed.
  }
}
