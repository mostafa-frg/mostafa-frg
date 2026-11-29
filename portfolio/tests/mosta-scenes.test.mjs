import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');

test('VESPER is a standalone page using the existing MOSTA shell',()=>{
 const html=read('vesper.html');
 assert.ok(html.includes('<title>VESPER — A Living Interface | MOSTA</title>'));
 assert.ok(html.includes('id="vesperStage"'));
 assert.ok(html.includes('assets/site.css'));
 assert.ok(html.includes('assets/site.js'));
 assert.ok(html.includes('PARTICLE MOTION DESIGN'));
});

test('every mapped scene has a real page host and the redirect stub is excluded',()=>{
 const js=read('assets/site.js');
 const mappings=['tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','about.html','security.html','contact.html','auth.html','dashboard.html','404.html'];
 for(const page of mappings) assert.ok(js.includes("'"+page+"'"),'missing scene mapping for '+page);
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
 assert.ok(js.includes('prefers-reduced-motion'));
 assert.ok(js.includes('pointermove'));
 assert.ok(js.includes('VESPER'));
});

test('scene styling remains responsive and does not replace MOSTA branding',()=>{
 const css=read('assets/site.css');
 assert.ok(css.includes('#vesperStage'));
 assert.ok(css.includes('@media(max-width:820px)'));
 assert.ok(css.includes('prefers-reduced-motion:reduce'));
});
