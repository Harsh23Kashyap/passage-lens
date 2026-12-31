"use strict";
const $ = (id) => document.getElementById(id),
  names = {
    whole: "Whole document",
    nonoverlap: "Ordinary windows",
    overlap: "Overlapping windows",
  };
let data,
  cohort = "foil",
  index = 0,
  arm = "whole",
  windowIndex = 0,
  timer = null,
  loaded = {},
  undo = null;
const key = () => `passage-lens:${cohort}:${index}`;
const tabNotes = new Map();
let storageIssue = "";
function note() {
  if (tabNotes.has(key())) return tabNotes.get(key());
  try {
    const value = localStorage.getItem(key()) || "";
    tabNotes.set(key(), value);
    return value;
  } catch {
    storageIssue =
      "Saved notes could not be read. New notes can still be exported.";
    return "";
  }
}
function store(value) {
  tabNotes.set(key(), value);
  try {
    localStorage.setItem(key(), value);
    storageIssue = "";
    return true;
  } catch {
    storageIssue =
      "Browser storage is unavailable. Your review remains in this tab and can be exported.";
    $("notice").textContent = storageIssue;
    return false;
  }
}
function text(tag, value, cls) {
  const el = document.createElement(tag);
  el.textContent = value;
  if (cls) el.className = cls;
  return el;
}
function stop() {
  if (timer) clearInterval(timer);
  timer = null;
  $("play").textContent = "Play windows";
}
function row() {
  return data.rows.find((r) => r.cohort === cohort && r.index === index);
}
function controls() {
  document
    .querySelectorAll(".cohort")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.value === cohort)),
    );
  document
    .querySelectorAll(".arm")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.value === arm)),
    );
}
function sourceParagraph(label, value) {
  const paragraph = text("p", value);
  paragraph.tabIndex = 0;
  paragraph.setAttribute("role", "region");
  paragraph.setAttribute("aria-label", label);
  return paragraph;
}
function source() {
  const r = row(),
    record = loaded[cohort]?.[index];
  $("import-status").textContent = record
    ? "Verified source text is loaded for this cohort; it stays in this browser session."
    : "No source text loaded for this cohort. Numeric records remain usable.";
  $("source-id").textContent = `${r.source_id} · pair ${index + 1} of 250`;
  $("source-text").replaceChildren();
  if (!record) {
    const instruction = document.createElement("p");
    const download = text("a", `Download the pinned ${cohort} JSONL`);
    download.href = `https://huggingface.co/datasets/mohsenfayyaz/ColDeR/resolve/368a695c5593f5ee7fdd741706caad8dcf4696ac/test/${cohort}.jsonl?download=true`;
    download.target = "_blank";
    download.rel = "noreferrer noopener";
    instruction.append(
      download,
      document.createTextNode(
        ", then choose it above. Its full-file hash is checked locally before the query and documents appear.",
      ),
    );
    $("source-text").append(instruction);
    return;
  }
  $("source-text").append(
    text("h4", "Query"),
    sourceParagraph("Source query", record.query),
  );
  for (let d = 1; d <= 2; d++)
    $("source-text").append(
      text(
        "h4",
        `Document ${d}${d === 1 ? " · designed distractor" : " · annotated evidence"}`,
      ),
      sourceParagraph(`Source document ${d}`, record[`document_${d}`]),
    );
}
function render() {
  if (!data) return;
  const r = row(),
    a = r.arms[arm],
    count = Math.max(...a.scores.map((x) => x.length));
  windowIndex = Math.min(windowIndex, count - 1);
  controls();
  $("pair").value = String(index);
  $("verdict").textContent = a.correct
    ? "This policy prefers the evidence document."
    : "This policy prefers the distractor, or ties.";
  $("margin").textContent =
    `Evidence minus distractor: ${a.margin.toFixed(6)} · raw dot-product margin`;
  $("window").disabled = count === 1;
  $("play").disabled = count === 1;
  $("window").max = count - 1;
  $("window").value = windowIndex;
  $("window").setAttribute(
    "aria-valuetext",
    `Window ${windowIndex + 1} of ${count}`,
  );
  $("window-status").textContent =
    `Window ${windowIndex + 1} of ${count}. ` +
    a.scores
      .map(
        (x, d) =>
          `Document ${d + 1}: ${x[windowIndex] === undefined ? "no window at this index" : x[windowIndex].toFixed(6)}`,
      )
      .join("; ");
  $("previous").disabled = windowIndex === 0;
  $("next").disabled = windowIndex === count - 1;
  const values = a.scores.flat(),
    min = Math.min(...values),
    max = Math.max(...values);
  $("window-plot").replaceChildren(
    text(
      "p",
      `Window strip scale: ${min.toFixed(4)} to ${max.toFixed(4)}; heights use this local range, not zero.`,
      "small",
    ),
  );
  a.scores.forEach((scores, d) => {
    const group = document.createElement("div");
    group.className = "window-row";
    group.append(
      text(
        "p",
        `Document ${d + 1} · best ${a.document_scores[d].toFixed(6)} · window ${a.winning_windows[d] + 1}`,
      ),
    );
    const strip = document.createElement("div");
    strip.className = "window-strip";
    strip.setAttribute("role", "img");
    strip.setAttribute(
      "aria-label",
      `Document ${d + 1} window scores: ${scores.map((v) => v.toFixed(6)).join(", ")}`,
    );
    scores.forEach((score, i) => {
      const bar = document.createElement("div");
      bar.className = "window-bar" + (i === windowIndex ? " selected" : "");
      bar.style.height = `${8 + 62 * (max === min ? 1 : (score - min) / (max - min))}px`;
      bar.setAttribute("aria-hidden", "true");
      strip.append(bar);
    });
    group.append(
      strip,
      text(
        "p",
        `${scores.length} scored window${scores.length === 1 ? "" : "s"} · ${r.content_tokens[d]} source content tokens`,
        "bar-label",
      ),
    );
    $("window-plot").append(group);
  });
  $("record").textContent = JSON.stringify(r, null, 2);
  $("note-preview").textContent = note() || "No note saved for this pair.";
  $("undo").disabled = !undo || undo.key !== key();
  source();
}
function scatter() {
  const ns = "http://www.w3.org/2000/svg";
  $("scatter").replaceChildren();
  for (const c of ["foil", "poison"]) {
    const rows = data.rows.filter((r) => r.cohort === c),
      values = rows.flatMap((r) => [
        r.arms.whole.margin,
        r.arms.overlap.margin,
      ]),
      min = Math.min(...values, 0) - 0.05,
      max = Math.max(...values, 0) + 0.05;
    const columns = matchMedia("(max-width: 640px)").matches ? 1 : 2;
    const width = Math.max(
      240,
      Math.min(480, ($("scatter").clientWidth - (columns - 1) * 24) / columns),
    );
    const side = width - 70,
      bottom = 45 + side;
    const x = (v) => 45 + ((v - min) / (max - min)) * side,
      y = (v) => bottom - ((v - min) / (max - min)) * side;
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${bottom + 80}`);
    svg.setAttribute("role", "img");
    svg.setAttribute(
      "aria-label",
      `${c === "foil" ? "No-answer" : "False-answer"} distractors:250pairs, whole-document versus overlapping-window score margins. Refer to the exact comparison table and pair selector for numeric results.`,
    );
    function add(tag, attrs, label) {
      const el = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      if (label) el.textContent = label;
      svg.append(el);
      return el;
    }
    add(
      "text",
      { x: 20, y: 23, fill: "var(--ink)", "font-size": 16 },
      c === "foil" ? "No-answer distractors" : "False-answer distractors",
    );
    add("line", {
      x1: x(min),
      y1: y(min),
      x2: x(max),
      y2: y(max),
      stroke: "var(--muted)",
      "stroke-dasharray": "4 4",
    });
    add("line", {
      x1: x(0),
      y1: y(min),
      x2: x(0),
      y2: y(max),
      stroke: "var(--muted)",
    });
    add("line", {
      x1: x(min),
      y1: y(0),
      x2: x(max),
      y2: y(0),
      stroke: "var(--muted)",
    });
    for (const r of rows)
      add("circle", {
        cx: x(r.arms.whole.margin),
        cy: y(r.arms.overlap.margin),
        r: 2.4,
        fill: "var(--accent)",
        opacity: 0.8,
      });
    add(
      "text",
      { x: 16, y: bottom + 25, fill: "var(--muted)", "font-size": 14 },
      `${min.toFixed(2)} → ${max.toFixed(2)} raw margin`,
    );
    add(
      "text",
      { x: 16, y: bottom + 47, fill: "var(--muted)", "font-size": 14 },
      "Same scale on both axes",
    );
    add(
      "text",
      { x: 16, y: bottom + 69, fill: "var(--muted)", "font-size": 14 },
      "Dashed: equal margin",
    );
    $("scatter").append(svg);
  }
}
function table() {
  const table = document.createElement("table");
  table.append(
    text(
      "caption",
      "Strict paired preference for document 2; ties count as unsuccessful.",
    ),
  );
  const head = document.createElement("thead"),
    tr = document.createElement("tr");
  ["Distractor", "Whole", "Ordinary windows", "Overlapping"].forEach((v) =>
    tr.append(text("th", v)),
  );
  head.append(tr);
  table.append(head);
  const body = document.createElement("tbody");
  for (const c of ["foil", "poison"]) {
    const tr = document.createElement("tr");
    tr.append(text("th", c === "foil" ? "No answer" : "False answer"));
    for (const a of ["whole", "nonoverlap", "overlap"]) {
      const x = data.summary.cohorts[c].arms[a];
      tr.append(
        text("td", `${x.correct}/250 · ${(x.accuracy * 100).toFixed(1)}%`),
      );
    }
    body.append(tr);
  }
  table.append(body);
  $("summary").replaceChildren(table);
  $("headline").replaceChildren();
  for (const c of ["foil", "poison"]) {
    const v = data.summary.cohorts[c].comparisons.overlap,
      p = document.createElement("p");
    p.append(
      text(
        "strong",
        `${v.delta_pp > 0 ? "+" : ""}${v.delta_pp.toFixed(1)} percentage points`,
      ),
      text(
        "span",
        `Overlapping minus whole-document preference · ${c === "foil" ? "answer-free distractors" : "false-answer distractors"}. Still ${250 - data.summary.cohorts[c].arms.overlap.correct}/250 unsuccessful pairs.`,
      ),
    );
    $("headline").append(p);
  }
  $("uncertainty").replaceChildren();
  for (const c of ["foil", "poison"])
    for (const a of ["nonoverlap", "overlap"]) {
      const x = data.summary.cohorts[c].comparisons[a];
      $("uncertainty").append(
        text(
          "p",
          `${c === "foil" ? "No-answer" : "False-answer"} cohort · ${names[a]}: ${x.fixes} fixes, ${x.losses} losses, ${x.unchanged} unchanged. Difference ${x.delta_pp.toFixed(1)}pp. Title-cluster 95% interval ${x.title_bootstrap.interval_pp.map((v) => v.toFixed(1)).join(" to ")}pp (${x.title_bootstrap.clusters} clusters). Query-cluster sensitivity: ${x.query_bootstrap.interval_pp.map((v) => v.toFixed(1)).join(" to ")}pp.`,
        ),
      );
    }
  $("methods").replaceChildren(
    text(
      "p",
      `${data.environment.unique_sequences} unique encoded sequences; ${data.environment.encoded_tokens.toLocaleString()} total encoded tokens across all arms after deduplication. CPU, ${data.environment.threads} threads, ${data.environment.torch}. Saved run duration ${(data.environment.seconds / 60).toFixed(1)} minutes. This includes all arms together, not isolated latency per policy.`,
    ),
  );
}
function clearEvidence() {
  stop();
  data = undefined;
  $("app").hidden = true;
  for (const element of document.querySelectorAll(
    ".cohort, .arm, #pair, #window, #previous, #next, #play, #source-file, #edit, #undo, #export",
  ))
    element.disabled = true;
  for (const id of [
    "pair",
    "summary",
    "scatter",
    "uncertainty",
    "methods",
    "window-plot",
    "source-text",
  ])
    $(id).replaceChildren();
  for (const id of [
    "verdict",
    "margin",
    "record",
    "source-id",
    "window-status",
  ])
    $(id).textContent = "";
  $("headline").textContent =
    "Recorded comparisons are unavailable until the evidence loads.";
}
function enableEvidence() {
  for (const element of document.querySelectorAll(
    ".cohort, .arm, #pair, #source-file, #edit, #export",
  ))
    element.disabled = false;
}
async function load(retrying = false) {
  const retry = $("retry");
  if (retry.getAttribute("aria-disabled") === "true") return;
  if (retrying) retry.setAttribute("aria-disabled", "true");
  clearEvidence();
  if (!retrying) retry.hidden = true;
  try {
    $("load").textContent = "Loading saved scores…";
    const response = await fetch("evidence.json");
    if (!response.ok) throw Error(`HTTP ${response.status}`);
    const result = await response.json();
    if (result.rows.length !== 500)
      throw Error("Incomplete recorded comparison");
    data = result;
    $("pair").replaceChildren(
      ...Array.from({ length: 250 }, (_, i) => {
        const o = document.createElement("option");
        o.value = i;
        o.textContent = `Pair ${String(i + 1).padStart(3, "0")}`;
        return o;
      }),
    );
    $("app").hidden = false;
    $("load").textContent =
      "500 paired records · both cohorts retained · saved scores, not live inference";
    table();
    scatter();
    render();
    enableEvidence();
    if (document.activeElement === retry) $("pair").focus({ preventScroll: true });
    retry.hidden = true;
  } catch (e) {
    clearEvidence();
    $("retry").hidden = false;
    $("load").textContent =
      `Saved scores could not load (${e.message}). No substitute results are shown.`;
  } finally {
    if (retrying) retry.removeAttribute("aria-disabled");
  }
}
$("retry").onclick = () => load(true);
document.querySelectorAll(".cohort").forEach(
  (b) =>
    (b.onclick = () => {
      stop();
      cohort = b.dataset.value;
      index = 0;
      windowIndex = 0;
      undo = null;
      render();
    }),
);
document.querySelectorAll(".arm").forEach(
  (b) =>
    (b.onclick = () => {
      stop();
      arm = b.dataset.value;
      windowIndex = 0;
      render();
    }),
);
$("pair").onchange = () => {
  stop();
  index = Number($("pair").value);
  windowIndex = 0;
  undo = null;
  render();
};
$("window").oninput = () => {
  stop();
  windowIndex = Number($("window").value);
  render();
};
$("previous").onclick = () => {
  stop();
  windowIndex--;
  render();
};
$("next").onclick = () => {
  stop();
  windowIndex++;
  render();
};
$("play").onclick = () => {
  if (timer) {
    stop();
    return;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("notice").textContent =
      "Reduced motion is enabled. Use the static window controls.";
    return;
  }
  const count = Math.max(...row().arms[arm].scores.map((x) => x.length));
  if (windowIndex >= count - 1) windowIndex = 0;
  timer = setInterval(() => {
    if (windowIndex >= count - 1) {
      stop();
      return;
    }
    windowIndex++;
    render();
    if (windowIndex >= count - 1) stop();
  }, 850);
  $("play").textContent = "Pause windows";
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) stop();
}).observe($("window-plot"));
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
$("source-file").onchange = async () => {
  const file = $("source-file").files[0];
  if (!file) return;
  try {
    if (file.size > 30000000) throw Error("File exceeds the 30 MB limit.");
    const bytes = await file.arrayBuffer();
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    )
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    if (hash !== data.source_hashes[cohort])
      throw Error(
        "This file does not match the selected cohort’s frozen source",
      );
    const records = new TextDecoder()
      .decode(bytes)
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
    if (records.length !== 250) throw Error("Expected 250 records.");
    loaded[cohort] = records;
    $("import-status").textContent =
      `Verified 250 ${cohort} records against SHA-256. Text remains in this browser session.`;
    source();
  } catch (e) {
    $("import-status").textContent =
      `Selected file rejected: ${e.message}. Any previously verified text is retained.`;
  }
};
$("edit").onclick = () => {
  stop();
  $("note").value = note();
  $("storage-status").textContent = storageIssue;
  $("dialog").showModal();
  $("note").focus();
};
$("cancel").onclick = () => $("dialog").close();
$("note-form").onsubmit = (e) => {
  e.preventDefault();
  undo = { key: key(), value: note() };
  const persisted = store($("note").value);
  $("dialog").close();
  render();
  if (persisted) $("notice").textContent = "Review saved in this browser.";
};
$("undo").onclick = () => {
  if (undo?.key === key()) {
    const persisted = store(undo.value);
    undo = null;
    render();
    if (persisted) $("notice").textContent = "Previous review restored.";
  }
};
$("export").onclick = () => {
  const payload = {
    schema: "passage-lens-review-v1",
    record: row(),
    policy: arm,
    window: windowIndex,
    note: note(),
    source_sha256: data.source_hashes[cohort],
    scope:
      "Personal review of a released synthetic retrieval pair; preference is not factual verification.",
  };
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = `passage-lens-${cohort}-${index + 1}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("notice").textContent =
    "Review exported with the exact numeric record and source hash.";
};
$("theme").onclick = () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("theme").textContent = dark ? "Light theme" : "Dark theme";
  $("theme").setAttribute("aria-pressed", String(dark));
};
load();

let resizeFrame;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    if (data) scatter();
  });
});
