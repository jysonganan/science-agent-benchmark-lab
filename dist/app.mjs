import { buildSpec, cases, defaults, fixture, references, replay, score, stages, validate } from "./benchmark.mjs";

const byId = id => document.getElementById(id);
const esc = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const json = value => JSON.stringify(value, null, 2);
const pre = value => `<pre>${esc(json(value))}</pre>`;
const options = Object.entries(cases).map(([id, example]) => `<option value="${id}">${esc(example.label)}</option>`).join("");

let activeRoute = null;
let exploreId = "microscopy";
let stageIndex = 0;
let strategy = "reference";
let eventIndex = 0;
let designId = "microscopy";
let specFormat = "readable";
let lastSpec = null;

const exploreSelect = byId("explore-example");
const designSelect = byId("design-example");
const stageTabs = byId("stage-tabs");
const stagePanel = byId("stage-panel");
const eventList = byId("replay-steps");
const replayModes = byId("replay-modes");
const form = byId("design-form");
const specContent = byId("spec-content");
const preview = byId("preview-result");

document.querySelectorAll("[data-case-select]").forEach(select => {
  select.innerHTML = options;
});

function updateStage() {
  const stage = stages[stageIndex];
  const example = cases[exploreId];
  stageTabs.querySelectorAll("button").forEach((button, index) => {
    button.setAttribute("aria-selected", index === stageIndex);
    button.tabIndex = index === stageIndex ? 0 : -1;
  });
  stagePanel.setAttribute("aria-labelledby", `stage-${stage.id}`);
  const challenge = fixture(defaults(exploreId));
  const dataDetails = stage.id === "environment" ? `<details><summary>Inspect fixture rows</summary>${pre(challenge.rows)}</details>` : "";
  stagePanel.innerHTML = `
    <div><p class="eyebrow">${esc(stage.label)}</p><h3>${esc(stage.title)}</h3><p>${esc(stage.detail)}</p><p class="definition">${esc(stage.definition)}</p></div>
    <div class="stage-example"><strong>${esc(example.label)}</strong><p>${esc(example.classroom[stage.id])}</p>${dataDetails}</div>`;
}

