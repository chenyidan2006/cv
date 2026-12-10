(() => {
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(link => [link, document.querySelector(link.hash)]).filter(([, section]) => section);
  let pending = false;
  function update() {
    pending = false;
    let current;
    for (const [link, section] of sections) {
      if (section.getBoundingClientRect().top <= 150) current = link;
    }
    for (const [link] of sections) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule, {passive: true});
  addEventListener('hashchange', schedule);
  update();
})();
