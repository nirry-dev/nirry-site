/* Only precomputed public fractions and counts. No service or storage access. */
(() => {
  const root = document.querySelector('#reversal .rvx-demo');
  if (!root) return;
  const controls = root.querySelector('.rvx-controls');
  const buttons = Array.from(root.querySelectorAll('[data-view]'));
  const panels = Array.from(root.querySelectorAll('[data-set]'));
  if (!controls || buttons.length !== 4 || panels.length !== 4) return;
  const select = key => {
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.view === key)));
    panels.forEach(panel => {panel.hidden = panel.dataset.set !== key;});
  };
  for (const panel of panels) {
    const range = panel.querySelector('input');
    const display = panel.querySelector('output');
    const cursor = panel.querySelector('.rvx-cursor');
    const values = panel.dataset.values.split(',');
    const winners = panel.dataset.winners;
    const update = () => {
      const r = Number(range.value), i = r - 50;
      const name = winners[i] === 'B' ? 'Blue' : 'Gold';
      const label = r === 52 || r === 60 || r === 80 ? 'Tested' : 'Calculation only';
      display.textContent = r + '% → Blue ' + values[i] + '% · ' + label;
      range.setAttribute('aria-valuetext', r + '% accurate. Blue chance ' + values[i] + '%. ' + name + ' favored. ' + label + '.');
      cursor.style.left = (i * 2.5) + '%';
      cursor.style.top = (100 - Number(values[i])) + '%';
      cursor.hidden = false;
    };
    range.addEventListener('input',update);
    panel.querySelector('.rvx-lab').hidden = false;
    update();
  }
  buttons.forEach(b => b.addEventListener('click',() => select(b.dataset.view)));
  select('1');
  controls.hidden = false;
})();
