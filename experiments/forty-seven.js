(() => {
  "use strict";
  const root = document.querySelector("#forty-seven .fp-frame");
  if (!root) return;
  const track = root.querySelector("#fp-start");
  const output = root.querySelector("output");
  const summary = root.querySelector("#fp-status");
  const keys = [...root.querySelectorAll("[data-jump]")];
  const rows = [...root.querySelectorAll("[data-tested]")];
  const lanes = [...root.querySelectorAll(".fp-lane")].map(el => ({
    el, values: el.dataset.values.split(","), number: el.querySelector(".fp-number"),
    pick: el.querySelector(".fp-choice"), mark: el.querySelector(".fp-track i")
  }));
  const language = ["All three pick Gold", "One rule picks Blue", "Two rules pick Blue", "All three pick Blue"];
  if (lanes.length !== 3 || lanes.some(t => t.values.length !== 31 || t.values.some(q => !Number.isFinite(Number(q)) || q < 46 || q > 54))) return;
  function change() {
    const p = track.valueAsNumber;
    const i = Math.round(10 * p) - 450;
    if (!Number.isInteger(i) || i < 0 || i > 30) return;
    let blue = 0;
    for (const lane of lanes) {
      const q = lane.values[i];
      const label = Number(q) >= 50 ? "Blue" : "Gold";
      if (label === "Blue") blue++;
      lane.el.dataset.choice = label;
      lane.number.textContent = q + "%";
      lane.pick.textContent = label;
      lane.mark.style.left = ((Number(q) - 46) * 12.5).toFixed(3) + "%";
    }
    for (const k of keys) k.setAttribute("aria-pressed", String(Number(k.dataset.jump) === p));
    for (const row of rows) row.dataset.current = String(Number(row.dataset.tested) === p);
    output.textContent = p + "%";
    summary.textContent = p + "% start · " + (Number.isInteger(p) ? "Tested" : "Prediction only") + " · " + language[blue];
  }
  for (const k of keys) k.addEventListener("click", () => { track.value = k.dataset.jump; change(); });
  track.addEventListener("input", change);
  change();
  root.querySelector(".fp-controls").hidden = false;
})();
