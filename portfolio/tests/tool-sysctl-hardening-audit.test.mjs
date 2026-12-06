// sysctl-hardening-audit. Ground truth: kernel.org Documentation/networking/ip-sysctl.rst
// (fetched 2026-12-05 via https://docs.kernel.org/6.8/_sources/networking/ip-sysctl.rst.txt) for
// rp_filter, accept_source_route, accept_redirects, secure_redirects, send_redirects, log_martians,
// icmp_echo_ignore_broadcasts, tcp_syncookies, net.ipv6.conf.*.accept_ra; and
// https://docs.kernel.org/5.10/admin-guide/sysctl/kernel.html for randomize_va_space, kptr_restrict,
// dmesg_restrict. fs.suid_dumpable and kernel.sysrq are only thinly documented on the pages fetched;
// the tool prints a caveat for sysrq values outside 0/1 rather than claiming a precise bitmask meaning.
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
  assert.throws(() => run('sysctl-hardening-audit', { text: '' }), /Paste sysctl/);
  assert.throws(() => run('sysctl-hardening-audit', { text: '# just a comment\n; another' }), /Paste sysctl/);
});

test('parses sysctl -a style (spaced =) and sysctl.conf style (no spaces), ignoring comments', () => {
  const out = run('sysctl-hardening-audit', { text: '# comment\nnet.ipv4.tcp_syncookies = 1\n; also a comment\nkernel.randomize_va_space=2\n\n' });
  assert.equal(line(out, 'Settings reviewed'), '2');
  assert.equal(line(out, 'Findings'), '0');
});

test('flags rp_filter=0 as HIGH and rp_filter=2 as MEDIUM, per-interface, leaves rp_filter=1 unflagged', () => {
  const out = run('sysctl-hardening-audit', { text:
    'net.ipv4.conf.all.rp_filter = 0\nnet.ipv4.conf.eth0.rp_filter = 2\nnet.ipv4.conf.default.rp_filter = 1' });
  const f = findings(out);
  assert.ok(f.some(x => x.startsWith('HIGH net.ipv4.conf.all.rp_filter=0')));
  assert.ok(f.some(x => x.startsWith('MEDIUM net.ipv4.conf.eth0.rp_filter=2')));
  assert.ok(!f.some(x => x.includes('default.rp_filter')));
  assert.equal(line(out, 'Findings'), '2');
});

test('flags accept_source_route=1 on both ipv4 and ipv6 interfaces as HIGH', () => {
  const out = run('sysctl-hardening-audit', { text:
    'net.ipv4.conf.all.accept_source_route = 1\nnet.ipv6.conf.eth0.accept_source_route = 1\nnet.ipv4.conf.lo.accept_source_route = 0' });
  const f = findings(out);
  assert.ok(f.some(x => x.startsWith('HIGH net.ipv4.conf.all.accept_source_route=1')));
  assert.ok(f.some(x => x.startsWith('HIGH net.ipv6.conf.eth0.accept_source_route=1')));
  assert.equal(line(out, 'Findings'), '2');
});

test('accept_redirects=1 with secure_redirects=0 escalates to HIGH; accept_redirects=1 alone is MEDIUM', () => {
  const combo = run('sysctl-hardening-audit', { text:
    'net.ipv4.conf.all.accept_redirects = 1\nnet.ipv4.conf.all.secure_redirects = 0' });
  assert.ok(findings(combo).some(x => x.startsWith('HIGH net.ipv4.conf.all.accept_redirects=1 with secure_redirects=0')));

  const alone = run('sysctl-hardening-audit', { text: 'net.ipv4.conf.eth1.accept_redirects = 1' });
  assert.ok(findings(alone).some(x => x.startsWith('MEDIUM net.ipv4.conf.eth1.accept_redirects=1')));

  const secured = run('sysctl-hardening-audit', { text:
    'net.ipv4.conf.all.accept_redirects = 1\nnet.ipv4.conf.all.secure_redirects = 1' });
  const fs2 = findings(secured);
  assert.ok(!fs2.some(x => x.includes('with secure_redirects=0')));
  assert.ok(fs2.some(x => x.startsWith('MEDIUM net.ipv4.conf.all.accept_redirects=1')));
});

test('ipv6 accept_redirects=1 is flagged MEDIUM even without a secure_redirects companion key', () => {
  const out = run('sysctl-hardening-audit', { text: 'net.ipv6.conf.all.accept_redirects = 1' });
  assert.ok(findings(out).some(x => x.startsWith('MEDIUM net.ipv6.conf.all.accept_redirects=1')));
});

test('send_redirects=1 is MEDIUM, log_martians=0 is INFO', () => {
  const out = run('sysctl-hardening-audit', { text:
    'net.ipv4.conf.all.send_redirects = 1\nnet.ipv4.conf.all.log_martians = 0' });
  const f = findings(out);
  assert.ok(f.some(x => x.startsWith('MEDIUM net.ipv4.conf.all.send_redirects=1')));
  assert.ok(f.some(x => x.startsWith('INFO net.ipv4.conf.all.log_martians=0')));
});

test('icmp_echo_ignore_broadcasts=0 is HIGH (smurf amplification); =1 is clean', () => {
  const bad = run('sysctl-hardening-audit', { text: 'net.ipv4.icmp_echo_ignore_broadcasts = 0' });
  assert.ok(findings(bad).some(x => x.startsWith('HIGH net.ipv4.icmp_echo_ignore_broadcasts=0')));
  const good = run('sysctl-hardening-audit', { text: 'net.ipv4.icmp_echo_ignore_broadcasts = 1' });
  assert.equal(line(good, 'Findings'), '0');
});

