// The page reads fine without this. It adds the filter buttons and the copy buttons.
const pick = document.querySelector('.pick');
const show = kind => {
  for (const b of pick.children) b.setAttribute('aria-pressed', String(b.dataset.show === kind));
  for (const t of document.querySelectorAll('.test')) t.hidden = kind !== 'all' && !t.dataset.kind.split(' ').includes(kind);
  for (const g of document.querySelectorAll('.gap')) g.hidden = !g.querySelector('.test:not([hidden])');
};
pick.hidden = false;
pick.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) show(b.dataset.show);
});
// A link to a group or a test always finds it, even while a filter hides it.
const reveal = () => {
  const el = location.hash && document.getElementById(location.hash.slice(1));
  if (el && el.closest('[hidden]')) { show('all'); el.scrollIntoView(); }
};
addEventListener('hashchange', reveal);

for (const b of document.querySelectorAll('.prompt button')) {
  b.hidden = false;
  b.setAttribute('aria-live', 'polite');
  b.addEventListener('click', async () => {
    const pre = b.nextElementSibling;
    try {
      await navigator.clipboard.writeText(pre.textContent);
      b.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(pre);
      b.textContent = 'Selected';
    }
    setTimeout(() => { b.textContent = 'Copy'; }, 1800);
  });
}