stageTabs.innerHTML = stages.map((stage, index) => `<button role="tab" type="button" class="stage-tab" id="stage-${stage.id}" data-index="${index}" aria-controls="stage-panel"><span aria-hidden="true">${esc(stage.glyph)}</span>${esc(stage.label)}</button>`).join("");
stageTabs.addEventListener("click", event => {
  const tab = event.target.closest("[data-index]");
  if (!tab) return;
  stageIndex = Number(tab.dataset.index);
  updateStage();
});
stageTabs.addEventListener("keydown", event => {
  const last = stages.length - 1;
  const next = {
    ArrowRight: (stageIndex + 1) % stages.length,
    ArrowLeft: (stageIndex + last) % stages.length,
    Home: 0, End: last,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  stageIndex = next;
  updateStage();
  stageTabs.children[next].focus();
});

function setBadge(element, text, caution = false) {
  element.textContent = text;
  element.classList.toggle("caution", caution);
}

function scoreMarkup(result, threshold) {
  return `<ul class="score-list">${result.criteria.map(check => `<li><strong>${esc(check.label)}</strong><span>${check.earned} / ${check.weight}</span><small>${esc(check.note)}</small></li>`).join("")}</ul>
    <p class="section-note">Pass threshold ${threshold}%${result.gates.length ? ` · Hard fail: ${esc(result.gates.map(gate => gate.replaceAll("_", " ")).join(", "))}` : ""}</p>`;
}

function renderInspectedEvent(trial) {
  const selected = trial.events[eventIndex];
  eventList.querySelectorAll("button").forEach((button, index) => button.setAttribute("aria-pressed", index === eventIndex));
  byId("replay-observation").innerHTML = `<h3>${esc(selected.action)}</h3><p>${esc(selected.detail)}</p>${pre(selected.payload)}<p class="section-note">Tool calls used ${selected.calls_used}</p>`;
}

function updateReplay() {
  const config = defaults(exploreId);
  const trial = replay(config, strategy);
  const result = score(buildSpec(config), trial);
  eventIndex = Math.min(eventIndex, trial.events.length - 1);
  setBadge(byId("replay-verdict"), `${result.pass ? "Pass" : "Fail"} · ${result.total}/100`, !result.pass);
  byId("replay-score").innerHTML = scoreMarkup(result, config.threshold);
  eventList.innerHTML = trial.events.map((event, index) => `<button type="button" class="event" data-index="${index}"><span class="event-code event-index" aria-hidden="true">${event.step}</span><span>${esc(event.action)}</span><span class="event-code">${esc(event.kind)}</span></button>`).join("");
  renderInspectedEvent(trial);
}
eventList.addEventListener("click", event => {
  const button = event.target.closest("[data-index]");
  if (!button) return;
  eventIndex = Number(button.dataset.index);
  renderInspectedEvent(replay(defaults(exploreId), strategy));
});
replayModes.addEventListener("click", event => {
  const button = event.target.closest("[data-strategy]");
  if (!button) return;
  strategy = button.dataset.strategy;
  replayModes.querySelectorAll("button").forEach(choice => choice.setAttribute("aria-pressed", choice === button));
  eventIndex = 0;
  updateReplay();
});
exploreSelect.addEventListener("change", () => {
  exploreId = exploreSelect.value;
  eventIndex = 0;
  updateStage();
  updateReplay();
});
byId("load-designer").addEventListener("click", () => {
  location.hash = `designer/${exploreId}`;
});

function readConfig() {
  return {
    id: designId,
    title: byId("task-title").value,
    variant: byId("variant").value,
    context: byId("task-context").value,
    tools: [...form.querySelectorAll('input[type="checkbox"]:checked')].map(input => input.value),
    budget: byId("budget").valueAsNumber,
    threshold: byId("threshold").valueAsNumber,
    profile: byId("profile").value,
  };
}

function readableSpec(spec) {
  const task = spec.agent_task;
  const grader = spec.evaluator;
  const overview = [
    ["Title", spec.title],
    ["Prompt", [task.prompt, task.additional_context].filter(Boolean).join("\n\n")],
    ["Environment", `${task.fixture.id} · Read-only · Fresh fixture per trial`],
    ["Tools & budget", `${task.tools.map(tool => tool.name).join(", ") || "None"} · ${task.max_tool_calls} calls`],
    ["Artifact", task.artifact.description],
    ["Rubric", `${grader.scoring_profile}. ${grader.checks.map(check => `${check.label} ${check.weight}`).join(" · ")}. Pass at ${grader.pass_threshold_percent}% and clear every hard gate.`],
    ["Hard gates", grader.hard_fail.map(gate => gate.replaceAll("_", " ")).join(", ")],
  ];
  return `<dl class="spec-list">${overview.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
    <details><summary>Read grader rules and answer key</summary><ul class="score-list">${grader.checks.map(check => `<li><strong>${esc(check.label)}</strong><span>${check.weight} pts</span><small>${esc(check.rule)}</small></li>`).join("")}</ul>${pre(grader.expected)}</details>
    <details><summary>Inspect fixture rows</summary>${pre(task.fixture.rows)}</details>`;
}

function updateSpec() {
  const config = readConfig();
  const errors = validate(config);
  byId("fixture-hint").textContent = fixture(config).description;
  byId("spec-issues").innerHTML = errors.map(error => `<p class="spec-issue">${esc(error)}</p>`).join("");
  const ready = errors.length === 0;
  setBadge(byId("spec-status"), ready ? "Ready to replay" : "Needs input", !ready);
  byId("export-spec").disabled = !ready;
  byId("run-preview").disabled = !ready;
  byId("spec-readable").setAttribute("aria-pressed", specFormat === "readable");
  byId("spec-json").setAttribute("aria-pressed", specFormat === "json");
  lastSpec = ready ? buildSpec(config) : null;
  specContent.innerHTML = ready ? specFormat === "json" ? pre(lastSpec) : readableSpec(lastSpec)
    : '<p class="section-note">Resolve the configuration issues to generate the specification.</p>';
}

function clearPreview() {
  preview.textContent = "Select a run and score it to see which checks pass.";
}

function resetDesign(id) {
  designId = id;
  const config = defaults(id);
  designSelect.value = id;
  byId("task-title").value = config.title;
  byId("variant").value = config.variant;
  byId("task-context").value = config.context;
  byId("budget").value = config.budget;
  byId("threshold").value = config.threshold;
  byId("profile").value = config.profile;
  byId("tool-fields").innerHTML = config.tools.map((tool, index) => `<label class="check-label"><input type="checkbox" value="${esc(tool)}" checked><span>${esc(tool)}<small>${index === 0 ? "Required fixture reader" : "Optional schema inspection"}</small></span></label>`).join("");
  byId("preview-strategy").value = "reference";
  updateSpec();
  clearPreview();
}

form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("input", event => {
  if (event.target === designSelect) {
    resetDesign(designSelect.value);
    return;
  }
  updateSpec();
  clearPreview();
});
byId("reset").addEventListener("click", () => resetDesign(designId));
byId("preview-strategy").addEventListener("change", clearPreview);
byId("spec-readable").addEventListener("click", () => {
  specFormat = "readable";
  updateSpec();
});
byId("spec-json").addEventListener("click", () => {
  specFormat = "json";
  updateSpec();
});
byId("export-spec").addEventListener("click", () => {
  if (!lastSpec) return;
  const url = URL.createObjectURL(new Blob([json(lastSpec) + "\n"], { type: "application/json" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${designId}-evaluation-spec.json` });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
byId("run-preview").addEventListener("click", () => {
  if (!lastSpec) return;
  const config = readConfig();
  const trial = replay(config, byId("preview-strategy").value);
  const result = score(lastSpec, trial);
  preview.innerHTML = `<div class="control-row"><h3>${result.pass ? "Trial passed" : "Trial failed"}</h3><span class="badge${result.pass ? "" : " caution"}">${result.total}/100 · ${trial.calls} tool calls</span></div>
    ${scoreMarkup(result, config.threshold)}<details class="score-details"><summary>Inspect trajectory and artifact</summary>${pre(trial.events)}</details>`;
});

byId("health-examples").innerHTML = ["evidence", "ehr"].map(id => {
  const example = cases[id];
  return `<article class="card health-card"><p class="eyebrow">${esc(example.domain)}</p><h3>${esc(example.label)}</h3><p>${esc(example.prompt)}</p><p><strong>Challenge fixture.</strong> ${esc(example.variants.challenge.description)}</p><p><strong>Grading.</strong> ${esc(example.classroom.scoring)}</p><a class="button outline" href="#designer/${id}">Design this task</a></article>`;
}).join("");
byId("references").innerHTML = references.map(reference => `<article class="card reference-card"><p class="eyebrow">${esc(reference.kind)}</p><h3>${esc(reference.name)}</h3><p>${esc(reference.text)}</p><a href="${esc(reference.url)}" target="_blank" rel="noopener noreferrer">Open ${esc(reference.name)}</a></article>`).join("");

function updateRoute() {
  const [rawRoute, detail] = location.hash.slice(1).split("/");
  const route = ["anatomy", "designer", "health"].includes(rawRoute) ? rawRoute : "anatomy";
  if (route === "designer" && Object.hasOwn(cases, detail) && detail !== designId) resetDesign(detail);
  for (const view of document.querySelectorAll(".view")) view.hidden = view.id !== `view-${route}`;
  for (const link of document.querySelectorAll("[data-route]")) {
    if (link.dataset.route === route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (route === "health" && detail === "references") {
    byId("references-title").scrollIntoView();
  } else if (activeRoute !== null) {
    window.scrollTo(0, 0);
    byId("main").focus({ preventScroll: true });
  }
  activeRoute = route;
}
document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  byId("main").focus();
});
window.addEventListener("hashchange", updateRoute);

updateStage();
updateReplay();
resetDesign(designId);
updateRoute();
