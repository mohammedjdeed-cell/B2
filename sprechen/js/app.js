import { h, icon, bild, mmss } from './dom.js';
import * as store from './store.js';
import * as speech from './speech.js';
import { script, askAI, aiAvailable } from './partner.js';
import { analyse } from './analyse.js';
import { teil2 } from './teil2.js';

const TEILE = {
  1: { name: 'Über Erfahrungen sprechen', kurz: 'Erzähl etwa anderthalb Minuten und beantworte Fragen.', prep: 5, symbol: 'history' },
  2: { name: 'Diskussion', kurz: 'Diskutiert über einen Text und sucht eine Lösung.', prep: 10, symbol: 'messages-square' },
  3: { name: 'Gemeinsam etwas planen', kurz: 'Macht Vorschläge und einigt euch auf einen Plan.', prep: 5, symbol: 'calendar-check' },
};
const SCHRITTE = {
  1: ['A erzählt etwa anderthalb Minuten.', 'B stellt ein bis zwei Fragen, A antwortet.', 'Dann wechselt ihr: B erzählt, A fragt.'],
  2: ['Sagt kurz, worum es im Text geht.', 'Nennt Argumente und geht auf die Argumente der anderen Person ein.', 'Erzählt von eigenen Erfahrungen.', 'Sucht eine Lösung, mit der beide leben können.'],
  3: ['Macht abwechselnd Vorschläge.', 'Reagiert auf jeden Vorschlag: zustimmen, ablehnen, ändern.', 'Klärt alle Punkte auf dem Blatt.', 'Fasst am Ende zusammen, wer was macht.'],
};
const CHECK = {
  1: ['Ich habe frei gesprochen und nicht abgelesen.', 'Ich habe etwa anderthalb Minuten erzählt.', 'Ich habe die Fragen ausführlich beantwortet.', 'Ich habe selbst passende Fragen gestellt.'],
  2: ['Ich habe gesagt, worum es im Text geht.', 'Ich bin auf die Argumente der anderen Person eingegangen.', 'Ich habe auch einmal widersprochen.', 'Ich habe von einer eigenen Erfahrung erzählt.', 'Wir haben eine gemeinsame Lösung gesucht.'],
  3: ['Ich habe eigene Vorschläge gemacht.', 'Ich habe auf jeden Vorschlag reagiert.', 'Wir haben alle Punkte geklärt.', 'Wir haben den Plan am Ende zusammengefasst.'],
};
const PART_SECONDS = 300;

const root = document.getElementById('app');
const data = {};
let ki = false;
let S = null; // the running session
let cleanup = [];

const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
const button = (label, onclick, cls = '') => h(`button.btn${cls ? `.${cls}` : ''}`, { type: 'button', onclick }, label);
const row = (href, symbol, name, note) => h('a.row', { href }, h('span.tile', icon(symbol)), h('span.txt', h('b', name), note && h('span', note)), icon('chevron-right', 'chev'));
const taskOf = (teil) => data[teil].find((t) => t.id === S.aufgaben[teil]);
const random = (list) => list[Math.floor(Math.random() * list.length)];

function show(...kids) {
  root.replaceChildren(...kids.flat().filter(Boolean));
  window.scrollTo(0, 0);
  root.querySelector('h1')?.focus();
}
const title = (text, back) => h('header.top', back && h('a.back', { href: back }, icon('chevron-left'), 'Sprechen'), h('h1', { tabIndex: -1 }, text));

// Counts wall-clock time, so a locked phone or a background tab doesn't stop the clock.
function clock(seconds, onTick) {
  const end = Date.now() + seconds * 1000;
  const tick = () => onTick(Math.round((end - Date.now()) / 1000));
  const id = setInterval(tick, 500);
  cleanup.push(() => clearInterval(id));
  tick();
  return () => Math.round((end - Date.now()) / 1000);
}
// Preparation and pair mode run for minutes without a touch, so the screen must stay on. Ignored where unsupported.
function keepAwake() {
  let lock = null;
  let over = false;
  const ask = async () => {
    if (document.hidden) return;
    try { lock = await navigator.wakeLock?.request('screen'); if (over) lock?.release(); } catch { /* battery saver: carry on without it */ }
  };
  document.addEventListener('visibilitychange', ask); // the browser drops the lock when the page is hidden
  cleanup.push(() => { over = true; document.removeEventListener('visibilitychange', ask); lock?.release(); });
  ask();
}

