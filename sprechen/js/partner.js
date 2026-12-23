// Scripted partner: works offline and without an API key. It can't understand what is said,
// so its lines are chosen to stay sensible whatever the answer was.
const VERTEIDIGEN = ['Da bin ich mir nicht so sicher.', 'Das verstehe ich, aber ich sehe auch die andere Seite.', 'Ehrlich gesagt bin ich da skeptisch.', 'Das ist ein Argument. Trotzdem gibt es etwas, das dagegen spricht.'];
const ZURUECK = ['Was sagst du dazu?', 'Wie würdest du darauf antworten?', 'Findest du das nicht wichtig?', 'Hast du dafür ein Gegenargument?'];

// Some arguments are written as "dass …", ready to follow "Ein Pluspunkt ist, …".
const satz = (argument) => (argument.startsWith('dass ') ? `Man sollte bedenken, ${argument}` : argument);

export function script(teil, task, haltung, zufall = Math.random) {
  const pick = (list, not) => { const rest = list.filter((x) => x !== not); return rest[Math.floor(zufall() * rest.length)]; };
  if (teil === 1) {
    const f1 = pick(task.fragen);
    return [
      'Fang du gern an. Wovon möchtest du erzählen?',
      `Danke, das war interessant. ${f1}`,
      `Aha. Noch eine Frage: ${pick(task.fragen, f1)}`,
      `Danke dir. Jetzt erzähle ich. ${task.partner} Hast du Fragen an mich?`,
      'Gute Frage. Es war nicht immer einfach, aber ich würde es jederzeit wieder so machen. Möchtest du noch etwas wissen?',
      'Ja, das kann man so sagen. Vielen Dank für deine Fragen und für das Gespräch.',
    ];
  }
  if (teil === 2) {
    const [a, b] = haltung === 'pro' ? task.contra : task.pro;
    const v = pick(VERTEIDIGEN);
    const z = pick(ZURUECK);
    return [
      'Wir haben ja beide den Text gelesen. Worum geht es deiner Meinung nach, und was hältst du davon?',
      `${v} ${satz(a)} ${z}`,
      `${pick(VERTEIDIGEN, v)} ${satz(b)} ${pick(ZURUECK, z)}`,
      'Mich würde interessieren, wie das in deinem Heimatland ist. Hast du selbst Erfahrungen damit gemacht?',
      'Wir sind uns nicht in allem einig. Welche Lösung wäre denn für uns beide akzeptabel?',
      'Damit kann ich gut leben. Danke für die Diskussion, ich habe ein paar neue Argumente gehört.',
    ];
  }
  return ['Schön, dass wir das zusammen planen. Hast du schon eine erste Idee?', ...task.partner, 'Sehr gut, dann haben wir einen Plan. Danke, das hat gut geklappt.'];
}

export async function askAI(path, code, payload) {
  let res;
  try {
    res = await fetch(`../api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Access-Code': code }, body: JSON.stringify(payload) });
  } catch { throw new Error('Keine Verbindung zum Server.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.fehler ?? 'Der KI-Partner antwortet gerade nicht.');
  return data;
}

export async function aiAvailable() {
  try { const res = await fetch('../api/status'); return res.ok && (await res.json()).ki === true; } catch { return false; }
}
