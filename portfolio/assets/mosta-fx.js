/* MOSTA FX: technical data-flow background layer, HUD readout, card spotlight. No libraries, no network. */
(function(){
'use strict';
if(!document.body||document.body.hasAttribute('data-no-bg3d'))return;
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(pointer:fine)').matches;
var lite=!fine||(navigator.hardwareConcurrency||8)<=4||innerWidth<700;
var CELL=lite?96:76,TAU=Math.PI*2,COL=['77,155,255','34,211,238','139,124,255'];
var cv=document.createElement('canvas');cv.id='mosta-fx';cv.setAttribute('aria-hidden','true');
document.body.appendChild(cv);
var ctx=cv.getContext('2d');if(!ctx)return;
var W=1,H=1,dpr=1,cols=0,rows=0,pk=[],rip=[],rain=[],mx=-1,my=-1,vis=true,raf=0,last=0,sweep=0;
var GL='01abcdef{}<>/#$%'.split('');
function R(a,b){return a+Math.random()*(b-a);}
function size(){dpr=Math.min(devicePixelRatio||1,lite?1.25:1.5);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cols=Math.ceil(W/CELL)+1;rows=Math.ceil(H/CELL)+1;
 pk=[];for(var i=0;i<(lite?8:24);i++)pk.push(mk());
 rain=[];var n=lite?0:Math.floor(W/34);for(var j=0;j<n;j++)if(Math.random()<.45)rain.push({x:j*34+8,y:R(-H,H),v:R(50,130),l:Math.floor(R(7,15))});}
function mk(){var gx=Math.floor(R(0,cols)),gy=Math.floor(R(0,rows)),d=Math.floor(R(0,4));return{gx:gx,gy:gy,d:d,t:Math.random(),v:R(.6,1.8),c:COL[Math.floor(R(0,3))],tr:[]};}
var DX=[1,0,-1,0],DY=[0,1,0,-1];
function step(p,dt){p.t+=dt*p.v*(lite?1:1.15);
 while(p.t>=1){p.t-=1;p.gx+=DX[p.d];p.gy+=DY[p.d];if(Math.random()<.3&&rip.length<18)rip.push({x:p.gx*CELL,y:p.gy*CELL,r:2,a:.5,c:p.c});
  if(Math.random()<.35)p.d=(p.d+(Math.random()<.5?1:3))%4;
  if(p.gx<-1||p.gy<-1||p.gx>cols+1||p.gy>rows+1){var q=mk();p.gx=q.gx;p.gy=q.gy;p.d=q.d;p.tr=[];}}
 var x=(p.gx+DX[p.d]*p.t)*CELL,y=(p.gy+DY[p.d]*p.t)*CELL;p.x=x;p.y=y;p.tr.push(x,y);if(p.tr.length>44)p.tr.splice(0,2);}
function draw(t,dt){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
 /* lattice dots */
 ctx.fillStyle='rgba(120,170,255,.3)';
 for(var gx=0;gx<cols;gx++)for(var gy=0;gy<rows;gy++){var near=0;if(mx>=0){var dx=gx*CELL-mx,dy=gy*CELL-my,dd=dx*dx+dy*dy;if(dd<22500)near=1-dd/22500;}
  ctx.globalAlpha=.55+near*.9;ctx.fillRect(gx*CELL-1,gy*CELL-1,2+near*2,2+near*2);}
 ctx.globalAlpha=1;
 /* data rain */
 if(rain.length){ctx.font='11px ui-monospace,Menlo,Consolas,monospace';
  for(var i=0;i<rain.length;i++){var r=rain[i];r.y+=r.v*dt;if(r.y-r.l*14>H)r.y=R(-200,0);
   for(var k=0;k<r.l;k++){var yy=r.y-k*14;if(yy<-14||yy>H+14)continue;ctx.fillStyle='rgba(60,190,255,'+(k?(.15*(1-k/r.l)):.75).toFixed(3)+')';ctx.fillText(GL[(i*7+k*3+Math.floor(t*(k?2:9)))%GL.length],r.x,yy);}}}
 /* packets with trails */
 ctx.lineCap='round';
 for(var j=0;j<pk.length;j++){var p=pk[j];if(!reduced)step(p,dt);else if(!p.x)step(p,.5);
  var a=p.tr;if(a.length<4)continue;
  for(var s=2;s<a.length;s+=2){var al=s/a.length;ctx.strokeStyle='rgba('+p.c+','+(al*.55).toFixed(3)+')';ctx.lineWidth=1+al*1.6;ctx.beginPath();ctx.moveTo(a[s-2],a[s-1]);ctx.lineTo(a[s],a[s+1]);ctx.stroke();}
  var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,9);g.addColorStop(0,'rgba('+p.c+',.95)');g.addColorStop(1,'rgba('+p.c+',0)');ctx.fillStyle=g;ctx.fillRect(p.x-9,p.y-9,18,18);}
 /* node ripples */
 for(var q=rip.length-1;q>=0;q--){var o=rip[q];o.r+=dt*(o.big?260:46);o.a-=dt*(o.big?.7:.5);if(o.a<=0){rip.splice(q,1);continue;}ctx.strokeStyle='rgba('+o.c+','+o.a.toFixed(3)+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,TAU);ctx.stroke();}
 /* radar sweep */
 sweep=(sweep+dt*.09)%1.6;var sx=(sweep-.3)*W;var sg=ctx.createLinearGradient(sx-140,0,sx+20,0);sg.addColorStop(0,'rgba(34,211,238,0)');sg.addColorStop(1,'rgba(34,211,238,.07)');ctx.fillStyle=sg;ctx.fillRect(sx-140,0,160,H);
 ctx.fillStyle='rgba(34,211,238,.28)';ctx.fillRect(sx+19,0,1,H);
 /* crosshair */
 if(mx>=0&&fine){var cx=Math.round(mx/CELL)*CELL,cy=Math.round(my/CELL)*CELL;ctx.strokeStyle='rgba(34,211,238,.35)';ctx.lineWidth=1;ctx.strokeRect(cx-9,cy-9,18,18);ctx.beginPath();ctx.moveTo(cx-18,cy);ctx.lineTo(cx-12,cy);ctx.moveTo(cx+12,cy);ctx.lineTo(cx+18,cy);ctx.moveTo(cx,cy-18);ctx.lineTo(cx,cy-12);ctx.moveTo(cx,cy+12);ctx.lineTo(cx,cy+18);ctx.stroke();
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(150,220,255,.7)';ctx.font='10px ui-monospace,Menlo,Consolas,monospace';ctx.fillText('X'+String(cx).padStart(4,'0')+' Y'+String(cy).padStart(4,'0'),cx+14,cy-12);}
 ctx.globalCompositeOperation='source-over';}
var acc=0,cnt=0,lvl=0,slow=0;
function loop(ms){raf=0;if(!vis)return;var gap=ms-last,dt=Math.min(.05,gap/1000||0);if((lite||lvl>0)&&gap<32){raf=requestAnimationFrame(loop);return;}
 if(last&&gap<250){acc+=gap;cnt++;if(cnt>=45){var avg=acc/cnt;acc=0;cnt=0;
  if(avg>26){lvl++;slow++;rain.length=0;pk.length=Math.max(4,pk.length>>1);if(lvl>=3||avg>60){cv.style.display='none';document.documentElement.classList.add('fx-off');return;}}}}
 last=ms;draw(ms/1000,dt);if(!reduced)raf=requestAnimationFrame(loop);}
function run(){if(!raf&&vis)raf=requestAnimationFrame(loop);}
size();for(var z=0;z<30;z++)pk.forEach(function(p){step(p,.1);});draw(0,.016);
if(!reduced)run();
addEventListener('resize',function(){size();draw(0,.016);},{passive:true});
document.addEventListener('visibilitychange',function(){vis=!document.hidden;if(vis)run();});
if(fine){addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;if(reduced)return;},{passive:true});
 document.addEventListener('pointerleave',function(){mx=-1;});}
