import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const pages={
 'tools.html':'toolbox','systems.html':'systems','terminal-tools.html':'terminal',
 'kali.html':'dragon','termux.html':'phone','projects.html':'orbit','about.html':'core',
 'security.html':'shield','contact.html':'signal','auth.html':'lock',
 'dashboard.html':'dashboard','404.html':'portal','vesper.html':'vesper'
};
test('premium scenes are loaded with external CSP-compatible assets on every interior page',()=>{
 for(const page of Object.keys(pages)){
  const html=read(page);
  assert.ok(html.includes('assets/premium-scenes.js'),page+' missing premium scene engine');
  assert.ok(html.includes('assets/premium-scenes.css'),page+' missing external scene stylesheet');
  assert.match(html,/style-src 'self'/,page+' CSP policy unexpectedly changed');
 }
 const js=read('assets/premium-scenes.js');
 assert.ok(!js.includes("document.createElement('style')"),'scene engine must not inject inline styles under strict CSP');
});
test('each page selects its own scene and a matching host selector',()=>{
 const js=read('assets/premium-scenes.js');
 for(const [page,model] of Object.entries(pages)){
  assert.ok(js.includes("'"+page+"':['"+model+"'"),'missing model mapping for '+page);
 }
 for(const selector of ['.directory-hero .wrap','.portal-hero .wrap','.hero .wrap','.auth-card','.dash-head','#vesperStage'])
  assert.ok(js.includes(selector),'missing scene host selector '+selector);
});
test('premium models include interactive WebGL, reduced-motion and lifecycle safeguards',()=>{
 const js=read('assets/premium-scenes.js');
 for(const token of ['getContext(\'webgl\'','pointermove','pointerdown','prefers-reduced-motion','IntersectionObserver','visibilitychange','requestAnimationFrame','function wing(','function tube(','function ell('])
  assert.ok(js.includes(token),'missing scene capability '+token);
});
test('external scene stylesheet provides responsive sizing and accessible interaction',()=>{
 const css=read('assets/premium-scenes.css');
 for(const token of ['.mosta-scene-canvas','.mosta-scene-caption','.mosta-scene-hit',':focus-visible','@media(max-width:760px)','prefers-reduced-motion'])
  assert.ok(css.includes(token),'missing scene style '+token);
});
