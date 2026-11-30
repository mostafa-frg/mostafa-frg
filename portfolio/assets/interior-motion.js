/* MOSTA Interior Motion System — homepage EVOLVE is intentionally excluded. */
(()=>{'use strict';
const path=String(location.pathname||'').replace(/\/+$/,'').split('/').pop()||'index.html';
const route=path.endsWith('.html')?path:path+'.html';
if(route==='index.html')return;
const supported=new Set(['tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','about.html','security.html','contact.html','auth.html','dashboard.html','404.html','vesper.html']);
if(!supported.has(route)||!document.body)return;
const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement;
const body=document.body;
body.dataset.mostaMotion=route.replace('.html','');
body.classList.add('mosta-motion-enabled');
const progress=document.createElement('div');
progress.className='mosta-scroll-progress';
progress.setAttribute('aria-hidden','true');
document.body.prepend(progress);
let scrollQueued=false;
function updateProgress(){
  scrollQueued=false;
  const max=Math.max(0,root.scrollHeight-window.innerHeight);
  const ratio=max?Math.min(1,Math.max(0,window.scrollY/max)):0;
  progress.style.transform='scaleX('+ratio.toFixed(4)+')';
}
function onScroll(){if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateProgress)}}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll,{passive:true});
updateProgress();
const navLinks=document.querySelectorAll('.navlinks a[href],nav a[href]');
for(const link of navLinks){
  try{
    const target=new URL(link.getAttribute('href'),location.href);
    const targetPath=target.pathname.replace(/\/+$/,'').split('/').pop()||'index.html';
    if(targetPath===route||targetPath.replace(/\.html$/,'')===route.replace(/\.html$/,'')){
      link.setAttribute('aria-current','page');
      link.classList.add('mosta-current-page');
    }
  }catch(_){}
}
const revealSelector='.project,.domain-card,.tool-card,.overview-card,.panel,.domain-grid > *, .projects-grid > *, .tool-grid > *';
const revealItems=[...document.querySelectorAll(revealSelector)].filter(el=>!el.closest('.mosta-motion-ignore'));
if(!reduced&&'IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('mosta-motion-visible');
        observer.unobserve(entry.target);
      }
    }
  },{rootMargin:'0px 0px -8% 0px',threshold:.08});
  revealItems.forEach((el,index)=>{
    el.classList.add('mosta-motion-reveal');
    el.style.setProperty('--mosta-reveal-order',String(index%7));
    observer.observe(el);
  });
}else{
  revealItems.forEach(el=>el.classList.add('mosta-motion-visible'));
}
if(!reduced&&matchMedia('(hover: hover) and (pointer: fine)').matches){
  let pointerFrame=0,lastTarget=null,lastX=50,lastY=50;
  document.addEventListener('pointermove',event=>{
    const target=event.target instanceof Element?event.target.closest('.project,.domain-card,.tool-card,.overview-card'):null;
    if(target!==lastTarget){
      if(lastTarget)lastTarget.classList.remove('mosta-pointer-active');
      lastTarget=target;
      if(lastTarget)lastTarget.classList.add('mosta-pointer-active');
    }
    if(!target)return;
    const rect=target.getBoundingClientRect();
    lastX=Math.max(0,Math.min(100,(event.clientX-rect.left)/Math.max(1,rect.width)*100));
    lastY=Math.max(0,Math.min(100,(event.clientY-rect.top)/Math.max(1,rect.height)*100));
    if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{
      pointerFrame=0;
      if(lastTarget){
        lastTarget.style.setProperty('--mosta-pointer-x',lastX+'%');
        lastTarget.style.setProperty('--mosta-pointer-y',lastY+'%');
      }
    });
  },{passive:true});
  document.addEventListener('pointerleave',()=>{
    if(lastTarget)lastTarget.classList.remove('mosta-pointer-active');
    lastTarget=null;
  },{passive:true});
}
body.classList.add('mosta-motion-ready');
})();