/* EVOLVE hero: a 3D human face built from thousands of light points.
   Procedural geometry (no external assets, no libraries) rendered with raw WebGL.
   Blue + pink lighting, mouse/touch interaction, click shockwave, assembly intro.
   Respects prefers-reduced-motion (renders one still frame). */
(()=>{
'use strict';
const canvas=document.getElementById('evolveCanvas');
if(!canvas)return;
const hero=canvas.closest('.evolve-hero')||canvas.parentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl=canvas.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});
if(!gl){hero.classList.add('no-webgl');return;}

/* ---------- deterministic RNG so the face is identical on every load ---------- */
let seed=20260311;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};

/* ---------- face geometry ---------- */
const A=0.80,B=1.04,C=0.86,P=2.9; /* superellipsoid half-axes + squareness */
const g=(x,y,cx,cy,sx,sy,amp)=>amp*Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
const sym=(x,y,cx,cy,sx,sy,amp)=>g(x,y,cx,cy,sx,sy,amp)+g(x,y,-cx,cy,sx,sy,amp);
function relief(x,y){
  let h=0;
  h+=g(x,y,0,0.02,0.075,0.30,0.20);          /* nose bridge */
  h+=g(x,y,0,-0.27,0.11,0.085,0.21);         /* nose tip */
  h+=sym(x,y,0.14,-0.28,0.06,0.055,0.07);    /* nostril wings */
  h+=sym(x,y,0.30,0.30,0.20,0.055,0.075);    /* brow ridge */
  h+=sym(x,y,0.31,0.14,0.115,0.065,-0.085);  /* eye sockets */
  h+=sym(x,y,0.31,0.14,0.065,0.042,0.05);    /* eyeballs */
  h+=sym(x,y,0.50,-0.14,0.17,0.15,0.055);    /* cheekbones */
  h+=sym(x,y,0.72,0.32,0.08,0.22,-0.05);     /* temples */
  h+=g(x,y,0,-0.50,0.15,0.040,0.075);        /* upper lip */
  h+=g(x,y,0,-0.665,0.14,0.045,0.065);       /* lower lip */
  h+=g(x,y,0,-0.585,0.22,0.011,-0.055);      /* mouth line */
  h+=g(x,y,0,-0.76,0.11,0.035,-0.035);       /* chin dip */
  h+=g(x,y,0,-0.93,0.17,0.10,0.10);          /* chin */
  h+=sym(x,y,0.33,-0.75,0.16,0.15,0.03);     /* jaw */
  return h;
}
function surface(dx,dy,dz){
  const r=Math.pow(Math.abs(dx/A)**P+Math.abs(dy/B)**P+Math.abs(dz/C)**P,-1/P);
  let x=dx*r,y=dy*r,z=dz*r;
  const taper=1-0.20*Math.pow(Math.max(0,Math.min(1,(-y+0.1)/1.0)),1.4); /* narrower jaw */
  x*=taper;
  if(z>0){const f=Math.min(1,Math.max(0,(dz-0.05)/0.45));z+=1.5*relief(x,y)*(f*f*(3-2*f));}
  return [x,y,z];
}
function norm3(v){const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function faceNormal(d){
  const e=0.012;let t1=cross(d,Math.abs(d[1])<0.9?[0,1,0]:[1,0,0]);t1=norm3(t1);const t2=norm3(cross(d,t1));
  const s=(t)=>surface(...norm3([d[0]+t[0]*e,d[1]+t[1]*e,d[2]+t[2]*e]));
  const a=sub(s(t1),surface(...norm3([d[0]-t1[0]*e,d[1]-t1[1]*e,d[2]-t1[2]*e])));
  const b=sub(s(t2),surface(...norm3([d[0]-t2[0]*e,d[1]-t2[1]*e,d[2]-t2[2]*e])));
  let n=norm3(cross(a,b));const p=surface(...d);if(n[0]*p[0]+n[1]*p[1]+n[2]*p[2]<0)n=[-n[0],-n[1],-n[2]];return n;
}

const mobile=Math.min(innerWidth,innerHeight)<620||matchMedia('(pointer:coarse)').matches;
const N_FACE=mobile?6500:15000,N_NECK=mobile?500:1400,N_DUST=mobile?500:1400;
const N_FEAT=mobile?1500:4800,N_EYE=mobile?60:200;
const N=N_FACE+N_FEAT+N_EYE+N_NECK+N_DUST;
const STRIDE=12; /* pos3 scatter3 norm3 seed1 kind1 size1 pad1 */
const data=new Float32Array(N*STRIDE);
let k=0;
function put(p,s,n,sd,kind,size){data.set([p[0],p[1],p[2],s[0],s[1],s[2],n[0],n[1],n[2],sd,kind,size],k*STRIDE);k++;}
const dev=(d,n)=>Math.max(0,Math.min(0.45,(1-(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]))*(d[2]>0.25?1.1:0)));
function scatter(){const u=rnd()*2-1,t=rnd()*6.2832,r=1.6+rnd()*2.6,q=Math.sqrt(1-u*u);return [q*Math.cos(t)*r,u*r*0.9,q*Math.sin(t)*r-0.5];}

