import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('home page keeps its dedicated EVOLVE particle experience', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="evolveCanvas"'));
  assert.ok(html.includes('assets/mosta-3d.js'));
});

test('VESPER remains a standalone particle experience', () => {
  const html = read('vesper.html');
  assert.ok(html.includes('<title>VESPER — A Living Interface | MOSTA</title>'));
  assert.ok(html.includes('id="vesperStage"'));
  assert.ok(html.includes('assets/premium-scenes.js'));
  assert.ok(html.includes('PARTICLE MOTION DESIGN'));
});

test('every interior route maps to a page-specific scene and a real host', () => {
  const js = read('assets/premium-scenes.js');
  const pages = [
    'tools.html','systems.html','terminal-tools.html','kali.html','termux.html',
    'projects.html','about.html','security.html','contact.html','auth.html',
    'dashboard.html','404.html','vesper.html'
  ];
  for (const page of pages) {
    assert.ok(js.includes("'"+page+"':["), 'missing page-specific scene: '+page);
    const html = read(page);
    assert.ok(html.includes('assets/premium-scenes.js'), page+' does not load the scene engine');
    assert.ok(html.includes('assets/premium-scenes.css'), page+' does not load scene styles');
  }
  assert.ok(js.includes("document.querySelector('#vesperStage')"));
  assert.ok(js.includes("document.querySelector(page==='auth.html'?'.auth-card':'.dash-head')"));
  assert.ok(js.includes("document.querySelector('.portal-hero,.directory-hero,.hero')"));
  assert.ok(!js.includes("'lab.html':"), 'lab.html redirects and does not need its own scene');
});

test('page-specific geometry, interaction and accessibility remain in the shared renderer', () => {
  const js = read('assets/premium-scenes.js');
  for (const token of [
    'function box(','function tube(','function ell(','function torus(','function build()',
    'pointermove','prefers-reduced-motion','IntersectionObserver','ResizeObserver',
    'webglcontextlost','webglcontextrestored'
  ]) assert.ok(js.includes(token), 'missing renderer capability: '+token);
  assert.ok(js.includes("if(page==='index.html')return"), 'homepage renderer must remain isolated');
});

test('scene styling is responsive, CSP-compatible and keeps content interactive', () => {
  const css = read('assets/premium-scenes.css');
  for (const token of [
    '.mosta-scene-canvas','.mosta-scene-tools','.mosta-scene-kali',
    '.mosta-scene-termux','.mosta-scene-projects','mask-image',
    '@media(max-width:760px)','prefers-reduced-motion','pointer-events:none'
  ]) assert.ok(css.includes(token), 'missing scene style: '+token);
  const html = read('auth.html');
  assert.ok(html.includes("style-src 'self'"), 'strict CSP must remain enabled');
});
