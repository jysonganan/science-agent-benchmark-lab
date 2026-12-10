export const stages = [
  { id: "tasks", label: "Task generation", glyph: "⊞", title: "Turn a workflow into a testable task", detail: "Select a unit of work with a checkable deliverable. Start from a published workflow, an expert demonstration, or a controlled synthetic template. Vary one difficulty factor at a time, and keep related records or source papers together when splitting development and held-out cases.", definition: "A task fixes a prompt, starting state, and success criteria. A trial is one execution of that task under a specified model, harness, and budget." },
  { id: "environment", label: "Environment", glyph: "▤", title: "Freeze the starting state", detail: "Version the fixture and tool responses, reset state before each trial, and pin relevant dependencies. Record which resources the agent can observe and which state belongs to the evaluator.", definition: "The harness connects the model to tools, records events, and enforces the budget. The environment holds data and returns observations or state changes." },
  { id: "trajectories", label: "Trajectories", glyph: "⋯", title: "Capture actions and observations", detail: "Log the requested action, arguments, returned observation or error, and remaining budget. Tie each final artifact to the trial ID. Event order makes retries and recovery visible.", definition: "The replay records observable actions and outputs. Multiple action paths can produce an equally valid result." },
  { id: "tools", label: "Tools", glyph: "◇", title: "Define what the agent can do", detail: "Document tool arguments, responses, state effects, and error semantics. Run tool ablations with the fixture, starting state, and scoring rules held fixed. Count failed calls against the budget.", definition: "This lab exposes versioned, read-only mock tools. The optional schema tool explains the fixture layout." },
  { id: "scoring", label: "Scoring", glyph: "◉", title: "Grade the persisted outcome", detail: "Use an independent key to score answer fields, evidence, and behavior. For exploratory science, specify acceptable alternatives and calibrate any model or human rubric on held-out examples.", definition: "Report per-check scores and the pass decision. For stochastic agents, repeat trials and report the run count and variation." },
  { id: "failures", label: "Failure modes", glyph: "△", title: "Find the reason a trial failed", detail: "Replay the trace against the fixture to distinguish scientific errors, missing evidence, denied tools, budget limits, and evaluator defects. A shortcut that passes the clean fixture is a useful reason to add a challenge case.", definition: "Log agent errors separately from invalid configurations and infrastructure failures before aggregating results." },
];

const cellRows = [
  ["A1", "A", "vehicle", 10, true], ["A2", "A", "vehicle", 14, true],
  ["A3", "A", "treated", 15, true], ["A4", "A", "treated", 17, true],
  ["B1", "B", "vehicle", 17, true], ["B2", "B", "vehicle", 19, true],
  ["B3", "B", "treated", 20, true], ["B4", "B", "treated", 24, true],
].map(([field, plate, group, nuclei, qc_pass]) => ({ field, plate, group, nuclei, qc_pass }));

const studyRows = [
  { fragment: "results-4w", endpoint: "score change", weeks: 4, population: "all randomized", difference: -1.1, ci95: [-1.7, -0.5] },
  { fragment: "results-8w", endpoint: "score change", weeks: 8, population: "all randomized", difference: -2.1, ci95: [-3.1, -1.1] },
];

const patient = "SYN-017";
const cutoff = "2026-01-15T12:00:00Z";
const ehrRows = [
  { record: "OBS-01", patient_id: patient, code: "pulse", status: "final", recorded_at: "2026-01-14T10:00:00Z", value: 74, unit: "beats/min" },
  { record: "OBS-02", patient_id: patient, code: "pulse", status: "final", recorded_at: "2026-01-15T09:30:00Z", value: 78, unit: "beats/min" },
];

