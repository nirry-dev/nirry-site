(() => {
  "use strict";
  const widget = document.querySelector("#cutoffs .ct-frame");
  if (!widget) return;
  const slider = widget.querySelector("#ct-p");
  const label = widget.querySelector("output");
  const context = widget.querySelector(".ct-now");
  const rates = Array.from(widget.querySelectorAll(".ct-est"), el => ({
    el, values: el.dataset.chances.split(","), readout: el.querySelector(".ct-value"),
    bar: el.querySelector(".ct-rule i"), favored: el.querySelector(".ct-fav")
  }));
  const keys = [...widget.querySelectorAll("[data-prior]")];
  const rows = [...widget.querySelectorAll("[data-start]")];
  if (rates.length !== 2 || rates.some(r => r.values.length !== 41) || keys.length !== 4) return;
  function show() {
    const p = Number(slider.value);
    if (!Number.isInteger(p) || p < 20 || p > 60) return;
    label.textContent = p + "%";
    const winners = rates.map(({el, values, readout, bar, favored}) => {
      const value = values[p - 20];
      const winner = Number(value) > 50 ? "Blue" : "Gold";
      readout.textContent = value + "%";
      bar.style.width = value + "%";
      el.dataset.win = winner;
      favored.textContent = winner;
      const low = el.dataset.rate === "80";
      for (const [selector, blue] of [["[data-early]", p >= (low ? 51 : 30)], ["[data-add]", p >= (low ? 48 : 28)]]) {
        const node = el.querySelector(selector);
        node.textContent = blue ? "Blue" : "Gold";
        node.dataset.split = node.textContent === winner ? "no" : "yes";
      }
      return winner;
    });
    keys.forEach(el => el.setAttribute("aria-pressed", String(Number(el.dataset.prior) === p)));
    rows.forEach(el => { el.dataset.current = String(Number(el.dataset.start) === p); });
    const tested = keys.some(el => Number(el.dataset.prior) === p);
    context.textContent = p + "% start · " + (tested ? "Tested" : "Calculation only") + " · Calculated favorites, " + winners.join(" → ");
  }
  keys.forEach(button => button.addEventListener("click", () => {
    slider.value = button.dataset.prior;
    show();
  }));
  slider.addEventListener("input", show);
  show();
  widget.querySelector(".ct-inputs").hidden = false;
})();
