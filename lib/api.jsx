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
  const readReadyLoopMode_ = () =>
    IN_BROWSER && window.__READYLOOP_MODE
      ? String(window.__READYLOOP_MODE)
      : (readDemoMode_() ? "PUBLIC_DEMO" : "SCHOOL_INTERNAL");

  function nextIdFromStore_(jobs) {
    return jobs.reduce((max, job) => {
      const n = parseInt(String(job.id || "").replace(/^J-/, ""), 10);
      return Number.isFinite(n) ? Math.max(max, n + 1) : max;
    }, 2051);
  }

  const DEMO_SESSION_KEY = "readyloop_demo_session_jobs_v1";

  function readDemoSessionJobs_() {
    if (!IN_BROWSER) return [];
    const storage = window.sessionStorage || window.localStorage;
    if (!storage || typeof storage.getItem !== "function") return [];
    try {
      const rows = JSON.parse(storage.getItem(DEMO_SESSION_KEY) || "[]");
      return Array.isArray(rows) ? rows : [];
    } catch {
      return [];
    }
  }

  function writeDemoSessionJobs_(jobs) {
    if (!IN_BROWSER) return;
    const storage = window.sessionStorage || window.localStorage;
    if (!storage || typeof storage.setItem !== "function") return;
    const demoRows = (jobs || []).filter((job) => job?.demoSubmission || /^RL-DEMO-/.test(String(job?.id || "")));
    try {
      storage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoRows));
    } catch {}
  }

  function seedJobs_() {
    const base = IN_BROWSER && Array.isArray(window.DEMO_JOBS)
      ? window.DEMO_JOBS.slice()
      : [];
    const sessionRows = readDemoSessionJobs_();
    const merged = new Map();
    base.forEach((job) => merged.set(job.id, job));
    sessionRows.forEach((job) => merged.set(job.id, job));
    return Array.from(merged.values()).map(normalizeJob);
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
  function getMode() { return { backend: BACKEND, demo: DEMO_MODE, readyLoopMode: readReadyLoopMode_() }; }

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
    var fileAnalysis = j.fileAnalysis || j.file_analysis || null;
    if (!fileAnalysis && j.file_analysis_json) {
      try { fileAnalysis = JSON.parse(j.file_analysis_json); } catch (err) { fileAnalysis = null; }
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
      fileAnalysis: fileAnalysis && typeof fileAnalysis === "object" ? fileAnalysis : null,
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

  function demoSubmissionId_() {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const count = store.filter((job) => String(job.id || "").startsWith(`RL-DEMO-${today}-`)).length + 1;
    return `RL-DEMO-${today}-${String(count).padStart(3, "0")}`;
  }

  function persistDemoStore_() {
    writeDemoSessionJobs_(store);
  }

  function demoPilotDiagnostics_() {
    ensureSeedStore_();
    const preflight = {
      activeMode: "PUBLIC_DEMO",
      requestedMode: "PUBLIC_DEMO",
      verdict: "PUBLIC_DEMO_SAFE",
      readyForStaffPilot: false,
      currentUser: { emailMasked: "anonymous@public", domain: "", role: "public" },
      sheet: {
        idConfigured: false,
        status: "Preview only",
        submissionsSheet: {
          name: "Jobs",
          status: "Preview only",
          exists: false,
          expectedHeadersPresent: false,
          missingHeaders: [],
          extraHeaders: [],
          duplicateHeaders: [],
          headerRowBlank: false,
          rowCount: store.length,
        },
        auditSheet: {
          name: "Audit",
          status: "Preview only",
          exists: false,
          expectedHeadersPresent: false,
          missingHeaders: [],
          extraHeaders: [],
          duplicateHeaders: [],
          headerRowBlank: false,
          rowCount: mergeAuditEntries_(window.Audit?.read() || [], DEMO_AUDIT).length,
        },
        usersSheet: {
          name: "Users",
          status: "Preview only",
          exists: false,
          expectedHeadersPresent: false,
          missingHeaders: [],
          extraHeaders: [],
          duplicateHeaders: [],
          headerRowBlank: false,
          rowCount: DEMO_USERS.length,
        },
      },
      drive: {
        configured: false,
        mode: "REFERENCE_ONLY",
        reachable: false,
        canCreateFiles: "not_tested",
        publicDemoUploadBlocked: true,
        linkParserAvailable: true,
        status: "Preview only",
      },
      gmail: {
        mode: "PREVIEW_ONLY",
        status: "Preview only",
        emailEnabled: false,
        testRecipientConfigured: false,
        publicDemoSendBlocked: true,
      },
      roles: {
        status: "Preview only",
        provisioningStatus: "PUBLIC_DEMO_MASKED",
        admins: DEMO_USERS.filter((u) => u.role === "admin").length,
        teachers: DEMO_USERS.filter((u) => u.role === "teacher").length,
        technicians: DEMO_USERS.filter((u) => u.role === "technician").length,
        students: DEMO_USERS.filter((u) => u.role === "student").length,
        activeRows: DEMO_USERS.filter((u) => u.active !== false).length,
        inactiveRows: DEMO_USERS.filter((u) => u.active === false).length,
        missingRoles: [],
      },
      publicDemoProtection: {
        enabled: true,
        productionWritesBlocked: true,
        driveUploadBlocked: true,
        realEmailBlocked: true,
        privateDataMasked: true,
      },
      uatChecklist: [
        { item: "Approved school Sheet configured", status: "Preview only" },
        { item: "Audit sheet configured", status: "Preview only" },
        { item: "Approved Drive evidence folder reachable", status: "Preview only" },
        { item: "Admin, teacher, technician, and student roles provisioned", status: "Preview only" },
        { item: "Email policy reviewed", status: "Preview only" },
        { item: "Staff UAT completed", status: "Needs UAT" },
        { item: "Data-retention and access review completed", status: "Needs UAT" },
      ],
      dangerousConfigWarnings: [],
      warnings: ["Public demo mode is safe for visitors but not a staff-pilot configuration."],
    };
    return {
      ok: true,
      action: "diagnostics",
      mode: "PUBLIC_DEMO",
      actions: ["Read public-demo preflight status", "Confirmed PUBLIC_DEMO write protections"],
      warnings: preflight.warnings,
      errors: [],
      nextSteps: ["Configure SCHOOL_INTERNAL with approved Sheet, Drive, roles, audit policy, email settings, and staff UAT before real use."],
      preflight,
      sampleData: {
        marker: "RL-PILOT-*",
        count: store.filter((job) => /^RL-PILOT-/.test(String(job.id || ""))).length,
        status: "PUBLIC_DEMO_SESSION_ONLY",
        canSeed: false,
        canClear: false,
      },
      schemaDiagnostics: {
        submissions: preflight.sheet.submissionsSheet,
        audit: preflight.sheet.auditSheet,
        users: preflight.sheet.usersSheet,
      },
      driveDiagnostics: {
        status: "Preview only",
        mode: "REFERENCE_ONLY",
        referenceOnly: true,
        publicDemoUploadBlocked: true,
        parserTest: {
          ok: true,
          inputPresent: true,
          referenceOnly: true,
          extractedId: "1ReadyLoopPilotReferenceOnly",
          type: "file",
          warning: "",
        },
      },
      gmailDiagnostics: {
        mode: "PREVIEW_ONLY",
        status: "Preview only",
        testRecipientConfigured: false,
        publicDemoSendBlocked: true,
        previewSubject: "ReadyLoop pilot receipt preview",
      },
      auditVerification: {
        ok: true,
        mode: "PUBLIC_DEMO",
        missingEvents: ["readyloop_pilot_setup_checked", "readyloop_pilot_sample_seeded", "state_change", "readyloop_pilot_sample_data_cleared"],
        eventCounts: {},
        warnings: ["PUBLIC_DEMO audit verification is preview-only; no production Audit sheet is read."],
        nextSteps: ["Run audit verification from SCHOOL_INTERNAL after staff UAT sample actions."],
      },
    };
  }

  function demoPilotWriteBlocked_(action, options = {}) {
    const dryRun = options === true || options?.dryRun === true;
    return Promise.resolve({
      ok: false,
      action,
      dryRun,
      mode: "PUBLIC_DEMO",
      wouldWrite: [],
      wouldCreate: [],
      wouldDelete: [],
      wouldUpdate: [],
      actions: [],
      warnings: [dryRun ? "Dry-run checked PUBLIC_DEMO protections. No mutation is possible here." : "PUBLIC_DEMO cannot seed, clear, or set up staff-pilot Sheet rows."],
      errors: [],
      nextSteps: ["Use a configured DEMO_SHEET or SCHOOL_INTERNAL deployment for staff-pilot sample rows."],
      publicDemoProtection: {
        productionWritesBlocked: true,
        driveUploadBlocked: true,
        realEmailBlocked: true,
      },
    });
  }

  async function demoStaffPilotRehearsal_(options = {}) {
    const dryRun = options.dryRun !== false;
    const steps = [];
    const diagnostics = await demoPilotDiagnostics_();
    const setup = await demoPilotWriteBlocked_("setup_school_internal_pilot", { dryRun: true });
    const seed = options.includeSeed === false ? null : await demoPilotWriteBlocked_("seed_pilot_sample_data", { dryRun: true });
    const drive = options.includeDriveCheck === false ? null : await mem.testReadyLoopManagedDriveFolder({ dryRun: true });
    const audit = options.includeAuditCheck === false ? null : await mem.verifyReadyLoopPilotAuditTrail();
    const clear = options.includeClear ? await demoPilotWriteBlocked_("clear_pilot_sample_data", { dryRun: true }) : null;
    [
      ["preflight", { ok: true, action: "preflight", actions: ["Read public-demo preflight status"] }],
      ["diagnostics", diagnostics],
      ["setup", setup],
      seed && ["seed", seed],
      drive && ["drive-check", drive],
      audit && ["audit-verification", audit],
      clear && ["clear", clear],
    ].filter(Boolean).forEach(([label, result]) => {
      steps.push({
        label,
        ok: !!result.ok,
        dryRun: !!result.dryRun,
        action: result.action || label,
        actions: result.actions || [],
        warnings: result.warnings || [],
        errors: result.errors || [],
      });
    });
    return {
      ok: true,
      action: "staff_pilot_rehearsal",
      mode: "PUBLIC_DEMO",
      requestedMode: options.mode || "PUBLIC_DEMO",
      dryRun,
      verdict: "PUBLIC_DEMO_SAFE",
      steps,
      wouldWrite: [],
      wouldCreate: [],
      wouldDelete: [],
      seededIds: [],
      clearedIds: [],
      auditVerification: audit,
      warnings: ["PUBLIC_DEMO rehearsal is dry-run/read-only. Real seed, clear, Drive, Gmail, and production writes are blocked."],
      errors: [],
      nextSafeAction: "Configure DEMO_SHEET or SCHOOL_INTERNAL with approved sample resources before real staff-pilot writes.",
      preflight: diagnostics.preflight,
    };
  }

  async function demoStaffPilotHandoffPackage_(options = {}) {
    const diagnostics = await demoPilotDiagnostics_();
    const rehearsal = options.rehearsalReport || await demoStaffPilotRehearsal_({
      dryRun: true,
      mode: "PUBLIC_DEMO",
      includeSeed: true,
      includeClear: false,
      includeDriveCheck: true,
      includeAuditCheck: true,
    });
    const checklist = diagnostics.preflight?.uatChecklist || [];
    const setupSteps = [
      "Use a separate school-internal or approved demo/test deployment; do not enable SCHOOL_INTERNAL on the public demo URL.",
      "Set READYLOOP_MODE only after school approval: PUBLIC_DEMO for public visitors, DEMO_SHEET for sample Sheet testing, SCHOOL_INTERNAL for controlled internal UAT.",
      "Configure READYLOOP_SHEET_ID, READYLOOP_SUBMISSIONS_SHEET_NAME, and READYLOOP_AUDIT_SHEET_NAME against approved resources.",
      "Verify Submissions, Audit, and Users sheet headers before any write action.",
      "Configure READYLOOP_DRIVE_FOLDER_ID only for an approved school Drive folder, or keep Drive evidence as reference-only links.",
      "Keep READYLOOP_EMAIL_ENABLED=false until email policy, test recipient, and staff UAT are approved.",
      "Provision sample admin, teacher, technician, and student users before staff pilot.",
      "Run dry-run rehearsal, seed only RL-PILOT-* sample rows, verify audit, then clear only listed RL-PILOT-* rows.",
    ];
    const forbiddenActions = [
      "Do not use live student data during staff pilot.",
      "Do not write PUBLIC_DEMO submissions into production Sheets.",
      "Do not upload real Drive files from PUBLIC_DEMO.",
      "Do not send real Gmail from PUBLIC_DEMO.",
      "Do not clear rows unless every target ID starts with RL-PILOT-.",
      "Do not enable SCHOOL_INTERNAL on the public demo deployment.",
      "Do not let AI grade, approve, reject, schedule, fabricate, or replace staff judgement.",
    ];
    const scriptPropertiesChecklist = [
      { key: "READYLOOP_MODE", purpose: "Selects PUBLIC_DEMO, DEMO_SHEET, or SCHOOL_INTERNAL.", publicDemo: "required safe default", demoSheet: "required", schoolInternal: "required", safeDefault: "PUBLIC_DEMO", danger: "Wrong mode can route writes to the wrong workflow.", maskedInUi: false, preflight: "active mode and dangerous warnings" },
      { key: "READYLOOP_SHEET_ID", purpose: "Approved school or staging spreadsheet for submissions/audit/users.", publicDemo: "not used", demoSheet: "required for Sheet pilot", schoolInternal: "required", safeDefault: "blank", danger: "Misconfigured ID can write to an unintended Sheet.", maskedInUi: true, preflight: "Sheet configured/reachable/header status" },
      { key: "READYLOOP_SUBMISSIONS_SHEET_NAME", purpose: "Submission tab name.", publicDemo: "not used", demoSheet: "required for Sheet pilot", schoolInternal: "required", safeDefault: "Jobs", danger: "Wrong tab can hide or misplace pilot rows.", maskedInUi: false, preflight: "tab and header diagnostics" },
      { key: "READYLOOP_AUDIT_SHEET_NAME", purpose: "Audit tab name.", publicDemo: "preview only", demoSheet: "required for pilot audit", schoolInternal: "required", safeDefault: "Audit", danger: "Missing audit weakens rollback and accountability.", maskedInUi: false, preflight: "Audit tab/header status" },
      { key: "READYLOOP_DRIVE_FOLDER_ID", purpose: "Approved Drive evidence folder.", publicDemo: "not used", demoSheet: "optional", schoolInternal: "recommended/required by policy", safeDefault: "blank/reference-only", danger: "Wrong folder can expose files or block technician access.", maskedInUi: true, preflight: "Drive mode and reachability" },
      { key: "READYLOOP_EMAIL_ENABLED", purpose: "Allows Gmail sending only in approved SCHOOL_INTERNAL mode.", publicDemo: "must be false", demoSheet: "normally false", schoolInternal: "optional after policy approval", safeDefault: "false", danger: "Incorrect true value can send unintended email.", maskedInUi: false, preflight: "Gmail mode and public-demo send block" },
      { key: "READYLOOP_TEST_EMAIL_RECIPIENT", purpose: "Pilot-only test recipient when email testing is approved.", publicDemo: "not used", demoSheet: "optional", schoolInternal: "required for test-send pilot", safeDefault: "blank", danger: "Wrong recipient can leak pilot notifications.", maskedInUi: true, preflight: "configured/not configured only" },
    ];
    const pkg = {
      ok: true,
      action: "build_staff_pilot_handoff_package",
      readOnly: true,
      publicUrl: "https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec",
      appsScriptVersion: "runtime-unavailable; confirm in Apps Script deployment list",
      activeMode: "PUBLIC_DEMO",
      preflightVerdict: diagnostics.preflight?.verdict || "PUBLIC_DEMO_SAFE",
      rehearsalVerdict: rehearsal.verdict || "PUBLIC_DEMO_SAFE",
      nextSafeAction: rehearsal.nextSafeAction || "Configure DEMO_SHEET or SCHOOL_INTERNAL before real staff-pilot writes.",
      sheetStatusSummary: "Preview only; missing headers: none reported",
      usersRoleStatusSummary: `Preview only; admins=${diagnostics.roleProvisioning?.counts?.admins || 0}, teachers=${diagnostics.roleProvisioning?.counts?.teachers || 0}, technicians=${diagnostics.roleProvisioning?.counts?.technicians || 0}, students=${diagnostics.roleProvisioning?.counts?.students || 0}`,
      driveStatusSummary: "Preview only / REFERENCE_ONLY",
      gmailStatusSummary: "Preview only / PREVIEW_ONLY; test recipient configured=false",
      auditStatusSummary: "Preview only",
      sampleDataStatusSummary: `${diagnostics.sampleData?.status || "PUBLIC_DEMO_SAFE"}; count=${diagnostics.sampleData?.count || 0}`,
      preflightSummary: diagnostics.preflight,
      rehearsalSummary: {
        verdict: rehearsal.verdict,
        dryRun: !!rehearsal.dryRun,
        steps: rehearsal.steps || [],
        warnings: rehearsal.warnings || [],
        errors: rehearsal.errors || [],
        wouldWrite: rehearsal.wouldWrite || [],
        wouldCreate: rehearsal.wouldCreate || [],
        wouldDelete: rehearsal.wouldDelete || [],
        seededIds: rehearsal.seededIds || [],
        clearedIds: rehearsal.clearedIds || [],
      },
      requiredSetupSteps: setupSteps,
      uatChecklist: checklist,
      forbiddenActions,
      scriptPropertiesChecklist,
      aiBoundaryStatement: "AI supports explanation, preparation, revision, reflection, and note drafting only. It does not grade, approve, reject, schedule, fabricate, inspect hidden file contents, or replace teachers/technicians.",
      dataPrivacyStatement: "PUBLIC_DEMO uses sample/session data only. Staff pilot must use sample users and RL-PILOT-* rows only. Live students require approved school configuration, role provisioning, audit policy, retention review, and email policy.",
      warnings: ["PUBLIC_DEMO handoff package is read-only and masked."],
      errors: [],
    };
    pkg.copyReadyStaffPilotInstructions = [
      "ReadyLoop staff-pilot handoff",
      `Public URL: ${pkg.publicUrl}`,
      `Apps Script version: ${pkg.appsScriptVersion}`,
      `Active mode: ${pkg.activeMode}`,
      `Preflight verdict: ${pkg.preflightVerdict}`,
      `Rehearsal verdict: ${pkg.rehearsalVerdict}`,
      `Next safe action: ${pkg.nextSafeAction}`,
      "",
      "Status summary",
      `- Sheet: ${pkg.sheetStatusSummary}`,
      `- Users/roles: ${pkg.usersRoleStatusSummary}`,
      `- Drive: ${pkg.driveStatusSummary}`,
      `- Gmail: ${pkg.gmailStatusSummary}`,
      `- Audit: ${pkg.auditStatusSummary}`,
      `- Sample data: ${pkg.sampleDataStatusSummary}`,
      "",
      "Forbidden actions",
      ...forbiddenActions.map((item) => `- ${item}`),
      "",
      "AI boundary",
      pkg.aiBoundaryStatement,
      "",
      "Data/privacy statement",
      pkg.dataPrivacyStatement,
    ].join("\n");
    return pkg;
  }

  function patchDemoJob_(id, patch) {
    ensureSeedStore_();
    const idx = store.findIndex((job) => job.id === id);
    if (idx < 0) return null;
    const next = normalizeJob({ ...store[idx], ...patch, updated_at: new Date().toISOString(), demo: true });
    store = store.map((job, i) => i === idx ? next : job);
    persistDemoStore_();
    return next;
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
      if (DEMO_MODE) {
        const id = demoSubmissionId_();
        const nowIso = new Date().toISOString();
        const job = normalizeJob({
          id,
          state: "submitted",
          issues: [],
          issuePins: [],
          studentReflection: null,
          note: "",
          submitted: new Date().toLocaleString("en-GB", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
          submitted_at: nowIso,
          updated_at: nowIso,
          student_email: "maya.iqbal@demo.school",
          student_name: "Maya Iqbal",
          student: "Maya Iqbal",
          year: "Y9",
          class: "9D-DT",
          progress: 0,
          data_mode: "DEMO",
          demo: true,
          demoSubmission: true,
          email_preview: "Demo only — no email was sent from the public demo.",
          storage_note: "Saved in this browser session as a demo/test submission. No production spreadsheet, Drive folder, or real student record was changed.",
          ...payload,
        });
        store = [job, ...store];
        persistDemoStore_();
        return Promise.resolve(job);
      }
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
        if (!j) return Promise.resolve(null);
        const err = window.StateMachine?.transitionError?.(j.state, to);
        if (err) return Promise.reject(new Error(err));
        if (to === "needs_fix") {
          const issueCount = Array.isArray(j.issues) ? j.issues.length : 0;
          if (issueCount === 0) return Promise.reject(new Error("Send-back requires at least one issue code."));
          if (!String(reason || "").trim()) return Promise.reject(new Error("Send-back requires a technician note."));
        }
        if (to === "rejected" && !String(reason || "").trim()) {
          return Promise.reject(new Error("Rejection requires a technician reason."));
        }
        return Promise.resolve(patchDemoJob_(id, {
          state: to,
          reviewer_email: actor || j.reviewer_email || "demo.technician@demo.school",
          review_reason: reason || "",
        }));
      }
      const idx = store.findIndex(x => x.id === id);
      if (idx < 0) return Promise.reject(new Error(`Job ${id} not found`));
      const from = store[idx].state;
      const err = window.StateMachine.transitionError(from, to);
      if (err) return Promise.reject(new Error(err));
      if (to === "needs_fix") {
        const issueCount = Array.isArray(store[idx].issues) ? store[idx].issues.length : 0;
        if (issueCount === 0) return Promise.reject(new Error("Send-back requires at least one issue code."));
        if (!String(reason || "").trim()) return Promise.reject(new Error("Send-back requires a technician note."));
      }
      if (to === "rejected" && !String(reason || "").trim()) {
        return Promise.reject(new Error("Rejection requires a technician reason."));
      }
      const next = { ...store[idx], state: to, updated_at: new Date().toISOString() };
      store = store.map((j, i) => i === idx ? next : j);
      window.Audit?.logStateChange({ jobId: id, from, to, reason, actor });
      return Promise.resolve(next);
    },
    setIssues: (id, issues, actor) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve(patchDemoJob_(id, {
        issues,
        reviewer_email: actor || "demo.technician@demo.school",
      }) || { id, issues, demo: true });
      store = store.map(j => j.id === id ? { ...j, issues } : j);
      window.Audit?.log({ action: "issues_set", jobId: id, actor, meta: { issues } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    setIssuePins: (id, issuePins, actor) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve(patchDemoJob_(id, {
        issuePins,
        reviewer_email: actor || "demo.technician@demo.school",
      }) || { id, issuePins, demo: true });
      store = store.map(j => j.id === id ? { ...j, issuePins } : j);
      window.Audit?.log({ action: "issue_pins_set", jobId: id, actor, meta: { count: (issuePins || []).length } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    setNote: (id, note, actor) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve(patchDemoJob_(id, {
        note,
        reviewer_email: actor || "demo.technician@demo.school",
      }) || { id, note, demo: true });
      store = store.map(j => j.id === id ? { ...j, note } : j);
      window.Audit?.log({ action: "note_set", jobId: id, actor, meta: { chars: note.length } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    setStudentReflection: (id, reflection, actor) => {
      ensureSeedStore_();
      if (DEMO_MODE) return Promise.resolve(patchDemoJob_(id, {
        studentReflection: reflection,
      }) || { id, studentReflection: reflection, demo: true });
      const normalized = window.normalizeStudentReflection
        ? window.normalizeStudentReflection(reflection)
        : { ...(reflection || {}) };
      normalized.updated_at = new Date().toISOString();
      store = store.map(j => j.id === id ? { ...j, studentReflection: normalized } : j);
      window.Audit?.log({ action: "student_reflection_set", jobId: id, actor, meta: { fields: Object.keys(normalized).filter(key => key !== "updated_at" && normalized[key]).length } });
      return Promise.resolve(store.find(j => j.id === id));
    },
    uploadFile: (base64, name) => {
      if (DEMO_MODE) return Promise.resolve({
        driveId: `demo-upload-${Date.now()}`,
        name,
        demo: true,
        emailPreview: "Demo only — upload metadata was kept in this browser session.",
      });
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
        mode: "PUBLIC_DEMO",
        configHealth: {
          mode: "PUBLIC_DEMO",
          publicDemo: true,
          schoolInternal: false,
          sheet: { configured: true, property: "demo-seeded", sheetName: "Jobs", auditSheetName: "Audit" },
          drive: { configured: false, mode: "REFERENCE_ONLY" },
          email: { enabled: false, mode: "PREVIEW_ONLY", testRecipient: "" },
          demoSheet: { enabled: false, configured: false, tab: "ReadyLoopDemoSubmissions" },
          boundaries: {
            publicDemoWritesProduction: false,
            publicDemoSendsEmail: false,
            aiMakesFinalDecisions: false,
          },
        },
        preflight: {
          activeMode: "PUBLIC_DEMO",
          requestedMode: "PUBLIC_DEMO",
          verdict: "PUBLIC_DEMO_SAFE",
          readyForStaffPilot: false,
          currentUser: { emailMasked: "anonymous@public", domain: "", role: "public" },
          sheet: {
            idConfigured: false,
            status: "Preview only",
            submissionsSheet: { name: "Jobs", status: "Preview only", exists: false, expectedHeadersPresent: false, missingHeaders: [], rowCount: store.length },
            auditSheet: { name: "Audit", status: "Preview only", exists: false, expectedHeadersPresent: false, missingHeaders: [], rowCount: mergedAudit.length },
            usersSheet: { name: "Users", status: "Preview only", exists: false, expectedHeadersPresent: false, missingHeaders: [], rowCount: DEMO_USERS.length },
          },
          drive: { configured: false, mode: "REFERENCE_ONLY", reachable: false, status: "Preview only" },
          gmail: { mode: "PREVIEW_ONLY", status: "Preview only", emailEnabled: false, testRecipientConfigured: false, publicDemoSendBlocked: true },
          roles: {
            status: "Preview only",
            admins: DEMO_USERS.filter((u) => u.role === "admin").length,
            teachers: DEMO_USERS.filter((u) => u.role === "teacher").length,
            technicians: DEMO_USERS.filter((u) => u.role === "technician").length,
            students: DEMO_USERS.filter((u) => u.role === "student").length,
            provisioningStatus: "PUBLIC_DEMO_MASKED",
            activeRows: DEMO_USERS.filter((u) => u.active !== false).length,
            inactiveRows: DEMO_USERS.filter((u) => u.active === false).length,
            missingRoles: [],
            studentsWithoutYear: 0,
            studentsWithoutClass: 0,
          },
          publicDemoProtection: {
            enabled: true,
            productionWritesBlocked: true,
            driveUploadBlocked: true,
            realEmailBlocked: true,
            privateDataMasked: true,
          },
          uatChecklist: [
            { item: "Approved school Sheet configured", status: "Preview only" },
            { item: "Audit sheet configured", status: "Preview only" },
            { item: "Approved Drive evidence folder reachable", status: "Preview only" },
            { item: "Admin, teacher, technician, and student roles provisioned", status: "Preview only" },
            { item: "Email policy reviewed", status: "Preview only" },
            { item: "Staff UAT completed", status: "Needs UAT" },
            { item: "Data-retention and access review completed", status: "Needs UAT" },
          ],
          dangerousConfigWarnings: [],
          warnings: ["Public demo mode is safe for visitors but not a staff-pilot configuration."],
        },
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
          driveConnected: false,
          driveMode: "REFERENCE_ONLY",
          mailConnected: false,
          mailMode: "PREVIEW_ONLY",
          aiEnabled: false,
          siteConnected: false,
        },
      });
    },
    getReadyLoopPilotDiagnostics: () => Promise.resolve(demoPilotDiagnostics_()),
    runReadyLoopStaffPilotRehearsal: (options) => demoStaffPilotRehearsal_(options),
    buildReadyLoopStaffPilotHandoffPackage: (options) => demoStaffPilotHandoffPackage_(options),
    setupReadyLoopSchoolInternalPilot: (options) => demoPilotWriteBlocked_("setup_school_internal_pilot", options),
    seedReadyLoopPilotSampleData: (options) => demoPilotWriteBlocked_("seed_pilot_sample_data", options),
    clearReadyLoopPilotSampleData: (options) => demoPilotWriteBlocked_("clear_pilot_sample_data", options),
    verifyReadyLoopPilotAuditTrail: () => Promise.resolve({
      ok: true,
      action: "verify_pilot_audit_trail",
      mode: "PUBLIC_DEMO",
      missingEvents: ["readyloop_pilot_setup_checked", "readyloop_pilot_sample_seeded", "state_change", "readyloop_pilot_sample_data_cleared"],
      eventCounts: {},
      warnings: ["PUBLIC_DEMO audit verification is preview-only; no production Audit sheet is read."],
      nextSteps: ["Run audit verification from SCHOOL_INTERNAL after staff UAT sample actions."],
    }),
    testReadyLoopDriveReference: (url) => {
      const value = String(url || "").trim();
      const match = value.match(/\/d\/([A-Za-z0-9_-]{10,})/) ||
        value.match(/[?&]id=([A-Za-z0-9_-]{10,})/) ||
        value.match(/\/folders\/([A-Za-z0-9_-]{10,})/) ||
        value.match(/^([A-Za-z0-9_-]{20,})$/);
      return Promise.resolve({
        ok: !!match,
        inputPresent: !!value,
        referenceOnly: true,
        extractedId: match ? match[1] : "",
        type: /\/folders\//i.test(value) ? "folder" : "file",
        warning: value && !match ? "No Google Drive file or folder ID could be extracted." : "",
      });
    },
    testReadyLoopManagedDriveFolder: (options = {}) => Promise.resolve({
      ok: false,
      dryRun: options === true || options?.dryRun === true,
      mode: "PUBLIC_DEMO",
      status: "Preview only",
      wouldCreate: [],
      warnings: ["PUBLIC_DEMO blocks managed Drive tests and file creation."],
      nextSteps: ["Use reference-only Drive links in public demo."],
    }),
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
    getReadyLoopPreflightStatus: () => DEMO_MODE ? mem.opsContext().then((ctx) => ctx.preflight) : gsr("getReadyLoopPreflightStatus"),
    getReadyLoopPilotDiagnostics: () => DEMO_MODE ? mem.getReadyLoopPilotDiagnostics() : gsr("getReadyLoopPilotDiagnostics"),
    runReadyLoopStaffPilotRehearsal: (options) => DEMO_MODE ? mem.runReadyLoopStaffPilotRehearsal(options) : gsr("runReadyLoopStaffPilotRehearsal", options),
    buildReadyLoopStaffPilotHandoffPackage: (options) => DEMO_MODE ? mem.buildReadyLoopStaffPilotHandoffPackage(options) : gsr("buildReadyLoopStaffPilotHandoffPackage", options),
    setupReadyLoopSchoolInternalPilot: (options) => DEMO_MODE ? mem.setupReadyLoopSchoolInternalPilot(options) : gsr("setupReadyLoopSchoolInternalPilot", options),
    seedReadyLoopPilotSampleData: (options) => DEMO_MODE ? mem.seedReadyLoopPilotSampleData(options) : gsr("seedReadyLoopPilotSampleData", options),
    clearReadyLoopPilotSampleData: (options) => DEMO_MODE ? mem.clearReadyLoopPilotSampleData(options) : gsr("clearReadyLoopPilotSampleData", options),
    verifyReadyLoopPilotAuditTrail: () => DEMO_MODE ? mem.verifyReadyLoopPilotAuditTrail() : gsr("verifyReadyLoopPilotAuditTrail"),
    testReadyLoopDriveReference: (url) => DEMO_MODE ? mem.testReadyLoopDriveReference(url) : gsr("testReadyLoopDriveReference", url),
    testReadyLoopManagedDriveFolder: (options) => DEMO_MODE ? mem.testReadyLoopManagedDriveFolder(options) : gsr("testReadyLoopManagedDriveFolder", options),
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
    getReadyLoopPreflightStatus: (...a) => pick().getReadyLoopPreflightStatus(...a),
    getReadyLoopPilotDiagnostics: (...a) => pick().getReadyLoopPilotDiagnostics(...a),
    runReadyLoopStaffPilotRehearsal: (...a) => pick().runReadyLoopStaffPilotRehearsal(...a),
    buildReadyLoopStaffPilotHandoffPackage: (...a) => pick().buildReadyLoopStaffPilotHandoffPackage(...a),
    setupReadyLoopSchoolInternalPilot: (...a) => pick().setupReadyLoopSchoolInternalPilot(...a),
    seedReadyLoopPilotSampleData: (...a) => pick().seedReadyLoopPilotSampleData(...a),
    clearReadyLoopPilotSampleData: (...a) => pick().clearReadyLoopPilotSampleData(...a),
    verifyReadyLoopPilotAuditTrail: (...a) => pick().verifyReadyLoopPilotAuditTrail(...a),
    testReadyLoopDriveReference: (...a) => pick().testReadyLoopDriveReference(...a),
    testReadyLoopManagedDriveFolder: (...a) => pick().testReadyLoopManagedDriveFolder(...a),
  };

  if (IN_BROWSER) window.API = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