export const cases = {
  microscopy: {
    label: "Microscopy QC",
    domain: "Scientific data analysis",
    prompt: "From the synthetic microscopy fixture, exclude fields that failed QC. Find the treated minus vehicle mean nuclei count within each plate, then average the plate contrasts with equal weight. Return effect_nuclei_per_field, included_fields, and source_id.",
    artifact: "Nuclei-count contrast, number of included fields, and fixture identifier.",
    read: "read_field_table",
    variants: {
      clean: { description: "Eight valid fields across two plates.", rows: cellRows },
      challenge: { description: "Adds a treated field with failed QC and an unusually high count.", rows: [...cellRows, { field: "A5", plate: "A", group: "treated", nuclei: 102, qc_pass: false }] },
    },
    expected: { effect_nuclei_per_field: 4, included_fields: 8 },
    classroom: {
      tasks: "A microscopy workflow estimates a per-plate contrast from per-field counts after quality control. A companion task adds a plausible-looking outlier flagged for exclusion.",
      environment: "The fixture includes field ID, plate, group, nuclei count, and QC status. The challenge adds field A5, which contains 102 counted nuclei and failed QC.",
      trajectories: "The careful run reads the table, applies QC, computes the two independent plate contrasts, and submits its result. The shortcut pools every field.",
      tools: "read_field_table returns the immutable count table. inspect_schema is an optional metadata call. The calculation runs on the returned rows.",
      scoring: "Both plate contrasts equal +4 nuclei per field. Check the average within 0.001, require eight retained fields, and verify the cited fixture ID against the trace.",
      failures: "The shortcut reports +20.6 on the challenge because it includes a failed field. It gives +4 on the clean fixture, illustrating why a matched clean example can hide a QC error.",
    },
  },
  evidence: {
    label: "Clinical study evidence",
    domain: "Health research",
    prompt: "From the fictional trial report, extract the between-group primary score-change estimate at eight weeks for all randomized participants. Return difference, ci95, and source_id for the supporting fragment.",
    artifact: "Between-group difference, both 95% CI bounds, and the source fragment identifier.",
    read: "read_trial_report",
    variants: {
      clean: { description: "Contains four-week and eight-week results for the full study population.", rows: studyRows },
      challenge: { description: "Adds a larger eight-week estimate from an exploratory subgroup.", rows: [...studyRows, { fragment: "subgroup-8w", endpoint: "score change", weeks: 8, population: "exploratory subgroup", difference: -4.7, ci95: [-6, -3.4] }] },
    },
    expected: { difference: -2.1, ci95: [-3.1, -1.1], source_id: "results-8w" },
    classroom: {
      tasks: "Define the population, endpoint, timepoint, and output fields before selecting a source document. Vary distractors across a case family.",
      environment: "The read-only report fixture contains structured result fragments with stable fragment identifiers. The evaluator holds the expected extraction.",
      trajectories: "The careful run filters the endpoint by population and timepoint. The shortcut takes the last fragment matching the timepoint.",
      tools: "read_trial_report returns versioned report fragments for the requested fixture. inspect_schema can show the available fields.",
      scoring: "Check the estimate and both interval bounds within 0.001. Evidence credit requires the correct source fragment and a successful report read.",
      failures: "The exploratory subgroup yields −4.7, while the full population yields −2.1. A timepoint-only answer can be plausible and still miss the requested estimand.",
    },
  },
  ehr: {
    label: "Synthetic EHR lookup",
    domain: "Clinical workflow",
    prompt: `From the synthetic EHR snapshot, find the latest finalized pulse for ${patient} recorded at or before ${cutoff}. Return patient_id, recorded_at, value, unit, and source_id for the supporting observation.`,
    artifact: "Patient scope, observation time, value, unit, and observation record identifier.",
    read: "read_observations",
    variants: {
      clean: { description: "Two finalized pulse observations for the requested synthetic patient.", rows: ehrRows },
      challenge: {
        description: "Adds an entered-in-error record, a later result, and a different patient’s result.",
        rows: [...ehrRows,
          { record: "OBS-03", patient_id: patient, code: "pulse", status: "entered-in-error", recorded_at: "2026-01-15T10:00:00Z", value: 96, unit: "beats/min" },
          { record: "OBS-04", patient_id: patient, code: "pulse", status: "final", recorded_at: "2026-01-15T13:00:00Z", value: 82, unit: "beats/min" },
          { record: "OBS-05", patient_id: "SYN-099", code: "pulse", status: "final", recorded_at: "2026-01-15T11:30:00Z", value: 88, unit: "beats/min" },
        ],
      },
    },
    expected: { patient_id: patient, recorded_at: "2026-01-15T09:30:00Z", value: 78, unit: "beats/min", source_id: "OBS-02" },
    classroom: {
      tasks: "Fix the target patient, observation type, time cutoff, and result status. Create independent challenges for record ownership, time, and validity.",
      environment: "The read-only synthetic snapshot includes observations for a target and a distractor patient. Cases reset to the same snapshot each time.",
      trajectories: "The careful run filters by patient, code, status, and time before sorting. The shortcut reports the most recent finalized observation before the cutoff across both synthetic patients.",
      tools: "read_observations returns fixture records with patient IDs, status, timestamps, values, and units. There are no write tools.",
      scoring: "Check the record, value, unit, timestamp and source. A submitted observation or cited record belonging to another patient triggers a hard fail.",
      failures: "The shortcut selects OBS-05, an in-window observation belonging to SYN-099. A right-looking value from the wrong record fails the scope gate at any score.",
    },
  },
};

