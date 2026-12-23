// Keep the records and their original fragment links usable without JavaScript.
const controls = document.querySelector('.controls');
const filters = controls.querySelectorAll('button[data-filter]');
const entries = [...document.querySelectorAll('.records article')].map(article => ({
  article,
  link: document.querySelector('aside a[href="#' + article.id + '"]'),
  kinds: [...article.querySelectorAll('[data-kind]')].map(tag => tag.dataset.kind)
}));

function showRecords(filter) {
  let count = 0;
  for (const {article, link, kinds} of entries) {
    const visible = filter === 'all' || kinds.includes(filter);
    article.hidden = !visible;
    if (link) link.hidden = !visible;
    if (visible) count++;
  }
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(filter === button.dataset.filter));
  }
  controls.querySelector('output').textContent = count + ' of ' + entries.length + ' records';
}

for (const button of filters) {
  button.addEventListener('click', () => {
    // A filtered view should not retain a link to a now-hidden record.
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    showRecords(button.dataset.filter);
  });
}

function revealRecord() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.closest('article[hidden]')) return;
  showRecords('all');
  target.scrollIntoView();
}
window.addEventListener('hashchange', revealRecord);
showRecords('all');
controls.hidden = false;
