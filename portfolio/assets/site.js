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

/* MOSTA dimensional scenes: procedural 3D projection, no third-party runtime. */
const scenePage=location.pathname.split('/').pop()||'index.html';
const sceneMap={
'tools.html':['network','TOOL MATRIX','CONNECTED UTILITIES'],'systems.html':['helix','SYSTEMS CORE','LINUX · SHELL · SERVICES'],
'terminal-tools.html':['terminal','COMMAND ENGINE','DESKTOP CLI'],'kali.html':['kali','KALI LAB','AUTHORIZED SECURITY'],
'termux.html':['device','MOBILE TERMINAL','ANDROID · TERMUX'],'projects.html':['orbit','PROJECT ORBIT','BUILD · TEST · VERIFY'],
'about.html':['core','PLATFORM MODEL','LOCAL-FIRST ENGINEERING'],'security.html':['shield','TRUST BOUNDARY','PRIVACY · SECURITY'],
'contact.html':['signal','SIGNAL LINK','SUPPORT CHANNEL'],'auth.html':['lock','IDENTITY GATE','SECURE ACCESS'],
'dashboard.html':['dashboard','OPS MONITOR','LIVE WORKSPACE'],'404.html':['portal','ROUTE FINDER','NAVIGATION SYSTEM'],'lab.html':['lab','LAB FIELD','CONTROLLED EXPERIMENTS']};
function mountScene(host,kind,label,sub){
 if(!host||host.dataset.sceneReady)return;host.dataset.sceneReady='1';
 const canvas=document.createElement('canvas');canvas.className='mosta-scene-canvas';canvas.setAttribute('aria-hidden','true');
 const cap=document.createElement('div');cap.className='mosta-scene-caption';const a=document.createElement('span'),b=document.createElement('small');a.textContent=label;b.textContent=sub;cap.append(a,b);host.append(canvas,cap);
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let w=1,h=1,dpr=1,t=0,px=0,py=0,active=true;
 const n=kind==='vesper'?230:84,pts=Array.from({length:n},(_,i)=>({a:i*2.399963,r:Math.sqrt((i+.5)/n),p:i*.71}));
 const resize=()=>{const r=host.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0)};
 const project=(x,y,z,rot)=>{const X=x*Math.cos(rot)-z*Math.sin(rot),Z=x*Math.sin(rot)+z*Math.cos(rot),tilt=.34+py*.15,Y=y*Math.cos(tilt)-Z*Math.sin(tilt),D=y*Math.sin(tilt)+Z*Math.cos(tilt),s=2.5/(3.7+D);return{x:w*.53+X*s*Math.min(w,h)*.44+px*10,y:h*.49+Y*s*Math.min(w,h)*.44,r:Math.max(.7,2.5*s),z:D}};
 const draw=()=>{if(!active)return;t+=reduced?0:.009;ctx.clearRect(0,0,w,h);const rot=t*.4+px*.2,pal=kind==='vesper'?['#55f0b0','#42c7ff','#a78bfa']:['#42c7ff','#668cff','#a78bfa'];let arr=[];
 pts.forEach((p,i)=>{let x,y,z=0,q=p.a+t*.2,r=p.r;switch(kind){
 case'vesper':case'orbit':{let a=p.a*2,rr=kind==='vesper'?1.12+.12*Math.sin(a*2+t):.92+.1*Math.sin(a*3);x=Math.cos(a)*rr;y=Math.sin(a)*rr;z=.3*Math.sin(a*2+p.p);break}
 case'network':case'dashboard':{let a=p.a*2,rr=.3+(i%9)*.1;x=Math.cos(a)*rr;y=Math.sin(a)*rr;z=.2*Math.sin(i+t);break}
 case'helix':{let a=p.a*2.4+t*.3;x=Math.cos(a)*.8;y=(r-.5)*2.2;z=Math.sin(a)*.8;break}
 case'terminal':case'lab':{let q=i%12;x=(q%4-1.5)*.42;y=(Math.floor(q/4)-1)*.42;z=(Math.floor(i/12)%3-1)*.7;break}
 case'device':{let a=p.a*2.2;x=Math.cos(a)*.45;y=Math.sin(a)*.95;z=.15*Math.sin(a*2);break}
 default:{let a=p.a*2,rr=.8*(.55+.45*Math.sin(a*2));x=Math.cos(a)*rr;y=Math.sin(a)*rr;z=.2*Math.sin(a*3)}
 }arr.push(project(x,y,z,rot))});
 if(['network','dashboard','signal'].includes(kind)){ctx.lineWidth=.7;ctx.strokeStyle='rgba(91,160,255,.18)';for(let i=0;i<arr.length;i+=3)for(let j=i+1;j<Math.min(i+8,arr.length);j+=2){let a=arr[i],b=arr[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<Math.min(w,h)*.23){ctx.globalAlpha=1-d/(Math.min(w,h)*.23);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}}
 ctx.globalAlpha=1;arr.forEach((p,i)=>{ctx.beginPath();ctx.fillStyle=pal[i%3];ctx.globalAlpha=.42+Math.max(0,1-p.z)*.4;ctx.shadowBlur=kind==='vesper'?13:8;ctx.shadowColor=pal[i%3];ctx.arc(p.x,p.y,p.r*(kind==='vesper'?1.4:1),0,Math.PI*2);ctx.fill()});ctx.shadowBlur=0;ctx.globalAlpha=1;if(!reduced)requestAnimationFrame(draw)};
 host.addEventListener('pointermove',e=>{let r=host.getBoundingClientRect();px=((e.clientX-r.left)/r.width-.5)*2;py=((e.clientY-r.top)/r.height-.5)*2;if(reduced)draw()},{passive:true});
 host.addEventListener('pointerleave',()=>{px=py=0});new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active&&!reduced)requestAnimationFrame(draw)}).observe(host);resize();addEventListener('resize',resize,{passive:true});draw();
}
if(scenePage!=='index.html'){let cfg=scenePage==='vesper.html'?['vesper','VESPER / PARTICLE MOTION','A LIVING INTERFACE']:sceneMap[scenePage];if(cfg){let host=scenePage==='vesper.html'?document.querySelector('#vesperStage'):document.querySelector('.directory-hero .wrap,.portal-hero .wrap,.hero .wrap,.auth-card,.dash-head');if(host){host.classList.add('mosta-scene-host');mountScene(host,...cfg)}}}

})();