/* face points: Fibonacci sphere directions, dense at the front, sparse at the back */
{let i=0,placed=0;const golden=Math.PI*(3-Math.sqrt(5));
 const TOT=Math.round(N_FACE*1.7);
 while(placed<N_FACE&&i<TOT){
  const y=1-2*((i+0.5)/TOT);const rr=Math.sqrt(Math.max(0,1-y*y));const th=golden*i;i++;
  const d=[Math.cos(th)*rr,y,Math.sin(th)*rr];
  const front=d[2]>0.0;if(!front&&rnd()>0.28)continue; /* thin out the back of the head */
  if(y<-0.97)continue;
  const p=surface(d[0],d[1],d[2]);const n=faceNormal(d);
  const jitter=0.004;p[0]+=(rnd()-.5)*jitter;p[1]+=(rnd()-.5)*jitter;p[2]+=(rnd()-.5)*jitter;
  put(p,scatter(),n,rnd(),dev(d,n)*0.8,0.8+rnd()*0.9);placed++;
 }
 /* top up with random front-weighted points so the count is always exact */
 while(placed<N_FACE){const u=rnd()*2-1,t=rnd()*6.2832,q=Math.sqrt(1-u*u);const d=[Math.cos(t)*q,u*0.95,Math.abs(Math.sin(t)*q)];const l=Math.hypot(...d);d[0]/=l;d[1]/=l;d[2]/=l;put(surface(...d),scatter(),faceNormal(d),rnd(),0,0.8+rnd()*0.9);placed++;}
}
/* importance sampling: extra points where the face has relief (eyes, nose, lips, chin) */
{let got=0,tries=0;while(got<N_FEAT&&tries<N_FEAT*400){tries++;
  const u=rnd()*2-1,t=rnd()*6.2832,q=Math.sqrt(1-u*u);const d=[Math.cos(t)*q,u*0.95,Math.abs(Math.sin(t)*q)];const l=Math.hypot(...d);d[0]/=l;d[1]/=l;d[2]/=l;
  if(d[2]<0.3)continue;const n=faceNormal(d);const dv=dev(d,n);if(rnd()>Math.min(1,dv*9))continue;
  put(surface(...d),scatter(),n,rnd(),dv,0.7+rnd()*0.7);got++;}
 while(got<N_FEAT){const d=norm3([0,0,1]);put(surface(...d),scatter(),[0,0,1],rnd(),0,1);got++;}}
/* eyes: dense bright clusters */
for(let i=0;i<N_EYE;i++){const sx=i%2?1:-1;const a=rnd()*6.2832,r=Math.sqrt(rnd())*0.05;
  const x=sx*0.31+Math.cos(a)*r,y=0.14+Math.sin(a)*r*0.7;const d=norm3([x/1.0,y,0.95]);const p=surface(...d);p[0]=x;p[1]=y;p[2]+=0.02;
  put(p,scatter(),norm3([sx*0.1,0,1]),rnd(),0.45,1.1+rnd()*0.6);}
/* neck + shoulders hint */
for(let i=0;i<N_NECK;i++){
  const a=rnd()*6.2832,h=-0.8-rnd()*0.95,rad=0.30+Math.max(0,(-h-1.2))*0.55;
  const p=[Math.cos(a)*rad,h,Math.sin(a)*rad*0.8-0.1];put(p,scatter(),norm3([Math.cos(a),0.1,Math.sin(a)]),rnd(),0,0.7+rnd()*0.6);
}
/* dust: free floating points around the head */
for(let i=0;i<N_DUST;i++){const s=scatter();put(s,s,[0,0,1],rnd(),1,0.5+rnd()*1.1);}

