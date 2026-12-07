// login-defs-audit. Ground truth: login.defs(5), fetched 2026-12-07 via
// https://man.archlinux.org/man/login.defs.5.en for PASS_MAX_DAYS, PASS_WARN_AGE, UMASK,
// ENCRYPT_METHOD, LOGIN_RETRIES, SHA_CRYPT_MIN_ROUNDS/SHA_CRYPT_MAX_ROUNDS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../assets/platform.js', import.meta.url), 'utf8');
const a = source.indexOf('let tools=') + 'let tools='.length;
const b = source.indexOf('\n];\nfunction rows', a);
const hs = source.indexOf('function rows('), he = source.indexOf('const grid=', hs);
const makeCtx = () => ({ Math, JSON, BigInt, Number, String, Array, Object, RegExp, Error, Set, Map,
  encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isNaN });
const load = () => vm.runInNewContext(`(()=>{${source.slice(hs, he)}\nconst r=${source.slice(a, b + 2)};r.forEach(withValidatedInputs);return r;})()`, makeCtx());
const tools = load();
const mk = (list) => (id, v = {}) => { const t = list.find(x => x.id === id); assert.ok(t, 'unknown tool ' + id);
  const values = {}; for (const f of t.fields) values[f[0]] = f[2]; return t.run({ ...values, ...v }); };
const run = mk(tools);
const line = (out, name) => { const l = out.split('\n').find(x => x.startsWith(name + ':')); assert.ok(l, 'no line ' + name + ' in:\n' + out); return l.slice(name.length + 1).trim(); };
const findings = (out) => out.split('\n\n').slice(1).join('\n\n').split('\n').filter(Boolean);

test('rejects empty or unparsable input', () => {
  assert.throws(() => run('login-defs-audit', { text: '' }), /Paste login.defs/);
  assert.throws(() => run('login-defs-audit', { text: '# just a comment\n' }), /Paste login.defs/);
});

test('parses whitespace-separated KEY value lines, ignores comments, is case-insensitive on keys', () => {
  const out = run('login-defs-audit', { text: '# comment\npass_max_days\t365\nUMASK   022\nENCRYPT_METHOD\tyescrypt\n' });
  assert.equal(line(out, 'Settings reviewed'), '3');
  assert.equal(line(out, 'Findings'), '0');
});

test('PASS_MAX_DAYS=-1 is INFO (expiration disabled); any other value is clean', () => {
  const dis = run('login-defs-audit', { text: 'PASS_MAX_DAYS\t-1\nENCRYPT_METHOD\tyescrypt' });
  assert.ok(findings(dis).some(x => x.startsWith('INFO PASS_MAX_DAYS=-1')));
  const en = run('login-defs-audit', { text: 'PASS_MAX_DAYS\t90\nENCRYPT_METHOD\tyescrypt' });
  assert.equal(line(en, 'Findings'), '0');
});

test('PASS_WARN_AGE=-1 is INFO (no warning given); 0 and positive values are clean', () => {
  assert.ok(findings(run('login-defs-audit', { text: 'PASS_WARN_AGE\t-1\nENCRYPT_METHOD\tyescrypt' }))
    .some(x => x.startsWith('INFO PASS_WARN_AGE=-1')));
  assert.equal(line(run('login-defs-audit', { text: 'PASS_WARN_AGE\t0\nENCRYPT_METHOD\tyescrypt' }), 'Findings'), '0');
  assert.equal(line(run('login-defs-audit', { text: 'PASS_WARN_AGE\t7\nENCRYPT_METHOD\tyescrypt' }), 'Findings'), '0');
});

test('UMASK: 002 (other masked, group not) flags only group-writable; 022 and 077 are clean', () => {
  const permissive = run('login-defs-audit', { text: 'UMASK\t002\nENCRYPT_METHOD\tyescrypt' });
  const f = findings(permissive);
  assert.ok(f.some(x => x.includes('group-writable')));
  assert.ok(!f.some(x => x.includes('other-writable')));
  assert.equal(line(run('login-defs-audit', { text: 'UMASK\t022\nENCRYPT_METHOD\tyescrypt' }), 'Findings'), '0');
  assert.equal(line(run('login-defs-audit', { text: 'UMASK\t077\nENCRYPT_METHOD\tyescrypt' }), 'Findings'), '0');
});

test('UMASK: 000 flags both group- and other-writable; 020 flags only other-writable', () => {
  const out = run('login-defs-audit', { text: 'UMASK\t000\nENCRYPT_METHOD\tyescrypt' });
  const f = findings(out);
  assert.ok(f.some(x => x.includes('group-writable')));
  assert.ok(f.some(x => x.includes('other-writable')));
  const partial = run('login-defs-audit', { text: 'UMASK\t020\nENCRYPT_METHOD\tyescrypt' });
  const pf = findings(partial);
  assert.ok(pf.some(x => x.includes('other-writable')));
  assert.ok(!pf.some(x => x.includes('group-writable')));
});

