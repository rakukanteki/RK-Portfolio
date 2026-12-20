// Feature: navigation
(() => {
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.siterail__nav');
if (!navToggle || !navLinks) return;

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});


})();

// Feature: active-section
(() => {
const sections = document.querySelectorAll('main section[id], footer[id]');
const navByHash = {};
document.querySelectorAll('[data-navlink]').forEach(a => {
  const hash = new URL(a.href, window.location.href).hash;
  navByHash[hash] = a;
  a.addEventListener('click', () => setActiveNav(hash));
});

const setActiveNav = (hash) => {
  Object.entries(navByHash).forEach(([target, link]) => {
    const active = target === hash;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', document.querySelector('.project-detail') ? 'page' : 'location');
    else link.removeAttribute('aria-current');
  });
};

if (document.querySelector('.project-detail')) {
  setActiveNav('#projects');
} else {
  setActiveNav(window.location.hash);
}

if (!('IntersectionObserver' in window)) return;
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const hash = '#' + entry.target.id;
    const link = navByHash[hash];
    if (!link) return;
    if (entry.isIntersecting) {
      setActiveNav(hash);
    }
  });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

sections.forEach(section => sectionObserver.observe(section));


})();

// Feature: publication-filters
(() => {
const publicationFilters = document.getElementById('publicationFilters');
if (publicationFilters) {
  const cards = [...document.querySelectorAll('#publicationList .pubcard')];
  const query = document.getElementById('publicationQuery');
  const selects = {
    type: document.getElementById('publicationType'),
    year: document.getElementById('publicationYear'),
    area: document.getElementById('publicationArea'),
  };
  const count = document.getElementById('publicationCount');
  const empty = document.getElementById('publicationEmpty');
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
  const entries = cards.map(card => ({
    card,
    type: card.dataset.type || 'Not specified',
    year: card.dataset.year || 'Not specified',
    area: card.dataset.area || 'Not specified',
    search: normalize([card.textContent, card.dataset.authors || '', card.dataset.area || ''].join(' ')),
  }));

  Object.entries(selects).forEach(([key, select]) => {
    const values = [...new Set([
      ...entries.map(entry => entry[key]),
      ...(key === 'type' ? ['TDRs'] : []),
    ])];
    values.sort((a, b) => key === 'year' ? b.localeCompare(a, undefined, { numeric: true }) : a.localeCompare(b));
    values.forEach(value => select.add(new Option(value, value)));
  });

  const render = () => {
    const terms = normalize(query.value).split(' ').filter(Boolean);
    let visible = 0;
    entries.forEach(entry => {
      const matches = terms.every(term => entry.search.includes(term))
        && Object.entries(selects).every(([key, select]) => select.value === 'All' || entry[key] === select.value);
      entry.card.hidden = !matches;
      if (matches) visible++;
    });
    count.textContent = `${visible} ${visible === 1 ? 'entry' : 'entries'} of ${entries.length}`;
    empty.hidden = visible !== 0;
  };

  query.addEventListener('input', render);
  Object.values(selects).forEach(select => select.addEventListener('change', render));
  document.querySelectorAll('[data-reset-publications]').forEach(button => {
    button.addEventListener('click', () => {
      query.value = '';
      Object.values(selects).forEach(select => { select.value = 'All'; });
      render();
      query.focus();
    });
  });
  render();
  publicationFilters.hidden = false;
}


})();

// Feature: back-to-top
(() => {
const backToTop = document.getElementById('backToTop');
if (!backToTop) return;

window.addEventListener('scroll', () => {
  backToTop.classList.toggle('is-visible', window.scrollY > 600);
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


})();

// Feature: footer-year
(() => {
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();


})();

// Feature: placeholders
(() => {
document.querySelectorAll('[data-placeholder]').forEach(el => {
  if (el.tagName === 'A' && (el.getAttribute('href') === '#' || !el.getAttribute('href'))) {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      console.warn(`Placeholder link not yet set: ${el.dataset.placeholder}`);
    });
  }
});

})();

// Feature: collaborators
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
