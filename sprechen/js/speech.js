const Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
export const canRecognise = Boolean(Recognition);
export const canRecord = Boolean(globalThis.MediaRecorder && navigator.mediaDevices?.getUserMedia);

// --- Text to speech ---
const synth = globalThis.speechSynthesis;
export const voices = () => (synth?.getVoices() ?? []).filter((v) => v.lang.toLowerCase().startsWith('de'));
export function speak(text, { voice, rate }) {
  if (!synth) return Promise.resolve();
  synth.cancel();
  return new Promise((done) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.rate = rate;
    const v = voices().find((x) => x.name === voice);
    if (v) u.voice = v;
    u.onend = u.onerror = done;
    synth.speak(u);
  });
}
export const stopSpeaking = () => synth?.cancel();

// --- Speech recognition ---
// Android Chrome repeats results in continuous mode, so each utterance is its own
// recognition run and is restarted until stop() is called.
export function listen({ onText, onError }) {
  let active = true;
  let final = '';
  let rec;
  const start = () => {
    rec = new Recognition();
    rec.lang = 'de-DE';
    rec.interimResults = true;
    let utterance = '';
    rec.onresult = (e) => {
      const parts = [...e.results];
      utterance = parts.map((r) => r[0].transcript).join(' ');
      onText(join(final, utterance));
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      active = false;
      onError(e.error === 'not-allowed' ? 'Das Mikrofon ist nicht erlaubt. Erlaube es in den Browser-Einstellungen oder tippe deine Antwort.'
        : e.error === 'network' ? 'Die Spracherkennung braucht eine Internetverbindung. Du kannst deine Antwort tippen.'
          : 'Die Spracherkennung funktioniert hier nicht. Du kannst deine Antwort tippen.');
    };
    rec.onend = () => {
      final = join(final, utterance);
      onText(final);
      if (active) start(); else finish?.(final);
    };
    rec.start();
  };
  let finish;
  start();
  return {
    stop: () => new Promise((resolve) => {
      if (!active) return resolve(final);
      active = false;
      finish = resolve;
      rec.stop();
      setTimeout(() => resolve(final), 1500);
    }),
  };
}
const join = (a, b) => [a, b.trim()].filter(Boolean).join(' ');

// --- Recording ---
export async function record() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.start();
  return {
    stop: () => new Promise((resolve) => {
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        resolve(URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })));
      };
      recorder.stop();
    }),
  };
}
