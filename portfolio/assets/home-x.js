/* Home: staggered reveal on scroll. The 3D globe itself lives in ops-3d.js. */
(function () {
  'use strict';
  var els = document.querySelectorAll('body.evolve-home .ops-step, body.evolve-home .quick-link, body.evolve-home .domain-card, body.evolve-home .section-head, body.evolve-home .ops-stats .hero-stat');
  if (!els.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('hx-show'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  Array.prototype.forEach.call(els, function (el, i) {
    el.classList.add('hx-in');
    el.style.setProperty('transition-delay', Math.min(i % 6, 5) * 60 + 'ms');
    io.observe(el);
  });
})();
