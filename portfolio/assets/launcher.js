/* Tool launcher: instant search with keyboard navigation, recent tools, live ticker and animated counters.
   Reads window.MOSTA_CATALOG exported by platform.js. Progressive enhancement: the page works without it. */
(function(){
  'use strict';
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var KEY='mosta-recent-tools';
  function recent(){try{return JSON.parse(localStorage.getItem(KEY)||'[]').slice(0,6)}catch(e){return[]}}
  function day(){return new Date().toISOString().slice(0,10)}
  function prog(){try{return JSON.parse(localStorage.getItem('mosta-progress')||'{}')}catch(e){return{}}}
  function mark(id){try{var o=prog();o.opened=o.opened||{};o.opened[id]=Date.now();o.days=o.days||[];var d=day();if(o.days.indexOf(d)<0)o.days.push(d);o.days=o.days.slice(-60);localStorage.setItem('mosta-progress',JSON.stringify(o))}catch(e){}}
  function streak(days){var n=0,t=new Date();for(;;){var d=t.toISOString().slice(0,10);if(days.indexOf(d)>-1){n++;t.setDate(t.getDate()-1)}else if(n===0&&days.indexOf(new Date(Date.now()-864e5).toISOString().slice(0,10))>-1){t.setDate(t.getDate()-1);n=0;var y=t.toISOString().slice(0,10);if(days.indexOf(y)<0)break;}else break}return n}
  function remember(id){mark(id);try{var r=recent().filter(function(x){return x!==id});r.unshift(id);localStorage.setItem(KEY,JSON.stringify(r.slice(0,6)))}catch(e){}}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function score(t,q){
    var n=t.name.toLowerCase(),tg=(t.tags||'').toLowerCase(),d=(t.desc||'').toLowerCase(),s=0;
    q.split(/\s+/).forEach(function(w){if(!w)return;
      if(n.indexOf(w)===0)s+=12;else if(n.indexOf(w)>-1)s+=8;
      if(t.id.indexOf(w)>-1)s+=6;if(tg.indexOf(w)>-1)s+=4;if(d.indexOf(w)>-1)s+=1;});
    return s;
  }
  function init(){
    var cat=window.MOSTA_CATALOG;if(!cat||!cat.length)return;
    var cats=window.MOSTA_CATEGORIES||{};
    var input=document.getElementById('homeToolSearch');
    if(input&&!input.__launcher){input.__launcher=1;wire(input,cat,cats);}
    ticker(cat);paths(cat,cats);counters();
  }
  function wire(input,cat,cats){
    var box=input.closest('.portal-search');if(!box)return;
    var panel=el('div','lx-panel');panel.setAttribute('role','listbox');panel.id='lxPanel';panel.hidden=true;
    box.appendChild(panel);
    input.setAttribute('aria-controls','lxPanel');input.setAttribute('aria-expanded','false');
    var items=[],active=-1;
    function open(list,title){
      panel.textContent='';items=list;active=list.length?0:-1;
      if(title)panel.appendChild(el('div','lx-title',title));
      list.forEach(function(t,i){
        var a=el('a','lx-item');a.href='tools.html?tool='+encodeURIComponent(t.id);a.setAttribute('role','option');
        a.appendChild(el('span','lx-sym',t.symbol));
        var b=el('span','lx-body');b.appendChild(el('strong','',t.name));b.appendChild(el('small','',(cats[t.cat]||t.cat)));a.appendChild(b);
        a.appendChild(el('kbd','lx-go','↵'));
        a.addEventListener('click',function(){remember(t.id)});
        a.addEventListener('mousemove',function(){set(i)});
        a.style.setProperty('--i',i);panel.appendChild(a);
      });
      if(!list.length)panel.appendChild(el('div','lx-empty','No tool matches. Try a protocol, file or command name.'));
      panel.hidden=false;input.setAttribute('aria-expanded','true');set(active);
    }
    function set(i){active=i;[].forEach.call(panel.querySelectorAll('.lx-item'),function(a,j){a.classList.toggle('on',j===i);if(j===i)a.setAttribute('aria-selected','true');else a.removeAttribute('aria-selected')})}
    function close(){panel.hidden=true;input.setAttribute('aria-expanded','false')}
    function show(){
      var q=input.value.trim().toLowerCase();
      if(!q){var r=recent().map(function(id){return cat.filter(function(t){return t.id===id})[0]}).filter(Boolean);
        if(r.length)open(r,'RECENT');else open(cat.slice(0,6),'POPULAR');return;}
      var res=cat.map(function(t){return[t,score(t,q)]}).filter(function(x){return x[1]>0}).sort(function(a,b){return b[1]-a[1]}).slice(0,7).map(function(x){return x[0]});
      open(res,res.length+(res.length===1?' RESULT':' RESULTS'));
    }
    input.addEventListener('focus',show);input.addEventListener('input',show);
    input.addEventListener('keydown',function(e){
      if(e.key==='ArrowDown'){e.preventDefault();if(panel.hidden)show();else set(Math.min(items.length-1,active+1));}
      else if(e.key==='ArrowUp'){e.preventDefault();set(Math.max(0,active-1));}
      else if(e.key==='Escape'){close();}
      else if(e.key==='Enter'&&!panel.hidden&&active>-1&&items[active]){e.preventDefault();e.stopImmediatePropagation();remember(items[active].id);location.href='tools.html?tool='+encodeURIComponent(items[active].id);}
    },true);
    document.addEventListener('click',function(e){if(!box.contains(e.target))close()});
    document.addEventListener('keydown',function(e){if(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')){e.preventDefault();input.focus();input.select();}});
    /* typed placeholder */
    if(!reduce){var ex=['subnet calculator','sshd config audit','jwt decode','nmap command','cron expression','pam stack audit','dockerfile review'],ei=0,ci=0,del=false,base='Find a tool: ';
      (function tick(){if(document.activeElement===input||input.value){setTimeout(tick,1200);return;}
        var w=ex[ei];ci+=del?-1:1;input.placeholder=base+w.slice(0,ci)+'▌';
        var d=del?35:75;if(!del&&ci===w.length){del=true;d=1400}else if(del&&ci===0){del=false;ei=(ei+1)%ex.length;d=300}
        setTimeout(tick,d)})();}
  }
  function ticker(cat){
    var host=document.querySelector('.evolve-hero');if(!host||document.querySelector('.lx-ticker'))return;
    var t=el('div','lx-ticker');t.setAttribute('aria-hidden','true');var tr=el('div','lx-track');
    var pick=cat.slice(0,48);for(var k=0;k<2;k++)pick.forEach(function(x){var s=el('span','lx-chip');s.appendChild(el('b','',x.symbol));s.appendChild(document.createTextNode(' '+x.name));tr.appendChild(s)});
    t.appendChild(tr);host.insertAdjacentElement('afterend',t);
  }

  function paths(cat,cats){
    if(document.querySelector('.px-section'))return;
    var anchor=document.querySelector('.quick-grid');anchor=anchor&&anchor.closest('section,.section,div.wrap');if(!anchor)return;
    var pr=prog(),opened=pr.opened||{},days=pr.days||[];
    var keys=Object.keys(cats).filter(function(k){return k!=='all'&&cat.some(function(t){return t.cat===k})});
    var sec=el('section','px-section');var w=el('div','wrap');sec.appendChild(w);
    var head=el('div','px-head');var h=el('div');h.appendChild(el('span','px-eyebrow','LEARNING PATHS'));h.appendChild(el('h2','','Pick a path. Open tools. Track progress.'));head.appendChild(h);
    var st=el('div','px-stats');
    var done=cat.filter(function(t){return opened[t.id]}).length;
    var started=keys.filter(function(k){return cat.some(function(t){return t.cat===k&&opened[t.id]})}).length;
    [['TOOLS',cat.length],['OPENED',done],['PATHS STARTED',started],['DAY STREAK',streak(days)]].forEach(function(x){var b=el('div','px-stat');b.appendChild(el('b','',String(x[1])));b.appendChild(el('span','',x[0]));st.appendChild(b)});
    head.appendChild(st);w.appendChild(head);
    var grid=el('div','px-grid');
    keys.forEach(function(k,i){
      var list=cat.filter(function(t){return t.cat===k}),o=list.filter(function(t){return opened[t.id]}).length,pct=Math.round(o/list.length*100);
      var a=el('a','px-card');a.href='tools.html?category='+encodeURIComponent(k);a.style.setProperty('--i',i);
      var top=el('div','px-top');top.appendChild(el('span','px-sym',(list[0]&&list[0].symbol&&list[0].symbol.slice(0,4))||k.slice(0,3).toUpperCase()));
      var lvl=list.length>=30?'LARGE':list.length>=12?'MEDIUM':'COMPACT';top.appendChild(el('span','px-tag px-'+lvl.toLowerCase(),lvl));a.appendChild(top);
      a.appendChild(el('h3','',cats[k]));
      a.appendChild(el('p','px-meta',list.length+(list.length===1?' tool':' tools')+' \u00B7 '+o+' opened'));
      var bar=el('div','px-bar');var fill=el('i','');fill.style.setProperty('--w',pct+'%');bar.appendChild(fill);a.appendChild(bar);
      a.appendChild(el('span','px-go',o?'CONTINUE \u2192':'START PATH \u2192'));grid.appendChild(a);
    });
    w.appendChild(grid);anchor.parentNode.insertBefore(sec,anchor);
    var dg=document.querySelector('.domain-grid');if(dg){dg.classList.add('lx-hidden');var pv=dg.previousElementSibling;if(pv&&pv.classList.contains('section-head'))pv.classList.add('lx-hidden');}
  }
  function counters(){
    if(reduce)return;
    [].forEach.call(document.querySelectorAll('#homeToolTotal,[data-home-count]'),function(n){
      if(n.__c)return;var m=(n.textContent||'').match(/\d+/);if(!m)return;n.__c=1;var end=+m[0],pre=n.textContent.replace(/\d+/,'{n}'),t0=null;
      function f(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1100),v=Math.round(end*(1-Math.pow(1-p,3)));n.textContent=pre.replace('{n}',v);if(p<1)requestAnimationFrame(f)}
      requestAnimationFrame(f);});
  }
  document.addEventListener('mosta:catalog',init);if(window.MOSTA_CATALOG)init();
  /* tools page: record opened tool via deep link and focus search with "/" */
  var p=new URLSearchParams(location.search);if(p.get('tool'))remember(p.get('tool'));
  /* cursor spotlight on cards + magnetic buttons */
  if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.addEventListener('pointermove',function(e){
      var c=e.target.closest&&e.target.closest('.panel,.project,.terminal-tool-card,.domain-card,.directory-tool,.quick-link,.card,.cap');
      if(c){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');}
      var b=e.target.closest&&e.target.closest('.btn,.ws-link,.ws-search,.theme-switch');
      if(b){var q=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-q.left-q.width/2)*.12).toFixed(1)+'px,'+((e.clientY-q.top-q.height/2)*.18).toFixed(1)+'px)';}
    },{passive:true});
    document.addEventListener('pointerout',function(e){var b=e.target.closest&&e.target.closest('.btn,.ws-link,.ws-search,.theme-switch');if(b)b.style.transform='';},{passive:true});
  }
})();
