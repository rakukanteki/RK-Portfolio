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
