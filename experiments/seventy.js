// Use the same recorded data for the summary and the six matched contrasts.
(() => {
  "use strict";
  const root = document.getElementById("witness-series");
  if (!root) return;
  for (const chart of root.querySelectorAll("[data-w70]")) {
    const buttons = [...chart.querySelectorAll("[data-w70-button]")];
    const cards = [...chart.querySelectorAll("[data-w70-view]")];
    const allowed = chart.dataset.w70 === "starts"
      ? ["69", "70", "71", "72"]
      : ["69-70", "69-71", "69-72", "70-71", "70-72", "71-72"];
    const selected = buttons.filter(el => el.getAttribute("aria-pressed") === "true");
    if (selected.length !== 1 || buttons.map(b => b.dataset.w70Button).join() !== allowed.join() ||
        cards.map(c => c.dataset.w70View).join() !== allowed.join()) continue;
    function show(button) {
      for (const el of buttons) el.setAttribute("aria-pressed", String(button === el));
      for (const el of cards) el.hidden = el.dataset.w70View !== button.dataset.w70Button;
    }
    buttons.forEach(button => button.addEventListener("click", () => show(button)));
    show(selected[0]);
    chart.querySelector(".w70-tabs").hidden = false;
    chart.dataset.ready = "true";
  }
  // Preserve every existing comparison link. On smaller displays use a single native picker.
  function compact() {
    const nav = root.querySelector(".ws-topics");
    if (!nav || !root.dataset.ready || nav.querySelector(".w70-picker")) return;
    const topics = [...nav.querySelectorAll("a[data-topic]")];
    const label = document.createElement("label");
    label.className = "w70-picker";
    label.append("Comparison");
    const list = document.createElement("select");
    for (const link of topics) list.add(new Option(link.textContent, link.dataset.topic));
    label.append(list);
    nav.append(label);
    list.addEventListener("change", () => topics.find(link => link.dataset.topic === list.value)?.click());
    const sync = () => {
      const active = topics.find(link => link.hasAttribute("aria-current"));
      if (active) list.value = active.dataset.topic;
    };
    new MutationObserver(sync).observe(nav, {subtree:true, attributes:true, attributeFilter:["aria-current"]});
    sync();
    nav.dataset.compact = "true";
  }
  if (!root.dataset.ready && document.readyState !== "complete") document.addEventListener("DOMContentLoaded",compact,{once:true});
  else compact();
})();
