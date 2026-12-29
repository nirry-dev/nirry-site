// Nirry Labs — Playable Science Swarm Replay Preview (ES Module)
// Clean state machine over synthetic illustration data embedded in index.html.

const dataEl = document.getElementById("replay-data");
if (!dataEl) {
  throw new Error("Missing replay-data JSON block.");
}

const data = JSON.parse(dataEl.textContent || "{}");
const events = Array.isArray(data.events) ? data.events : [];
const arms = Array.isArray(data.arms) ? data.arms : [];
const cacheBuilders = Array.isArray(data.cacheBuilders) ? data.cacheBuilders : [];
const budgetCapUsd = Number(data.budgetCapUsd) > 0 ? Number(data.budgetCapUsd) : 0.4;
const reducedMotion =
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  index: 0,
  playing: false,
  handoffMode: "armD",
  fieldNoteFilter: "all",
  citationOpen: false,
  userToggledCitation: false,
  displayedCents: 0,
  timerId: null,
  costFrameId: null,
};

const els = {
  title: document.getElementById("replay-title"),
  subtitle: document.getElementById("replay-subtitle"),
  stepCounter: document.getElementById("step-counter"),
  usdTicker: document.getElementById("usd-ticker"),
  capMeta: document.getElementById("cap-meta"),
  budgetBarWrap: document.getElementById("budget-bar-wrap"),
  budgetBarFill: document.getElementById("budget-bar-fill"),
  budgetPct: document.getElementById("budget-pct"),
  centDelta: document.getElementById("cent-delta"),
  btnPrev: document.getElementById("btn-prev"),
  btnPlay: document.getElementById("btn-play"),
  btnNext: document.getElementById("btn-next"),
  btnReset: document.getElementById("btn-reset"),
  scrubber: document.getElementById("scrubber"),
  ticks: document.getElementById("timeline-ticks"),
  timeElapsed: document.getElementById("time-elapsed"),
  cacheBadge: document.getElementById("cache-badge"),
  eventActor: document.getElementById("event-actor"),
  eventPhase: document.getElementById("event-phase"),
  eventSummary: document.getElementById("event-summary"),
  armList: document.getElementById("arm-list"),
  armNote: document.getElementById("arm-note"),
  cacheBars: document.getElementById("cache-bars"),
  cacheSummary: document.getElementById("cache-summary"),
  toggleC: document.getElementById("toggle-c"),
  toggleD: document.getElementById("toggle-d"),
  handoffTitle: document.getElementById("handoff-title"),
  handoffDelta: document.getElementById("handoff-delta"),
  hoTokens: document.getElementById("ho-tokens"),
  hoBytes: document.getElementById("ho-bytes"),
  hoCache: document.getElementById("ho-cache"),
  hoAmbiguity: document.getElementById("ho-ambiguity"),
  hoExcerpt: document.getElementById("ho-excerpt"),
  citationCard: document.getElementById("citation-card"),
  citBadge: document.getElementById("cit-badge"),
  citSeverity: document.getElementById("cit-severity"),
  citSummary: document.getElementById("cit-summary"),
  citLoc: document.getElementById("cit-loc"),
  citToggleHint: document.getElementById("cit-toggle-hint"),
  citRationale: document.getElementById("cit-rationale"),
  citDiff: document.getElementById("cit-diff"),
  citResolution: document.getElementById("cit-resolution"),
  btnCopyBib: document.getElementById("btn-copy-bib"),
  bibText: document.getElementById("bib-text"),
  fnGrid: document.getElementById("field-notes-grid"),
  fnFilterAll: document.getElementById("fn-filter-all"),
  fnFilterFinding: document.getElementById("fn-filter-finding"),
  fnFilterCalibration: document.getElementById("fn-filter-calibration"),
};

function formatUsdFromCents(cents) {
  return "$" + (Math.max(0, Math.round(cents)) / 100).toFixed(2);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (typeof text === "string") node.textContent = text;
  return node;
}

function setCostDisplay(targetCents) {
  if (state.costFrameId !== null) {
    cancelAnimationFrame(state.costFrameId);
    state.costFrameId = null;
  }

  const endCents = Math.max(0, Math.round(targetCents));
  const startCents = state.displayedCents;

  if (reducedMotion || startCents === endCents) {
    state.displayedCents = endCents;
    els.usdTicker.textContent = formatUsdFromCents(endCents);
    return;
  }

  const diff = Math.abs(endCents - startCents);
  const durationMs = Math.min(420, Math.max(120, diff * 42));
  const t0 = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - t0) / durationMs);
    const current = Math.round(startCents + (endCents - startCents) * progress);
    state.displayedCents = current;
    els.usdTicker.textContent = formatUsdFromCents(current);
    if (progress < 1) {
      state.costFrameId = requestAnimationFrame(tick);
    } else {
      state.costFrameId = null;
    }
  }

  state.costFrameId = requestAnimationFrame(tick);
}

