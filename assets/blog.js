'use strict';

(() => {
  const menu = document.querySelector('.categories');
  const list = document.querySelector('.post-list');
  const selectedCategory = () => new URLSearchParams(location.search).get('category') || '';

  if (menu && list) {
    const filters = Array.from(menu.querySelectorAll('[data-category]'));
    const notes = Array.from(list.children, row => ({
      row,
      title: row.querySelector('.post-title'),
      categories: Array.from(row.querySelectorAll('[data-category]'), link => link.dataset.category),
    }));

    function applyFilter() {
      const selected = selectedCategory();
      const active = filters.find(link => link.dataset.category === selected) || filters[0];
      const category = active.dataset.category;
      for (const link of filters) {
        if (link === active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      for (const { row, title, categories } of notes) {
        row.hidden = Boolean(category) && !categories.includes(category);
        // Carry the current filter to the article's return links.
        title.search = active.search;
      }
    }

    document.querySelector('.blog-layout').addEventListener('click', event => {
      const link = event.target.closest('a[data-category]');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.category !== selectedCategory()) {
        const url = new URL(location.href);
        url.search = link.search;
        url.hash = '';
        try { history.pushState(null, '', url); }
        catch { location.assign(link.href); return; }
        applyFilter();
      }
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' });
    });
    window.addEventListener('popstate', applyFilter);
    window.addEventListener('pageshow', applyFilter);
    applyFilter();
  }

  const back = document.querySelector('.back-blog');
  if (back && selectedCategory()) {
    const query = new URLSearchParams({ category: selectedCategory() });
    back.search = query.toString();
    document.querySelector('.navigation a[aria-current]').search = back.search;
  }

  const outline = document.querySelector('.outline');
  if (!outline) return;
  const nav = outline.querySelector('nav');
  const sections = Array.from(nav.querySelectorAll('a[href^="#"]'), link => ({
    link,
    heading: document.getElementById(decodeURIComponent(link.hash.slice(1))),
  })).filter(section => section.heading);
  if (!sections.length) return;

  const mobile = matchMedia('(max-width: 810px)');
  const setLayout = () => { outline.open = !mobile.matches; };
  setLayout();
  mobile.addEventListener('change', setLayout);
  nav.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a')) outline.open = false;
  });

  let current;
  function mark(section) {
    if (current === section) return;
    current?.link.removeAttribute('aria-current');
    current = section;
    current.link.setAttribute('aria-current', 'location');
    if (!mobile.matches && outline.open) {
      const item = current.link.getBoundingClientRect();
      const box = nav.getBoundingClientRect();
      if (item.top < box.top) nav.scrollTop += item.top - box.top;
      if (item.bottom > box.bottom) nav.scrollTop += item.bottom - box.bottom;
    }
  }

  function trackHeading() {
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 12;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const requested = sections.find(section => section.link.hash === location.hash);
    // Near the end, several headings may share the last possible scroll position.
    if (atEnd && requested && requested.heading.getBoundingClientRect().top >= top - 14) {
      mark(requested);
    } else if (atEnd && window.scrollY > 0) {
      mark(sections[sections.length - 1]);
    } else {
      let active = sections[0];
      for (const section of sections) {
        if (section.heading.getBoundingClientRect().top > top) break;
        active = section;
      }
      mark(active);
    }
  }
  window.addEventListener('scroll', trackHeading, { passive: true });
  window.addEventListener('resize', trackHeading);
  window.addEventListener('pageshow', trackHeading);
  window.addEventListener('hashchange', trackHeading);
  trackHeading();
})();
