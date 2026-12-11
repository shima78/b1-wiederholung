import { renderDailyScore } from './daily-score.js';
import { CARDS } from './data/cards.js';
import { GAPS } from './data/gaps.js';
import { QUESTIONS } from './data/questions.js';
import { RULES } from './data/rules.js';
import { $ } from './dom.js';
import { initRouter } from './router.js';
import { initSpeech } from './speech.js';
import * as flashcards from './views/flashcards.js';
import * as gaps from './views/gaps.js';
import * as quiz from './views/quiz.js';
import * as rules from './views/rules.js';

// Keys are the URL hashes and match the view-… and tab-… ids in index.html.
const views = { quiz, luecken: gaps, karten: flashcards, regeln: rules };

$('#subtitle').textContent =
  `Aus deinen Kursnotizen: ${QUESTIONS.length} Quizfragen, ${GAPS.length} Lückensätze, `
  + `${CARDS.length} Karteikarten und ${RULES.length} Grammatikregeln.`;

renderDailyScore();
initSpeech();
Object.values(views).forEach((view) => view.init());
initRouter(views);
