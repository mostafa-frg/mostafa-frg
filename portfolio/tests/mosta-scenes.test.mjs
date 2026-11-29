import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');

test('VESPER is a standalone page using the existing MOSTA shell',()=>{
 const html=read('vesper.html');
 assert.match(html,/<title>VESPER — A Living Interface \\| MOSTA<\\/title>/);
 assert.match(html,/id="vesperStage"/);
 assert.match(html,/assets\\/site\\.css/);
 assert.match(html,/assets\\/site\\.js/);
 assert.match(html,/PARTICLE MOTION DESIGN/);
});

test('every mapped scene has a real page host and the redirect stub is excluded',()=>{
 const js=read('assets/site.js');
 const mappings=['tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','about.html','security.html','contact.html','auth.html','dashboard.html','404.html'];
 for(const page of mappings) assert.ok(js.includes("'"+page+"'"),'missing scene mapping for '+page);
 const hostChecks={
  'tools.html':/class="portal-hero[^"]*"[^>]*>\\s*<div class="wrap"/,
  'systems.html':/class="portal-hero[^"]*"[^>]*>\\s*<div class="wrap"/,
  'terminal-tools.html':/class="portal-hero[^"]*"[^>]*>\\s*<div class="wrap"/,
  'kali.html':/class="portal-hero[^"]*"[^>]*>\\s*<div class="wrap"/,
  'termux.html':/class="portal-hero[^"]*"[^>]*>\\s*<div class="wrap"/,
  'projects.html':/class="directory-hero"[^>]*>\\s*<div class="wrap"/,
  'about.html':/class="directory-hero"[^>]*>\\s*<div class="wrap"/,
  'security.html':/class="hero"[^>]*>\\s*<div class="wrap"/,
  'contact.html':/class="directory-hero"[^>]*>\\s*<div class="wrap"/,
  'auth.html':/class="auth-card"/,
  'dashboard.html':/class="dash-head"/,
  '404.html':/class="hero"[^>]*>\\s*<div class="wrap"/
 };
 for(const [page,pattern] of Object.entries(hostChecks)) assert.match(read(page),pattern,'missing scene host in '+page);
 assert.doesNotMatch(js,/'lab\\.html'\\s*:/,'lab.html redirects to tools.html and cannot host a scene');
 assert.match(js,/prefers-reduced-motion/);
 assert.match(js,/pointermove/);
 assert.match(js,/VESPER/);
});

test('scene styling remains responsive and does not replace MOSTA branding',()=>{
 const css=read('assets/site.css');
 assert.match(css,/#vesperStage/);
 assert.match(css,/@media\\(max-width:820px\\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
