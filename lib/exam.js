// Server side of the AI partner. The browser sends only a task id and the transcript;
// prompts are built here, so the endpoint can't be used as a general-purpose Claude proxy.
import { readFileSync } from 'node:fs';
import { teil2 } from '../sprechen/js/teil2.js';

const load = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const TASKS = { 1: load('sprechen/data/teil1.json'), 2: teil2(load('diskussionen.json'), load('template.json')), 3: load('sprechen/data/teil3.json') };

export const LIMITS = { turns: 40, chars: 2500, total: 24000 };

export class InputError extends Error {}

export function parseRequest(body) {
  if (!body || typeof body !== 'object') throw new InputError('Ungültige Anfrage.');
  const teil = Number(body.teil);
  const task = TASKS[teil]?.find((t) => String(t.id) === String(body.aufgabe));
  if (!task) throw new InputError('Unbekannte Aufgabe.');
  const haltung = body.haltung === 'contra' ? 'contra' : 'pro';
  if (!Array.isArray(body.verlauf) || body.verlauf.length > LIMITS.turns) throw new InputError('Das Gespräch ist zu lang.');
  let total = 0;
  const verlauf = body.verlauf.map((z) => {
    if (!z || !['ich', 'partner'].includes(z.wer) || typeof z.text !== 'string') throw new InputError('Ungültiger Gesprächsverlauf.');
    const text = z.text.trim();
    total += text.length;
    if (text.length > LIMITS.chars || total > LIMITS.total) throw new InputError('Das Gespräch ist zu lang.');
    return { wer: z.wer, text };
  }).filter((z) => z.text);
  const rest = Math.max(-600, Math.min(600, Math.round(Number(body.restSekunden) || 0)));
  return { teil, task, haltung, verlauf, rest };
}

function taskBrief({ teil, task, haltung }) {
  if (teil === 1) {
    return `Teil 1, „Über Erfahrungen sprechen“. Thema der anderen Person: „${task.titel}“.
Ablauf: Zuerst erzählt sie etwa anderthalb Minuten. Du stellst ihr danach nacheinander zwei Fragen, die sich auf das beziehen, was sie wirklich gesagt hat. Danach erzählst du selbst eine erfundene, alltägliche Erfahrung zum selben Thema in 90 bis 120 Wörtern und bittest sie um Fragen. Dann beantwortest du ihre Fragen.`;
  }
  if (teil === 2) {
    const mine = haltung === 'pro' ? task.contra : task.pro;
    return `Teil 2, „Diskussion“. Ihr habt beide diesen Text gelesen:
<text titel="${task.titel}">
${task.text}
</text>
Die andere Person ist eher ${haltung === 'pro' ? 'dafür' : 'dagegen'}. Du vertrittst höflich, aber deutlich die Gegenposition. Mögliche Argumente für dich: ${mine.join(' ')}
Stimme nicht sofort zu. Gehe auf ihr letztes Argument ein, widersprich oder schränke ein, und frage nach Gründen, Beispielen oder Erfahrungen im Heimatland. Gegen Ende sucht ihr einen Kompromiss.`;
  }
  return `Teil 3, „Gemeinsam etwas planen“. Situation: ${task.situation}
Punkte, die geklärt werden sollten: ${task.punkte.join(', ')}.
Mach eigene Vorschläge, nenne auch einmal ein Problem oder eine abweichende Vorliebe, und lass die andere Person mitentscheiden. Am Ende fasst ihr zusammen, wer was macht.`;
}

