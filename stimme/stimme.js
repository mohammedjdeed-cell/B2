// Reads German aloud, for the main app and sprechen/. Two kinds of voice: those of the device (Web Speech API), best first,
// and the app's own natural voices (neural.js), which the learner downloads once by picking one.
import * as Neural from './neural.js';

const MAIN = 'b2_selected_voice'; // name of the voice picked under "Mehr"; empty: the best one of the device
const synth = window.speechSynthesis;
const own = (name) => (Neural.supported ? Neural.BUILTIN.find((v) => v.name === name) : undefined);

/** Higher = more natural. */
function score(v) {
  const n = `${v.name} ${v.voiceURI}`;
  let s = 0;
  if (/natural|neural|wavenet|studio|chirp/i.test(n)) s += 100; else if (/online/i.test(n)) s += 80;
  if (/premium|enhanced|erweitert/i.test(n)) s += 70;
  if (/google/i.test(n)) s += 60;
  if (/samsung/i.test(n)) s += 30;
  if (/compact|espeak|grandma|grandpa|eloquence/i.test(n)) s -= 100;
  if (/^de[-_]de$/i.test(v.lang)) s += 10;
  if (!v.localService) s += 5;
  return s;
}
const deviceVoices = () => (synth?.getVoices() ?? []).filter((v) => /^de([-_]|$)/i.test(v.lang) && !/\bundefined\b/.test(v.name))
  .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));

/** The voice for a stored name; without one, the voice picked under "Mehr". */
const chosen = (name) => name || UI.read(MAIN, '');
/** Whether this browser can play the natural voices. */
export const offered = Neural.supported;
/** Whether a voice has ever been picked. */
export const picked = () => Boolean(UI.read(MAIN, ''));

let job = 0;
let finish = null; // resolves the promise of the running text
let utterance = null; // Chrome can drop an utterance, and its end event, when nobody holds it
export function stop() {
  job++;
  Neural.stop(); synth?.cancel();
  finish?.(); finish = null; utterance = null;
}

/** Speaks and resolves when the text has ended or was stopped. onstart: the first sound is heard. */
export function say(text, { voice, rate = 1, onstart } = {}) {
  const busy = synth?.speaking || synth?.pending;
  stop();
  const me = job;
  return new Promise((resolve) => {
    finish = resolve;
    const end = () => { if (me === job) { finish = null; utterance = null; resolve(); } };
    const device = (name) => {
      if (me !== job) return;
      onstart?.();
      if (!synth) return end();
      const u = utterance = new SpeechSynthesisUtterance(text);
      const list = deviceVoices();
      const v = list.find((x) => x.name === name) ?? list[0];
      u.lang = 'de-DE'; u.rate = rate;
      if (v) u.voice = v;
      u.onend = u.onerror = end;
      synth.speak(u);
    };
    const name = chosen(voice), natural = own(name);
    if (natural && (Neural.stored() || Neural.state.status === 'ready')) Neural.speak(natural, text, rate, { onstart, onend: end, onfail: device });
    else if (busy) setTimeout(device, 60, name); // speak() right after cancel() of a running text can be swallowed
    else device(name);
  });
}

// The partner speaks some time after the tap, so any tap opens the sound output. The model is made ready before it is needed.
const partner = () => { try { return JSON.parse(UI.read('b2sprechen', '{}')).stimme; } catch { return ''; } };
const naturalInUse = () => Boolean(own(chosen(partner())) || own(chosen('')));
document.addEventListener('click', () => { if (naturalInUse()) Neural.unlock(); }, true);
setTimeout(() => { if (naturalInUse()) Neural.load(); }, 1500);

// ---------- Choosing a voice ----------
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children.filter(Boolean)); return e; };

/**
 * The field for the settings pages: list, sample button, download state.
 * value: stored name; onpick(name): store it; standard: text of the first entry; rate(): speed of the sample.
 */
export function picker({ label, value, onpick, standard, rate }) {
  const select = el('select', { className: 'input' });
  const note = el('div', { className: 'voice-note' });
  const probe = el('button', { type: 'button', className: 'btn tonal' }, 'Probe');
  const box = el('div', { className: 'field voice' }, el('label', {}, label, select), probe, note);
  const line = (text, ...rest) => el('div', { className: 'meta' }, el('span', {}, text), ...rest);
  const button = (text, onclick) => el('button', { type: 'button', className: 'link', onclick }, text);

  function list() {
    const option = (v, text) => el('option', { value: v, selected: v === value }, text);
    const natural = Neural.supported && el('optgroup', { label: 'Natürliche Stimmen' }, ...Neural.BUILTIN.map((v) => option(v.name, `${v.sid < 5 ? 'Weiblich' : 'Männlich'} ${(v.sid % 5) + 1}`)));
    const device = deviceVoices();
    const group = device.length && el('optgroup', { label: 'Stimmen dieses Geräts' }, ...device.map((v) => { const o = option(v.name, v.name.replace(/^Microsoft /, '')); o.lang = 'de'; return o; }));
    select.replaceChildren(...[option('', standard), natural, group].filter(Boolean));
    select.value = value;
    if (select.selectedIndex < 0) select.value = ''; // a voice that this device no longer offers
  }
  function status(problem) {
    const { status, pct } = Neural.state, stored = Neural.stored();
    const remove = stored && button('Vom Gerät löschen', () => Neural.remove());
    if (typeof problem === 'string') return note.replaceChildren(line(problem));
    if (!own(chosen(value))) return note.replaceChildren(stored ? line('Die natürlichen Stimmen sind gespeichert.', remove)
      : line(Neural.supported ? `Die natürlichen Stimmen werden beim ersten Auswählen einmal geladen (etwa ${Neural.SIZE_MB} MB, am besten im WLAN).` : 'Dieser Browser kann die natürlichen Stimmen nicht abspielen.'));
    if (stored) {
      const credit = el('a', { href: 'https://huggingface.co/Supertone/supertonic-3', target: '_blank', rel: 'noopener', lang: 'en' }, 'Supertonic 3 (OpenRAIL-M)');
      return note.replaceChildren(line('KI-Stimme, auf deinem Gerät erzeugt. Sie funktioniert auch ohne Internet.', credit, remove));
    }
    if (status === 'loading') return note.replaceChildren(line(`Die Stimme wird geladen: ${pct} %. Bis dahin spricht die Stimme des Geräts.`), el('progress', { max: 100, value: pct }));
    note.replaceChildren(line(status === 'failed' ? 'Die Stimme konnte nicht geladen werden. Prüfe die Verbindung und den freien Speicher.' : 'Die Stimme ist noch nicht vollständig geladen.', button('Laden', () => Neural.load())));
  }
  async function sample() {
    const natural = own(chosen(value));
    if (!natural) return say('Meiner Meinung nach hat dieses Thema zwei Seiten. Was meinst du dazu?', { voice: value, rate: rate() });
    stop();
    try { await Neural.sample(natural, () => {}); } catch (e) { console.warn(e); status('Die Probe konnte nicht geladen werden. Prüfe die Verbindung.'); }
  }
  select.onchange = () => {
    value = select.value; onpick(value);
    if (own(chosen(value))) Neural.load(); else if (!naturalInUse()) Neural.unload();
    status(); sample();
  };
  probe.onclick = sample;
  const off = Neural.onState(() => (box.isConnected ? status() : off()));
  // Browsers list their online voices late; an open list is left alone.
  synth?.addEventListener?.('voiceschanged', () => { if (box.isConnected && document.activeElement !== select) list(); });
  list(); status();
  return box;
}
