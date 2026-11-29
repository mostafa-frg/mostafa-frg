import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const pages = [
  'tools.html','systems.html','terminal-tools.html','kali.html','termux.html',
  'projects.html','about.html','security.html','contact.html','auth.html',
  'dashboard.html','404.html','vesper.html'
];

test('every interior route declares a scene and an existing host contract', () => {
  const source = read('assets/premium-scenes.js');
  for (const page of pages) {
    assert.ok(source.includes("'"+page+"':["), 'missing scene definition for '+page);
  }
  assert.ok(source.includes("page==='vesper.html'?document.querySelector('#vesperStage')"));
  assert.ok(source.includes("document.querySelector(page==='auth.html'?'.auth-card':'.dash-head')"));
  assert.ok(source.includes("document.querySelector('.portal-hero,.directory-hero,.hero')"));
  assert.ok(source.includes("if(!host||host.dataset.sceneReady)return"));
  assert.ok(source.includes("if(page==='index.html')return"), 'homepage EVOLVE must remain isolated');
});

test('WebGL absence and shader initialization errors activate a visible 2D fallback', () => {
  const source = read('assets/premium-scenes.js');
  assert.match(source, /function startFallback\(target,keepTarget=false\)/);
  assert.match(source, /fallback\.getContext\('2d'\)/);
  assert.match(source, /if\(!gl\)[\s\S]{0,160}startFallback\(canvas\)/);
  assert.match(source, /catch\(e\)[\s\S]{0,260}startFallback\(canvas\)/);
  assert.ok(source.includes("host.dataset.renderer='canvas2d'"));
  assert.ok(source.includes("host.classList.add('premium-scene-ready','scene-fallback-active')"));
});

test('renderer observes context loss, resizes and reduced-motion changes', () => {
  const source = read('assets/premium-scenes.js');
  for (const token of [
    "canvas.addEventListener('webglcontextlost'",
    "canvas.addEventListener('webglcontextrestored'",
    'event.preventDefault()',
    "host.dataset.sceneState='context-lost'",
    "function onContextRestored(){try{initializeGL();",
    "host.dataset.sceneState='restore-failed'",
    "new ResizeObserver(",
    "reducedQuery.addEventListener('change',onMotionChange)",
    "document.addEventListener('visibilitychange',onVisibility)"
  ]) assert.ok(source.includes(token), 'missing lifecycle safeguard: '+token);
});

test('scene diagnostics identify route, renderer and current state', () => {
  const source = read('assets/premium-scenes.js');
  assert.ok(source.includes('host.dataset.scene=page'));
  assert.ok(source.includes("host.dataset.renderer='webgl'"));
  assert.ok(source.includes("host.dataset.sceneState='ready'"));
  assert.ok(source.includes("host.dataset.sceneState='initialization-failed'"));
  assert.ok(source.includes('function initializeGL()'), 'GPU resources must be rebuilt after context restoration');
});

test('fallback honors reduced motion and releases its own observers and listeners', () => {
  const source = read('assets/premium-scenes.js');
  assert.ok(source.includes("matchMedia('(prefers-reduced-motion: reduce)')"));
  assert.ok(source.includes('if(!reducedMotion)raf2=requestAnimationFrame(paint)'));
  assert.ok(source.includes('observer.disconnect()'));
  assert.ok(source.includes("document.removeEventListener('visibilitychange',onVisibility)"));
});

test('tool categories and project filters morph the same WebGL particle field', () => {
  const source = read('assets/premium-scenes.js');
  for (const token of [
    "document.addEventListener('mosta:view'",
    "control.dataset.sceneView||control.dataset.category||control.dataset.filter||control.dataset.tab",
    "document.addEventListener('click'",
    'function setView(key)',
    'function viewPoint(i,key)',
    'gl.bufferSubData(gl.ARRAY_BUFFER,0,data)',
    "host.dataset.sceneState='transitioning'",
    'attribute vec3 aTarget',
    'uniform float uMorph'
  ]) assert.ok(source.includes(token), 'missing interactive scene contract: '+token);
  for (const view of ['networking','security','soc','linux','ubuntu','kali','bash','developer','cloud','database','network']) {
    assert.ok(source.includes(view+':'), 'missing particle view: '+view);
  }
});

test('Kali scene uses an original security radar rather than a mascot', () => {
  const source = read('assets/premium-scenes.js');
  assert.ok(source.includes("'kali.html':['radar','KALI LINUX / SECURITY LAB'"));
  assert.ok(source.includes("if(type==='radar')"));
});
