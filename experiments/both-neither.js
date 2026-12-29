// Switch between recorded conditions. All forecasts remain visible without JavaScript.
(() => {
  "use strict";
  const scope = document.getElementById("witness-series");
  if (!scope) return;
  for (const board of scope.querySelectorAll("[data-bn27]")) {
    const controls = board.querySelector(".bn27-controls");
    const buttons = Array.from(board.querySelectorAll("[data-bn27-pick]"));
    const views = Array.from(board.querySelectorAll("[data-bn27-view]"));
    const rows = board.querySelectorAll("[data-bn27-row]");
    const expected = board.dataset.bn27 === "eligibility" ? "none,both,blue,gold" : "full,cancel,start74,blue_discount";
    if (!controls || buttons.map(b => b.dataset.bn27Pick).join() !== expected ||
        views.map(v => v.dataset.bn27View).join() !== expected) continue;
    const choose = button => {
      const key = button.dataset.bn27Pick;
      for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
      for (const pane of views) pane.hidden = pane.dataset.bn27View !== key;
      for (const row of rows) row.classList.toggle("bn27-active", row.dataset.bn27Row === key);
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
    choose(buttons[board.dataset.bn27 === "eligibility" ? 1 : 0]);
    controls.hidden = false;
    const trace = board.querySelector(".bn27-trace");
    if (!trace || rows.length !== 4) continue;
    const strips = Array.from(rows, row => row.querySelector(".bn27-dots"));
    if (strips.some(s => !s || s.children.length !== 16)) continue;
    const sides = strips.map(strip => Array.from(strip.children, dot =>
      dot.classList.contains("bn27-blue") ? "Blue" : dot.classList.contains("bn27-gold") ? "Gold" : "Invalid"));
    const read = trace.querySelector(".bn27-read");
    let column = -1;
    const inspect = next => {
      column = (next + 16) % 16;
      for (const strip of strips) Array.from(strip.children).forEach((dot, i) =>
        dot.classList.toggle("bn27-mark", i === column));
      const [a,b,c,d] = sides.map(row => row[column]);
      const heading = document.createElement("b");
      heading.textContent = "Column " + (column + 1) + " of 16";
      const grid = document.createElement("span");
      grid.className = "bn27-tracks";
      ["Neither","Both","Blue only","Gold only"].forEach((label, i) => {
        const cell = document.createElement("span");
        cell.className = "bn27-extra";
        const answer = document.createElement("strong");
        const color = [a,b,c,d][i];
        answer.className = "bn27-" + color.toLowerCase();
        answer.textContent = color;
        cell.append(label + " ",answer);
        grid.append(cell);
      });
      read.replaceChildren(heading,grid);
    };
    for (const button of trace.querySelectorAll("button")) {
      button.addEventListener("click", () => {
        const step = Number(button.dataset.bn27Step);
        inspect(column < 0 ? (step < 0 ? 15 : 0) : column + step);
      });
      button.addEventListener("keydown", e => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const index = {ArrowLeft:column < 0 ? 15 : column - 1,ArrowRight:column+1,Home:0,End:15}[e.key];
        if (!Number.isInteger(index)) return;
        e.preventDefault();
        inspect(index);
      });
    }
    for (const strip of strips) strip.addEventListener("click", e => {
      const dist = Array.from(strip.children, dot => {
        const box = dot.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - e.clientX);
      });
      inspect(dist.indexOf(Math.min(...dist)));
    });
    trace.hidden = false;
    board.classList.add("bn27-tracing");
  }
})();
