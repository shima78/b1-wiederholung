/** Returns a shuffled copy (Fisher–Yates). */
export function shuffle(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const pick = (items) => items[Math.floor(Math.random() * items.length)];

export const praise = () => pick(['Richtig!', 'Genau!', 'Super!', 'Sehr gut!', 'Perfekt!']);
