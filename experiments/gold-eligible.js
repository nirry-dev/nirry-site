// Switch between recorded conditions. All forecasts remain visible without JavaScript.
(() => {
  "use strict";
  const scope = document.getElementById("witness-series");
  if (!scope) return;
  for (const board of scope.querySelectorAll("[data-ge26]")) {
    const controls = board.querySelector(".ge26-controls");
    const buttons = Array.from(board.querySelectorAll("[data-ge26-pick]"));
    const views = Array.from(board.querySelectorAll("[data-ge26-view]"));
    const rows = board.querySelectorAll("[data-ge26-row]");
    const expected = board.dataset.ge26 === "starts" ? "72,73,74,80" : "full,round2,threshold";
    if (!controls || buttons.map(b => b.dataset.ge26Pick).join() !== expected ||
        views.map(v => v.dataset.ge26View).join() !== expected) continue;
    const choose = button => {
      const key = button.dataset.ge26Pick;
      for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
      for (const pane of views) pane.hidden = pane.dataset.ge26View !== key;
      for (const row of rows) row.classList.toggle("ge26-active", row.dataset.ge26Row === key);
    };
    buttons.forEach((b,i) => {
      b.addEventListener("click", () => choose(b));
      b.addEventListener("keydown", event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const target = {ArrowRight:(i+1)%buttons.length,ArrowLeft:(i+buttons.length-1)%buttons.length,
          Home:0,End:buttons.length-1}[event.key];
        if (!Number.isInteger(target)) return;
        event.preventDefault();
        buttons[target].focus();
        choose(buttons[target]);
      });
    });
    choose(buttons[board.dataset.ge26 === "starts" ? 1 : 0]);
    controls.hidden = false;
  }
})();
