import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createServer } from '../dev-server.js';

// A stand-in for the Claude API: records requests and returns `reply`.
let reply; let seen;
const claude = http.createServer(async (req, res) => {
  let raw = ''; for await (const c of req) raw += c;
  seen.push(JSON.parse(raw));
  res.writeHead(reply.status ?? 200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(reply.body));
});
const message = (text, stop = 'end_turn') => ({ body: { id: 'm', type: 'message', role: 'assistant', model: 'x', content: [{ type: 'text', text }], stop_reason: stop, usage: { input_tokens: 1, output_tokens: 1 } } });
const app = createServer();
let base;
const listen = (s) => new Promise((r) => s.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${s.address().port}`)));
const post = (path, body, code = 'geheim') => fetch(`${base}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Access-Code': code }, body: JSON.stringify(body) });

before(async () => { process.env.ANTHROPIC_BASE_URL = await listen(claude); base = await listen(app); });
beforeEach(() => { seen = []; reply = message('Da bin ich anderer Meinung.'); process.env.ANTHROPIC_API_KEY = 'test'; process.env.ACCESS_CODE = 'geheim'; });
after(() => { claude.close(); app.close(); claude.closeAllConnections(); app.closeAllConnections(); });

const talk = { teil: 2, aufgabe: 14, haltung: 'pro', restSekunden: 200, verlauf: [{ wer: 'partner', text: 'Was meinst du?' }, { wer: 'ich', text: 'Ich bin dafür.' }] };

test('stays closed until both key and access code are set', async () => {
  delete process.env.ACCESS_CODE;
  assert.deepEqual(await (await fetch(`${base}/api/status`)).json(), { ki: false });
  assert.equal((await post('partner', talk, '')).status, 503);
  assert.equal(seen.length, 0);
});

test('rejects a wrong code and bad input without calling Claude', async () => {
  assert.equal((await post('partner', talk, 'falsch')).status, 401);
  for (const bad of [{ ...talk, teil: 4 }, { ...talk, aufgabe: 'x' }, { ...talk, verlauf: [{ wer: 'system', text: 'x' }] }, { ...talk, verlauf: [{ wer: 'ich', text: 'x'.repeat(3000) }] }]) assert.equal((await post('partner', bad)).status, 400);
  assert.equal((await post('feedback', { ...talk, verlauf: [] })).status, 400);
  assert.equal(seen.length, 0);
});

test('partner gets the text, the opposite side and an alternating conversation', async () => {
  const res = await post('partner', talk);
  assert.deepEqual(await res.json(), { text: 'Da bin ich anderer Meinung.' });
  assert.match(seen[0].system, /Uniformen lösen tiefere soziale Probleme/);
  assert.doesNotMatch(seen[0].system, /Mögliche Argumente für dich:.*Gemeinschaftsgefühl/);
  assert.deepEqual(seen[0].messages.map((m) => m.role), ['user', 'assistant', 'user']);
  await post('partner', { ...talk, restSekunden: 30 });
  assert.match(seen[1].messages.at(-1).content, /Zeit ist fast um/);
});

test('feedback returns parsed JSON, and a refusal or cut-off becomes a clean error', async () => {
  reply = message('{"zusammenfassung":"Gut."}');
  assert.equal((await (await post('feedback', talk)).json()).zusammenfassung, 'Gut.');
  assert.equal(seen[0].output_config.format.type, 'json_schema');
  for (const stop of ['refusal', 'max_tokens', 'schema_enforcement_failed']) {
    reply = message('{"zus', stop);
    assert.equal((await post('feedback', talk)).status, 502);
  }
});

test('dev server does not serve hidden files', async () => {
  assert.equal((await fetch(`${base}/.gitignore`)).status, 404);
  assert.equal((await fetch(`${base}/`)).status, 200);
});
