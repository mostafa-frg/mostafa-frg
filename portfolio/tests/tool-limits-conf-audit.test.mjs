// limits-conf-audit. Ground truth: limits.conf(5), fetched 2026-12-07 via
// https://www.man7.org/linux/man-pages/man5/limits.conf.5.html.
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
  assert.throws(() => run('limits-conf-audit', { text: '' }), /Paste limits.conf/);
  assert.throws(() => run('limits-conf-audit', { text: '# just a comment\n' }), /Paste limits.conf/);
});

test('parses domain type item value lines and ignores comments', () => {
  const out = run('limits-conf-audit', { text: '# comment\n*\tsoft\tcore\t1024\n@wheel\thard\tnofile\t4096\n' });
  assert.equal(line(out, 'Lines reviewed'), '2');
  assert.equal(line(out, 'Findings'), '0');
});

test('a bare "-" type with no item/value is HIGH: no limits enforced', () => {
  const out = run('limits-conf-audit', { text: 'baduser\t-' });
  assert.ok(findings(out).some(x => x.startsWith('HIGH baduser -:')));
  assert.equal(line(out, 'Lines reviewed'), '1');
});

test('a "-" type WITH item and value is a normal line, not the no-limits warning', () => {
  const out = run('limits-conf-audit', { text: '*\t-\tcore\t0' });
  assert.ok(!findings(out).some(x => x.includes('no limits are enforced')));
});

test('unlimited/infinity/-1 on a supporting item (hard or soft) is MEDIUM', () => {
  for (const value of ['unlimited', 'infinity', '-1']) {
    const out = run('limits-conf-audit', { text: '*\thard\tnproc\t' + value });
    assert.ok(findings(out).some(x => x.startsWith('MEDIUM * hard nproc ' + value + ':')), value);
  }
  const soft = run('limits-conf-audit', { text: '@wheel\tsoft\tnproc\tunlimited' });
  assert.ok(findings(soft).some(x => x.startsWith('MEDIUM @wheel soft nproc unlimited:')));
});

test('unlimited nofile gets the nr_open cross-reference note', () => {
  const out = run('limits-conf-audit', { text: '*\thard\tnofile\tunlimited' });
  assert.ok(findings(out).some(x => x.includes('nofile unlimited') && x.includes('/proc/sys/fs/nr_open')));
});

test('a bounded numeric value is clean (not unlimited)', () => {
  const out = run('limits-conf-audit', { text: '*\thard\tnofile\t4096' });
  assert.equal(line(out, 'Findings'), '0');
});

test('unlimited/infinity/-1 on priority, nice or nonewprivs is HIGH (not supported for these items)', () => {
  for (const item of ['priority', 'nice', 'nonewprivs']) {
    const out = run('limits-conf-audit', { text: '*\thard\t' + item + '\tunlimited' });
    assert.ok(findings(out).some(x => x.startsWith('HIGH * hard ' + item + ' unlimited:') && x.includes('does not support')), item);
  }
});

test('nice outside -20..19 is HIGH; values inside the range are clean', () => {
  assert.ok(findings(run('limits-conf-audit', { text: '*\thard\tnice\t25' }))
    .some(x => x.startsWith('HIGH * hard nice 25:')));
  assert.ok(findings(run('limits-conf-audit', { text: '*\thard\tnice\t-25' }))
    .some(x => x.startsWith('HIGH * hard nice -25:')));
  assert.equal(line(run('limits-conf-audit', { text: '*\thard\tnice\t-20' }), 'Findings'), '0');
  assert.equal(line(run('limits-conf-audit', { text: '*\thard\tnice\t19' }), 'Findings'), '0');
});

test('nonewprivs must be 0 or 1; anything else is HIGH', () => {
  assert.ok(findings(run('limits-conf-audit', { text: 'root\tsoft\tnonewprivs\t2' }))
    .some(x => x.startsWith('HIGH root soft nonewprivs 2:')));
  assert.equal(line(run('limits-conf-audit', { text: 'root\tsoft\tnonewprivs\t0' }), 'Findings'), '0');
  assert.equal(line(run('limits-conf-audit', { text: 'root\tsoft\tnonewprivs\t1' }), 'Findings'), '0');
});

test('core/nofile/nproc = 0 gets an honest INFO note, not a pass/fail verdict', () => {
  for (const item of ['core', 'nofile', 'nproc']) {
    const out = run('limits-conf-audit', { text: '*\thard\t' + item + '\t0' });
    assert.ok(findings(out).some(x => x.startsWith('INFO * hard ' + item + ' 0:') && x.includes('does not define')), item);
  }
});

test('maxlogins/maxsyslogins always adds the uid=0 exemption note exactly once, regardless of how many such lines appear', () => {
  const out = run('limits-conf-audit', { text: '*\thard\tmaxlogins\t10\n@wheel\thard\tmaxsyslogins\t5' });
  const f = findings(out);
  assert.equal(f.filter(x => x.includes('uid=0')).length, 1);
});

test('no maxlogins/maxsyslogins line means no uid=0 note', () => {
  const out = run('limits-conf-audit', { text: '*\thard\tnofile\t4096' });
  assert.ok(!findings(out).some(x => x.includes('uid=0')));
});

test('a fully-conservative limits.conf snapshot produces zero findings', () => {
  const out = run('limits-conf-audit', { text: [
    '*\tsoft\tcore\t1024',
    '*\thard\tcore\t2048',
    '*\tsoft\tnofile\t4096',
    '*\thard\tnofile\t8192',
    '*\thard\tnproc\t512',
    '*\thard\tnice\t0',
    'root\tsoft\tnonewprivs\t1',
  ].join('\n') });
  assert.equal(line(out, 'Findings'), '0');
});

test('a malformed line with fewer than the required fields is silently skipped, not crashed on', () => {
  const out = run('limits-conf-audit', { text: '*\thard\n*\thard\tnofile\t4096' });
  assert.equal(line(out, 'Lines reviewed'), '2');
  assert.equal(line(out, 'Findings'), '0');
});