/* ---------- shaders ---------- */
const VS=`
attribute vec3 aPos;attribute vec3 aScat;attribute vec3 aNorm;attribute vec3 aMeta; /* seed, kind, size */
uniform float uTime,uForm,uAspect,uDpr,uScale,uScroll,uPulseT;
uniform vec2 uRot,uMouse,uOff,uPulseP;
varying vec3 vCol;varying float vA;
const vec3 BLUE=vec3(.12,.46,1.),PINK=vec3(1.,.16,.62),ICE=vec3(.62,.82,1.);
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){
 float seed=aMeta.x,kind=aMeta.y;
 vec3 p=aPos,n=aNorm;
 if(kind<.5){
  float delay=seed*.45;float f=clamp((uForm-delay)/.55,0.,1.);f=f*f*(3.-2.*f);
  p=mix(aScat,aPos,f);
  float br=sin(uTime*1.2)*.006;p+=n*br;
  p+=.004*vec3(sin(uTime*1.7+seed*40.),cos(uTime*1.3+seed*61.),sin(uTime*1.1+seed*23.));
  p+=(1.-f)*.25*vec3(sin(uTime*.8+seed*30.),cos(uTime*.9+seed*17.),0.);
 }else{
  float a=uTime*(.05+seed*.07)+seed*6.283;
  p=rotY(a)*aScat*vec3(1.,1.,1.);p.y+=sin(uTime*.4+seed*20.)*.15;
 }
 mat3 R=rotY(uRot.x)*rotX(uRot.y);
 vec3 q=R*p;vec3 nn=R*n;
 /* scroll parallax + lift */
 q.y+=uScroll*.35;
 float cam=3.4;float w=cam-q.z;float persp=cam/w;
 vec2 s=q.xy*persp*uScale;s.x/=uAspect;s+=uOff;
 /* mouse repel */
 vec2 m=uMouse;vec2 dm=(s-m);dm.x*=uAspect;float dist=length(dm);
 float rep=exp(-dist*dist*45.)*.12;s+=normalize(dm+1e-5)*rep*vec2(1./uAspect,1.);
 /* click shockwave */
 float age=uTime-uPulseT;if(age>0.&&age<2.2){
  vec2 dp=s-uPulseP;dp.x*=uAspect;float dd=length(dp);float ring=exp(-pow((dd-age*.7)*7.,2.));
  s+=normalize(dp+1e-5)*ring*.07*(1.-age/2.2)*vec2(1./uAspect,1.);}
 gl_Position=vec4(s,0.,1.);
 /* lighting: blue from the left, pink from the right, ice rim from behind */
 vec3 L1=normalize(vec3(-.9,.2,.45)),L2=normalize(vec3(.95,-.35,.45)),L3=normalize(vec3(0.,.6,-1.)),L4=normalize(vec3(0.,.9,.5));
 float d1=max(dot(nn,L1),0.),d2=max(dot(nn,L2),0.),rim=pow(1.-max(nn.z,0.),2.5);
 float d4=max(dot(nn,L4),0.);vec3 col=BLUE*pow(d1,1.6)*1.7+PINK*pow(d2,1.6)*1.6+ICE*pow(d4,2.)*.55+ICE*max(dot(nn,L3),0.)*.35+mix(BLUE,PINK,.5)*rim*.35+vec3(.03,.04,.08);
 /* scanning band */
 float band=exp(-pow((q.y-(sin(uTime*.55)*1.1))*9.,2.));col+=ICE*band*.65;
 float fw=kind<.5?kind/.45:0.;col+=mix(ICE,vec3(1.),.5)*fw*.75;
 if(kind>.5){col=mix(BLUE,PINK,fract(seed*7.))*.55;}
 vCol=col*1.9;
 float tw=.75+.25*sin(uTime*2.+seed*90.);
 vA=(kind>.5?.45:.9)*tw*smoothstep(-1.1,.9,q.z+.6);
 float size=(aMeta.z*.9+.8)*(1.+q.z*.3)*uDpr*(uScale/.62)*(kind>.5?.8:1.)*(1.+fw*.35);
 gl_PointSize=size*(1.+ (band*.8+rep*6.));
}`;
const FS=`
precision mediump float;varying vec3 vCol;varying float vA;
void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;
 float a=smoothstep(.5,.0,d);a=a*a*1.4;gl_FragColor=vec4(vCol*a*vA,a*vA);}`;

