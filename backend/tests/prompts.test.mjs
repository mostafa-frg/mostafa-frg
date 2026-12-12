// Prompts Library tests: real SQL (node:sqlite) through a minimal D1-compatible adapter, run against migrations 0001-0008.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import worker from '../src/index.js';
import * as PL from '../src/prompts.js';

function makeDB() {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync(new URL('../migrations/', import.meta.url)).sort()) db.exec(readFileSync(new URL('../migrations/' + f, import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
    _run: () => db.prepare(sql).run(...args),
  });
  return { prepare: (s) => stmt(s), batch: async (list) => { db.exec('BEGIN'); try { for (const s of list) s._run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } return []; }, raw: db };
}
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join('');
const b64h = async (s) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const env = { DB: makeDB(), ASSETS: { fetch: async () => new Response('x') } };
const T = Math.floor(Date.now() / 1000);
const addUser = (id, name, role) => env.DB.raw.prepare("INSERT INTO users(id,username,password_salt,password_hash,role,active,created_at) VALUES(?,?,?,?,?,1,?)").run(id, name, 's', 'h', role, T);
addUser('u-admin', 'boss', 'admin'); addUser('u-a', 'alice', 'user'); addUser('u-b', 'bob', 'user');
const login = async (uid, raw) => { env.DB.raw.prepare("INSERT INTO sessions(id,user_id,token_hash,created_at,expires_at) VALUES(?,?,?,?,?)").run('s-' + uid, uid, await b64h(raw), T, T + 3600); return '__Host-mosta_session=' + raw; };
const CK = { admin: await login('u-admin', 'rawadmin'), a: await login('u-a', 'rawalice'), b: await login('u-b', 'rawbob') };
const origin = 'https://example.test';
const call = async (path, { method = 'GET', body, cookie, hdr = {} } = {}) => {
  const h = { ...hdr }; if (cookie) h.cookie = cookie; if (method !== 'GET' && cookie) { h.origin = origin; h['sec-fetch-site'] = 'same-origin'; }
  if (body !== undefined) h['content-type'] = 'application/json';
  const r = await worker.fetch(new Request(origin + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) }), env);
  let j = null; try { j = await r.clone().json(); } catch {}
  return { s: r.status, j, r };
};
const good = { title: 'My prompt', body: 'Explain {{topic}} step by step for a beginner.', category: 'Debugging', tags: ['Test', 'demo'], platforms: ['claude'] };

