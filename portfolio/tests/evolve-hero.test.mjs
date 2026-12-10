import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);const rd=p=>readFileSync(new URL(p,root),'utf8');
test('home page loads the MOSTA hero with CSP-safe assets',()=>{
  const html=rd('index.html');
  assert.match(html,/<title>MOSTA — Engineering Systems<\/title>/);
  assert.match(html,/<canvas id="evolveCanvas" aria-hidden="true"[^>]*>/);
  assert.match(html,/src="assets\/mosta-3d\.js"/);assert.match(html,/href="assets\/evolve\.css"/);assert.match(html,/href="assets\/mosta-3d\.css"/);
  assert.match(html,/id="homeToolSearch"/);assert.match(html,/id="homeToolTotal"/);
  assert.doesNotMatch(html,/<script(?![^>]*\bsrc=)[^>]*>[^<]/,'no inline scripts (CSP script-src self)');
  assert.doesNotMatch(html,/\sstyle=/,'no inline styles (CSP style-src self)');
});
test('evolve.js is self-contained: no network, no eval, valid syntax, respects reduced motion',()=>{
  const js=rd('assets/evolve.js');
  assert.doesNotThrow(()=>new Function(js));
  assert.doesNotMatch(js,/\b(fetch|XMLHttpRequest|eval|import\()\b|https?:\/\//);
  assert.match(js,/prefers-reduced-motion/);assert.match(js,/no-webgl/);
});
test('face point count is exact and deterministic',()=>{
  const js=rd('assets/evolve.js');
  assert.match(js,/N=N_FACE\+N_FEAT\+N_EYE\+N_NECK\+N_DUST/);
  assert.match(js,/while\(placed<N_FACE\)/,'top-up loop guarantees the exact count (no zero-filled points)');
});
test('mosta-3d.js is self-contained, respects reduced motion and defines every scene',()=>{
  const js=rd('assets/mosta-3d.js');
  assert.doesNotThrow(()=>new Function(js));
  assert.doesNotMatch(js,/\b(fetch|XMLHttpRequest|eval|import\()\b|https?:\/\//);
  assert.match(js,/prefers-reduced-motion/);assert.match(js,/IntersectionObserver/);assert.match(js,/visibilitychange/);
  for(const s of ['sphere','shield','topology','gears','pipeline','terminal'])assert.match(js,new RegExp('BUILD=\\{[^}]*\\b'+s+'\\b'));
});