// ---------- Home ----------
function home() {
  if (S?.phase === 'result') S = null;
  const verlauf = store.get('verlauf');
  show(
    h('header.page-head', h('div', h('h1', { tabIndex: -1 }, 'Sprechen'), h('p', 'Mündliche Prüfung telc Deutsch B2. Sprich, lies nicht nur.'))),
    S && h('section.panel.pad.resume', h('p', 'Du hast eine laufende Übung.'), h('div.flex', button('Fortsetzen', () => go('#/uebung'), 'primary'), button('Verwerfen', () => { S = null; home(); }, 'quiet'))),
    h('section.panel.pad.exam', h('div.head', h('span.tile', icon('mic')), h('span', h('b', 'Ganze Prüfung'), h('span', '20 Minuten Vorbereitung, dann alle drei Teile'))),
      h(`a.btn.big${S ? '' : '.primary'}`, { href: '#/start/pruefung' }, 'Prüfung starten', icon('arrow-right'))),
    h('h2.label', 'Einen Teil üben'),
    h('div.rows', [1, 2, 3].map((n) => row(`#/start/${n}`, TEILE[n].symbol, `Teil ${n}: ${TEILE[n].name}`, TEILE[n].kurz))),
    h('div.group', h('h2.label', 'Hilfen'), h('div.rows', row('#/redemittel', 'message-square-quote', 'Redemittel zum Anhören', 'Für alle drei Teile, mit Übersetzung'), row('#/einstellungen', 'settings', 'Einstellungen', 'Stimme, Übersetzung, KI-Partner'))),
    verlauf.length > 0 && h('div.group', h('h2.label', 'Letzte Übungen'), h('ul.rows.log', verlauf.slice(0, 8).map((v) => h('li',
      h('span', v.titel), h('span.meta', `${new Date(v.zeit).toLocaleDateString({ de: 'de-DE', en: 'en-GB', ar: 'ar-u-nu-latn' }[UI.lang], { day: 'numeric', month: 'short' })} · ${v.info}`))))),
  );
}

