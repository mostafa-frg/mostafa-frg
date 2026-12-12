(()=>{'use strict';
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
const CATS=['Frontend Development','Backend Development','Full-Stack Development','UI/UX Design','3D Web Development','Cybersecurity','Networking','Linux & Termux','Automation','AI Agents','Claude Code','MCP Servers','Cloudflare','DevOps','Debugging','Code Review'];
const PLAT=['claude','chatgpt','gemini','copilot','cursor','other'];
const S={user:null,cat:'',tab:'browse',favs:new Set(),cols:[],view:null,timer:0,cur:null};
const notice=(m,bad)=>{const n=$('#plNotice');n.textContent=m||'';n.hidden=!m;n.classList.toggle('pl-err',!!bad);};
const api=async(path,o={})=>{const h={};if(o.body!==undefined)h['content-type']='application/json';const r=await fetch(path,{method:o.method||'GET',headers:h,credentials:'same-origin',body:o.body===undefined?undefined:JSON.stringify(o.body)});let j=null;try{j=await r.json();}catch{}if(!r.ok){const e=new Error((j&&j.error)||('Request failed ('+r.status+')'));e.status=r.status;throw e;}return j;};
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true;}catch{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.className='pl-offscreen';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy');}catch{}a.remove();return ok;}};
const vars=b=>[...new Set([...b.matchAll(/\{\{\s*([a-zA-Z_][\w-]{0,30})\s*\}\}/g)].map(m=>m[1]))];
const fill=(b,v)=>b.replace(/\{\{\s*([a-zA-Z_][\w-]{0,30})\s*\}\}/g,(m,k)=>v[k]?v[k]:m);
const listPath=()=>S.user?'/api/prompts':'/api/public/prompts';
const qs=o=>{const p=new URLSearchParams();for(const[k,v]of Object.entries(o))if(v)p.set(k,v);const s=p.toString();return s?'?'+s:'';};

function card(p,grid){const c=el('article','pl-card');c.tabIndex=0;c.append(el('div','pl-cat',p.category),el('h3','',p.title),el('p','',p.description||p.preview));
 const tg=el('div','pl-tags');p.tags.slice(0,4).forEach(t=>tg.append(el('span','',t)));p.platforms.slice(0,3).forEach(t=>tg.append(el('span','',t)));c.append(tg);
 const f=el('div','pl-foot');const st=el('span',p.visibility==='public'?'pl-badge':'pl-draft',(p.featured?'★ FEATURED · ':'')+p.visibility.toUpperCase()+' · v'+p.version+' · '+p.usageCount+' uses');
 const a=el('div','pl-act');const cp=el('button','pl-mini','Copy');cp.type='button';cp.addEventListener('click',async e=>{e.stopPropagation();const full=await api((S.user?'/api/prompts/':'/api/public/prompts/')+p.id);const ok=await copy(full.prompt.body);cp.textContent=ok?'Copied':'Failed';if(S.user)api('/api/prompts/'+p.id+'/use',{method:'POST'}).catch(()=>{});setTimeout(()=>cp.textContent='Copy',1400);});
 a.append(cp);if(S.user){const fv=el('button','pl-mini'+(S.favs.has(p.id)?' on':''),'★');fv.type='button';fv.setAttribute('aria-label','Favorite');fv.addEventListener('click',async e=>{e.stopPropagation();const r=await api('/api/prompts/'+p.id+'/favorite',{method:'POST'});r.favorite?S.favs.add(p.id):S.favs.delete(p.id);fv.classList.toggle('on',r.favorite);});a.append(fv);}
 f.append(st,a);c.append(f);const open=()=>detail(p.id);c.addEventListener('click',open);c.addEventListener('keydown',e=>{if(e.key==='Enter')open();});grid.append(c);}
function render(grid,empty,list){grid.replaceChildren();list.forEach(p=>card(p,grid));empty.hidden=list.length>0;}

async function load(){const sort=$('#plSort').value,q={q:$('#plQ').value.trim(),category:S.cat,platform:$('#plPlatform').value,sort};
 try{const r=await api(listPath()+qs(q));if(r.favorites)S.favs=new Set(r.favorites);render($('#plGrid'),$('#plEmpty'),r.prompts);chips(r.categories);stats(r);}catch(e){backendDown(e);}}
function chips(cs){const box=$('#plChips');box.replaceChildren();const all=el('button','','All');all.type='button';all.setAttribute('aria-pressed',String(!S.cat));all.addEventListener('click',()=>{S.cat='';load();});box.append(all);
 (cs||CATS.map(name=>({name,count:0}))).forEach(c=>{const b=el('button','',c.name);b.type='button';b.append(el('small','',String(c.count)));b.setAttribute('aria-pressed',String(S.cat===c.name));b.addEventListener('click',()=>{S.cat=S.cat===c.name?'':c.name;load();});box.append(b);});}
let totals=null;function stats(r){if(!totals||!S.cat&&!$('#plQ').value){totals={n:r.prompts.length,c:(r.categories||[]).filter(x=>x.count).length};}
 const s=$('#plStats');s.replaceChildren();[['SHOWING',r.prompts.length],['CATEGORIES',(r.categories||[]).filter(x=>x.count).length],['PLATFORMS',PLAT.length-1]].forEach(([k,v])=>{const sp=el('span','',k+' ');sp.append(el('b','',String(v)));s.append(sp);});}
function backendDown(e){notice(e.status===401?'Sign in to use this feature.':'The library needs the MOSTA platform backend. Open the site at https://mostafa-frg.frh7977.workers.dev to browse and manage prompts.',true);}

async function detail(id){let p,vers=[];try{p=(await api((S.user?'/api/prompts/':'/api/public/prompts/')+id)).prompt;if(S.user)vers=(await api('/api/prompts/'+id+'/versions')).versions;}catch(e){notice(e.message,true);return;}
 S.cur=p;const box=$('#plDetail');box.replaceChildren();const t=el('h2','',p.title);t.id='plDTitle';box.append(el('div','pl-cat',p.category+' · v'+p.version+' · '+p.author),t,el('p','pl-hint',p.description));
 const pre=el('pre','pl-pre',p.body);const vs=vars(p.body),vals={};
 if(vs.length){const g=el('div','pl-vars');vs.forEach(v=>{const l=el('label','',v);const i=document.createElement('input');i.placeholder=v;i.maxLength=300;i.addEventListener('input',()=>{vals[v]=i.value;pre.textContent=fill(p.body,vals);});l.append(i);g.append(l);});box.append(g);}
 box.append(pre);const row=el('div','pl-row');
 const mk=(txt,fn,cls)=>{const b=el('button',cls||'btn',txt);b.type='button';b.addEventListener('click',()=>fn(b));row.append(b);return b;};
 mk(vs.length?'Copy filled prompt':'Copy prompt',async b=>{const ok=await copy(pre.textContent);b.textContent=ok?'Copied ✓':'Copy failed';if(S.user)api('/api/prompts/'+p.id+'/use',{method:'POST'}).catch(()=>{});setTimeout(()=>b.textContent=vs.length?'Copy filled prompt':'Copy prompt',1500);},'btn primary');
 if(S.user&&S.cols.length){const sel=document.createElement('select');sel.append(new Option('Add to collection…',''));S.cols.forEach(c=>sel.append(new Option(c.name,c.id)));sel.addEventListener('change',async()=>{if(!sel.value)return;await api('/api/prompts/collections/'+sel.value+'/'+p.id,{method:'PUT'});sel.value='';notice('Added to collection.');});row.append(sel);}
 if(S.user&&(S.user.role==='admin'||p.author===S.user.username)){mk('Edit',()=>{$('#plDrawer').hidden=true;editor(p);});mk('Delete',async()=>{if(!confirm('Delete this prompt and its history?'))return;await api('/api/prompts/'+p.id,{method:'DELETE'});$('#plDrawer').hidden=true;refreshAll();});}
 if(S.user&&S.user.role==='admin'){mk(p.visibility==='public'?'Unpublish':'Publish',async()=>{await api('/api/prompts/'+p.id,{method:'PUT',body:{visibility:p.visibility==='public'?'draft':'public'}});$('#plDrawer').hidden=true;refreshAll();});mk(p.featured?'Unfeature':'Feature',async()=>{await api('/api/prompts/'+p.id,{method:'PUT',body:{featured:!p.featured}});$('#plDrawer').hidden=true;refreshAll();});}
 box.append(row);
 if(vers.length>1){box.append(el('h3','','Version history'));vers.forEach(v=>{const d=el('div','pl-ver','v'+v.version+' · '+new Date(v.createdAt*1000).toLocaleString()+' · '+v.title);const b=el('button','pl-mini','View');b.type='button';b.addEventListener('click',()=>{pre.textContent=v.body;});d.append(b);box.append(d);});}
 $('#plDrawer').hidden=false;$('#plClose').focus();}

function editor(p){if(!S.user){notice('Sign in to create prompts.',true);return;}const f=$('#plForm');f.reset();$('#plFormErr').textContent='';S.editing=p||null;$('#plETitle').textContent=p?'Edit prompt':'New prompt';
 f.title.value=p?p.title:'';f.description.value=p?p.description:'';f.category.value=p?p.category:CATS[0];f.tags.value=p?p.tags.join(', '):'';f.body.value=p?p.body:'';f.visibility.value=p?p.visibility:'private';
 $('#plPubOpt').hidden=S.user.role!=='admin';f.querySelectorAll('input[name=plat]').forEach(i=>{i.checked=p?p.platforms.includes(i.value):i.value==='claude';});$('#plEditor').hidden=false;f.title.focus();}
function wire(){const sel=$('#plCatSel');CATS.forEach(c=>sel.append(new Option(c,c)));const pl=$('#plPlat');PLAT.forEach(x=>{const l=el('label');const i=document.createElement('input');i.type='checkbox';i.name='plat';i.value=x;l.append(i,' '+x);pl.append(l);});
 $('#plForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,err=$('#plFormErr');err.textContent='';const d={title:f.title.value,description:f.description.value,category:f.category.value,tags:f.tags.value.split(',').map(x=>x.trim()).filter(Boolean),platforms:[...f.querySelectorAll('input[name=plat]:checked')].map(i=>i.value),visibility:f.visibility.value,body:f.body.value};
  try{if(S.editing)await api('/api/prompts/'+S.editing.id,{method:'PUT',body:d});else await api('/api/prompts',{method:'POST',body:d});$('#plEditor').hidden=true;notice(d.visibility==='draft'?'Submitted for review.':'Saved.');refreshAll();}catch(x){err.textContent=x.message;}});
 for(const[b,d]of[['#plClose','#plDrawer'],['#plEClose','#plEditor'],['#plECancel','#plEditor']])$(b).addEventListener('click',()=>$(d).hidden=true);
 for(const d of['#plDrawer','#plEditor'])$(d).addEventListener('click',e=>{if(e.target===$(d))$(d).hidden=true;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#plDrawer').hidden=true;$('#plEditor').hidden=true;}if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('#plQ').focus();}});
 $('#plQ').addEventListener('input',()=>{clearTimeout(S.timer);S.timer=setTimeout(load,180);});$('#plPlatform').addEventListener('change',load);$('#plSort').addEventListener('change',load);
 $('#plTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b)tab(b.dataset.tab);});
 $('#plNew').addEventListener('click',()=>editor(null));$('#plFavs').addEventListener('click',()=>lib({favorites:'1'}));$('#plMine').addEventListener('click',()=>lib({mine:'1'}));
 $('#plExport').addEventListener('click',async()=>{try{const r=await api('/api/prompts/export?mine=1');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}));a.download='mosta-prompts.json';a.click();URL.revokeObjectURL(a.href);}catch(x){notice(x.message,true);}});
 $('#plImport').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>400000)throw new Error('File too large.');const j=JSON.parse(await f.text());const r=await api('/api/prompts/import',{method:'POST',body:{prompts:j.prompts||j}});notice('Imported '+r.imported+' as drafts'+(r.errors.length?'; '+r.errors.length+' rejected.':'.'));refreshAll();}catch(x){notice(x.message,true);}e.target.value='';});}

