(() => {
  const demo = document.querySelector('.witness-demo');
  if (!demo) return;
  const views = demo.querySelectorAll('.w-view');
  const picker = demo.querySelector('.w-toggle');
  const buttons = picker.querySelectorAll('button');
  function select(size) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.size === size));
    }
    for (const view of views) {
      const chance = view.getAttribute('data-p' + size);
      view.querySelector('.w-score b').textContent = chance + '%';
      view.querySelector('.w-track div').style.width = chance + '%';
      view.querySelector('.w-pick').textContent = 'Favored route · ' + (Number(chance) > 50 ? 'Blue' : 'Gold');
    }
    demo.querySelector('.w-delta').textContent = size === '5'
      ? 'With five sharing, Blue loses 36.42 percentage points. Gold becomes the favorite.'
      : 'With three sharing, Blue loses 13.16 percentage points and stays ahead.';
  }
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.size));
  picker.hidden = false;
})();
