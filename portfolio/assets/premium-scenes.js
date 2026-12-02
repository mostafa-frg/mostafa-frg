/* MOSTA — EVOLVE-grade, page-specific particle sculptures.
   Shared rendering language with the homepage; independent deterministic geometry per route. */
(()=>{'use strict';
function resolvePagePath(pathname){const route=String(pathname||'').replace(/\/+$/,'').split('/').pop();return !route?'index.html':route.endsWith('.html')?route:route+'.html'}
const page=resolvePagePath(location.pathname);if(page==='index.html')return;
const defs={
'kali.html':['radar','KALI LINUX / SECURITY LAB','AUTHORIZED TESTING · SIGNAL ANALYSIS'],
'termux.html':['phone','TERMUX / MOBILE TERMINAL','ANDROID · SHELL · AUTOMATION'],
'terminal-tools.html':['workstation','COMMAND ENGINE','DESKTOP CLI · SYSTEM OPERATIONS'],
'tools.html':['matrix','ENGINEERING TOOL MATRIX','NETWORKING · SECURITY · SYSTEMS'],
'systems.html':['server','SYSTEMS CORE','LINUX · SHELL · SERVICES'],
'projects.html':['orbit','PROJECT ORBIT','BUILD · TEST · VERIFY'],
'about.html':['core','PLATFORM ENGINE','LOCAL-FIRST ENGINEERING'],
'security.html':['shield','TRUST BOUNDARY','PRIVACY · DEFENSE · INTEGRITY'],
'contact.html':['signal','SIGNAL LINK','SUPPORT · COMMUNICATION'],
'auth.html':['lock','IDENTITY GATE','SECURE ACCESS'],
'dashboard.html':['dashboard','OPS CONSOLE','WORKSPACE TELEMETRY'],
'404.html':['portal','ROUTE PORTAL','NAVIGATION SYSTEM'],
'vesper.html':['vesper','VESPER / PARTICLE MOTION','A LIVING INTERFACE']};
const cfg=defs[page];if(!cfg)return;
const directionMap={'tools.html':'interactive-webgl','systems.html':'cinematic','terminal-tools.html':'motion-design','kali.html':'immersive-landing','termux.html':'particle-systems','projects.html':'scroll-driven','about.html':'three-dimensional','security.html':'cinematic','contact.html':'motion-design','auth.html':'three-dimensional','dashboard.html':'interactive-webgl','404.html':'immersive-landing','vesper.html':'particle-systems'};
const direction=directionMap[page]||'three-dimensional';
/* Each route owns a deliberate visual signature: geometry stays unique, while palette,
   framing and motion are tuned to the subject instead of reusing one generic treatment. */
const sceneProfiles={
 'tools.html':{palette:0,scale:1.08,motion:.92,spin:1.00},
 'systems.html':{palette:1,scale:1.04,motion:.72,spin:.78},
 'terminal-tools.html':{palette:2,scale:1.04,motion:.90,spin:1.08},
 'kali.html':{palette:3,scale:1.10,motion:.88,spin:.78},
 'termux.html':{palette:4,scale:1.10,motion:.82,spin:.92},
 'projects.html':{palette:5,scale:1.08,motion:1.02,spin:.88},
 'about.html':{palette:6,scale:1.02,motion:.78,spin:.72},
 'security.html':{palette:7,scale:1.08,motion:.90,spin:.76},
 'contact.html':{palette:8,scale:1.02,motion:1.04,spin:1.12},
 'auth.html':{palette:9,scale:1.00,motion:.72,spin:.68},
 'dashboard.html':{palette:10,scale:1.00,motion:.82,spin:.84},
 '404.html':{palette:11,scale:1.08,motion:1.04,spin:.98},
 'vesper.html':{palette:12,scale:1.10,motion:1.12,spin:1.02}
};
const profile=sceneProfiles[page]||sceneProfiles['tools.html'];

const host=page==='vesper.html'?document.querySelector('#vesperStage'):
(['auth.html','dashboard.html'].includes(page)?document.querySelector(page==='auth.html'?'.auth-card':'.dash-head'):
document.querySelector('.portal-hero,.directory-hero,.hero'));
if(!host||host.dataset.sceneReady)return;host.dataset.sceneReady='evolve';
host.classList.add('mosta-scene-host','mosta-scene-page-hero','mosta-scene-'+page.replace('.html',''),'mosta-direction-'+direction);
const canvas=document.createElement('canvas');canvas.className='mosta-scene-canvas';canvas.setAttribute('aria-hidden','true');
host.append(canvas);
function startFallback(target,keepTarget=false){
 const fallback=document.createElement('canvas');fallback.className='mosta-scene-canvas mosta-scene-fallback-canvas';fallback.setAttribute('aria-hidden','true');
 if(target===canvas&&!keepTarget){target.replaceWith(fallback)}else{target.style.display='none';host.append(fallback)}
 const ctx=fallback.getContext('2d');if(!ctx){fallback.remove();if(keepTarget)target.style.display='';return null}
 let fw=1,fh=1,fd=1,frame=0,active=true,raf2=0;
 const reducedQuery=matchMedia('(prefers-reduced-motion: reduce)');let reducedMotion=reducedQuery.matches;
 let seed2=0x72a91;const rand2=()=>{seed2=(seed2*1664525+1013904223)>>>0;return seed2/4294967296};
 const dots=Array.from({length:900},(_,i)=>{const a=rand2()*Math.PI*2,r=.18+Math.sqrt(rand2())*.78;return {a,r,z:rand2()*Math.PI*2,s:.55+rand2()*1.55,h:i%3}});
 function fit(){const r=host.getBoundingClientRect();fw=Math.max(1,r.width);fh=Math.max(1,r.height);fd=Math.min(devicePixelRatio||1,1.5);fallback.width=Math.round(fw*fd);fallback.height=Math.round(fh*fd);fallback.style.width='100%';fallback.style.height='100%';ctx.setTransform(fd,0,0,fd,0,0)}
 function paint(){raf2=0;if(!active||document.hidden)return;frame+=reducedMotion?0:.008;ctx.clearRect(0,0,fw,fh);const scale=Math.min(fw,fh)*.36,cx=fw*(fw/fh>1.15?.74:.5),cy=fh*.48;
  ctx.globalCompositeOperation='lighter';
  for(const d of dots){const a=d.a+frame*(.12+d.r*.08),r=d.r*scale,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.76+Math.sin(d.z+frame)*scale*.025;const alpha=.22+.55*(.5+.5*Math.sin(d.z+frame*1.4));ctx.beginPath();ctx.fillStyle=d.h===0?'rgba(65,235,180,'+alpha+')':d.h===1?'rgba(70,145,255,'+alpha+')':'rgba(160,105,255,'+alpha+')';ctx.arc(x,y,d.s,0,Math.PI*2);ctx.fill()}
  for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(cx,cy,scale*(.55+k*.16),scale*(.24+k*.12),frame*.12+k*.8,0,Math.PI*2);ctx.strokeStyle=['rgba(60,235,190,.35)','rgba(65,140,255,.30)','rgba(160,100,255,.24)'][k];ctx.lineWidth=1;ctx.stroke()}
  ctx.globalCompositeOperation='source-over';if(!reducedMotion)raf2=requestAnimationFrame(paint)}
 const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active&&!reducedMotion&&!raf2)raf2=requestAnimationFrame(paint);else if(!active&&raf2){cancelAnimationFrame(raf2);raf2=0}}):null;
 const onResize=()=>{fit();if(active)paint()};
 const onVisibility=()=>{if(!document.hidden&&active&&!reducedMotion&&!raf2)raf2=requestAnimationFrame(paint)};
 const onMotionChange=e=>{reducedMotion=e.matches;if(reducedMotion){if(raf2)cancelAnimationFrame(raf2);raf2=0;paint()}else if(active&&!document.hidden&&!raf2)raf2=requestAnimationFrame(paint)};
 addEventListener('resize',onResize,{passive:true});document.addEventListener('visibilitychange',onVisibility);
 if(observer)observer.observe(host);
 if(reducedQuery.addEventListener)reducedQuery.addEventListener('change',onMotionChange);else if(reducedQuery.addListener)reducedQuery.addListener(onMotionChange);
 function stop(){active=false;if(raf2)cancelAnimationFrame(raf2);raf2=0;if(observer)observer.disconnect();removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onVisibility);if(reducedQuery.removeEventListener)reducedQuery.removeEventListener('change',onMotionChange);else if(reducedQuery.removeListener)reducedQuery.removeListener(onMotionChange);fallback.remove();if(keepTarget)target.style.display=''}
 fit();paint();if(!reducedMotion)raf2=requestAnimationFrame(paint);
 host.dataset.renderer='canvas2d';host.dataset.sceneState='fallback';host.classList.add('premium-scene-ready','scene-fallback-active');
 return stop;
}
const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl){host.classList.add('no-webgl');host.dataset.scene=page;host.dataset.sceneState='webgl-unavailable';startFallback(canvas);return}
let seed=0x51a7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const points=[];
const add=(p,n=[0,0,1],kind=0)=>points.push({p,n,kind,s:rnd()});
/* Interior scenes must stay as light on the GPU as the homepage EVOLVE renderer, which
   already halves its point budget on mobile/coarse pointers (see evolve.js `mobile`/N_*).
   These geometry helpers previously generated 25k-68k points per route with NO such
   scaling, which is what caused stutter/freezing, especially on phones. */
