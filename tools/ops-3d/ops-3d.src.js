import { startHome } from './home-x.src.js';
/* MOSTA ops room: a real WebGL (Three.js) background, one fixed canvas behind every page.
   The scene is a living automation pipeline: staged gates, nodes, curved links and packets that travel
   stage to stage. The camera flies through it with the page scroll and leans with the pointer.
   Built with: npm run build (esbuild bundles only what is imported from three). Nothing is fetched at run time.
   Safety nets: no WebGL, or a lost context -> the lighter canvas engine (mosta-3d.js) takes over;
   prefers-reduced-motion -> one still frame, redrawn on scroll; hidden tab -> loop stops. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Float32BufferAttribute,
  Points, LineSegments, ShaderMaterial, AdditiveBlending, CatmullRomCurve3, Vector3, Color, MathUtils
} from 'three';

const doc = document, root = doc.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = Math.min(innerWidth, innerHeight) < 620 || matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const TAU = Math.PI * 2;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const lerp = MathUtils.lerp, clamp = MathUtils.clamp;

/* palette, read from the page tokens so the theme stays the single source of truth */
function tok(name, fb) { const v = getComputedStyle(root).getPropertyValue(name).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : fb; }
const COL = [new Color(tok('--p-accent', '#4d9bff')), new Color(tok('--p-cyan', '#22d3ee')), new Color(tok('--p-violet', '#8b7cff'))];

/* per page flavour: stage count, nodes per stage, packet density, palette weights, camera sway */
const PRESETS = {
  home:     { stages: 7, per: 11, packets: 170, mix: [.45, .35, .2], speed: 1,   sway: 1 },
  security: { stages: 6, per: 9,  packets: 130, mix: [.3, .3, .4],   speed: .8,  sway: .8 },
  tools:    { stages: 7, per: 12, packets: 190, mix: [.4, .45, .15], speed: 1.15, sway: 1 },
  systems:  { stages: 6, per: 10, packets: 150, mix: [.5, .3, .2],   speed: .9,  sway: .9 },
  terminal: { stages: 6, per: 8,  packets: 140, mix: [.25, .55, .2], speed: 1.25, sway: .7 },
  calm:     { stages: 5, per: 8,  packets: 90,  mix: [.5, .3, .2],   speed: .7,  sway: .6 }
};
const PAGE = { '': 'home', index: 'home', security: 'security', tools: 'tools', dashboard: 'tools', lab: 'tools',
  systems: 'systems', kali: 'terminal', termux: 'terminal', 'terminal-tools': 'terminal', projects: 'systems', vesper: 'security' };

