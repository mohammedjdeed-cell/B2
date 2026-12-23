import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import { script } from '../sprechen/js/partner.js';
import { analyse } from '../sprechen/js/analyse.js';
import { teil2 } from '../sprechen/js/teil2.js';

const json = async (n) => JSON.parse(await readFile(new URL(`../${n}.json`, import.meta.url), 'utf8'));
const [t1, t3, rede, disk, vorlagen] = await Promise.all(['sprechen/data/teil1', 'sprechen/data/teil3', 'sprechen/data/redemittel', 'diskussionen', 'template'].map(json));
const t2 = teil2(disk, vorlagen);

test('content is complete', () => {
  assert.equal(t1.length, 7);
  assert.equal(t2.length, 52);
  for (const t of t2) {
    assert.ok(t.text.length > 500, `text ${t.id}`);
    assert.ok(t.pro.length >= 3 && t.contra.length >= 3);
  }
  for (const t of vorlagen) assert.equal(t.title_de, disk.find((d) => d.id === t.id).title);
  for (const t of t3) assert.equal(t.partner.length, 6, t.id);
  for (const list of [t1, t2, t3]) assert.equal(new Set(list.map((t) => t.id)).size, list.length);
});

test('every topic follows the same structure', () => {
  const schritte = t2[0].dialog.map((d) => d.schritt);
  assert.equal(new Set(schritte).size, 5);
  for (const t of t2) {
    assert.deepEqual(t.dialog.map((d) => d.schritt), schritte, t.titel);
    assert.equal(t.dialog.map((d) => d.rolle).join(''), 'ABABA');
    const [thema, pro, beides, erfahrung, fazit] = t.dialog.map((d) => d.de);
    assert.match(thema, /wird heutzutage viel diskutiert[\s\S]*Der Autor zeigt verschiedene Facetten[\s\S]*Was meinst du dazu\?/, t.titel);
    assert.match(pro, /Ein entscheidender Pluspunkt ist, dass [\s\S]*Wir sollten auch nicht vergessen, dass /, t.titel);
    assert.match(beides, /Ein großer Pluspunkt ist, dass [\s\S]*Kehrseite nicht übersehen: [\s\S]*Nachteil/, t.titel);
    assert.match(erfahrung, /Nachteil[\s\S]*(eigener Erfahrung|Erfahrung(en)? betrifft)/, t.titel);
    assert.match(fazit, /Abschließend lässt sich sagen[\s\S]*nämlich dass /, t.titel);
  }
});

test('no placeholder or typing slip is left in the contents', () => {
  for (const v of vorlagen) {
    const texte = [v.einleitung_de, v.pers_erfahrung_de, v.schluss_de, ...v.pro_de, ...v.contra_de, ...v.dialog.map((d) => d.de)];
    for (const x of texte) {
      assert.doesNotMatch(x, /Neues (Pro|Kontra)-Argument| [,.?!]|\.\.|,,|\s\s|[a-zäöüß][,.:][A-Za-zÄÖÜäöü]{3}|dass [A-ZÄÖÜ]\w+ alle/, x);
      assert.match(x, /[.?!“]$/, x);
    }
  }
});

test('every script line is usable and Teil 2 takes the opposite side', () => {
  for (const t of t1) for (const l of script(1, t)) assert.doesNotMatch(l, /undefined/);
  for (const t of t3) assert.equal(script(3, t).length, 8);
  for (const t of t2) {
    const lines = script(2, t, 'pro').join(' ');
    assert.ok(lines.includes(t.contra[0]) && !lines.includes(t.pro[0]), t.titel);
    assert.doesNotMatch(lines, /[.?!] dass /, t.titel);
    assert.ok(script(2, t, 'contra').join(' ').includes(t.pro[0]));
  }
});

test('offline cache lists only files that exist, and every module and data file', async () => {
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const assets = [...sw.match(/ASSETS = \[([\s\S]*?)\]/)[1].matchAll(/'(.+?)'/g)].map((m) => m[1]);
  for (const a of assets) await access(new URL(`../${a}`, import.meta.url));
  for (const dir of ['sprechen/js/', 'ui/', 'stimme/']) {
    // The voice samples and the voice runtime are fetched when a natural voice is picked, not on install.
    const files = (await readdir(new URL(`../${dir}`, import.meta.url))).filter((f) => f !== 'proben' && !f.endsWith('.wasm'));
    for (const f of files) assert.ok(assets.includes(`./${dir}${f}`), f);
  }
});

test('an app update keeps the downloaded voices', async () => {
  const [sw, worker, neural] = await Promise.all(['sw.js', 'stimme/tts-worker.js', 'stimme/neural.js'].map((f) => readFile(new URL(`../${f}`, import.meta.url), 'utf8')));
  const name = worker.match(/const CACHE = "(.+?)"/)[1];
  assert.ok(neural.includes(`caches.delete('${name}')`));
  const on = {}, deleted = [];
  const caches = { keys: async () => ['b2-trainer-v0', name], delete: async (k) => deleted.push(k) };
  new Function('self', 'caches', 'location', sw)({ addEventListener: (type, fn) => { on[type] = fn; }, clients: { claim() {} } }, caches, {});
  await new Promise((done) => on.activate({ waitUntil: (p) => p.then(done) }));
  assert.deepEqual(deleted, ['b2-trainer-v0']);
});

test('analysis counts only what the learner said', () => {
  const s = analyse([
    { wer: 'partner', text: 'Obwohl es teuer ist, bin ich dafür.' },
    { wer: 'ich', text: 'Ich verstehe dein Argument, aber ich bin dagegen, weil es teuer ist. Wie siehst du das?' },
  ], rede, 2);
  assert.equal(s.woerter, 16);
  assert.deepEqual(s.konnektoren, ['weil', 'dagegen']);
  assert.equal(s.fragen, 1);
  assert.ok(s.redemittel.includes('Höflich widersprechen'));
  assert.equal(analyse([], rede, 1).woerter, 0);
  const t = analyse([{ wer: 'ich', text: 'da hast du teilweise recht damit bin ich einverstanden' }, { wer: 'ich', text: 'ich finde es gut wie siehst du das' }], rede, 2);
  assert.deepEqual(t.konnektoren, []);
  assert.equal(t.fragen, 1);
});
