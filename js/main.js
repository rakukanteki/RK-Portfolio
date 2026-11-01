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
