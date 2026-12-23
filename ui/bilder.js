// The memory pictures ("Merkbilder"), shared by the main app and sprechen/.
// Each category is a place with its own colour, each topic one scene in it, each argument one picture at a fixed spot:
// for on the left, against on the right. The assignment is in merkbilder.json, the drawings are in bilder.svg.
const MERK = {
  base: globalThis.document?.currentScript?.src.replace(/bilder\.js.*$/, '') ?? '',
  data: {}, // merkbilder.json: topic id → { bild, welt, licht, pro: [[picture, word]], contra: [[picture, word]] }

  WELTEN: {
    'Freizeit & Gesundheit': 'strand', 'Arbeit & Karriere': 'stadt', 'Umwelt & Mobilität': 'berge',
    'Gesellschaft & Politik': 'dorf', 'Bildung & Technologie': 'weltall',
  },
  ORTE: { strand: 'Strand', stadt: 'Großstadt', berge: 'Berge', dorf: 'Dorf', weltall: 'Weltall' },
  LICHT: { morgen: 'am Morgen', tag: 'am Mittag', abend: 'am Abend', nacht: 'in der Nacht' },

  welt(topic) { return this.data[topic.id]?.welt ?? this.WELTEN[topic.category] ?? 'dorf'; },
  ort(topic) {
    const m = this.data[topic.id];
    return m ? `${this.ORTE[m.welt]} ${this.LICHT[m.licht]}` : this.ORTE[this.welt(topic)];
  },
  bild(name) { return `<svg class="pic" viewBox="0 0 32 32" aria-hidden="true"><use href="${this.base}bilder.svg#${name}"/></svg>`; },

  // ---------- which picture belongs to which sentence ----------
  // By wording, not by position: learners edit, delete and add arguments, and a picture must stay with its sentence.
  stems(text) {
    const words = String(text ?? '').replace(/<[^>]*>|&\w+;/g, ' ').toLowerCase().match(/[a-zäöüß]{4,}/g) ?? [];
    return new Set(words.map((w) => w.slice(0, 6)));
  },
  shared(a, b) { return [...a].filter((x) => b.has(x)).length; },

  // For the shown sentences of one side: the picture of each, or null for a sentence the learner has written.
  pictures(id, side, originals, shown) {
    const own = this.data[id]?.[side] ?? [];
    const from = originals.map((t) => this.stems(t));
    const pairs = shown.flatMap((text, i) => {
      const stems = this.stems(text);
      return from.map((o, k) => ({ i, k, score: (2 * this.shared(stems, o)) / (stems.size + o.size || 1) }));
    }).filter((p) => p.score >= 0.5 && own[p.k]).sort((a, b) => b.score - a.score || Math.abs(a.i - a.k) - Math.abs(b.i - b.k));
    const result = shown.map(() => null);
    const taken = new Set();
    for (const { i, k } of pairs) {
      if (result[i] || taken.has(k)) continue;
      result[i] = own[k];
      taken.add(k);
    }
    return result;
  },

  // The dialogue turn in which an argument is spoken, or -1: some dialogues leave an argument out.
  // The first turn introduces the text and the last one concludes, so neither counts.
  turnOf(argument, turns) {
    const stems = this.stems(argument);
    const scores = turns.map((t, i) => (i === 0 || i === turns.length - 1 ? 0 : this.shared(stems, this.stems(t)) / (stems.size || 1)));
    const best = Math.max(...scores);
    return best >= 0.5 ? scores.indexOf(best) : -1;
  },

  // ---------- the scenery ----------
  scenery(welt, licht) {
    const sun = { morgen: [70, 120], tag: [200, 48], abend: [335, 128], nacht: [320, 54] }[licht];
    const stars = [[30, 40], [78, 22], [122, 62], [160, 30], [232, 22], [262, 70], [372, 30], [352, 104], [48, 96], [200, 84]];
    const windows = (x, y, cols, rows) => Array.from({ length: cols * rows }, (_, n) => `<rect class="lit" x="${x + (n % cols) * 11}" y="${y + Math.floor(n / cols) * 15}" width="5" height="7" rx="1"/>`).join('');
    const house = (x, y, w, h) => `<path class="near" d="M${x} ${y}h${w}v${h}h-${w}z"/><path class="deep" d="M${x - 6} ${y}l${w / 2 + 6}-${w / 2.2} ${w / 2 + 6} ${w / 2.2}z"/><rect class="lit" x="${x + w / 2 - 6}" y="${y + 14}" width="12" height="14" rx="2"/>`;
    const pine = (x, y, s) => `<path class="deep" d="M${x} ${y}l${s} ${s * 2.6}h-${s * 2}z"/>`;
    const LAND = {
      strand: '<path class="far" d="M0 176h400v124H0z"/><path class="wave" d="M20 196h46M110 208h60M250 194h52M330 212h40"/><path class="light" d="M288 182l26-44v44zM282 186h44l-9 11h-26z"/><path class="mid" d="M0 236q110-34 220-10t180-12v86H0z"/><path class="near" d="M0 268q120-26 250-6t150-10v48H0z"/><path class="trunk" d="M46 262q-6-60 14-104"/><path class="deep" d="M60 158q-34-22-54 6 28-12 54-6-26 8-28 34 14-20 28-34 6 20 0 36 16-20 0-36 28 4 40 24-6-32-40-24 26-20 44-8-20-24-44 2z"/>',
      stadt: `<path class="far" d="M0 300V170h34v-30h36v44h30v-70h34v52h40v-40h32v60h38v-84h30v66h36v-30h34v52h56v100z"/><path class="mid" d="M0 300v-88h44v-34h42v56h36v-30h50v44h56v-50h46v34h44v-56h42v40h40v84z"/>${windows(54, 190, 3, 4)}${windows(284, 222, 3, 4)}${windows(326, 190, 3, 5)}<path class="near" d="M0 268h400v32H0z"/><path class="road" d="M10 284h380"/>`,
      berge: `<path class="far" d="M-20 250L80 108l62 86 66-110 84 118 50-62 90 110v60H-20z"/><path class="light" d="M80 108l24 33-14-6-10 12-12-12-12 6zM208 84l27 38-16-7-11 14-13-14-12 7z"/><path class="mid" d="M0 240q90-58 190-20t210-24v104H0z"/>${pine(30, 206, 15)}${pine(56, 218, 12)}${pine(352, 192, 17)}${pine(380, 208, 13)}<path class="near" d="M0 272q130-30 240-8t160-8v44H0z"/>`,
      dorf: `<path class="far" d="M0 226q80-60 190-34t210-30v138H0z"/><path class="mid" d="M184 232v-92h32v92zM178 140l22-52 22 52z"/><circle class="lit" cx="200" cy="158" r="8"/>${house(22, 206, 58, 60)}${house(96, 218, 46, 48)}${house(258, 216, 48, 50)}${house(322, 202, 58, 64)}<path class="deep" d="M0 264q120-18 220-4t180-6v46H0z"/>`,
      weltall: '<circle class="mid" cx="86" cy="100" r="40"/><path class="ring" d="M30 116q58 6 112-34"/><circle class="far" cx="330" cy="172" r="20"/><path class="far" d="M0 236q100-36 200-14t200-16v94H0z"/><path class="near" d="M0 262q120-30 230-8t170-8v54H0z"/><g class="deep"><ellipse cx="70" cy="280" rx="28" ry="7"/><ellipse cx="190" cy="272" rx="18" ry="5"/><ellipse cx="322" cy="278" rx="32" ry="8"/></g>',
    };
    const sky = licht === 'nacht' || welt === 'weltall'
      ? stars.map(([x, y], n) => `<circle class="star" style="--n:${n}" cx="${x}" cy="${y}" r="${1.4 + (n % 3) * 0.7}"/>`).join('')
      : '<g class="cloud"><path d="M40 66q4-20 24-16 12-18 32-4 22-4 20 16 0 8-10 8H48q-10 0-8-4z"/></g><g class="cloud late"><path d="M268 46q4-14 18-12 10-14 26-2 16-2 14 12 0 6-8 6h-44q-8 0-6-4z"/></g>';
    return `<svg class="scenery" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <circle class="glow" cx="${sun[0]}" cy="${sun[1]}" r="46"/><circle class="orb" cx="${sun[0]}" cy="${sun[1]}" r="24"/>${sky}${LAND[welt]}</svg>`;
  },
};
globalThis.MERK = MERK;
