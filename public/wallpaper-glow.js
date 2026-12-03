(() => {
  const selector = '.hero, .section-art, .explore-intro';
  const mount = () => document.querySelectorAll(selector).forEach(panel => {
    if (!panel.querySelector(':scope > .wallpaper-touch')) {
      const glow = document.createElement('span');
      glow.className = 'wallpaper-touch';
      glow.setAttribute('aria-hidden','true');
      panel.append(glow);
    }
  });
  let frame = 0;
  function shine(event) {
    if (document.body.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const panel = event.target.closest?.(selector);
    if (!panel) return;
    const glow = panel.querySelector(':scope > .wallpaper-touch');
    if (!glow) return;
    const rect = panel.getBoundingClientRect();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      glow.style.left = `${event.clientX - rect.left}px`;
      glow.style.top = `${event.clientY - rect.top}px`;
      glow.classList.add('active');
    });
  }
  document.addEventListener('pointermove', shine, {passive:true});
  document.addEventListener('pointerdown', shine, {passive:true});
  document.addEventListener('pointerout', event => {
    const panel = event.target.closest?.(selector);
    if (panel && !panel.contains(event.relatedTarget)) panel.querySelector(':scope > .wallpaper-touch')?.classList.remove('active');
  });
  const observer = new MutationObserver(mount);
  observer.observe(document.querySelector('#content'),{childList:true,subtree:true});
  mount();
})();
