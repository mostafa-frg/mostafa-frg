import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);const rd=p=>readFileSync(new URL(p,root),'utf8');
const termux=JSON.parse(rd('tests/fixtures/catalog-termux-index.json'));
const kali=JSON.parse(rd('tests/fixtures/catalog-kali-meta.json'));
const cards=(html)=>[...html.matchAll(/<article class="terminal-tool-card catalog-item"([^>]*)>/g)].map(m=>Object.fromEntries([...m[1].matchAll(/data-([a-z]+)="([^"]*)"/g)].map(x=>[x[1],x[2].replace(/&amp;/g,'&')])));
test('every Termux catalogue entry exists in the official termux-packages tree snapshot',()=>{
  const items=cards(rd('termux.html'));assert.ok(items.length>=100,'catalogue should be substantial');
  const seen=new Set();
  for(const it of items){
    const list={main:termux.packages,root:termux['root-packages'],x11:termux['x11-packages']}[it.repo];
    assert.ok(list,`unknown repo ${it.repo}`);assert.ok(list.includes(it.dir),`${it.pkg}: directory ${it.dir} not in ${it.repo} repo`);
    assert.ok(!seen.has(it.pkg),`duplicate ${it.pkg}`);seen.add(it.pkg);
  }
});
test('Termux install commands match the entry and use repo enablers where required',()=>{
  const html=rd('termux.html');
  for(const m of html.matchAll(/<article class="terminal-tool-card catalog-item"[^>]*data-pkg="([^"]+)" data-repo="([^"]+)"[^>]*>[\s\S]*?<pre><code>([\s\S]*?)<\/code><\/pre>/g)){
    const [,pkg,repo,cmd]=m;assert.ok(cmd.includes(`pkg install ${pkg}`),pkg);
    if(repo==='root')assert.match(cmd,/pkg install root-repo/);if(repo==='x11')assert.match(cmd,/pkg install x11-repo/);
  }
});
test('every Kali catalogue package is a dependency of the official metapackage it cites',()=>{
  const items=cards(rd('kali.html'));assert.ok(items.length>=50);
  for(const it of items){assert.ok(kali.dependencies[it.src],`unknown source ${it.src}`);assert.ok(kali.dependencies[it.src].includes(it.pkg),`${it.pkg} not listed in ${it.src}`);}
});
test('every Kali metapackage shown exists in the official metapackage list',()=>{
  const html=rd('kali.html');const names=new Set(kali.metapackages);
  for(const m of html.matchAll(/sudo apt install (kali-[a-z0-9-]+)/g))assert.ok(names.has(m[1]),`${m[1]} is not an official metapackage`);
});
test('catalogues exclude offensive-tooling metapackages and packages',()=>{
  const all=rd('kali.html')+rd('termux.html');
  for(const bad of ['kali-tools-exploitation','kali-tools-post-exploitation','kali-tools-passwords','kali-tools-social-engineering','kali-tools-top10','metasploit','mimikatz','hydra','aircrack','hashcat','macchanger','hping3'])
    assert.ok(!all.toLowerCase().includes(bad),`must not list ${bad}`);
});
test('catalogue pages load the styles and the filter script, and have no inline scripts/styles',()=>{
  for(const f of ['kali.html','termux.html']){const h=rd(f);
    assert.match(h,/assets\/terminal-tools\.css/);assert.match(h,/assets\/catalog\.js/);assert.match(h,/data-catalog/);
    assert.doesNotMatch(h,/\sstyle=/);assert.doesNotMatch(h,/<script(?![^>]*\bsrc=)[^>]*>[^<]/);}
  assert.match(rd('terminal-tools.html'),/assets\/terminal-tools\.css/);
});

test('prompts library page is CSP-safe and wired to the API', () => {
  const html = readFileSync(new URL('../prompts.html', import.meta.url), 'utf8');
  assert.ok(/<title>Prompts Library/.test(html));
  assert.ok(html.includes('assets/prompts.js') && html.includes('assets/prompts.css'));
  assert.ok(!/<script(?![^>]*\bsrc=)/i.test(html), 'no inline scripts');
  assert.ok(!/\sstyle=/i.test(html), 'no inline styles');
  const js = readFileSync(new URL('../assets/prompts.js', import.meta.url), 'utf8');
  assert.ok(!/innerHTML|insertAdjacentHTML|document\.write|eval\(/.test(js), 'prompt text is rendered as text only');
  assert.ok(js.includes('/api/prompts') && js.includes('/api/public/prompts'));
});