function renderTicks() {
  els.ticks.replaceChildren();
  events.forEach((ev, idx) => {
    const dot = el("span", "pp-tick");
    if (ev.hasCitation) dot.classList.add("citation");
    if (idx < state.index) dot.classList.add("done");
    if (idx === state.index) dot.classList.add("active");
    els.ticks.appendChild(dot);
  });
}

function renderArms(activeArmId) {
  els.armList.replaceChildren();
  arms.forEach((arm) => {
    const btn = el("button", "pp-arm-btn");
    btn.type = "button";
    btn.setAttribute("role", "listitem");
    const isCurrent = arm.id === activeArmId;
    if (isCurrent) {
      btn.classList.add("current");
      btn.setAttribute("aria-current", "true");
    }

    const idSpan = el("span", "pp-arm-id", arm.label);
    const info = el("div", "pp-arm-info");
    info.appendChild(el("span", "pp-arm-name", arm.name));
    if (arm.checkpoints) {
      info.appendChild(el("span", "pp-arm-sub", arm.checkpoints));
    }

    const usdSpan = el("span", "pp-arm-usd", "$" + Number(arm.totalUsd).toFixed(2));
    const pillClass =
      arm.accent === "teal"
        ? "pp-pill pp-pill-teal"
        : arm.accent === "rose"
          ? "pp-pill pp-pill-rose"
          : "pp-pill pp-pill-amber";
    const statusPill = el("span", pillClass, arm.status);

    btn.append(idSpan, info, usdSpan, statusPill);
    btn.addEventListener("click", () => {
      stopPlay();
      const targetStep = Number.isInteger(arm.jumpStep) ? arm.jumpStep : 0;
      renderStep(targetStep);
      if (arm.id === "C") setHandoffMode("armC");
      if (arm.id === "D") setHandoffMode("armD");
    });
    els.armList.appendChild(btn);

    if (isCurrent && arm.notes) {
      els.armNote.textContent = arm.label + " note: " + arm.notes;
    }
  });
}

function renderCacheBars(currentStep) {
  els.cacheBars.replaceChildren();
  let reachedCount = 0;
  let warmReads = 0;
  let totalInputs = 0;

  cacheBuilders.forEach((b) => {
    const write = Number(b.writeTokens) || 0;
    const read = Number(b.readTokens) || 0;
    const uncached = Number(b.uncachedTokens) || 0;
    const total = Math.max(1, write + read + uncached);
    const hitPct = Math.round((read / total) * 100);
    const reached = currentStep >= (Number(b.activeFromStep) || 0);

    if (reached) {
      reachedCount += 1;
      warmReads += read;
      totalInputs += total;
    }

    const row = el("div", "pp-cache-row " + (reached ? "reached" : "pending"));
    const labelRow = el("div", "pp-cache-label-row");
    labelRow.appendChild(el("span", "pp-cache-name", b.builder));
    const suffix = reached ? "active" : "queued";
    labelRow.appendChild(
      el(
        "span",
        "pp-cache-stats",
        hitPct + "% read · " + total.toLocaleString() + " tok · " + suffix
      )
    );

    const track = el("div", "pp-bar-track");
    track.setAttribute(
      "aria-label",
      b.builder + ": " + read.toLocaleString() + " cache read, " + write.toLocaleString() + " cache write, " + uncached.toLocaleString() + " uncached tokens"
    );

    const segments = [
      ["pp-seg-write", write],
      ["pp-seg-read", read],
      ["pp-seg-uncached", uncached],
    ];
    segments.forEach(([cls, count]) => {
      if (count <= 0) return;
      const seg = el("div", cls);
      seg.style.width = ((count / total) * 100).toFixed(2) + "%";
      track.appendChild(seg);
    });

    row.append(labelRow, track);
    els.cacheBars.appendChild(row);
  });

  if (reachedCount === 0) {
    els.cacheSummary.textContent = "Step 0 is cold. Advance the timeline to watch Builders 1–4 warm the shared prefix.";
  } else {
    const share = Math.round((warmReads / Math.max(1, totalInputs)) * 100);
    els.cacheSummary.textContent =
      reachedCount +
      " of " +
      cacheBuilders.length +
      " builders active at this step · " +
      share +
      "% cumulative tokens served from cache read.";
  }
}