// ---------- Setup ----------
function setup(what, wunsch) {
  const exam = what === 'pruefung';
  const teil = exam ? null : Number(what);
  if (!exam && !TEILE[teil]) return go('#/');
  let partner = ki && store.get('code') ? 'ki' : 'skript';
  let aufgabe = null;
  let haltung = 'pro';
  const radio = (name, value, label, note, checked, onchange, disabled, picture) => h('label.option', h('input', { type: 'radio', name, value, checked, disabled, onchange }), picture, h('span', h('strong', label), note && h('span', note)));

  const picker = h('div');
  const renderPicker = (filter = '') => {
    const geuebt = store.get('geuebt');
    const list = data[teil].filter((t) => t.titel.toLowerCase().includes(filter.toLowerCase()));
    picker.replaceChildren(h('div.rows', { role: 'radiogroup', 'aria-label': 'Thema' },
      teil !== 1 && !filter && radio('aufgabe', '', 'Zufällig', 'Wie in der Prüfung: Du weißt vorher nicht, was kommt.', aufgabe === null, () => { aufgabe = null; }),
      list.map((t) => radio('aufgabe', t.id, t.titel, geuebt.includes(`${teil}:${t.id}`) ? 'Schon geübt' : null, aufgabe === t.id, () => { aufgabe = t.id; }, false, teil === 2 && landmark(t))),
      !list.length && h('p.option.meta', 'Kein Thema gefunden.')));
  };
  if (!exam) {
    aufgabe = data[teil].find((t) => String(t.id) === wunsch)?.id ?? (teil === 1 ? data[1][0].id : null);
    renderPicker();
  }

  const start = () => {
    S = {
      exam, partner, haltung, teile: exam ? [1, 2, 3] : [teil], pos: 0, phase: 'prep', notizen: {}, gespraech: {}, start: Date.now(),
      aufgaben: exam ? { 1: data[1][0].id, 2: random(data[2]).id, 3: random(data[3]).id } : { [teil]: aufgabe ?? random(data[teil]).id },
    };
    if (exam) S.haltung = random(['pro', 'contra']);
    go('#/uebung');
  };

  show(
    title(exam ? 'Ganze Prüfung' : `Teil ${teil}: ${TEILE[teil].name}`, '#/'),
    h('fieldset', h('legend', 'Mit wem übst du?'), h('div.rows',
      radio('partner', 'skript', 'Allein, mit festem Skript', 'Funktioniert offline. Der Partner spricht, versteht dich aber nicht.', partner === 'skript', () => { partner = 'skript'; }),
      radio('partner', 'ki', 'Allein, mit KI-Partner', !ki ? 'Noch nicht eingerichtet oder keine Verbindung.' : store.get('code') ? 'Reagiert auf das, was du sagst, und gibt dir danach Rückmeldung. Dein Text wird dafür an den KI-Dienst Claude geschickt.' : 'Trag zuerst in den Einstellungen den Zugangscode ein.', partner === 'ki', () => { partner = 'ki'; }, !(ki && store.get('code'))),
      radio('partner', 'freund', 'Zu zweit an einem Handy', 'Am nächsten an der echten Prüfung. Legt das Handy zwischen euch.', false, () => { partner = 'freund'; }))),
    teil === 2 && h('fieldset', h('legend', 'Deine Position (allein)'), h('div.rows',
      radio('haltung', 'pro', 'Eher dafür', null, true, () => { haltung = 'pro'; }), radio('haltung', 'contra', 'Eher dagegen', null, false, () => { haltung = 'contra'; }))),
    !exam && h('fieldset', h('legend', 'Thema'),
      data[teil].length > 12 && h('div.search', icon('search'), h('input.input', { type: 'search', placeholder: 'Thema suchen', 'aria-label': 'Thema suchen', oninput: (e) => renderPicker(e.target.value) })), picker),
    exam && h('p.meta', 'Dein Thema für Teil 1 wählst du in der Vorbereitung. Teil 2 und 3 werden ausgelost.'),
    h('div.sticky', button('Vorbereitung starten', start, 'primary.big')),
  );
}

// ---------- Task sheet ----------
// The picture and colour a Teil 2 topic has in the main app
const landmark = (t) => MERK.data[t.id] && h('span.tile', { 'data-welt': MERK.welt(t) }, bild(MERK.data[t.id].bild));
function sheet(teil, { withText = true } = {}) {
  const t = taskOf(teil);
  if (teil === 1) return h('div.panel.task', { lang: 'de' }, h('h3', t.titel), h('ul', t.leitfragen.map((f) => h('li', f))));
  if (teil === 3) return h('div.panel.task', { lang: 'de' }, h('h3', t.titel), h('p', t.situation), h('ul', t.punkte.map((p) => h('li', p))));
  return h('div.panel.task', { lang: 'de' }, h('div.task-head', landmark(t), h('h3', t.titel)), withText && t.text.split(/\n+/).map((p) => h('p', p)), t.hinweis && h('p.meta', t.hinweis),
    S.partner !== 'freund' && h('p.role', { lang: UI.lang }, `Deine Position: eher ${S.haltung === 'pro' ? 'dafür' : 'dagegen'}`));
}

// ---------- Preparation ----------
function prep() {
  const minutes = S.exam ? 20 : TEILE[S.teile[0]].prep;
  S.prepEnd ??= Date.now() + minutes * 60000;
  const time = h('span.time', '');
  const block = (teil) => {
    const hint = h('p.meta', 'Nur Stichworte. Ganze Sätze hindern dich am freien Sprechen.');
    const area = h('textarea.input', { rows: 5, dir: 'auto', 'aria-label': `Notizen zu Teil ${teil}`, placeholder: 'Stichworte', value: S.notizen[teil] ?? '', oninput: (e) => {
      S.notizen[teil] = e.target.value;
      hint.classList.toggle('warn', e.target.value.split('\n').some((l) => l.trim().split(/\s+/).length > 8));
    } });
    const blatt = h('div', sheet(teil));
    return h('section.prep', h('h2', h('span.n', String(teil)), TEILE[teil].name),
      teil === 1 && S.exam && h('label.field', 'Dein Thema', h('select.input', { onchange: (e) => { S.aufgaben[1] = e.target.value; blatt.replaceChildren(sheet(1)); } },
        data[1].map((t) => h('option', { lang: 'de', value: t.id, selected: t.id === S.aufgaben[1] }, t.titel)))),
      blatt, area, hint, !S.exam && phraseBox(teil));
  };
  const begin = () => { S.phase = 'speak'; session(); };
  show(h('header.bar', h('h1', { tabIndex: -1 }, 'Vorbereitung'), time), S.teile.map(block),
    h('div.sticky', button('Jetzt sprechen', begin, 'primary.big'), button('Abbrechen', quit, 'quiet')));
  keepAwake();
  clock((S.prepEnd - Date.now()) / 1000, (s) => { time.textContent = mmss(s); time.classList.toggle('over', s < 0); });
}