function start() {
  const page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const P = PRESETS[PAGE[page] || 'calm'];
  const canvas = doc.createElement('canvas');
  canvas.id = 'ops-bg'; canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: !lite, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  } catch (e) { return false; }
  if (!renderer.getContext()) return false;
  const DPR = Math.min(devicePixelRatio || 1, lite ? 1.25 : 1.6);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x050912, 1);
  doc.body.insertBefore(canvas, doc.body.firstChild);

  const scene = new Scene();
  const camera = new PerspectiveCamera(58, 1, .1, 400);
  const GAP = 15, FAR = (P.stages - 1) * GAP;

  /* ---------- layout: stages along -z, nodes on a loose ring around the axis ---------- */
  const nodes = [];            // {pos, stage, col}
  const stageNodes = [];
  for (let s = 0; s < P.stages; s++) {
    const list = [], n = P.per + (s % 2 ? 1 : -1);
    const R = 4.4 + Math.sin(s * 1.3) * 1.1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + s * .5 + (rnd() - .5) * .4, r = R * (.62 + rnd() * .55);
      const pos = new Vector3(Math.cos(a) * r * 1.35, Math.sin(a) * r * .85, -s * GAP + (rnd() - .5) * 4.5);
      const k = (() => { const x = rnd(); return x < P.mix[0] ? 0 : x < P.mix[0] + P.mix[1] ? 1 : 2; })();
      const node = { pos, stage: s, col: k, energy: 0 };
      nodes.push(node); list.push(node);
    }
    stageNodes.push(list);
  }
  /* links: every node feeds 1 or 2 nodes of the next stage, as a soft arc */
  const SEG = 22, links = [];
  const seen = new Set();
  for (let s = 0; s < P.stages - 1; s++) {
    for (const a of stageNodes[s]) {
      const sorted = stageNodes[s + 1].slice().sort((p, q) => a.pos.distanceTo(p.pos) - a.pos.distanceTo(q.pos));
      const take = rnd() < .45 ? 2 : 1;
      for (let j = 0; j < take; j++) {
        const b = sorted[j + (rnd() < .3 ? 1 : 0)] || sorted[0], key = nodes.indexOf(a) * 1000 + nodes.indexOf(b);
        if (seen.has(key)) continue; seen.add(key);
        const mid = a.pos.clone().lerp(b.pos, .5); mid.x += (rnd() - .5) * 3; mid.y += (rnd() - .5) * 3;
        const curve = new CatmullRomCurve3([a.pos, mid, b.pos]);
        const pts = curve.getPoints(SEG);
        links.push({ a, b, pts, col: a.col });
      }
    }
  }

  /* ---------- shared shader: soft additive points ---------- */
  const pointMat = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    uniforms: { uPx: { value: DPR }, uFog: { value: 118 } },
    vertexShader: `
      attribute float aSize; attribute vec4 aCol; varying vec4 vCol; varying float vFog; uniform float uPx; uniform float uFog;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); float d = -mv.z; vCol = aCol;
        vFog = clamp(1.0 - max(d - 6.0, 0.0) / uFog, 0.0, 1.0); vFog *= clamp(d / 3.0, 0.0, 1.0);
        gl_PointSize = aSize * uPx * (260.0 / max(d, .5)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      varying vec4 vCol; varying float vFog;
      void main(){ vec2 q = gl_PointCoord - .5; float d = length(q) * 2.0; if (d > 1.0) discard;
        float halo = exp(-d * d * 4.2); float core = smoothstep(.28, .0, d);
        vec3 c = vCol.rgb * halo * 1.15 + vec3(1.0) * core * .85;
        gl_FragColor = vec4(c, (halo * .75 + core) * vCol.a * vFog); }`
  });
  const lineMat = new ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    uniforms: { uFog: { value: 118 } },
    vertexShader: `attribute vec4 aCol; varying vec4 vCol; varying float vFog; uniform float uFog;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); float d = -mv.z; vCol = aCol;
        vFog = clamp(1.0 - max(d - 6.0, 0.0) / uFog, 0.0, 1.0) * clamp(d / 2.5, 0.0, 1.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec4 vCol; varying float vFog; void main(){ gl_FragColor = vec4(vCol.rgb, vCol.a * vFog); }`
  });

  /* ---------- nodes ---------- */
  const N = nodes.length, nPos = new Float32Array(N * 3), nSize = new Float32Array(N), nCol = new Float32Array(N * 4);
  nodes.forEach((n, i) => { nPos.set([n.pos.x, n.pos.y, n.pos.z], i * 3); });
  const nodeGeo = new BufferGeometry();
  nodeGeo.setAttribute('position', new BufferAttribute(nPos, 3));
  nodeGeo.setAttribute('aSize', new BufferAttribute(nSize, 1));
  nodeGeo.setAttribute('aCol', new BufferAttribute(nCol, 4));
  const nodePts = new Points(nodeGeo, pointMat); nodePts.frustumCulled = false; scene.add(nodePts);

  /* ---------- links as line segments with a fading ends ---------- */
  const lineVerts = [], lineCols = [];
  for (const l of links) {
    const c = COL[l.col];
    for (let i = 0; i < SEG; i++) {
      const p = l.pts[i], q = l.pts[i + 1], f0 = Math.sin(Math.PI * (i / SEG)), f1 = Math.sin(Math.PI * ((i + 1) / SEG));
      lineVerts.push(p.x, p.y, p.z, q.x, q.y, q.z);
      lineCols.push(c.r, c.g, c.b, .10 + .62 * f0, c.r, c.g, c.b, .10 + .62 * f1);
    }
  }
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute('position', new Float32BufferAttribute(lineVerts, 3));
  lineGeo.setAttribute('aCol', new Float32BufferAttribute(lineCols, 4));
  const lineObj = new LineSegments(lineGeo, lineMat); lineObj.frustumCulled = false; scene.add(lineObj);

  /* ---------- stage gates: thin rings that flare when packets arrive ---------- */
  const gateVerts = [], gateCols = [], GSEG = 72, gateRanges = [];
  for (let s = 0; s < P.stages; s++) {
    const R = 7.0, start = gateVerts.length / 3, c = COL[s % 3];
    for (let i = 0; i < GSEG; i++) {
      const a0 = i / GSEG * TAU, a1 = (i + 1) / GSEG * TAU;
      gateVerts.push(Math.cos(a0) * R * 1.35, Math.sin(a0) * R * .85, -s * GAP, Math.cos(a1) * R * 1.35, Math.sin(a1) * R * .85, -s * GAP);
      const f0 = .5 + .5 * Math.sin(a0 * 3), f1 = .5 + .5 * Math.sin(a1 * 3);
      gateCols.push(c.r, c.g, c.b, .16 + .34 * f0, c.r, c.g, c.b, .16 + .34 * f1);
    }
    gateRanges.push([start, GSEG * 2]);
  }
  const gateGeo = new BufferGeometry();
  gateGeo.setAttribute('position', new Float32BufferAttribute(gateVerts, 3));
  const gateColAttr = new Float32BufferAttribute(gateCols, 4); gateGeo.setAttribute('aCol', gateColAttr);
  const gateObj = new LineSegments(gateGeo, lineMat); gateObj.frustumCulled = false; scene.add(gateObj);
  const gateBase = gateCols.slice();
  const gateEnergy = new Float32Array(P.stages);

  /* ---------- floor: a receding grid that slides toward the viewer ---------- */
  const fv = [], fc = [], FL = FAR + 70, fy = -9.5, step = 6, cols = 15, rows = Math.ceil(FL / step);
  for (let x = -cols; x <= cols; x++) { const a = Math.max(.012, .13 - Math.abs(x) * .006); fv.push(x * step, fy, 40, x * step, fy, -FL); fc.push(.13, .55, .95, a, .13, .55, .95, a); }
  const floorGeo = new BufferGeometry();
  floorGeo.setAttribute('position', new Float32BufferAttribute(fv, 3)); floorGeo.setAttribute('aCol', new Float32BufferAttribute(fc, 4));
  const floorLong = new LineSegments(floorGeo, lineMat); floorLong.frustumCulled = false; scene.add(floorLong);
  const cv = [], cc = [];
  for (let r = 0; r <= rows + 8; r++) { const z = 40 - r * step; cv.push(-cols * step, fy, z, cols * step, fy, z); cc.push(.13, .55, .95, .1, .13, .55, .95, .1); }
  const crossGeo = new BufferGeometry();
  crossGeo.setAttribute('position', new Float32BufferAttribute(cv, 3)); crossGeo.setAttribute('aCol', new Float32BufferAttribute(cc, 4));
  const floorCross = new LineSegments(crossGeo, lineMat); floorCross.frustumCulled = false; scene.add(floorCross);

  /* ---------- dust ---------- */
  const D = lite ? 260 : 620, dPos = new Float32Array(D * 3), dSize = new Float32Array(D), dCol = new Float32Array(D * 4), dSp = new Float32Array(D);
  for (let i = 0; i < D; i++) {
    dPos.set([(rnd() - .5) * 70, (rnd() - .5) * 38, 18 - rnd() * (FAR + 60)], i * 3);
    dSize[i] = .14 + rnd() * .34; dSp[i] = .15 + rnd() * .5;
    const c = COL[i % 3]; dCol.set([c.r, c.g, c.b, .25 + rnd() * .5], i * 4);
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new BufferAttribute(dPos, 3)); dustGeo.setAttribute('aSize', new BufferAttribute(dSize, 1)); dustGeo.setAttribute('aCol', new BufferAttribute(dCol, 4));
  const dust = new Points(dustGeo, pointMat); dust.frustumCulled = false; scene.add(dust);

  /* ---------- packets with a short comet trail ---------- */
  const K = lite ? Math.round(P.packets * .6) : P.packets, TR = 5, PN = K * TR;
  const pPos = new Float32Array(PN * 3), pSize = new Float32Array(PN), pCol = new Float32Array(PN * 4);
  const pk = [];
  for (let i = 0; i < K; i++) pk.push({ l: Math.floor(rnd() * links.length), t: rnd(), v: (.07 + rnd() * .12) * P.speed });
  const packGeo = new BufferGeometry();
  packGeo.setAttribute('position', new BufferAttribute(pPos, 3)); packGeo.setAttribute('aSize', new BufferAttribute(pSize, 1)); packGeo.setAttribute('aCol', new BufferAttribute(pCol, 4));
  const packPts = new Points(packGeo, pointMat); packPts.frustumCulled = false; scene.add(packPts);

  const tmp = new Vector3();
  function linkPoint(l, t, out) {
    const f = clamp(t, 0, 1) * SEG, i = Math.min(SEG - 1, Math.floor(f)), r = f - i, a = l.pts[i], b = l.pts[i + 1];
    return out.set(lerp(a.x, b.x, r), lerp(a.y, b.y, r), lerp(a.z, b.z, r));
  }
  function updatePackets(dt) {
    for (let i = 0; i < K; i++) {
      const p = pk[i], l = links[p.l];
      p.t += p.v * dt;
      if (p.t >= 1) {
        l.b.energy = 1; gateEnergy[l.b.stage] = Math.min(1, gateEnergy[l.b.stage] + .35);
        const nxt = links.filter(x => x.a === l.b);
        p.l = nxt.length ? links.indexOf(nxt[Math.floor(rnd() * nxt.length)]) : Math.floor(rnd() * Math.min(links.length, 12));
        p.t = 0;
      }
      const L = links[p.l], c = COL[L.col];
      for (let j = 0; j < TR; j++) {
        const idx = i * TR + j, tt = p.t - j * .035;
        if (tt < 0) { pSize[idx] = 0; continue; }
        linkPoint(L, tt, tmp); pPos.set([tmp.x, tmp.y, tmp.z], idx * 3);
        pSize[idx] = j === 0 ? 1.15 : .9 * (1 - j / TR);
        pCol.set([c.r * .8 + .2, c.g * .8 + .2, c.b * .8 + .2, j === 0 ? 1 : .55 * (1 - j / TR)], idx * 4);
      }
    }
    packGeo.attributes.position.needsUpdate = packGeo.attributes.aSize.needsUpdate = packGeo.attributes.aCol.needsUpdate = true;
  }
  function updateNodes(dt, t) {
    for (let i = 0; i < N; i++) {
      const n = nodes[i]; n.energy = Math.max(0, n.energy - dt * 1.6);
      const c = COL[n.col], e = n.energy, br = .55 + .25 * Math.sin(t * 1.1 + i);
      nSize[i] = 2.4 + e * 2.6; nCol.set([c.r, c.g, c.b, clamp(br * 1.15 + e, 0, 1.5)], i * 4);
    }
    nodeGeo.attributes.aSize.needsUpdate = nodeGeo.attributes.aCol.needsUpdate = true;
    for (let s = 0; s < P.stages; s++) {
      gateEnergy[s] = Math.max(0, gateEnergy[s] - dt * .9);
      const [a, n] = gateRanges[s], boost = 1 + gateEnergy[s] * 4.2;
      for (let v = 0; v < n; v++) { const o = (a + v) * 4 + 3; gateColAttr.array[o] = Math.min(.9, gateBase[o] * boost); }
    }
    gateColAttr.needsUpdate = true;
  }

  /* ---------- camera: scroll flies through the pipeline, the pointer leans, time breathes ---------- */
  const st = { sc: 0, sTarget: 0, px: 0, py: 0, tx: 0, ty: 0, t0: performance.now(), last: 0, raf: 0, w: 1, h: 1 };
  function readScroll() { const m = Math.max(1, doc.documentElement.scrollHeight - innerHeight); st.sTarget = clamp(scrollY / m, 0, 1); }
  const look = new Vector3(), pos = new Vector3();
  function place(t) {
    const prog = clamp(.04 + st.sc * .9 + (reduce ? 0 : .035 * Math.sin(t * .045)), 0, 1);
    const z = 9 - prog * (FAR + 6), sw = P.sway;
    pos.set(Math.sin(t * .11) * 2.4 * sw + st.px * 3.4 + Math.sin(prog * 5.5) * 3.2, 1.2 + Math.cos(t * .09) * 1.1 * sw - st.py * 2.1, z);
    look.set(Math.sin(prog * 4.2 + t * .04) * 2.6 + st.px * 1.6, -.6 - st.py * 1.1, z - 26);
    camera.position.copy(pos); camera.lookAt(look);
    camera.rotation.z = Math.sin(t * .07) * .018 * sw + st.px * -.025;
  }
  function frame(t, dt) {
    st.sc += (st.sTarget - st.sc) * Math.min(1, dt * 3.2 + .001);
    st.px += (st.tx - st.px) * Math.min(1, dt * 3 + .001); st.py += (st.ty - st.py) * Math.min(1, dt * 3 + .001);
    updatePackets(dt); updateNodes(dt, t);
    const dp = dPos; for (let i = 0; i < D; i++) { dp[i * 3 + 1] += Math.sin(t * .3 + i) * dt * .12 * dSp[i]; dp[i * 3] += Math.cos(t * .21 + i * 1.7) * dt * .1 * dSp[i]; }
    dustGeo.attributes.position.needsUpdate = true;
    place(t); renderer.render(scene, camera); st.last = t;
  }
  function size() {
    st.w = innerWidth; st.h = Math.max(innerHeight, 1);
    renderer.setSize(st.w, st.h, false); canvas.style.width = '100vw'; canvas.style.height = '100lvh';
    camera.aspect = st.w / st.h; camera.fov = st.w < 700 ? 74 : 58; camera.updateProjectionMatrix();
    if (reduce) frame(st.last || 3, 0);
  }
  function loop(now) {
    st.raf = 0; if (doc.hidden) return;
    const t = (now - st.t0) / 1000, dt = Math.min(.05, Math.max(.001, t - st.last));
    frame(t, dt); st.raf = requestAnimationFrame(loop);
  }
  function run() { if (reduce || st.raf || doc.hidden) return; st.last = (performance.now() - st.t0) / 1000; st.raf = requestAnimationFrame(loop); }

  addEventListener('scroll', () => { readScroll(); if (reduce) frame(st.last || 3, 0); }, { passive: true });
  addEventListener('pointermove', e => { st.tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); st.ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1); }, { passive: true });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(size, 120); });
  doc.addEventListener('visibilitychange', run);
  addEventListener('pagehide', () => { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; });
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault(); if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0;
    canvas.remove(); root.removeAttribute('data-bg3d'); dispatchEvent(new Event('mosta:bg-fallback'));
  });

  readScroll(); st.sc = st.sTarget; size(); frame(3, 0);
  root.setAttribute('data-bg3d', 'webgl'); root.classList.add('bg-ready');
  run();
  return true;
}

const go = () => {
  // The home page has its own hero scene; skip the full-page background there so only one WebGL context runs.
  const home = doc.getElementById('homeScene');
  if (home) { try { startHome(home); } catch (e) { root.removeAttribute('data-home3d'); } return; }
  try { start(); } catch (e) { root.removeAttribute('data-bg3d'); }
};
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', go); else go();
