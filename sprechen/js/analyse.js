// Local statistics from the transcript. They describe what was said; they don't grade it.
// Left out because they usually aren't conjunctions in speech: da („da hast du recht“), damit, um.
const KONNEKTOREN = ['weil', 'denn', 'obwohl', 'trotzdem', 'dennoch', 'deshalb', 'deswegen', 'daher', 'außerdem', 'zudem', 'allerdings', 'jedoch', 'dagegen', 'während', 'sodass', 'falls', 'wenn', 'als', 'bevor', 'nachdem', 'einerseits', 'andererseits', 'zwar', 'dass', 'ob'];
// Speech recognition leaves out question marks. „hast du“ counts only at the start, not in „da hast du recht“.
const FRAGE = /\?|\b(was|wie|warum|woran|womit|wo|wann|wer) (meinst|hältst|siehst|denkst|findest|würdest) du\b|\b(was|wie) (meinen|halten|sehen|denken|finden) sie\b|\bwie wäre es\b|^(hast|möchtest|könntest|findest|kannst|haben|möchten|könnten|finden) (du|sie)\b/i;
const EINFACH = new Set(['und', 'oder', 'aber']);

export function analyse(verlauf, redemittel, teil) {
  const mine = verlauf.filter((z) => z.wer === 'ich' && z.text);
  const text = mine.map((z) => z.text).join(' ');
  const lower = ` ${text.toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').replace(/\s+/g, ' ')} `;
  const words = lower.trim() ? lower.trim().split(' ') : [];
  const alle = verlauf.reduce((n, z) => n + (z.text ? z.text.split(/\s+/).length : 0), 0);
  const count = new Map();
  for (const w of words) if (w.length > 3 && !EINFACH.has(w)) count.set(w, (count.get(w) ?? 0) + 1);
  const passend = redemittel.filter((g) => g.teile.includes(teil));
  return {
    beitraege: mine.length,
    woerter: words.length,
    anteil: alle ? Math.round((words.length / alle) * 100) : 0,
    konnektoren: KONNEKTOREN.filter((k) => words.includes(k)),
    fragen: mine.filter((z) => FRAGE.test(z.text)).length,
    redemittel: passend.filter((g) => g.saetze.some(([de]) => uses(lower, de))).map((g) => g.titel),
    fehlend: passend.filter((g) => !g.saetze.some(([de]) => uses(lower, de))),
  };
}

// A phrase counts as used when its fixed opening words occur.
function uses(lower, satz) {
  const kern = satz.split('…')[0].toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').trim().split(/\s+/).slice(0, 4).join(' ');
  return kern.length > 5 && lower.includes(` ${kern} `);
}
