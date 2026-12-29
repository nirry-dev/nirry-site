// Render only the recorded predictions and aggregate counts. Without JS each pane is visible.
(() => {
  "use strict";
  const root = document.getElementById("witness-series");
  if (!root) return;
  for (const board of root.querySelectorAll("[data-wt25]")) {
    const controls = board.querySelector(".wt25-switch");
    const buttons = Array.from(board.querySelectorAll("[data-wt25-toggle]"));
    const views = Array.from(board.querySelectorAll("[data-wt25-view]"));
    const order = board.classList.contains("wt25-lab") ? "full,relative,round1" : "tests,checks";
    if (!controls || buttons.map(b => b.dataset.wt25Toggle).join() !== order ||
        views.map(v => v.dataset.wt25View).join() !== order) continue;
    const show = target => {
      for (const b of buttons) b.setAttribute("aria-pressed", String(b === target));
      for (const v of views) v.hidden = v.dataset.wt25View !== target.dataset.wt25Toggle;
    };
    for (const button of buttons) button.addEventListener("click", () => show(button));
    show(buttons[0]);
    controls.hidden = false;
  }
})();
