'use strict';

// The desktop and mobile layouts share links and anchors, including without JS.
const root = document.documentElement;
const theme = document.querySelector('.theme');
const preference = window.matchMedia('(prefers-color-scheme: dark)');
let override;
try { override = localStorage.getItem('theme'); } catch {}
function renderTheme() {
  const dark = override ? override === 'dark' : preference.matches;
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
if (theme) {
  renderTheme();
  theme.hidden = false;
  preference.addEventListener('change', renderTheme);
  theme.addEventListener('click', () => {
    override = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', override); } catch {}
    renderTheme();
  });
}

const newsToggle = document.querySelector('.news-toggle');
const olderNews = Array.from(document.querySelectorAll('#news-list dt')).slice(5);
if (newsToggle && olderNews.length) {
  const setNewsExpanded = expanded => {
    for (const date of olderNews) {
      date.hidden = !expanded;
      date.nextElementSibling.hidden = !expanded;
    }
    newsToggle.setAttribute('aria-expanded', String(expanded));
    newsToggle.textContent = expanded ? 'Show Less' : 'Show More';
  };
  setNewsExpanded(false);
  newsToggle.hidden = false;
  newsToggle.addEventListener('click', () => {
    const expanded = newsToggle.getAttribute('aria-expanded') === 'true';
    setNewsExpanded(!expanded);
    if (expanded) newsToggle.scrollIntoView({block: 'nearest'});
  });
}

const sections = Array.from(document.querySelectorAll('.navigation a[href^="#"]'),
  link => ({link, section: document.querySelector(link.hash)})).filter(item => item.section);
if (sections.length) {
  let requested;
  const markSection = () => {
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    // Two section links can land at the same scroll offset on a tall screen.
    // Preserve the clicked heading while it is in view at the end of the page.
    const top = requested?.section.getBoundingClientRect().top;
    const active = sections.filter(item => item.section.getBoundingClientRect().top < 115).pop();
    const current = atEnd && top >= 0 && top < innerHeight
      ? requested
      : (atEnd && scrollY > 0 ? sections[sections.length - 1] : active || sections[0]);
    for (const item of sections) {
      if (item === current) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
  };
  const onAnchor = () => {
    requested = sections.find(item => item.link.hash === location.hash);
    markSection();
  };
  onAnchor();
  window.addEventListener('hashchange', onAnchor);
  window.addEventListener('load', markSection);
  window.addEventListener('scroll', markSection, {passive: true});
  window.addEventListener('resize', markSection);
}

const photoViewer = document.getElementById('photo-viewer');
if (photoViewer?.showModal) {
  const controls = photoViewer.querySelector('.viewer-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const counter = controls.querySelector('span');
  const pdf = photoViewer.querySelector('.viewer-pdf');
  const photo = new Image();
  photoViewer.append(photo);
  let gallery, index;
  function showPhoto(position) {
    index = (position + gallery.length) % gallery.length;
    const link = gallery[index];
    photo.alt = link.getAttribute('aria-label');
    photo.src = link.dataset.preview || link.href;
    controls.hidden = gallery.length === 1;
    counter.textContent = `${index + 1} / ${gallery.length}`;
    pdf.hidden = !link.dataset.preview;
    if (!pdf.hidden) pdf.href = link.href;
  }

  // Leave each file directly accessible when modal dialogs are unavailable.
  for (const entry of document.querySelectorAll('#news dd')) {
    const links = entry.querySelectorAll('a[aria-controls="photo-viewer"]');
    if (!links.length) continue;
    const trigger = links[0];
    if (links.length > 1) {
      trigger.textContent = '[Photos]';
      for (const link of links) link.hidden = link !== trigger;
    }
    trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      gallery = links;
      showPhoto(0);
      photoViewer.showModal();
    });
  }
  previous.addEventListener('click', () => showPhoto(index - 1));
  next.addEventListener('click', () => showPhoto(index + 1));
  photoViewer.addEventListener('keydown', event => {
    if (gallery.length < 2) return;
    if (event.key === 'ArrowLeft') showPhoto(index - 1);
    if (event.key === 'ArrowRight') showPhoto(index + 1);
  });
  photoViewer.addEventListener('click', event => {
    if (event.target === photoViewer) photoViewer.close();
  });
  photoViewer.addEventListener('close', () => photo.removeAttribute('src'));
}

for (const toggle of document.querySelectorAll('.cite')) {
  const box = document.getElementById(toggle.getAttribute('aria-controls'));
  const copy = box.querySelector('.copy');
  const code = box.querySelector('code');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    box.hidden = !box.hidden;
    toggle.setAttribute('aria-expanded', String(!box.hidden));
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Selected · press Ctrl/Cmd+C';
    }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2400);
  });
}

// Each page owns a sidebar. Filters and section anchors keep the same one.
const sidebar = document.querySelector('.layout > aside');
if (sidebar?.animate) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pagePath = url => url.pathname.replace(/\/index\.html$/, '/');
  const currentPage = pagePath(location);
  let leaving;

  function changesSidebar(link) {
    if (link.protocol !== location.protocol || link.origin !== location.origin) return false;
    const destination = pagePath(link);
    return destination !== currentPage && (destination.endsWith('/') || destination.endsWith('.html'));
  }

  function fadeSidebar(direction) {
    const entering = direction === 'in';
    const hidden = { opacity: 0 };
    if (!reduced.matches) hidden.transform = 'translateX(var(--sidebar-offset, -2rem))';
    const visible = { opacity: 1, transform: 'none' };
    const durations = reduced.matches ? { in: 220, out: 160 } : { in: 520, out: 360 };
    if (!entering) {
      // A second navigation can start while the sidebar is still fading in.
      const style = getComputedStyle(sidebar);
      visible.opacity = style.opacity;
      visible.transform = style.transform;
    }
    return sidebar.animate(entering ? [hidden, visible] : [visible, hidden], {
      duration: durations[direction],
      easing: 'ease-in-out',
      fill: entering ? 'none' : 'forwards',
    });
  }

  fadeSidebar('in');
  window.addEventListener('pageshow', event => {
    // Back/Forward can restore the outgoing animation in its final frame.
    if (!event.persisted) return;
    leaving?.cancel();
    leaving = null;
    fadeSidebar('in');
  });

  // Listen after local handlers (e.g. category filters) have handled their clicks.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey || link.target || link.hasAttribute('download')) return;
    if (!changesSidebar(link)) return;

    const bounds = sidebar.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;

    event.preventDefault();
    if (leaving) return;
    const destination = link.href;
    leaving = fadeSidebar('out');
    leaving.onfinish = () => location.assign(destination);
  });
}