addEventListener('pointerdown',function(e){if(reduced)return;rip.push({x:e.clientX,y:e.clientY,r:4,a:.7,c:COL[1],big:1});},{passive:true});
/* card spotlight: one delegated listener, only the hovered card is updated */
var CARD='.panel,.project,.terminal-tool-card,.domain-card,.directory-tool,.quick-link,.card,.cap,.px-card,.px-stat,.hero-stat,.tool-card';
if(fine&&!reduced){var cur=null,pend=0,ex=0,ey=0;
 document.addEventListener('pointermove',function(e){ex=e.clientX;ey=e.clientY;var c=e.target&&e.target.closest?e.target.closest(CARD):null;if(c!==cur){if(cur)cur.classList.remove('fx-hot');cur=c;if(cur)cur.classList.add('fx-hot');}
  if(cur&&!pend){pend=requestAnimationFrame(function(){pend=0;if(!cur)return;var b=cur.getBoundingClientRect();cur.style.setProperty('--fx-x',(ex-b.left)+'px');cur.style.setProperty('--fx-y',(ey-b.top)+'px');});}},{passive:true});}
/* HUD readout: real clock, scroll position, connection state */
var hud=document.createElement('div');hud.className='fx-hud';hud.setAttribute('aria-hidden','true');hud.innerHTML='<span class="fx-led"></span><b data-k="t">UTC --:--:--</b><i>SCROLL <b data-k="s">000</b>%</i><i data-k="n">NET ONLINE</i>';document.body.appendChild(hud);
var T=hud.querySelector('[data-k=t]'),Sx=hud.querySelector('[data-k=s]'),N=hud.querySelector('[data-k=n]');
function tick(){var d=new Date(),p=function(n){return String(n).padStart(2,'0');};T.textContent='UTC '+p(d.getUTCHours())+':'+p(d.getUTCMinutes())+':'+p(d.getUTCSeconds());
 var m=document.documentElement.scrollHeight-innerHeight;Sx.textContent=String(m>0?Math.min(100,Math.round(scrollY/m*100)):0).padStart(3,'0');N.textContent=navigator.onLine?'NET ONLINE':'NET OFFLINE';N.classList.toggle('off',!navigator.onLine);}
tick();setInterval(function(){if(!document.hidden)tick();},1000);addEventListener('scroll',function(){tick();},{passive:true});
})();
