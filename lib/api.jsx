// API adapter — single seam between the UI and the backend.
//
// Two implementations under the hood:
//   - "in-memory" (demo / prototype): mutates a local array, returns promises
//   - "apps-script" (production):     wraps google.script.run
//
// Every UI data call goes through this. Swapping backends is one toggle.
//
// Demo mode write guard: when DEMO_MODE is true, writes simulate success
// but don't mutate the live store — so judges can click around safely.

(function () {
  const IN_BROWSER = typeof window !== "undefined";
  const HAS_GSR = IN_BROWSER && typeof google !== "undefined" && google.script && google.script.run;

  // Local store (only used by the in-memory backend)
  let store = IN_BROWSER && window.DEMO_JOBS ? window.DEMO_JOBS.slice().map(normalizeJob) : [];
  let nextIdCounter = 2051;

  // Runtime flags
  let DEMO_MODE = IN_BROWSER && window.__DT_DEMO_MODE === true;
  let BACKEND = HAS_GSR ? "apps-script" : "in-memory";

  function setBackend(name) { BACKEND = name; }
  function setDemoMode(on) { DEMO_MODE = !!on; }
  function getMode() { return { backend: BACKEND, demo: DEMO_MODE }; }

  // ── Job field normalizer ────────────────────────────────────────────────
  // The Apps Script backend uses snake_case column names (submitted_at,
  // reviewer_email, student_name, due_back, queue_pos).  The UI was originally
  // written against demo fixtures that used camelCase/short names.
  // This adaptor adds stable aliases so both demo and live data work everywhere.
  //
  // Legacy compatibility: rows written before v44 have file_drive_id but no
  // file_url / thumbnail_url.  We derive the Drive view URL from the id so
  // "Open file" links work for all historical rows without a sheet migration.
  function driveViewUrl_(id) {
    if (!id) return null;
    return "https://drive.google.com/file/d/" + id + "/view";
  }

  function normalizeJob(j) {
    if (!j) return null;
    // Resolve file_url: prefer persisted value, fall back to Drive URL from id.
    var fileUrl = (j.file_url && String(j.file_url).trim())
      ? j.file_url
      : driveViewUrl_(j.file_drive_id);
    // Resolve thumbnail_url the same way.
    var thumbnailUrl = (j.thumbnail_url && String(j.thumbnail_url).trim())
      ? j.thumbnail_url
      : driveViewUrl_(j.thumbnail_drive_id);
    return Object.assign({}, j, {
      // Date shown in queue rows / NeedsFixView — prefer the AS field, fall back to demo field
      submitted:  j.submitted  != null ? j.submitted  : (j.submitted_at  || null),
      // Reviewer display name in student-facing views
      reviewer:   j.reviewer   != null ? j.reviewer   : (j.reviewer_email || null),
      // Student display name in technician queue
      student:    j.student    != null ? j.student     : (j.student_name   || null),
      // Due-back date shown in NeedsFixView
      dueBack:    j.dueBack    != null ? j.dueBack     : (j.due_back        || null),
      // Queue position shown in StudentHome pipeline
      queuePos:   j.queuePos   != null ? j.queuePos    : (j.queue_pos       || null),
      // issues must always be an array
      issues: Array.isArray(j.issues) ? j.issues : [],
      // File links — always usable even for pre-v44 rows
      file_url:      fileUrl,
      thumbnail_url: thumbnailUrl,
    });
  }

  // ── in-memory implementation ──
  const mem = {
    listJobs: () => Promise.resolve(store.slice()),
    getJob: (id) => Promise.resolve(store.find(j => j.id === id) || null),
    createJob: (payload) => {
      if (DEMO_MODE) return Promise.resolve({ ...payload, id: "J-DEMO", state: "submitted", demo: true });
      const id = `J-${nextIdCounter++}`;
      const job = {
        id,
        state: "submitted",
        issues: [],
        note: "",
        submitted: new Date().toLocaleString("en-GB", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
        ...payload,
      };
      store = [...store, job];
      return Promise.resolve(job);
    },
    updateJobState: (id, to, reason, actor) => {
      if (DEMO_MODE) {
        const j = store.find(x => x.id === id);
        return Promise.resolve(j ? { ...j, state: to, demo: true } : null);
      }
      const idx = store.findIndex(x => x.id === id);
      if (idx < 0) return Promise.reject(new Error(`Job ${id} not found`));
      const from = store[idx].state;
      const err = window.StateMachine.transitionError(from, to);
      if (err) return Promise.reject(new Error(err));
      const next = { ...store[idx], state: to, updated_at: new Date().toISOString() };
      store = store.map((j, i) => i === idx ? next : j);
      window.Audit?.logStateChange({ jobId: id, from, to, reason, actor });
      return Promise.resolve(next);
    },
    setIssues: (id, issues, actor) => {
      if (DEMO_MODE) return Promise.resolve({ id, issues, demo: true });
      store = store.map(j => j.id === id ? { ...j, issues } : j);
      window.Audit?.log({ action: "issues_set", jobId: id, actor, meta: { issues } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    setNote: (id, note, actor) => {
      if (DEMO_MODE) return Promise.resolve({ id, note, demo: true });
      store = store.map(j => j.id === id ? { ...j, note } : j);
      window.Audit?.log({ action: "note_set", jobId: id, actor, meta: { chars: note.length } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    uploadFile: (base64, name) => {
      if (DEMO_MODE) return Promise.resolve({ driveId: "demo-id", name, demo: true });
      return Promise.resolve({ driveId: `local-${Date.now()}`, name });
    },
    listAudit: () => Promise.resolve(window.Audit?.read() || []),
    listUsers: () => Promise.resolve([
      { email: "maya.iqbal@vsa.edu", name: "Maya Iqbal", role: "student", year: "Y9", class: "9D-DT" },
      { email: "jordan.mwangi@vsa.edu", name: "Jordan Mwangi", role: "student", year: "Y10", class: "10A-DT" },
      { email: "okafor@vsa.edu", name: "Mr Okafor", role: "technician" },
      { email: "tan@vsa.edu", name: "Ms Tan", role: "technician" },
      { email: "wcchun@vsa.edu", name: "WC Chun", role: "admin" },
    ]),
  };

  // ── apps-script implementation ──
  function gsr(fnName, ...args) {
    return new Promise((resolve, reject) => {
      google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        [fnName](...args);
    });
  }
  const as = {
    listJobs: () => gsr("listJobs").then(jobs => (jobs || []).map(normalizeJob)),
    getJob: (id) => gsr("getJob", id).then(normalizeJob),
    createJob: (payload) => DEMO_MODE ? mem.createJob(payload) : gsr("createJob", payload).then(normalizeJob),
    updateJobState: (id, to, reason, actor) => DEMO_MODE
      ? mem.updateJobState(id, to, reason, actor)
      : gsr("updateJobState", id, to, reason).then(normalizeJob),
    setIssues: (id, issues, actor) => DEMO_MODE ? mem.setIssues(id, issues, actor) : gsr("setIssues", id, issues, actor),
    setNote: (id, note, actor) => DEMO_MODE ? mem.setNote(id, note, actor) : gsr("setNote", id, note, actor),
    uploadFile: (base64, name) => DEMO_MODE ? mem.uploadFile(base64, name) : gsr("uploadFile", base64, name),
    listAudit: () => gsr("listAudit"),
    listUsers: () => gsr("listUsers"),
  };

  function pick() { return BACKEND === "apps-script" ? as : mem; }

  const API = {
    setBackend, setDemoMode, getMode,
    listJobs:       (...a) => pick().listJobs(...a),
    getJob:         (...a) => pick().getJob(...a),
    createJob:      (...a) => pick().createJob(...a),
    updateJobState: (...a) => pick().updateJobState(...a),
    setIssues:      (...a) => pick().setIssues(...a),
    setNote:        (...a) => pick().setNote(...a),
    uploadFile:     (...a) => pick().uploadFile(...a),
    listAudit:      (...a) => pick().listAudit(...a),
    listUsers:      (...a) => pick().listUsers(...a),
  };

  if (IN_BROWSER) window.API = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
