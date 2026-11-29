/* MOSTA premium page scenes — particle-sculpted WebGL objects, styled to match EVOLVE. */
(()=>{'use strict';
const page=location.pathname.split('/').pop()||'index.html';
if(page==='index.html')return;
const scenes={
'kali.html':['dragon','KALI LINUX / THE DRAGON','OFFENSIVE SECURITY · AUTHORIZED LABS'],
'termux.html':['phone','TERMUX / MOBILE TERMINAL','ANDROID · SHELL · AUTOMATION'],
'terminal-tools.html':['terminal','COMMAND ENGINE','DESKTOP CLI · SYSTEM OPERATIONS'],
'tools.html':['toolbox','ENGINEERING TOOL MATRIX','NETWORKING · SECURITY · SYSTEMS'],
'systems.html':['systems','SYSTEMS CORE','LINUX · SHELL · SERVICES'],
'projects.html':['orbit','PROJECT ORBIT','BUILD · TEST · VERIFY'],
'about.html':['core','PLATFORM ENGINE','LOCAL-FIRST ENGINEERING'],
'security.html':['shield','TRUST BOUNDARY','PRIVACY · DEFENSE · INTEGRITY'],
'contact.html':['signal','SIGNAL LINK','SUPPORT · COMMUNICATION'],
'auth.html':['lock','IDENTITY GATE','SECURE ACCESS'],
'dashboard.html':['dashboard','OPS CONSOLE','WORKSPACE TELEMETRY'],
'404.html':['portal','ROUTE PORTAL','NAVIGATION SYSTEM'],
'vesper.html':['vesper','VESPER / PARTICLE MOTION','A LIVING INTERFACE']
};
const cfg=scenes[page];if(!cfg)return;
const host=page==='vesper.html'?document.querySelector('#vesperStage'):document.querySelector('.directory-hero .wrap,.portal-hero .wrap,.hero .wrap,.auth-card,.dash-head');
if(!host||host.dataset.sceneReady)return;
host.dataset.sceneReady='premium';
host.classList.add('mosta-scene-host','mosta-scene-page-hero');
const style=document.createElement('style');style.textContent=`
.mosta-scene-host{position:relative!important;isolation:isolate;min-height:360px;overflow:visible}
.mosta-scene-host .mosta-scene-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:1}
.mosta-scene-host .mosta-scene-caption{position:absolute;z-index:3;right:18px;bottom:12px;display:flex;flex-direction:column;gap:4px;text-align:right;pointer-events:none;text-shadow:0 2px 12px #05060f}
.mosta-scene-caption span{font:700 10px ui-monospace,monospace;letter-spacing:.2em;color:#dbe7ff}
.mosta-scene-caption small{font:9px ui-monospace,monospace;letter-spacing:.12em;color:#8fb4ff}
.mosta-scene-host .mosta-scene-hit{position:absolute;z-index:4;top:12px;right:12px;width:42px;height:42px;border:1px solid rgba(143,180,255,.38);border-radius:50%;background:rgba(8,12,30,.68);color:#b8d4ff;font:20px ui-monospace,monospace;cursor:pointer;touch-action:manipulation;backdrop-filter:blur(8px)}
.mosta-scene-host .mosta-scene-hit:active{cursor:grabbing}
.mosta-scene-host .mosta-scene-hit:focus-visible{outline:2px solid #62d7ee;outline-offset:-5px}
@media(max-width:760px){.mosta-scene-host{min-height:390px!important}.mosta-scene-host .mosta-scene-caption{right:10px;bottom:8px}}
`;document.head.append(style);
const canvas=document.createElement('canvas');canvas.className='mosta-scene-canvas';canvas.setAttribute('aria-hidden','true');
const cap=document.createElement('div');cap.className='mosta-scene-caption';const label=document.createElement('span'),sub=document.createElement('small');label.textContent=cfg[1];sub.textContent=cfg[2];cap.append(label,sub);
const hit=document.createElement('button');hit.type='button';hit.className='mosta-scene-hit';hit.textContent='↻';hit.setAttribute('aria-label','Interact with the 3D '+cfg[0]+' model. Drag or move pointer to rotate; tap to trigger a light pulse.');
host.append(canvas,cap,hit);
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl){host.classList.add('no-webgl');return;}
let seed=0x51a7;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pts=[],cols=[];
const add=(x,y,z,c=0)=>{pts.push(x,y,z);cols.push(c)};
function ell(cx,cy,cz,rx,ry,rz,c=0,n=700){for(let i=0;i<n;i++){const u=rand()*2-1,a=rand()*Math.PI*2,r=Math.sqrt(1-u*u);add(cx+rx*r*Math.cos(a),cy+ry*u,cz+rz*r*Math.sin(a),c)}}
function tube(path,r,c=0,steps=160,around=7){for(let j=0;j<=steps;j++){const t=j/steps*(path.length-1),i=Math.min(path.length-2,Math.floor(t)),f=t-i,a=path[i],b=path[i+1],p=a.map((v,k)=>v+(b[k]-v)*f);const tangent=b.map((v,k)=>v-a[k]),len=Math.hypot(...tangent)||1;const u=[-tangent[1]/len,tangent[0]/len,0],ul=Math.hypot(...u)||1;u[0]/=ul;u[1]/=ul;const v=[tangent[1]*u[2]-tangent[2]*u[1],tangent[2]*u[0]-tangent[0]*u[2],tangent[0]*u[1]-tangent[1]*u[0]];for(let q=0;q<around;q++){const a2=q/around*Math.PI*2;add(p[0]+r*(u[0]*Math.cos(a2)+v[0]*Math.sin(a2)),p[1]+r*(u[1]*Math.cos(a2)+v[1]*Math.sin(a2)),p[2]+r*(u[2]*Math.cos(a2)+v[2]*Math.sin(a2)),c)}}}
function wing(side,c){for(let i=0;i<2600;i++){const u=rand(),v=rand(),x=side*(.18+u*1.38),y=.05+v*(.18+u*.92),z=-.12+Math.sin(u*Math.PI)*.12;const edge=.18+u*.92;if(v*edge<.08+u*.08)add(x,y,z,c);}}
function box(cx,cy,cz,sx,sy,sz,c){for(let i=0;i<1100;i++){const face=Math.floor(rand()*6),u=rand()-.5,v=rand()-.5;let x=u*sx,y=v*sy,z=v*sz;if(face===0||face===1){x=(face?1:-1)*sx/2;y=u*sy;z=v*sz}else if(face===2||face===3){y=(face===2?1:-1)*sy/2;x=u*sx;z=v*sz}else{z=(face===4?1:-1)*sz/2;x=u*sx;y=v*sy}add(cx+x,cy+y,cz+z,c)}}
function torus(R,r,c,axis='y',n=1200){for(let i=0;i<n;i++){const u=rand()*Math.PI*2,v=rand()*Math.PI*2,rad=R+r*Math.cos(v),x=rad*Math.cos(u),z=rad*Math.sin(u),y=r*Math.sin(v);add(axis==='x'?y:x,axis==='x'?x:axis==='z'?z:y,axis==='x'?z:axis==='z'?y:z,c)}}
function build(){
 if(cfg[0]==='dragon'){
  /* A recognisable eastern dragon: long serpentine body, horned head, whiskers, antlers, four claws and sweeping wings. */
  const body=[];for(let i=0;i<=28;i++){const t=i/28;body.push([-.05+Math.sin(t*5.2)*.34+t*.30,.48-t*1.85,Math.cos(t*4.2)*.12])}
  tube(body,.105,0,420,11);ell(.03,.55,.02,.25,.22,.22,1,1400);ell(.03,.68,.13,.19,.12,.13,2,550);
  ell(-.15,.59,.2,.075,.065,.07,3,220);ell(.18,.59,.2,.075,.065,.07,3,220);
  tube([[-.12,.66,.05],[-.25,.88,.02],[-.34,1.03,.02]],.035,2,60,7);tube([[.12,.66,.05],[.25,.88,.02],[.34,1.03,.02]],.035,2,60,7);
  tube([[-.14,.51,.18],[-.32,.48,.27],[-.48,.42,.30]],.018,1,55,6);tube([[.14,.51,.18],[.32,.48,.27],[.48,.42,.30]],.018,1,55,6);
  tube([[-.1,.44,.18],[-.17,.32,.30],[-.2,.25,.34]],.022,3,55,6);tube([[.1,.44,.18],[.17,.32,.30],[.2,.25,.34]],.022,3,55,6);
  wing(-1,1);wing(1,1);
  for(const s of [-1,1]){tube([[s*.18,.05,0],[s*.42,-.12,.02],[s*.54,-.38,.04]],.055,2,90,8);tube([[s*.54,-.38,.04],[s*.63,-.49,.05]],.025,3,30,6);tube([[s*.54,-.38,.04],[s*.48,-.51,.05]],.025,3,30,6)}
  for(let i=0;i<14;i++){const t=i/14;const y=.35-t*1.35,x=Math.sin(t*5.2)*.34+t*.30; tube([[x,y,.1],[x-.08,y-.07,.2],[x-.12,y-.16,.17]],.018,2,18,5)}
  tube([[.1,-1.22,.1],[.42,-1.42,.12],[.68,-1.35,.1],[.88,-1.17,.08]],.055,0,120,8);
  for(let i=0;i<10;i++){const y=-.85+i*.13,x=Math.sin((.85-i*.13)/1.85*5.2)*.34+((.85-i*.13)/1.85)*.30;ell(x,y,.1,.12,.045,.09,2,90)}
 }else if(cfg[0]==='phone'){
  box(0,0,0,.94,1.8,.18,0);box(0,0,.105,.82,1.63,.035,1);ell(0,.73,.13,.11,.025,.018,2,180);ell(0,-.78,.13,.045,.045,.018,3,120);
  for(let i=0;i<9;i++)tube([[-.32,-.43+i*.11,.15],[.05,-.43+i*.11,.15],[.29,-.43+i*.11,.15]],.008,i%3,18,5);
  for(let i=0;i<3;i++)ell(-.24+i*.24,-.62,.15,.035,.035,.02,2,90);
 }else if(cfg[0]==='terminal'){
  box(0,.15,0,1.8,1.22,.15,0);box(0,.15,.09,1.64,1.06,.035,1);box(0,-.58,-.02,2.05,.13,.78,2);
  for(let i=0;i<7;i++){tube([[-.68,-.24+i*.13,.13],[.0+(i%3)*.23,-.24+i*.13,.13],[.22+(i%2)*.32,-.24+i*.13,.13]],.012,i%3,38,5)}
  ell(-.72,.59,.13,.035,.035,.02,3,90);ell(-.60,.59,.13,.035,.035,.02,2,90);ell(-.48,.59,.13,.035,.035,.02,1,90);
 }else if(cfg[0]==='toolbox'){box(0,0,0,1.55,1.05,.75,0);box(0,.62,0,.65,.18,.8,2);for(let i=0;i<3;i++)ell(-.48+i*.48,.05,.4,.13,.16,.045,i+1,260);tube([[-.48,.55,0],[-.48,.88,0],[.48,.88,0],[.48,.55,0]],.035,1,100,7)}
 else if(cfg[0]==='systems'){tube([[0,-1.2,0],[.3,-.6,0],[-.3,0,0],[.3,.6,0],[0,1.2,0]],.07,0,220,9);for(let i=0;i<4;i++)torus(.52,.025,i%3,'y',800)}
 else if(cfg[0]==='orbit'){ell(0,0,0,.36,.36,.36,2,1200);torus(.9,.035,0);torus(1.15,.025,1,'x');ell(.9,.12,0,.1,.1,.1,3,240)}
 else if(cfg[0]==='core'){box(0,0,0,1.1,1.1,1.1,0);ell(0,0,0,.3,.3,.3,2,1000);torus(.88,.025,1,'x');torus(.88,.025,3,'z')}
 else if(cfg[0]==='shield'){for(let i=0;i<4;i++){const y=.8-i*.4,w=.62-i*.12;tube([[-w,y,0],[w,y,0]],.025,0,45,6)}tube([[-.62,.8,0],[-.52,-.05,0],[0,-.92,0],[.52,-.05,0],[.62,.8,0]],.04,1,220,8);tube([[-.22,-.05,.1],[0,-.32,.1],[.3,.2,.1]],.035,2,100,7)}
 else if(cfg[0]==='signal'){ell(0,.65,0,.13,.13,.13,2,500);torus(.4,.025,0,'z');torus(.7,.02,1,'z');tube([[0,-.9,0],[0,.4,0]],.05,2,90,8)}
 else if(cfg[0]==='lock'){box(0,-.35,0,1.05,.75,.32,0);torus(.34,.07,1,'z',700);ell(0,-.35,.22,.07,.1,.04,2,160)}
 else if(cfg[0]==='dashboard'){box(0,0,0,1.8,1.15,.1,0);for(let i=0;i<7;i++)tube([[-.72+i*.2,-.38,.1],[-.72+i*.2,-.1+Math.sin(i)*.24,.1]],.025,2,35,6);torus(.28,.025,1)}
 else {torus(1,.18,0);torus(1,.1,1,'x');ell(0,0,0,.18,.18,.18,3,700)}
}
build();
const count=pts.length/3,positions=new Float32Array(pts),colors=new Float32Array(cols);
const VS=`attribute vec3 p;attribute float c;uniform float time,aspect,scale;uniform vec2 rot,mouse;varying vec3 col;varying float alpha;void main(){float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y);vec3 q=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy);q=vec3(q.x,q.y*cx-q.z*sx,q.y*sx+q.z*cx);float k=3.6/(3.6+q.z);vec2 pos=q.xy*k*scale;pos.x/=aspect;pos+=mouse*.10;gl_Position=vec4(pos,0.,1.);gl_PointSize=(1.2+2.2*k)*(1.+.2*sin(time*1.4+c*4.))*min(2.,scale*1.7);vec3 a=vec3(.12,.43,1.),b=vec3(.98,.2,.62),d=vec3(.38,.82,1.);col=mix(a,b,fract(c*.31));col=mix(col,d,smoothstep(-.4,.9,q.y)*.35);alpha=.58+.35*sin(time*1.8+c*10.);}`;
const FS=`precision mediump float;varying vec3 col;varying float alpha;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float a=1.-smoothstep(.08,.5,d);gl_FragColor=vec4(col*a*1.8,a*alpha);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
try{const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,VS));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);
const pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,positions,gl.STATIC_DRAW);let loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
const cb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,colors,gl.STATIC_DRAW);loc=gl.getAttribLocation(pr,'c');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,1,gl.FLOAT,false,0,0);
const U={};['time','aspect','scale','rot','mouse'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.clearColor(0,0,0,0);
let w=1,h=1,dpr=1,t0=performance.now(),raf=0,visible=true,rx=0,ry=0,tx=0,ty=0,pulse=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){const r=host.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.7);canvas.width=w*dpr;canvas.height=h*dpr;gl.viewport(0,0,canvas.width,canvas.height)}
function draw(){raf=0;if(!visible||document.hidden)return;const t=(performance.now()-t0)/1000;rx+=(tx-rx)*.055;ry+=(ty-ry)*.055;gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.time,reduced?1:t);gl.uniform1f(U.aspect,w/h);gl.uniform1f(U.scale,Math.min(.9,h/w*.9));gl.uniform2f(U.rot,t*.13+rx*.65,Math.sin(t*.22)*.08+ry*.45);gl.uniform2f(U.mouse,tx,ty);gl.drawArrays(gl.POINTS,0,count);if(!reduced)raf=requestAnimationFrame(draw)}
function pulseAt(){pulse++;host.animate([{filter:'brightness(1)'},{filter:'brightness(1.32)'},{filter:'brightness(1)'}],{duration:520,easing:'ease-out'});if(reduced)draw()}
host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=-((e.clientY-r.top)/r.height-.5)*2},{passive:true});
host.addEventListener('pointerleave',()=>{tx=ty=0});
hit.addEventListener('click',pulseAt);host.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,select,textarea,label'))pulseAt()},{passive:true});
hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pulseAt()}});
const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible&&!reduced&&!raf)raf=requestAnimationFrame(draw);else if(!visible)cancelAnimationFrame(raf)});io.observe(host);
addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible&&!reduced&&!raf)raf=requestAnimationFrame(draw)});
resize();draw();if(!reduced)raf=requestAnimationFrame(draw);host.classList.add('premium-scene-ready');
}catch(err){console.error('MOSTA scene initialization failed',err);host.classList.add('scene-fallback')}
})();