function quit() { if (confirm('Übung wirklich abbrechen?')) { S = null; go('#/'); } }

function phraseBox(teil, open = false) {
  const lang = store.get('hilfe');
  return h('details.phrases', { open }, h('summary', 'Redemittel für diesen Teil'), data.redemittel.filter((g) => g.teile.includes(teil)).map((g) => h('div', h('h4', g.titel), h('ul', g.saetze.map((s) => phrase(s, lang))))));
}
const phrase = ([de, en, ar], lang) => h('li', h('span', { lang: 'de' }, de), lang === 'en' && h('span.tr', { lang: 'en' }, en), lang === 'ar' && h('span.tr', { lang: 'ar', dir: 'rtl' }, ar));

// ---------- Speaking ----------
function nextPart() {
  S.pos += 1;
  if (S.pos < S.teile.length) return session();
  S.phase = 'result';
  finish();
  session();
}

function speakHeader(teil, onEnd) {
  const time = h('span.time', '');
  keepAwake();
  const seconds = clock(PART_SECONDS, (s) => { time.textContent = mmss(s); time.classList.toggle('low', s < 60 && s >= 0); time.classList.toggle('over', s < 0); });
  const last = S.pos === S.teile.length - 1;
  const head = h('header.bar', h('h1', { tabIndex: -1 }, `Teil ${teil}`), time, button(last ? 'Beenden' : `Weiter zu Teil ${S.teile[S.pos + 1]}`, onEnd));
  const notes = S.notizen[teil]?.trim();
  const aid = h('details.aid', h('summary', 'Aufgabe und Notizen'), sheet(teil), notes && h('pre.notes', { dir: 'auto' }, notes));
  return { head, aid, seconds };
}

