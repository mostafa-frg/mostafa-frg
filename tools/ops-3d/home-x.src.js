// Home hero scene: a glowing node globe. Imported by ops-3d.src.js so both share one Three.js bundle.
import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial,
  LineSegments, LineBasicMaterial, LineLoop, Group, CanvasTexture, AdditiveBlending, Color, SRGBColorSpace } from 'three';

const doc = document, root = doc.documentElement;
function glowTexture() {
  const c = doc.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
export function startHome(host) {
  const small = innerWidth < 700;
  // Phones and reduced-motion users get a still frame (redrawn on scroll). No continuous loop, so no lag or battery drain.
  const reduce = small || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1 : 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true'); host.appendChild(canvas);
  const scene = new Scene(), cam = new PerspectiveCamera(42, 1, .1, 60); cam.position.set(0, 0, 11);
  const g = new Group(); scene.add(g);
  const N = small ? 220 : 780, R = 2.5, tex = glowTexture();
  const pos = [], col = [], a = new Color(0x4fd1ff), b = new Color(0x9a6bff), tmp = new Color();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i + .5) / N * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963 + rnd() * .15, rad = R * (1 + (rnd() - .5) * .08);
    pos.push(Math.cos(th) * rr * rad, y * rad, Math.sin(th) * rr * rad);
    tmp.copy(a).lerp(b, rnd()); col.push(tmp.r, tmp.g, tmp.b);
  }
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(pos, 3)); pg.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.add(new Points(pg, new PointsMaterial({ size: small ? .16 : .13, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending })));
  const seg = [], lim = small ? 260 : 1500, d2 = (R * .32) ** 2;
  for (let i = 0; i < N && seg.length / 6 < lim; i++) for (let j = i + 1; j < N && seg.length / 6 < lim; j++) {
    const dx = pos[i * 3] - pos[j * 3], dy = pos[i * 3 + 1] - pos[j * 3 + 1], dz = pos[i * 3 + 2] - pos[j * 3 + 2];
    if (dx * dx + dy * dy + dz * dz < d2) seg.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]);
  }
  const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(seg, 3));
  g.add(new LineSegments(lg, new LineBasicMaterial({ color: 0x59b8ff, transparent: true, opacity: .2, blending: AdditiveBlending, depthWrite: false })));
  const core = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute([0, 0, 0], 3)),
    new PointsMaterial({ size: 9, map: tex, color: 0x6a3df0, transparent: true, opacity: .55, depthWrite: false, blending: AdditiveBlending }));
  g.add(core);
  const ring = (rad, color, tiltX, tiltZ) => {
    const p = []; for (let i = 0; i < 160; i++) { const t = i / 160 * Math.PI * 2; p.push(Math.cos(t) * rad, 0, Math.sin(t) * rad); }
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(p, 3));
    const l = new LineLoop(geo, new LineBasicMaterial({ color, transparent: true, opacity: .45, blending: AdditiveBlending, depthWrite: false }));
    l.rotation.x = tiltX; l.rotation.z = tiltZ; return l;
  };
  const r1 = ring(R * 1.28, 0x4fd1ff, 1.2, .3), r2 = ring(R * 1.5, 0x9a6bff, .5, -.6); scene.add(r1, r2);
  const S = { px: 0, py: 0, tx: 0, ty: 0, sc: 0, st: 0, w: 1, h: 1, raf: 0, t0: performance.now(), vis: true };
  function size() {
    const r = host.getBoundingClientRect(); S.w = Math.max(1, r.width); S.h = Math.max(1, r.height);
    renderer.setSize(S.w, S.h, false); canvas.style.width = '100%'; canvas.style.height = '100%';
    cam.aspect = S.w / S.h; cam.position.x = S.w > 900 ? -2.9 : 0; cam.updateProjectionMatrix();
  }
  function frame(t) {
    S.px += (S.tx - S.px) * .06; S.py += (S.ty - S.py) * .06; S.sc += (S.st - S.sc) * .08;
    const k = reduce ? 0 : t;
    g.rotation.y = k * .09 + S.px * .6 + S.sc * 1.4; g.rotation.x = S.py * .3 + S.sc * .5;
    r1.rotation.y = k * .2; r2.rotation.y = -k * .13; r2.rotation.x = .5 + Math.sin(k * .3) * .12;
    const br = 1 + (reduce ? 0 : Math.sin(k * 1.1) * .025); g.scale.setScalar(br);
    cam.position.z = 11 + S.sc * 3.2; cam.lookAt(S.w > 900 ? -2.9 : 0, 0, 0);
    renderer.render(scene, cam);
  }
  function loop(n) { S.raf = 0; if (!S.vis) return; frame((n - S.t0) / 1000); S.raf = requestAnimationFrame(loop); }
  const run = () => { if (reduce || S.raf || !S.vis) return; S.raf = requestAnimationFrame(loop); };
  addEventListener('pointermove', e => { S.tx = e.clientX / innerWidth * 2 - 1; S.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let pend = 0;
  addEventListener('scroll', () => { S.st = Math.min(1, scrollY / Math.max(1, innerHeight * 1.2)); if (reduce && !pend) { pend = requestAnimationFrame(() => { pend = 0; S.sc = S.st; frame(2); }); } }, { passive: true });
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (reduce) frame(2); }, 120); });
  // render only while the hero is visible and the tab is shown
  new IntersectionObserver(es => { S.vis = es[0].isIntersecting && !doc.hidden; if (S.vis) run(); }).observe(host);
  doc.addEventListener('visibilitychange', () => { S.vis = !doc.hidden; if (S.vis) run(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(S.raf); S.raf = 0; canvas.remove(); root.removeAttribute('data-home3d'); });
  size(); frame(2); root.setAttribute('data-home3d', 'webgl'); run();
}
