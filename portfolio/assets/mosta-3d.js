/* MOSTA 3D scenes: a small projected-3D engine on a 2D canvas (no libraries, no network, no assets).
   Scenes: sphere (home hero), shield (cybersecurity), topology (networking), gears (engineering),
   pipeline (automation), terminal (Linux and Termux).
   Usage: <canvas data-scene3d="shield" aria-hidden="true"></canvas>. The home hero keeps id evolveCanvas.
   Lazy: a scene is built when its canvas first becomes visible, stops when hidden, and renders one still
   frame under prefers-reduced-motion. Reduced point counts on small or low-power devices. */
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
  return {P,K,E,spin:.22,tilt:.32,packets:lite?10:20,scale:1};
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
  return {P,K,E,spin:0,osc:.75,tilt:.12,packets:lite?8:16,scale:1.05};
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
  return {P,K,E,spin:.18,tilt:.42,packets:lite?18:34,scale:.95,fast:1};
}
function gearRing(P,K,E,cx,cy,teeth,ro,ri,z,seen){
  const base=P.length,d=TAU/teeth,n=[];
  for(const zz of [z,-z]){for(let k=0;k<teeth;k++){const a=k*d;for(const [r,f] of [[ri,0],[ro,.18],[ro,.5],[ri,.68]]){const b=a+f*d;P.push([cx+Math.cos(b)*r,cy+Math.sin(b)*r,zz]);K.push(0);}}}
  const per=teeth*4;
  for(let i=0;i<per;i++){E.push([base+i,base+(i+1)%per]);E.push([base+per+i,base+per+(i+1)%per]);E.push([base+i,base+per+i]);}
  const hub=base+per*2;
  for(let i=0;i<6;i++){const a=i/6*TAU;P.push([cx+Math.cos(a)*ri*.35,cy+Math.sin(a)*ri*.35,0]);K.push(i%2?1:2);}
  for(let i=0;i<6;i++){E.push([hub+i,hub+(i+1)%6]);E.push([hub+i,base+Math.round(i/6*per)%per]);}
  return {first:base,last:P.length,cx,cy};
}
function gears(){
  const P=[],K=[],E=[],seen=new Set(),big=gearRing(P,K,E,-.35,0,lite?12:16,.78,.62,.12,seen),sm=gearRing(P,K,E,.78,-.28,lite?7:9,.42,.32,.12,seen);
  const groups=[{a:big.first,b:big.last,cx:big.cx,cy:big.cy,v:.5},{a:sm.first,b:sm.last,cx:sm.cx,cy:sm.cy,v:-.5*(16/9)*.55}];
  return {P,K,E,spin:0,osc:.55,tilt:.28,packets:0,scale:.9,groups,pivot:[.2,-.1,0]};
}
function pipeline(){
  const P=[],K=[],E=[],stages=5,cols=[];
  for(let s=0;s<stages;s++){const cnt=[2,4,3,4,2][s],col=[];for(let i=0;i<cnt;i++){col.push(P.length);P.push([-1.2+s*.6,(i-(cnt-1)/2)*.42,(rnd()-.5)*.7]);K.push(s===stages-1?1:(i%3===1?2:0));}cols.push(col);}
  for(let s=0;s<stages-1;s++)for(const a of cols[s])for(const b of cols[s+1])if(Math.abs(P[a][1]-P[b][1])<.7)E.push([a,b]);
  return {P,K,E,spin:0,osc:.5,tilt:.2,packets:lite?14:26,scale:.9,fast:1.6,lr:1};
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
const BUILD={sphere,shield,topology,gears,pipeline,terminal};

function rgb(hex,fb){const m=/^#?([0-9a-f]{6})$/i.exec((hex||'').trim());const v=m?parseInt(m[1],16):fb;return [v>>16&255,v>>8&255,v&255];}

function start(canvas,name){
  const build=BUILD[name]||sphere,ctx=canvas.getContext('2d');if(!ctx)return;
  const host=canvas.closest('.evolve-hero')||canvas.parentElement||canvas,cs=getComputedStyle(document.body);
  const C=[rgb(cs.getPropertyValue('--p-accent'),0x4d9bff),rgb(cs.getPropertyValue('--p-cyan'),0x22d3ee),rgb(cs.getPropertyValue('--p-violet'),0x8b7cff)];
  const S=build(),n=S.P.length,cur=new Array(n),scr=new Array(n);
  for(let i=0;i<n;i++){cur[i]=[0,0,0];scr[i]=[0,0,0,1];}
  const pk=[];for(let i=0;i<(S.packets||0);i++)pk.push({e:Math.floor(rnd()*S.E.length),t:rnd(),v:(.25+rnd()*.5)*(S.fast||1)});
  const st={tx:0,ty:0,x:0,y:0,w:1,h:1,dpr:1,raf:0,vis:false,t0:performance.now(),last:0};
  function size(){const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,lite?1.5:2);st.w=Math.max(1,r.width);st.h=Math.max(1,r.height);st.dpr=d;canvas.width=Math.round(st.w*d);canvas.height=Math.round(st.h*d);if(reduce)frame(st.last||1.2,0);}
  function frame(t,dt){
    const w=st.w,h=st.h,wide=w>900&&canvas.dataset.anchor!=='center',cx=wide?w*.74:w/2,cy=h/2,R=Math.min(h*.4,wide?w*.2:w*.38)*S.scale;
    ctx.setTransform(st.dpr,0,0,st.dpr,0,0);ctx.clearRect(0,0,w,h);
    st.x+=(st.tx-st.x)*Math.min(1,dt*4+.001);st.y+=(st.ty-st.y)*Math.min(1,dt*4+.001);
    const yaw=(S.spin?t*S.spin:Math.sin(t*.35)*(S.osc||0))+st.x*.6,pit=(S.tilt||0)+Math.sin(t*.27)*.05-st.y*.35,cyw=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cam=3.4,piv=S.pivot||[0,0,0];
    for(let i=0;i<n;i++){
      let x=S.P[i][0],y=S.P[i][1],z=S.P[i][2];
      if(S.groups)for(const g of S.groups)if(i>=g.a&&i<g.b){const a=g.v*t,dx=x-g.cx,dy=y-g.cy;x=g.cx+dx*Math.cos(a)-dy*Math.sin(a);y=g.cy+dx*Math.sin(a)+dy*Math.cos(a);}
      if(S.bob)y+=Math.sin(t*.8+i)*.04;
      x-=piv[0];y-=piv[1];z-=piv[2];
      const x1=x*cyw+z*syw,z1=-x*syw+z*cyw,y2=y*cp-z1*sp,z2=y*sp+z1*cp,k=cam/(cam+z2);
      cur[i][0]=x1;cur[i][1]=y2;cur[i][2]=z2;
      const s=scr[i];s[0]=cx+x1*R*k*.9;s[1]=cy-y2*R*k*.9;s[2]=k;s[3]=clamp(.5-z2*.5,.12,1);
    }
    ctx.lineWidth=1;
    for(const [a,b] of S.E){const A=scr[a],B=scr[b],al=(A[3]+B[3])/2*.5,c=C[K2(S.K[a],S.K[b])];ctx.strokeStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+al.toFixed(3)+')';ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();}
    for(const p of pk){
      if(!reduce){p.t+=p.v*dt;if(p.t>=1){p.t=0;p.e=Math.floor(rnd()*S.E.length);}}
      const e=S.E[p.e],A=scr[e[0]],B=scr[e[1]],x=A[0]+(B[0]-A[0])*p.t,y=A[1]+(B[1]-A[1])*p.t,al=(A[3]+B[3])/2,c=C[1];
      ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(.18*al).toFixed(3)+')';ctx.beginPath();ctx.arc(x,y,5.5,0,TAU);ctx.fill();
      ctx.fillStyle='rgba(235,248,255,'+(.95*al).toFixed(3)+')';ctx.beginPath();ctx.arc(x,y,1.7,0,TAU);ctx.fill();
    }
    for(let i=0;i<n;i++){
      const s=scr[i],c=C[S.K[i]],r=(S.K[i]===1?3.1:2.3)*s[2]*(lite?1:1.1),lab=S.labels&&S.labels[i];
      if(lab){ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(s[3]*.85).toFixed(3)+')';ctx.font='600 '+Math.round(13*s[2]*1.3)+'px ui-monospace,monospace';ctx.fillText(lab,s[0],s[1]);continue;}
      if(S.K[i]!==0){ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(.14*s[3]).toFixed(3)+')';ctx.beginPath();ctx.arc(s[0],s[1],r*3.2,0,TAU);ctx.fill();}
      ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(s[3]).toFixed(3)+')';ctx.beginPath();ctx.arc(s[0],s[1],r,0,TAU);ctx.fill();
    }
    st.last=t;
  }
  function K2(a,b){return a===b?a:(a===1||b===1?1:(a===2||b===2?2:0));}
  function loop(now){st.raf=0;if(!st.vis||document.hidden)return;const t=(now-st.t0)/1000,dt=Math.min(.05,t-st.last||.016);frame(t,dt);st.raf=requestAnimationFrame(loop);}
  function run(){if(reduce||st.raf||!st.vis||document.hidden)return;st.last=(performance.now()-st.t0)/1000;st.raf=requestAnimationFrame(loop);}
  host.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();st.tx=clamp(((e.clientX-r.left)/r.width)*2-1,-1,1);st.ty=clamp(((e.clientY-r.top)/r.height)*2-1,-1,1);},{passive:true});
  host.addEventListener('pointerleave',()=>{st.tx=0;st.ty=0;});
  document.addEventListener('visibilitychange',run);
  addEventListener('pagehide',()=>{if(st.raf)cancelAnimationFrame(st.raf);st.raf=0;});
  if('ResizeObserver'in window)new ResizeObserver(size).observe(canvas);else addEventListener('resize',size);
  size();frame(1.2,0);host.classList.add('ready');
  if('IntersectionObserver'in window)new IntersectionObserver(es=>{st.vis=es[0].isIntersecting;if(st.vis)run();}).observe(canvas);else{st.vis=true;run();}
}
function init(){
  document.querySelectorAll('canvas[data-scene3d],#evolveCanvas').forEach(c=>{
    if(c.dataset.ready)return;c.dataset.ready='1';
    const name=c.dataset.scene3d||'sphere';
    if('IntersectionObserver'in window){const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();start(c,name);}},{rootMargin:'200px'});o.observe(c);}else start(c,name);
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
