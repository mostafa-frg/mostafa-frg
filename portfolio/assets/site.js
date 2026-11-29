(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const menu=$('#menuToggle'),nav=$('#siteNav');
if(menu&&nav){
 menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus();}});
}
$$('[data-year]').forEach(el=>el.textContent=String(new Date().getFullYear()));
const main=$('main');
if(main&&!main.id)main.id='main-content';
if(main&&!$('.skip-link')){const a=document.createElement('a');a.className='skip-link';a.href='#main-content';a.textContent='Skip to content';document.body.prepend(a);}
const navRoot=$('.nav');
if(navRoot){
 let actions=$('.nav-actions');
 if(!actions){actions=document.createElement('div');actions.className='nav-actions';navRoot.append(actions);}
 if(!$('#themeSwitch')){
  const themeButton=document.createElement('button');themeButton.type='button';themeButton.id='themeSwitch';themeButton.className='theme-switch';themeButton.setAttribute('aria-label','Toggle color theme');themeButton.textContent='◐ DARK';actions.append(themeButton);
 }
 if(!$('#openPalette')){
  const paletteButton=document.createElement('button');paletteButton.type='button';paletteButton.id='openPalette';paletteButton.className='palette-trigger';paletteButton.setAttribute('aria-label','Open quick navigation');paletteButton.textContent='⌘ ⇧ K';actions.append(paletteButton);
 }
}
const theme=$('#themeSwitch');
let saved=null;try{saved=localStorage.getItem('mosta-theme')}catch{}
if(saved==='light'||saved==='dark')document.body.dataset.theme=saved;
const syncTheme=()=>{if(theme){const light=document.body.dataset.theme==='light';theme.textContent=light?'☼ LIGHT':'◐ DARK';theme.setAttribute('aria-pressed',String(light));}};
syncTheme();
theme?.addEventListener('click',()=>{document.body.dataset.theme=document.body.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('mosta-theme',document.body.dataset.theme)}catch{}syncTheme();});
const progress=document.createElement('div');progress.className='top-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
const top=document.createElement('button');top.className='to-top';top.type='button';top.textContent='↑';top.setAttribute('aria-label','Back to top');document.body.append(top);
top.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));
const header=$('.top');
let ticking=false;
const onScroll=()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%';header?.classList.toggle('scrolled',scrollY>12);top.classList.toggle('show',scrollY>420);ticking=false;});};
addEventListener('scroll',onScroll,{passive:true});onScroll();
const reveal=$$('.card,.panel,.notice,.hero .wrap,.project,.cap');
if(!reduce&&'IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.08,rootMargin:'0px 0px -24px 0px'});reveal.forEach(el=>{el.classList.add('reveal-on-scroll');io.observe(el);});}
else reveal.forEach(el=>el.classList.add('visible'));
const page=location.pathname.split('/').pop()||'index.html';
const sceneNav=$('#siteNav');if(sceneNav&&!sceneNav.querySelector('a[href="vesper.html"]')){const link=document.createElement('a');link.href='vesper.html';link.textContent='VESPER';sceneNav.append(link);}
$$('#siteNav a').forEach(a=>{if(a.getAttribute('href')===page){a.classList.add('active');a.setAttribute('aria-current','page');}});
const cards=$$('.project[data-category]'),filters=$$('[data-filter]'),search=$('#projectSearch'),count=$('#projectCount');let active='all';
const applyFilters=()=>{const q=(search?.value||'').toLowerCase().trim();let shown=0;cards.forEach(card=>{const categories=(card.dataset.category||'').split(/\s+/);const ok=(active==='all'||categories.includes(active))&&(!q||((card.dataset.search||'')+' '+card.textContent).toLowerCase().includes(q));card.hidden=!ok;if(ok)shown++;});if(count)count.textContent=shown+' / '+cards.length+' PROJECTS';};
filters.forEach(btn=>btn.addEventListener('click',()=>{active=btn.dataset.filter||'all';filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));applyFilters();}));search?.addEventListener('input',applyFilters);if(cards.length)applyFilters();
const backdrop=document.createElement('div');backdrop.className='palette-backdrop';backdrop.innerHTML='<section class="palette-dialog" role="dialog" aria-modal="true" aria-label="Quick navigation"><input class="palette-input" type="search" placeholder="Search pages…" aria-label="Search pages"><nav class="palette-list" aria-label="Pages"></nav><p class="palette-hint">ESC TO CLOSE · CTRL / CMD + SHIFT + K TO OPEN</p></section>';document.body.append(backdrop);
const paletteInput=$('.palette-input'),paletteList=$('.palette-list');
const destinations=[['Overview','index.html'],['All tools','tools.html'],['Networking tools','tools.html?category=networking'],['Cybersecurity tools','tools.html?category=security'],['SOC & incident response','tools.html?category=soc'],['Linux & systems','tools.html?category=linux'],['Developer tools','tools.html?category=developer'],['Cloud & DevOps','tools.html?category=cloud'],['Database engineering','tools.html?category=database'],['Labs & playbooks','projects.html'],['Workspace','auth.html'],['Trust & privacy','security.html'],['Feedback & support','contact.html'],['VESPER — A Living Interface','vesper.html']];
destinations.forEach(([label,url])=>{const a=document.createElement('a');a.className='palette-link';a.href=url;const name=document.createElement('span'),arrow=document.createElement('span');name.textContent=label;arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');a.append(name,arrow);paletteList.append(a);});
const trigger=$('#openPalette');
const openPalette=()=>{backdrop.classList.add('open');paletteInput.value='';paletteList.querySelectorAll('a').forEach(a=>a.hidden=false);paletteInput.focus();};
const closePalette=()=>{backdrop.classList.remove('open');trigger?.focus();};
trigger?.addEventListener('click',openPalette);
backdrop.addEventListener('click',e=>{if(e.target===backdrop)closePalette();});
paletteInput.addEventListener('input',()=>{const q=paletteInput.value.toLowerCase().trim();paletteList.querySelectorAll('a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q));});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();}if(e.key==='Escape'&&backdrop.classList.contains('open'))closePalette();if(e.key==='Tab'&&backdrop.classList.contains('open')){const focusables=[paletteInput,...paletteList.querySelectorAll('a:not([hidden])')];if(!focusables.length)return;if(e.shiftKey&&document.activeElement===focusables[0]){e.preventDefault();focusables.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===focusables.at(-1)){e.preventDefault();paletteInput.focus();}}});

/* MOSTA page-specific 3D objects: native canvas projection, no external runtime. */
const scenePage=location.pathname.split('/').pop()||'index.html';
const sceneMap={
'tools.html':['toolbox','TOOL MATRIX','CONNECTED UTILITIES'],
'systems.html':['systems','SYSTEMS CORE','LINUX · SHELL · SERVICES'],
'terminal-tools.html':['terminal','COMMAND ENGINE','DESKTOP CLI'],
'kali.html':['kali','KALI WORKSTATION','AUTHORIZED SECURITY'],
'termux.html':['phone','TERMUX DEVICE','ANDROID · MOBILE TERMINAL'],
'projects.html':['orbit','PROJECT ORBIT','BUILD · TEST · VERIFY'],
'about.html':['core','PLATFORM ENGINE','LOCAL-FIRST ENGINEERING'],
'security.html':['shield','SECURITY SHIELD','PRIVACY · TRUST BOUNDARY'],
'contact.html':['signal','SIGNAL LINK','SUPPORT CHANNEL'],
'auth.html':['lock','IDENTITY LOCK','SECURE ACCESS'],
'dashboard.html':['dashboard','OPS CONSOLE','LIVE WORKSPACE'],
'404.html':['portal','ROUTE PORTAL','NAVIGATION SYSTEM']
};
function mountScene(host,kind,label,sub){
 if(!host||host.dataset.sceneReady)return;
 host.dataset.sceneReady='1';
 const canvas=document.createElement('canvas');canvas.className='mosta-scene-canvas';canvas.setAttribute('aria-hidden','true');
 const cap=document.createElement('div');cap.className='mosta-scene-caption';const a=document.createElement('span'),b=document.createElement('small');a.textContent=label;b.textContent=sub;cap.append(a,b);host.append(canvas,cap);
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w=1,h=1,dpr=1,t=0,px=0,py=0,active=true,raf=0;
 const palette=['#55d9f2','#7c9cff','#b8ff3b','#a78bfa'];
 const vertices=[],edges=[],faces=[];
 const V=(x,y,z)=>vertices.push([x,y,z]) - 1;
 const E=(a,b,c=0)=>edges.push([a,b,c]);
 const F=(ids,c=0)=>faces.push([ids,c]);
 function box(cx,cy,cz,sx,sy,sz,c=0){
  const n=vertices.length,x=sx/2,y=sy/2,z=sz/2;
  [[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].forEach(p=>V(cx+p[0],cy+p[1],cz+p[2]));
  [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(q=>E(n+q[0],n+q[1],c));
  [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,3,7,4]].forEach(q=>F(q.map(i=>n+i),c));
 }
 function rod(a,b,r=.025,c=0,steps=8){
  const n=vertices.length,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;
  let ux=-dy/len,uy=dx/len,uz=0;if(Math.hypot(ux,uy)<.01){ux=1;uy=0}
  const ul=Math.hypot(ux,uy,uz);ux/=ul;uy/=ul;uz/=ul;
  const vx=(dy*uz-dz*uy)/len,vy=(dz*ux-dx*uz)/len,vz=(dx*uy-dy*ux)/len;
  for(let j=0;j<2;j++)for(let i=0;i<steps;i++){const q=i*Math.PI*2/steps,p=j?b:a;V(p[0]+r*(ux*Math.cos(q)+vx*Math.sin(q)),p[1]+r*(uy*Math.cos(q)+vy*Math.sin(q)),p[2]+r*(uz*Math.cos(q)+vz*Math.sin(q)))}
  for(let i=0;i<steps;i++){E(n+i,n+(i+1)%steps,c);E(n+steps+i,n+steps+(i+1)%steps,c);E(n+i,n+steps+i,c)}
 }
 function sphere(cx,cy,cz,r,c=0,seg=12,rings=7){
  const n=vertices.length;
  for(let j=1;j<rings;j++){const ph=Math.PI*j/rings;for(let i=0;i<seg;i++){const th=2*Math.PI*i/seg;V(cx+r*Math.sin(ph)*Math.cos(th),cy+r*Math.cos(ph),cz+r*Math.sin(ph)*Math.sin(th))}}
  for(let j=0;j<rings-2;j++)for(let i=0;i<seg;i++){const a=n+j*seg+i,b=n+j*seg+(i+1)%seg;E(a,b,c);E(a,a+seg,c)}
  for(let i=0;i<seg;i++)E(n+(rings-2)*seg+i,n+(rings-2)*seg+(i+1)%seg,c);
  for(let i=0;i<seg;i++){E(n+i,n+seg+i,c);E(n+(rings-2)*seg+i,n+(rings-1)*seg+i,c)}
 }
 function torus(R,r,c=0,major=32,minor=8,axis='y'){
  const n=vertices.length;
  for(let i=0;i<major;i++){const u=2*Math.PI*i/major;for(let j=0;j<minor;j++){const v=2*Math.PI*j/minor,rad=R+r*Math.cos(v),x=rad*Math.cos(u),z=rad*Math.sin(u),y=r*Math.sin(v);if(axis==='x')V(y,x,z);else if(axis==='z')V(x,z,y);else V(x,y,z)}}
  for(let i=0;i<major;i++)for(let j=0;j<minor;j++){const a=n+i*minor+j,b=n+i*minor+(j+1)%minor,d=n+((i+1)%major)*minor+j;E(a,b,c);E(a,d,c)}
 }
 function screen(cx,cy,cz,wid,hei,c=0){
  box(cx,cy,cz,wid,hei,.06,c);box(cx,cy,cz+.045,wid*.84,hei*.82,.018,(c+1)%4);
 }
 function build(){
  if(kind==='toolbox'){
   box(0,0,0,1.45,1.02,.72,0);box(0,.59,0,.62,.2,.82,2);box(-.48,.08,.39,.34,.3,.08,1);box(0,.08,.39,.34,.3,.08,2);box(.48,.08,.39,.34,.3,.08,3);
   rod([-.5,.55,0],[-.5,.88,0],.035,1);rod([.5,.55,0],[.5,.88,0],.035,1);
  }else if(kind==='systems'){
   rod([0,-1.15,0],[0,1.15,0],.12,1,12);
   for(let i=0;i<3;i++){const y=-.8+i*.8;torus(.48,.035, i%3,32,6);for(let j=0;j<24;j++){const a=j*Math.PI/12;const yy=y+(j/24-.5)*.72;V(Math.cos(a)*.48,yy,Math.sin(a)*.48);if(j)E(vertices.length-2,vertices.length-1,i%3)}}
   box(0,-1.25,0,.65,.12,.65,2);box(0,1.25,0,.65,.12,.65,2);
  }else if(kind==='terminal'){
   screen(0,.12,0,1.55,1.08,0);box(0,-.58,-.02,1.8,.12,.72,2);rod([-.35,-.52,0],[.35,-.52,0],.025,1);
   for(let i=0;i<4;i++)rod([-.52,-.25+i*.16,.08],[.25+(i%2)*.35,-.25+i*.16,.08],.012,i%3);
  }else if(kind==='kali'){
   box(0,-.62,0,1.65,.12,.82,1);box(0,-.02,-.34,1.5,1.12,.09,0);box(0,-.02,-.285,1.3,.9,.025,2);
   for(let i=0;i<5;i++)rod([-.5,-.32+i*.14,-.26],[.15+(i%2)*.3,-.32+i*.14,-.26],.012,i%3);
   sphere(.58,.38,-.24,.075,2,10,5);
  }else if(kind==='phone'){
   box(0,0,0,.92,1.7,.18,0);box(0,0,.105,.78,1.48,.035,1);box(0,.58,.13,.24,.025,.02,2);
   for(let i=0;i<5;i++)rod([-.27,-.35+i*.15,.14],[.12+(i%2)*.22,-.35+i*.15,.14],.012,i%3);
   sphere(0,-.72,.12,.045,2,10,5);
  }else if(kind==='orbit'){
   sphere(0,0,0,.55,1,20,12);torus(.92,.025,0,48,6);torus(1.12,.018,2,48,6);
   sphere(.95,.12,0,.12,2,12,7);sphere(-.68,.4,.35,.09,3,12,7);
  }else if(kind==='core'){
   box(0,0,0,1.15,1.15,1.15,0);box(0,0,0,.72,.72,.72,2);sphere(0,0,0,.28,1,16,9);
   torus(.9,.022,3,40,6,'x');torus(.9,.022,1,40,6,'z');
  }else if(kind==='shield'){
   const n=vertices.length;[[-.62,.75,0],[.62,.75,0],[.52,-.05,0],[0,-.88,0],[-.52,-.05,0],[-.62,.75,.16],[.62,.75,.16],[.52,-.05,.16],[0,-.88,.16],[-.52,-.05,.16]].forEach(p=>V(...p));
   [[0,1],[1,2],[2,3],[3,4],[4,0],[5,6],[6,7],[7,8],[8,9],[9,5],[0,5],[1,6],[2,7],[3,8],[4,9]].forEach(q=>E(n+q[0],n+q[1],0));
   F([n,n+1,n+2,n+3,n+4],1);rod([0,.25,.08],[0,-.35,.08],.035,2);rod([-.23,-.04,.08],[0,-.35,.08],.035,2);rod([0,-.35,.08],[.27,.1,.08],.035,2);
  }else if(kind==='signal'){
   rod([0,-.95,0],[0,.42,0],.045,1);sphere(0,.55,0,.16,2,14,8);torus(.42,.025,0,36,6,'z');torus(.68,.02,3,36,6,'z');
   box(0,-.92,0,.72,.14,.55,1);rod([-.55,-.9,0],[.55,-.9,0],.035,1);
  }else if(kind==='lock'){
   box(0,-.35,0,1.05,.78,.32,0);torus(.36,.075,1,28,8,'z');box(0,-.34,.2,.12,.28,.04,2);sphere(0,-.52,.22,.065,2,10,6);
  }else if(kind==='dashboard'){
   screen(-.52,.12,0,.78,.72,0);screen(.52,.12,0,.78,.72,1);box(0,-.58,0,1.85,.12,.7,2);
   for(let i=0;i<6;i++)rod([-.78+i*.12,-.48,.08],[-.78+i*.12,-.1+Math.sin(i)*.18,.08],.018,2);
   sphere(0,.68,0,.13,2,12,7);
  }else if(kind==='portal'){
   box(-.52,0,0,.12,1.8,.22,0);box(.52,0,0,.12,1.8,.22,0);box(0,.84,0,1.15,.12,.22,0);box(0,-.84,0,1.15,.12,.22,0);
   torus(.32,.018,2,32,6,'z');rod([0,-1.15,0],[0,-.88,0],.025,1);
   for(let i=0;i<5;i++)rod([-.7+i*.35,-1.2-i*.1,.1],[-.7+i*.35,-1.2-i*.1,.1],.025,1);
  }else if(kind==='vesper'){
   torus(1.05,.2,0,64,12);torus(1.05,.12,1,64,10,'x');sphere(0,0,0,.2,3,16,9);
  }
 }
 build();
 const resize=()=>{const r=host.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0)};
 const draw=()=>{
  if(!active)return;t+=reduced?0:.008;ctx.clearRect(0,0,w,h);
  const wide=w>=820,scale=Math.min(w*(wide?.38:.44),h*(wide?.36:.40)),centerX=wide&&host.classList.contains('mosta-scene-page-hero')?w*.76:(wide?.74:.5),rot=t*.35+px*.42,tilt=.18+py*.22,projected=vertices.map(([x,y,z])=>{
   const X=x*Math.cos(rot)-z*Math.sin(rot),Z=x*Math.sin(rot)+z*Math.cos(rot),Y=y*Math.cos(tilt)-Z*Math.sin(tilt),D=y*Math.sin(tilt)+Z*Math.cos(tilt),pers=3.7/(3.7+D);
   return{x:centerX+X*scale*pers,y:h*.49+Y*scale*pers,z:D};
  });
  faces.forEach(([ids,c])=>{ctx.beginPath();ids.forEach((id,i)=>{const p=projected[id];if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)});ctx.closePath();ctx.fillStyle=palette[c%palette.length]+'12';ctx.fill()});
  edges.forEach(([ia,ib,c])=>{const a=projected[ia],b=projected[ib];ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=palette[c%palette.length];ctx.globalAlpha=.48+Math.max(0,1-(a.z+b.z)/2)*.22;ctx.lineWidth=kind==='vesper'?1.15:1.35;ctx.shadowBlur=kind==='vesper'?12:7;ctx.shadowColor=palette[c%palette.length];ctx.stroke()});
  ctx.shadowBlur=0;ctx.globalAlpha=1;
  projected.forEach((p,i)=>{if(i%3!==0)return;ctx.beginPath();ctx.arc(p.x,p.y,kind==='vesper'?1.8:1.25,0,Math.PI*2);ctx.fillStyle=palette[i%palette.length];ctx.globalAlpha=.7;ctx.fill()});
  ctx.globalAlpha=1;if(!reduced)raf=requestAnimationFrame(draw);
 };
 host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();px=((e.clientX-r.left)/r.width-.5)*2;py=((e.clientY-r.top)/r.height-.5)*2;if(reduced)draw()},{passive:true});
 host.addEventListener('pointerleave',()=>{px=py=0;if(reduced)draw()});
 const observer=new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active&&!reduced){cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}else cancelAnimationFrame(raf)});observer.observe(host);
 resize();addEventListener('resize',resize,{passive:true});draw();
}
if(scenePage!=='index.html'){
 const cfg=scenePage==='vesper.html'?['vesper','VESPER / PARTICLE MOTION','A LIVING INTERFACE']:sceneMap[scenePage];
 if(cfg){const host=scenePage==='vesper.html'?document.querySelector('#vesperStage'):document.querySelector('.directory-hero .wrap,.portal-hero .wrap,.hero .wrap,.auth-card,.dash-head');if(host){host.classList.add('mosta-scene-host');if(scenePage==='auth.html')host.classList.add('mosta-scene-auth');if(scenePage==='dashboard.html')host.classList.add('mosta-scene-dashboard');if(!['auth.html','dashboard.html','vesper.html'].includes(scenePage))host.classList.add('mosta-scene-page-hero');mountScene(host,...cfg)}}
}
})();