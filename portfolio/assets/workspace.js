/* Workspace top bar (desktop rail layout): breadcrumb, command search and quick links. Progressive enhancement only. */
(function(){
  if(!window.matchMedia||!matchMedia('(min-width:1121px)').matches)return;
  var top=document.querySelector('.top');if(!top||document.querySelector('.ws-bar'))return;
  var title=(document.title||'MOSTA').split(/\s[—|-]\s/);
  var page=title.length>1?title[0]:title[0];
  var bar=document.createElement('div');bar.className='ws-bar';
  bar.innerHTML='<div class="ws-crumb"><span>MOSTA</span><i>/</i><b></b></div><div class="ws-actions"><button type="button" class="ws-search" aria-label="Open command search"><span>Search tools and pages</span><kbd>⌘⇧K</kbd></button><a class="ws-link" href="tools.html">Tool library</a><a class="ws-link ws-primary" href="auth.html">Workspace</a></div>';
  bar.querySelector('b').textContent=page;
  bar.querySelector('.ws-search').addEventListener('click',function(){var t=document.querySelector('.palette-trigger');if(t)t.click();});
  top.insertAdjacentElement('afterend',bar);
})();
