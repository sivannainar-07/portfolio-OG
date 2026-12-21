'use strict';

const header = document.getElementById('header');
const nav = document.getElementById('nav');
const menu = header.querySelector('.menu-toggle');
const links = Array.from(nav.querySelectorAll('a'));
const sectionLinks = links.filter(link => {
  const target = new URL(link.href, location.href);
  return target.pathname === location.pathname && target.hash;
});
const sections = sectionLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  header.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => {
  const open = !header.classList.contains('menu-open');
  setMenu(open);
  if (open) links[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width:44rem)').addEventListener('change', () => setMenu(false));

function syncNavigation() {
  header.classList.toggle('scrolled', window.scrollY > 18);
  if (!sections.length) {
    const currentPage = links.find(link => {
      const target = new URL(link.href, location.href);
      return target.pathname === location.pathname && !target.hash;
    });
    links.forEach(link => link.removeAttribute('aria-current'));
    if (currentPage) currentPage.setAttribute('aria-current', 'location');
    return;
  }
  const threshold = header.offsetHeight + Math.min(180, window.innerHeight / 4);
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= threshold) current = i;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    current = sections.length - 1;
  }
  links.forEach(link => link.removeAttribute('aria-current'));
  sectionLinks.forEach((link, i) => {
    if (current === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', syncNavigation, { passive: true });
window.addEventListener('resize', syncNavigation);
window.addEventListener('pageshow', syncNavigation);
syncNavigation();

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const tabs = Array.from(document.querySelectorAll('[role=tab]'));
function selectScreen(active) {
  for (const tab of tabs) {
    const selected = tab === active;
    tab.tabIndex = selected ? 0 : -1;
    tab.setAttribute('aria-selected', String(selected));
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectScreen(tab));
  tab.addEventListener('keydown', event => {
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectScreen(tabs[next]);
    tabs[next].focus();
  });
});

document.querySelectorAll('[data-open]').forEach(button => {
  const panel = document.getElementById(button.dataset.open);
  button.addEventListener('click', () => {
    if (panel.id === 'driver') selectScreen(document.getElementById('live-tab'));
    panel.showModal();
    panel.scrollTop = 0;
  });
});

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

// Project images stay local. The walkthrough never requests camera access.
const viewer = document.getElementById('viewer');
if (viewer) {
  const viewport = viewer.querySelector('.viewport');
  const picture = viewport.querySelector('img');
  const zoom = viewer.querySelector('.zoom');
  function setZoom(enlarge, x = 0.5, y = 0.5) {
    viewport.classList.toggle('zoomed', enlarge);
    zoom.setAttribute('aria-label', enlarge ? 'Zoom out' : 'Zoom in');
    zoom.querySelector('use').setAttribute('href', enlarge ? '#zoom-out' : '#zoom-in');
    viewport.scrollLeft = enlarge ? picture.clientWidth * x - viewport.clientWidth / 2 : 0;
    viewport.scrollTop = enlarge ? picture.clientHeight * y - viewport.clientHeight / 2 : 0;
  }
  zoom.addEventListener('click', () => setZoom(!viewport.classList.contains('zoomed')));
  picture.addEventListener('click', event => {
    const rect = picture.getBoundingClientRect();
    setZoom(!viewport.classList.contains('zoomed'),
      (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  viewport.addEventListener('click', event => {
    if (event.target === viewport) viewer.close();
  });
  document.querySelectorAll('.screen').forEach(button => {
    button.insertAdjacentHTML('beforeend',
      '<span class="enlarge" aria-hidden="true"><svg class="icon"><use href="#expand"/></svg></span>');
    button.addEventListener('click', () => {
      const source = button.querySelector('img');
      const tab = button.closest('[role=tabpanel]');
      const label = tab ? document.getElementById(tab.getAttribute('aria-labelledby')).textContent : 'Plant health analysis';
      document.getElementById('viewer-label').textContent = label;
      picture.src = source.src;
      picture.alt = source.alt;
      viewer.showModal();
      setZoom(false);
    });
  });
}


