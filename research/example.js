// This illustration runs entirely in the browser. All figures are hypothetical.
const example = document.querySelector('.example');
const wins = example.querySelector('#wins');
const bill = example.querySelector('#bill');
const soloSolved = 6;
const soloCost = 12;

function updateExample() {
  const n = wins.valueAsNumber;
  const total = bill.valueAsNumber;
  const spent = '$' + total;
  const unit = n ? '$' + (total / n).toFixed(2) : '—';
  example.querySelector('#solved').textContent = n;
  example.querySelector('#spent').textContent = spent;
  example.querySelector('#unit').textContent = unit;
  example.querySelector('output[for="wins"]').value = n;
  example.querySelector('output[for="bill"]').value = spent;
  wins.setAttribute('aria-valuetext', n + ' out of 10');
  bill.setAttribute('aria-valuetext', spent);

  let result;
  if (n === 0) {
    result = 'The team spent ' + spent + ' without solving a task. There’s no cost per solution.';
  } else {
    const gap = n - soloSolved;
    const score = gap === 0 ? 'Both solved six.' :
      'The team solved ' + Math.abs(gap) + (gap < 0 ? ' fewer.' : ' more.');
    // Compare unrounded costs, even when the unit price has repeating decimals.
    const halfPrice = 2 * total * soloSolved <= soloCost * n;
    if (!halfPrice) {
      result = score + ' At ' + unit + ' per solution, the team missed the $1.00 target.';
    } else if (gap < 0) {
      result = score + ' The team met the price target but fell short on solutions.';
    } else {
      result = score + ' At ' + unit + ' per solution, the team met the half-price goal in this example.';
    }
  }
  example.querySelector('.verdict').textContent = result;
}

example.querySelector('.adjust').hidden = false;
example.addEventListener('input', updateExample);
updateExample();