function speakSolo(teil) {
  const g = S.gespraech[teil] = { verlauf: [], sekunden: 0 };
  const task = taskOf(teil);
  const lines = S.partner === 'skript' ? script(teil, task, S.haltung) : null;
  let step = 0;
  let mic = null;
  let since = 0;
  let closed = false;
  let done = false;

  const log = h('div.log-chat', { role: 'log', 'aria-live': 'polite' });
  const live = h('textarea.input', { rows: 3, dir: 'auto', placeholder: speech.canRecognise ? 'Sprich, oder tippe hier' : 'Tippe hier, was du sagst', 'aria-label': 'Deine Antwort' });
  const status = h('p.status', { role: 'status' }, '');
  const talk = button([icon('mic'), 'Jetzt sprechen'], toggle, 'primary.talk');
  const send = button('Senden', () => submit(live.value));
  const aloud = lines && !speech.canRecognise && button('Ich habe laut geantwortet', () => submit('', true));

  const { head, aid, seconds } = speakHeader(teil, async () => { await end(); nextPart(); });

  function bubble(wer, text) {
    const el = h(wer === 'ich' ? 'div.bubble.right' : 'div.bubble', h('span.who', wer === 'ich' ? 'Du' : 'Partner'), h('p', { lang: text.startsWith('(') ? UI.lang : 'de' }, text));
    log.append(el);
    el.scrollIntoView({ block: 'nearest' });
  }
  function busy(on, text = '') {
    talk.disabled = send.disabled = on || done;
    if (aloud) aloud.disabled = on || done;
    status.textContent = text;
  }

  async function partnerTurn() {
    busy(true, 'Dein Partner überlegt …');
    let text;
    if (lines) text = lines[step++];
    else {
      try {
        ({ text } = await askAI('partner', store.get('code'), { teil, aufgabe: task.id, haltung: S.haltung, verlauf: g.verlauf, restSekunden: seconds() }));
      } catch (err) {
        if (closed) return;
        busy(false, err.message);
        status.append(' ', h('button.link', { type: 'button', onclick: partnerTurn }, 'Noch einmal versuchen'));
        return;
      }
    }
    if (closed) return;
    g.verlauf.push({ wer: 'partner', text });
    bubble('partner', text);
    done = Boolean(lines && step >= lines.length);
    busy(false, done ? 'Das Gespräch ist zu Ende.' : 'Du bist dran.');
    if (store.get('vorlesen')) await speech.speak(text, { voice: store.get('stimme'), rate: store.get('tempo') });
  }

  async function toggle() {
    speech.stopSpeaking();
    if (mic) {
      const m = mic; mic = null;
      talk.disabled = true;
      const text = await m.stop();
      if (closed) return;
      g.sekunden += (Date.now() - since) / 1000;
      setTalking(false);
      if (text) submit(text); else busy(false, 'Ich habe nichts gehört. Versuch es noch einmal oder tippe.');
      return;
    }
    since = Date.now();
    setTalking(true);
    mic = speech.listen({
      onText: (t) => { live.value = t; },
      onError: (msg) => { mic = null; setTalking(false); busy(false, msg); },
    });
  }
  function setTalking(on) {
    talk.replaceChildren(icon(on ? 'circle-stop' : 'mic'), on ? 'Fertig' : 'Jetzt sprechen');
    talk.classList.toggle('on', on);
    talk.disabled = false;
    send.disabled = live.readOnly = on;
    if (on) { live.value = ''; status.textContent = 'Ich höre zu …'; }
  }
  function submit(raw, spokenOnly) {
    const text = raw.trim();
    if (!text && !spokenOnly) { status.textContent = 'Sag oder tippe zuerst etwas.'; return; }
    speech.stopSpeaking();
    g.verlauf.push({ wer: 'ich', text });
    bubble('ich', text || '(laut gesprochen)');
    live.value = '';
    partnerTurn();
  }
  async function end() {
    closed = true;
    speech.stopSpeaking();
    if (!mic) return;
    const m = mic; mic = null;
    const text = await m.stop();
    g.sekunden += (Date.now() - since) / 1000;
    if (text) g.verlauf.push({ wer: 'ich', text });
  }
  cleanup.push(() => { closed = true; speech.stopSpeaking(); mic?.stop(); });

  show(head, aid, log, h('div.composer', status, live, h('div.flex', speech.canRecognise && talk, send, aloud)), !S.exam && phraseBox(teil));
  partnerTurn();
}

function speakPair(teil) {
  const g = S.gespraech[teil] = { paar: { A: 0, B: 0 }, audio: null };
  let who = null;
  let since = 0;
  let recorder = null;
  let left = false;
  const settle = () => { if (who) g.paar[who] += (Date.now() - since) / 1000; };
  const { head, aid } = speakHeader(teil, async () => { left = true; settle(); if (recorder) { const r = recorder; recorder = null; g.audio = await r.stop(); } nextPart(); });
  const buttons = Object.fromEntries(['A', 'B'].map((p) => [p, h('button.speaker', { type: 'button', 'aria-pressed': 'false', onclick: () => switchTo(p) }, h('strong', p), h('span', '0:00'))]));
  function switchTo(p) {
    settle();
    who = who === p ? null : p;
    since = Date.now();
    paint();
  }
  function paint() {
    for (const p of ['A', 'B']) {
      const s = g.paar[p] + (who === p ? (Date.now() - since) / 1000 : 0);
      buttons[p].lastChild.textContent = mmss(Math.round(s));
      buttons[p].setAttribute('aria-pressed', String(who === p));
    }
  }
  const id = setInterval(paint, 500);
  cleanup.push(() => { clearInterval(id); left = true; recorder?.stop().then(URL.revokeObjectURL); recorder = null; });
  const recStatus = h('p.status', { role: 'status' }, 'Ihr könnt das Gespräch aufnehmen und danach anhören. Die Aufnahme bleibt auf diesem Gerät.');
  const rec = speech.canRecord && button('Aufnahme starten', async () => {
    rec.disabled = true;
    try {
      const r = await speech.record();
      if (left) { r.stop().then(URL.revokeObjectURL); return; }
      recorder = r;
      recStatus.textContent = 'Aufnahme läuft.';
      rec.remove();
    } catch { rec.disabled = false; recStatus.textContent = 'Das Mikrofon ist nicht erlaubt. Ihr könnt auch ohne Aufnahme üben.'; }
  });
  show(head, h('p', 'Tippt auf den Buchstaben der Person, die gerade spricht. So seht ihr am Ende, ob beide gleich viel gesprochen haben.'),
    h('div.speakers', buttons.A, buttons.B), h('ol.panel.steps', SCHRITTE[teil].map((s) => h('li', s))), aid, recStatus, rec, !S.exam && phraseBox(teil));
}