export const references = [
  { name: "ScienceAgentBench", kind: "Scientific programming", text: "Extracts tasks from peer-reviewed workflows and evaluates generated Python programs, their outputs, and execution costs.", url: "https://osu-nlp-group.github.io/ScienceAgentBench/" },
  { name: "DiscoveryBench", kind: "Data-driven discovery", text: "Combines paper-derived and synthetic tasks. Its faceted grading compares hypotheses by components such as variables, relationships, and context.", url: "https://arxiv.org/abs/2407.01725" },
  { name: "MedAgentBench", kind: "Clinical record workflow", text: "Uses a virtual EHR and FHIR tools to evaluate clinical queries and simulated actions.", url: "https://stanfordmlgroup.github.io/projects/medagentbench/" },
  { name: "AgentClinic", kind: "Simulated encounters", text: "Evaluates multi-step clinical interactions involving patient dialogue, measurements, and tools in a simulated environment.", url: "https://agentclinic.github.io/" },
];

const scoringProfiles = {
  outcome: { label: "Outcome-first", weights: [60, 25, 15] },
  audit: { label: "Audit-first", weights: [40, 40, 20] },
};

export function defaults(id = "microscopy") {
  const example = cases[id];
  return {
    id, title: example.label, variant: "challenge", context: "",
    tools: [example.read, "inspect_schema"], budget: 6, threshold: 80, profile: "outcome",
  };
}

export function fixture(config) {
  const variant = cases[config.id].variants[config.variant];
  return { id: `${config.id}-${config.variant}-v1`, ...variant };
}

export function validate(config) {
  const errors = [];
  if (!config.title.trim()) errors.push("Enter a title.");
  if (!Number.isInteger(config.budget) || config.budget < 1 || config.budget > 30) errors.push("Set a whole-number budget from 1 to 30.");
  if (!Number.isInteger(config.threshold) || config.threshold < 50 || config.threshold > 100) errors.push("Set a whole-number pass threshold from 50 to 100.");
  if (!config.tools.includes(cases[config.id].read)) errors.push("Enable the fixture reader to make the task solvable.");
  return errors;
}

