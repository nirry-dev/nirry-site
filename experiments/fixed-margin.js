// The plotted probabilities are calculated examples. Only the three marked settings were measured.
(() => {
  const panel = document.querySelector('.fm-demo');
  if (!panel) return;
  const find = selector => panel.querySelector(selector);
  const plot = find('.fm-plot');
  const slider = find('input');
  const starts = [...panel.querySelectorAll('[data-start]')];
  const jumps = [...panel.querySelectorAll('[data-rate]')];
  const series = JSON.parse(plot.dataset.values);
  const measured = JSON.parse(plot.dataset.blue);
  const x = rate => (rate - 50) * 100 / 49;
  let prior = 60;

  function draw(rate) {
    const curve = series[prior];
    const chance = curve[rate - 50];
    const pick = chance > 50 ? 'Blue' : 'Gold';
    for (const button of starts) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.start) === prior));
    }
    for (const button of jumps) {
      const r = Number(button.dataset.rate);
      button.setAttribute('aria-pressed', String(rate === r));
      button.querySelector('span').textContent = curve[r - 50].toFixed(2) + '%';
      button.setAttribute('aria-label', r + '% accuracy, Blue has a ' + curve[r - 50].toFixed(2) + '% chance');
    }
    find('.fm-prior').textContent = prior + '%';
    find('.fm-value').textContent = chance.toFixed(2) + '%';
    find('[data-pick]').textContent = pick;
    find('[data-pick]').dataset.pick = pick;
    find('.fm-accuracy').textContent = rate + '%';
    slider.value = String(rate);
    slider.setAttribute('aria-valuetext', rate + '% correct');
    find('polyline').setAttribute('points', curve.map((v, i) => (i * 10) + ',' + (100 - v).toFixed(2)).join(' '));
    find('.fm-mark').style.left = find('.fm-hair').style.left = x(rate) + '%';
    find('.fm-mark').style.top = (100 - chance) + '%';
    for (const point of plot.querySelectorAll('[data-at]')) {
      point.style.top = (100 - curve[Number(point.dataset.at) - 50]) + '%';
    }
    const count = measured[prior][rate];
    plot.classList.toggle('fm-untested', count === undefined);
    find('.fm-reading').textContent = (count === undefined)
      ? 'Calculated example only. We didn’t ask the model at ' + rate + '% accuracy.'
      : 'At ' + rate + '% accuracy, Astra chose ' + (count === 8 ? 'Blue' : 'Gold') + ' in all eight races.';
    find('.fm-spoken').textContent = 'At a ' + prior + '% start and ' + rate + '% accuracy, Blue has a ' + chance.toFixed(2) + '% chance. ' + pick + ' is favored.';
  }
  starts.forEach(button => button.addEventListener('click', () => {
    prior = Number(button.dataset.start);
    draw(Number(slider.value));
  }));
  jumps.forEach(button => button.addEventListener('click', () => draw(Number(button.dataset.rate))));
  slider.addEventListener('input', () => draw(Number(slider.value)));
  draw(70);
  for (const group of panel.querySelectorAll('[hidden]')) group.hidden = false;
})();