// ---------- Result ----------
function finish() {
  const teile = S.teile.map((teil) => {
    const g = S.gespraech[teil];
    store.markPractised(`${teil}:${S.aufgaben[teil]}`);
    if (!g.paar) g.stat = analyse(g.verlauf, data.redemittel, teil);
    return g;
  });
  const info = S.partner === 'freund' ? 'zu zweit' : `${teile.reduce((n, g) => n + g.stat.woerter, 0)} Wörter`;
  store.addResult({ zeit: Date.now(), titel: S.exam ? 'Ganze Prüfung' : `Teil ${S.teile[0]}: ${taskOf(S.teile[0]).titel}`, info });
}

function result() {
  show(title('Rückblick', '#/'), S.teile.map((teil) => {
    const g = S.gespraech[teil];
    return h('section.result', h('h2', h('span.n', String(teil)), h('span', { lang: 'de' }, taskOf(teil).titel)), g.paar ? pairResult(g) : soloResult(teil, g), checklist(teil), teil === 2 && examples());
  }), h('div.sticky', button('Fertig', () => { S = null; go('#/'); }, 'primary.big'), !S.exam && button('Gleiches Thema noch einmal', () => {
    Object.assign(S, { pos: 0, phase: 'speak', gespraech: {} }); session();
  }, 'quiet')));
}

function pairResult(g) {
  const sum = g.paar.A + g.paar.B;
  if (!sum && !g.audio) return h('p.meta', 'Ihr habt keine Redezeit gemessen.');
  const a = sum ? Math.round((g.paar.A / sum) * 100) : 50;
  return [
    sum > 0 && h('div.share', { role: 'img', 'aria-label': `Person A ${a} Prozent, Person B ${100 - a} Prozent` }, h('span', { style: `flex:${Math.max(a, 12)}` }, `A ${a} %`), h('span', { style: `flex:${Math.max(100 - a, 12)}` }, `B ${100 - a} %`)),
    sum > 0 && Math.abs(a - 50) > 15 && h('p', `Person ${a > 50 ? 'B' : 'A'} hat deutlich weniger gesprochen. Stellt euch beim nächsten Mal mehr Fragen.`),
    g.audio && h('audio', { controls: true, src: g.audio }),
  ];
}

function soloResult(teil, g) {
  const s = g.stat;
  if (!s.woerter) return h('p', 'Für diesen Teil gibt es keinen Text, den ich auswerten kann.');
  const lang = store.get('hilfe');
  return [
    h('dl.panel.stats', [['Wörter von dir', s.woerter], ['Anteil am Gespräch', `${s.anteil} %`], ['Rückfragen', s.fragen], ['Verschiedene Konnektoren', s.konnektoren.length], g.sekunden >= 1 && ['Deine Sprechzeit', `${mmss(Math.round(g.sekunden))} min`]].filter(Boolean).map(([k, v]) => h('div', h('dt', k), h('dd', String(v))))),
    s.konnektoren.length > 0 && h('p.meta', `Konnektoren: ${s.konnektoren.join(', ')}`),
    s.fehlend.length > 0 && h('details.phrases', h('summary', 'Das kam noch nicht vor'), s.fehlend.map((r) => h('div', h('h4', r.titel), h('ul', r.saetze.slice(0, 2).map((x) => phrase(x, lang)))))),
    S.partner === 'ki' && aiFeedback(teil, g),
    h('details.aid', h('summary', 'Gespräch nachlesen'), g.verlauf.map((z) => h(z.wer === 'ich' ? 'div.bubble.right' : 'div.bubble', h('span.who', z.wer === 'ich' ? 'Du' : 'Partner'), h('p', { lang: z.text ? 'de' : UI.lang }, z.text || '(laut gesprochen)')))),
  ];
}

