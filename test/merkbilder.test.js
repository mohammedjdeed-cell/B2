import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import '../ui/bilder.js';

const read = (n) => readFile(new URL(`../${n}`, import.meta.url), 'utf8');
const [merk, vorlagen] = (await Promise.all(['merkbilder.json', 'template.json'].map(read))).map(JSON.parse);
const { MERK } = globalThis;
MERK.data = merk;
const SIDES = ['pro', 'contra'];

test('every argument has a drawn picture, and its word stands in the sentence', async () => {
  const drawn = new Set([...(await read('ui/bilder.svg')).matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
  const landmarks = new Set();
  for (const t of vorlagen) {
    const m = merk[t.id];
    assert.ok(MERK.ORTE[m.welt] && MERK.LICHT[m.licht], t.title_de);
    const pictures = [m.bild, ...SIDES.flatMap((s) => m[s].map(([p]) => p))];
    for (const p of pictures) assert.ok(drawn.has(p), p);
    assert.equal(new Set(pictures).size, pictures.length, `same picture twice: ${t.title_de}`);
    assert.ok(!landmarks.has(m.bild), `landmark used twice: ${m.bild}`);
    landmarks.add(m.bild);
    for (const s of SIDES) {
      assert.equal(m[s].length, t[`${s}_de`].length, t.title_de);
      m[s].forEach(([, word], i) => assert.ok(t[`${s}_de`][i].includes(word), `${t.id} ${s}: ${word}`));
    }
  }
});

test('a picture stays with its sentence when arguments are edited, deleted or added', () => {
  for (const t of vorlagen) {
    for (const s of SIDES) assert.deepEqual(MERK.pictures(t.id, s, t[`${s}_de`], t[`${s}_de`]), merk[t.id][s], `${t.id} ${s}`);
  }
  const { id, pro_de: pro } = vorlagen[0];
  const own = merk[id].pro;
  assert.deepEqual(MERK.pictures(id, 'pro', pro, [pro[1], pro[2]]), [own[1], own[2]]);
  assert.deepEqual(MERK.pictures(id, 'pro', pro, [...pro, 'Neues Pro-Argument...']), [...own, null]);
  assert.deepEqual(MERK.pictures(id, 'pro', pro, [`<b>${pro[0]}</b> Das ist gut.`]), [own[0]]);
  assert.deepEqual(MERK.pictures(999, 'pro', [], ['Eigenes Argument']), [null]);
});

test('the dialogue shows an argument in the turn that speaks it', () => {
  const first = vorlagen[0];
  // The model dialogue speaks the first three of each side; further arguments are extra material for learners.
  const main = (list) => list.slice(0, 3);
  const turns = first.dialog.map((d) => d.de);
  assert.deepEqual(main(first.pro_de).map((a) => MERK.turnOf(a, turns)), [1, 1, 2]);
  assert.deepEqual(main(first.contra_de).map((a) => MERK.turnOf(a, turns)), [2, 2, 3]);
  assert.equal(MERK.turnOf('Etwas ganz anderes steht hier.', turns), -1);
  const found = vorlagen.flatMap((t) => [...main(t.pro_de), ...main(t.contra_de)].map((a) => MERK.turnOf(a, t.dialog.map((d) => d.de))));
  assert.ok(found.filter((n) => n > 0).length / found.length > 0.9);
  assert.ok(!found.includes(0) && !found.includes(4));
});
