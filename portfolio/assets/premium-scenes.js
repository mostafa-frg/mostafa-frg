/* MOSTA — EVOLVE-grade, page-specific particle sculptures.
   Shared rendering language with the homepage; independent deterministic geometry per route. */
(()=>{'use strict';
const page=location.pathname.split('/').pop()||'index.html';if(page==='index.html')return;
const defs={
'kali.html':['dragon','KALI LINUX / THE DRAGON','OFFENSIVE SECURITY · AUTHORIZED LABS'],
'termux.html':['phone','TERMUX / MOBILE TERMINAL','ANDROID · SHELL · AUTOMATION'],
'terminal-tools.html':['workstation','COMMAND ENGINE','DESKTOP CLI · SYSTEM OPERATIONS'],
'tools.html':['matrix','ENGINEERING TOOL MATRIX','NETWORKING · SECURITY · SYSTEMS'],
'systems.html':['server','SYSTEMS CORE','LINUX · SHELL · SERVICES'],
'projects.html':['orbit','PROJECT ORBIT','BUILD · TEST · VERIFY'],
'about.html':['core','PLATFORM ENGINE','LOCAL-FIRST ENGINEERING'],
'security.html':['shield','TRUST BOUNDARY','PRIVACY · DEFENSE · INTEGRITY'],
'contact.html':['signal','SIGNAL LINK','SUPPORT · COMMUNICATION'],
'auth.html':['lock','IDENTITY GATE','SECURE ACCESS'],
'dashboard.html':['dashboard','OPS CONSOLE','WORKSPACE TELEMETRY'],
'404.html':['portal','ROUTE PORTAL','NAVIGATION SYSTEM'],
'vesper.html':['vesper','VESPER / PARTICLE MOTION','A LIVING INTERFACE']};
const cfg=defs[page];if(!cfg)return;
const host=page==='vesper.html'?document.querySelector('#vesperStage'):
(['auth.html','dashboard.html'].includes(page)?document.querySelector(page==='auth.html'?'.auth-card':'.dash-head'):
document.querySelector('.portal-hero,.directory-hero,.hero'));
if(!host||host.dataset.sceneReady)return;host.dataset.sceneReady='evolve';
host.classList.add('mosta-scene-host','mosta-scene-page-hero');
const canvas=document.createElement('canvas');canvas.className='mosta-scene-canvas';canvas.setAttribute('aria-hidden','true');
const cap=document.createElement('div');cap.className='mosta-scene-caption';const label=document.createElement('span'),sub=document.createElement('small');label.textContent=cfg[1];sub.textContent=cfg[2];cap.append(label,sub);
const hit=document.createElement('button');hit.type='button';hit.className='mosta-scene-hit';hit.textContent='↻';hit.setAttribute('aria-label','Rotate and pulse the 3D sculpture');host.append(canvas,cap,hit);
const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl){host.classList.add('no-webgl');return}
let seed=0x51a7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const points=[];
const add=(p,n=[0,0,1],kind=0)=>points.push({p,n,kind,s:rnd()});
function ell(cx,cy,cz,rx,ry,rz,kind=0,count=900){for(let i=0;i<count;i++){const y=1-2*(i+.5)/count,a=i*2.39996323,r=Math.sqrt(1-y*y),x=r*Math.cos(a),z=r*Math.sin(a);add([cx+x*rx,cy+y*ry,cz+z*rz],[x/Math.max(rx,.001),y/Math.max(ry,.001),z/Math.max(rz,.001)],kind)}}
function tube(path,r,kind=0,steps=220,around=12){for(let j=0;j<=steps;j++){const t=j/steps*(path.length-1),i=Math.min(path.length-2,Math.floor(t)),f=t-i,a=path[i],b=path[i+1],p=a.map((v,k)=>v+(b[k]-v)*f),d=b.map((v,k)=>v-a[k]),dl=Math.hypot(...d)||1;let u=[-d[1]/dl,d[0]/dl,0],ul=Math.hypot(...u)||1;u=u.map(v=>v/ul);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];for(let q=0;q<around;q++){const a2=q/around*Math.PI*2,n=u.map((v,k)=>v*Math.cos(a2)+[...v][k]*0);const nn=[u[0]*Math.cos(a2)+v[0]*Math.sin(a2),u[1]*Math.cos(a2)+v[1]*Math.sin(a2),u[2]*Math.cos(a2)+v[2]*Math.sin(a2)];add([p[0]+r*nn[0],p[1]+r*nn[1],p[2]+r*nn[2]],nn,kind)}}}
function box(cx,cy,cz,sx,sy,sz,kind=0,detail=38){for(let face=0;face<6;face++)for(let i=0;i<detail*detail;i++){const u=(rnd()-.5),v=(rnd()-.5),p=[cx,cy,cz],n=[0,0,0];if(face<2){p[0]+=(face?1:-1)*sx/2;p[1]+=u*sy;p[2]+=v*sz;n[0]=face?1:-1}else if(face<4){p[1]+=(face===2?1:-1)*sy/2;p[0]+=u*sx;p[2]+=v*sz;n[1]=face===2?1:-1}else{p[2]+=(face===4?1:-1)*sz/2;p[0]+=u*sx;p[1]+=v*sy;n[2]=face===4?1:-1}add(p,n,kind)}}
function torus(R,r,kind=0,axis='y',count=2200){for(let i=0;i<count;i++){const a=rnd()*Math.PI*2,b=rnd()*Math.PI*2,rr=R+r*Math.cos(b),x=rr*Math.cos(a),z=rr*Math.sin(a),y=r*Math.sin(b);let p=[x,y,z],n=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];if(axis==='x'){p=[y,x,z];n=[n[1],n[0],n[2]]}if(axis==='z'){p=[x,z,y];n=[n[0],n[2],n[1]]}add(p,n,kind)}}
function wing(side){for(let i=0;i<7600;i++){const u=rnd(),v=rnd(),span=1.55*u,chord=(.12+.8*Math.sin(u*Math.PI))*(1-v),x=side*(.16+span),y=.12+v*chord-.25*u,z=-.10+.16*Math.sin(u*Math.PI)+v*.035;if(v<.86&&Math.abs(y)<chord+.04)add([x,y,z],[side*.15,.12,1],1)}}
function build(){
const type=cfg[0];
if(type==='dragon'){
 const body=[];for(let i=0;i<=48;i++){const t=i/48;body.push([-.10+Math.sin(t*5.4)*.34+t*.30,.62-t*2.0,Math.cos(t*4.4)*.13])}
 tube(body,.115,0,760,18);ell(.02,.66,.04,.28,.23,.24,0,2600);ell(.02,.77,.17,.20,.12,.12,1,1000);
 ell(-.16,.67,.245,.075,.055,.035,2,420);ell(.19,.67,.245,.075,.055,.035,2,420);
 ell(0,.47,.25,.17,.07,.10,0,800);
 for(const s of [-1,1]){tube([[s*.12,.78,.08],[s*.22,.99,.04],[s*.34,1.18,.02],[s*.28,1.28,.0]],.038,2,150,10);tube([[s*.18,.53,.18],[s*.38,.49,.27],[s*.58,.42,.28]],.018,3,120,8);tube([[s*.12,.48,.2],[s*.18,.30,.32],[s*.24,.22,.33]],.022,2,100,9);
 const leg=[[s*.20,.05,0],[s*.43,-.08,.04],[s*.55,-.36,.08]];tube(leg,.065,0,140,12);for(let c=-1;c<=1;c++)tube([[s*.55,-.36,.08],[s*(.58+c*.09),-.48,.16],[s*(.62+c*.10),-.53,.18]],.022,3,55,8)}
 wing(-1);wing(1);
 for(let i=0;i<28;i++){const t=i/28,y=.45-t*1.48,x=Math.sin(t*5.4)*.34+t*.30; tube([[x,y,.1],[x-.07,y-.10,.20],[x-.13,y-.18,.16]],.018,2,30,7);ell(x,y,.1,.105,.045,.09,1,110)}
 tube([[.10,-1.20,.1],[.42,-1.42,.12],[.70,-1.38,.1],[.94,-1.15,.08],[1.08,-1.04,.06]],.052,0,240,12);
 }else if(type==='phone'){
 box(0,0,0,.96,1.92,.17,0,55);box(0,0,.095,.84,1.75,.025,1,50);box(0,.81,.12,.18,.025,.018,3,16);ell(0,-.82,.12,.04,.04,.02,2,220);
 for(let i=0;i<15;i++){const y=.62-i*.085;const len=.18+(.12+(i%4)*.08);tube([[-.34,y,.14],[-.34+len,y,.14]],.009,i%3,25,7)}
 for(let i=0;i<3;i++)ell(-.22+i*.22,-.61,.14,.027,.027,.014,2,120);
 }else if(type==='workstation'){
 box(0,.20,0,1.85,1.30,.14,0,48);box(0,.20,.085,1.68,1.12,.025,1,55);box(0,-.55,-.04,.20,.55,.22,2,28);box(0,-.84,0,1.20,.10,.58,2,35);
 for(let i=0;i<8;i++){const y=.62-i*.14;tube([[-.68,y,.12],[.02+(i%3)*.12,y,.12],[.36+(i%2)*.2,y,.12]],.012,i%3,65,7)}ell(-.70,.68,.12,.025,.025,.012,3,160);
 }else if(type==='matrix'){
 torus(.68,.035,0,'y',3400);torus(.68,.035,1,'x',3400);torus(.68,.035,2,'z',3400);ell(0,0,0,.25,.25,.25,3,1800);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*.95,y=Math.sin(a)*.95;ell(x,y,0,.105,.105,.105,i%3,300);tube([[0,0,0],[x*.72,y*.72,.02],[x,y,0]],.018,1,65,7)}
 }else if(type==='server'){
 for(let rack=0;rack<3;rack++){const x=(rack-1)*.58;box(x,0,0,.48,1.75,.56,0,30);for(let j=0;j<5;j++){const y=-.68+j*.32;box(x,y,.29,.39,.22,.025,1,20);for(let k=0;k<3;k++)ell(x-.13+k*.12,y,.315,.018,.018,.01,k===0?2:3,70)}}}
 }else if(type==='orbit'){
 ell(0,0,0,.36,.36,.36,2,2800);torus(.86,.035,0,'y',4200);torus(1.08,.028,1,'x',4200);torus(1.28,.018,3,'z',4200);ell(.86,.12,0,.105,.105,.105,3,500);ell(-.58,-.62,.05,.07,.07,.07,1,300);
 }else if(type==='core'){
 ell(0,0,0,.50,.50,.50,0,4200);torus(.88,.035,1,'x',4200);torus(.88,.035,2,'y',4200);torus(.88,.035,3,'z',4200);for(let i=0;i<10;i++){const a=i*Math.PI/5;const x=Math.cos(a),y=Math.sin(a);tube([[x*.45,y*.45,0],[x*.88,y*.88,.05]],.018,1,100,8);ell(x*.98,y*.98,0,.06,.06,.06,2,250)}
 }else if(type==='shield'){
 for(let i=0;i<9;i++){const y=.88-i*.20,w=.65*Math.sqrt(Math.max(.05,1-Math.pow((y+.05)/1.0,2)));tube([[-w,y,.04],[w,y,.04]],.018,i%2,120,8)}
 tube([[-.65,.88,0],[-.60,.20,0],[-.40,-.48,0],[0,-1.02,0],[.40,-.48,0],[.60,.20,0],[.65,.88,0]],.05,0,600,13);
 tube([[-.28,-.02,.13],[-.04,-.30,.16],[.36,.30,.15]],.045,2,240,11);
 }else if(type==='signal'){
 ell(0,.55,0,.11,.11,.11,2,800);for(let i=1;i<=4;i++)torus(.22*i,.018,i%3,'z',2200);tube([[0,-.92,0],[0,.35,0]],.055,0,220,12);ell(0,-.92,0,.12,.12,.12,3,700);
 }else if(type==='lock'){
 box(0,-.36,0,1.12,.78,.34,0,50);box(0,-.36,.19,.96,.62,.035,1,42);torus(.37,.065,2,'z',2600);tube([[-.37,-.02,0],[-.37,.35,0],[-.25,.61,0],[0,.72,0],[.25,.61,0],[.37,.35,0],[.37,-.02,0]],.055,0,340,13);ell(0,-.36,.25,.075,.10,.035,3,450);
 }else if(type==='dashboard'){
 box(0,0,0,1.9,1.25,.15,0,52);box(0,0,.085,1.72,1.08,.025,1,50);for(let i=0;i<6;i++){const x=-.68+i*.27;tube([[x,-.40,.13],[x,-.08+Math.sin(i*1.4)*.30,.13],[x+.1,.25,.13]],.018,i%3,90,8)}torus(.25,.025,2,'z',1800);
 }else{torus(1,.15,0,'y',5200);torus(1,.09,1,'x',4200);torus(1,.05,2,'z',3200);ell(0,0,0,.22,.22,.22,3,1800)}
}
build();
const N=points.length,STR=13,data=new Float32Array(N*STR);
for(let i=0;i<N;i++){const o=i*STR,p=points[i],a=p.p,n=p.n;data.set([a[0],a[1],a[2],n[0],n[1],n[2],(rnd()*2-1)*3,(rnd()*2-1)*3,(rnd()*2-1)*2,p.s,p.kind,.65+rnd()*.8,0],o)}
const VS=`attribute vec3 aPos;attribute vec3 aNorm;attribute vec3 aScatter;attribute vec3 aMeta;uniform float uTime,uForm,uAspect,uDpr,uScale,uPulseT;uniform vec2 uRot,uMouse,uPulseP;varying vec3 vCol;varying float vA;const vec3 BLUE=vec3(.12,.46,1.),PINK=vec3(1.,.16,.62),ICE=vec3(.62,.82,1.);mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}void main(){float seed=aMeta.x,kind=aMeta.y;vec3 p=aPos,n=aNorm;float f=smoothstep(0.,1.,uForm-seed*.22);p=mix(aScatter,aPos,f);p+=n*(sin(uTime*1.2+seed*45.)*.006);p+=(1.-f)*.22*vec3(sin(uTime*.8+seed*30.),cos(uTime*.9+seed*17.),0.);mat3 R=rotY(uRot.x)*rotX(uRot.y);vec3 q=R*p,nn=R*n;float cam=3.6,w=cam-q.z,persp=cam/w;vec2 s=q.xy*persp*uScale;s.x/=uAspect;s+=uMouse*.035;gl_Position=vec4(s,0.,1.);float d1=max(dot(nn,normalize(vec3(-.9,.2,.45))),0.),d2=max(dot(nn,normalize(vec3(.95,-.35,.45))),0.),rim=pow(1.-max(nn.z,0.),2.5),d4=max(dot(nn,normalize(vec3(0.,.9,.5))),0.);vec3 col=BLUE*pow(d1,1.6)*1.7+PINK*pow(d2,1.6)*1.6+ICE*pow(d4,2.)*.55+ICE*rim*.55+vec3(.03,.04,.08);float band=exp(-pow((q.y-sin(uTime*.55)*1.1)*9.,2.));col+=ICE*band*.65;col=mix(col,kind<.5?BLUE:PINK,.13);vCol=col*1.9;vA=(kind>1.5?.65:.9)*(.75+.25*sin(uTime*2.+seed*90.));float size=(aMeta.z*1.4+1.)*(1.+q.z*.25)*uDpr*(uScale/.62);gl_PointSize=size*(1.+band*.8);}`;
const FS=`precision mediump float;varying vec3 vCol;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;float a=smoothstep(.5,.0,d);a=a*a*1.4;gl_FragColor=vec4(vCol*a*vA,a*vA);}`;
function shader(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
try{const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,VS));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('program link failed');gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const attr=(name,size,off)=>{const l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,STR*4,off*4)};attr('aPos',3,0);attr('aNorm',3,3);attr('aScatter',3,6);attr('aMeta',3,9);const U={};['uTime','uForm','uAspect','uDpr','uScale','uPulseT','uRot','uMouse','uPulseP'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);
let w=1,h=1,dpr=1,raf=0,visible=true,form=0,rx=0,ry=0,tx=0,ty=0,pulseT=-10,px=0,py=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now(),clock=()=>((performance.now()-t0)/1000);
function resize(){const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl.viewport(0,0,canvas.width,canvas.height)}
function draw(){raf=0;if(!visible||document.hidden)return;const t=clock();rx+=(tx-rx)*.055;ry+=(ty-ry)*.055;if(!reduced)form=Math.min(1,form+.009);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.uTime,reduced?2:t);gl.uniform1f(U.uForm,reduced?1:form);gl.uniform1f(U.uAspect,w/h);gl.uniform1f(U.uDpr,dpr);const wide=w/h>1.15;gl.uniform1f(U.uScale,wide?Math.min(.72,.52*w/h):.77);gl.uniform1f(U.uPulseT,pulseT);gl.uniform2f(U.uRot,.12*Math.sin(t*.35)+rx*.55-(wide?.12:0),.05*Math.sin(t*.27)-ry*.22);gl.uniform2f(U.uMouse,tx,ty);gl.uniform2f(U.uPulseP,px,py);gl.drawArrays(gl.POINTS,0,N);if(!reduced)raf=requestAnimationFrame(draw)}
function pulse(){pulseT=clock();if(reduced)draw()}
function coord(e){const r=canvas.getBoundingClientRect();return [((e.clientX-r.left)/r.width)*2-1,-(((e.clientY-r.top)/r.height)*2-1)]}
host.addEventListener('pointermove',e=>{const p=coord(e);tx=p[0];ty=p[1]},{passive:true});host.addEventListener('pointerleave',()=>{tx=ty=0});host.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,select,textarea,label'))pulse()},{passive:true});hit.addEventListener('click',pulse);hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pulse()}});
const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!reduced&&!raf)raf=requestAnimationFrame(draw);else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}});io.observe(host);addEventListener('resize',()=>{resize();draw()},{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible&&!reduced&&!raf)raf=requestAnimationFrame(draw)});resize();draw();if(!reduced)raf=requestAnimationFrame(draw);host.classList.add('premium-scene-ready');
}catch(e){console.error('MOSTA EVOLVE scene error',e);host.classList.add('scene-fallback')}
})();