test('tcp_syncookies=0 is HIGH, =2 is INFO (testing-only unconditional mode), =1 is clean', () => {
  assert.ok(findings(run('sysctl-hardening-audit', { text: 'net.ipv4.tcp_syncookies = 0' }))
    .some(x => x.startsWith('HIGH net.ipv4.tcp_syncookies=0')));
  assert.ok(findings(run('sysctl-hardening-audit', { text: 'net.ipv4.tcp_syncookies = 2' }))
    .some(x => x.startsWith('INFO net.ipv4.tcp_syncookies=2')));
  assert.equal(line(run('sysctl-hardening-audit', { text: 'net.ipv4.tcp_syncookies = 1' }), 'Findings'), '0');
});

test('net.ipv6.conf.*.accept_ra=2 is HIGH (accepted even with forwarding on); =1 and =0 are clean', () => {
  const out = run('sysctl-hardening-audit', { text: 'net.ipv6.conf.eth0.accept_ra = 2\nnet.ipv6.conf.lo.accept_ra = 1' });
  const f = findings(out);
  assert.ok(f.some(x => x.startsWith('HIGH net.ipv6.conf.eth0.accept_ra=2')));
  assert.ok(!f.some(x => x.includes('lo.accept_ra')));
  assert.equal(line(out, 'Findings'), '1');
});

test('kernel.randomize_va_space: 0 is HIGH, 1 is MEDIUM (partial ASLR), 2 is clean', () => {
  assert.ok(findings(run('sysctl-hardening-audit', { text: 'kernel.randomize_va_space = 0' }))
    .some(x => x.startsWith('HIGH kernel.randomize_va_space=0')));
  assert.ok(findings(run('sysctl-hardening-audit', { text: 'kernel.randomize_va_space = 1' }))
    .some(x => x.startsWith('MEDIUM kernel.randomize_va_space=1')));
  assert.equal(line(run('sysctl-hardening-audit', { text: 'kernel.randomize_va_space = 2' }), 'Findings'), '0');
});

test('kptr_restrict=0 and dmesg_restrict=0 are MEDIUM; nonzero values are clean', () => {
  const out = run('sysctl-hardening-audit', { text: 'kernel.kptr_restrict = 0\nkernel.dmesg_restrict = 0' });
  const f = findings(out);
  assert.ok(f.some(x => x.startsWith('MEDIUM kernel.kptr_restrict=0')));
  assert.ok(f.some(x => x.startsWith('MEDIUM kernel.dmesg_restrict=0')));
  const clean = run('sysctl-hardening-audit', { text: 'kernel.kptr_restrict = 1\nkernel.dmesg_restrict = 1' });
  assert.equal(line(clean, 'Findings'), '0');
});

test('fs.suid_dumpable: 1 and 2 are HIGH, 0 is clean', () => {
  assert.ok(findings(run('sysctl-hardening-audit', { text: 'fs.suid_dumpable = 1' }))
    .some(x => x.startsWith('HIGH fs.suid_dumpable=1')));
  assert.ok(findings(run('sysctl-hardening-audit', { text: 'fs.suid_dumpable = 2' }))
    .some(x => x.startsWith('HIGH fs.suid_dumpable=2')));
  assert.equal(line(run('sysctl-hardening-audit', { text: 'fs.suid_dumpable = 0' }), 'Findings'), '0');
});

test('kernel.sysrq: 0 is clean, 1 is HIGH, other bitmask values get an honest INFO caveat instead of a false-precise claim', () => {
  assert.equal(line(run('sysctl-hardening-audit', { text: 'kernel.sysrq = 0' }), 'Findings'), '0');
  assert.ok(findings(run('sysctl-hardening-audit', { text: 'kernel.sysrq = 1' }))
    .some(x => x.startsWith('HIGH kernel.sysrq=1')));
  const bitmask = findings(run('sysctl-hardening-audit', { text: 'kernel.sysrq = 176' }));
  assert.ok(bitmask.some(x => x.startsWith('INFO kernel.sysrq=176') && x.includes('thinly documented')));
});

test('a fully-hardened sysctl snapshot produces zero findings', () => {
  const out = run('sysctl-hardening-audit', { text: [
    'net.ipv4.conf.all.rp_filter = 1',
    'net.ipv4.conf.default.rp_filter = 1',
    'net.ipv4.conf.all.accept_source_route = 0',
    'net.ipv4.conf.all.accept_redirects = 0',
    'net.ipv4.conf.all.secure_redirects = 0',
    'net.ipv4.conf.all.send_redirects = 0',
    'net.ipv4.conf.all.log_martians = 1',
    'net.ipv4.icmp_echo_ignore_broadcasts = 1',
    'net.ipv4.tcp_syncookies = 1',
    'net.ipv6.conf.all.accept_ra = 0',
    'kernel.randomize_va_space = 2',
    'kernel.kptr_restrict = 2',
    'kernel.dmesg_restrict = 1',
    'fs.suid_dumpable = 0',
    'kernel.sysrq = 0',
  ].join('\n') });
  assert.equal(line(out, 'Findings'), '0');
});

test('duplicate findings for the same key are not double-counted when a key is pasted twice', () => {
  const out = run('sysctl-hardening-audit', { text: 'kernel.sysrq = 1\nkernel.sysrq = 1' });
  assert.equal(line(out, 'Settings reviewed'), '2');
  assert.equal(line(out, 'Findings'), '1');
});

test('accepts /etc/sysctl.conf style paths with slashes normalized to dots', () => {
  const out = run('sysctl-hardening-audit', { text: 'net/ipv4/tcp_syncookies=0' });
  assert.ok(findings(out).some(x => x.startsWith('HIGH net.ipv4.tcp_syncookies=0')));
});
