/* Client-side search and group filter for the Kali and Termux catalogues. Pure DOM, no network. */
(()=>{
'use strict';
const root=document.querySelector('[data-catalog]');if(!root)return;
const q=root.querySelector('input'),chips=[...root.querySelectorAll('.catalog-chip')],out=root.querySelector('.catalog-count');
const items=[...document.querySelectorAll('.catalog-item')];
const heads=[...document.querySelectorAll('.catalog-group')],grids=[...document.querySelectorAll('.catalog-grid')];
let group='*';
function apply(){
  const term=q.value.trim().toLowerCase();let n=0;
  items.forEach(el=>{const ok=(group==='*'||el.dataset.g===group)&&(!term||el.dataset.q.includes(term));el.hidden=!ok;if(ok)n++;});
  grids.forEach((g,i)=>{const any=[...g.children].some(c=>!c.hidden);g.hidden=!any;if(heads[i])heads[i].hidden=!any;});
  out.textContent=n+' of '+items.length+' shown';
}
q.addEventListener('input',apply);
chips.forEach(c=>c.addEventListener('click',()=>{group=c.dataset.g;chips.forEach(x=>{const on=x===c;x.classList.toggle('is-on',on);x.setAttribute('aria-pressed',on?'true':'false');});apply();}));
apply();
})();
