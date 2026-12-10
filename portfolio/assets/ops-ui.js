/* MOSTA ops room: pointer light on cards (sets --mx/--my). Pure enhancement, no effect without a fine pointer. */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  var sel='.domain-card,.quick-link,.project,.directory-tool,.panel,.terminal-tool-card';
  document.addEventListener('pointermove',function(e){
    var el=e.target&&e.target.closest&&e.target.closest(sel);if(!el)return;
    var r=el.getBoundingClientRect();
    el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px');
  },{passive:true});
})();