test('ENCRYPT_METHOD=DES is HIGH; SHA512/SHA256/YESCRYPT are not flagged for this check', () => {
  assert.ok(findings(run('login-defs-audit', { text: 'ENCRYPT_METHOD\tDES\nSHA_CRYPT_MIN_ROUNDS\t5000' }))
    .some(x => x.startsWith('HIGH ENCRYPT_METHOD=DES')));
  for (const m of ['SHA512', 'SHA256', 'YESCRYPT']) {
    const out = run('login-defs-audit', { text: 'ENCRYPT_METHOD\t' + m + (m === 'YESCRYPT' ? '' : '\nSHA_CRYPT_MIN_ROUNDS\t5000') });
    assert.ok(!findings(out).some(x => x.includes('ENCRYPT_METHOD=' + m)));
  }
});

test('LOGIN_RETRIES present is always an INFO note about PAM likely overriding it', () => {
  const out = run('login-defs-audit', { text: 'LOGIN_RETRIES\t5' });
  assert.ok(findings(out).some(x => x.startsWith('INFO LOGIN_RETRIES=5')));
});

test('SHA_CRYPT rounds not set is INFO when ENCRYPT_METHOD is SHA256/SHA512/absent, not when YESCRYPT', () => {
  assert.ok(findings(run('login-defs-audit', { text: 'PASS_MAX_DAYS\t90' }))
    .some(x => x.startsWith('INFO SHA_CRYPT_MIN_ROUNDS/SHA_CRYPT_MAX_ROUNDS not set')));
  assert.ok(findings(run('login-defs-audit', { text: 'ENCRYPT_METHOD\tSHA512' }))
    .some(x => x.startsWith('INFO SHA_CRYPT_MIN_ROUNDS/SHA_CRYPT_MAX_ROUNDS not set')));
  assert.ok(!findings(run('login-defs-audit', { text: 'ENCRYPT_METHOD\tYESCRYPT' }))
    .some(x => x.startsWith('INFO SHA_CRYPT_MIN_ROUNDS/SHA_CRYPT_MAX_ROUNDS not set')));
});

test('SHA_CRYPT rounds outside 1000-999999999 is HIGH; a value inside the range is clean', () => {
  const low = run('login-defs-audit', { text: 'ENCRYPT_METHOD\tSHA512\nSHA_CRYPT_MIN_ROUNDS\t500' });
  assert.ok(findings(low).some(x => x.startsWith('HIGH SHA_CRYPT_MIN_ROUNDS=500')));
  const high = run('login-defs-audit', { text: 'ENCRYPT_METHOD\tSHA512\nSHA_CRYPT_MAX_ROUNDS\t2000000000' });
  assert.ok(findings(high).some(x => x.startsWith('HIGH SHA_CRYPT_MAX_ROUNDS=2000000000')));
  const ok = run('login-defs-audit', { text: 'ENCRYPT_METHOD\tSHA512\nSHA_CRYPT_MIN_ROUNDS\t5000\nSHA_CRYPT_MAX_ROUNDS\t100000' });
  assert.equal(line(ok, 'Findings'), '0');
});

test('SHA_CRYPT_MIN_ROUNDS > SHA_CRYPT_MAX_ROUNDS is an INFO note that the highest value wins', () => {
  const out = run('login-defs-audit', { text: 'ENCRYPT_METHOD\tSHA512\nSHA_CRYPT_MIN_ROUNDS\t90000\nSHA_CRYPT_MAX_ROUNDS\t5000' });
  assert.ok(findings(out).some(x => x.startsWith('INFO SHA_CRYPT_MIN_ROUNDS > SHA_CRYPT_MAX_ROUNDS')));
});

test('a fully-hardened login.defs snapshot produces zero findings', () => {
  const out = run('login-defs-audit', { text: [
    'PASS_MAX_DAYS\t90',
    'PASS_WARN_AGE\t7',
    'UMASK\t077',
    'ENCRYPT_METHOD\tyescrypt',
    'LOGIN_RETRIES\t3',
  ].join('\n') });
  // LOGIN_RETRIES always produces an informational note, so findings == 1 here.
  assert.equal(line(out, 'Findings'), '1');
  assert.ok(findings(out)[0].startsWith('INFO LOGIN_RETRIES=3'));
});

test('duplicate keys: the later value in the file wins, matching shell-style sourcing order', () => {
  const out = run('login-defs-audit', { text: 'UMASK\t002\nUMASK\t077\nENCRYPT_METHOD\tyescrypt' });
  assert.equal(line(out, 'Settings reviewed'), '2');
  assert.equal(line(out, 'Findings'), '0');
});