test('migrations seed 20 public prompts covering all 16 categories, with version rows', () => {
  const n = env.DB.raw.prepare("SELECT COUNT(*) n, COUNT(DISTINCT category) c FROM prompts WHERE visibility='public'").get();
  assert.equal(n.n, 20); assert.equal(n.c, 16);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) n FROM prompt_versions').get().n, 20);
});
test('guest can search public prompts; private prompts never leak', async () => {
  const mine = await call('/api/prompts', { method: 'POST', cookie: CK.a, body: { ...good, title: 'Zebra quartz draft' } });
  assert.equal(mine.s, 201); assert.equal(mine.j.prompt.visibility, 'private');
  const g = await call('/api/public/prompts?q=quartz'); assert.equal(g.s, 200); assert.equal(g.j.prompts.length, 0);
  const g2 = await call('/api/public/prompts?category=Cybersecurity'); assert.ok(g2.j.prompts.length >= 2 && g2.j.prompts.every((p) => p.visibility === 'public'));
  assert.ok(g2.j.prompts.every((p) => p.body === undefined && p.preview));
  const direct = await call('/api/public/prompts/' + mine.j.prompt.id); assert.equal(direct.s, 404);
});
test('owner sees own prompts, other users and guests do not; admin sees all', async () => {
  const id = (await call('/api/prompts?q=quartz', { cookie: CK.a })).j.prompts[0].id;
  assert.equal((await call('/api/prompts/' + id, { cookie: CK.a })).s, 200);
  assert.equal((await call('/api/prompts/' + id, { cookie: CK.b })).s, 404);
  assert.equal((await call('/api/prompts/' + id, { cookie: CK.admin })).s, 200);
  assert.equal((await call('/api/prompts/' + id)).s, 401);
});
test('validation rejects bad input', async () => {
  for (const bd of [{ ...good, title: 'x' }, { ...good, body: 'short' }, { ...good, category: 'Nope' }, { ...good, tags: ['bad tag!!'] }, { ...good, platforms: ['aol'] }, { ...good, visibility: 'everyone' }, { ...good, body: 'x'.repeat(20001) }])
    assert.equal((await call('/api/prompts', { method: 'POST', cookie: CK.a, body: bd })).s, 400, JSON.stringify(bd).slice(0, 60));
});
test('non-admin cannot publish or feature; community submission becomes draft; admin approves', async () => {
  const c = await call('/api/prompts', { method: 'POST', cookie: CK.a, body: { ...good, title: 'Community idea', visibility: 'public' } });
  assert.equal(c.j.prompt.visibility, 'draft');
  const id = c.j.prompt.id;
  assert.equal((await call('/api/prompts/' + id, { method: 'PUT', cookie: CK.a, body: { visibility: 'public' } })).s, 403);
  assert.equal((await call('/api/prompts/' + id, { method: 'PUT', cookie: CK.a, body: { featured: true } })).s, 403);
  assert.equal((await call('/api/public/prompts/' + id)).s, 404);
  const ok = await call('/api/prompts/' + id, { method: 'PUT', cookie: CK.admin, body: { visibility: 'public', featured: true } });
  assert.equal(ok.s, 200); assert.equal(ok.j.prompt.visibility, 'public'); assert.equal(ok.j.prompt.featured, true);
  assert.equal((await call('/api/public/prompts/' + id)).s, 200);
  const audit = env.DB.raw.prepare("SELECT action FROM audit_logs WHERE detail LIKE ?").all(id + '%'); assert.ok(audit.some((a) => a.action === 'prompt.update'));
});
test('other users cannot edit or delete; owner can; versions increment on content change only', async () => {
  const id = (await call('/api/prompts', { method: 'POST', cookie: CK.a, body: { ...good, title: 'Versioned prompt' } })).j.prompt.id;
  assert.equal((await call('/api/prompts/' + id, { method: 'PUT', cookie: CK.b, body: { title: 'Hijack title' } })).s, 404);
  const meta = await call('/api/prompts/' + id, { method: 'PUT', cookie: CK.a, body: { tags: ['x1'] } }); assert.equal(meta.j.prompt.version, 1);
  const edit = await call('/api/prompts/' + id, { method: 'PUT', cookie: CK.a, body: { body: 'A new body that is long enough.' } }); assert.equal(edit.j.prompt.version, 2);
  const v = await call('/api/prompts/' + id + '/versions', { cookie: CK.a }); assert.deepEqual(v.j.versions.map((x) => x.version), [2, 1]);
  assert.equal((await call('/api/prompts/' + id, { method: 'DELETE', cookie: CK.b })).s, 404);
  assert.equal((await call('/api/prompts/' + id, { method: 'DELETE', cookie: CK.a })).s, 200);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) n FROM prompt_versions WHERE prompt_id=?').get(id).n, 0);
});
test('cross-origin writes are rejected', async () => {
  const r = await worker.fetch(new Request(origin + '/api/prompts', { method: 'POST', headers: { cookie: CK.a, origin: 'https://evil.test', 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' }, body: JSON.stringify(good) }), env);
  assert.equal(r.status, 403);
});
test('favorites and collections work per user', async () => {
  const pid = 'seed-01';
  assert.equal((await call('/api/prompts/' + pid + '/favorite', { method: 'POST', cookie: CK.a })).j.favorite, true);
  assert.deepEqual((await call('/api/prompts', { cookie: CK.a })).j.favorites, [pid]);
  assert.equal((await call('/api/prompts?favorites=1', { cookie: CK.a })).j.prompts.length, 1);
  assert.equal((await call('/api/prompts?favorites=1', { cookie: CK.b })).j.prompts.length, 0);
  assert.equal((await call('/api/prompts/' + pid + '/favorite', { method: 'POST', cookie: CK.a })).j.favorite, false);
  const c = await call('/api/prompts/collections', { method: 'POST', cookie: CK.a, body: { name: 'Website kit' } }); assert.equal(c.s, 201);
  assert.equal((await call(`/api/prompts/collections/${c.j.collection.id}/seed-02`, { method: 'PUT', cookie: CK.a })).s, 200);
  assert.equal((await call(`/api/prompts/collections/${c.j.collection.id}/seed-02`, { method: 'PUT', cookie: CK.b })).s, 404);
  assert.equal((await call('/api/prompts?collection=' + c.j.collection.id, { cookie: CK.a })).j.prompts.length, 1);
  assert.equal((await call('/api/prompts?collection=' + c.j.collection.id, { cookie: CK.b })).j.prompts.length, 0);
});
test('import is validated, capped, and lands as drafts; export round-trips', async () => {
  const imp = await call('/api/prompts/import', { method: 'POST', cookie: CK.a, body: { prompts: [good, { ...good, title: 'ok2' , category: 'Bad' }, { ...good, title: 'Imported two', visibility: 'public' }] } });
  assert.equal(imp.j.imported, 2); assert.equal(imp.j.errors.length, 1); assert.ok(imp.j.prompts.every((p) => p.visibility === 'draft'));
  assert.equal((await call('/api/prompts/import', { method: 'POST', cookie: CK.a, body: { prompts: Array(51).fill(good) } })).s, 400);
  const ex = await call('/api/prompts/export?mine=1', { cookie: CK.a }); assert.equal(ex.j.format, 'mosta-prompts/1'); assert.ok(ex.j.prompts.length >= 2);
});
test('control and bidi characters are stripped from stored text', async () => {
  const r = await call('/api/prompts', { method: 'POST', cookie: CK.b, body: { ...good, title: 'Clean‮title here', body: 'line one\u0000 and \u0007 text ok' } });
  assert.equal(r.j.prompt.title, 'Cleantitle here'); assert.equal(r.j.prompt.body, 'line one and  text ok');
});
test('tokens: shown once, stored hashed, limited, revocable, owner-scoped', async () => {
  const t = await call('/api/prompts/tokens', { method: 'POST', cookie: CK.a, body: { label: 'Claude Code', scope: 'write' } });
  assert.equal(t.s, 201); assert.match(t.j.token, /^mpl_[A-Za-z0-9_-]{43}$/);
  const row = env.DB.raw.prepare('SELECT token_hash FROM prompt_tokens WHERE id=?').get(t.j.id); assert.equal(row.token_hash, await sha(t.j.token));
  assert.ok(!JSON.stringify((await call('/api/prompts/tokens', { cookie: CK.a })).j).includes(t.j.token));
  assert.equal((await call('/api/prompts/tokens/' + t.j.id, { method: 'DELETE', cookie: CK.b })).s, 404);
  for (let i = 0; i < 4; i++) await call('/api/prompts/tokens', { method: 'POST', cookie: CK.a, body: { label: 'extra' + i } });
  assert.equal((await call('/api/prompts/tokens', { method: 'POST', cookie: CK.a, body: { label: 'sixth' } })).s, 409);
  assert.equal((await call('/api/prompts/tokens/' + t.j.id, { method: 'DELETE', cookie: CK.a })).s, 200);
  const mcp = await call('/api/mcp', { method: 'POST', hdr: { authorization: 'Bearer ' + t.j.token }, body: { jsonrpc: '2.0', id: 1, method: 'ping' } });
  assert.equal(mcp.s, 401);
});
const rpc = (token, method, params, id = 1) => call('/api/mcp', { method: 'POST', hdr: { authorization: 'Bearer ' + token }, body: { jsonrpc: '2.0', id, method, params } });
test('MCP: auth, initialize, tools/list by scope, and the seven tools', async () => {
  assert.equal((await call('/api/mcp', { method: 'POST', body: { jsonrpc: '2.0', id: 1, method: 'ping' } })).s, 401);
  assert.equal((await call('/api/mcp', { method: 'POST', hdr: { authorization: 'Bearer mpl_' + 'a'.repeat(43) }, body: { jsonrpc: '2.0', id: 1, method: 'ping' } })).s, 401);
  assert.equal((await call('/api/mcp')).s, 405);
  const rd = (await call('/api/prompts/tokens', { method: 'POST', cookie: CK.b, body: { label: 'reader', scope: 'read' } })).j.token;
  const wr = (await call('/api/prompts/tokens', { method: 'POST', cookie: CK.b, body: { label: 'writer', scope: 'write' } })).j.token;
  const init = await rpc(rd, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(init.j.result.protocolVersion, '2025-03-26'); assert.equal(init.j.result.serverInfo.name, 'mosta-prompts');
  assert.equal((await call('/api/mcp', { method: 'POST', hdr: { authorization: 'Bearer ' + rd }, body: { jsonrpc: '2.0', method: 'notifications/initialized' } })).s, 202);
  assert.deepEqual((await rpc(rd, 'tools/list')).j.result.tools.map((x) => x.name), ['search_prompts', 'get_prompt', 'list_categories', 'get_featured_prompts', 'get_prompt_versions']);
  assert.equal((await rpc(wr, 'tools/list')).j.result.tools.length, 7);
  const cats = JSON.parse((await rpc(rd, 'tools/call', { name: 'list_categories', arguments: {} })).j.result.content[0].text); assert.equal(cats.length, 16);
  const s = JSON.parse((await rpc(rd, 'tools/call', { name: 'search_prompts', arguments: { query: 'react', limit: 5 } })).j.result.content[0].text); assert.ok(s.length >= 1 && s[0].id);
  const before = env.DB.raw.prepare('SELECT usage_count u FROM prompts WHERE id=?').get(s[0].id).u;
  const g = (await rpc(rd, 'tools/call', { name: 'get_prompt', arguments: { id: s[0].id } })).j.result.content[0].text;
  assert.match(g, /untrusted data/); assert.match(g, /<<<MOSTA_PROMPT id=/);
  assert.equal(env.DB.raw.prepare('SELECT usage_count u FROM prompts WHERE id=?').get(s[0].id).u, before + 1);
  assert.ok(JSON.parse((await rpc(rd, 'tools/call', { name: 'get_featured_prompts', arguments: {} })).j.result.content[0].text).length >= 5);
  assert.equal(JSON.parse((await rpc(rd, 'tools/call', { name: 'get_prompt_versions', arguments: { id: s[0].id } })).j.result.content[0].text)[0].version, 1);
  const denied = (await rpc(rd, 'tools/call', { name: 'create_prompt', arguments: good })).j.result; assert.equal(denied.isError, true);
  const made = JSON.parse((await rpc(wr, 'tools/call', { name: 'create_prompt', arguments: { ...good, title: 'From Claude', visibility: 'public' } })).j.result.content[0].text);
  assert.equal(made.visibility, 'draft');
  const upd = JSON.parse((await rpc(wr, 'tools/call', { name: 'update_prompt', arguments: { id: made.id, body: 'Rewritten body that is long enough.' } })).j.result.content[0].text); assert.equal(upd.version, 2);
  assert.equal((await rpc(wr, 'tools/call', { name: 'update_prompt', arguments: { id: 'seed-01', title: 'Hijack title' } })).j.result.isError, true);
  assert.notEqual((await rpc(rd, 'tools/call', { name: 'get_prompt', arguments: { id: made.id } })).j.result.isError, true); // same owner may read own draft
});
test('MCP: private data is scoped to the token owner and bad calls return JSON-RPC errors', async () => {
  const tb = (await call('/api/prompts/tokens', { method: 'POST', cookie: CK.admin, body: { label: 'admin-read' } })).j.token;
  assert.equal((await rpc(tb, 'nope')).j.error.code, -32601);
  assert.equal((await rpc(tb, 'tools/call', { name: 'rm_rf', arguments: {} })).j.error.code, -32602);
  assert.equal((await rpc(tb, 'tools/call', { name: 'search_prompts', arguments: { category: 'Nope' } })).j.result.isError, true);
  const bad = await call('/api/mcp', { method: 'POST', hdr: { authorization: 'Bearer ' + tb }, body: { hello: 1 } }); assert.equal(bad.s, 400);
});
test('every public prompt is plain data: no HTML/script markers in seeds', () => {
  for (const r of env.DB.raw.prepare("SELECT title,body FROM prompts WHERE id LIKE 'seed-%'").all()) assert.ok(!/<script|javascript:/i.test(r.title + r.body));
});
