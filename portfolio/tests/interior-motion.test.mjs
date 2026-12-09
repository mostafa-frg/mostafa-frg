import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
const pages=['tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','about.html','security.html','contact.html','auth.html','dashboard.html','404.html','vesper.html'];
test('interior motion system is delivered exactly once on every non-homepage route',()=>{
  for(const page of pages){
    const html=read(page);
    assert.equal(html.split('assets/interior-motion.css?v=mosta-motion-20261130-02').length-1,1,page+' CSS reference');
    assert.equal(html.split('assets/interior-motion.js?v=mosta-motion-20261130-02').length-1,1,page+' JS reference');
  }
  const home=read('index.html');
  assert.ok(!home.includes('assets/interior-motion.css'),'homepage must not load interior motion CSS');
  assert.ok(!home.includes('assets/interior-motion.js'),'homepage must not load interior motion JS');
  assert.ok(home.includes('assets/mosta-3d.js'),'homepage hero entry (mosta-3d.js) remains intact');
});
test('motion runtime protects homepage and supports reduced motion and low-capability fallback',()=>{
  const js=read('assets/interior-motion.js');
  assert.ok(js.includes("if(route==='index.html')return"));
  assert.ok(js.includes("matchMedia('(prefers-reduced-motion: reduce)')"));
  assert.ok(js.includes("'IntersectionObserver'in window"));
  assert.ok(js.includes("matchMedia('(hover: hover) and (pointer: fine)')"));
  assert.ok(js.includes("requestAnimationFrame"));
  assert.ok(js.includes("mosta-cursor-aura"));
  assert.ok(js.includes("mosta-hero-copy"));
  assert.ok(js.includes("mosta-motion-nav"));
});
test('motion stylesheet has reduced-motion and mobile rules',()=>{
  const css=read('assets/interior-motion.css');
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
  assert.ok(css.includes('@media(max-width:760px)'));
  assert.ok(css.includes('mosta-cursor-aura'));
  assert.ok(css.includes('mosta-hero-arrive'));
  assert.ok(css.includes(':active'));
});