function aiFeedback(teil, g) {
  const box = h('div.panel.pad.feedback');
  const load = async () => {
    box.replaceChildren(h('p.status', { role: 'status' }, 'Rückmeldung wird geschrieben. Das kann eine halbe Minute dauern.'));
    try { g.feedback ??= await askAI('feedback', store.get('code'), { teil, aufgabe: S.aufgaben[teil], haltung: S.haltung, verlauf: g.verlauf }); paint(); }
    catch (err) { box.replaceChildren(h('p.status', { role: 'status' }, err.message), button('Noch einmal versuchen', load)); }
  };
  const list = (name, items) => items.length > 0 && h('div', h('h4', name), h('ul', items.map((x) => h('li', x))));
  const paint = () => {
    const f = g.feedback;
    box.replaceChildren(...[h('h3', 'Rückmeldung der KI'), h('p', f.zusammenfassung),
      h('dl.criteria', [['Ausdrucksfähigkeit', f.ausdruck], ['Aufgabenbewältigung', f.aufgabe], ['Formale Richtigkeit', f.korrektheit]].map(([k, v]) => h('div', h('dt', k, h('b', v.stufe)), h('dd', v.begruendung)))),
      list('Das war gut', f.staerken),
      f.korrekturen.length > 0 && h('div', h('h4', 'Korrekturen'), h('ul.fixes', f.korrekturen.map((k) => h('li', h('del', k.original), h('ins', k.besser), h('span.meta', k.warum))))),
      list('Das hat gefehlt', f.fehlte), list('Sätze fürs nächste Mal', f.naechstes),
      h('p.meta', 'Das ist eine Einschätzung der KI und keine telc-Bewertung. Die Aussprache kann sie nicht beurteilen.')].filter(Boolean));
  };
  if (g.feedback) paint(); else load();
  return box;
}

const checklist = (teil) => h('fieldset.check', h('legend', S.partner === 'freund' ? 'Prüft euch gegenseitig' : 'Prüf dich selbst'), h('div.rows', CHECK[teil].map((c) => h('label', h('input', { type: 'checkbox' }), h('span', c)))));

function examples() {
  const t = taskOf(2);
  const list = (side) => h('ul.pics', { lang: 'de' }, t[side].map((x, i) => h('li', MERK.data[t.id] && bild(MERK.data[t.id][side][i][0]), h('span', x))));
  return h('details.aid', h('summary', 'Argumente und Beispieldialog'),
    h('h4', 'Dafür'), list('pro'), h('h4', 'Dagegen'), list('contra'),
    h('h4', 'Mögliche Lösung'), h('p', { lang: 'de' }, t.schluss), h('h4', 'Beispieldialog'),
    t.dialog.map((d, i) => h(d.rolle === 'A' ? 'div.bubble' : 'div.bubble.right', h('span.who', `${d.rolle} · ${i + 1}. ${d.schritt}`), h('p', { lang: 'de' }, d.de))));
}

function session() {
  runCleanup();
  if (!S) return go('#/');
  if (S.phase === 'prep') return prep();
  if (S.phase === 'result') return result();
  const teil = S.teile[S.pos];
  return S.partner === 'freund' ? speakPair(teil) : speakSolo(teil);
}

// ---------- Phrases and settings ----------
function phrases() {
  const lang = store.get('hilfe');
  show(title('Redemittel', '#/'), h('p', 'Lern lieber wenige Sätze sicher als viele halb. Tipp auf einen Satz, um ihn zu hören.'),
    data.redemittel.map((g) => h('section.group', h('h2.label', g.titel, h('span', `Teil ${g.teile.join(', ')}`)), h('ul.rows', g.saetze.map((s) => {
      const li = phrase(s, lang);
      return h('li', h('button.say', { type: 'button', onclick: () => speech.speak(s[0].replace(/…/g, ' '), { voice: store.get('stimme'), rate: store.get('tempo') }) }, [...li.childNodes]));
    })))));
}

