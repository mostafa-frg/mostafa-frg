/* Workspace top bar (desktop rail layout): breadcrumb, command search and quick links. Progressive enhancement only. */
(function(){
  if(!window.matchMedia)return;
  var mobile=!matchMedia('(min-width:1121px)').matches;
  if(mobile)mobileTabs();
  var top=document.querySelector('.top');
  if(!mobile&&top&&!document.querySelector('.ws-bar'))buildBar(top);
  function buildBar(top){
  var title=(document.title||'MOSTA').split(/\s[—|-]\s/);
  var page=title.length>1?title[0]:title[0];
  var bar=document.createElement('div');bar.className='ws-bar';
  bar.innerHTML='<div class="ws-crumb"><span>MOSTA</span><i>/</i><b></b></div><div class="ws-actions"><button type="button" class="ws-search" aria-label="Open command search"><span>Search tools and pages</span><kbd>⌘⇧K</kbd></button><a class="ws-link" href="tools.html">Tool library</a><a class="ws-link ws-primary" href="auth.html">Workspace</a></div>';
  bar.querySelector('b').textContent=page;
  bar.querySelector('.ws-search').addEventListener('click',function(){var t=document.querySelector('.palette-trigger');if(t)t.click();});
  top.insertAdjacentElement('afterend',bar);
  }
  function mobileTabs(){
    if(document.querySelector('.ws-tabs'))return;
    var cur=(location.pathname.split('/').pop()||'index.html');
    var items=[['index.html','Home','\u2302'],['tools.html','Tools','\u2692'],['systems.html','Systems','\u2318'],['projects.html','Labs','\u25A6'],['auth.html','Account','\u263A']];
    var nav=document.createElement('nav');nav.className='ws-tabs';nav.setAttribute('aria-label','Quick navigation');
    items.forEach(function(it){var a=document.createElement('a');a.href=it[0];if(it[0]===cur)a.setAttribute('aria-current','page');var i=document.createElement('i');i.setAttribute('aria-hidden','true');i.textContent=it[2];var s=document.createElement('span');s.textContent=it[1];a.appendChild(i);a.appendChild(s);nav.appendChild(a);});
    document.documentElement.appendChild(nav);document.body.classList.add('has-tabs');
  }
  /* default to the calm light theme unless the visitor chose one */
  try{
    var saved=localStorage.getItem('mosta-theme');
    if(saved!=='light'&&saved!=='dark'&&!document.body.dataset.theme&&document.body.classList.contains('portal')){document.body.dataset.theme='light';var sw=document.getElementById('themeSwitch');if(sw){sw.textContent='\u263C LIGHT';sw.setAttribute('aria-pressed','true');}}
  }catch(e){}
  /* 3D tilt on pointer devices, reveal-on-scroll with depth */
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var sel='.panel,.project,.terminal-tool-card,.domain-card,.directory-tool,.quick-link,.card,.cap';
  function wire(root){
    if(reduce)return;
    var els=(root||document).querySelectorAll(sel);
    var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.08}):null;
    els.forEach(function(el){
      if(el.__ws)return;el.__ws=1;
      if(io&&el.getBoundingClientRect().top>innerHeight*.9){el.classList.add('ws3d');io.observe(el);}
      if(matchMedia('(hover:hover) and (pointer:fine)').matches){
        el.addEventListener('pointermove',function(ev){var r=el.getBoundingClientRect();var x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;el.style.setProperty('--ry',(x*7).toFixed(2)+'deg');el.style.setProperty('--rx',(-y*7).toFixed(2)+'deg');});
        el.addEventListener('pointerleave',function(){el.style.setProperty('--ry','0deg');el.style.setProperty('--rx','0deg');});
      }
    });
  }
  wire();
  if('MutationObserver' in window){var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(wire,120);}).observe(document.body,{childList:true,subtree:true});}
})();
