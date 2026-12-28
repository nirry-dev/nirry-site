(() => {
  "use strict";
  const root = document.querySelector("#sixty-one .wf61-frame");
  if (!root) return;
  const track = root.querySelector("#wf61-start");
  const output = root.querySelector("output");
  const summary = root.querySelector("#wf61-status");
  const keys = [...root.querySelectorAll("[data-jump]")];
  const rows = [...root.querySelectorAll("[data-tested]")];
  const lanes = [...root.querySelectorAll(".wf61-lane")].map(el => ({
    el, values: el.dataset.values.split(","), number: el.querySelector(".wf61-number"),
    pick: el.querySelector(".wf61-choice"), mark: el.querySelector(".wf61-track i")
  }));
  if (lanes.length !== 4 || lanes.some(t => t.values.length !== 41 || t.values.some(q => !Number.isFinite(Number(q)) || q < 45 || q > 55))) return;
  function change() {
    const p = track.valueAsNumber;
    const i = Math.round(p * 10) - 590;
    if (!Number.isInteger(i) || i < 0 || i > 40) return;
    let blue = 0, ties = 0;
    for (const lane of lanes) {
      const q = lane.values[i];
      const label = Number(q) > 50 ? "Blue" : Number(q) < 50 ? "Gold" : "Tie";
      if (label === "Tie") ties++;
      if (label === "Blue") blue++;
      lane.el.dataset.choice = label;
      lane.number.textContent = q + "%";
      lane.pick.textContent = label;
      lane.mark.style.left = ((Number(q) - 45) * 10).toFixed(3) + "%";
    }
    for (const k of keys) k.setAttribute("aria-pressed", String(Number(k.dataset.jump) === p));
    for (const row of rows) row.dataset.current = String(Number(row.dataset.tested) === p);
    output.textContent = p.toFixed(1) + "%";
    track.setAttribute("aria-valuetext", output.textContent);
    summary.textContent = p.toFixed(1) + "% start · " + (keys.some(k => Number(k.dataset.jump) === p) ? "Tested" : "Prediction only") + " · Rule picks · " + blue + " Blue · " + (4 - blue - ties) + " Gold" + (ties ? " · 1 tie" : "");
  }
  for (const k of keys) k.addEventListener("click", () => { track.value = k.dataset.jump; change(); });
  track.addEventListener("input", change);
  change();
  root.querySelector(".wf61-controls").hidden = false;
})();