function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null;}return o;}
const vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);
if(!vs||!fs){hero.classList.add('no-webgl');return;}
const prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){hero.classList.add('no-webgl');return;}
gl.useProgram(prog);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
const attr=(n,size,off)=>{const l=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,STRIDE*4,off*4);};
attr('aPos',3,0);attr('aScat',3,3);attr('aNorm',3,6);attr('aMeta',3,9);
const U={};['uTime','uForm','uAspect','uDpr','uScale','uScroll','uPulseT','uRot','uMouse','uOff','uPulseP'].forEach(n=>U[n]=gl.getUniformLocation(prog,n));
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);

/* ---------- state + interaction ---------- */
let w=1,h=1,dpr=1;
const st={mx:0,my:0,tx:0,ty:0,rx:0,ry:0,form:reduce?1:0,pulseT:-10,px:0,py:0,mouseX:9,mouseY:9,scroll:0,active:false};
function resize(){
  dpr=Math.min(devicePixelRatio||1,mobile?1.5:2);const r=canvas.getBoundingClientRect();
  w=Math.max(1,Math.round(r.width));h=Math.max(1,Math.round(r.height));
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl.viewport(0,0,canvas.width,canvas.height);
}
function toNdc(e){const r=canvas.getBoundingClientRect();return [((e.clientX-r.left)/r.width)*2-1,-(((e.clientY-r.top)/r.height)*2-1)];}
hero.addEventListener('pointermove',e=>{const [x,y]=toNdc(e);st.tx=x;st.ty=y;st.mouseX=x;st.mouseY=y;st.active=true;},{passive:true});
hero.addEventListener('pointerleave',()=>{st.tx=0;st.ty=0;st.mouseX=9;st.mouseY=9;st.active=false;});
hero.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input,label'))return;const [x,y]=toNdc(e);st.px=x;st.py=y;st.pulseT=clock();},{passive:true});
addEventListener('scroll',()=>{st.scroll=Math.min(1,Math.max(0,scrollY/Math.max(1,h)));},{passive:true});
addEventListener('resize',()=>{resize();draw(clock());});
const t0=performance.now();const clock=()=>(performance.now()-t0)/1000;

let visible=true;
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!raf)raf=requestAnimationFrame(loop);}).observe(hero);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible&&!raf)raf=requestAnimationFrame(loop);});

function draw(t){
  const aspect=w/h;
  const wide=aspect>1.15;
  /* idle sway + pointer follow (smoothed) */
  st.mx+=(st.tx-st.mx)*0.06;st.my+=(st.ty-st.my)*0.06;
  const idle=reduce?0:t;
  const yaw=0.12*Math.sin(idle*.35)+st.mx*0.55-(wide?0.12:0),pitch=0.05*Math.sin(idle*.27)-st.my*0.22;
  if(!reduce)st.form=Math.min(1,st.form+0.0075);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(U.uTime,reduce?2.0:t);gl.uniform1f(U.uForm,st.form);gl.uniform1f(U.uAspect,aspect);gl.uniform1f(U.uDpr,dpr);
  gl.uniform1f(U.uScale,wide?Math.min(0.57,0.45*aspect/1.6+0.09):0.66);
  gl.uniform1f(U.uScroll,st.scroll);gl.uniform1f(U.uPulseT,st.pulseT);
  gl.uniform2f(U.uRot,yaw,pitch);gl.uniform2f(U.uMouse,st.mouseX,st.mouseY);
  gl.uniform2f(U.uOff,wide?0.44:0.0,wide?-0.02:-0.04);gl.uniform2f(U.uPulseP,st.px,st.py);
  gl.drawArrays(gl.POINTS,0,N);
}
let raf=0;
function loop(){raf=0;if(!visible||document.hidden)return;draw(clock());raf=requestAnimationFrame(loop);}
resize();draw(clock());
hero.classList.add('ready');
if(!reduce)raf=requestAnimationFrame(loop);
})();
