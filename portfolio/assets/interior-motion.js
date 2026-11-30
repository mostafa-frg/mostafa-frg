/* MOSTA Interior Motion System — homepage EVOLVE is intentionally excluded. */
(()=>{'use strict';
const path=String(location.pathname||'').replace(/\/+$/,'').split('/').pop()||'index.html';
const route=path.endsWith('.html')?path:path+'.html';
if(route==='index.html')return;
const supported=new Set(['tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','about.html','security.html','contact.html','auth.html','dashboard.html','404.html','vesper.html']);
if(!supported.has(route)||!document.body)return;
const reducedQuery=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=!!(reducedQuery&&reducedQuery.matches);
const root=document.documentElement,body=document.body;
body.dataset.mostaMotion=route.replace('.html','');
body.classList.add('mosta-motion-enabled');
const progress=document.createElement('div');
progress.className='mosta-scroll-progress';progress.setAttribute('aria-hidden','true');body.prepend(progress);
const hero=document.querySelector('.portal-hero,.directory-hero,.hero,#vesperStage,.auth-card,.dash-head');
if(hero)hero.classList.add('mosta-motion-hero');
const heroCopy=hero&&hero.querySelector('.wrap, h1, .auth-title, .dash-title');
if(heroCopy)heroCopy.classList.add('mosta-hero-copy');
const nav=document.querySelector('.navlinks,nav');
if(nav)nav.classList.add('mosta-motion-nav');
let scrollQueued=false;
function updateProgress(){
 scrollQueued=false;const max=Math.max(0,root.scrollHeight-window.innerHeight);
 progress.style.transform='scaleX('+(max?Math.min(1,Math.max(0,window.scrollY/max)):0).toFixed(4)+')';
}
function onScroll(){if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateProgress)}}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});updateProgress();
for(const link of document.querySelectorAll('.navlinks a[href],nav a[href]')){
 try{const u=new URL(link.getAttribute('href'),location.href),p=u.pathname.replace(/\/+$/,'').split('/').pop()||'index.html';
 if(p===route||p.replace(/\.html$/,'')===route.replace(/\.html$/,'')){link.setAttribute('aria-current','page');link.classList.add('mosta-current-page')}}catch(_){}
}
const revealSelector='.project,.domain-card,.tool-card,.overview-card,.panel,.domain-grid > *, .projects-grid > *, .tool-grid > *, main>section>h2, main>section>p';
const revealItems=[...document.querySelectorAll(revealSelector)].filter(el=>!el.closest('.mosta-motion-ignore'));
if(!reduced&&'IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('mosta-motion-visible');observer.unobserve(entry.target)}},{rootMargin:'0px 0px -7% 0px',threshold:.06});
 revealItems.forEach((el,index)=>{el.classList.add('mosta-motion-reveal');el.style.setProperty('--mosta-reveal-order',String(index%8));observer.observe(el)});
}else revealItems.forEach(el=>el.classList.add('mosta-motion-visible'));
const finePointer=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if(!reduced&&finePointer){
 let frame=0,lastTarget=null,lastX=50,lastY=50,cursorX=0,cursorY=0;
 const aura=document.createElement('div');aura.className='mosta-cursor-aura';aura.setAttribute('aria-hidden','true');body.append(aura);
 document.addEventListener('pointermove',event=>{
  cursorX=event.clientX;cursorY=event.clientY;
  const target=event.target instanceof Element?event.target.closest('.project,.domain-card,.tool-card,.overview-card'):null;
  if(target!==lastTarget){if(lastTarget)lastTarget.classList.remove('mosta-pointer-active');lastTarget=target;if(lastTarget)lastTarget.classList.add('mosta-pointer-active')}
  if(target){const rect=target.getBoundingClientRect();lastX=Math.max(0,Math.min(100,(event.clientX-rect.left)/Math.max(1,rect.width)*100));lastY=Math.max(0,Math.min(100,(event.clientY-rect.top)/Math.max(1,rect.height)*100))}
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;aura.style.transform='translate3d('+(cursorX-150)+'px,'+(cursorY-150)+'px,0)';if(lastTarget){lastTarget.style.setProperty('--mosta-pointer-x',lastX+'%');lastTarget.style.setProperty('--mosta-pointer-y',lastY+'%')}});
 },{passive:true});
 document.addEventListener('pointerout',event=>{if(event.relatedTarget===null){if(lastTarget)lastTarget.classList.remove('mosta-pointer-active');lastTarget=null;aura.classList.add('mosta-cursor-hidden')}},{passive:true});
 document.addEventListener('pointerover',()=>aura.classList.remove('mosta-cursor-hidden'),{passive:true});
}
body.classList.add('mosta-motion-ready');
})();