// Keep a single index entry and keep the original article fragments addressable.
(() => {
  "use strict";
  const root = document.getElementById("witness-series");
  if (!root) return;
  const box = root.querySelector(".ws-window");
  const get = selector => box.querySelector(selector);
  const all = selector => [...box.querySelectorAll(selector)];
  const panels = all("[data-pane]");
  const rounds = all(".ws-round").reverse();
  const stories = all(".ws-story");
  const select = get("#ws-pick");
  const ledger = get("#witness-ledger");
  const nav = get(".ws-nav");
  const topicNav = get(".ws-topics");
  const entries = new Map(rounds.map(node => [node.dataset.round, node]));
  const topics = new Map(stories.map(node => [node.dataset.story, node]));
  if (entries.size !== rounds.length || rounds.length !== select.options.length ||
      !rounds.length || !stories.length || !ledger ||
      [...select.options].some(o => !entries.has(o.value))) return;
  let round = rounds[rounds.length - 1];
  let story = stories[0];
  const current = (node, yes) => {
    if (yes) node.setAttribute("aria-current", "true");
    else node.removeAttribute("aria-current");
  };
  function show(pane) {
    for (const el of panels) el.hidden = el.dataset.pane !== pane;
    for (const el of all("[data-view]")) current(el, el.dataset.view === pane);
    for (const el of stories) {
      el.hidden = el !== story;
      el.open = el === story;
    }
    for (const el of all("[data-topic]")) current(el, el.dataset.topic === story.dataset.story);
    for (const el of rounds) {
      el.hidden = el !== round;
      el.open = el === round && pane === "rounds";
    }
    ledger.open = pane === "costs";
    select.value = round.dataset.round;
    get('[data-view="rounds"]').href = "#" + select.value;
    const at = rounds.indexOf(round);
    for (const button of all("[data-move]")) {
      button.disabled = !rounds[at + Number(button.dataset.move)];
    }
  }
  function render(id, move) {
    const node = document.getElementById(id);
    if (!node || !root.contains(node)) return false;
    const targetRound = node.closest(".ws-round");
    const targetStory = node.closest(".ws-story");
    const pane = targetRound ? "rounds" : node.closest("#witness-ledger") ? "costs" : "findings";
    if (targetRound) round = targetRound;
    if (targetStory) story = targetStory;
    else if (id === root.id) story = stories[0];
    show(pane);
    const nested = targetRound && id !== targetRound.dataset.round;
    if (nested) {
      for (let owner = node.closest("details"); owner; owner = owner.parentElement?.closest("details")) {
        owner.open = true;
      }
    }
    if (move) {
      const active = nested ? node : id === root.id ? root : box;
      requestAnimationFrame(() => {
        if (location.hash.slice(1) === id && !root.hidden) active.scrollIntoView({block: "start", behavior: "instant"});
      });
    }
    return true;
  }
  function choose(id, move, focusNav) {
    const hash = "#" + id;
    if (location.hash !== hash) history.pushState(history.state, "", hash);
    render(id, move);
    if (focusNav) get('[data-view][aria-current="true"]').focus({preventScroll:true});
  }
  box.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const a = event.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const node = document.getElementById(id);
    if (!node || !root.contains(node)) return;
    event.preventDefault();
    const local = a.hasAttribute("data-topic") || a.hasAttribute("data-view");
    choose(id, !local, !local);
  });
  select.addEventListener("change", () => {
    if (entries.has(select.value)) choose(select.value, false, false);
  });
  for (const btn of all("[data-move]")) {
    btn.addEventListener("click", () => {
      const next = rounds[rounds.indexOf(round) + Number(btn.dataset.move)];
      if (next) choose(next.dataset.round, false, false);
      if (btn.disabled) select.focus({preventScroll:true});
    });
  }
  // A fragment can come from the feed, a saved link, or browser history.
  const route = () => {
    if (!render(location.hash.slice(1), true) && !location.hash) {
      story = stories[0];
      show("findings");
    }
  };
  show("findings");
  root.dataset.ready = "true";
  for (const el of [nav, topicNav, get(".ws-picker"), get(".ws-back")]) el.hidden = false;
  window.addEventListener("hashchange", route);
  window.addEventListener("pageshow", route);
  route();
})();
