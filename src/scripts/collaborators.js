(() => {
  const section = document.querySelector('.collaborators');
  if (!section) return;

  const list = section.querySelector('ul');
  const viewport = section.querySelector('.logo-window');
  const track = section.querySelector('.logo-track');
  const button = section.querySelector('button');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');

  let drag = null;

  // Seek within one full logo list so crossing the loop boundary stays seamless.
  function slideBy(pixels) {
    const animation = track.getAnimations()[0];
    if (!animation) return;
    const { duration } = animation.effect.getTiming();
    const time = animation.currentTime + pixels * duration / list.offsetWidth;
    animation.currentTime = ((time % duration) + duration) % duration;
  }

  viewport.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') viewport.classList.add('is-hovered');
  });
  viewport.addEventListener('pointerleave', () => viewport.classList.remove('is-hovered'));
  viewport.addEventListener('pointerdown', event => {
    if (reducedMotion.matches || event.button !== 0 || drag) return;
    viewport.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX };
    viewport.classList.add('is-dragging');
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    slideBy(event.clientX - drag.x);
    drag.x = event.clientX;
  });
  viewport.addEventListener('lostpointercapture', event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    viewport.classList.remove('is-dragging');
  });
  viewport.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = list.offsetWidth / list.children.length;
    slideBy(event.key === 'ArrowRight' ? step : -step);
  });

  function updateMotion() {
    button.hidden = reducedMotion.matches;
    viewport.tabIndex = reducedMotion.matches ? -1 : 0;
    section.classList.toggle('is-moving', !reducedMotion.matches);
    if (reducedMotion.matches) copy.remove();
    else list.after(copy);
  }

  button.addEventListener('click', () => {
    const paused = section.classList.toggle('is-paused');
    button.textContent = paused ? '▶' : 'Ⅱ';
    button.setAttribute('aria-label', paused ? 'Resume collaborator logos' : 'Pause collaborator logos');
  });
  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();
})();
