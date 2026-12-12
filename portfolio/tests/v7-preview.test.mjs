import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const rd=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('v7 preview: CSP-safe, no libraries, no render loop',()=>{
  const h=rd('v7.html'),c=rd('assets/v7.css'),j=rd('assets/v7.js');
  assert.doesNotMatch(h,/\sstyle=/);assert.doesNotMatch(h,/<script(?![^>]*\bsrc=)[^>]*>[^<]/);
  assert.doesNotMatch(c,/@import|url\(\s*['"]?https?:/);
  assert.doesNotMatch(j,/fetch\(|eval\(|XMLHttpRequest|setInterval/);
  assert.match(c,/prefers-reduced-motion:reduce/);
  assert.equal((c.match(/\{/g)||[]).length,(c.match(/\}/g)||[]).length);
  assert.ok(fs.statSync(new URL('../assets/v7.css',import.meta.url)).size<20000);
});
test('v7 preview: sample values are the verified ones',()=>{
  const h=rd('v7.html');
  for(const v of['192.168.10.0/26','62 usable hosts','c08f9376b2c87463','rwxr-x---','TU9TVEE='])assert.ok(h.includes(v),v);
});
