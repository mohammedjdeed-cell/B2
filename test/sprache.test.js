import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('every interface text has an English and an Arabic version with the same gaps', async () => {
  const source = await readFile(new URL('../ui/i18n.js', import.meta.url), 'utf8');
  const texts = new Function(`return ${source.match(/const TEXTS = (\[[\s\S]*?\n\]);/)[1]}`)();
  const seen = new Set();
  for (const [de, en, ar, ...rest] of texts) {
    assert.ok(de && en && ar && !rest.length, de);
    assert.ok(!seen.has(de), `twice: ${de}`);
    seen.add(de);
    const gaps = (de.match(/\{n?\}/g) ?? []).map((_, i) => `{${i + 1}}`);
    for (const text of [en, ar]) assert.deepEqual((text.match(/\{\d\}/g) ?? []).sort(), gaps, `${de} → ${text}`);
  }
});