const mobile=Math.min(innerWidth,innerHeight)<620||matchMedia('(pointer:coarse)').matches;
const DENSITY=mobile?0.20:0.44;
function ell(cx,cy,cz,rx,ry,rz,kind=0,count=900){count=Math.max(24,Math.round(count*DENSITY));for(let i=0;i<count;i++){const y=1-2*(i+.5)/count,a=i*2.39996323,r=Math.sqrt(1-y*y),x=r*Math.cos(a),z=r*Math.sin(a);add([cx+x*rx,cy+y*ry,cz+z*rz],[x/Math.max(rx,.001),y/Math.max(ry,.001),z/Math.max(rz,.001)],kind)}}
function tube(path,r,kind=0,steps=220,around=12){if(typeof DENSITY!=='undefined'&&DENSITY<1){steps=Math.max(14,Math.round(steps*DENSITY));around=Math.max(4,Math.round(around*Math.max(.5,Math.sqrt(DENSITY))))}const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};for(let j=0;j<=steps;j++){const t=j/steps*(path.length-1),i=Math.min(path.length-2,Math.floor(t)),f=t-i,a=path[i],b=path[i+1],p=a.map((v,k)=>v+(b[k]-v)*f),lo=path[Math.max(0,i-1)],hi=path[Math.min(path.length-1,i+2)],d=norm(hi.map((v,k)=>v-lo[k]));const ref=Math.abs(d[2])<.88?[0,0,1]:[0,1,0],u=norm([d[1]*ref[2]-d[2]*ref[1],d[2]*ref[0]-d[0]*ref[2],d[0]*ref[1]-d[1]*ref[0]]),v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];for(let q=0;q<around;q++){const a2=q/around*Math.PI*2,c=Math.cos(a2),sn=Math.sin(a2),nn=[u[0]*c+v[0]*sn,u[1]*c+v[1]*sn,u[2]*c+v[2]*sn];add([p[0]+r*nn[0],p[1]+r*nn[1],p[2]+r*nn[2]],nn,kind)}}}
function box(cx,cy,cz,sx,sy,sz,kind=0,detail=38){detail=Math.max(8,Math.round(detail*Math.sqrt(DENSITY)));for(let face=0;face<6;face++)for(let j=0;j<detail;j++)for(let i=0;i<detail;i++){const u=((i+.5)/detail-.5),v=((j+.5)/detail-.5),p=[cx,cy,cz],n=[0,0,0];if(face<2){p[0]+=(face?1:-1)*sx/2;p[1]+=u*sy;p[2]+=v*sz;n[0]=face?1:-1}else if(face<4){p[1]+=(face===2?1:-1)*sy/2;p[0]+=u*sx;p[2]+=v*sz;n[1]=face===2?1:-1}else{p[2]+=(face===4?1:-1)*sz/2;p[0]+=u*sx;p[1]+=v*sy;n[2]=face===4?1:-1}add(p,n,kind)}}
function torus(R,r,kind=0,axis='y',count=2200){count=Math.max(300,Math.round(count*DENSITY));const golden=Math.PI*(3-Math.sqrt(5));for(let i=0;i<count;i++){const a=i*golden,b=(i+.5)*golden*1.61803398875,rr=R+r*Math.cos(b),x=rr*Math.cos(a),z=rr*Math.sin(a),y=r*Math.sin(b);let p=[x,y,z],n=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];if(axis==='x'){p=[y,x,z];n=[n[1],n[0],n[2]]}if(axis==='z'){p=[x,z,y];n=[n[0],n[2],n[1]]}add(p,n,kind)}}
function wing(side){const count=Math.max(600,Math.round(7600*DENSITY));for(let i=0;i<count;i++){const u=(i+.5)/count,v=((i*0.61803398875)%1),span=1.55*u,chord=(.12+.8*Math.sin(u*Math.PI))*(1-v),x=side*(.16+span),y=.12+v*chord-.25*u,z=-.10+.16*Math.sin(u*Math.PI)+v*.035;if(v<.86&&Math.abs(y)<chord+.04)add([x,y,z],[side*.15,.12,1],1)}}
function build(){
const type=cfg[0];
if(type==='radar'){
 /* Original security-lab radar: concentric scopes, azimuth spokes and tracked targets. */
 for(let ring=0;ring<5;ring++)torus(.24+ring*.22,.012,ring%3,'z',2100);
 for(let spoke=0;spoke<24;spoke++){const a=spoke*Math.PI/12,x=Math.cos(a),y=Math.sin(a);tube([[0,0,0],[x*1.22,y*1.22,0]],.007,spoke%4===0?3:1,54,6)}
 for(let node=0;node<14;node++){const a=node*2.39996323,r=.30+(node%5)*.18;ell(Math.cos(a)*r,Math.sin(a)*r,.08,.035,.035,.025,node%3,150)}
 ell(0,0,.08,.12,.12,.08,3,500);
 }else if(type==='dragon'){
 const body=[];for(let i=0;i<=48;i++){const t=i/48;body.push([-.10+Math.sin(t*5.4)*.34+t*.30,.62-t*2.0,Math.cos(t*4.4)*.13])}
 tube(body,.115,0,760,18);ell(.02,.66,.04,.28,.23,.24,0,2600);ell(.02,.77,.17,.20,.12,.12,1,1000);
 ell(-.16,.67,.245,.075,.055,.035,2,420);ell(.19,.67,.245,.075,.055,.035,2,420);
 ell(0,.47,.25,.17,.07,.10,0,800);
 for(const s of [-1,1]){tube([[s*.12,.78,.08],[s*.22,.99,.04],[s*.34,1.18,.02],[s*.28,1.28,.0]],.038,2,150,10);tube([[s*.18,.53,.18],[s*.38,.49,.27],[s*.58,.42,.28]],.018,3,120,8);tube([[s*.12,.48,.2],[s*.18,.30,.32],[s*.24,.22,.33]],.022,2,100,9);
 const leg=[[s*.20,.05,0],[s*.43,-.08,.04],[s*.55,-.36,.08]];tube(leg,.065,0,140,12);for(let c=-1;c<=1;c++)tube([[s*.55,-.36,.08],[s*(.58+c*.09),-.48,.16],[s*(.62+c*.10),-.53,.18]],.022,3,55,8)}
 wing(-1);wing(1);
 for(let i=0;i<28;i++){const t=i/28,y=.45-t*1.48,x=Math.sin(t*5.4)*.34+t*.30; tube([[x,y,.1],[x-.07,y-.10,.20],[x-.13,y-.18,.16]],.018,2,30,7);ell(x,y,.1,.105,.045,.09,1,110)}
 tube([[.10,-1.20,.1],[.42,-1.42,.12],[.70,-1.38,.1],[.94,-1.15,.08],[1.08,-1.04,.06]],.052,0,240,12);
 }else if(type==='phone'){
 box(0,0,0,.96,1.92,.17,0,55);box(0,0,.095,.84,1.75,.025,1,50);box(0,.81,.12,.18,.025,.018,3,16);ell(0,-.82,.12,.04,.04,.02,2,220);
 for(let i=0;i<15;i++){const y=.62-i*.085;const len=.18+(.12+(i%4)*.08);tube([[-.34,y,.14],[-.34+len,y,.14]],.009,i%3,25,7)}
 for(let i=0;i<3;i++)ell(-.22+i*.22,-.61,.14,.027,.027,.014,2,120);
 }else if(type==='workstation'){
 box(0,.20,0,1.85,1.30,.14,0,48);box(0,.20,.085,1.68,1.12,.025,1,55);box(0,-.55,-.04,.20,.55,.22,2,28);box(0,-.84,0,1.20,.10,.58,2,35);
 for(let i=0;i<8;i++){const y=.62-i*.14;tube([[-.68,y,.12],[.02+(i%3)*.12,y,.12],[.36+(i%2)*.2,y,.12]],.012,i%3,65,7)}ell(-.70,.68,.12,.025,.025,.012,3,160);
 }else if(type==='matrix'){
 torus(.68,.035,0,'y',3400);torus(.68,.035,1,'x',3400);torus(.68,.035,2,'z',3400);ell(0,0,0,.25,.25,.25,3,1800);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*.95,y=Math.sin(a)*.95;ell(x,y,0,.105,.105,.105,i%3,300);tube([[0,0,0],[x*.72,y*.72,.02],[x,y,0]],.018,1,65,7)}
 }else if(type==='server'){
 for(let rack=0;rack<3;rack++){const x=(rack-1)*.58;box(x,0,0,.48,1.75,.56,0,30);for(let j=0;j<5;j++){const y=-.68+j*.32;box(x,y,.29,.39,.22,.025,1,20);for(let k=0;k<3;k++)ell(x-.13+k*.12,y,.315,.018,.018,.01,k===0?2:3,70)}}
 }else if(type==='orbit'){
 ell(0,0,0,.36,.36,.36,2,2800);torus(.86,.035,0,'y',4200);torus(1.08,.028,1,'x',4200);torus(1.28,.018,3,'z',4200);ell(.86,.12,0,.105,.105,.105,3,500);ell(-.58,-.62,.05,.07,.07,.07,1,300);
 }else if(type==='core'){
 ell(0,0,0,.50,.50,.50,0,4200);torus(.88,.035,1,'x',4200);torus(.88,.035,2,'y',4200);torus(.88,.035,3,'z',4200);for(let i=0;i<10;i++){const a=i*Math.PI/5;const x=Math.cos(a),y=Math.sin(a);tube([[x*.45,y*.45,0],[x*.88,y*.88,.05]],.018,1,100,8);ell(x*.98,y*.98,0,.06,.06,.06,2,250)}
 }else if(type==='shield'){
 for(let i=0;i<9;i++){const y=.88-i*.20,w=.65*Math.sqrt(Math.max(.05,1-Math.pow((y+.05)/1.0,2)));tube([[-w,y,.04],[w,y,.04]],.018,i%2,120,8)}
 tube([[-.65,.88,0],[-.60,.20,0],[-.40,-.48,0],[0,-1.02,0],[.40,-.48,0],[.60,.20,0],[.65,.88,0]],.05,0,600,13);
 tube([[-.28,-.02,.13],[-.04,-.30,.16],[.36,.30,.15]],.045,2,240,11);
 }else if(type==='signal'){
 ell(0,.55,0,.11,.11,.11,2,800);for(let i=1;i<=4;i++)torus(.22*i,.018,i%3,'z',2200);tube([[0,-.92,0],[0,.35,0]],.055,0,220,12);ell(0,-.92,0,.12,.12,.12,3,700);
 }else if(type==='lock'){
 box(0,-.36,0,1.12,.78,.34,0,50);box(0,-.36,.19,.96,.62,.035,1,42);torus(.37,.065,2,'z',2600);tube([[-.37,-.02,0],[-.37,.35,0],[-.25,.61,0],[0,.72,0],[.25,.61,0],[.37,.35,0],[.37,-.02,0]],.055,0,340,13);ell(0,-.36,.25,.075,.10,.035,3,450);
 }else if(type==='dashboard'){
 box(0,0,0,1.9,1.25,.15,0,52);box(0,0,.085,1.72,1.08,.025,1,50);for(let i=0;i<6;i++){const x=-.68+i*.27;tube([[x,-.40,.13],[x,-.08+Math.sin(i*1.4)*.30,.13],[x+.1,.25,.13]],.018,i%3,90,8)}torus(.25,.025,2,'z',1800);
 }else{torus(1,.15,0,'y',5200);torus(1,.09,1,'x',4200);torus(1,.05,2,'z',3200);ell(0,0,0,.22,.22,.22,3,1800)}
}