export function partnerRequest(input) {
  const system = `Du bist die Prüfungspartnerin oder der Prüfungspartner in einer Übung für die mündliche Prüfung telc Deutsch B2. Du bist selbst Teilnehmer, nicht Prüfer oder Lehrkraft.

${taskBrief(input)}

So sprichst du:
- Deutsch auf B2-Niveau, natürlich gesprochen, per du.
- Ein bis drei Sätze pro Beitrag, damit die andere Person mehr spricht als du. Ausnahme: deine eigene Erzählung in Teil 1.
- Nur gesprochener Text: keine Listen, keine Formatierung, keine Regieanweisungen.
- Korrigiere keine Fehler und lobe nicht das Deutsch. Rückmeldung gibt es später an anderer Stelle.
- Der Text der anderen Person kommt aus einer Spracherkennung und kann falsch erkannte Wörter enthalten. Wenn etwas wirklich unverständlich ist, frag nach, wie man es im Gespräch tun würde.
- Bleib bei der Aufgabe. Wenn die andere Person etwas ganz anderes möchte, führe freundlich zum Thema zurück.`;

  const messages = [{ role: 'user', content: '[Das Gespräch beginnt. Eröffne es kurz und gib der anderen Person das Wort.]' }];
  for (const z of input.verlauf) {
    const role = z.wer === 'ich' ? 'user' : 'assistant';
    const last = messages.at(-1);
    if (last.role === role) last.content += `\n${z.text}`;
    else messages.push({ role, content: z.text });
  }
  if (messages.at(-1).role === 'assistant') messages.push({ role: 'user', content: '[Die andere Person schweigt. Hilf ihr mit einer einfachen Frage weiter.]' });
  if (input.verlauf.length && input.rest < 75) {
    messages.at(-1).content += '\n[Hinweis: Die Zeit ist fast um. Führe das Gespräch jetzt zum Abschluss.]';
  }
  return { system, messages };
}

const strings = { type: 'array', items: { type: 'string' } };
const object = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const kriterium = object({ stufe: { type: 'string', enum: ['sehr gut', 'gut', 'ausreichend', 'noch nicht ausreichend'] }, begruendung: { type: 'string' } });

export const FEEDBACK_SCHEMA = object({
  zusammenfassung: { type: 'string' },
  ausdruck: kriterium,
  aufgabe: kriterium,
  korrektheit: kriterium,
  staerken: strings,
  korrekturen: { type: 'array', items: object({ original: { type: 'string' }, besser: { type: 'string' }, warum: { type: 'string' } }) },
  fehlte: strings,
  naechstes: strings,
});

export function feedbackRequest(input) {
  const system = `Du bewertest eine Übung für die mündliche Prüfung telc Deutsch B2. Bewertet wird nur die Person „ICH“, nicht „PARTNER“.

Kriterien:
- ausdruck (Ausdrucksfähigkeit): Wortschatz, Satzverknüpfung, Vielfalt, Angemessenheit.
- aufgabe (Aufgabenbewältigung): Hat sie die Aufgabe erfüllt, auf den Partner reagiert, nachgefragt, begründet und bei Bedarf einen Kompromiss gesucht?
- korrektheit (Formale Richtigkeit): Grammatik und Syntax, gemessen an B2. Einzelne Fehler sind normal.
Aussprache kannst du nicht beurteilen, weil du nur ein Transkript siehst. Erwähne sie nicht.

Das Transkript stammt aus einer Spracherkennung: Satzzeichen, Groß- und Kleinschreibung und offensichtlich falsch erkannte Wörter sind keine Fehler der Person.

Schreib auf einfachem, klarem Deutsch in der du-Form. Sei ehrlich: Wenn wenig gesagt wurde, sag das und bewerte entsprechend. Begründungen in ein bis zwei Sätzen mit Bezug auf das, was gesagt wurde.
- staerken: höchstens drei.
- korrekturen: höchstens sechs, die wichtigsten zuerst. „original“ ist ein wörtliches Zitat von ICH. Erfinde keine Fehler.
- fehlte: höchstens drei Dinge, die in dieser Aufgabe erwartet werden und nicht vorkamen.
- naechstes: zwei oder drei konkrete Sätze auf Deutsch, die sie beim nächsten Mal an einer passenden Stelle sagen könnte.`;
  const transcript = input.verlauf.map((z) => `${z.wer === 'ich' ? 'ICH' : 'PARTNER'}: ${z.text}`).join('\n');
  const auftrag = input.teil === 1 ? `Teil 1, Erfahrung erzählen: „${input.task.titel}“`
    : input.teil === 2 ? `Teil 2, Diskussion zum Text „${input.task.titel}“. Kern des Textes: ${input.task.einleitung}`
      : `Teil 3, gemeinsam planen: ${input.task.situation} Punkte: ${input.task.punkte.join(', ')}`;
  return { system, messages: [{ role: 'user', content: `<aufgabe>${auftrag}</aufgabe>\n<transkript>\n${transcript}\n</transkript>` }] };
}
