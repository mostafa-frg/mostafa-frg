import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');

test('VESPER is a standalone page using the existing MOSTA shell',()=>{
 const html=read('vesper.html');
 assert.match(html,/<title>VESPER — A Living Interface \| MOSTA<\/title>/);
 assert.match(html,/id="vesperStage"/);
 assert.match(html,/assets\/site\.css/);
 assert.match(html,/assets\/site\.js/);
 assert.match(html,/PARTICLE MOTION DESIGN/);
});

test('page scenes are unique to their technical destinations',()=>{
 const js=read('assets/site.js');
 for(const page of ['tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','security.html','contact.html','auth.html','dashboard.html'])
  assert.ok(js.includes("'"+page+"'"),'missing scene mapping for '+page);
 assert.match(js,/prefers-reduced-motion/);
 assert.match(js,/pointermove/);
 assert.match(js,/VESPER/);
});

test('scene styling remains responsive and does not replace MOSTA branding',()=>{
 const css=read('assets/site.css');
 assert.match(css,/#vesperStage/);
 assert.match(css,/@media\(max-width:820px\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
