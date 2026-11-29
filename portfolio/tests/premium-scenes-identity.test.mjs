import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('scene route resolver supports Worker extensionless URLs and trailing slashes', () => {
  const js = read('assets/premium-scenes.js');
  const match = js.match(/function resolvePagePath\\(pathname\\)\\{[^}]*\\}/);
  assert.ok(match, 'a dedicated route resolver must normalize Worker asset paths');
  const resolvePagePath = new Function(match[0] + '; return resolvePagePath;')();
  assert.equal(resolvePagePath('/'), 'index.html');
  assert.equal(resolvePagePath('/tools'), 'tools.html');
  assert.equal(resolvePagePath('/tools/'), 'tools.html');
  assert.equal(resolvePagePath('/tools.html'), 'tools.html');
  assert.equal(resolvePagePath('/systems'), 'systems.html');
  assert.equal(resolvePagePath('/projects'), 'projects.html');
  assert.equal(resolvePagePath('/security'), 'security.html');
  assert.equal(resolvePagePath('/auth'), 'auth.html');
});


const routes = {
  'tools.html': 'matrix',
  'systems.html': 'server',
  'terminal-tools.html': 'workstation',
  'kali.html': 'radar',
  'termux.html': 'phone',
  'projects.html': 'orbit',
  'about.html': 'core',
  'security.html': 'shield',
  'contact.html': 'signal',
  'auth.html': 'lock',
  'dashboard.html': 'dashboard',
  '404.html': 'portal',
  'vesper.html': 'vesper'
};

test('every interior tab has a unique semantic 3D sculpture', () => {
  const js = read('assets/premium-scenes.js');
  const assigned = [];
  for (const [page, model] of Object.entries(routes)) {
    assert.ok(js.includes("'" + page + "':['" + model + "'"), page + ' must map to ' + model);
    assigned.push(model);
  }
  assert.equal(new Set(assigned).size, Object.keys(routes).length, 'each route must own a distinct model');
  assert.ok(js.includes("if(page==='index.html')return"), 'homepage EVOLVE must remain isolated');
});

test('each page has a dedicated palette, framing scale and motion profile', () => {
  const js = read('assets/premium-scenes.js');
  const block = js.match(/const sceneProfiles=\{([\s\S]*?)\n\};/);
  assert.ok(block, 'sceneProfiles must exist');
  const palettes = [];
  for (const page of Object.keys(routes)) {
    const match = block[1].match(new RegExp("'" + page.replace('.', '\\.') + "':\\{palette:(\\d+),scale:([\\d.]+),motion:([\\d.]+),spin:([\\d.]+)\\}"));
    assert.ok(match, page + ' needs palette, scale, motion and spin settings');
    palettes.push(Number(match[1]));
    for (const value of match.slice(2).map(Number)) assert.ok(value > 0 && Number.isFinite(value), page + ' profile values must be positive and finite');
  }
  assert.equal(new Set(palettes).size, Object.keys(routes).length, 'route palettes must be unique');
  assert.ok(js.includes('gl.uniform1f(U.uMotion,profile.motion)'), 'page motion profile must reach the shader');
  assert.ok(js.includes('profile.spin'), 'page spin profile must affect rotation');
});

test('category morphing restores the page palette and animates the target geometry', () => {
  const js = read('assets/premium-scenes.js');
  assert.ok(js.includes('all:profile.palette'), 'All view must restore the route-specific palette');
  assert.ok(js.includes('viewMorph=0;morphStarted=performance.now()'), 'category changes must morph smoothly');
  assert.ok(js.includes('gl.bufferSubData'), 'category morph targets must update the WebGL buffer');
  assert.ok(js.includes('uMorph'), 'shader must interpolate to the category target');
});

test('all interior pages request versioned scene assets to avoid stale cached renders', () => {
  const version = 'v=mosta-scenes-20261129-04';
  for (const page of Object.keys(routes)) {
    const html = read(page);
    assert.ok(html.includes('assets/premium-scenes.css?' + version), page + ' must load versioned scene CSS');
    assert.ok(html.includes('assets/premium-scenes.js?' + version), page + ' must load versioned scene runtime');
    assert.equal(html.split('assets/premium-scenes.css?').length - 1, 1, page + ' must load the scene stylesheet exactly once');
    assert.equal(html.split('assets/premium-scenes.js?').length - 1, 1, page + ' must load the scene runtime exactly once');
    assert.ok(!html.includes('assets/premium-scenes.css?' + version + '?v='), page + ' must not duplicate the CSS cache version');
    assert.ok(!html.includes('assets/premium-scenes.js?' + version + '?v='), page + ' must not duplicate the JS cache version');
  }
  const home = read('index.html');
  assert.ok(home.includes('assets/evolve.js'), 'homepage must keep its EVOLVE renderer');
  assert.ok(!home.includes('assets/premium-scenes.js'), 'interior renderer must not replace the homepage renderer');
});
