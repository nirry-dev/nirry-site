// Aggregate responses from the four matched settings. No remote calls.
(() => {
  const demo = document.querySelector('.rs-demo');
  if (!demo) return;
  const settings = JSON.parse(demo.dataset.settings);
  const priors = [...demo.querySelectorAll('[data-prior]')];
  const accuracy = [...demo.querySelectorAll('[data-accuracy]')];
  const cards = [...demo.querySelectorAll('.rs-card')];
  let p = '40', r = '98';

  function draw() {
    const row = settings[p + '-' + r];
    for (const button of priors) button.setAttribute('aria-pressed', String(button.dataset.prior === p));
    for (const button of accuracy) button.setAttribute('aria-pressed', String(button.dataset.accuracy === r));
    demo.querySelector('.rs-prior').textContent = p + '%';
    demo.querySelector('.rs-rely').textContent = r + '%';
    for (const card of cards) {
      const x = row[card.dataset.size];
      card.querySelector('.rs-num').textContent = x.prob + '%';
      card.querySelector('.rs-track i').style.width = x.prob + '%';
      card.querySelector('.rs-full').textContent = x.full;
      card.querySelector('.rs-rule').textContent = x.shortcut;
      card.querySelector('.rs-saw').textContent = x.observed;
    }
    const change = 'Blue loses ' + row.drop + ' percentage points. ';
    const rules = row.different ? 'The two rules disagree on the shorter list.' :
      'Both rules favor ' + row['15'].full + ' on both lists.';
    demo.querySelector('.rs-result').textContent = change + rules;
  }

  priors.forEach(button => button.addEventListener('click', () => {
    p = button.dataset.prior;
    draw();
  }));
  accuracy.forEach(button => button.addEventListener('click', () => {
    r = button.dataset.accuracy;
    draw();
  }));
  draw();
  for (const group of demo.querySelectorAll('.rs-toggle')) group.hidden = false;
})();
