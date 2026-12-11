/** Small DOM and text helpers shared by all views. */

export const $ = (selector, root = document) => root.querySelector(selector);

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => ENTITIES[char]);

/** Escapes a sentence and turns its ___ into a visible gap. */
export const withGap = (text) =>
  escapeHtml(text).replace('___', '<span class="gap">&nbsp;</span>');

/** Escapes a sentence and highlights its [bracketed] words. */
export const withHighlights = (text) =>
  escapeHtml(text).replace(/\[(.+?)\]/g, '<mark>$1</mark>');

let toastTimer;
export function toast(message) {
  const element = $('#toast');
  element.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element.textContent = ''; }, 5000);
}
