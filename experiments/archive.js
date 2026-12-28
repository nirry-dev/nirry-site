// Keep the records and their original fragment links usable without JavaScript.
const controls = document.querySelector('.controls');
const filters = controls.querySelectorAll('button[data-filter]');
const archive = document.querySelector('.archive');
const order = archive.querySelector('.record-order');
const orderButtons = order.querySelectorAll('button[data-order]');
const links = archive.querySelector('.record-links');
const records = archive.querySelector('.records');
const entries = [...records.querySelectorAll(':scope > article')].map(article => ({
  article,
  link: links.querySelector('a[href="#' + article.id + '"]'),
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

function clearRecordHash() {
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
}

for (const button of filters) {
  button.addEventListener('click', () => {
    clearRecordHash();
    showRecords(button.dataset.filter);
    links.scrollTo(0, 0);
  });
}

for (const button of orderButtons) {
  button.addEventListener('click', () => {
    clearRecordHash();
    if (button.getAttribute('aria-pressed') !== 'true') {
      // Move the existing nodes so filters, open details and screenshot handlers survive.
      const sorted = button.dataset.order === 'latest' ? entries : [...entries].reverse();
      for (const {article, link} of sorted) {
        if (link) links.append(link);
        records.append(article);
      }
      for (const option of orderButtons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
    }
    links.scrollTo(0, 0);
    // Leave room for the first result below the index on short screens.
    const start = window.innerHeight < 740 ? archive : controls;
    start.scrollIntoView({block: 'start'});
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
order.hidden = false;
