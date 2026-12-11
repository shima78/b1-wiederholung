/** Grammar reference with tables, spoken examples and a link into the quiz. */
import { CORRECTIONS } from '../data/corrections.js';
import { RULES } from '../data/rules.js';
import { $, escapeHtml, withHighlights } from '../dom.js';
import { navigate } from '../router.js';
import { speak, speakButton } from '../speech.js';
import { selectTopic } from './quiz.js';

// " · " separates alternatives inside one table cell.
const cell = (text) => text.split(' · ').map(escapeHtml).join('<br>');

const table = ([header, ...rows]) => `
  <div class="table-scroll"><table>
    <thead><tr>${header.map((text) => `<th>${escapeHtml(text)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((text) => `<td>${cell(text)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;

const example = ({ de, en }) => `
  <li>${speakButton(de)}<div>
    <span class="example-de">${withHighlights(de)}</span>
    <span class="example-en">${escapeHtml(en)}</span>
  </div></li>`;

const section = ({ id, title, topic, intro, formulas, table: rows, examples, tip }) => `
  <section class="rule" id="rule-${id}">
    <h2>${escapeHtml(title)}</h2>
    <p class="intro">${intro}</p>
    ${formulas ? `<div class="formulas">${formulas.map((line) => `<div>${line}</div>`).join('')}</div>` : ''}
    ${rows ? table(rows) : ''}
    <h3>Beispiele zum Anhören</h3>
    <ul class="examples">${examples.map(example).join('')}</ul>
    <p class="tip"><b>Achtung:</b> ${escapeHtml(tip)}</p>
    <div class="actions">
      <button class="btn btn-ghost" data-speak-all="${id}">Alle Beispiele anhören</button>
      <button class="btn" data-practice="${escapeHtml(topic)}">Im Quiz üben →</button>
    </div>
  </section>`;

// Entries with "·" list several words, which don't make sense read as one sentence.
const correction = ({ wrong, right, note }) => `
  <li>
    <s>${escapeHtml(wrong)}</s>
    <span class="with-speaker"><b>${escapeHtml(right)}</b>${right.includes('·') ? '' : speakButton(right)}</span>
    ${note ? `<small>${escapeHtml(note)}</small>` : ''}
  </li>`;

function goToRule(button) {
  document.querySelectorAll('#rules-nav button').forEach((b) => b.classList.toggle('is-current', b === button));
  $(`#rule-${button.dataset.rule}`).scrollIntoView();
}

function practice(topic) {
  selectTopic(topic);
  navigate('quiz');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function speakExamples(button) {
  const rule = RULES.find(({ id }) => id === button.dataset.speakAll);
  speak(rule.examples.map(({ de }) => de), button);
}

export function init() {
  $('#rules-nav').innerHTML = [...RULES, { id: 'rotstift', title: 'Rotstift' }]
    .map(({ id, title }) => `<button data-rule="${id}">${escapeHtml(title)}</button>`).join('');
  $('#rules-list').innerHTML = RULES.map(section).join('');
  $('#corrections').innerHTML = CORRECTIONS.map(correction).join('');

  $('#rules-nav').addEventListener('click', (event) => {
    const button = event.target.closest('[data-rule]');
    if (button) goToRule(button);
  });
  $('#rules-list').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button?.dataset.practice) practice(button.dataset.practice);
    else if (button?.dataset.speakAll) speakExamples(button);
  });
}
