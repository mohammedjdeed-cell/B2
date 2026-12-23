// Records texts that were replaced, so that copies saved on a learner's device give way to the corrected ones.
// Run after changing template.json or diskussionen.json: node scripts/alte-inhalte.mjs <git ref with the old texts>
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const ref = process.argv[2] ?? 'HEAD';
const FILES = ['template.json', 'diskussionen.json'];
const OUT = 'alte-inhalte.json';

// Same functions as in index.html (textKern, textHash). test/inhalte.test.js checks that they stay equal.
export const textKern = (s) => String(s).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').replace(/&amp;/g, '&').replace(/\s+/g, '');
export function textHash(s) {
  let a = 5381, b = 52711;
  for (const c of textKern(s)) { const n = c.codePointAt(0); a = (a * 33) ^ n; b = (b * 31) ^ n; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const NOT_TEXT = ['role', 'phase', 'id', 'category'];
export const leaves = (v, k) => (typeof v === 'string' ? (NOT_TEXT.includes(k) ? [] : [v]) : v && typeof v === 'object' ? Object.entries(v).flatMap(([key, x]) => leaves(x, key)) : []);

// Argument lists that only got longer: the old list as a whole, so that an untouched copy gets the new arguments too.
export const grownLists = (before, after) => before.flatMap((t) => ['pro_de', 'contra_de'].flatMap((side) => {
  const list = after.find((x) => x.id === t.id)?.[side] ?? [];
  return list.length > t[side].length && t[side].every((a) => list.includes(a)) ? [t[side].join('')] : [];
}));

if (process.argv[1]?.endsWith('alte-inhalte.mjs')) {
  const old = new Set(existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : []);
  const current = FILES.map((f) => JSON.parse(readFileSync(f, 'utf8')));
  const before = FILES.map((f) => JSON.parse(execFileSync('git', ['show', `${ref}:${f}`], { maxBuffer: 1e8 })));
  const now = new Set(leaves(current).map(textHash));
  for (const t of [...leaves(before), ...grownLists(before[0], current[0])]) old.add(textHash(t));
  for (const x of now) old.delete(x);
  writeFileSync(OUT, `${JSON.stringify([...old].sort())}\n`);
  console.log(`${old.size} replaced texts recorded`);
}
