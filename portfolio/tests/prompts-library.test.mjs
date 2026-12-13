import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('prompts.html'), js = read('assets/prompts.js'), css = read('assets/prompts.css');
const seed = JSON.parse(read('assets/prompts-seed.json'));
const CATS = ['frontend','backend','fullstack','ui-ux','3d-web','cybersecurity','networking','linux-termux','automation','ai-agents','claude-code','mcp-servers','cloudflare','devops','debugging','code-review'];

test('page is CSP-safe: no inline script or style, ops.css last', () => {
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /\sstyle=/);
  assert.doesNotMatch(html, /<style/);
  const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1].split('?')[0]);
  assert.equal(sheets.at(-1), 'assets/ops.css');
  assert.ok(sheets.includes('assets/prompts.css'));
  assert.ok(html.indexOf('assets/prompts.js') > 0);
  assert.match(html, /script-src 'self'; style-src 'self'/);
});
test('prompt text is never rendered through innerHTML', () => {
  assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/);
  assert.doesNotMatch(css, /@import|url\(\s*['"]?https?:/);
});
test('page has main landmark, labelled search, dialogs, live toast', () => {
  assert.match(html, /<main id="main-content">/);
  assert.match(html, /<label class="pl-sr" for="plSearch">/);
  assert.match(html, /<dialog id="plDetail"/);
  assert.match(html, /id="plToast"[^>]*aria-live="polite"/);
});
test('respects reduced motion', () => assert.match(css, /prefers-reduced-motion:reduce/));
test('every public page links to the Prompts Library', () => {
  for (const f of fs.readdirSync(root).filter(f => f.endsWith('.html') && !['lab.html','v7.html','404.html'].includes(f))) {
    const s = read(f);
    if (s.includes('id="siteNav"')) assert.match(s, /href="prompts\.html"/, f);
  }
  assert.match(read('sitemap.xml'), /prompts\.html/);
});
test('seed pack is valid mosta-prompts/v1 with known categories', () => {
  assert.equal(seed.format, 'mosta-prompts/v1');
  assert.equal(seed.prompts.length, 16);
  const slugs = new Set();
  for (const p of seed.prompts) {
    assert.ok(CATS.includes(p.category), p.slug);
    assert.ok(p.title.length <= 120 && p.content.length > 80 && p.content.length < 20000, p.slug);
    assert.ok(!slugs.has(p.slug)); slugs.add(p.slug);
    assert.ok(!/(api[_-]?key|secret|token|password)\s*[:=]\s*\S{8,}/i.test(p.content), p.slug);
  }
  assert.deepEqual([...new Set(seed.prompts.map(p => p.category))].sort(), [...CATS].sort());
});
test('no secrets in front-end files', () => {
  for (const s of [html, js, css]) assert.doesNotMatch(s, /mosta_pk_[A-Za-z0-9_-]{43}|Bearer [A-Za-z0-9_-]{20,}/);
});