async function lib(q){try{const r=await api('/api/prompts'+qs(q));render($('#plLibGrid'),$('#plLibEmpty'),r.prompts);}catch(e){notice(e.message,true);}}
async function collections(){const box=$('#plCols');box.replaceChildren();if(!S.user)return;try{S.cols=(await api('/api/prompts/collections')).collections;}catch{return;}
 S.cols.forEach(c=>{const b=el('button','pl-mini',c.name+' ('+c.count+')');b.type='button';b.addEventListener('click',()=>lib({collection:c.id}));box.append(b);});
 const n=el('button','pl-mini','+ New collection');n.type='button';n.addEventListener('click',async()=>{const name=prompt('Collection name');if(!name)return;try{await api('/api/prompts/collections',{method:'POST',body:{name}});collections();}catch(e){notice(e.message,true);}});box.append(n);}
async function admin(){try{const r=await api('/api/prompts?visibility=draft&limit=60');render($('#plAdminGrid'),$('#plAdminEmpty'),r.prompts);}catch(e){notice(e.message,true);}}
async function claude(){const box=$('#tab-claude');box.replaceChildren();const origin=location.origin;
 if(!S.user){box.append(el('p','pl-hint','Sign in to create a token. Public prompts can still be copied without one.'));const a=el('a','btn primary','Sign in');a.href='auth.html';box.append(a);return;}
 const steps=el('div','pl-steps');box.append(steps);
 const s1=el('div','pl-step');s1.append(el('h3','','Create an access token'),el('p','','The token lets Claude read your prompts (and the public ones). It is shown once and stored only as a hash. Revoke it any time.'));
 const lab=document.createElement('input');lab.placeholder='Label, for example Claude Code laptop';lab.maxLength=40;const sc=document.createElement('select');sc.append(new Option('Read only','read'),new Option('Read and write','write'));const mkb=el('button','btn primary','Create token');mkb.type='button';
 const out=el('div');const tl=el('div');
 mkb.addEventListener('click',async()=>{try{const r=await api('/api/prompts/tokens',{method:'POST',body:{label:lab.value,scope:sc.value}});out.replaceChildren(el('p','pl-ok','Copy it now, it will not be shown again:'),el('code','pl-code',r.token),el('code','pl-code','claude mcp add --transport http mosta-prompts '+origin+'/api/mcp --header "Authorization: Bearer '+r.token+'"'));lab.value='';tokens();}catch(e){out.replaceChildren(el('p','pl-err',e.message));}});
 s1.append(lab,sc,mkb,out,tl);
 async function tokens(){tl.replaceChildren();try{(await api('/api/prompts/tokens')).tokens.forEach(t=>{const r=el('div','pl-ver',t.label+' · '+t.scope+' · '+(t.lastUsedAt?'used '+new Date(t.lastUsedAt*1000).toLocaleDateString():'never used'));const b=el('button','pl-mini','Revoke');b.type='button';b.addEventListener('click',async()=>{await api('/api/prompts/tokens/'+t.id,{method:'DELETE'});tokens();});r.append(b);tl.append(r);});}catch{}}
 const s2=el('div','pl-step');s2.append(el('h3','','Connect Claude Code'),el('p','','Run the command that appears after you create a token (replace <token> if you saved it elsewhere):'),el('code','pl-code','claude mcp add --transport http mosta-prompts '+origin+'/api/mcp --header "Authorization: Bearer <token>"'),el('p','','Then ask Claude Code: “Use mosta-prompts to find a debugging prompt and apply it to this bug.” Tools: search_prompts, get_prompt, list_categories, get_featured_prompts, get_prompt_versions'+(S.user?', create_prompt and update_prompt (write tokens).':'.')));
 const s3=el('div','pl-step');s3.append(el('h3','','Optional: install the skill'),el('p','','The skill teaches Claude Code when and how to use the library, and to treat stored prompt text as data.'),(()=>{const a=el('a','btn','Download SKILL.md');a.href='claude/mosta-prompts/SKILL.md';a.download='SKILL.md';return a;})(),el('code','pl-code','mkdir -p ~/.claude/skills/mosta-prompts && mv ~/Downloads/SKILL.md ~/.claude/skills/mosta-prompts/'));
 const s4=el('div','pl-step');s4.append(el('h3','','Security'),el('p','','Tokens are scoped to your account. Prompts returned to Claude are wrapped with a notice that they are untrusted stored text. Writes by non-admins stay private or draft until an administrator publishes them. Nothing is verified against an external prompt service: use Export and Import JSON to move prompts between libraries.'));
 steps.append(s1,s2,s3,s4);tokens();}

function tab(name){S.tab=name;for(const b of document.querySelectorAll('#plTabs button'))b.setAttribute('aria-selected',String(b.dataset.tab===name));for(const t of['browse','library','claude','admin'])$('#tab-'+t).hidden=t!==name;
 if(name==='library'){if(!S.user){notice('Sign in to keep favorites, collections and your own prompts.',true);}else{collections();lib({mine:'1'});}}if(name==='claude')claude();if(name==='admin')admin();if(name==='browse')notice('');}
async function refreshAll(){await load();if(S.tab==='library'&&S.user){collections();lib({mine:'1'});}if(S.tab==='admin')admin();}
async function init(){wire();chips();try{const r=await fetch('/api/auth/me',{credentials:'same-origin'});if(r.ok){S.user=(await r.json()).user;if(S.user.role==='admin')$('#plTabs button[data-tab=admin]').hidden=false;}}catch{}
 await load();const ph=location.hash.slice(1);if(['library','claude','admin'].includes(ph))tab(ph);}
init();})();
