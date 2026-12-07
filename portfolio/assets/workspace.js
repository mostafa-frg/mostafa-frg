/* Workspace top bar (desktop rail layout): breadcrumb, command search and quick links. Progressive enhancement only. */
(function(){
  if(!window.matchMedia)return;
  if(!matchMedia('(min-width:1121px)').matches){mobileTabs();return;}
  var top=document.querySelector('.top');if(!top||document.querySelector('.ws-bar'))return;
  var title=(document.title||'MOSTA').split(/\s[—|-]\s/);
  var page=title.length>1?title[0]:title[0];
  var bar=document.createElement('div');bar.className='ws-bar';
  bar.innerHTML='<div class="ws-crumb"><span>MOSTA</span><i>/</i><b></b></div><div class="ws-actions"><button type="button" class="ws-search" aria-label="Open command search"><span>Search tools and pages</span><kbd>⌘⇧K</kbd></button><a class="ws-link" href="tools.html">Tool library</a><a class="ws-link ws-primary" href="auth.html">Workspace</a></div>';
  bar.querySelector('b').textContent=page;
  bar.querySelector('.ws-search').addEventListener('click',function(){var t=document.querySelector('.palette-trigger');if(t)t.click();});
  top.insertAdjacentElement('afterend',bar);
  function mobileTabs(){
    if(document.querySelector('.ws-tabs'))return;
    var cur=(location.pathname.split('/').pop()||'index.html');
    var items=[['index.html','Home','\u2302'],['tools.html','Tools','\u2692'],['systems.html','Systems','\u2318'],['projects.html','Labs','\u25A6'],['auth.html','Account','\u263A']];
    var nav=document.createElement('nav');nav.className='ws-tabs';nav.setAttribute('aria-label','Quick navigation');
    items.forEach(function(it){var a=document.createElement('a');a.href=it[0];if(it[0]===cur)a.setAttribute('aria-current','page');var i=document.createElement('i');i.setAttribute('aria-hidden','true');i.textContent=it[2];var s=document.createElement('span');s.textContent=it[1];a.appendChild(i);a.appendChild(s);nav.appendChild(a);});
    document.documentElement.appendChild(nav);document.body.classList.add('has-tabs');
  }
})();
