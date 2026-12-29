// Switch between recorded conditions. Leave every row visible until the controls work.
(() => {
  "use strict";
  const series = document.getElementById("witness-series");
  if (!series) return;
  for (const board of series.querySelectorAll("[data-wr-board]")) {
    const buttons = Array.from(board.querySelectorAll("[data-wr-rate]"));
    const faces = Array.from(board.querySelectorAll("[data-wr-face]"));
    if (buttons.map(b => b.dataset.wrRate).join() !== "52,90" ||
        faces.map(b => b.dataset.wrFace).join() !== "52,90") continue;
    function show(selected) {
      buttons.forEach(b => b.setAttribute("aria-pressed", String(selected === b)));
      faces.forEach(f => { f.hidden = f.dataset.wrFace !== selected.dataset.wrRate; });
    }
    buttons.forEach(b => b.addEventListener("click", () => show(b)));
    show(buttons[0]);
    board.querySelector(".wr-toggle").hidden = false;
  }
  // This control explores the two formulas only. It never edits the recorded observations.
  for (const sim of series.querySelectorAll("[data-wr-sim]")) {
    const slider = sim.querySelector("input");
    const output = sim.querySelector("output");
    const note = sim.querySelector("[role=status]");
    const rows = Array.from(sim.querySelectorAll("[data-wr-lr]")).map(row => {
      const [n, d] = row.dataset.wrLr.split("/").map(Number);
      return {row, n, d};
    });
    if (!slider || !output || !note || rows.length !== 4 ||
        !rows.every(r => r.n > 0 && r.d > 0 && r.row.cells.length === 5)) continue;
    function update() {
      const p = Number(slider.value);
      output.value = p + "%";
      slider.setAttribute("aria-valuetext", p + " percent");
      let accuracy = 0, rounded = 0;
      for (const b of sim.querySelectorAll("[data-wr-reset]")) b.setAttribute("aria-pressed", String(p === Number(b.dataset.wrReset)));
      for (const {row, n, d} of rows) {
        const blue = p * n, gold = (100 - p) * d;
        const side = blue > gold ? "Blue" : blue < gold ? "Gold" : "Tie";
        // Round the evidence multiplier to tenths before applying the starting odds.
        const tenths = Math.floor((20 * n + d) / (2 * d));
        const left = p * tenths, right = (100 - p) * 10;
        const approx = left > right ? "Blue" : left < right ? "Gold" : "Tie";
        const simpleMiss = side !== row.dataset.wrShort;
        const roundMiss = side !== approx;
        row.cells[1].textContent = (100 * blue / (blue + gold)).toFixed(2) + "%";
        row.cells[2].textContent = side;
        row.cells[4].textContent = approx;
        row.classList.toggle("wr-change", simpleMiss || roundMiss);
        row.cells[3].classList.toggle("wr-diff", simpleMiss);
        row.cells[4].classList.toggle("wr-diff", roundMiss);
        if (simpleMiss) accuracy++;
        if (roundMiss) rounded++;
      }
      const parts = [];
      const cases = n => n === 1 ? "one case" : n + " cases";
      if (accuracy) parts.push("the accuracy rule differs in " + cases(accuracy));
      if (rounded) parts.push("the rounded ratio differs in " + cases(rounded));
      note.textContent = "At a " + p + "% start " + (parts.length
        ? parts.join(" and ") + " compared with the full calculation."
        : "all three rules pick the same side in all four cases.");
    }
    sim.querySelectorAll("[data-wr-reset]").forEach(b => b.addEventListener("click", () => {
      slider.value = b.dataset.wrReset;
      update();
    }));
    slider.addEventListener("input", update);
    slider.addEventListener("change", update);
    update();
    sim.querySelector(".wr-input").hidden = false;
  }
})();