function setHandoffMode(mode) {
  state.handoffMode = mode === "armC" ? "armC" : "armD";
  const comparison = data.handoffComparison || {};
  const item = comparison[state.handoffMode];
  if (!item) return;

  els.handoffTitle.textContent = item.title;
  els.handoffDelta.textContent = item.deltaLabel || "";
  els.handoffDelta.className =
    state.handoffMode === "armD"
      ? "pp-pill pp-pill-teal"
      : "pp-pill pp-pill-rose";
  els.hoTokens.textContent = Number(item.tokens).toLocaleString();
  els.hoBytes.textContent = Number(item.bytes).toLocaleString();
  els.hoCache.textContent = Number(item.cacheReusePct) + "%";

  const flags = Number(item.ambiguityFlags) || 0;
  els.hoAmbiguity.textContent =
    flags === 0
      ? "Ambiguity flags: 0 (exact boundary condition explicit)"
      : "Ambiguity flags: " + flags + " (equal-timestamp rule left unspecified)";
  els.hoExcerpt.textContent = item.excerpt;

  const isC = state.handoffMode === "armC";
  els.toggleC.classList.toggle("active", isC);
  els.toggleC.setAttribute("aria-selected", String(isC));
  els.toggleD.classList.toggle("active", !isC);
  els.toggleD.setAttribute("aria-selected", String(!isC));
}