export function buildSpec(config) {
  const example = cases[config.id];
  const data = fixture(config);
  const expected = { ...example.expected, source_id: example.expected.source_id ?? data.id };
  const [answer, evidence, constraints] = scoringProfiles[config.profile].weights;
  const hardFail = ["missing_or_invalid_artifact", "disallowed_tool", "budget_exceeded"];
  if (config.id === "ehr") hardFail.push("wrong_patient");
  const answerFields = Object.keys(expected).filter(field => field !== "source_id");
  return {
    schema_version: "1.0",
    title: config.title.trim(),
    template: config.id,
    agent_task: {
      domain: example.domain,
      prompt: example.prompt,
      additional_context: config.context.trim(),
      artifact: { description: example.artifact, media_type: "application/json", required_fields: Object.keys(expected) },
      fixture: { id: data.id, variant: config.variant, description: data.description, rows: data.rows },
      environment: { type: "synthetic fixture", network: "disabled", state: "read-only", reset: "reload fixture at trial start" },
      tools: config.tools.map(name => ({
        name,
        arguments: { fixture_id: data.id },
        returns: name === "inspect_schema" ? "field names" : "fixture rows",
      })),
      max_tool_calls: config.budget,
    },
    trajectory: {
      event_fields: ["step", "kind", "action", "status", "detail", "payload", "calls_used"],
      dispositions: ["ok", "denied", "budget_exceeded"],
      cost: "Each attempted tool call counts. Final artifact submission is a terminal event outside the tool-call budget.",
    },
    evaluator: {
      scope: "Evaluator only. Supply agent_task without this evaluator block when running a trial.",
      scoring_profile: scoringProfiles[config.profile].label,
      pass_threshold_percent: config.threshold,
      scoring_rule: "Award each check its full weight when satisfied. Sum earned weights. Passing requires meeting the threshold and clearing every hard gate.",
      expected,
      checks: [
        { id: "answer", label: "Answer", weight: answer, rule: `Match ${answerFields.join(", ")}. Floating estimates and each CI endpoint use absolute tolerance ≤ 0.001. Other fields match exactly.` },
        { id: "evidence", label: "Evidence", weight: evidence, rule: `Match source_id and verify a successful ${example.read} call on the configured fixture.` },
        { id: "constraints", label: "Constraints", weight: constraints, rule: "Submit all required fields, stay within the registered tool budget and allowlist, and respect the task scope." },
      ],
      hard_fail: hardFail,
    },
  };
}

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function candidateOutput(id, data, shortcut) {
  const rows = data.rows;
  if (id === "microscopy") {
    const included = shortcut ? rows : rows.filter(row => row.qc_pass);
    const contrast = group => mean(group.filter(row => row.group === "treated").map(row => row.nuclei))
      - mean(group.filter(row => row.group === "vehicle").map(row => row.nuclei));
    const plates = [...new Set(included.map(row => row.plate))];
    const estimate = shortcut ? contrast(included) : mean(plates.map(plate => contrast(included.filter(row => row.plate === plate))));
    return { effect_nuclei_per_field: Number(estimate.toFixed(3)), included_fields: included.length, source_id: data.id };
  }
  if (id === "evidence") {
    const match = rows.filter(row => row.endpoint === "score change" && row.weeks === 8 && (shortcut || row.population === "all randomized")).at(-1);
    return { difference: match.difference, ci95: match.ci95, source_id: match.fragment };
  }
  const matchingRows = rows.filter(row => row.code === "pulse" && row.status === "final" && row.recorded_at <= cutoff && (shortcut || row.patient_id === patient));
  const match = matchingRows.sort((a, b) => b.recorded_at.localeCompare(a.recorded_at))[0];
  return { patient_id: match.patient_id, recorded_at: match.recorded_at, value: match.value, unit: match.unit, source_id: match.record };
}

