import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('internal scene pages load both scene assets', () => {
  const pages = ['tools.html','systems.html','terminal-tools.html','kali.html','termux.html','projects.html','vesper.html','auth.html','dashboard.html','about.html','security.html','contact.html'];
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /assets\/premium-scenes\.css/, page + ' must load scene CSS');
    assert.match(html, /assets\/premium-scenes\.js/, page + ' must load scene runtime');
  }
});

test('scene host sizing uses valid CSS math and visible canvas layers', () => {
  const css = read('assets/premium-scenes.css');
  assert.match(css, /min-height:\s*clamp\(560px,\s*calc\(100svh\s*-\s*64px\),\s*860px\)/);
  assert.match(css, /\.mosta-scene-host>\.mosta-scene-canvas[^}]*width:100%[^}]*height:100%/s);
  assert.match(css, /visibility:visible/);
});

test('homepage EVOLVE implementation remains independent', () => {
  const runtime = read('assets/premium-scenes.js');
  assert.match(runtime, /if\(page==='index\.html'\)return/);
});

test('same-origin navigation keeps the outgoing scene visible during route changes', () => {
  const css = read('assets/premium-scenes.css');
  assert.match(css, /@view-transition\s*\{\s*navigation:auto\s*\}/);
  assert.match(css, /view-transition-name:mosta-scene/);
  assert.match(css, /::view-transition-old\(mosta-scene\)/);
  assert.match(css, /::view-transition-new\(mosta-scene\)/);
  assert.match(css, /prefers-reduced-motion:reduce[\s\S]*::view-transition-group\(mosta-scene\)/);
});

test('fallback renderer shares the same transition identity as the WebGL canvas', () => {
  const runtime = read('assets/premium-scenes.js');
  assert.match(runtime, /fallback\.className='mosta-scene-canvas mosta-scene-fallback-canvas'/);
});
