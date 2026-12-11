/** Shows one view at a time, based on the URL hash (#quiz, #karten, …). */
import { $ } from './dom.js';

let views = {};
let currentName = null;

function showFromHash() {
  const requested = location.hash.slice(1);
  const name = Object.hasOwn(views, requested) ? requested : Object.keys(views)[0];
  if (name === currentName) return;
  currentName = name;

  for (const key of Object.keys(views)) {
    $(`#view-${key}`).hidden = key !== name;
    $(`#tab-${key}`).setAttribute('aria-selected', key === name);
  }
  views[name].onShow?.();
}

export function navigate(name) {
  location.hash = name;
  showFromHash();
}

/** Each view is a module with init() and, optionally, onShow() and onKey(event). */
export function initRouter(registeredViews) {
  views = registeredViews;
  $('.tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('[data-view]');
    if (tab) navigate(tab.dataset.view);
  });
  window.addEventListener('hashchange', showFromHash);
  document.addEventListener('keydown', (event) => {
    if (event.target.matches('input') || event.metaKey || event.ctrlKey || event.altKey) return;
    views[currentName].onKey?.(event);
  });
  showFromHash();
}