build();
/* EVOLVE-grade finishing pass: surface etching, structural filaments and volumetric atmosphere.
   These are real WebGL points, not CSS overlays; each family keeps its own visual grammar. */
{
 const type=cfg[0];
 const line=(a,b,r=.009,kind=2,steps=80)=>tube([a,b],r,kind,steps,7);
 const halo=(cx,cy,cz,rx,ry,rz,count=1200,kind=3)=>{
  count=Math.max(150,Math.round(count*DENSITY));
  for(let i=0;i<count;i++){const y=1-2*(i+.5)/count,a=i*2.39996323,q=Math.sqrt(1-y*y),x=q*Math.cos(a),z=q*Math.sin(a);
   add([cx+x*rx,cy+y*ry,cz+z*rz],[x,y,z],kind)}
 };
 if(type==='radar'){
  /* Radar sweep ticks and target lock brackets — no mascot silhouette. */
  for(let i=0;i<48;i++){const a=i*Math.PI/24,x=Math.cos(a),y=Math.sin(a);line([x*1.10,y*1.10,.02],[x*1.22,y*1.22,.02],.008,i%4===0?3:2,22)}
  for(let i=0;i<6;i++){const a=i*1.047,x=Math.cos(a),y=Math.sin(a);tube([[x*.50,y*.50,.10],[x*.62,y*.50,.10],[x*.62,y*.62,.10]],.012,3,30,6)}
  halo(0,0,-.08,1.38,1.38,.18,1800,1);
 }else if(type==='dragon'){
  /* articulated scale rows, wing spars, dorsal light-spines and whisker filaments */
  for(let row=0;row<19;row++){const t=row/18,y=.48-t*1.65,x=Math.sin(t*5.4)*.34+t*.30,z=Math.cos(t*4.4)*.13;
   for(let col=-2;col<=2;col++){const xx=x+col*.047;ell(xx,y,z+.095,.027,.034,.018,(row+col)%3===0?3:1,34)}}
  for(const s of [-1,1]){for(let vein=0;vein<8;vein++){const u=.12+vein*.105;line([s*(.16+1.48*u),.12+.03*u,-.02],[s*(.16+1.48*u),.12+.12+.58*Math.sin(u*Math.PI),.02],.009,2,34)}
   line([s*.16,.75,.16],[s*.58,1.04,.10],.012,3,90)}
  halo(0,.15,-.12,1.45,1.35,.55,1800,3);
 }else if(type==='phone'){
  /* precision bezel, sensor island, screen scan lines and side keys */
  for(const s of [-1,1]){line([s*.47,-.82,.02],[s*.47,.82,.02],.014,2,120);line([s*.47,-.76,.11],[s*.47,.76,.11],.008,3,120)}
  for(let i=0;i<18;i++){const y=.66-i*.075;line([-.31,y,.155],[.31,y,.155],.004,i%4===0?3:2,24)}
  box(0,.84,.135,.34,.075,.018,3,18);halo(0,0,-.18,.72,1.15,.30,1300,3);
 }else if(type==='workstation'){
  /* monitor bezel, terminal glyph rails, chassis ventilation and keyboard grid */
  for(let i=0;i<13;i++){const x=-.72+i*.12;line([x,-.32,.12],[x,.68,.12],.004, i%3===0?3:2,40)}
  for(let i=0;i<24;i++){const x=-.54+(i%12)*.098,y=-.92+Math.floor(i/12)*.085;box(x,y,.31,.065,.035,.018,i%4===0?3:1,7)}
  for(let i=0;i<9;i++)line([-.78,-.48+i*.035,.11],[.78,-.48+i*.035,.11],.004,2,90);
 }else if(type==='matrix'){
  /* radial circuit spokes and a fine spherical coordinate lattice */
  for(let ring=0;ring<5;ring++){const r=.34+ring*.18;torus(r,.006,ring%2?2:3,'y',850);torus(r,.006,ring%2?1:3,'x',850)}
  for(let i=0;i<32;i++){const a=i*Math.PI/16,x=Math.cos(a),y=Math.sin(a);line([x*.28,y*.28,.06],[x*1.08,y*1.08,.02],.006,i%3,60)}
  halo(0,0,0,1.42,1.42,1.05,1800,3);
 }else if(type==='server'){
  /* rack rails, patch-panel ports, cable looms and status lights */
  for(let rack=0;rack<3;rack++){const x=(rack-1)*.58;line([x-.22,.88,.31],[x-.22,-.88,.31],.012,2,100);line([x+.22,.88,.31],[x+.22,-.88,.31],.012,2,100);
   for(let j=0;j<8;j++){const y=-.72+j*.205;for(let k=0;k<5;k++)ell(x-.14+k*.07,y,.335,.012,.012,.009,k===0?3:1,26)}}
  for(let i=0;i<7;i++){const x=-.72+i*.24;tube([[x,.84,-.28],[x+.08,.55,-.38],[x+.08,-.55,-.38],[x,-.84,-.28]],.012,i%3,110,7)}
 }else if(type==='orbit'){
  /* orbital rails, satellite panels and a dense central stellar corona */
  for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);line([x*.42,y*.42,.02],[x*1.38,y*1.38,.02],.006,i%3,90);ell(x*(.9+(i%3)*.12),y*(.9+(i%3)*.12),.04,.045,.045,.045,i%3,140)}
  halo(0,0,0,.53,.53,.53,2200,3);
 }else if(type==='core'){
  /* nested geodesic meridians, connector bridges and bright node clusters */
  for(let i=0;i<18;i++){const a=i*Math.PI/9,x=Math.cos(a),y=Math.sin(a);line([x*.48,y*.48,-.25],[x*.48,y*.48,.25],.007,2,45);ell(x*.88,y*.88,.02,.035,.035,.035,3,80)}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;torus(.56,.008,i%2?'1':'2','y',700)}
  halo(0,0,0,.64,.64,.64,2000,3);
 }else if(type==='shield'){
  /* layered shield contour, tessellated protection mesh and energy spine */
  const outline=[[-.72,.92,.03],[-.67,.18,.03],[-.43,-.55,.03],[0,-1.12,.03],[.43,-.55,.03],[.67,.18,.03],[.72,.92,.03]];
  tube(outline,.018,2,720,8);
  for(let i=0;i<11;i++){const y=.72-i*.15,w=.68*Math.sqrt(Math.max(.05,1-Math.pow((y+.08)/1.1,2)));line([-w,y,.08],[w,y,.08],.006, i%2?1:3,70)}
  for(let i=0;i<8;i++){const x=-.48+i*.137;line([x,.68,.04],[x*.35,-.75,.04],.004,2,60)}
 }else if(type==='signal'){
  /* radio-wave shells, waveform trace and beacon pulse rings */
  for(let i=0;i<5;i++){torus(.18+i*.19,.009, i%2?1:3,'z',1250)}
  const wave=[];for(let i=0;i<=120;i++){const x=-.82+i/120*1.64;wave.push([x,-.42+Math.sin(i*.22)*(.10+.08*Math.sin(i*.035)),.16])}tube(wave,.018,2,560,8);
  halo(0,.55,0,.42,.42,.25,800,3);
 }else if(type==='lock'){
  /* precision shackle ribs, keyway, perimeter trace and tumblers */
  for(let i=0;i<7;i++){const x=-.30+i*.10;line([x,-.02,.12],[x,.48,.12],.006,2,55)}
  box(0,-.36,.27,.78,.44,.018,3,34);
  for(let i=0;i<5;i++)ell(-.24+i*.12,-.36,.30,.018,.018,.008,1,38);
  halo(0,-.22,0,.78,.78,.35,950,3);
 }else if(type==='dashboard'){
  /* data panels, chart grids, telemetry traces and radial gauge ticks */
  for(let i=0;i<8;i++)line([-.78,-.50+i*.13,.13],[.78,-.50+i*.13,.13],.004,2,80);
  for(let i=0;i<12;i++){const x=-.72+i*.13;line([x,-.48,.14],[x,.50,.14],.003,1,40)}
  const trace=[];for(let i=0;i<=90;i++){const x=-.72+i/90*1.44;trace.push([x,.18+Math.sin(i*.17)*.13+Math.sin(i*.047)*.16,.17])}tube(trace,.012,3,360,7);
  halo(0,0,-.18,1.2,.9,.30,1200,3);
 }else{
  /* VESPER: multi-axis particle gyroscope with fine orbital meridians */
  for(let i=0;i<7;i++){torus(.55+i*.105,.009,i%3,'y',1600);torus(.55+i*.105,.007,(i+1)%3,'x',1400)}
  for(let i=0;i<24;i++){const a=i*Math.PI/12;ell(Math.cos(a)*1.12,Math.sin(a)*1.12,0,.035,.035,.035,i%3,80)}
  halo(0,0,0,1.32,1.32,.72,2400,3);
 }
 /* Animated depth ribbons: three independently moving orbital trails sit at front, middle,
    and rear depth planes. These particles remain part of the WebGL scene, not CSS decoration. */
 for(let layer=0;layer<3;layer++){
  const radius=.88+layer*.19,z=-.34+layer*.34;
  for(let i=0;i<150;i++){
   const t=i/149,a=-1.15+t*Math.PI*1.72+layer*.72;
   const r=radius+.035*Math.sin(t*Math.PI*8+layer);
   add([Math.cos(a)*r,Math.sin(a)*r*.62,z+.045*Math.sin(a*2.1)],[Math.cos(a),Math.sin(a),.25],4);
  }
 }
 /* shared micro-particle field gives every sculpture depth and a readable silhouette in space */
 for(let i=0,microN=Math.max(60,Math.round(260*DENSITY));i<microN;i++){const a=rnd()*Math.PI*2,y=(rnd()*2-1)*1.35,r=1.28+rnd()*.42;
  const p=[Math.cos(a)*r,y,Math.sin(a)*r*.62-.18];add(p,[Math.cos(a),0,Math.sin(a)],i%7===0?3:1)}
}
const N=points.length,STR=16,data=new Float32Array(N*STR);
for(let i=0;i<N;i++){const o=i*STR,p=points[i],a=p.p,n=p.n;data.set([a[0],a[1],a[2],n[0],n[1],n[2],(rnd()*2-1)*3,(rnd()*2-1)*3,(rnd()*2-1)*2,p.s,p.kind,.85+rnd()*.3,0,a[0],a[1],a[2]],o)}
const VS=`attribute vec3 aPos;attribute vec3 aNorm;attribute vec3 aScatter;attribute vec3 aMeta;attribute vec3 aTarget;uniform float uTime,uForm,uAspect,uDpr,uScale,uPulseT,uPalette,uMorph,uMotion;uniform vec2 uRot,uMouse,uPulseP,uSceneOffset;varying vec3 vCol;varying float vA;const vec3 BLUE=vec3(.12,.46,1.),PINK=vec3(1.,.16,.62),ICE=vec3(.62,.82,1.),CYAN=vec3(.08,.88,1.),TEAL=vec3(.06,.95,.72),GREEN=vec3(.06,.96,.58),VIOLET=vec3(.62,.28,1.),RED=vec3(1.,.22,.32),GOLD=vec3(1.,.66,.16),VESPER_GREEN=vec3(.06,.96,.58),VESPER_BLUE=vec3(.08,.48,1.),VESPER_VIOLET=vec3(.62,.28,1.);mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}void main(){float seed=aMeta.x,kind=aMeta.y;vec3 p=aPos,n=aNorm;float f=clamp((uForm-seed*.45)/.55,0.,1.);f=f*f*(3.-2.*f);p=mix(mix(aScatter,aPos,f),aTarget,smoothstep(0.,1.,uMorph));p+=n*(sin(uTime*1.2)*.006*uMotion);p+=.004*uMotion*vec3(sin(uTime*1.7+aPos.y*2.4),cos(uTime*1.3+aPos.x*2.1),sin(uTime*1.1+aPos.z*2.6));p+=(1.-f)*.25*uMotion*vec3(sin(uTime*.8),cos(uTime*.9),0.);mat3 R=rotY(uRot.x)*rotX(uRot.y);vec3 q=R*p,nn=R*n;float cam=3.4,w=cam-q.z,persp=cam/w;vec2 s=q.xy*persp*uScale;s.x/=uAspect;s+=uMouse*.035;s+=uSceneOffset;float age=uTime-uPulseT;float pulse=age>0.&&age<2.0?exp(-pow((length((s-uPulseP)*vec2(uAspect,1.))-age*.72)*8.,2.))*(1.-age/2.):0.;s+=normalize((s-uPulseP)+vec2(.0001))*.045*pulse*vec2(1./uAspect,1.);gl_Position=vec4(s,clamp(-q.z*.08,-.12,.12),1.);if(kind>3.5){float orbit=atan(p.y,p.x)+uTime*(.14+aMeta.z*.08);float radius=length(p.xy);p.xy=vec2(cos(orbit),sin(orbit))*radius;p.z+=.045*sin(uTime*1.35+aScatter.x*1.7);}float d1=max(dot(nn,normalize(vec3(-.9+.28*sin(uTime*.35)+uMouse.x*.22,.2+uMouse.y*.12,.45))),0.),d2=max(dot(nn,normalize(vec3(.95+.18*cos(uTime*.28),-.35+uMouse.y*.10,.45))),0.),rim=pow(1.-max(nn.z,0.),2.5),d4=max(dot(nn,normalize(vec3(0.,.9,.5))),0.);vec3 cA=BLUE,cB=PINK,cC=ICE;if(uPalette>.5){cA=CYAN;cB=TEAL;cC=ICE;}if(uPalette>1.5){cA=BLUE;cB=CYAN;cC=VIOLET;}if(uPalette>2.5){cA=RED;cB=GOLD;cC=ICE;}if(uPalette>3.5){cA=GREEN;cB=TEAL;cC=ICE;}if(uPalette>4.5){cA=VIOLET;cB=BLUE;cC=ICE;}if(uPalette>5.5){cA=CYAN;cB=VIOLET;cC=ICE;}if(uPalette>6.5){cA=TEAL;cB=CYAN;cC=ICE;}if(uPalette>7.5){cA=BLUE;cB=CYAN;cC=ICE;}if(uPalette>8.5){cA=BLUE;cB=VIOLET;cC=ICE;}if(uPalette>9.5){cA=CYAN;cB=BLUE;cC=TEAL;}if(uPalette>10.5){cA=PINK;cB=VIOLET;cC=ICE;}if(uPalette>11.5){cA=VESPER_GREEN;cB=VESPER_BLUE;cC=VESPER_VIOLET;}vec3 col=cA*pow(d1,1.6)*1.7+cB*pow(d2,1.6)*1.6+cC*pow(d4,2.)*.55+cC*rim*.55+PINK*rim*.4+BLUE*pow(d4,2.)*.3+vec3(.03,.04,.08);float band=exp(-pow((q.y-sin(uTime*.55)*1.1)*9.,2.));col+=cC*band*.65;col=mix(col,kind<.5?cA:cB,.13);vCol=col*2.25;vA=(kind>3.5?.52:(kind>1.5?.72:.9))*(.90+.10*sin(uTime*1.2+aPos.y*3.));float size=(aMeta.z*.9+.8)*(1.+q.z*.3)*uDpr*(uScale/.62);gl_PointSize=size*(1.65+band*1.1+pulse*2.0+(kind>3.5?1.05:0.));}`;
const FS=`precision mediump float;varying vec3 vCol;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;float a=1.0-smoothstep(.34,.50,d);a=a*a;gl_FragColor=vec4(vCol*a*vA,a*vA);}`;
function shader(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
let U={},geometryBuffer=null;function initializeGL(){const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,VS));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('program link failed');gl.useProgram(pr);const b=gl.createBuffer();geometryBuffer=b;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);const attr=(name,size,off)=>{const l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,STR*4,off*4)};attr('aPos',3,0);attr('aNorm',3,3);attr('aScatter',3,6);attr('aMeta',3,9);attr('aTarget',3,13);U={};['uTime','uForm','uAspect','uDpr','uScale','uPulseT','uPalette','uMorph','uMotion','uRot','uMouse','uPulseP','uSceneOffset'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);}
try{initializeGL();
let w=1,h=1,dpr=1,raf=0,visible=true,form=.88,rx=0,ry=0,tx=0,ty=0,pulseT=-10,px=0,py=0,fallbackStop=null,viewMorph=1,morphStarted=0,palette=profile.palette,viewScale=1;const baseGeometry=points.map(p=>p.p.slice());const reducedQuery=matchMedia('(prefers-reduced-motion: reduce)');let reduced=reducedQuery.matches;const t0=performance.now(),clock=()=>((performance.now()-t0)/1000);
function resize(){const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl.viewport(0,0,canvas.width,canvas.height)}
function draw(){raf=0;if(!visible||document.hidden)return;const t=clock();if(viewMorph<1)viewMorph=Math.min(1,(performance.now()-morphStarted)/780);rx+=(tx-rx)*.055;ry+=(ty-ry)*.055;if(!reduced)form=Math.min(1,form+.009);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.uTime,reduced?2:t);gl.uniform1f(U.uForm,reduced?1:form);gl.uniform1f(U.uAspect,w/h);gl.uniform1f(U.uDpr,dpr);const wide=w/h>1.15;const compact=['auth.html','dashboard.html'].includes(page);const sceneScale=(compact?.38:(wide?.66:.70))*profile.scale;gl.uniform1f(U.uScale,sceneScale*viewScale);gl.uniform1f(U.uPalette,palette);gl.uniform1f(U.uMorph,viewMorph);gl.uniform1f(U.uMotion,profile.motion);if(viewMorph>=1&&host.dataset.sceneState==='transitioning')host.dataset.sceneState='ready';gl.uniform2f(U.uSceneOffset,wide?(compact?.48:.48):0,0);gl.uniform1f(U.uPulseT,pulseT);gl.uniform2f(U.uRot,.15*profile.spin*Math.sin(t*.35)+rx*.72-(wide?.12:0),.07*profile.spin*Math.sin(t*.27)-ry*.30);gl.uniform2f(U.uMouse,tx,ty);gl.uniform2f(U.uPulseP,px,py);gl.drawArrays(gl.POINTS,0,N);if(!reduced)raf=requestAnimationFrame(draw)}
function pulse(){pulseT=clock();if(reduced)draw()}
const viewPalettes={all:profile.palette,networking:0,security:7,soc:10,linux:1,ubuntu:2,kali:3,bash:9,developer:5,cloud:6,database:8,network:0};
function viewPoint(i,key){
 const t=i/N,a=i*2.39996323,ring=(i%9)/9;
 if(key==='network'||key==='networking'){const r=.30+ring*.92;return [Math.cos(a)*r,Math.sin(a)*r,Math.sin(a*1.7)*.16]}
 if(key==='security'){const y=1.05-2.1*t,w=.72*Math.sqrt(Math.max(.04,1-Math.pow(y/1.2,2)));return [Math.sin(a)*w,y,Math.cos(a)*.07]}
 if(key==='soc'){const r=.18+(i%7)/7*1.08;return [Math.cos(a)*r,Math.sin(a)*r,.025*Math.sin(a*3)]}
 if(key==='linux'){const row=Math.floor(t*9),col=(i%17)/17;return [-.82+col*1.64,-.88+row*.22,.08+.025*Math.sin(a)]}
 if(key==='ubuntu'){const r=.34+ring*.76;return [Math.cos(a)*r,Math.sin(a)*r,Math.sin(a*1.8)*.16] }
 if(key==='kali'){const r=.16+ring*1.08;return [Math.cos(a)*r,Math.sin(a)*r,.04*Math.sin(i*.1)]}
 if(key==='bash'){const row=Math.floor(t*18),col=(i%41)/41;return [-.88+col*1.76,.82-row*.095,.08]}
 if(key==='developer'){const r=.36+ring*.78;return [Math.cos(a)*r,Math.sin(a)*r,Math.sin(a*2)*.24]}
 if(key==='cloud'){const l=i%3,cx=[-.42,0,.42][l],cy=[-.05,.20,-.04][l],r=.38+ring*.16;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r*.72,Math.sin(a*1.4)*.18]}
 if(key==='database'){const level=i%5,y=-.72+level*.36,r=.48+ring*.22;return [Math.cos(a)*r,y,Math.sin(a)*r*.32]}
 return baseGeometry[i];
}
function setView(key){
 const view=String(key||'all').toLowerCase();if(!Object.prototype.hasOwnProperty.call(viewPalettes,view))return;
 for(let i=0;i<N;i++){const p=viewPoint(i,view),o=i*STR+13;data[o]=p[0];data[o+1]=p[1];data[o+2]=p[2]}
 gl.bindBuffer(gl.ARRAY_BUFFER,geometryBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
 palette=viewPalettes[view];viewScale=view==='all'?1:.94;viewMorph=0;morphStarted=performance.now();
 host.dataset.sceneView=view;host.dataset.sceneState='transitioning';pulse();
 if(reduced){viewMorph=1;draw()}else schedule();
}
document.addEventListener('mosta:view',event=>setView(event.detail&&event.detail.view));
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-category],[data-filter],[data-scene-view],[data-tab]');
 if(!control)return;
 const key=control.dataset.sceneView||control.dataset.category||control.dataset.filter||control.dataset.tab;
 if(key)setView(key);
},true);
function schedule(){if(visible&&!document.hidden&&!reduced&&!raf)raf=requestAnimationFrame(draw)}
function onContextLost(event){event.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;visible=false;host.dataset.sceneState='context-lost';fallbackStop=startFallback(canvas,true)}
function onContextRestored(){try{initializeGL();if(fallbackStop){fallbackStop();fallbackStop=null}canvas.style.display='';visible=!document.hidden;host.dataset.renderer='webgl';host.dataset.sceneState='ready';resize();draw();schedule()}catch(e){console.error('MOSTA WebGL restore failed',e);host.dataset.sceneState='restore-failed';if(!fallbackStop)fallbackStop=startFallback(canvas,true)}}
canvas.addEventListener('webglcontextlost',onContextLost,false);canvas.addEventListener('webglcontextrestored',onContextRestored,false);
function coord(e){const r=canvas.getBoundingClientRect();return [((e.clientX-r.left)/r.width)*2-1,-(((e.clientY-r.top)/r.height)*2-1)]}
const onPointerMove=e=>{const p=coord(e);tx=p[0];ty=p[1]};
const onPointerLeave=()=>{tx=ty=0};
const onPointerDown=e=>{if(!e.target.closest('a,button,input,select,textarea,label'))pulse()};
host.addEventListener('pointermove',onPointerMove,{passive:true});
host.addEventListener('pointerleave',onPointerLeave);
host.addEventListener('pointerdown',onPointerDown,{passive:true});
const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)schedule();else if(raf){cancelAnimationFrame(raf);raf=0}}):null;
if(io)io.observe(host);
const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{resize();if(reduced)draw();else schedule()}):null;
if(ro)ro.observe(host);
const onResize=()=>{resize();draw()};
const onVisibility=()=>{if(!document.hidden)schedule()};
const onMotionChange=e=>{reduced=e.matches;if(reduced){if(raf)cancelAnimationFrame(raf);raf=0;draw()}else schedule()};
addEventListener('resize',onResize,{passive:true});
document.addEventListener('visibilitychange',onVisibility);
if(reducedQuery.addEventListener)reducedQuery.addEventListener('change',onMotionChange);
else if(reducedQuery.addListener)reducedQuery.addListener(onMotionChange);
host.dataset.scene=page;
host.dataset.sceneView='default';
host.dataset.renderer='webgl';
host.dataset.sceneState='ready';
resize();draw();schedule();

}catch(e){console.error('MOSTA EVOLVE scene error',e);host.dataset.scene=page;host.dataset.sceneState='initialization-failed';host.classList.add('scene-fallback');if(!host.querySelector('.mosta-scene-fallback-canvas'))startFallback(canvas)}
})();