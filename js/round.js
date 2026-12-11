/** One pass through a list of exercises: position, results and what went wrong. */
export class Round {
  constructor(items) {
    this.items = items;
    this.index = 0;
    this.correct = 0;
    this.wrong = [];
    this.answered = false;
  }

  get total() { return this.items.length; }
  get current() { return this.items[this.index]; }
  get finished() { return this.index >= this.total; }
  get isLast() { return this.index === this.total - 1; }

  answer(isCorrect) {
    this.answered = true;
    if (isCorrect) this.correct++;
    else this.wrong.push(this.current);
  }

  next() {
    this.index++;
    this.answered = false;
  }
}
