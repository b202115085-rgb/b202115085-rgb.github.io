const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector('#storm-layer');

if (!reduceMotion && canvas) {
  const context = canvas.getContext('2d');
  const particleCount = matchMedia('(max-width: 760px)').matches ? 1200 : 3200;
  const particles = Array.from({ length: particleCount }, (_, index) => ({
    x: Math.random(), y: Math.random(), speed: 0.18 + Math.random() * 1.5,
    drift: (Math.random() - 0.5) * 1.1, size: 0.35 + Math.random() * (index % 19 === 0 ? 5 : 2.3),
    spin: Math.random() * Math.PI * 2, seed: Math.random() * 1000, depth: .25 + Math.random() * 1.6,
    kind: index % 41 === 0 ? 1 : 0, tone: index % 4
  }));
  let width = 0; let height = 0; let pixelRatio = 1;
  const colours = () => { const style = getComputedStyle(document.documentElement); return [style.getPropertyValue('--accent').trim(), style.getPropertyValue('--olive').trim(), style.getPropertyValue('--ink').trim(), style.getPropertyValue('--line').trim()]; };
  let palette = colours();
  function resize() { pixelRatio = Math.min(window.devicePixelRatio || 1, 2); width = innerWidth; height = innerHeight; canvas.width = width * pixelRatio; canvas.height = height * pixelRatio; canvas.style.width = `${width}px`; canvas.style.height = `${height}px`; context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0); }
  let previousScroll = window.scrollY; let scrollForce = 0;
  addEventListener('scroll', () => { const currentScroll = window.scrollY; scrollForce = Math.max(-34, Math.min(34, currentScroll - previousScroll)); previousScroll = currentScroll; }, { passive:true });
  const wrap = (value, limit) => ((value % limit) + limit) % limit;
  function draw(time) {
    const scroll = window.scrollY * 0.09; const tide = time * .00018 + scroll * .0022;
    scrollForce *= .94;
    context.clearRect(0, 0, width, height);
    particles.forEach(particle => {
      const waveA = Math.sin(particle.seed + particle.y * 18 + tide * (3.2 + particle.depth));
      const waveB = Math.sin(particle.seed * .37 + particle.x * 15 - tide * 5.7);
      const curl = Math.sin(particle.seed * .12 + waveA * 3 + tide * 8.4);
      const undertow = (waveA * 54 + waveB * 36 + curl * 22) * particle.depth;
      const x = wrap(particle.x * (width + 300) + scroll * particle.speed * 3.7 + undertow + scrollForce * particle.depth * 15, width + 300) - 150;
      const y = wrap(particle.y * (height + 260) + scroll * particle.drift * 3 + Math.sin(tide * 12 + particle.seed) * 48 + waveB * 66 + scrollForce * particle.depth * 4, height + 260) - 130;
      context.save(); context.translate(x, y); context.rotate(time * .0006 * particle.speed + particle.spin);
      context.globalAlpha = particle.kind ? .5 : .1 + particle.size / 15; context.fillStyle = palette[particle.tone];
      if (particle.kind) { context.fillRect(-particle.size * 2.8, -particle.size * .35, particle.size * (4 + particle.depth), particle.size * .7); } else if (particle.depth > 1.45) { context.fillRect(-particle.size * 2, -particle.size * .25, particle.size * (3 + Math.abs(waveA) * 4), particle.size * .5); } else { context.beginPath(); context.arc(0, 0, particle.size, 0, Math.PI * 2); context.fill(); }
      context.restore();
    });
    requestAnimationFrame(draw);
  }
  resize(); addEventListener('resize', resize, { passive:true }); new MutationObserver(() => { palette = colours(); }).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] }); requestAnimationFrame(draw);
}

if (window.gsap && !reduceMotion) {
  gsap.utils.toArray('.floater').forEach((item, index) => { const direction = index % 2 ? 1 : -1; gsap.to(item, { y:(65 + index * 21) * direction, x:(22 + index * 12) * -direction, rotation:(30 + index * 14) * direction, ease:'none', scrollTrigger:{ trigger:'main', start:'top top', end:'bottom bottom', scrub:1.2 } }); });
  gsap.to('.ornate-orbit', { rotation:270, ease:'none', scrollTrigger:{ trigger:'.intro', start:'top top', end:'bottom top', scrub:1 } });
  gsap.to('.line-flower', { y:-32, rotation:-6, transformOrigin:'bottom center', scrollTrigger:{ trigger:'.intro', start:'top top', end:'bottom top', scrub:1.1 } });
  gsap.utils.toArray('.entry').forEach((entry, index) => gsap.fromTo(entry, { x:index % 2 ? 70 : -70, rotate:index % 2 ? 3 : -3 }, { x:0, rotate:0, ease:'power2.out', scrollTrigger:{ trigger:entry, start:'top 84%', end:'top 54%', scrub:1 } }));
}
