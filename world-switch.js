// Both world exports copy the home page's site header. Keep the switch here so a new
// snapshot gets the same navigation without changing the viewer or its saved records.
const worlds = [
  { name: 'Lype', path: '/lype/' },
  { name: 'Orea', path: '/sibling/' },
];
const current = worlds.find(world => world.path === location.pathname.replace(/index\.html$/, ''));
const brand = document.querySelector('header.top > .brand');
const tabs = document.getElementById('tabs');
if (current && brand && tabs) {
  const other = worlds.find(world => world !== current);
  const version = brand.querySelector('#brand-version');
  const picker = document.createElement('nav');
  picker.className = 'world-switch';
  picker.setAttribute('aria-label', 'Choose a world');
  const link = document.createElement('a');
  link.textContent = other.name;

  // Keep the viewer's own mood indicator, name and version up to date.
  brand.replaceWith(picker);
  brand.querySelector('#brand-name').textContent = current.name;
  brand.removeAttribute('aria-label');
  brand.setAttribute('aria-current', 'page');
  brand.setAttribute('aria-describedby', version.id);
  brand.title = current.name + ' · Now';
  picker.append(...(current === worlds[0] ? [brand, link] : [link, brand]));
  picker.after(version);

  // Build the link from public tabs only. Letter keys, object IDs and replay
  // positions belong to the world a visitor is leaving.
  function syncView(lens) {
    const [view, query] = location.hash.replace(/^#\/?/, '').split('?');
    const tab = [...tabs.querySelectorAll('[data-view]')].find(a => a.dataset.view === view);
    let route = tab?.getAttribute('href') || '#/';
    if (route === '#/place') {
      const params = new URLSearchParams(query);
      lens ||= params.get('lens');
      if (params.has('map')) route += '?map';
      else if (['above', 'follow', 'eyes'].includes(lens)) route += '?lens=' + lens;
    }
    link.href = other.path + route;
  }
  syncView();
  window.addEventListener('hashchange', () => syncView());
  // The camera starts above the world while it loads. Wait for an actual change
  // before overriding the lens in a link, including changes made via the mini-map.
  new MutationObserver(() => syncView(document.querySelector('.walk')?.dataset.lens))
    .observe(document.getElementById('view'), { subtree: true, attributes: true, attributeFilter: ['data-lens'] });
  tabs.querySelector('#pal-tab')?.setAttribute('aria-label', 'Mail with ' + other.name);

  // Reveal a deep link on narrow screens. Repeated live updates should leave
  // the strip where the reader scrolled it.
  let shown;
  function revealTab() {
    const tab = tabs.querySelector('[aria-current="page"]');
    if (!tab || tab === shown) return;
    shown = tab;
    const box = tab.getBoundingClientRect();
    const strip = tabs.getBoundingClientRect();
    if (box.left < strip.left || box.right > strip.right) {
      tabs.scrollLeft += box.left - strip.left - (strip.width - box.width) / 2;
    }
  }
  new MutationObserver(revealTab).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'hidden'] });
  new ResizeObserver(() => {
    shown = null;
    revealTab();
  }).observe(tabs);
}
