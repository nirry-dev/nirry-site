// A small display of the precomputed probabilities. No hosted request is made here.
(() => {
  "use strict";
  const article = document.getElementById("tenths");
  if (!article) return;
  const get = selector => article.querySelector(selector);
  const all = selector => [...article.querySelectorAll(selector)];
  const slider = get("#wt-range");
  const points = all("[data-wt-point]");
  const rows = all("[data-wt-start]");
  const lanes = all("[data-wt-rule]").map(el => ({
    el, mark: el.querySelector("i"), result: el.querySelector("b"),
    values: el.dataset.wtValues.split(",").map(Number)
  }));
  if (!slider || points.length !== 4 || rows.length !== 4 || lanes.length !== 3 ||
      lanes.some(({values}) => values.length !== 7 || values.some(x => !Number.isFinite(x) || x < 48.8 || x > 51.2))) return;
  function display() {
    const t = Number(slider.value);
    const start = (t / 10).toFixed(1) + "%";
    get("#wt-read").textContent = start;
    slider.setAttribute("aria-valuetext", start);
    const observed = rows.find(x => Number(x.dataset.wtStart) === t);
    get("#wt-state").textContent = start + " start · " +
      (observed ? "Tested · " + observed.querySelector("strong").textContent : "Prediction only");
    for (const p of points) p.setAttribute("aria-pressed", String(Number(p.dataset.wtPoint) === t));
    for (const row of rows) row.dataset.wtSelected = String(row === observed);
    for (const {el, mark, result, values} of lanes) {
      const q = values[t - 590];
      const tie = q === 50 && el.dataset.wtRule === "start";
      el.dataset.wtSide = q >= 50 ? "b" : "g";
      result.textContent = q.toFixed(3) + "% · " + (tie ? "Tie → Blue" : q > 50 ? "Blue" : "Gold");
      mark.style.left = ((q - 48.8) * 100 / 2.4).toFixed(5) + "%";
    }
    get(".wt-tie").hidden = lanes[2].values[t - 590] !== 50;
  }
  for (const button of points) {
    button.addEventListener("click", () => {
      slider.value = button.dataset.wtPoint;
      display();
    });
  }
  slider.addEventListener("input", display);
  display();
  get(".wt-control").hidden = false;
})();
