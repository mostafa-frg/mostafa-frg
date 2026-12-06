// auditd-rules-audit. Ground truth: auditctl(8) on man7.org (fetched 2026-12-05).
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
const R = (text) => run('auditd-rules-audit', { text });
test('rejects input without audit rules', () => {
  assert.throws(() => R(''), /Paste auditctl/);
  assert.throws(() => R('# nothing\nhello world'), /Paste auditctl/);
});
test('default sample has no findings', () => {
  assert.match(R('-D\n-b 8192\n-f 1\n-w /etc/passwd -p wa -k identity\n-a always,exit -F arch=b64 -S execve -k exec\n-e 2'), /Findings: 0/);
});
test('-e 2 must be last; absent -e, -f, -b only produce INFO notes', () => {
  assert.match(R('-e 2\n-w /etc/passwd -p wa'), /MEDIUM line 1: -e 2 is not the last command/);
  const o = R('-w /etc/passwd -p wa');
  assert.match(o, /Findings: 0/); assert.match(o, /INFO: no -e line/); assert.match(o, /no -f line/); assert.match(o, /no -b line/);
  assert.match(R('-e 1\n-w /a -p r'), /Findings: 0/);
});
test('flags -f 0, invalid flag values and low backlog', () => {
  assert.match(R('-f 0\n-w /a -p r'), /MEDIUM line 1: -f 0 is silent/);
  assert.match(R('-f 3\n-w /a -p r'), /HIGH line 1: -f takes/);
  assert.match(R('-e 5\n-w /a -p r'), /HIGH line 1: -e takes/);
  assert.match(R('-b 32\n-w /a -p r'), /LOW line 1: backlog 32/);
  assert.match(R('-b 64\n-w /a -p r'), /Findings: 0/);
  assert.match(R('-b lots\n-w /a -p r'), /HIGH line 1: -b needs a number/);
});
test('checks -a syntax and arch-before--S ordering', () => {
  assert.match(R('-a always exit -S execve'), /HIGH line 1: expected action,list/);
  assert.match(R('-a exit,always -F arch=b64 -S open'), /Findings: 0/);
  assert.match(R('-a always,exit -S open -F arch=b64'), /MEDIUM line 1: -F arch comes after -S/);
  assert.match(R('-a always,exit -S open'), /Findings: 0/);
});
test('validates watch permission letters', () => {
  assert.match(R('-w /etc/shadow -p rwxa'), /Findings: 0/);
  assert.match(R('-w /etc/shadow -p z'), /HIGH line 1: -p permissions/);
});
test('ignores comments and blank lines but keeps real line numbers', () => {
  const o = R('# c\n\n  -f 0 # why');
  assert.match(o, /line 3: -f 0/);
});
