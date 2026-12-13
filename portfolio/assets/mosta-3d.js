/* MOSTA 3D: a small projected-3D engine on a 2D canvas (no libraries, no network, no assets).
   Scenes: sphere (home hero), shield, topology, gears, pipeline, terminal, field (dust and grid only).
   Two uses: <canvas data-scene3d="shield"> inside a section, and one fixed full-page background
   (#mosta-bg, injected on every page that loads this file) whose scene depends on the page.
   Lazy and cheap: starts when visible, stops when hidden, one still frame under prefers-reduced-motion,
   fewer points and no grid on small or low-power devices. Light additive glow, depth fog, drifting dust,
   orbit rings, scroll and pointer parallax. */
(()=>{
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite=Math.min(innerWidth,innerHeight)<620||matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4;
const TAU=Math.PI*2;
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

/* connect each listed node to its nearest neighbours (within d, at most deg), without duplicates */
function link(P,ids,d,deg,E,seen){
  for(const i of ids){
    const c=[];
    for(const j of ids){if(j===i)continue;const l=dist(P[i],P[j]);if(l<=d)c.push([l,j]);}
    c.sort((a,b)=>a[0]-b[0]);
    for(const [,j] of c.slice(0,deg)){const k=i<j?i*4096+j:j*4096+i;if(!seen.has(k)){seen.add(k);E.push([i,j]);}}
  }
}
const range=(a,b)=>{const r=[];for(let i=a;i<b;i++)r.push(i);return r;};

/* ---- scene builders: each returns {P,K,E,...}; K is node kind: 0 base, 1 cyan, 2 violet ---- */
function sphere(){
  const N=lite?84:140,M=lite?14:26,P=[],K=[],E=[],seen=new Set();
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963;P.push([Math.cos(a)*r,y,Math.sin(a)*r]);K.push(rnd()<.12?1:0);}
  for(let i=0;i<M;i++){const y=1-2*(i+.5)/M,r=Math.sqrt(1-y*y),a=i*2.399963+.7;P.push([Math.cos(a)*r*.5,y*.5,Math.sin(a)*r*.5]);K.push(2);}
  link(P,range(0,N),lite?.62:.5,3,E,seen);
  link(P,range(N,N+M),.62,2,E,seen);
  for(let i=N;i<N+M;i++){let b=0,bl=9;for(let j=0;j<N;j++){const l=dist(P[i],P[j]);if(l<bl){bl=l;b=j;}}const k=b*4096+i;if(!seen.has(k)){seen.add(k);E.push([i,b]);}}
  return {P,K,E,spin:.22,tilt:.32,packets:lite?10:20,scale:1,rings:[{r:1.32,ax:1.15,ay:.2},{r:1.5,ax:.5,ay:-.6}]};
}
function shield(){
  const key=[[-.8,.8],[0,.92],[.8,.8],[.8,.1],[.55,-.5],[0,-1],[-.55,-.5],[-.8,.1]],P=[],K=[],E=[],seen=new Set();
  const ring=lite?32:48,pts=[];
  const seg=key.map((p,i)=>{const q=key[(i+1)%key.length];return Math.hypot(q[0]-p[0],q[1]-p[1]);}),tot=seg.reduce((a,b)=>a+b,0);
  for(let i=0;i<ring;i++){let s=i/ring*tot,k=0;while(s>seg[k]){s-=seg[k];k++;}const p=key[k],q=key[(k+1)%key.length],f=s/seg[k];pts.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]);}
  for(const z of [.2,-.2])for(const p of pts){P.push([p[0],p[1],z]);K.push(0);}
  const inside=(x,y)=>{let c=false;for(let i=0,j=key.length-1;i<key.length;j=i++){const a=key[i],b=key[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
  const step=lite?.4:.3,core=[];
  for(let x=-.6;x<=.61;x+=step)for(let y=-.7;y<=.71;y+=step)if(inside(x,y)&&inside(x*1.25,y*1.25)){core.push(P.length);P.push([x,y,0]);K.push((x+y)%.6<.12?1:2);}
  link(P,range(0,ring),.3,2,E,seen);link(P,range(ring,ring*2),.3,2,E,seen);
  for(let i=0;i<ring;i++){E.push([i,ring+i]);}
  link(P,core,step*1.5,3,E,seen);
  for(const c of core){let b=-1,bl=9;for(let i=0;i<ring*2;i++){const l=dist(P[c],P[i]);if(l<bl){bl=l;b=i;}}if(bl<.55){const k=Math.min(c,b)*4096+Math.max(c,b);if(!seen.has(k)){seen.add(k);E.push([c,b]);}}}
  return {P,K,E,spin:0,osc:.75,tilt:.12,packets:lite?8:16,scale:1.05,rings:[{r:1.35,ax:1.4,ay:0}]};
}
function topology(){
  const P=[],K=[],E=[],seen=new Set(),core=4,dist2=lite?6:8,edge=lite?12:20;
  for(let i=0;i<core;i++){const a=i/core*TAU;P.push([Math.cos(a)*.32,0,Math.sin(a)*.32]);K.push(1);}
  for(let i=0;i<dist2;i++){const a=i/dist2*TAU+.3;P.push([Math.cos(a)*.78,(i%2?.28:-.28),Math.sin(a)*.78]);K.push(2);}
  for(let i=0;i<edge;i++){const a=i/edge*TAU+.1,y=(rnd()-.5)*1.1;P.push([Math.cos(a)*1.15,y,Math.sin(a)*1.15]);K.push(0);}
  const add=(a,b)=>{const k=Math.min(a,b)*4096+Math.max(a,b);if(!seen.has(k)){seen.add(k);E.push([a,b]);}};
  for(let i=0;i<core;i++)for(let j=i+1;j<core;j++)add(i,j);
  for(let i=0;i<dist2;i++){const n=core+i;add(n,i%core);add(n,(i+1)%core);add(n,core+(i+1)%dist2);}
  for(let i=0;i<edge;i++){const n=core+dist2+i,a=Math.floor(i/edge*dist2);add(n,core+a%dist2);add(n,core+(a+1)%dist2);}
  return {P,K,E,spin:.18,tilt:.42,packets:lite?18:34,scale:.95,fast:1,rings:[{r:1.3,ax:1.5,ay:.3}]};
}
function gearRing(P,K,E,cx,cy,teeth,ro,ri,z){
  const base=P.length,d=TAU/teeth;
  for(const zz of [z,-z]){for(let k=0;k<teeth;k++){const a=k*d;for(const [r,f] of [[ri,0],[ro,.18],[ro,.5],[ri,.68]]){const b=a+f*d;P.push([cx+Math.cos(b)*r,cy+Math.sin(b)*r,zz]);K.push(0);}}}
  const per=teeth*4;
  for(let i=0;i<per;i++){E.push([base+i,base+(i+1)%per]);E.push([base+per+i,base+per+(i+1)%per]);E.push([base+i,base+per+i]);}
  const hub=base+per*2;
  for(let i=0;i<6;i++){const a=i/6*TAU;P.push([cx+Math.cos(a)*ri*.35,cy+Math.sin(a)*ri*.35,0]);K.push(i%2?1:2);}
  for(let i=0;i<6;i++){E.push([hub+i,hub+(i+1)%6]);E.push([hub+i,base+Math.round(i/6*per)%per]);}
  return {first:base,last:P.length,cx,cy};
}
function gears(){
  const P=[],K=[],E=[],big=gearRing(P,K,E,-.35,0,lite?12:16,.78,.62,.12),sm=gearRing(P,K,E,.78,-.28,lite?7:9,.42,.32,.12);
  const groups=[{a:big.first,b:big.last,cx:big.cx,cy:big.cy,v:.5},{a:sm.first,b:sm.last,cx:sm.cx,cy:sm.cy,v:-.5*(16/9)*.55}];
  return {P,K,E,spin:0,osc:.55,tilt:.28,packets:0,scale:.9,groups,pivot:[.2,-.1,0]};
}
function pipeline(){
  const P=[],K=[],E=[],stages=5,cols=[];
  for(let s=0;s<stages;s++){const cnt=[2,4,3,4,2][s],col=[];for(let i=0;i<cnt;i++){col.push(P.length);P.push([-1.2+s*.6,(i-(cnt-1)/2)*.42,(rnd()-.5)*.7]);K.push(s===stages-1?1:(i%3===1?2:0));}cols.push(col);}
  for(let s=0;s<stages-1;s++)for(const a of cols[s])for(const b of cols[s+1])if(Math.abs(P[a][1]-P[b][1])<.7)E.push([a,b]);
  return {P,K,E,spin:0,osc:.5,tilt:.2,packets:lite?14:26,scale:.9,fast:1.6};
}
function terminal(){
  const P=[],K=[],E=[],labels={},panels=[[-.55,.35,-.2,1.5,.9],[.55,-.4,.35,1.2,.7],[-.2,-.7,-.7,1,.55]];
  panels.forEach(([x,y,z,w,h],pi)=>{
    const b=P.length;for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push([x+dx*w/2,y+dy*h/2,z]);K.push(pi===0?1:0);}
    E.push([b,b+1],[b+1,b+2],[b+2,b+3],[b+3,b]);
    const lines=pi===0?5:3;for(let l=0;l<lines;l++){const yy=y+h/2-.17-l*(h-.28)/lines,len=(.3+rnd()*.55)*w,x0=x-w/2+.1;const a=P.length;P.push([x0,yy,z],[x0+len,yy,z]);K.push(l?2:1,l?2:1);E.push([a,a+1]);}
  });
  const g=['$','>','#','~','/'];for(let i=0;i<(lite?7:12);i++){labels[P.length]=g[i%g.length];P.push([(rnd()-.5)*2.2,(rnd()-.5)*1.7,(rnd()-.5)*1.6]);K.push(rnd()<.5?1:2);}
  return {P,K,E,spin:0,osc:.6,tilt:.15,packets:0,scale:.95,labels,bob:1};
}
function field(){return {P:[],K:[],E:[],spin:0,osc:0,tilt:0,packets:0,scale:1};}
const BUILD={sphere,shield,topology,gears,pipeline,terminal,field};
/* page to background scene; the home hero already carries the sphere, so its background is the open field */
const PAGE={'index':'field','':'field','404':'field','security':'shield','tools':'topology','contact':'topology','systems':'gears','kali':'terminal','termux':'terminal','terminal-tools':'terminal','projects':'pipeline','about':'sphere','auth':'shield','dashboard':'topology','lab':'topology'};

function rgb(hex,fb){const m=/^#?([0-9a-f]{6})$/i.exec((hex||'').trim());const v=m?parseInt(m[1],16):fb;return [v>>16&255,v>>8&255,v&255];}
function sprite(c){const s=document.createElement('canvas');s.width=s.height=64;const x=s.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),a='rgba('+c[0]+','+c[1]+','+c[2]+',';g.addColorStop(0,a+'1)');g.addColorStop(.22,a+'.5)');g.addColorStop(1,a+'0)');x.fillStyle=g;x.fillRect(0,0,64,64);return s;}
function K2(a,b){return a===b?a:(a===1||b===1?1:(a===2||b===2?2:0));}

function start(canvas,name){
  const build=BUILD[name]||sphere,ctx=canvas.getContext('2d');if(!ctx)return;
  const bg=canvas.dataset.bg==='1',host=bg?window:(canvas.closest('.evolve-hero')||canvas.parentElement||canvas),cs=getComputedStyle(document.body);
  const C=[rgb(cs.getPropertyValue('--p-accent'),0x4d9bff),rgb(cs.getPropertyValue('--p-cyan'),0x22d3ee),rgb(cs.getPropertyValue('--p-violet'),0x8b7cff)];
  const SP=C.map(sprite),S=build(),n=S.P.length,scr=new Array(n);
  for(let i=0;i<n;i++)scr[i]=[0,0,0,1];
  const pk=[];for(let i=0;i<(S.packets||0);i++)pk.push({e:Math.floor(rnd()*S.E.length),t:rnd(),v:(.25+rnd()*.5)*(S.fast||1)});
  const dust=[];if(bg)for(let i=0;i<(lite?55:150);i++)dust.push({x:rnd(),y:rnd(),d:.2+rnd()*.8,k:i%3?0:(i%2?1:2),p:rnd()*TAU});
  const rings=(S.rings||[]).map(r=>({r:r.r,ax:r.ax,ay:r.ay,ph:rnd()*TAU}));
  const st={tx:0,ty:0,x:0,y:0,w:1,h:1,dpr:1,raf:0,vis:true,t0:performance.now(),last:0};
  function size(){const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,lite?1.25:1.75);st.w=Math.max(1,r.width);st.h=Math.max(1,r.height);st.dpr=d;canvas.width=Math.round(st.w*d);canvas.height=Math.round(st.h*d);if(reduce)frame(st.last||1.2,0);}
  function frame(t,dt){
    const w=st.w,h=st.h,wide=w>900&&canvas.dataset.anchor!=='center',sy=bg?Math.min(window.scrollY||0,4000):0;
    const cx=wide?w*(bg?.76:.74):w/2,cy=bg?h*.48-sy*.06:h/2,R=Math.min(h*(bg?.44:.4),wide?w*(bg?.27:.2):w*(bg?.46:.38))*S.scale,A=bg?(wide?1:.5):1;
    ctx.setTransform(st.dpr,0,0,st.dpr,0,0);ctx.clearRect(0,0,w,h);
    st.x+=(st.tx-st.x)*Math.min(1,dt*4+.001);st.y+=(st.ty-st.y)*Math.min(1,dt*4+.001);
    ctx.globalCompositeOperation='lighter';
    if(bg&&!lite){ /* perspective floor grid, receding to a horizon */
      const hz=h*.66,gc=C[1],o=(t*.05)%1;
      ctx.lineWidth=1;
      for(let i=0;i<12;i++){const z=(i+o)/12,y=hz+(h-hz)*z*z,al=(.05+.1*z)*z;ctx.strokeStyle='rgba('+gc[0]+','+gc[1]+','+gc[2]+','+al.toFixed(3)+')';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
      for(let i=-9;i<=9;i++){const x=cx*.9+w*.05+i*(w*.09),al=.07-Math.abs(i)*.004;if(al<=0)continue;ctx.strokeStyle='rgba('+gc[0]+','+gc[1]+','+gc[2]+','+al.toFixed(3)+')';ctx.beginPath();ctx.moveTo(w/2+(x-w/2)*.18,hz);ctx.lineTo(x+(x-w/2)*.55,h);ctx.stroke();}
    }
    for(const d of dust){ /* depth-sorted drifting dust with parallax */
      d.y-=(reduce?0:dt)*.006*d.d;if(d.y<0)d.y+=1;
      const x=d.x*w+st.x*26*d.d,y=((d.y*h-sy*.22*d.d)%h+h)%h,al=(.25+.35*Math.sin(t*.9+d.p))*d.d*A,sz=(2+d.d*5)*(d.k?1.4:1),c=SP[d.k];
      ctx.globalAlpha=clamp(al,0,1);ctx.drawImage(c,x-sz/2,y-sz/2,sz,sz);
    }
    ctx.globalAlpha=1;
    if(n){
      const yaw=(S.spin?t*S.spin+sy*.0009:Math.sin(t*.35+sy*.0012)*(S.osc||0))+st.x*.6,pit=(S.tilt||0)+Math.sin(t*.27)*.05-st.y*.35,cyw=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cam=3.4,piv=S.pivot||[0,0,0];
      const put=(x,y,z,s)=>{const x1=x*cyw+z*syw,z1=-x*syw+z*cyw,y2=y*cp-z1*sp,z2=y*sp+z1*cp,k=cam/(cam+z2);s[0]=cx+x1*R*k*.9;s[1]=cy-y2*R*k*.9;s[2]=k;s[3]=clamp(.5-z2*.5,.1,1);};
      for(let i=0;i<n;i++){
        let x=S.P[i][0],y=S.P[i][1],z=S.P[i][2];
        if(S.groups)for(const g of S.groups)if(i>=g.a&&i<g.b){const a=g.v*t,dx=x-g.cx,dy=y-g.cy;x=g.cx+dx*Math.cos(a)-dy*Math.sin(a);y=g.cy+dx*Math.sin(a)+dy*Math.cos(a);}
        if(S.bob)y+=Math.sin(t*.8+i)*.04;
        put(x-piv[0],y-piv[1],z-piv[2],scr[i]);
      }
      /* orbit rings: a thin loop with a travelling bright head */
      const tmp=[0,0,0,1];
      for(const g of rings){
        const ca=Math.cos(g.ax),sa=Math.sin(g.ax),cb=Math.cos(g.ay),sb=Math.sin(g.ay),c=C[1];
        ctx.lineWidth=1;ctx.strokeStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(.2*A).toFixed(3)+')';ctx.beginPath();
        for(let i=0;i<=64;i++){const a=i/64*TAU,px=Math.cos(a)*g.r,py=Math.sin(a)*g.r;let qy=py*ca,qz=py*sa,qx=px*cb+qz*sb;qz=-px*sb+qz*cb;put(qx-piv[0],qy-piv[1],qz-piv[2],tmp);if(i)ctx.lineTo(tmp[0],tmp[1]);else ctx.moveTo(tmp[0],tmp[1]);}
        ctx.stroke();
        const a=t*.5+g.ph,px=Math.cos(a)*g.r,py=Math.sin(a)*g.r;let qy=py*ca,qz=py*sa,qx=px*cb+qz*sb;qz=-px*sb+qz*cb;put(qx-piv[0],qy-piv[1],qz-piv[2],tmp);
        ctx.globalAlpha=(.9*A)*tmp[3];ctx.drawImage(SP[1],tmp[0]-9,tmp[1]-9,18,18);ctx.globalAlpha=1;
      }
      ctx.lineWidth=1;
      for(const [a,b] of S.E){const A1=scr[a],B=scr[b],al=(A1[3]+B[3])/2*.8*A,c=C[K2(S.K[a],S.K[b])];ctx.strokeStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+al.toFixed(3)+')';ctx.beginPath();ctx.moveTo(A1[0],A1[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();}
      for(const p of pk){
        if(!reduce){p.t+=p.v*dt;if(p.t>=1){p.t=0;p.e=Math.floor(rnd()*S.E.length);}}
        const e=S.E[p.e],A1=scr[e[0]],B=scr[e[1]],x=A1[0]+(B[0]-A1[0])*p.t,y=A1[1]+(B[1]-A1[1])*p.t,al=(A1[3]+B[3])/2*A;
        ctx.globalAlpha=al;ctx.drawImage(SP[1],x-9,y-9,18,18);ctx.globalAlpha=al*.95;ctx.fillStyle='rgb(235,248,255)';ctx.beginPath();ctx.arc(x,y,1.6,0,TAU);ctx.fill();
      }
      ctx.globalAlpha=1;
      for(let i=0;i<n;i++){
        const s=scr[i],kd=S.K[i],c=C[kd],r=(kd===1?3.1:2.3)*s[2]*(lite?1:1.1),lab=S.labels&&S.labels[i];
        if(lab){ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(s[3]*.85*A).toFixed(3)+')';ctx.font='600 '+Math.round(13*s[2]*1.3)+'px ui-monospace,monospace';ctx.fillText(lab,s[0],s[1]);continue;}
        const gl=(kd?r*8:r*4.5);ctx.globalAlpha=(kd?.55:.3)*s[3]*A;ctx.drawImage(SP[kd],s[0]-gl/2,s[1]-gl/2,gl,gl);
        ctx.globalAlpha=s[3]*A;ctx.fillStyle='rgb('+c[0]+','+c[1]+','+c[2]+')';ctx.beginPath();ctx.arc(s[0],s[1],r,0,TAU);ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    ctx.globalCompositeOperation='source-over';
    st.last=t;
  }
  function loop(now){st.raf=0;if(!st.vis||document.hidden)return;const t=(now-st.t0)/1000,dt=Math.min(.05,t-st.last||.016);frame(t,dt);st.raf=requestAnimationFrame(loop);}
  function run(){if(reduce||st.raf||!st.vis||document.hidden)return;st.last=(performance.now()-st.t0)/1000;st.raf=requestAnimationFrame(loop);}
  host.addEventListener('pointermove',e=>{if(bg){st.tx=clamp(e.clientX/innerWidth*2-1,-1,1);st.ty=clamp(e.clientY/innerHeight*2-1,-1,1);return;}const r=canvas.getBoundingClientRect();st.tx=clamp(((e.clientX-r.left)/r.width)*2-1,-1,1);st.ty=clamp(((e.clientY-r.top)/r.height)*2-1,-1,1);},{passive:true});
  if(!bg)host.addEventListener('pointerleave',()=>{st.tx=0;st.ty=0;});
  if(bg&&reduce)addEventListener('scroll',()=>frame(st.last||1.2,0),{passive:true});
  document.addEventListener('visibilitychange',run);
  addEventListener('pagehide',()=>{if(st.raf)cancelAnimationFrame(st.raf);st.raf=0;});
  if('ResizeObserver'in window)new ResizeObserver(size).observe(canvas);else addEventListener('resize',size);
  size();frame(1.2,0);(bg?document.documentElement:host).classList.add('ready');
  if(!bg&&'IntersectionObserver'in window)new IntersectionObserver(es=>{st.vis=es[0].isIntersecting;if(st.vis)run();}).observe(canvas);else run();
}
function injectBg(){
  if(document.getElementById('mosta-bg')||document.getElementById('homeScene')||document.body.hasAttribute('data-no-bg3d')||document.documentElement.getAttribute('data-bg3d')==='webgl')return;
  const page=(location.pathname.split('/').pop()||'').replace(/\.html$/,''),c=document.createElement('canvas');
  c.id='mosta-bg';c.setAttribute('aria-hidden','true');c.dataset.scene3d=PAGE[page]||'field';c.dataset.bg='1';
  document.body.insertBefore(c,document.body.firstChild);
}
function init(){
  injectBg();
  document.querySelectorAll('canvas[data-scene3d],#evolveCanvas').forEach(c=>{
    if(c.dataset.ready||(c.id==='evolveCanvas'&&document.getElementById('homeScene')))return;c.dataset.ready='1';
    const name=c.dataset.scene3d||'sphere';
    if(c.dataset.bg==='1'||!('IntersectionObserver'in window)){start(c,name);return;}
    const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();start(c,name);}},{rootMargin:'200px'});o.observe(c);
  });
}
addEventListener('mosta:bg-fallback',init);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
