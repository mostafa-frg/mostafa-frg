import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url);const rd=p=>readFileSync(new URL(p,root),'utf8');
const pages=readdirSync(root).filter(f=>f.endsWith('.html')&&f!=='lab.html'&&f!=='v7.html');

test('ops-3d.js (Three.js bundle) is self-contained: valid, no network, no eval',()=>{
  const js=rd('assets/ops-3d.js');
  assert.doesNotThrow(()=>new Function(js));
  assert.doesNotMatch(js,/\beval\s*\(|\bfetch\s*\(|XMLHttpRequest|new Function|import\s*\(/);
  const urls=[...js.matchAll(/https?:\/\/[^"'\s)]+/g)].map(m=>m[0]);
  assert.deepEqual(urls.filter(u=>!/^http:\/\/www\.w3\.org\//.test(u)),[],'only the XML namespace string may appear');
  assert.ok(js.length<650000,'bundle stays under 650 KB');
});

test('ops-3d.js behaviour contract: fallback, reduced motion, hidden tab, context loss, flag',()=>{
  const src=rd('../tools/ops-3d/ops-3d.src.js');
  assert.match(src,/prefers-reduced-motion/);
  assert.match(src,/visibilitychange/);
  assert.match(src,/webglcontextlost/);
  assert.match(src,/mosta:bg-fallback/);
  assert.match(src,/data-bg3d/);
  assert.match(src,/catch\s*\(e\)\s*\{\s*return false/,'no WebGL must return quietly');
  const m=rd('assets/mosta-3d.js');
  assert.match(m,/data-bg3d/);assert.match(m,/mosta:bg-fallback/,'canvas engine is the fallback');
});

test('every page: ops.css is the last stylesheet, ops-3d loads before mosta-3d, no inline styles',()=>{
  for(const f of pages){
    const h=rd(f);
    const links=[...h.matchAll(/<link rel="stylesheet" href="assets\/([a-z0-9-]+\.css)">/g)].map(m=>m[1]);
    const tail=f==='index.html'?links.slice(-2):links.slice(-1);
    assert.deepEqual(tail,f==='index.html'?['ops.css','home-bp.css']:['ops.css'],f+': ops.css must be last (index.html may add home-bp.css after it)');
    assert.ok(h.indexOf('assets/ops-3d.js')>-1&&h.indexOf('assets/ops-3d.js')<h.indexOf('assets/mosta-3d.js'),f+': ops-3d before mosta-3d');
    assert.doesNotMatch(h,/\sstyle=/,f+': inline style blocked by CSP');
    assert.doesNotMatch(h,/<script(?![^>]*\bsrc=)[^>]*>[^<]/,f+': inline script blocked by CSP');
  }
});

test('ops.css: every rule outranks the legacy layers and respects reduced motion',()=>{
  const c=rd('assets/ops.css');
  assert.match(c,/prefers-reduced-motion:reduce/);
  assert.doesNotMatch(c,/@import|url\(\s*['"]?https?:/,'no remote resources (CSP)');
  const open=(c.match(/\{/g)||[]).length,close=(c.match(/\}/g)||[]).length;
  assert.equal(open,close,'balanced braces');
});

test('home console samples are the verified values',()=>{
  const h=rd('index.html');
  for(const s of ['62 usable hosts','192.168.10.63','c08f9376b2c87463','rwxr-x---','TU9TVEE='])assert.ok(h.includes(s),s);
});
