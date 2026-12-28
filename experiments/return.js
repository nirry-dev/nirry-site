/* Swap the two precomputed panels. No requests, analytics, storage or hidden-answer logic. */
(() => {
  const box = document.querySelector('#return .rt-demo');
  if (!box) return;
  const bar = box.querySelector('.rt-switch');
  const buttons = Array.from(box.querySelectorAll('button[data-odds]'));
  const panels = Array.from(box.querySelectorAll('[data-prior]'));
  if (!bar || panels.length !== 2 || buttons.length !== 2) return;
  const select = p => {
    for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset.odds === p));
    for (const panel of panels) panel.hidden = panel.dataset.prior !== p;
  };
  for (const btn of buttons) btn.addEventListener('click', () => select(btn.dataset.odds));
  const toggles = [...box.querySelectorAll('[data-which]')];
  const inspect = size => {
    for (const btn of toggles) btn.setAttribute('aria-pressed', String(btn.dataset.which === size));
    for (const note of box.querySelectorAll('[data-inspect]')) note.hidden = note.dataset.inspect !== size;
    for (const row of box.querySelectorAll('.rt-counts, .rt-choices')) {
      [...row.children].forEach((c, i) => c.classList.toggle('rt-selected', Number(size) === i + 10));
    }
  };
  for (const btn of toggles) {
    btn.addEventListener('click', () => inspect(btn.dataset.which));
    btn.hidden = false;
  }
  for (const el of box.querySelectorAll('.rt-context')) el.hidden = false;
  inspect('13');
  select('60');
  bar.hidden = false;
  box.classList.add('rt-enhanced');
})();
