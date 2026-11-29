import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const pages={
 'tools.html':'matrix','systems.html':'server','terminal-tools.html':'workstation',
 'kali.html':'radar','termux.html':'phone','projects.html':'orbit','about.html':'core',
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
 assert.ok(!js.includes('mosta-scene-caption')&&!js.includes('mosta-scene-hit'),'avoid generic overlays and redundant rotate controls');
 assert.ok(js.includes('s+=uSceneOffset'),'scene must support page-specific composition offsets');
});
test('each page selects its own scene and a matching host selector',()=>{
 const js=read('assets/premium-scenes.js');
 for(const [page,model] of Object.entries(pages)){
  assert.ok(js.includes("'"+page+"':['"+model+"'"),'missing model mapping for '+page);
 }
 for(const selector of ["document.querySelector('.portal-hero,.directory-hero,.hero')","document.querySelector(page==='auth.html'?'.auth-card':'.dash-head')",'document.querySelector(\'#vesperStage\')'])
  assert.ok(js.includes(selector),'missing scene host selector '+selector);
});
test('premium models include interactive WebGL, reduced-motion and lifecycle safeguards',()=>{
 const js=read('assets/premium-scenes.js');
 for(const token of ['getContext(\'webgl\'','pointermove','pointerdown','prefers-reduced-motion','IntersectionObserver','visibilitychange','requestAnimationFrame','function wing(','function tube(','function ell(','BLUE=vec3(.12,.46,1.)','uForm','aScatter','uSceneOffset'])
  assert.ok(js.includes(token),'missing scene capability '+token);
});
test('external scene stylesheet provides responsive sizing and accessible interaction',()=>{
 const css=read('assets/premium-scenes.css');
 for(const token of ['.mosta-scene-canvas','.mosta-scene-tools','.mosta-scene-kali','.mosta-scene-termux','.mosta-scene-projects','mask-image','@media(max-width:760px)','prefers-reduced-motion'])
  assert.ok(css.includes(token),'missing scene style '+token);
});

test('WebGL particle fragment alpha uses a defined ascending smoothstep range',()=>{
 const js=read('assets/premium-scenes.js');
 assert.ok(js.includes('1.0-smoothstep(.34,.50,d)'),'particle alpha must use ascending smoothstep edges');
 assert.ok(!js.includes('smoothstep(.50,.34,d)'),'reversed smoothstep edges are undefined in GLSL ES');
});
test('the legacy 2D scene renderer is removed so each page has exactly one scene engine',()=>{
 const site=read('assets/site.js');
 assert.ok(!site.includes('function mountScene('),'legacy Canvas2D renderer must not coexist with WebGL');
 assert.ok(!site.includes('getContext(\'2d\''),'site.js must not mount a second scene canvas');
 assert.ok(!site.includes('mosta-scene-caption'),'legacy duplicate captions must not be injected');
 const js=read('assets/premium-scenes.js');
 assert.ok(js.includes('getContext(\'webgl\''),'single WebGL scene engine must remain active');
});

test('hero content keeps real controls clickable above the visual canvas',()=>{
 const css=read('assets/premium-scenes.css');
 assert.ok(css.includes(':is(a,button,input,select,textarea,label,[tabindex],[role=button])'),'hero interactive controls must restore pointer events');
 assert.ok(css.includes('pointer-events:none'),'decorative hero content layer must not intercept the scene');
});

test('tube geometry helper builds finite vertices without spreading scalar components',()=>{
 const js=read('assets/premium-scenes.js');
 const match=js.match(/function tube\(path,r,kind=0,steps=220,around=12\)\{[^\n]*\}/);
 assert.ok(match,'tube helper must remain available for geometry generation');
 const vertices=[];
 const tube=new Function('add',match[0]+'; return tube;')((p,n,kind)=>vertices.push({p,n,kind}));
 tube([[0,0,0],[1,0,0]],.1,2,1,4);
 assert.equal(vertices.length,8,'two path samples should generate four vertices each');
 for(const vertex of vertices){
  assert.ok(vertex.p.every(Number.isFinite),'vertex positions must be finite');
  assert.ok(vertex.n.every(Number.isFinite),'vertex normals must be finite');
  assert.equal(vertex.kind,2);
 }
});


test('VESPER uses a dedicated green, electric-blue and violet shader palette',()=>{
 const js=read('assets/premium-scenes.js');
 assert.ok(js.includes('VESPER_GREEN=vec3(.06,.96,.58)'));
 assert.ok(js.includes('VESPER_BLUE=vec3(.08,.48,1.)'));
 assert.ok(js.includes('VESPER_VIOLET=vec3(.62,.28,1.)'));
 assert.ok(js.includes('palette=profile.palette'));
 assert.ok(js.includes("'vesper.html':{palette:12"));
 assert.ok(js.includes('VESPER_GREEN=vec3(.06,.96,.58)'));
 assert.ok(js.includes('VESPER_BLUE=vec3(.08,.48,1.)'));
 assert.ok(js.includes('VESPER_VIOLET=vec3(.62,.28,1.)'));
});
test('the primary navigation exposes VESPER on all public and workspace pages',()=>{
 for(const page of ['index.html','tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','about.html','security.html','contact.html','404.html']){
  const html=read(page);
  assert.ok(html.includes('<a href="vesper.html">VESPER</a>'),page+' missing VESPER navigation link');
 }
});
test('page-specific art directions are assigned without replacing the shared homepage renderer',()=>{
 const js=read('assets/premium-scenes.js');
 for(const direction of ['cinematic','three-dimensional','interactive-webgl','particle-systems','motion-design','immersive-landing','scroll-driven'])
  assert.ok(js.includes("'"+direction+"'"),'missing visual direction '+direction);
 assert.ok(js.includes("if(page==='index.html')return"),'homepage EVOLVE renderer must remain untouched');
 const css=read('assets/premium-scenes.css');
 assert.ok(css.includes('@supports (animation-timeline:view())'),'scroll-driven direction should use progressive enhancement');
});
