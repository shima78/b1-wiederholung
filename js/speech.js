/** German text-to-speech through the browser's Web Speech API. */
import { $, escapeHtml, toast } from './dom.js';
import { KEYS, load, save } from './storage.js';

const NORMAL = 1;
const SLOW = 0.7;
const GOOD_VOICES = /google|natural|neural|online|anna|helena|katja|petra|markus/i;
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';

const synth = window.speechSynthesis ?? null;
let voice = null;
let rate = load(KEYS.speechRate, NORMAL);
let activeButton = null;

function chooseVoice() {
  const german = synth.getVoices().filter((v) => /^de([-_]|$)/i.test(v.lang));
  const fromGermany = german.filter((v) => /de[-_]DE/i.test(v.lang));
  voice = fromGermany.find((v) => GOOD_VOICES.test(v.name)) ?? fromGermany[0] ?? german[0] ?? null;
}

/** Expands abbreviations and drops symbols that would be read out loud. */
const speakable = (text) => String(text)
  .replace(/[[\]]/g, '')
  .replace(/\s*\([^)]*\)/g, '')
  .replace(/\bjdn\./g, 'jemanden')
  .replace(/\bjdm\./g, 'jemandem')
  .replace(/\bjds\./g, 'jemandes')
  .replace(/\betw\./g, 'etwas')
  .replace(/\bs\. /g, 'sich ')
  .replace(/\s[↔=·/–]\s/g, ', ')
  .replace(/…/g, ' ')
  .replace(/\s+/g, ' ')
  .replace(/^[=↔·,\s]+/, '')
  .trim();

function setActive(button) {
  activeButton?.classList.remove('is-speaking');
  activeButton = button;
  activeButton?.classList.add('is-speaking');
}

/** Reads the texts in order. Pressing the button that is already speaking stops it. */
export function speak(texts, button = null) {
  if (!synth) {
    toast('Dein Browser kann leider nicht vorlesen. Probiere Chrome, Edge oder Safari.');
    return;
  }
  synth.cancel();
  if (button && button === activeButton) {
    setActive(null);
    return;
  }
  setActive(button);
  if (!voice) chooseVoice();

  texts.forEach((text, index) => {
    const utterance = new SpeechSynthesisUtterance(speakable(text));
    utterance.lang = 'de-DE';
    utterance.rate = rate * 0.95;
    if (voice) utterance.voice = voice;
    if (index === texts.length - 1) {
      utterance.onend = utterance.onerror = () => {
        if (activeButton === button) setActive(null);
      };
    }
    synth.speak(utterance);
  });

  if (!voice && synth.getVoices().length) {
    toast('Keine deutsche Stimme gefunden – installiere eine deutsche Stimme in den Systemeinstellungen für die beste Aussprache.');
  }
}

/** Round loudspeaker button. Clicks are handled by initSpeech(). */
export const speakButton = (text, label = `Anhören: ${speakable(text)}`) =>
  `<button class="speak" data-speak="${escapeHtml(text)}" aria-label="${escapeHtml(label)}" title="Anhören">${ICON}</button>`;

export function initSpeech() {
  if (synth) {
    chooseVoice();
    synth.onvoiceschanged = chooseVoice;
  }

  const showRate = () => { $('#speech-rate-value').textContent = rate === SLOW ? 'langsam' : 'normal'; };
  showRate();
  $('#speech-rate').addEventListener('click', () => {
    rate = rate === SLOW ? NORMAL : SLOW;
    save(KEYS.speechRate, rate);
    showRate();
    speak([`Ich spreche jetzt ${rate === SLOW ? 'langsam' : 'normal'}.`]);
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-speak]');
    if (button) speak([button.dataset.speak], button);
  });
}
