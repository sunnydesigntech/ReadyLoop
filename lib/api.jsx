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
  const readDemoMode_ = () =>
    IN_BROWSER && String(window.__DT_DEMO_MODE).toLowerCase() === "true";

  function nextIdFromStore_(jobs) {
    return jobs.reduce((max, job) => {
      const n = parseInt(String(job.id || "").replace(/^J-/, ""), 10);
      return Number.isFinite(n) ? Math.max(max, n + 1) : max;
    }, 2051);
  }

  function seedJobs_() {
    return IN_BROWSER && Array.isArray(window.DEMO_JOBS)
      ? window.DEMO_JOBS.slice().map(normalizeJob)
      : [];
  }

  // Local store (only used by the in-memory backend)
  let store = seedJobs_();
  let nextIdCounter = nextIdFromStore_(store);

  const DEMO_AUDIT = [
    { ts: "2026-04-11T01:18:00.000Z", actor_email: "eva.wong@demo.school", job_id: "J-2060", action: "job_created", meta_json: { title: "Pattern divider insert" } },
    { ts: "2026-04-11T01:22:00.000Z", actor_email: "system", job_id: "J-2060", action: "file_upload", meta_json: { name: "wong_pattern-divider_insert.afdesign", driveId: "demo-j2060-file" } },
    { ts: "2026-04-14T03:22:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2043", action: "issues_set", meta_json: { issues: ["LC_PIXEL_LAYER_FOUND", "LC_SIZE_OVER_YEAR_LIMIT", "LC_KERF_NOT_ACCOUNTED", "LC_FILENAME_UNCLEAR"] } },
    { ts: "2026-04-14T03:24:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2043", action: "note_set", meta_json: { chars: 122 } },
    { ts: "2026-04-14T03:25:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2043", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "needs_fix" }, meta_json: { reason: "Raster layer, oversize artboard, and uncompensated joints." } },
    { ts: "2026-04-14T03:27:00.000Z", actor_email: "system", job_id: "J-2043", action: "ai_call", meta_json: { promptId: "paraphrase_issues", promptVersion: "2.0", model: "pre-authored-v2", refused: false } },
    { ts: "2026-04-15T06:40:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2066", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "completed" }, meta_json: { reason: "First Y7 laser badge batch collected." } },
    { ts: "2026-04-16T07:10:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2053", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "rejected" }, meta_json: { reason: "JPEG exported as SVG; no usable vector geometry." } },
    { ts: "2026-04-17T04:20:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2058", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "approved" }, meta_json: { reason: "Scale verified against screenshot; ready for the Guider queue." } },
    { ts: "2026-04-17T06:28:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2052", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "approved" }, meta_json: { reason: "Special Request endorsed by teacher and technically ready." } },
    { ts: "2026-04-18T01:54:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2055", action: "issues_set", meta_json: { issues: ["LC_PIXEL_LAYER_FOUND", "LC_OPEN_PATHS"] } },
    { ts: "2026-04-18T01:55:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2055", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "needs_fix" }, meta_json: { reason: "Raster crest and open outline path." } },
    { ts: "2026-04-18T02:02:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2056", action: "state_change", before_json: { state: "approved" }, after_json: { state: "in_queue" }, meta_json: { reason: "Acrylic batch queued behind black speaker grilles." } },
    { ts: "2026-04-18T02:06:00.000Z", actor_email: "maya.iqbal@demo.school", job_id: "J-2054", action: "job_created", meta_json: { title: "Desk organiser front panel" } },
    { ts: "2026-04-18T02:08:00.000Z", actor_email: "system", job_id: "J-2054", action: "file_upload", meta_json: { name: "iqbal_desk-organiser_front.afdesign", driveId: "demo-j2054-file" } },
    { ts: "2026-04-18T02:25:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2047", action: "state_change", before_json: { state: "approved" }, after_json: { state: "in_queue" }, meta_json: { reason: "Fit-test part moved into the overnight printer batch." } },
    { ts: "2026-04-18T02:38:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2048", action: "state_change", before_json: { state: "in_queue" }, after_json: { state: "in_production" }, meta_json: { reason: "Loaded onto Spirit LS Pro for the exhibition sheet." } },
    { ts: "2026-04-18T05:05:00.000Z", actor_email: "mr.okafor@demo.school", job_id: "J-2068", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "approved" }, meta_json: { reason: "Engrave layer separated cleanly from cut geometry." } },
    { ts: "2026-04-18T05:40:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2057", action: "state_change", before_json: { state: "approved" }, after_json: { state: "in_queue" }, meta_json: { reason: "Competition robotics bracket placed first in tonight's K2 run." } },
    { ts: "2026-04-18T06:05:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2063", action: "state_change", before_json: { state: "submitted" }, after_json: { state: "needs_fix" }, meta_json: { reason: "Walls too thin and screenshot must be refreshed after resizing." } },
    { ts: "2026-04-18T07:42:00.000Z", actor_email: "ms.tan@demo.school", job_id: "J-2067", action: "state_change", before_json: { state: "in_queue" }, after_json: { state: "in_production" }, meta_json: { reason: "Calibration tower started on K2 with the white PLA profile." } },
  ];

  const DEMO_USERS = [
    { email: "maya.iqbal@demo.school", display_name: "Maya Iqbal", role: "student", year: "Y9", class: "9D-DT", active: true },
    { email: "ethan.lau@demo.school", display_name: "Ethan Lau", role: "student", year: "Y9", class: "9D-DT", active: true },
    { email: "grace.liu@demo.school", display_name: "Grace Liu", role: "student", year: "Y9", class: "9D-DT", active: true },
    { email: "alia.chen@demo.school", display_name: "Alia Chen", role: "student", year: "Y9", class: "9D-DT", active: true },
    { email: "noah.park@demo.school", display_name: "Noah Park", role: "student", year: "Y9", class: "9D-DT", active: true },
    { email: "eva.wong@demo.school", display_name: "Eva Wong", role: "student", year: "Y9", class: "9D-DT", active: true },
    { email: "jordan.mwangi@demo.school", display_name: "Jordan Mwangi", role: "student", year: "Y10", class: "10A-DT", active: true },
    { email: "zoe.nakamura@demo.school", display_name: "Zoe Nakamura", role: "student", year: "Y10", class: "10A-DT", active: true },
    { email: "arjun.nair@demo.school", display_name: "Arjun Nair", role: "student", year: "Y10", class: "10A-DT", active: true },
    { email: "kiko.alvarez@demo.school", display_name: "Kiko Alvarez", role: "student", year: "Y10", class: "10A-DT", active: true },
    { email: "leo.batista@demo.school", display_name: "Leo Batista", role: "student", year: "Y10", class: "10A-DT", active: true },
    { email: "priya.shah@demo.school", display_name: "Priya Shah", role: "student", year: "Y11", class: "11B-DT", active: true },
    { email: "soren.andersen@demo.school", display_name: "Soren Andersen", role: "student", year: "Y11", class: "11B-DT", active: true },
    { email: "omar.aziz@demo.school", display_name: "Omar Aziz", role: "student", year: "Y11", class: "11B-DT", active: true },
    { email: "theo.lind@demo.school", display_name: "Theo Lind", role: "student", year: "Y12", class: "12-DT", active: true },
    { email: "chloe.martins@demo.school", display_name: "Chloe Martins", role: "student", year: "Y12", class: "12-DT", active: true },
    { email: "sara.cheung@demo.school", display_name: "Sara Cheung", role: "student", year: "Y12", class: "12-DT", active: true },
    { email: "hannah.kovacs@demo.school", display_name: "Hannah Kovacs", role: "student", year: "Y8", class: "8C-DT", active: true },
    { email: "mila.costa@demo.school", display_name: "Mila Costa", role: "student", year: "Y8", class: "8C-DT", active: true },
    { email: "ben.yamada@demo.school", display_name: "Ben Yamada", role: "student", year: "Y8", class: "8C-DT", active: true },
    { email: "ruby.patel@demo.school", display_name: "Ruby Patel", role: "student", year: "Y7", class: "7B-DT", active: true },
    { email: "daniel.kim@demo.school", display_name: "Daniel Kim", role: "student", year: "Y7", class: "7B-DT", active: true },
    { email: "luca.ferreira@demo.school", display_name: "Luca Ferreira", role: "student", year: "Y6", class: "6A-DT", active: true },
    { email: "ava.leung@demo.school", display_name: "Ava Leung", role: "student", year: "Y6", class: "6A-DT", active: true },
    { email: "mr.okafor@demo.school", display_name: "Mr Okafor", role: "technician", year: "", class: "", active: true },
    { email: "ms.tan@demo.school", display_name: "Ms Tan", role: "technician", year: "", class: "", active: true },
    { email: "ms.ng@demo.school", display_name: "Ms Ng", role: "teacher", year: "", class: "9D-DT", active: true },
    { email: "mr.chan@demo.school", display_name: "Mr Chan", role: "teacher", year: "", class: "10A-DT", active: true },
    { email: "ms.ellis@demo.school", display_name: "Ms Ellis", role: "teacher", year: "", class: "11B-DT", active: true },
    { email: "mr.ho@demo.school", display_name: "Mr Ho", role: "teacher", year: "", class: "12-DT", active: true },
    { email: "ms.reyes@demo.school", display_name: "Ms Reyes", role: "teacher", year: "", class: "8C-DT", active: true },
    { email: "ms.patel@demo.school", display_name: "Ms Patel", role: "teacher", year: "", class: "7B-DT", active: true },
    { email: "ms.wong@demo.school", display_name: "Ms Wong", role: "teacher", year: "", class: "6A-DT", active: true },
    { email: "admin.lead@demo.school", display_name: "Demo Admin", role: "admin", year: "", class: "", active: true },
    { email: "ops.coordinator@demo.school", display_name: "Ops Coordinator", role: "admin", year: "", class: "", active: true },
  ];

  const DEMO_STORAGE = {
    spreadsheetId: "1VSAFabricationDemoWorkbook2026Q2",
    driveFolderId: "1VSAFabricationUploadsDemo2026Q2",
    driveLayout: "/DT Fabrication Dashboard/2026-04/{student_email}/{job_id}/",
  };

  // Runtime flags
  let DEMO_MODE = readDemoMode_();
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
    if (/^demo[-_]/i.test(String(id))) return null;
    return "https://drive.google.com/file/d/" + id + "/view";
  }

  function mergeAuditEntries_(localEntries, seededEntries) {
    return [...(localEntries || []), ...(seededEntries || [])]
      .slice()
      .sort((a, b) => Date.parse(b.ts || 0) - Date.parse(a.ts || 0));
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
    var reflection = j.studentReflection;
    if (window.normalizeStudentReflection) {
      reflection = reflection ? window.normalizeStudentReflection(reflection) : null;
    }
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
      queueTotal: j.queueTotal != null ? j.queueTotal  : (j.queue_total     || null),
      // issues must always be an array
      issues: Array.isArray(j.issues) ? j.issues : [],
      issuePins: Array.isArray(j.issuePins) ? j.issuePins : [],
      studentReflection: reflection,
      // File links — always usable even for pre-v44 rows
      file_url:      fileUrl,
      thumbnail_url: thumbnailUrl,
    });
  }

  function ensureSeedStore_() {
    if (store.length > 0) return;
    const seeded = seedJobs_();
    if (!seeded.length) return;
    store = seeded;
    nextIdCounter = nextIdFromStore_(store);
  }

  // ── in-memory implementation ──
  const mem = {
    listJobs: () => {
      ensureSeedStore_();
      return Promise.resolve(store.slice());
    },
    getJob: (id) => {
      ensureSeedStore_();
      return Promise.resolve(store.find(j => j.id === id) || null);
    },
    createJob: (payload) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve({ ...payload, id: "J-DEMO", state: "submitted", demo: true });
      const id = `J-${nextIdCounter++}`;
      const nowIso = new Date().toISOString();
      const job = {
        id,
        state: "submitted",
        issues: [],
        issuePins: [],
        studentReflection: null,
        note: "",
        submitted: new Date().toLocaleString("en-GB", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
        submitted_at: nowIso,
        updated_at: nowIso,
        ...payload,
      };
      store = [...store, job];
      return Promise.resolve(job);
    },
    updateJobState: (id, to, reason, actor) => {
      ensureSeedStore_();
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
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve({ id, issues, demo: true });
      store = store.map(j => j.id === id ? { ...j, issues } : j);
      window.Audit?.log({ action: "issues_set", jobId: id, actor, meta: { issues } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    setIssuePins: (id, issuePins, actor) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve({ id, issuePins, demo: true });
      store = store.map(j => j.id === id ? { ...j, issuePins } : j);
      window.Audit?.log({ action: "issue_pins_set", jobId: id, actor, meta: { count: (issuePins || []).length } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    setNote: (id, note, actor) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve({ id, note, demo: true });
      store = store.map(j => j.id === id ? { ...j, note } : j);
      window.Audit?.log({ action: "note_set", jobId: id, actor, meta: { chars: note.length } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    setStudentReflection: (id, reflection, actor) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve({ id, studentReflection: reflection, demo: true });
      const normalized = window.normalizeStudentReflection
        ? window.normalizeStudentReflection(reflection)
        : { ...(reflection || {}) };
      normalized.updated_at = new Date().toISOString();
      store = store.map(j => j.id === id ? { ...j, studentReflection: normalized } : j);
      window.Audit?.log({ action: "student_reflection_set", jobId: id, actor, meta: { fields: Object.keys(normalized).filter(key => key !== "updated_at" && normalized[key]).length } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    uploadFile: (base64, name) => {
      if (DEMO_MODE) return Promise.resolve({ driveId: "demo-id", name, demo: true });
      return Promise.resolve({ driveId: `local-${Date.now()}`, name });
    },
    listAudit: () => {
      ensureSeedStore_();
      const local = window.Audit?.read() || [];
      return Promise.resolve(mergeAuditEntries_(local, DEMO_AUDIT));
    },
    listUsers: () => Promise.resolve(DEMO_USERS),
    opsContext: () => {
      ensureSeedStore_();
      const local = window.Audit?.read() || [];
      const mergedAudit = mergeAuditEntries_(local, DEMO_AUDIT);
      return Promise.resolve({
        actor: window.__DT_ACTOR || "anonymous@public",
        role: window.__DT_ROLE || "technician",
        demoMode: true,
        storage: {
          spreadsheetUrl: null,
          spreadsheetId: DEMO_STORAGE.spreadsheetId,
          jobsSheet: { name: "Jobs", url: null, rows: store.length, headers: 25 },
          auditSheet: { name: "Audit", url: null, rows: mergedAudit.length, headers: 7 },
          usersSheet: { name: "Users", url: null, rows: DEMO_USERS.length, headers: 6 },
          driveRootUrl: null,
          driveFolderId: DEMO_STORAGE.driveFolderId,
          driveLayout: DEMO_STORAGE.driveLayout,
        },
        integrations: {
          dashboardUrl: null,
          googleSiteUrl: null,
          sheetsConnected: true,
          driveConnected: true,
          mailConnected: true,
          aiEnabled: false,
          siteConnected: false,
        },
      });
    },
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
    listJobs: () => DEMO_MODE ? mem.listJobs() : gsr("listJobs").then(jobs => (jobs || []).map(normalizeJob)),
    getJob: (id) => DEMO_MODE ? mem.getJob(id) : gsr("getJob", id).then(normalizeJob),
    createJob: (payload) => DEMO_MODE ? mem.createJob(payload) : gsr("createJob", payload).then(normalizeJob),
    updateJobState: (id, to, reason, actor) => DEMO_MODE
      ? mem.updateJobState(id, to, reason, actor)
      : gsr("updateJobState", id, to, reason).then(normalizeJob),
    setIssues: (id, issues, actor) => DEMO_MODE ? mem.setIssues(id, issues, actor) : gsr("setIssues", id, issues, actor),
    setIssuePins: (id, issuePins, actor) => DEMO_MODE ? mem.setIssuePins(id, issuePins, actor) : gsr("setIssuePins", id, issuePins, actor),
    setNote: (id, note, actor) => DEMO_MODE ? mem.setNote(id, note, actor) : gsr("setNote", id, note, actor),
    setStudentReflection: (id, reflection, actor) => DEMO_MODE ? mem.setStudentReflection(id, reflection, actor) : gsr("setStudentReflection", id, reflection).then(normalizeJob),
    uploadFile: (base64, name) => DEMO_MODE ? mem.uploadFile(base64, name) : gsr("uploadFile", base64, name),
    listAudit: () => DEMO_MODE ? mem.listAudit() : gsr("listAudit"),
    listUsers: () => DEMO_MODE ? mem.listUsers() : gsr("listUsers"),
    opsContext: () => DEMO_MODE ? mem.opsContext() : gsr("opsContext"),
  };

  function pick() { return BACKEND === "apps-script" ? as : mem; }

  const API = {
    setBackend, setDemoMode, getMode,
    listJobs:       (...a) => pick().listJobs(...a),
    getJob:         (...a) => pick().getJob(...a),
    createJob:      (...a) => pick().createJob(...a),
    updateJobState: (...a) => pick().updateJobState(...a),
    setIssues:      (...a) => pick().setIssues(...a),
    setIssuePins:   (...a) => pick().setIssuePins(...a),
    setNote:        (...a) => pick().setNote(...a),
    setStudentReflection: (...a) => pick().setStudentReflection(...a),
    uploadFile:     (...a) => pick().uploadFile(...a),
    listAudit:      (...a) => pick().listAudit(...a),
    listUsers:      (...a) => pick().listUsers(...a),
    opsContext:     (...a) => pick().opsContext(...a),
  };

  if (IN_BROWSER) window.API = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
