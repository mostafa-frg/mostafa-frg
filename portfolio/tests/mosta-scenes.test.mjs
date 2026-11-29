import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');

test('home page keeps its dedicated animated hero scene',()=>{
 const html=read('index.html');
 assert.ok(html.includes('id="evolveCanvas"'));
 assert.ok(html.includes('assets/evolve.js'));
});

test('VESPER is a standalone 3D particle-ring experience',()=>{
 const html=read('vesper.html');
 assert.ok(html.includes('<title>VESPER — A Living Interface | MOSTA</title>'));
 assert.ok(html.includes('id="vesperStage"'));
 assert.ok(html.includes('assets/site.css'));
 assert.ok(html.includes('assets/site.js'));
 assert.ok(html.includes('PARTICLE MOTION DESIGN'));
});

test('each page maps to its own representative 3D object and has a real host',()=>{
 const js=read('assets/site.js');
 const models={
  'tools.html':'toolbox','systems.html':'systems','terminal-tools.html':'terminal',
  'kali.html':'kali','termux.html':'phone','projects.html':'orbit','about.html':'core',
  'security.html':'shield','contact.html':'signal','auth.html':'lock',
  'dashboard.html':'dashboard','404.html':'portal'
 };
 for(const [page,model] of Object.entries(models)){
  assert.ok(js.includes("'"+page+"':['"+model+"'"),'wrong or missing model for '+page);
 }
 const hostChecks={
  'tools.html':['class="portal-hero"','<div class="wrap">'],
  'systems.html':['class="portal-hero"','<div class="wrap">'],
  'terminal-tools.html':['class="portal-hero terminal-hero"','<div class="wrap">'],
  'kali.html':['class="portal-hero terminal-hero"','<div class="wrap">'],
  'termux.html':['class="portal-hero terminal-hero"','<div class="wrap">'],
  'projects.html':['class="directory-hero"','<div class="wrap">'],
  'about.html':['class="directory-hero"','<div class="wrap">'],
  'security.html':['class="hero"','<div class="wrap">'],
  'contact.html':['class="directory-hero"','<div class="wrap">'],
  'auth.html':['class="auth-card"'],
  'dashboard.html':['class="dash-head"'],
  '404.html':['class="hero"','<div class="wrap">']
 };
 for(const [page,needles] of Object.entries(hostChecks)){
  const html=read(page);
  for(const needle of needles) assert.ok(html.includes(needle),'missing '+needle+' in '+page);
 }
 assert.ok(!js.includes("'lab.html':"),'lab.html redirects to tools.html and cannot host a scene');
});

test('3D primitives, pointer interaction and accessibility are implemented',()=>{
 const js=read('assets/site.js');
 for(const primitive of ['function box(','function rod(','function sphere(','function torus(','function build()','pers=3.7/(3.7+D)','pointermove','prefers-reduced-motion','IntersectionObserver'])
  assert.ok(js.includes(primitive),'missing 3D feature: '+primitive);
 assert.ok(js.includes("kind==='vesper'"));
 assert.ok(js.includes("centerX=wide&&host.classList.contains('mosta-scene-page-hero')?w*.76"),'hero model must occupy the dedicated right-side visual stage');
 assert.ok(js.includes('Math.min(w*(wide?.38:.44),h*(wide?.36:.40))'),'model scale must be bounded by host dimensions and remain legible');
});

test('scene styling remains responsive and does not replace MOSTA branding',()=>{
 const css=read('assets/site.css');
 assert.ok(css.includes('#vesperStage'));
 assert.ok(css.includes('@media(max-width:820px)'));
 assert.ok(css.includes('prefers-reduced-motion:reduce'));
 assert.ok(css.includes('.mosta-scene-page-hero{min-height:290px!important'));
 assert.ok(css.includes('.mosta-scene-dashboard>.mosta-scene-canvas{opacity:.92}'));
});
