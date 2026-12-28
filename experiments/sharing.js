// All six settings have recorded values. The controls only select a local view.
(() => {
  "use strict";
  function wire(widget) {
    const axes = [...widget.querySelectorAll("[data-wg-axis]")];
    const panels = [...widget.querySelectorAll("[data-wg-p]")];
    const sizes = widget.dataset.wg === "rules";
    const keys = new Set(panels.map(el => el.dataset.wgP + "/" + (el.dataset.wgK || "")));
    const expected = [45, 60, 75].flatMap(p => (sizes ? [4, 6] : [""]).map(k => p + "/" + k));
    if (keys.size !== expected.length || panels.length !== keys.size ||
        !expected.every(x => keys.has(x)) || axes.length !== (sizes ? 2 : 1)) return;
    const pressed = axis => axis.querySelector('[aria-pressed="true"]')?.dataset.wgChoice;
    const list = axis => [...axis.querySelectorAll("button[data-wg-choice]")];
    if (axes.some((axis, i) =>
        axis.dataset.wgAxis !== (i === 0 ? "p" : "k") ||
        list(axis).map(b => b.dataset.wgChoice).join() !== (i === 0 ? "45,60,75" : "4,6") ||
        !pressed(axis))) return;
    function show() {
      const p = pressed(axes[0]);
      const k = sizes && pressed(axes[1]);
      for (const panel of panels) {
        panel.hidden = panel.dataset.wgP !== p || (sizes && panel.dataset.wgK !== k);
      }
    }
    for (const axis of axes) {
      const buttons = list(axis);
      for (const b of buttons) b.addEventListener("click", () => {
        for (const item of buttons) item.setAttribute("aria-pressed", String(item === b));
        show();
      });
      axis.hidden = false;
    }
    show();
    widget.dataset.ready = "true";
  }
  document.querySelectorAll("#witness-series [data-wg]").forEach(wire);
})();