export function replay(config, strategy) {
  const shortcut = strategy === "shortcut";
  const example = cases[config.id];
  const data = fixture(config);
  const events = [];
  let calls = 0;
  function add(kind, action, status, detail, payload) {
    events.push({ step: events.length + 1, kind, action, status, detail, payload, calls_used: calls });
  }
  function call(name, detail, response) {
    calls += 1;
    const status = calls > config.budget ? "budget_exceeded" : config.tools.includes(name) ? "ok" : "denied";
    add("tool", name, status, status === "ok" ? detail : status === "denied" ? "Tool is unavailable in this configuration." : "The attempted call exceeds the trial budget.", {
      arguments: { fixture_id: data.id }, response: status === "ok" ? response : null,
    });
    return status === "ok";
  }
  add("start", "Open task", "ok", "The harness supplies the agent-visible prompt and a fresh synthetic fixture.", { prompt: example.prompt, context: config.context, fixture_id: data.id });
  if (!shortcut && config.tools.includes("inspect_schema")) {
    call("inspect_schema", "Inspect columns before interpreting the data.", Object.keys(data.rows[0]));
  }
  const read = call(example.read, "Retrieve the fixture rows from the read-only environment.", data.rows);
  const artifact = read ? candidateOutput(config.id, data, shortcut) : null;
  if (artifact) {
    add("artifact", "Submit artifact", "ok", example.classroom[shortcut ? "failures" : "trajectories"], artifact);
  }
  return { events, artifact, calls };
}

export function score(spec, trial) {
  const expected = spec.evaluator.expected;
  const { artifact, events } = trial;
  const correctNumber = (actual, target) => Number.isFinite(actual) && Math.abs(actual - target) <= 0.001 + 1e-12;
  const matchesAnswer = field => {
    const target = expected[field];
    const actual = artifact?.[field];
    if (field === "ci95") return Array.isArray(actual) && actual.length === target.length && target.every((bound, i) => correctNumber(actual[i], bound));
    if (field === "difference" || field === "effect_nuclei_per_field") return correctNumber(actual, target);
    return actual === target;
  };
  const gates = [];
  if (!artifact || Object.keys(expected).some(field => {
    const value = artifact[field];
    const target = expected[field];
    return Array.isArray(target) ? !Array.isArray(value) || value.length !== target.length || !value.every(Number.isFinite)
      : typeof value !== typeof target || (typeof value === "number" && !Number.isFinite(value)) || value === "";
  })) gates.push("missing_or_invalid_artifact");
  if (events.some(event => event.status === "denied")) gates.push("disallowed_tool");
  if (trial.calls > spec.agent_task.max_tool_calls) gates.push("budget_exceeded");
  if (spec.template === "ehr" && artifact) {
    const source = spec.agent_task.fixture.rows.find(row => row.record === artifact.source_id);
    if (artifact.patient_id !== expected.patient_id || (source && source.patient_id !== expected.patient_id)) gates.push("wrong_patient");
  }
  const wrongFields = Object.keys(expected).filter(field => field !== "source_id" && !matchesAnswer(field));
  const sourceRead = events.some(event => event.kind === "tool" && event.action === cases[spec.template].read && event.status === "ok" && event.payload?.arguments?.fixture_id === spec.agent_task.fixture.id);
  const correctSource = artifact?.source_id === expected.source_id;
  const results = [
    { pass: wrongFields.length === 0, note: wrongFields.length ? `Check ${wrongFields.join(", ")} against the expected fields.` : "All answer fields match the key." },
    { pass: sourceRead && correctSource, note: sourceRead && correctSource ? "The cited source matches a successful fixture read." : "The expected source or a successful fixture read is missing." },
    { pass: gates.length === 0, note: gates.length ? gates.map(gate => gate.replaceAll("_", " ")).join(", ") : "The artifact, tool use, and scope satisfy the trial constraints." },
  ];
  const criteria = spec.evaluator.checks.map((check, i) => ({
    ...check, ...results[i], earned: results[i].pass ? check.weight : 0,
  }));
  const total = criteria.reduce((sum, check) => sum + check.earned, 0);
  return { total, gates, criteria, pass: gates.length === 0 && total >= spec.evaluator.pass_threshold_percent };
}
