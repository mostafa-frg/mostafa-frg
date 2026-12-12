/* v7: pointer tilt for the isometric stage. No render loop: one rAF per pointer move, nothing when idle. */
(function(){
  var st=document.querySelector('.stage');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var menu=document.querySelector('.menu'),nav=document.querySelector('.nav');
  if(menu&&nav)menu.addEventListener('click',function(){var o=nav.style.display!=='flex';nav.style.setProperty('display',o?'flex':'');nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',String(o));});
  if(!st||reduce||matchMedia('(pointer:coarse)').matches)return;
  var raf=0,nx=0,ny=0;
  function apply(){raf=0;st.style.setProperty('--tx',nx.toFixed(2));st.style.setProperty('--ty',ny.toFixed(2));}
  document.addEventListener('pointermove',function(e){
    nx=(e.clientX/innerWidth-.5)*10;ny=(e.clientY/innerHeight-.5)*-6;
    if(!raf)raf=requestAnimationFrame(apply);
  },{passive:true});
})();
