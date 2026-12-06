// pam-config-audit. Ground truth: pam_unix(8) and pam_faillock(8) on man7.org (fetched 2026-12-06).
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
const R = (text) => run('pam-config-audit', { text });
test('rejects input without PAM rules', () => {
  assert.throws(() => R(''), /Paste PAM/);
  assert.throws(() => R('# only a comment\n@include common-auth'), /Paste PAM/);
});
test('flags nullok on auth but not on password lines; strong hash not flagged', () => {
  assert.match(R('auth required pam_unix.so nullok'), /MEDIUM line 1: .*nullok/);
  assert.match(R('password required pam_unix.so nullok sha512'), /Findings: 0/);
  assert.match(R('auth required pam_unix.so'), /Findings: 0/);
});
test('flags weak pam_unix hash options (md5, bigcrypt) but accepts sha512 and yescrypt', () => {
  assert.match(R('password required pam_unix.so md5 shadow'), /HIGH line 1: .*md5/);
  assert.match(R('password required pam_unix.so bigcrypt'), /HIGH .*bigcrypt/);
  assert.match(R('password required pam_unix.so yescrypt'), /Findings: 0/);
  assert.match(R('password required pam_unix.so sha512'), /Findings: 0/);
});
test('reports an INFO note (not a finding) when no hash option is given', () => {
  const o = R('password required pam_unix.so shadow');
  assert.match(o, /Findings: 0/); assert.match(o, /INFO line 1: .*ENCRYPT_METHOD/);
});
test('flags sufficient pam_permit and a leading required pam_permit, not Debian-style trailing permit', () => {
  assert.match(R('auth sufficient pam_permit.so\nauth required pam_unix.so'), /HIGH line 1: .*sufficient/);
  assert.match(R('auth required pam_permit.so'), /HIGH line 1: .*first auth module/);
  assert.match(R('auth [success=1 default=ignore] pam_unix.so\nauth requisite pam_deny.so\nauth required pam_permit.so'), /Findings: 0/);
});
test('checks pam_faillock placement against pam_unix', () => {
  const good = 'auth required pam_faillock.so preauth\nauth [success=1 default=ignore] pam_unix.so\nauth [default=die] pam_faillock.so authfail';
  assert.match(R(good), /Findings: 0/);
  assert.match(R('auth [success=1] pam_unix.so\nauth required pam_faillock.so preauth\nauth [default=die] pam_faillock.so authfail'), /line 2: preauth comes after pam_unix/);
  assert.match(R('auth required pam_faillock.so preauth\nauth [default=die] pam_faillock.so authfail\nauth required pam_unix.so'), /line 2: authfail comes before pam_unix/);
  assert.match(R('auth required pam_faillock.so preauth\nauth required pam_unix.so'), /no authfail line/);
  assert.match(R('auth required pam_unix.so'), /no pam_faillock in the auth stack/);
});
test('parses comments, continuations, full module paths, leading dash and ignores @include', () => {
  const o = R('# c\n@include common-auth\n-auth required /lib/security/pam_unix.so \\\n   nullok # x');
  assert.match(o, /Rule lines parsed: 1/); assert.match(o, /nullok/);
});

test('reads faillock.conf(5) options given on the pam_faillock line', () => {
  const base = 'auth required pam_faillock.so preauth ';
  const tail = '\nauth [success=1] pam_unix.so\nauth [default=die] pam_faillock.so authfail';
  assert.match(R(base + 'unlock_time=0' + tail), /MEDIUM line 1: unlock_time=0 .*never re-enabled/);
  assert.match(R(base + 'unlock_time=600 deny=3' + tail), /Findings: 0/);
  const o = R(base + 'deny=0' + tail);
  assert.match(o, /Findings: 0/); assert.match(o, /INFO line 1: deny=0 is not described/);
});
