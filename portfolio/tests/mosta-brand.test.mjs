import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');

test('MOSTA mark is a compact, accessible flat vector',()=>{
  const svg=read('assets/mosta-mark.svg');
  assert.match(svg,/<svg[^>]+viewBox="0 0 96 96"/);
  assert.match(svg,/<title[^>]*>MOSTA<\/title>/);
  assert.match(svg,/fill="#F3F6FA"/);
  assert.match(svg,/stroke="#55B8E8"/);
  assert.doesNotMatch(svg,/linearGradient|radialGradient|filter=/);
});

test('brand styling uses the new vector without a pseudo-letter overlay',()=>{
  const css=read('assets/evolve-theme.css');
  assert.match(css,/background:url\("mosta-mark\.svg"\) center\/contain no-repeat/);
  assert.match(css,/\.brand-mark:after\{content:none!important/);
});