function setFieldNoteFilter(mode) {
  const valid = mode === "finding" || mode === "calibration" ? mode : "all";
  state.fieldNoteFilter = valid;

  if (els.fnGrid) {
    els.fnGrid.classList.toggle("pp-fn-single", valid !== "all");
    const cards = els.fnGrid.querySelectorAll("[data-fn-kind]");
    cards.forEach((card) => {
      const kind = card.getAttribute("data-fn-kind");
      card.hidden = valid !== "all" && kind !== valid;
    });
  }

  const tabs = [
    [els.fnFilterAll, "all"],
    [els.fnFilterFinding, "finding"],
    [els.fnFilterCalibration, "calibration"],
  ];
  tabs.forEach(([tab, key]) => {
    if (!tab) return;
    const active = valid === key;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

function renderCitationStatic() {
  const cit = data.verifierCitation;
  if (!cit) return;

  els.citBadge.textContent = cit.badge;
  els.citSeverity.textContent = cit.severity;
  els.citSummary.textContent = cit.summary;
  els.citLoc.textContent =
    cit.moduleLabel + " · " + cit.lineRange + " · " + cit.verifierFamily;
  els.citRationale.textContent = cit.rationale;
  els.citResolution.textContent = "Proposed repair: " + cit.resolution;

  els.citDiff.replaceChildren();
  (cit.diffLines || []).forEach((line) => {
    const kind =
      line.kind === "del" ? "del" : line.kind === "add" ? "add" : "ctx";
    const row = el("div", "pp-diff-line " + kind);
    row.appendChild(el("span", "pp-ln", String(line.num)));
    row.appendChild(el("span", "pp-code", line.text));
    els.citDiff.appendChild(row);
  });
}

function syncCitationCard(hasCitationAtStep) {
  els.citationCard.classList.toggle("highlighted", Boolean(hasCitationAtStep));
  els.citationCard.classList.toggle("open", state.citationOpen);
  els.citationCard.setAttribute("aria-expanded", String(state.citationOpen));
  els.citToggleHint.textContent = state.citationOpen
    ? "Hide diff & rationale ↑"
    : "Show diff & rationale ↓";
}

function renderStep(nextIndex) {
  if (events.length === 0) return;

  const clamped = Math.max(0, Math.min(events.length - 1, nextIndex));
  const prevEvent = events[Math.max(0, clamped - 1)];
  state.index = clamped;
  const ev = events[clamped];

  els.scrubber.value = String(clamped);
  els.stepCounter.textContent = "Step " + (clamped + 1) + " / " + events.length;
  els.btnPrev.disabled = clamped === 0;
  els.btnNext.disabled = clamped === events.length - 1;

  const targetCents = Math.round(Number(ev.usdCumulative) * 100);
  const prevCents = clamped === 0 ? 0 : Math.round(Number(prevEvent.usdCumulative) * 100);
  const stepDelta = Math.max(0, targetCents - prevCents);
  setCostDisplay(targetCents);

  const pct = Math.min(100, Math.round((Number(ev.usdCumulative) / budgetCapUsd) * 100));
  els.budgetBarWrap.setAttribute("aria-valuenow", String(pct));
  els.budgetBarFill.style.width = pct + "%";
  els.budgetBarFill.classList.toggle("near-cap", pct >= 70 && pct < 100);
  els.budgetBarFill.classList.toggle("over-cap", pct >= 100);
  els.budgetPct.textContent = pct + "% of cap";
  els.centDelta.textContent = "step +" + formatUsdFromCents(stepDelta);

  els.timeElapsed.textContent = "t = " + ev.tSec + "s";
  els.cacheBadge.textContent =
    "cache: " +
    ev.cacheEvent +
    " · in " +
    Number(ev.tokensIn).toLocaleString() +
    " / out " +
    Number(ev.tokensOut).toLocaleString();
  els.eventActor.textContent = ev.actor + " (Arm " + ev.arm + ")";
  els.eventPhase.textContent = ev.phase;
  els.eventSummary.textContent = ev.summary;

  renderTicks();
  renderArms(ev.arm);
  renderCacheBars(clamped);

  if (ev.hasCitation && !state.userToggledCitation) {
    state.citationOpen = true;
  }
  syncCitationCard(ev.hasCitation);
}

function stopPlay() {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  state.playing = false;
  els.btnPlay.textContent = "Play";
  els.btnPlay.setAttribute("aria-pressed", "false");
}

function togglePlay() {
  if (state.playing) {
    stopPlay();
    return;
  }
  if (state.index >= events.length - 1) {
    state.index = 0;
    renderStep(0);
  }
  state.playing = true;
  els.btnPlay.textContent = "Pause";
  els.btnPlay.setAttribute("aria-pressed", "true");
  state.timerId = window.setInterval(() => {
    if (state.index >= events.length - 1) {
      stopPlay();
      return;
    }
    renderStep(state.index + 1);
  }, 1350);
}

async function copyBibtex() {
  const text = (els.bibText.textContent || "").trim();
  const original = els.btnCopyBib.textContent;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    els.btnCopyBib.textContent = "Copied";
  } catch {
    els.btnCopyBib.textContent = "Select & copy";
  }
  window.setTimeout(() => {
    els.btnCopyBib.textContent = original;
  }, 1600);
}

function init() {
  if (data.title) els.title.textContent = data.title;
  if (data.subtitle) els.subtitle.textContent = data.subtitle;
  els.capMeta.textContent = "$" + budgetCapUsd.toFixed(2);
  els.scrubber.max = String(Math.max(0, events.length - 1));

  els.btnPrev.addEventListener("click", () => {
    stopPlay();
    renderStep(state.index - 1);
  });
  els.btnNext.addEventListener("click", () => {
    stopPlay();
    renderStep(state.index + 1);
  });
  els.btnReset.addEventListener("click", () => {
    stopPlay();
    state.userToggledCitation = false;
    state.citationOpen = false;
    renderStep(0);
  });
  els.btnPlay.addEventListener("click", togglePlay);
  els.scrubber.addEventListener("input", () => {
    stopPlay();
    renderStep(Number(els.scrubber.value));
  });
  els.toggleC.addEventListener("click", () => setHandoffMode("armC"));
  els.toggleD.addEventListener("click", () => setHandoffMode("armD"));
  els.citationCard.addEventListener("click", () => {
    state.userToggledCitation = true;
    state.citationOpen = !state.citationOpen;
    const ev = events[state.index];
    syncCitationCard(ev ? ev.hasCitation : false);
  });
  els.btnCopyBib.addEventListener("click", copyBibtex);

  if (els.fnFilterAll) {
    els.fnFilterAll.addEventListener("click", () => setFieldNoteFilter("all"));
  }
  if (els.fnFilterFinding) {
    els.fnFilterFinding.addEventListener("click", () => setFieldNoteFilter("finding"));
  }
  if (els.fnFilterCalibration) {
    els.fnFilterCalibration.addEventListener("click", () => setFieldNoteFilter("calibration"));
  }

  document.addEventListener("keydown", (event) => {
    const tag = event.target && event.target.tagName ? event.target.tagName : "";
    if (event.key === "ArrowRight") {
      if (tag === "INPUT") return;
      stopPlay();
      renderStep(state.index + 1);
    } else if (event.key === "ArrowLeft") {
      if (tag === "INPUT") return;
      stopPlay();
      renderStep(state.index - 1);
    } else if (event.key === " ") {
      if (tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "SUMMARY") return;
      event.preventDefault();
      togglePlay();
    }
  });

  renderCitationStatic();
  setHandoffMode("armD");
  setFieldNoteFilter("all");
  renderStep(0);
}

init();
