import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import * as script from '../scripts/alte-inhalte.mjs';

const read = (n) => readFile(new URL(`../${n}`, import.meta.url), 'utf8');
const html = await read('index.html');
const oldTexts = JSON.parse(await read('alte-inhalte.json'));
// The page's own functions, run outside the browser.
const start = html.indexOf('let REPLACED_TEXTS');
const ctx = vm.createContext({});
vm.runInContext(`${html.slice(start, html.indexOf('function overlayLocal', start))}; globalThis.api = { overlaySaved, textHash, set: (x) => { REPLACED_TEXTS = new Set(x); } };`, ctx);
const { overlaySaved, textHash, set } = ctx.api;
const plain = (x) => JSON.parse(JSON.stringify(x));

test('page and script compute the same hash, and no current text is marked as replaced', async () => {
  const now = [await read('template.json'), await read('diskussionen.json')].flatMap((t) => script.leaves(JSON.parse(t)));
  for (const t of now) assert.equal(textHash(t), script.textHash(t));
  assert.deepEqual(now.filter((t) => oldTexts.includes(script.textHash(t))), []);
});

test('an untouched old copy gives way to the corrected text, a real edit stays', () => {
  set(['Alter Text.', 'Altes Argument.', 'Alter Satz.'].map(script.textHash));
  const list = [{ id: 1, content: 'Neuer Text.', pro_de: ['Neues Argument.', 'Gleiches Argument.'], schluss_de: 'Neuer Schluss.' }];
  overlaySaved(list, { id: 1, content: 'Alter <b>Text</b>.', pro_de: ['Altes Argument.', 'Gleiches Argument.'], schluss_de: 'Mein eigener Schluss.' });
  assert.deepEqual(plain(list), [{ id: 1, content: 'Neuer Text.', pro_de: ['Neues Argument.', 'Gleiches Argument.'], schluss_de: 'Mein eigener Schluss.' }]);
  overlaySaved(list, { id: 1, pro_de: ['Neues Argument.'] });
  assert.equal(list[0].pro_de.length, 1, 'deleting an argument is an edit');
  overlaySaved(list, { id: 53, content: 'Eigenes Thema' });
  assert.equal(list.length, 2);
});
