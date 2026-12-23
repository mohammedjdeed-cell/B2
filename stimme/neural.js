// The app's own German voices: natural speech made on the device, the same in every browser. Taken from the Wortschatz app.
// This file talks to tts-worker.js and plays the sound; stimme.js decides which voice speaks.
const LS = 'b2_natuerliche_stimme'; // "1" once the model is stored on this device
const RATE = 44100;
export const SIZE_MB = 160;
export const supported = 'Worker' in window && 'WebAssembly' in window && 'caches' in window && 'AudioContext' in window;
/** Speakers 0 to 4 are female, 5 to 9 male. */
export const BUILTIN = Array.from({ length: 10 }, (_, sid) => ({ sid, name: `natuerlich:${sid}` }));

let worker = null, ctx = null, seq = 0, now = null;
export const state = { status: 'idle', pct: 0 }; // idle | loading | ready | failed
const listeners = new Set();
/** fn() after each change of state; returns the function that ends it. */
export const onState = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const set = (status, pct = 0) => { state.status = status; state.pct = pct; listeners.forEach((fn) => fn()); };
export const stored = () => { try { return localStorage.getItem(LS) === '1'; } catch { return false; } };
const mark = (on) => { try { if (on) localStorage.setItem(LS, '1'); else localStorage.removeItem(LS); } catch { /* storage unavailable */ } };

const kept = new Map(); // single words are often repeated: keep the last short ones
function keep(key, pcm) { kept.delete(key); kept.set(key, pcm); if (kept.size > 60) kept.delete(kept.keys().next().value); }

const WAIT = [3000, 10000, 30000]; // a failed download is repeated by itself; finished files are kept
let tries = 0, again = 0;
function receive(m) {
  if (m.type === 'progress') { if (stored()) mark(false); set('loading', m.pct); } // the browser had cleared the stored copy
  else if (m.type === 'ready') { tries = 0; mark(true); navigator.storage?.persist?.().catch(() => {}); set('ready'); }
  else if (m.type === 'failed') {
    console.warn('voice model', m.error);
    if (tries === WAIT.length) return set('failed');
    if (tries === 1) { plain = true; worker?.terminate(); worker = connect(); }
    again = setTimeout(() => worker?.postMessage({ type: 'load' }), WAIT[tries++]);
    set('loading', state.pct);
  } else if (m.id === now?.id) { if (m.type === 'pcm') now.push(m.pcm, m.last); else now.fail(m.error); }
}
function broken(e) { console.warn('voice worker', e); worker?.terminate(); worker = null; set('failed'); now?.fail('worker'); }

/** The worker runs in a hidden isolated frame, where it may use several cores; without that (older browsers) directly and slower. */
let plain = false;
function connect() {
  let frame = null, target = null, waiting = [], over = false;
  const use = (t) => { target = t; waiting.forEach(t.post); waiting = []; };
  const direct = () => {
    if (over || target) return;
    frame?.remove(); frame = null; removeEventListener('message', hear);
    const w = new Worker(new URL('./tts-worker.js', import.meta.url), { type: 'module' });
    w.onmessage = ({ data }) => receive(data); w.onerror = (e) => broken(e.message);
    use({ post: (m) => w.postMessage(m), end: () => w.terminate() });
  };
  const hear = ({ data, source, origin }) => {
    if (!frame || source !== frame.contentWindow || origin !== location.origin) return;
    if (data.voiceFrame === false) direct();
    else if (data.voiceFrame) { const win = frame.contentWindow; win.postMessage({ type: 'boot' }, origin); use({ post: (m) => win.postMessage(m, origin), end: () => frame.remove() }); }
    else if (data.voiceError) broken(data.voiceError);
    else if (data.voice) receive(data.voice);
  };
  if (plain) direct();
  else {
    addEventListener('message', hear);
    frame = document.createElement('iframe'); frame.hidden = true; frame.title = 'Stimme'; frame.setAttribute('aria-hidden', 'true');
    frame.src = new URL('./frame.html', import.meta.url); document.body.append(frame);
    setTimeout(direct, 4000);
  }
  return { postMessage: (m) => (target ? target.post(m) : waiting.push(m)), terminate() { over = true; removeEventListener('message', hear); target?.end(); frame?.remove(); } };
}
if (supported) addEventListener('online', () => { if (state.status === 'failed') load(); });
export function load() {
  if (!supported || state.status === 'loading' || state.status === 'ready') return;
  worker ??= connect();
  tries = 0; set('loading'); worker.postMessage({ type: 'load' });
}
/** Stops the download or frees the memory; what is already stored stays. */
export function unload() { stop(); clearTimeout(again); worker?.terminate(); worker = null; if (state.status !== 'idle') set('idle'); }
export async function remove() { unload(); mark(false); kept.clear(); await caches.delete('b2-stimme-1').catch(() => {}); set('idle'); }

/** Call inside a tap: browsers only allow sound that starts from one. */
export function unlock() { try { ctx ??= new AudioContext(); if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch { /* no audio */ } }
export function stop() {
  if (!now) return;
  const me = now; now = null;
  clearTimeout(me.timer); me.nodes.forEach((n) => { n.onended = null; try { n.stop(); } catch { /* not started */ } });
  worker?.postMessage({ type: 'stop' });
}
/** onstart when the first sound is heard, onend after the last, onfail when this voice cannot speak now. None of them after stop(). */
export function speak(voice, text, rate, { onstart, onend, onfail }) {
  stop(); unlock();
  const key = `${voice.sid}|${rate}|${text}`, id = ++seq;
  let at = 0, open = 0, done = false;
  const me = now = {
    id, nodes: [], timer: 0,
    push(pcm, last) {
      clearTimeout(me.timer); done = last;
      if (!me.nodes.length) { onstart?.(); if (last && text.length < 60) keep(key, pcm); }
      const buf = ctx.createBuffer(1, pcm.length, RATE); buf.copyToChannel(pcm, 0);
      const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
      at = Math.max(ctx.currentTime, at); src.start(at); at += buf.duration; open++; me.nodes.push(src);
      src.onended = () => { if (--open === 0 && done && now === me) { now = null; onend(); } };
    },
    fail(e) { if (now !== me) return; console.warn('voice', e); const heard = me.nodes.length > 0; stop(); if (heard) onend(); else onfail(); },
  };
  if (!ctx) return me.fail('no audio');
  if (kept.has(key)) return me.push(kept.get(key), true);
  if (!worker || state.status === 'failed') load();
  me.timer = setTimeout(() => me.fail('timeout'), 25000);
  worker.postMessage({ type: 'say', id, text, sid: voice.sid, speed: rate });
}
/** Plays the ready-made sample of a voice: at once, and before anything is downloaded. */
export async function sample(voice, onend) {
  stop(); unlock();
  const me = now = { id: ++seq, nodes: [], timer: 0, fail() {} };
  const r = await fetch(new URL(`./proben/${voice.sid}.mp3`, import.meta.url));
  if (!r.ok) throw new Error(`sample ${r.status}`);
  const buf = await ctx.decodeAudioData(await r.arrayBuffer());
  if (now !== me) return;
  const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
  src.onended = () => { if (now === me) { now = null; onend(); } };
  me.nodes.push(src); src.start();
}
