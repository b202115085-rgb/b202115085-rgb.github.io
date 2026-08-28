const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector('#storm-layer');

if (!reduceMotion && canvas) {
  const context = canvas.getContext('2d');
  const particleCount = matchMedia('(max-width: 760px)').matches ? 1200 : 3200;
  const columns = Math.ceil(Math.sqrt(particleCount * 1.55));
  const rows = Math.ceil(particleCount / columns);
  const particles = Array.from({ length: particleCount }, (_, index) => ({
    homeX: (index % columns + .5) / columns,
    homeY: (Math.floor(index / columns) + .5) / rows,
    seed: Math.random() * 1000,
    depth: .25 + Math.random() * 1.6,
    size: .35 + Math.random() * (index % 23 === 0 ? 4.5 : 1.7),
    kind: index % 47 === 0 ? 1 : 0,
    tone: index % 4
  }));
  let width = 0; let height = 0; let pixelRatio = 1; let scrollEnergy = 0; let mouseEnergy = 0;
  let previousScroll = window.scrollY; const pointer = { x:-1000, y:-1000 };
  const palette = () => { const style = getComputedStyle(document.documentElement); return [style.getPropertyValue('--accent').trim(), style.getPropertyValue('--olive').trim(), style.getPropertyValue('--ink').trim(), style.getPropertyValue('--line').trim()]; };
  let colours = palette();
  function resize() { pixelRatio = Math.min(devicePixelRatio || 1, 2); width = innerWidth; height = innerHeight; canvas.width = width * pixelRatio; canvas.height = height * pixelRatio; canvas.style.width = `${width}px`; canvas.style.height = `${height}px`; context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0); }
  addEventListener('scroll', () => { const current = window.scrollY; scrollEnergy = Math.min(1, Math.max(scrollEnergy, Math.abs(current - previousScroll) / 24)); previousScroll = current; }, { passive:true });
  addEventListener('pointermove', event => { pointer.x = event.clientX; pointer.y = event.clientY; mouseEnergy = 1; }, { passive:true });
  addEventListener('pointerleave', () => { pointer.x = -1000; pointer.y = -1000; }, { passive:true });
  function draw(time) {
    const tide = time * .00018 + window.scrollY * .0018;
    scrollEnergy *= .965; mouseEnergy *= .945;
    context.clearRect(0, 0, width, height);
    particles.forEach(particle => {
      const calmX = particle.homeX * width; const calmY = particle.homeY * height;
      const distance = Math.hypot(calmX - pointer.x, calmY - pointer.y);
      const mouseWake = Math.max(0, 1 - distance / 250) * mouseEnergy;
      const energy = Math.min(1, scrollEnergy + mouseWake);
      const waveOne = Math.sin(particle.seed + particle.homeY * 18 + tide * (3 + particle.depth));
      const waveTwo = Math.sin(particle.seed * .37 + particle.homeX * 14 - tide * 5.6);
      const curl = Math.sin(particle.seed * .11 + waveOne * 3 + tide * 8.1);
      const stormX = calmX + waveOne * 130 * particle.depth + waveTwo * 75 + curl * 32 + scrollEnergy * (particle.homeY - .5) * 320;
      const stormY = calmY + waveTwo * 115 * particle.depth + Math.sin(tide * 13 + particle.seed) * 62 + curl * 35 - scrollEnergy * particle.depth * 145;
      const x = calmX + (stormX - calmX) * energy;
      const y = calmY + (stormY - calmY) * energy;
      context.save(); context.translate(x, y); context.rotate((waveOne * .9 + curl) * energy);
      context.globalAlpha = particle.kind ? .48 : .11 + particle.size / 14;
      context.fillStyle = colours[particle.tone];
      if (particle.kind || (energy > .4 && particle.depth > 1.4)) { context.fillRect(-particle.size * 2, -particle.size * .3, particle.size * (3 + energy * 6), particle.size * .6); } else { context.beginPath(); context.arc(0, 0, particle.size, 0, Math.PI * 2); context.fill(); }
      context.restore();
    });
    requestAnimationFrame(draw);
  }
  resize(); addEventListener('resize', resize, { passive:true }); new MutationObserver(() => { colours = palette(); }).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] }); requestAnimationFrame(draw);
}

if (window.gsap && !reduceMotion) {
  gsap.utils.toArray('.floater').forEach((item, index) => { const direction = index % 2 ? 1 : -1; gsap.to(item, { y:(65 + index * 21) * direction, x:(22 + index * 12) * -direction, rotation:(30 + index * 14) * direction, ease:'none', scrollTrigger:{ trigger:'main', start:'top top', end:'bottom bottom', scrub:1.2 } }); });
  gsap.to('.ornate-orbit', { rotation:270, ease:'none', scrollTrigger:{ trigger:'.intro', start:'top top', end:'bottom top', scrub:1 } });
  gsap.to('.line-flower', { y:-32, rotation:-6, transformOrigin:'bottom center', scrollTrigger:{ trigger:'.intro', start:'top top', end:'bottom top', scrub:1.1 } });
  gsap.utils.toArray('.entry').forEach((entry, index) => gsap.fromTo(entry, { x:index % 2 ? 70 : -70, rotate:index % 2 ? 3 : -3 }, { x:0, rotate:0, ease:'power2.out', scrollTrigger:{ trigger:entry, start:'top 84%', end:'top 54%', scrub:1 } }));
}