function settings() {
  const field = (label, el, note) => h('label.field', label, el, note && h('span.meta', note));
  const select = (key, options, after) => h('select.input', { onchange: (e) => { store.set(key, typeof store.get(key) === 'number' ? Number(e.target.value) : e.target.value); after?.(); } }, options.map(([v, l]) => h('option', { value: v, selected: String(store.get(key)) === String(v) }, l)));
  show(title('Einstellungen', '#/'), h('div.panel.pad.set',
    field('Sprache der App', h('select.input', { onchange: (e) => UI.setLang(e.target.value) }, [['de', 'Deutsch'], ['en', 'English'], ['ar', 'العربية']].map(([v, l]) => h('option', { value: v, lang: v, selected: UI.lang === v }, l)))),
    field('Übersetzung der Redemittel', select('hilfe', [['en', 'English'], ['ar', 'العربية'], ['aus', 'Keine, nur Deutsch']])),
    field('Darstellung', h('select.input', { onchange: (e) => { try { localStorage.setItem(THEME_KEY, e.target.value); } catch { /* storage unavailable */ } UI.applyDisplay(); } },
      [['system', 'Wie das Gerät'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([v, l]) => h('option', { value: v, selected: UI.read(THEME_KEY, 'system') === v }, l)))),
    field('Stimme des Partners', select('stimme', [['', 'Standard'], ...speech.voices().map((v) => [v.name, v.name])]), speech.voices().length ? null : 'Auf diesem Gerät habe ich keine deutsche Stimme gefunden.'),
    field('Sprechtempo', select('tempo', [[0.8, 'Langsam'], [0.95, 'Normal'], [1.1, 'Schnell']])),
    h('label.toggle', h('input', { type: 'checkbox', checked: store.get('vorlesen'), onchange: (e) => store.set('vorlesen', e.target.checked) }), h('span', 'Partner laut vorlesen')),
    field('Zugangscode für den KI-Partner', h('input.input', { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, value: store.get('code'), onchange: (e) => store.set('code', e.target.value.trim()) }), ki ? 'Den Code bekommst du von der Person, die dir die App geschickt hat.' : 'Der KI-Partner ist auf diesem Server nicht eingerichtet.')),
    h('p.meta', { style: 'margin-top:1rem' }, speech.canRecognise ? 'Die Spracherkennung kommt von deinem Browser. Je nach Browser wird dein Ton dafür an dessen Anbieter geschickt.' : 'Dieser Browser hat keine Spracherkennung. In Chrome auf Android funktioniert sie.'));
}

// The main app and this one share one setting.
const THEME_KEY = 'b2_theme_setting';

// ---------- Start ----------
function runCleanup() { cleanup.forEach((f) => f()); cleanup = []; }
function route() {
  const [, page = '', arg, wunsch] = location.hash.split('/');
  // Leaving mid-conversation: restart that part on return, because the mic and clock have stopped.
  runCleanup();
  document.body.className = page === 'uebung' ? 'running' : page === 'start' ? 'setup' : '';
  if (page === 'start') return setup(arg, wunsch);
  if (page === 'uebung') return session();
  if (page === 'redemittel') return phrases();
  if (page === 'einstellungen') return settings();
  return home();
}

UI.nav('sprechen', '../');
try {
  const load = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.json(); });
  const [t1, t3, redemittel, diskussionen, vorlagen, bilder] = await Promise.all(['data/teil1.json', 'data/teil3.json', 'data/redemittel.json', '../diskussionen.json', '../template.json', '../merkbilder.json'].map(load));
  MERK.data = bilder;
  Object.assign(data, { 1: t1, 2: teil2(diskussionen, vorlagen), 3: t3, redemittel });
  addEventListener('hashchange', route);
  route();
  aiAvailable().then((ok) => { ki = ok; if (/^#\/(start|einstellungen)/.test(location.hash)) route(); });
} catch {
  show(h('h1', 'Die App konnte nicht laden'), h('p', 'Prüf deine Internetverbindung und versuch es noch einmal.'), button('Neu laden', () => location.reload(), 'primary'));
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js');
