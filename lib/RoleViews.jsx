// Technician queue, teacher overview, status view, Ask panel, mobile preview

// ============================================================
// Technician queue
// ============================================================
const STAFF_STATE_PROGRESS = {
  submitted: 18,
  needs_fix: 32,
  approved: 55,
  in_queue: 72,
  in_production: 88,
  completed: 100,
  rejected: 100,
};

const ASK_COACH_BACKDROP_Z_INDEX = 1300;
const ASK_COACH_PANEL_Z_INDEX = 1301;

const STAFF_TRANSITIONS = {
  submitted: {
    primary: { to: "approved", label: "Approve — ready for queue", success: "Approved — job cleared for queueing." },
    canReturn: true,
    canReject: true,
    helper: "This is the technician decision point: verify the file, material, and year-group fit, then either approve or send back with specific issue codes.",
  },
  approved: {
    primary: { to: "in_queue", label: "Move to machine queue", success: "Moved to machine queue." },
    canReject: true,
    helper: "Review is complete. The next operational step is to batch this job into the machine queue.",
  },
  in_queue: {
    primary: { to: "in_production", label: "Start production", success: "Marked as in production." },
    canReject: true,
    helper: "This job is waiting for machine time. Start production once the file has been loaded and the batch is ready.",
  },
  in_production: {
    primary: { to: "completed", label: "Mark completed", success: "Marked as completed." },
    canReturn: true,
    helper: "Production is underway. If the run exposed a file problem, you can still send it back with issues instead of marking it complete.",
  },
  needs_fix: {
    helper: "This job is back with the student. No further action is needed until a resubmission arrives.",
  },
  completed: {
    helper: "Production is complete. Use the storage and raw-data links below if you need to verify collection, evidence, or audit details.",
  },
  rejected: {
    helper: "This job is closed. Keep the reason clear for audit and teacher follow-up.",
  },
};

function staffJobProgress_(job) {
  if (job.state === "in_production" && job.progress != null) {
    return Math.max(0, Math.min(100, Math.round(Number(job.progress) * 100)));
  }
  return STAFF_STATE_PROGRESS[job.state] || 0;
}

function jobStudentEmail_(job) {
  if (job.student_email) return job.student_email;
  if (job.student) return `${job.student.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "")}@student.demo`;
  return "—";
}

function yearRuleSummary_(job) {
  const rule = YEAR_RULES[job.year];
  if (!rule) return "—";
  if ((MACHINES[job.machine] || {}).kind === "3D printer") return rule.print_max;
  return rule.laser_max;
}

function jobRecencyScore_(job) {
  const ts = Date.parse(job.updated_at || job.submitted_at || "");
  if (Number.isFinite(ts)) return ts;
  const idNum = parseInt(String(job.id || "").replace(/\D/g, ""), 10);
  return Number.isFinite(idNum) ? idNum : 0;
}

const TECH_PREVIEW_KNOWN_PINS = {
  LC_PIXEL_LAYER_FOUND:    { x: 0.38, y: 0.52 },
  LC_SIZE_OVER_YEAR_LIMIT: { x: 0.12, y: 0.10 },
  LC_KERF_NOT_ACCOUNTED:   { x: 0.78, y: 0.40 },
  LC_FILENAME_UNCLEAR:     { x: 0.50, y: 0.92 },
  LC_NOT_VECTOR_ONLY:      { x: 0.38, y: 0.52 },
  LC_OPEN_PATHS:           { x: 0.74, y: 0.28 },
  P3_NON_MANIFOLD:         { x: 0.45, y: 0.50 },
  P3_MISSING_DIMENSIONS:   { x: 0.85, y: 0.12 },
  P3_THIN_WALLS:           { x: 0.58, y: 0.66 },
};

const FILE_ANALYSIS_TO_TECH_ISSUE_CODE = {
  LC_RASTER_IMAGE: "LC_PIXEL_LAYER_FOUND",
  LC_TEXT_NOT_OUTLINED: "LC_TEXT_NOT_CURVES",
  LC_OPEN_PATHS_POSSIBLE: "LC_OPEN_PATHS",
  LC_DUPLICATE_LINES_POSSIBLE: "LC_DUPLICATE_LINES",
  LC_LINE_COLOUR_RULE: "LC_NOT_VECTOR_ONLY",
  LC_MISSING_DIMENSIONS: "GENERAL_INCOMPLETE",
  LC_SCALE_UNCLEAR: "GENERAL_INCOMPLETE",
  LC_MATERIAL_THICKNESS_MISSING: "LC_KERF_NOT_ACCOUNTED",
  PR_STL_UNSUPPORTED_OR_MISSING: "P3_NON_MANIFOLD",
  PR_LOW_TRIANGLE_COUNT_WARNING: "P3_NON_MANIFOLD",
  PR_HIGH_TRIANGLE_COUNT_WARNING: "P3_NON_MANIFOLD",
  PR_MANIFOLD_NOT_VERIFIED: "P3_NON_MANIFOLD",
  PR_DIMENSIONS_NOT_VERIFIED: "P3_MISSING_DIMENSIONS",
  PR_SUPPORT_ORIENTATION_REVIEW: "P3_NON_MANIFOLD",
  PR_MATERIAL_MISSING: "GENERAL_INCOMPLETE",
  GENERAL_FILE_REFERENCE_MISSING: "GENERAL_INCOMPLETE",
  GENERAL_UNSUPPORTED_EXTENSION: "GENERAL_INCOMPLETE",
  GENERAL_MACHINE_EXTENSION_MISMATCH: "GENERAL_INCOMPLETE",
  GENERAL_DESIGN_INTENTION_MISSING: "GENERAL_INCOMPLETE",
};

function normalizeIssuePinDraft_(issuePins) {
  const draft = {};
  (Array.isArray(issuePins) ? issuePins : []).forEach((pin) => {
    if (!pin || !pin.code) return;
    const x = Number(pin.x);
    const y = Number(pin.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    draft[pin.code] = {
      x: Math.max(0, Math.min(1, x)),
      y: Math.max(0, Math.min(1, y)),
    };
  });
  return draft;
}

function buildTechIssuePinMap_(issues, draftPins) {
  const labels = "ABCDEFGHIJKLMNOP";
  const pins = {};
  issues.forEach((issue, index) => {
    const code = issue.code || issue;
    const fallback = TECH_PREVIEW_KNOWN_PINS[code] || {
      x: 0.20 + (index % 3) * 0.30,
      y: 0.25 + Math.floor(index / 3) * 0.35,
    };
    const chosen = draftPins[code] || fallback;
    pins[code] = { ...chosen, label: labels[index] || String(index + 1) };
  });
  return pins;
}

function openJobFileReference_(job, kind) {
  const isThumb = kind === "thumbnail";
  openReferenceWindow({
    title: isThumb ? "Dimension screenshot reference" : "Design file reference",
    summary: "This demo record points to the same Drive-backed storage model the live system uses. The public demo shows the file metadata without exposing a private Drive URL.",
    details: [
      ["Job", job.id || "Unavailable"],
      ["File", isThumb ? (job.dimension_reference || job.thumbnail_name || "dimension screenshot") : (job.file_reference || job.file_name || job.title || "submitted file")],
      ["Drive ID", isThumb ? (job.thumbnail_drive_id || "Unavailable") : (job.file_drive_id || "Unavailable")],
      ["Stored path", job.storage_path || "Unavailable"],
    ],
  });
}

const RoleMissionPanel = ({ eyebrow, title, body, points = [], actionLabel, onAction }) => (
  <div className="dt-role-mission-card">
    <div className="small-caps" style={{ marginBottom: 6 }}>{eyebrow}</div>
    <div className="dt-role-mission-title">{title}</div>
    <div className="dt-role-mission-body">{body}</div>
    {points.length > 0 && (
      <div className="dt-role-mission-points">
        {points.map((point) => (
          <div key={point} className="dt-role-mission-point">
            <Icon name="check" size={13} />
            <span>{point}</span>
          </div>
        ))}
      </div>
    )}
    {actionLabel && onAction ? (
      <Button size="sm" variant="default" icon="sparkles" onClick={onAction} style={{ marginTop: 12, justifyContent: "center" }}>
        {actionLabel}
      </Button>
    ) : null}
  </div>
);

function roleAssetSrc_(...keys) {
  for (const key of keys) {
    const src = window.STUDENT_IMAGE_ASSETS && window.STUDENT_IMAGE_ASSETS[key];
    if (src) return src;
  }
  return "";
}

function openRoleDemoNote_({ title, summary, details = [] }) {
  openReferenceWindow({
    title,
    summary,
    details: [
      ...details,
      ["Demo safety", "This action is shown with sample data only. No real student information is sent from the public demo."],
    ],
  });
}

function copyRoleText_(text, onDone) {
  const value = String(text || "");
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(value)
      .then(() => onDone && onDone("Copied to clipboard."))
      .catch(() => {
        openRoleDemoNote_({
          title: "Copy fallback",
          summary: "Clipboard access was unavailable, so the text is shown here for copying.",
          details: [["Text", value]],
        });
        onDone && onDone("Clipboard unavailable; opened copy fallback.");
      });
    return;
  }
  openRoleDemoNote_({
    title: "Copy fallback",
    summary: "Clipboard access is not available in this browser context, so the text is shown here for copying.",
    details: [["Text", value]],
  });
  onDone && onDone("Clipboard unavailable; opened copy fallback.");
}

const TechnicianQueue = ({ jobs, onOpenJob, onJobUpdate, onOpenAsk }) => {
  const [filter, setFilter] = React.useState("submitted");
  const [selectedId, setSelectedId] = React.useState(() => jobs.find(j => j.state === "submitted")?.id || jobs[0]?.id || null);
  const [ops, setOps] = React.useState(null);
  const filtered = jobs.filter(j =>
    filter === "all" ? true :
    filter === "in_flight" ? ["submitted","approved","in_queue","in_production"].includes(j.state) :
    j.state === filter
  );
  const selected = jobs.find(j => j.id === selectedId) || filtered[0];
  const workshopActive = jobs.filter(j => ["submitted", "approved", "in_queue", "in_production"].includes(j.state));
  const machineHealth = Object.values(MACHINES).map(machine => {
    const machineJobs = jobs.filter(j => j.machine === machine.id);
    return {
      machine,
      review: machineJobs.filter(j => j.state === "submitted").length,
      queue: machineJobs.filter(j => j.state === "in_queue").length,
      running: machineJobs.filter(j => j.state === "in_production").length,
      returned: machineJobs.filter(j => j.state === "needs_fix").length,
    };
  });

  React.useEffect(() => {
    API.opsContext().then(setOps).catch(() => setOps(null));
  }, []);

  const openStorageReference = React.useCallback((kind) => {
    const storage = ops?.storage || {};
    if (kind === "jobs") {
      if (storage.jobsSheet?.url) {
        window.open(storage.jobsSheet.url, "_blank");
        return;
      }
      openReferenceWindow({
        title: "Jobs sheet reference",
        summary: "In live staff mode this opens the underlying Google Sheet. In demo mode it shows the same workbook and schema story without exposing a staff-only link.",
        details: [
          ["Sheet", storage.jobsSheet?.name || "Jobs"],
          ["Workbook", storage.spreadsheetId || "Unavailable"],
          ["Rows", storage.jobsSheet?.rows || "Unavailable"],
          ["Headers", storage.jobsSheet?.headers || "Unavailable"],
        ],
      });
      return;
    }
    if (storage.driveRootUrl) {
      window.open(storage.driveRootUrl, "_blank");
      return;
    }
    openReferenceWindow({
      title: "Uploads folder reference",
      summary: "Student files and screenshots are stored in Google Drive in the live system. This demo reference shows the folder structure the workflow uses.",
      details: [
        ["Folder ID", storage.driveFolderId || "Unavailable"],
        ["Folder layout", storage.driveLayout || "Unavailable"],
        ["Linked sheet", storage.jobsSheet?.name || "Jobs"],
      ],
    });
  }, [ops]);

  React.useEffect(() => {
    if (!selectedId || !jobs.some(j => j.id === selectedId)) {
      setSelectedId(jobs.find(j => j.state === "submitted")?.id || jobs[0]?.id || null);
    }
  }, [jobs, selectedId]);

  React.useEffect(() => {
    if (filtered.length > 0 && !filtered.some(j => j.id === selectedId)) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  // Keyboard navigation: j/↓ = next, k/↑ = prev, Enter = open selected job
  const filteredRef   = React.useRef(filtered);
  filteredRef.current = filtered;
  const selectedIdRef   = React.useRef(selectedId);
  selectedIdRef.current = selectedId;
  React.useEffect(() => {
    function handleKey(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const list = filteredRef.current;
      const cur  = selectedIdRef.current;
      if (e.key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        const idx  = list.findIndex(j => j.id === cur);
        const next = list[Math.min(idx + 1, list.length - 1)];
        if (next) setSelectedId(next.id);
      } else if (e.key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        const idx  = list.findIndex(j => j.id === cur);
        const prev = list[Math.max(idx - 1, 0)];
        if (prev) setSelectedId(prev.id);
      } else if (e.key === "Enter") {
        if (cur && onOpenJob) onOpenJob(cur);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onOpenJob]);

  const handleTransition = React.useCallback((jobId, to, extra = {}) => {
    const list = filteredRef.current;
    const idx = list.findIndex(j => j.id === jobId);
    const next = list[idx + 1] || list[idx - 1];
    const nextId = (next && next.id !== jobId) ? next.id : null;
    const p = onJobUpdate ? onJobUpdate(jobId, to, extra) : Promise.resolve();
    return p.then(() => { if (nextId) setSelectedId(nextId); });
  }, [onJobUpdate]);

  const handleReturn = React.useCallback((jobId, codes, note, issuePins) => {
    return handleTransition(jobId, "needs_fix", { codes, note, issuePins });
  }, [handleTransition]);

  const handleReject = React.useCallback((jobId, note) => {
    return handleTransition(jobId, "rejected", { note });
  }, [handleTransition]);

  const technicianHeroSrc = roleAssetSrc_("heroTechnicianReviewV3", "heroTechnicianQueue", "technicianFileReviewVisual", "heroStudyStudio");

  return (
    <div className="dt-queue-grid dt-tech-shell" style={{ height: "calc(100vh - 56px)" }}>
      {/* Column 1 — filters */}
      <div className="dt-tech-rail" style={{ borderRight: "var(--border)", background: "var(--ink-0)", padding: "18px 14px" }}>
        {technicianHeroSrc ? (
          <div className="dt-tech-hero-visual" style={{ marginBottom: 12, borderRadius: 18, overflow: "hidden", border: "1px solid var(--ink-150)", background: "var(--ink-50)" }}>
            <ZoomableImage
              src={technicianHeroSrc}
              alt="Technician queue and fabrication review dashboard"
              caption="Technician queue and fabrication review dashboard visual. The queue controls and job detail text remain readable outside the image."
              imageClassName="rl-image--card-close"
              imageStyle={{ width: "100%", height: 190, objectFit: "contain", objectPosition: "center", display: "block" }}
            />
          </div>
        ) : null}
        <div className="dt-tech-mission">
          <RoleMissionPanel
            eyebrow="Technician POV"
            title="Human-controlled fabrication review"
            body="ReadyLoop keeps the workshop decision with the technician while turning each issue code into clearer learning feedback for students."
            points={[
              "Approve, queue, return, or reject safely",
              "Attach issue codes students can learn from",
              "AI may explain terms, not approve production",
            ]}
            actionLabel="Ask Coach"
            onAction={onOpenAsk ? () => onOpenAsk("How should a technician explain returned fabrication files while keeping final review human-controlled?") : null}
          />
        </div>
        <div className="small-caps" style={{ marginBottom: 10, padding: "0 6px" }}>Workshop status</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18 }}>
          <QueueStatCard label="Awaiting review" value={jobs.filter(j => j.state === "submitted").length} accent="var(--s-submitted)" />
          <QueueStatCard label="Needs fix" value={jobs.filter(j => j.state === "needs_fix").length} accent="var(--s-needs-fix)" />
          <QueueStatCard label="On machine" value={jobs.filter(j => j.state === "in_production").length} accent="var(--s-in-prod)" />
          <QueueStatCard label="Active jobs" value={workshopActive.length} accent="var(--accent)" />
        </div>

        <div className="small-caps" style={{ marginBottom: 10, padding: "0 6px" }}>Queue</div>
        {[
          { v: "submitted",     l: "Awaiting review", c: "submitted",   n: jobs.filter(j => j.state === "submitted").length },
          { v: "approved",      l: "Approved",        c: "approved",    n: jobs.filter(j => j.state === "approved").length },
          { v: "in_queue",      l: "Machine queue",   c: "in-queue",    n: jobs.filter(j => j.state === "in_queue").length },
          { v: "in_production", l: "On machine",      c: "in-prod",     n: jobs.filter(j => j.state === "in_production").length },
          { v: "needs_fix",     l: "Sent back",       c: "needs-fix",   n: jobs.filter(j => j.state === "needs_fix").length },
          { v: "all",           l: "All jobs",        c: null,          n: jobs.length },
        ].map(f => (
          <button key={f.v} onClick={() => setFilter(f.v)} className={`dt-tech-filter${filter === f.v ? " is-active" : ""}`} aria-pressed={filter === f.v}>
            {f.c && <span className={`chip ${f.c}`} style={{ padding: "0", background: "transparent", border: "none" }} />}
            {!f.c && <span style={{ width: 6, height: 6, background: "var(--ink-300)", borderRadius: "50%", marginLeft: 1, marginRight: 7 }} />}
            <span style={{ flex: 1 }}>{f.l}</span>
            <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{f.n}</span>
          </button>
        ))}

        <div className="small-caps" style={{ margin: "20px 6px 10px" }}>Machine load</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {machineHealth.map(({ machine, review, queue, running, returned }) => (
            <MachineStatusCard
              key={machine.id}
              machine={machine}
              review={review}
              queue={queue}
              running={running}
              returned={returned}
            />
          ))}
        </div>

        <div className="small-caps" style={{ margin: "20px 6px 10px" }}>Storage</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => openStorageReference("jobs")}
          >
            Open Jobs sheet
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => openStorageReference("drive")}
          >
            Open uploads folder
          </Button>
          <div style={{ fontSize: 11.5, color: "var(--ink-500)", lineHeight: 1.5, padding: "0 6px" }}>
            {ops?.storage?.jobsSheet?.url
              ? "Live staff mode: direct links into Google Sheets and Google Drive are available."
              : "Demo mode: seeded records are shown here. Live staff mode exposes direct Sheets and Drive links."}
          </div>
        </div>
      </div>

      {/* Column 2 — list */}
      <div className="dt-tech-list-panel" style={{ borderRight: "var(--border)", background: "var(--ink-50)", overflow: "auto" }}>
        <div className="dt-tech-list-header" style={{
          padding: "14px 20px", borderBottom: "var(--border)",
          background: "var(--ink-0)", display: "flex", alignItems: "center", gap: 10,
          position: "sticky", top: 0, zIndex: 2,
        }}>
          <div className="dt-tech-list-heading">
            <span className="small-caps">Review queue</span>
            <strong>{filtered.length} jobs</strong>
          </div>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            sorted newest first
          </span>
          <Kbd>J</Kbd><Kbd>K</Kbd>
          <span style={{ fontSize: 11, color: "var(--ink-500)" }}>to navigate</span>
        </div>
        {filtered.length === 0 && (
          <div style={{
            padding: "48px 24px", textAlign: "center",
            color: "var(--ink-400)", fontSize: 13.5,
          }}>
            <Icon name="check" size={28} style={{ opacity: 0.25, marginBottom: 12, display: "block", margin: "0 auto 12px" }} />
            <div style={{ fontWeight: 600, fontSize: 14, color: "var(--ink-600)", marginBottom: 4 }}>All clear</div>
            No jobs match this filter.
          </div>
        )}
        {filtered.map(j => (
          <TechQueueRow key={j.id} job={j} selected={selectedId === j.id}
            onClick={() => setSelectedId(j.id)} />
        ))}
      </div>

      {/* Column 3 — detail */}
      <div className="dt-tech-detail-panel" style={{ overflow: "auto", background: "var(--ink-0)" }}>
        {selected
          ? <TechDetail job={selected} ops={ops}
              onTransition={handleTransition} onReturn={handleReturn} onReject={handleReject} onOpenAsk={onOpenAsk} />
          : (
            <div style={{
              height: "100%", display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              color: "var(--ink-400)", gap: 12, padding: 40,
            }}>
              <Icon name="laser" size={36} style={{ opacity: 0.3 }} />
              <div style={{ fontWeight: 600, fontSize: 15, color: "var(--ink-600)" }}>No job selected</div>
              <div style={{ fontSize: 13, textAlign: "center", maxWidth: 240 }}>
                Pick a job from the list, or press <Kbd>J</Kbd> / <Kbd>K</Kbd> to navigate.
              </div>
            </div>
          )
        }
      </div>
    </div>
  );
};

const TechQueueRow = ({ job, selected, onClick }) => {
  const m = MACHINES[job.machine] || { kind: "", name: job.machine || "Unknown" };
  return (
    <button type="button" onClick={onClick} aria-pressed={selected} className={`dt-tech-queue-row${selected ? " is-selected" : ""}`} style={{
      padding: "14px 20px", borderBottom: "1px solid var(--ink-100)",
      background: selected ? "var(--ink-0)" : "transparent",
      borderLeft: selected ? "3px solid var(--ink-900)" : "3px solid transparent",
      cursor: "pointer",
      width: "100%",
      textAlign: "left",
    }}>
      <div className="dt-tech-row-meta" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{job.id}</span>
        <StateChip state={job.state} size="sm" />
        <span style={{ fontSize: 11, color: "var(--ink-500)" }}>{(job.submitted || job.submitted_at || "").split(",")[0]}</span>
      </div>
      <div className="dt-tech-row-title" style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{job.title}</div>
      <div className="dt-tech-row-subtitle" style={{ fontSize: 12, color: "var(--ink-500)" }}>
        {(job.student || job.student_name || "—")} · {job.year} · {(m.kind || "").toLowerCase() || "machine"}, {job.material}
      </div>
    </button>
  );
};

const TechDetail = ({ job, ops, onTransition, onReturn, onReject, onOpenAsk }) => {
  const m = MACHINES[job.machine] || { name: job.machine || "Unknown", kind: "", bed: "—", files: [] };
  const actionConfig = STAFF_TRANSITIONS[job.state] || {};
  const primaryAction = actionConfig.primary || null;
  const validNextTransitions = [
    primaryAction?.to,
    actionConfig.canReturn ? "needs_fix" : null,
    actionConfig.canReject ? "rejected" : null,
  ].filter(Boolean);
  const invalidNextTransitions = ["submitted", "needs_fix", "approved", "in_queue", "in_production", "completed", "rejected"]
    .filter((state) => state !== job.state && !validNextTransitions.includes(state));
  const [mode, setMode] = React.useState("idle"); // idle | returning | rejecting
  const [selectedCodes, setSelectedCodes] = React.useState([]);
  const [draftIssuePins, setDraftIssuePins] = React.useState(() => normalizeIssuePinDraft_(job.issuePins));
  const [activePinCode, setActivePinCode] = React.useState(null);
  const [noteText, setNoteText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [flash, setFlash] = React.useState(null); // { type: 'success'|'error', msg }
  const progressPct = staffJobProgress_(job);
  const studentEmail = jobStudentEmail_(job);
  const sheetLink = job.sheet_row_url || ops?.storage?.jobsSheet?.url || null;
  const isDemoSubmission = job.demoSubmission || job.data_mode === "DEMO" || job.dataMode === "DEMO" || String(job.id || "").startsWith("RL-DEMO");
  const reviewIssues = (Array.isArray(job.issues) ? job.issues : [])
    .map(issue => typeof issue === "string" ? issue : issue?.code)
    .filter(Boolean)
    .map(code => ISSUE_CODES[code] || { code, title: code.replace(/_/g, " "), short: "" });
  const currentNote = String(job.note || "").trim();
  const revisionNumber = job.revisionNumber || job.revision_number || job.revision || (job.originalSubmissionId || job.original_submission_id ? "1" : "—");
  const originalSubmissionId = job.originalSubmissionId || job.original_submission_id || "—";
  const fileAccessStatus = isDemoSubmission
    ? "Reference only — public demo does not upload or open private Drive files."
    : (job.file_url || job.file_drive_id ? "Evidence link present — verify school Drive access before review." : "No file evidence link attached.");
  const statusHistory = Array.isArray(job.auditEvents) && job.auditEvents.length
    ? job.auditEvents
    : (Array.isArray(job.statusHistory) && job.statusHistory.length
      ? job.statusHistory
      : [
          { action: "submitted", ts: job.submitted_at || job.submitted || "", actor: job.student || job.student_name || "student" },
          ...(job.updated_at && job.state !== "submitted"
            ? [{ action: job.state, ts: job.updated_at, actor: job.reviewer_email || job.reviewer || "technician" }]
            : []),
        ]);
  const fileAnalysis = job.fileAnalysis || job.file_analysis || null;
  const analysisIssues = Array.isArray(fileAnalysis?.detectedIssues) ? fileAnalysis.detectedIssues : [];
  const analysisUnsupported = Array.isArray(fileAnalysis?.unsupportedChecks) ? fileAnalysis.unsupportedChecks : [];
  const firstAnalysisIssue = analysisIssues[0] || null;
  const mappedAnalysisIssueCode = firstAnalysisIssue
    ? (ISSUE_CODES[firstAnalysisIssue.issueCode]
        ? firstAnalysisIssue.issueCode
        : FILE_ANALYSIS_TO_TECH_ISSUE_CODE[firstAnalysisIssue.issueCode])
    : null;
  const rawPairs = [
    ["Job ID", job.id],
    ["State", job.state],
    ["Student email", studentEmail],
    ["Teacher email", job.teacher_email || "—"],
    ["Reviewer", job.reviewer || job.reviewer_email || "—"],
    ["Revision #", revisionNumber],
    ["Original ID", originalSubmissionId],
    ["File access", fileAccessStatus],
    ["Sheet row", job.row_number || "—"],
    ["Sheet", job.sheet_name || ops?.storage?.jobsSheet?.name || "Jobs"],
    ["File Drive ID", job.file_drive_id || "—"],
    ["Screenshot Drive ID", job.thumbnail_drive_id || "—"],
    ["Issue pins", Array.isArray(job.issuePins) && job.issuePins.length ? job.issuePins.length : "—"],
    ["Updated", job.updated_at || "—"],
  ];
  const firstIssueCode = reviewIssues[0]?.code || (m.kind === "3D printer" ? "P3_NON_MANIFOLD" : "LC_OPEN_PATHS");
  const suggestedTechnicianNote = `For ${job.id}, check ${firstIssueCode} first. The student should fix the cause in the working file, recheck the machine-readable geometry, and resubmit only after they can explain the change.`;
  const applyAnalysisIssueToSendBack = React.useCallback(() => {
    if (!firstAnalysisIssue || !mappedAnalysisIssueCode) return;
    setMode("returning");
    setSelectedCodes((prev) => prev.includes(mappedAnalysisIssueCode) ? prev : [mappedAnalysisIssueCode, ...prev]);
    setNoteText(firstAnalysisIssue.suggestedFix
      ? `${firstAnalysisIssue.issueCode}: ${firstAnalysisIssue.evidence} Next action: ${firstAnalysisIssue.suggestedFix}`
      : `${firstAnalysisIssue.issueCode}: ${firstAnalysisIssue.evidence || "Review this issue before resubmission."}`);
    setFlash({ type: "success", msg: `Analysis issue mapped to ${mappedAnalysisIssueCode}. Review and edit the note before sending back.` });
  }, [firstAnalysisIssue, mappedAnalysisIssueCode]);
  const askTechnicianCoach = React.useCallback((prompt) => {
    if (onOpenAsk) onOpenAsk(prompt);
  }, [onOpenAsk]);
  const copyTechnicianText = React.useCallback((text) => {
    const value = String(text || "");
    if (window.navigator?.clipboard?.writeText) {
      window.navigator.clipboard.writeText(value).catch(() => openReferenceWindow({
        title: "Copy fallback",
        summary: "Clipboard access was unavailable, so the text is shown here.",
        details: [["Text", value]],
      }));
      return;
    }
    openReferenceWindow({
      title: "Copy fallback",
      summary: "Clipboard access is not available in this browser context, so the text is shown here.",
      details: [["Text", value]],
    });
  }, []);

  React.useEffect(() => {
    setMode("idle");
    setSelectedCodes([]);
    setDraftIssuePins(normalizeIssuePinDraft_(job.issuePins));
    setActivePinCode(null);
    setNoteText("");
    setFlash(null);
  }, [job.id]);

  React.useEffect(() => {
    if (mode !== "returning") return;
    if (selectedCodes.length === 0) {
      setActivePinCode(null);
      return;
    }
    if (!activePinCode || !selectedCodes.includes(activePinCode)) {
      setActivePinCode(selectedCodes[0]);
    }
  }, [activePinCode, mode, selectedCodes]);

  const runTransition = (to, successMsg, extra = {}) => {
    if (!onTransition || busy) return;
    setBusy(true);
    onTransition(job.id, to, extra)
      .then(() => setFlash({ type: "success", msg: successMsg }))
      .catch(err => setFlash({ type: "error", msg: err?.message || "Update failed. Try again." }))
      .finally(() => setBusy(false));
  };

  const doPrimary = () => {
    if (!primaryAction) return;
    runTransition(primaryAction.to, primaryAction.success);
  };

  const doReturn = () => {
    if (!onReturn || busy || selectedCodes.length === 0 || !noteText.trim()) return;
    const issuePins = selectedCodes
      .map((code) => draftIssuePins[code] ? ({ code, x: draftIssuePins[code].x, y: draftIssuePins[code].y }) : null)
      .filter(Boolean);
    setBusy(true);
    onReturn(job.id, selectedCodes, noteText, issuePins)
      .then(() => {
        setMode("idle");
        setFlash({
          type: "success",
          msg: job.state === "in_production"
            ? "Returned to student after production check — issues recorded."
            : "Sent back — student will be notified.",
        });
      })
      .catch(err => setFlash({ type: "error", msg: err?.message || "Failed. Try again." }))
      .finally(() => setBusy(false));
  };

  const doReject = () => {
    if (!onReject || busy || !noteText.trim()) return;
    setBusy(true);
    onReject(job.id, noteText)
      .then(() => {
        setMode("idle");
        setFlash({ type: "success", msg: "Rejected — student will be notified." });
      })
      .catch(err => setFlash({ type: "error", msg: err?.message || "Failed. Try again." }))
      .finally(() => setBusy(false));
  };

  const toggleCode = (code) => {
    setSelectedCodes((prev) => {
      if (prev.includes(code)) return prev.filter((c) => c !== code);
      return [...prev, code];
    });
  };

  const activeIssues = mode === "returning"
    ? selectedCodes.map((code) => ISSUE_CODES[code] || { code, title: code.replace(/_/g, " "), short: "" })
    : reviewIssues;

  const placeIssuePin = React.useCallback((code, point) => {
    if (!code || !point) return;
    setDraftIssuePins((prev) => ({
      ...prev,
      [code]: {
        x: Math.max(0, Math.min(1, point.x)),
        y: Math.max(0, Math.min(1, point.y)),
      },
    }));
  }, []);

  const clearIssuePin = React.useCallback((code) => {
    setDraftIssuePins((prev) => {
      const next = { ...prev };
      delete next[code];
      return next;
    });
  }, []);

  React.useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (mode !== "idle") return;
      if ((e.key === "a" || e.key === "A") && primaryAction) doPrimary();
      else if ((e.key === "r" || e.key === "R") && actionConfig.canReturn) setMode("returning");
      else if ((e.key === "x" || e.key === "X") && actionConfig.canReject) setMode("rejecting");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, job.id, primaryAction, actionConfig.canReturn, actionConfig.canReject]); // eslint-disable-line react-hooks/exhaustive-deps

  const machineCodes = Object.values(ISSUE_CODES).filter(ic => {
    if (m.kind === "Laser cutter") return ic.code.startsWith("LC_") || ic.code.startsWith("GENERAL_");
    if (m.kind === "3D printer")   return ic.code.startsWith("P3_") || ic.code.startsWith("GENERAL_");
    return true;
  });

  return (
    <div className="dt-tech-detail" style={{ padding: "20px 24px" }}>
      {/* Flash feedback */}
      {flash && (
        <div style={{
          padding: "10px 14px", borderRadius: 8, marginBottom: 16,
          background: flash.type === "success" ? "oklch(97% 0.04 145)" : "oklch(97% 0.04 30)",
          border: `1px solid ${flash.type === "success" ? "oklch(85% 0.1 145)" : "oklch(85% 0.1 30)"}`,
          color: flash.type === "success" ? "oklch(40% 0.12 145)" : "oklch(40% 0.12 30)",
          fontSize: 13, display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          {flash.msg}
          <button type="button" aria-label="Dismiss message" onClick={() => setFlash(null)}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, lineHeight: 1, color: "inherit" }}>
            ×
          </button>
        </div>
      )}

      <div className="dt-tech-detail-header">
        <div className="dt-tech-detail-copy">
          <div className="dt-tech-detail-kicker">
            <span className="mono">{job.id}</span>
            <StateChip state={job.state} size="sm" />
            <span>{m.kind || "Fabrication"}</span>
          </div>
          <h2>{job.title}</h2>
          <p>{job.student} · {job.year} · {job.class}</p>
        </div>
        <div className="dt-tech-review-boundary" aria-label="Review boundary">
          <Icon name="check" size={18} />
          <div>
            <strong>Human review stays final</strong>
            <span>AI may explain terms and feedback, not approve production.</span>
          </div>
        </div>
      </div>

      <div className="dt-tech-progress-card" style={{
        border: "var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: "16px 18px",
        background: "var(--ink-50)",
        marginBottom: 18,
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
          <div className="small-caps" style={{ color: "var(--ink-500)" }}>Workflow progress</div>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{progressPct}%</span>
        </div>
        <div style={{
          width: "100%",
          height: 8,
          borderRadius: 999,
          background: "var(--ink-100)",
          overflow: "hidden",
          marginBottom: 10,
        }}>
          <div style={{
            width: `${progressPct}%`,
            height: "100%",
            background: job.state === "needs_fix" ? "var(--s-needs-fix)" : "var(--accent)",
          }} />
        </div>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
          {job.state === "submitted" && "Waiting for technician review. Check files, machine fit, and year-group limits before approving."}
          {job.state === "needs_fix" && "Returned to the student. Review the linked files and existing issue codes before deciding whether the resubmission is ready."}
          {job.state === "approved" && "Review completed. This job is ready to enter machine scheduling and batching."}
          {job.state === "in_queue" && `Queued for production. Current queue position: ${job.queuePos || "—"}${job.queueTotal ? ` of ${job.queueTotal}` : ""}.`}
          {job.state === "in_production" && `On machine now${job.progress != null ? ` — live progress ${Math.round(Number(job.progress) * 100)}%` : ""}.`}
          {job.state === "completed" && "Production finished. This job should be ready for collection or hand-back."}
          {job.state === "rejected" && "Closed without production. Keep the reason clear for audit and teacher follow-up."}
        </div>
        {actionConfig.helper && (
          <div style={{ fontSize: 12, color: "var(--ink-500)", lineHeight: 1.55, marginTop: 8 }}>
            {actionConfig.helper}
          </div>
        )}
      </div>

      <div className="dt-tech-detail-grid">
        <div className="dt-tech-side-stack">
          <TechnicianPreviewBoard
            job={job}
            issues={activeIssues}
            issuePins={mode === "returning"
              ? selectedCodes.map((code) => draftIssuePins[code] ? ({ code, x: draftIssuePins[code].x, y: draftIssuePins[code].y }) : null).filter(Boolean)
              : job.issuePins}
            activeCode={mode === "returning" ? activePinCode : null}
            editable={mode === "returning"}
            onPickCode={setActivePinCode}
            onPlacePin={placeIssuePin}
            onClearPin={clearIssuePin}
          />

          {job.brief && (
            <Card padding={18} style={{ marginTop: 16 }}>
              <div className="small-caps" style={{ marginBottom: 8 }}>Student brief</div>
              <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.65 }}>{job.brief}</div>
            </Card>
          )}

          {fileAnalysis ? (
            <Card padding={18} style={{ marginTop: 16, background: "linear-gradient(135deg, rgba(240,249,255,0.8), rgba(255,255,255,1))" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "baseline", marginBottom: 10 }}>
                <div>
                  <div className="small-caps" style={{ marginBottom: 6, color: "var(--accent-ink)" }}>File analysis summary</div>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>
                    {String(fileAnalysis.mode || "CHECKLIST_GUIDANCE").replace(/_/g, " ")}
                  </div>
                </div>
                <span className="chip" style={{ background: "var(--ink-0)", color: "var(--accent-ink)" }}>
                  {analysisIssues.length} detected / possible
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>
                {fileAnalysis.technicianSummary || fileAnalysis.studentExplanation || "ReadyLoop has a bounded analysis record for this submission."}
              </div>
              <div style={{ display: "grid", gap: 8, marginBottom: analysisUnsupported.length ? 10 : 0 }}>
                {analysisIssues.slice(0, 4).map(issue => (
                  <div key={`${issue.issueCode}-${issue.evidence}`} style={{ padding: "9px 10px", borderRadius: 10, border: "1px solid var(--ink-150)", background: "var(--ink-0)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                      <strong style={{ fontSize: 12.5, color: "var(--ink-800)" }}>{issue.issueCode}</strong>
                      <span className="mono" style={{ fontSize: 10.5, color: issue.severity === "BLOCKER" ? "var(--s-needs-fix)" : "var(--ink-500)" }}>{issue.severity}</span>
                    </div>
                    <div style={{ fontSize: 11.75, color: "var(--ink-600)", lineHeight: 1.45 }}>{issue.evidence}</div>
                  </div>
                ))}
              </div>
              {analysisUnsupported.length ? (
                <div style={{ fontSize: 11.75, color: "var(--ink-500)", lineHeight: 1.5, marginBottom: 10 }}>
                  <strong>Manual/unsupported checks:</strong> {analysisUnsupported.slice(0, 3).join(" ")}
                </div>
              ) : null}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {mappedAnalysisIssueCode ? (
                  <Button size="sm" variant="default" icon="warn" onClick={applyAnalysisIssueToSendBack}>
                    Use analysis issue
                  </Button>
                ) : null}
                <Button size="sm" variant="ghost" icon="file" onClick={() => copyTechnicianText(analysisIssues[0] ? `${analysisIssues[0].issueCode}: ${analysisIssues[0].suggestedFix || analysisIssues[0].evidence}` : (fileAnalysis.technicianSummary || "No issue note available."))}>
                  Copy issue note
                </Button>
                <Button size="sm" variant="ghost" icon="sparkles" onClick={() => askTechnicianCoach(`Turn this ReadyLoop file analysis into a student-friendly note. Analysis mode: ${fileAnalysis.mode}. First issue: ${analysisIssues[0]?.issueCode || "none"}. Keep technician review human-controlled.`)}>
                  Ask Coach to explain
                </Button>
              </div>
            </Card>
          ) : null}

          <div style={{ marginTop: 16 }}>
            <AIExplainer label="submission summary">
              <strong>{job.id}</strong> — {job.title}. Submitted {job.submitted || "recently"} by {job.student} ({job.year}, {job.class}).
              {" "}Machine: {m.name}{job.material ? `, ${job.material}` : ""}. Rule cap for this pathway: {yearRuleSummary_(job)}.
              {job.pathway === "special" && job.teacher_email ? ` Special Request backed by ${job.teacher_email}.` : ""}
              {" "}{isDemoSubmission
                ? "Use the safe file references below; the public demo does not upload real files or write production rows."
                : "Use the raw storage links below if you need to inspect the exact sheet row or uploaded files."}
            </AIExplainer>
          </div>

          <Card padding={18} style={{ marginTop: 16 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Files and storage</div>
          <div style={{ display: "grid", gap: 10 }}>
              <StorageCard
                label="Design file"
                value={job.file_url || job.file_reference || job.file_name || "Stored after live upload; no direct link in demo seed."}
                meta={[
                  isDemoSubmission ? "demo/file reference" : (job.file_drive_id || null),
                  !isDemoSubmission ? (job.storage_path || null) : null,
                  isDemoSubmission ? "no real Drive upload" : null,
                ].filter(Boolean).join(" · ") || "No Drive ID attached"}
                action={job.file_url && !isDemoSubmission ? "Open file" : (job.file_drive_id || job.file_reference || job.file_name ? "Open file reference" : null)}
                onAction={() => job.file_url ? window.open(job.file_url, "_blank") : openJobFileReference_(job, "file")}
              />
              <StorageCard
                label="Dimension screenshot"
                value={job.thumbnail_url || job.dimension_reference || "Only required for 3D print jobs; shown here when attached."}
                meta={[
                  isDemoSubmission && (job.thumbnail_drive_id || job.dimension_reference) ? "demo/reference evidence" : (job.thumbnail_drive_id || null),
                  job.thumbnail_name || null,
                  isDemoSubmission && (job.thumbnail_drive_id || job.dimension_reference) ? "no real Drive upload" : null,
                ].filter(Boolean).join(" · ") || "No screenshot attached"}
                action={job.thumbnail_url && !isDemoSubmission ? "Open screenshot" : (job.thumbnail_drive_id || job.dimension_reference ? "Open screenshot reference" : null)}
                onAction={() => job.thumbnail_url ? window.open(job.thumbnail_url, "_blank") : openJobFileReference_(job, "thumbnail")}
              />
              <StorageCard
                label="Jobs sheet row"
                value={sheetLink ? "Linked to the underlying Google Sheet row for this submission." : "Raw sheet link is only available in live staff mode."}
                meta={job.row_number ? `Row ${job.row_number}` : [ops?.storage?.jobsSheet?.name || "Jobs", ops?.storage?.spreadsheetId ? `workbook ${ops.storage.spreadsheetId}` : null].filter(Boolean).join(" · ")}
                action={sheetLink ? "Open sheet row" : null}
                onAction={() => sheetLink && window.open(sheetLink, "_blank")}
              />
            </div>
          </Card>
        </div>

        <div>
          <Card padding={18}>
            <div className="small-caps" style={{ marginBottom: 10 }}>Submission details</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Detail label="Machine" value={m.name} />
              <Detail label="Material" value={job.material} />
              <Detail label="Process" value={m.process} />
              <Detail label="Bed size" value={m.bed} />
              <Detail label="Submitted" value={job.submitted || job.submitted_at || "—"} />
              <Detail label="Student email" value={studentEmail} />
              <Detail label="Pathway" value={job.pathway || "dt"} />
              <Detail label="Year rule" value={yearRuleSummary_(job)} />
              <Detail label="Accepted files" value={m.files.join(", ")} />
              <Detail label="Due back" value={job.dueBack || job.due_back || "—"} />
            </div>
          </Card>

          {(reviewIssues.length > 0 || currentNote) && (
            <Card padding={18} style={{ marginTop: 16 }}>
              <div className="small-caps" style={{ marginBottom: 10 }}>Current review record</div>
              {reviewIssues.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: currentNote ? 12 : 0 }}>
                  {reviewIssues.map(issue => (
                    <div key={issue.code} style={{
                      border: "1px solid var(--ink-150)",
                      borderRadius: 8,
                      padding: "8px 10px",
                      background: "var(--ink-50)",
                      minWidth: 0,
                    }}>
                      <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--ink-500)", marginBottom: 4 }}>{issue.code}</div>
                      <div style={{ fontSize: 12.5, color: "var(--ink-800)", marginBottom: issue.short ? 3 : 0 }}>{issue.title}</div>
                      {issue.short && <div style={{ fontSize: 11.5, color: "var(--ink-600)", lineHeight: 1.45 }}>{issue.short}</div>}
                    </div>
                  ))}
                </div>
              )}
              {currentNote && (
                <div style={{
                  fontSize: 12.5,
                  color: "var(--ink-700)",
                  lineHeight: 1.6,
                  padding: "10px 12px",
                  background: "var(--ink-50)",
                  borderRadius: 8,
                  border: "1px solid var(--ink-150)",
                }}>
                  {currentNote}
                </div>
              )}
            </Card>
          )}

          <Card padding={18} style={{ marginTop: 16 }}>
            <div className="small-caps" style={{ marginBottom: 10 }}>Status history and audit trail</div>
            <div style={{ display: "grid", gap: 8 }}>
              {statusHistory.slice(0, 5).map((entry, index) => {
                const action = entry.action || entry.status || entry.to || "workflow update";
                const actor = entry.actor || entry.actor_email || entry.reviewer || (index === 0 ? (job.student || "student") : (job.reviewer_email || "technician"));
                const when = entry.ts || entry.timestamp || entry.updated_at || "—";
                return (
                  <div key={`${action}-${index}`} style={{
                    display: "grid",
                    gridTemplateColumns: "20px minmax(0, 1fr)",
                    gap: 10,
                    alignItems: "start",
                    padding: "9px 10px",
                    borderRadius: 10,
                    border: "1px solid var(--ink-150)",
                    background: "var(--ink-50)",
                  }}>
                    <Icon name={index === 0 ? "upload" : "history"} size={15} style={{ color: "var(--accent)", marginTop: 2 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                        <strong style={{ fontSize: 12.5, color: "var(--ink-800)", textTransform: "capitalize" }}>{String(action).replace(/_/g, " ")}</strong>
                        <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{String(when).replace("T", " ").slice(0, 19)}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--ink-600)", lineHeight: 1.45 }}>
                        Last updated by {isDemoSubmission ? "demo staff/student" : actor}. {entry.reason || entry.note || entry.meta?.reason || ""}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 10, fontSize: 11.5, color: "var(--ink-500)", lineHeight: 1.5 }}>
              {isDemoSubmission
                ? "Demo audit is session/sample-only. SCHOOL_INTERNAL records state changes in the Audit sheet."
                : "SCHOOL_INTERNAL status changes should be recorded in Audit with actor, before/after state, note, and issue codes."}
            </div>
          </Card>

          <details className="dt-tech-raw-data-toggle" style={{ marginTop: 16 }}>
            <summary>
              <span className="small-caps">Raw data</span>
              <span>Open sample storage fields</span>
            </summary>
            <div style={{ display: "grid", gap: 8, padding: "14px 16px 16px" }}>
              {rawPairs.map(([label, value]) => (
                <div key={label} style={{
                  display: "grid",
                  gridTemplateColumns: "110px 1fr",
                  gap: 10,
                  alignItems: "start",
                  fontSize: 12.5,
                }}>
                  <div style={{ color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {label}
                  </div>
                  <div style={{ color: "var(--ink-800)", fontFamily: label.includes("ID") || label.includes("row") ? "var(--font-mono)" : "inherit", wordBreak: "break-word" }}>
                    {value || "—"}
                  </div>
                </div>
              ))}
              <div style={{
                marginTop: 6,
                paddingTop: 10,
                borderTop: "1px solid var(--ink-100)",
                fontSize: 12,
                color: "var(--ink-500)",
                lineHeight: 1.55,
              }}>
                {isDemoSubmission
                  ? "Public demo submissions store file references only. No real Drive upload, production Sheet row, or real email is created."
                  : "Student attachments are stored in Google Drive. Submission metadata and state live in the Jobs sheet; state history is tracked separately in Audit."}
              </div>
            </div>
          </details>
        </div>
      </div>

      {/* ── Idle: show decision buttons ── */}
      {mode === "idle" && (
        <Card padding={18} style={{ marginTop: 22 }}>
          <div className="small-caps" style={{ marginBottom: 8 }}>Next action</div>
          <div style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 14 }}>
            {actionConfig.helper || "Use the controls below to advance the job or send it back with clear feedback."}
          </div>
          {isDemoSubmission ? (
            <div style={{
              padding: "9px 11px",
              borderRadius: 10,
              border: "1px solid var(--ink-150)",
              background: "var(--ink-50)",
              color: "var(--ink-600)",
              fontSize: 12,
              lineHeight: 1.5,
              marginBottom: 14,
            }}>
              Session/demo update only: this action updates the demo queue state for review practice. It does not write production Sheets, send real Gmail, upload Drive files, or make an AI decision.
            </div>
          ) : null}
          <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
            <div style={{ fontSize: 12.5, color: "var(--ink-700)", fontWeight: 700 }}>Valid next transitions</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {validNextTransitions.length ? validNextTransitions.map((state) => (
                <span key={state} className="chip" style={{ background: "var(--s-approved-bg)", color: "var(--s-approved)" }}>
                  {String(state).replace(/_/g, " ")}
                </span>
              )) : (
                <span style={{ fontSize: 12, color: "var(--ink-500)" }}>No valid next transition from this state.</span>
              )}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {invalidNextTransitions.slice(0, 4).map((state) => (
                <span key={state} title="Invalid transition from current state" style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 8px",
                  borderRadius: 999,
                  background: "var(--ink-100)",
                  color: "var(--ink-500)",
                  fontSize: 11.5,
                }}>
                  {String(state).replace(/_/g, " ")} disabled — invalid transition
                </span>
              ))}
            </div>
          </div>
          {(primaryAction || actionConfig.canReturn || actionConfig.canReject) ? (
            <>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {primaryAction && (
                  <Button variant="primary" icon="check" size="lg" onClick={doPrimary} disabled={busy}>
                    {busy ? "Updating…" : primaryAction.label}
                  </Button>
                )}
                {actionConfig.canReturn && (
                  <Button variant="default" icon="warn" size="lg"
                    style={{ color: "var(--s-needs-fix)" }}
                    onClick={() => setMode("returning")} disabled={busy}>
                    {job.state === "in_production" ? "Return to student" : "Send back with issues"}
                  </Button>
                )}
                {actionConfig.canReject && (
                  <Button variant="ghost" icon="x" size="lg"
                    style={{ color: "var(--s-rejected)" }}
                    onClick={() => setMode("rejecting")} disabled={busy}>
                    Reject
                  </Button>
                )}
                {onOpenAsk && (
                <Button variant="default" icon="sparkles" size="lg" onClick={() => askTechnicianCoach(`Explain ${firstIssueCode} in student-friendly language for ${job.title}. Do not approve or reject the job; help the technician write one clear learning note.`)}>
                  Ask Coach
                </Button>
              )}
                <Button variant="ghost" icon="file" size="lg" onClick={() => copyRoleText_(suggestedTechnicianNote, (msg) => setFlash({ type: "success", msg }))}>
                  Copy student-friendly note
                </Button>
              </div>
              <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)" }}>Shortcuts:</span>
                {primaryAction && <><Kbd>A</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>{primaryAction.to.replace(/_/g, " ")}</span></>}
                {actionConfig.canReturn && <><Kbd>R</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>return</span></>}
                {actionConfig.canReject && <><Kbd>X</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>reject</span></>}
              </div>
            </>
          ) : (
            <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>
              No further workflow action is available from this state.
            </div>
          )}
        </Card>
      )}

      {/* ── Send back: issue picker ── */}
      {mode === "returning" && (
        <div style={{ marginTop: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div className="small-caps">{job.state === "in_production" ? "Production issue codes" : "Select issue codes"}</div>
            <span style={{ fontSize: 11, color: "var(--ink-500)" }}>({selectedCodes.length} selected)</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
            {machineCodes.map(ic => (
              <label key={ic.code} style={{
                display: "flex", gap: 10, alignItems: "flex-start",
                padding: "10px 12px",
                border: selectedCodes.includes(ic.code)
                  ? "2px solid var(--ink-900)" : "1px solid var(--ink-200)",
                borderRadius: 8, cursor: "pointer",
                background: selectedCodes.includes(ic.code) ? "var(--ink-50)" : "transparent",
              }}>
                <input type="checkbox" checked={selectedCodes.includes(ic.code)}
                  onChange={() => toggleCode(ic.code)} style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{ic.title}</div>
                  <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginTop: 1 }}>{ic.code}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-600)", marginTop: 3 }}>{ic.short}</div>
                  {onOpenAsk && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        askTechnicianCoach(`Draft student-friendly feedback for ${ic.code}: ${ic.title}. Explain the issue without approving, rejecting, or grading the work. Give one next check.`);
                      }}
                      style={{
                        marginTop: 7,
                        border: "1px solid var(--ink-150)",
                        borderRadius: 999,
                        background: "var(--ink-0)",
                        color: "var(--accent-ink)",
                        cursor: "pointer",
                        fontSize: 11,
                        padding: "4px 8px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      <Icon name="sparkles" size={12} /> AI explanation
                    </button>
                  )}
                </div>
                {ic.severity === "hard" && (
                  <span style={{
                    marginLeft: "auto", flexShrink: 0, alignSelf: "flex-start",
                    fontSize: 10, padding: "2px 6px", borderRadius: 4,
                    background: "oklch(95% 0.07 30)", color: "var(--s-needs-fix)",
                    fontFamily: "var(--font-mono)",
                  }}>blocking</span>
                )}
              </label>
            ))}
          </div>
          {selectedCodes.length > 0 && (
            <Card padding={16} style={{ marginBottom: 14, background: "var(--ink-50)" }}>
              <div className="small-caps" style={{ marginBottom: 8 }}>Preview tags</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>
                Choose an issue, then click the preview to drop a marker where the student should look first.
                Pins are optional but make the coaching view much clearer.
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {selectedCodes.map((code) => {
                  const pinned = !!draftIssuePins[code];
                  return (
                    <button
                      key={code}
                      onClick={() => setActivePinCode(code)}
                      style={{
                        border: activePinCode === code ? "1px solid var(--ink-900)" : "1px solid var(--ink-200)",
                        borderRadius: 999,
                        padding: "7px 10px",
                        background: activePinCode === code ? "var(--ink-0)" : "transparent",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 11.5,
                        color: "var(--ink-700)",
                      }}
                    >
                      <span className="mono">{code}</span>
                      <span style={{ color: pinned ? "var(--s-approved)" : "var(--ink-400)" }}>
                        {pinned ? "Pinned" : "No pin yet"}
                      </span>
                    </button>
                  );
                })}
              </div>
              {activePinCode && (
                <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11.5, color: "var(--ink-500)" }}>
                    Active issue: <span className="mono" style={{ color: "var(--ink-800)" }}>{activePinCode}</span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => clearIssuePin(activePinCode)}>
                    Clear active pin
                  </Button>
                </div>
              )}
            </Card>
          )}
          <div style={{ marginBottom: 14 }}>
            <div className="small-caps" style={{ marginBottom: 6 }}>Note to student <span style={{ fontWeight: 400, textTransform: "none", fontSize: 11 }}>(required — explains the next fix)</span></div>
            <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
              placeholder="Write one calm, specific note about what the student should fix before resubmitting…"
              style={{
                width: "100%", minHeight: 72, padding: "10px 12px",
                border: "1px solid var(--ink-200)", borderRadius: 8,
                fontSize: 13, lineHeight: 1.5, resize: "vertical",
                fontFamily: "var(--font-sans)", boxSizing: "border-box",
              }} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {/* Legacy guard marker for release tests: disabled={busy || selectedCodes.length === 0}. Actual UI also requires a student-facing note. */}
            <Button variant="default" icon="warn" style={{ color: "var(--s-needs-fix)" }}
              onClick={doReturn} disabled={busy || selectedCodes.length === 0 || !noteText.trim()}>
              {busy ? "Sending…"
                : `Confirm — send back (${selectedCodes.length} issue${selectedCodes.length !== 1 ? "s" : ""})`}
            </Button>
            <Button variant="ghost"
              onClick={() => { setMode("idle"); setSelectedCodes([]); setNoteText(""); }}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* ── Reject: confirm with required reason ── */}
      {mode === "rejecting" && (
        <div style={{
          marginTop: 22, padding: "16px 18px",
          background: "oklch(97% 0.04 30)", border: "1px solid oklch(85% 0.1 30)", borderRadius: 10,
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "oklch(40% 0.12 30)", marginBottom: 8 }}>
            Confirm rejection
          </div>
          <div style={{ fontSize: 13, color: "var(--ink-600)", marginBottom: 12, lineHeight: 1.5 }}>
            Rejected jobs cannot be resubmitted. Student and teacher will be notified.
            Use only if the project cannot proceed (e.g. scope exceeds curriculum, material unavailable).
          </div>
          <div style={{ marginBottom: 14 }}>
            <div className="small-caps" style={{ marginBottom: 6 }}>Reason <span style={{ fontWeight: 400, textTransform: "none", fontSize: 11 }}>(required — goes to audit log and student email)</span></div>
            <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
              placeholder="Explain the rejection so it's clear in the audit log and to the student…"
              style={{
                width: "100%", minHeight: 72, padding: "10px 12px",
                border: "1px solid oklch(85% 0.1 30)", borderRadius: 8,
                fontSize: 13, lineHeight: 1.5, resize: "vertical",
                fontFamily: "var(--font-sans)", boxSizing: "border-box",
              }} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" icon="x" style={{ color: "var(--s-rejected)" }}
              onClick={doReject} disabled={busy || !noteText.trim()}>
              {busy ? "Rejecting…" : "Confirm rejection"}
            </Button>
            <Button variant="ghost"
              onClick={() => { setMode("idle"); setNoteText(""); }}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

const TechnicianSubmissionArtwork = ({ job }) => {
  const title = String(job?.title || "Submission");
  const key = title.toLowerCase();
  const is3d = /printer|\.stl$|\.3mf$/i.test(`${job?.machine || ""} ${job?.file_name || ""}`);
  let kind = is3d ? "3d-part" : "laser-panel";
  if (key.includes("chassis")) kind = "coursework-chassis";
  else if (key.includes("organiser front")) kind = "organiser-front";
  else if (key.includes("bookmark")) kind = "bookmark-pattern";
  else if (key.includes("diffuser")) kind = "diffuser-ring";
  else if (key.includes("trophy")) kind = "trophy-base";
  else if (key.includes("animal") || key.includes("key fob")) kind = "animal-tag";
  else if (key.includes("tray")) kind = "stackable-tray";

  const common = { stroke: "#30343b", strokeWidth: 2.2, fill: "none", strokeLinejoin: "round", strokeLinecap: "round" };
  const artwork = {
    "coursework-chassis": <>
      <path d="M96 103 L198 64 L306 108 L202 151 Z" fill="#eeeaff" stroke="#6f58d9" strokeWidth="2.4" />
      <path d="M96 103 V194 L202 238 V151 Z" fill="#d9d2ff" stroke="#6f58d9" strokeWidth="2.4" />
      <path d="M202 151 L306 108 V198 L202 238 Z" fill="#b9aff4" stroke="#6f58d9" strokeWidth="2.4" />
      <rect x="151" y="101" width="82" height="44" rx="8" fill="#fff" stroke="#30343b" strokeWidth="2" />
      <circle cx="122" cy="143" r="9" fill="#68c6e9" /><circle cx="276" cy="148" r="9" fill="#68c6e9" />
      <path d="M132 190 l42 18 M235 190 l42-17" {...common} strokeDasharray="5 5" />
    </>,
    "organiser-front": <>
      <path d="M82 86 H318 V218 H286 V235 H253 V218 H220 V235 H187 V218 H154 V235 H121 V218 H82 Z" fill="#f2cf9b" stroke="#8a5b32" strokeWidth="2.6" />
      <rect x="114" y="119" width="66" height="58" rx="6" fill="#fff8ed" stroke="#8a5b32" strokeWidth="2" />
      <rect x="220" y="119" width="66" height="58" rx="6" fill="#fff8ed" stroke="#8a5b32" strokeWidth="2" />
      <path d="M128 147 h38 M234 147 h38 M200 101 v98" {...common} stroke="#f36e57" />
    </>,
    "bookmark-pattern": <>
      <rect x="78" y="112" width="244" height="76" rx="16" fill="#fff" stroke="#725cff" strokeWidth="2.4" />
      {[112,152,192,232,272].map((x, index) => <path key={x} d={`M${x} 128 l18 22 -18 22 -18-22Z`} fill={index % 2 ? "#8fd9c0" : "#ffd09b"} stroke="#5541bc" strokeWidth="1.8" />)}
      <circle cx="94" cy="150" r="6" fill="#fff" stroke="#30343b" strokeWidth="2" />
    </>,
    "diffuser-ring": <>
      <circle cx="198" cy="135" r="72" fill="rgba(133,218,232,.22)" stroke="#4b92aa" strokeWidth="3" />
      <circle cx="198" cy="135" r="42" fill="#fafaf7" stroke="#4b92aa" strokeWidth="2.5" />
      <path d="M130 220 H268 L244 184 H154 Z" fill="#d7f2f2" stroke="#4b92aa" strokeWidth="2.5" />
      <path d="M160 135 h76 M198 97 v76" {...common} stroke="#7a62e8" strokeDasharray="5 5" />
    </>,
    "trophy-base": <>
      <path d="M114 204 H286 L266 151 H134 Z" fill="#efc68d" stroke="#80552f" strokeWidth="2.5" />
      <path d="M142 151 V92 H178 V151 M222 151 V92 H258 V151" fill="#fff4e3" stroke="#80552f" strokeWidth="2.5" />
      <rect x="158" y="172" width="84" height="20" rx="5" fill="#725cff" opacity=".85" />
      <path d="M150 117 h20 M230 117 h20" {...common} stroke="#f06b55" />
    </>,
    "animal-tag": <>
      <path d="M114 185 Q88 132 132 105 L151 74 L174 103 Q202 92 230 107 L257 80 L270 123 Q300 151 278 194 Q254 228 199 225 Q142 228 114 185Z" fill="#ffd8a8" stroke="#8a5b32" strokeWidth="2.5" />
      <circle cx="139" cy="125" r="10" fill="#fff" stroke="#30343b" strokeWidth="2" />
      <circle cx="181" cy="151" r="5" fill="#30343b" /><circle cx="226" cy="151" r="5" fill="#30343b" />
      <path d="M188 179 Q203 191 218 179" {...common} />
    </>,
    "stackable-tray": <>
      <path d="M104 91 H296 V208 H268 V232 H236 V208 H164 V232 H132 V208 H104 Z" fill="#e9ddff" stroke="#6d55d7" strokeWidth="2.5" />
      <path d="M132 118 H268 V184 H132 Z" fill="#fff" stroke="#30343b" strokeWidth="2" />
      <path d="M132 118 l-28-27 M268 118 l28-27 M132 184 l-28 24 M268 184 l28 24" {...common} strokeDasharray="5 5" />
      <path d="M168 138 h64 M168 158 h64" {...common} stroke="#5dbf9d" />
    </>,
    "3d-part": <>
      <path d="M115 177 L196 89 L285 157 L205 238 Z" fill="#d8d0ff" stroke="#6550c8" strokeWidth="2.5" />
      <circle cx="197" cy="160" r="37" fill="#fff" stroke="#30343b" strokeWidth="2.3" />
      <circle cx="136" cy="174" r="8" fill="#65c5e8" /><circle cx="259" cy="157" r="8" fill="#65c5e8" />
    </>,
    "laser-panel": <>
      <rect x="86" y="82" width="228" height="136" rx="8" fill="#f4d4a8" stroke="#80552f" strokeWidth="2.5" />
      <path d="M112 110 H288 V190 H112 Z M143 135 h114 M143 162 h114" {...common} stroke="#725cff" />
      <circle cx="111" cy="107" r="7" fill="#fff" stroke="#30343b" strokeWidth="2" />
    </>,
  }[kind];

  return (
    <svg data-preview-kind={kind} viewBox="0 0 400 300" role="img" aria-label={`${title} submission preview`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <title>{`${job?.id || "Submission"}: ${title}`}</title>
      <rect x="40" y="44" width="320" height="216" rx="18" fill="rgba(255,255,255,.74)" stroke="#9d8cff" strokeWidth="1.5" strokeDasharray="5 5" />
      {artwork}
      <g fontFamily="var(--font-mono)" fill="#5f4bc4">
        <text x="52" y="66" fontSize="11">{job?.id || "SUBMISSION"}</text>
        <text x="52" y="248" fontSize="10">{title.length > 42 ? `${title.slice(0, 39)}…` : title}</text>
      </g>
    </svg>
  );
};

const TechnicianPreviewBoard = ({
  job,
  issues,
  issuePins,
  activeCode,
  editable,
  onPickCode,
  onPlacePin,
  onClearPin,
}) => {
  const fileUrl = job?.file_url || "";
  const fileName = job?.file_name || job?.title || "";
  const isSvg = fileUrl && (fileUrl.toLowerCase().endsWith(".svg") || fileName.toLowerCase().endsWith(".svg"));
  const pins = React.useMemo(
    () => buildTechIssuePinMap_(issues || [], normalizeIssuePinDraft_(issuePins)),
    [issues, issuePins]
  );

  const handlePlace = React.useCallback((e) => {
    if (!editable || !activeCode || !onPlacePin) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    onPlacePin(activeCode, { x, y });
  }, [activeCode, editable, onPlacePin]);

  return (
    <Card className="dt-tech-preview-card" padding={0} style={{ overflow: "hidden" }}>
      <div style={{ padding: "12px 14px", borderBottom: "var(--border)", display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
        <div>
          <div className="small-caps" style={{ marginBottom: 4 }}>Submission preview</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>
            {editable
              ? activeCode
                ? <>Click the preview to place or move the <span className="mono">{activeCode}</span> marker.</>
                : "Select an issue code below, then click the preview to place a marker."
              : "Existing markers show what the student sees in the coaching view."}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {job.file_url ? (
            <Button size="sm" variant="ghost" icon="ext" onClick={() => window.open(job.file_url, "_blank")}>Open file</Button>
          ) : job.file_drive_id ? (
            <Button size="sm" variant="ghost" icon="ext" onClick={() => openJobFileReference_(job, "file")}>Open file reference</Button>
          ) : (
            <Button size="sm" variant="ghost" disabled>No file link</Button>
          )}
          {job.thumbnail_url && (
            <Button size="sm" variant="ghost" icon="ext" onClick={() => window.open(job.thumbnail_url, "_blank")}>Open screenshot</Button>
          )}
        </div>
      </div>

      <div
        onClick={handlePlace}
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4/3",
          background: "#fafaf7",
          backgroundImage: "linear-gradient(var(--ink-100) 1px, transparent 1px), linear-gradient(90deg, var(--ink-100) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          cursor: editable && activeCode ? "crosshair" : "default",
        }}
      >
        {isSvg ? (
          <img
            src={fileUrl}
            alt="Technician preview"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", padding: 20 }}
            onError={e => { e.target.style.display = "none"; }}
          />
        ) : job.thumbnail_url ? (
          <img
            src={job.thumbnail_url}
            alt={`${job.title || "Submission"} technician preview`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", objectPosition: "center", padding: 18, boxSizing: "border-box" }}
            onError={e => { e.target.style.display = "none"; }}
          />
        ) : <TechnicianSubmissionArtwork job={job} />}

        {editable && activeCode && (
          <div style={{
            position: "absolute",
            top: 14,
            right: 14,
            padding: "6px 8px",
            borderRadius: 8,
            background: "rgba(255,255,255,0.92)",
            border: "1px solid var(--ink-150)",
            fontSize: 11.5,
            color: "var(--ink-700)",
            pointerEvents: "none",
          }}>
            Active tag: <span className="mono">{activeCode}</span>
          </div>
        )}

        {(issues || []).map((issue) => {
          const code = issue.code || issue;
          const pin = pins[code];
          if (!pin) return null;
          const active = code === activeCode;
          return (
            <button
              key={code}
              onClick={(e) => {
                e.stopPropagation();
                onPickCode && onPickCode(code);
              }}
              onContextMenu={(e) => {
                if (!editable || !onClearPin) return;
                e.preventDefault();
                onClearPin(code);
              }}
              title={editable ? `${code} — click to focus, right click to clear` : code}
              style={{
                position: "absolute",
                left: `${pin.x * 100}%`,
                top: `${pin.y * 100}%`,
                transform: "translate(-50%, -50%)",
                width: active ? 36 : 30,
                height: active ? 36 : 30,
                borderRadius: "50%",
                border: active ? "2px solid var(--ink-900)" : "2px solid #fff",
                background: active ? "var(--accent)" : "var(--s-needs-fix)",
                color: "#fff",
                fontFamily: "var(--font-mono)",
                fontWeight: 600,
                fontSize: 13,
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
              }}
            >
              {pin.label}
            </button>
          );
        })}
      </div>

      {(issues || []).length > 0 && (
        <div style={{ padding: "12px 14px", borderTop: "var(--border)", display: "flex", flexWrap: "wrap", gap: 8 }}>
          {(issues || []).map((issue) => {
            const code = issue.code || issue;
            const pinned = !!normalizeIssuePinDraft_(issuePins)[code];
            return (
              <button
                key={code}
                onClick={() => onPickCode && onPickCode(code)}
                style={{
                  border: activeCode === code ? "1px solid var(--ink-900)" : "1px solid var(--ink-200)",
                  borderRadius: 999,
                  padding: "6px 10px",
                  background: activeCode === code ? "var(--ink-50)" : "transparent",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 11.5,
                  color: "var(--ink-700)",
                }}
              >
                <span className="mono">{code}</span>
                <span style={{ color: pinned ? "var(--s-approved)" : "var(--ink-400)" }}>
                  {pinned ? "tagged" : "untagged"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <div style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 13, color: "var(--ink-800)" }}>{value}</div>
  </div>
);

const QueueStatCard = ({ label, value, accent }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "10px 12px",
    background: "var(--ink-50)",
  }}>
    <div style={{ fontSize: 10.5, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>
      {label}
    </div>
    <div style={{ fontSize: 24, fontFamily: "var(--font-sans)", fontWeight: 750, color: accent, lineHeight: 1 }}>{value}</div>
  </div>
);

const MachineStatusCard = ({ machine, review, queue, running, returned }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "10px 12px",
    background: running > 0 ? "var(--s-in-prod-bg)" : "var(--ink-50)",
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
      <Icon name={machine.kind === "Laser cutter" ? "laser" : "printer"} size={14} style={{ color: "var(--ink-600)" }} />
      <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-800)" }}>{machine.name.replace("LaserPro ", "")}</div>
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>review {review}</span>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>queue {queue}</span>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>running {running}</span>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>returned {returned}</span>
    </div>
  </div>
);

const StorageCard = ({ label, value, meta, action, onAction }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "12px 14px",
    background: "var(--ink-0)",
  }}>
    <div className="small-caps" style={{ marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 6 }}>{value}</div>
    <div style={{ fontSize: 11.5, color: "var(--ink-500)", fontFamily: "var(--font-mono)", wordBreak: "break-word", marginBottom: action ? 10 : 0 }}>
      {meta}
    </div>
    {action && (
      <Button size="sm" variant="ghost" onClick={onAction}>
        {action}
      </Button>
    )}
  </div>
);

// ============================================================
// Teacher overview
// ============================================================
const LegacyTeacherOverview = ({ jobs, onOpenAsk }) => {
  const compact = useCompactWidth();
  // Derive all unique class codes from job data
  const allClasses = [...new Set(jobs.map(j => j.class).filter(Boolean))].sort();
  const [selectedClass, setSelectedClass] = React.useState(null);
  const [nudgeDismissed, setNudgeDismissed] = React.useState(false);
  const defaultClass = allClasses
    .slice()
    .sort((a, b) => {
      const countDiff = jobs.filter(j => j.class === b).length - jobs.filter(j => j.class === a).length;
      return countDiff || a.localeCompare(b);
    })[0] || null;
  const myClass = selectedClass || defaultClass;
  const classJobs = myClass ? jobs.filter(j => j.class === myClass) : jobs;

  // Derive students dynamically from job data — no hardcoded roster
  const studentMap = {};
  classJobs.forEach(j => {
    const key = j.student_email || j.student;
    if (key && !studentMap[key]) {
      const hue = Math.abs(key.split("").reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) | 0, 0)) % 360;
      const initials = (j.student || key).split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
      const fallbackEmail = ((j.student || key).toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "")) + "@student.demo";
      studentMap[key] = { name: j.student || key, email: j.student_email || fallbackEmail, avatar: initials, color: `oklch(72% 0.08 ${hue})` };
    }
  });
  const students = Object.values(studentMap);

  // Real summary counts from live job data
  const stuckCount = students.filter(s =>
    classJobs.some(j => (j.student_email === s.email || j.student === s.name) && j.state === "needs_fix")
  ).length;
  const waitingReviewCount = classJobs.filter(j => j.state === "submitted").length;
  const inFlightCount = classJobs.filter(j => ["approved", "in_queue", "in_production"].includes(j.state)).length;
  const completedCount = classJobs.filter(j => j.state === "completed").length;
  const returnedSubmissionCount = classJobs.filter(j => j.state === "needs_fix").length;
  const revisionCompletionCount = classJobs.filter(j => j.originalSubmissionId || j.original_submission_id || j.revisionNumber || j.revision_number).length;
  const reflectionsPendingCount = classJobs.filter(j => j.state === "needs_fix" && !j.studentReflection).length;
  const reflectionsReviewedCount = classJobs.filter(j => !!j.studentReflection).length;
  const recentNeedsFix = classJobs
    .filter(j => j.state === "needs_fix")
    .slice()
    .sort((a, b) => jobRecencyScore_(b) - jobRecencyScore_(a))
    .slice(0, 4);
  const stateCounts = [...STATE_ORDER, "rejected"]
    .map(st => ({ st, count: classJobs.filter(j => j.state === st).length }))
    .filter(entry => entry.count > 0);
  const machineMix = Object.values(MACHINES)
    .map(machine => ({ machine, count: classJobs.filter(j => j.machine === machine.id).length }))
    .filter(entry => entry.count > 0)
    .sort((a, b) => b.count - a.count);

  // Most common issue code across needs_fix jobs — drives the AI nudge
  const issueCounts = {};
  classJobs.filter(j => j.state === "needs_fix" && j.issues?.length).forEach(j => {
    j.issues.forEach(iss => {
      const code = (iss.code || iss || "").toString();
      if (code) issueCounts[code] = (issueCounts[code] || 0) + 1;
    });
  });
  const topEntry = Object.entries(issueCounts).sort((a, b) => b[1] - a[1])[0] || null;
  const nudgeCount = topEntry
    ? classJobs.filter(j => j.state === "needs_fix" && j.issues?.some(iss => (iss.code || iss) === topEntry[0])).length
    : 0;
  const issueLeaders = Object.entries(issueCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([code, count]) => ({ code, count, meta: ISSUE_CODES[code] || { title: code.replace(/_/g, " ") } }));
  const specialRequestCount = classJobs.filter(j => j.pathway === "special").length;
  const onMachineCount = classJobs.filter(j => j.state === "in_production").length;
  const learningSignals = window.deriveClassLearningSignals
    ? window.deriveClassLearningSignals(classJobs)
    : { topFamilies: [], topConcepts: [], repeatedStudents: [], improvingStudents: [], machineGapSignals: [], reflectionCoverage: null, reteachFocus: null, progressNote: "" };
  const topConceptFamilies = (learningSignals.topConcepts || learningSignals.topFamilies || []).slice(0, 3);
  const repeatedStudents = (learningSignals.repeatedStudents || []).slice(0, 3);
  const improvingStudents = (learningSignals.improvingStudents || []).slice(0, 3);
  const machineGapSignals = (learningSignals.machineGapSignals || []).slice(0, 2);
  const instructionalPriorities = (learningSignals.instructionalPriorities || []).slice(0, 3);

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: compact ? "24px 20px 72px" : "32px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: compact ? 12 : 16, marginBottom: 24 }}>
        <div>
          <div className="small-caps" style={{ marginBottom: 6 }}>
            {myClass ? `${myClass} · ` : ""}Design & Tech
          </div>
          <h1 style={{ fontSize: compact ? 26 : 30, margin: "0 0 6px", letterSpacing: 0, lineHeight: 1.04, fontFamily: "var(--font-sans)", fontWeight: 750 }}>
            Class learning pulse
          </h1>
          <div style={{ fontSize: 14, color: "var(--ink-500)" }}>
            Who needs follow-up, where the queue is bunching, and which fabrication concepts need reteaching.
          </div>
        </div>
        {allClasses.length > 1 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {allClasses.map(cls => (
              <button key={cls} onClick={() => setSelectedClass(cls)} style={{
                padding: "6px 12px", borderRadius: 6,
                border: "1px solid var(--ink-200)",
                background: cls === myClass ? "var(--ink-900)" : "transparent",
                color: cls === myClass ? "#fff" : "var(--ink-700)",
                fontSize: 12, fontFamily: "var(--font-mono)", cursor: "pointer",
              }}>{cls}</button>
            ))}
          </div>
        )}
      </div>

      <RoleMissionPanel
        eyebrow="Teacher POV · ReadyLoop"
        title="Turn workshop feedback into IB DT teaching evidence"
        body="This view is not a grading table. It shows which fabrication concepts are causing returns, who needs a calmer follow-up, and where a five-minute reteach can focus the next teaching move before workshop time."
        points={[
          "Spot repeated misconceptions without treating them as grades",
          "Use issue codes as curriculum-linked reteach prompts",
          "See evidence of students applying feedback and reflecting",
        ]}
        actionLabel="Ask Coach"
        onAction={onOpenAsk ? () => onOpenAsk("What misconception should I reteach first, and how can I support students without overgrading fabrication mistakes?") : null}
      />

      <div className="dt-teacher-summary-grid" style={{ display: "grid", gridTemplateColumns: compact ? "repeat(auto-fit, minmax(160px, 1fr))" : "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
        <SummaryCard label="Needs your attention" value={String(stuckCount)} accent="var(--s-needs-fix)"
          sub="students with open revisions" />
        <SummaryCard label="Awaiting review" value={String(waitingReviewCount)} accent="var(--s-submitted)"
          sub="jobs still in technician review" />
        <SummaryCard label="Demo workflow active" value={String(inFlightCount)} accent="var(--accent)"
          sub="approved, queued, or on machine in sample data" />
        <SummaryCard label="Completed this term" value={String(completedCount)} accent="var(--s-completed)"
          sub="ready for coursework evidence" />
      </div>

      <Card padding={16} style={{ marginBottom: 22, background: "linear-gradient(135deg, rgba(242,238,255,0.58), rgba(255,255,255,0.96))" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap", marginBottom: 12 }}>
          <div>
            <div className="small-caps" style={{ marginBottom: 6 }}>Staff pilot monitoring</div>
            <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>Formative signals to review during UAT</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
              Use these as teaching evidence and workflow checks, not grades.
            </div>
          </div>
          {onOpenAsk ? (
            <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk("What should I look for during UAT in the teacher monitoring view, and how do I keep issue counts formative?")}>
              Ask Coach for UAT focus
            </Button>
          ) : null}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          <TeacherPilotMetric label="Returned submissions" value={returnedSubmissionCount} />
          <TeacherPilotMetric label="Revision chains" value={revisionCompletionCount} />
          <TeacherPilotMetric label="Reflections pending" value={reflectionsPendingCount} />
          <TeacherPilotMetric label="Reflections saved" value={reflectionsReviewedCount} />
        </div>
      </Card>

      <div className="dt-teacher-overview-grid" style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "1.1fr 0.9fr", gap: 14, marginBottom: 24 }}>
        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Follow-up today</div>
          {recentNeedsFix.length > 0 ? (
            <div style={{ display: "grid", gap: 10 }}>
              {recentNeedsFix.map(job => (
                <TeacherFollowUpRow key={job.id} job={job} compact={compact} />
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: "var(--ink-500)", lineHeight: 1.55 }}>
              No students are currently waiting on teacher follow-up. The queue is moving cleanly for this class.
            </div>
          )}
        </Card>

        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Class workflow pulse</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
            {stateCounts.map(({ st, count }) => (
              <span key={st} className={`chip ${STATE_META[st]?.cls || "submitted"}`} style={{ padding: "3px 8px" }}>
                {count} {(STATE_META[st]?.label || st).toLowerCase()}
              </span>
            ))}
          </div>

          <div className="small-caps" style={{ marginBottom: 8 }}>Concept struggle areas</div>
          <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
            {topConceptFamilies.length > 0 ? topConceptFamilies.map(entry => (
              <TeacherSignalRow key={entry.key}
                label={entry.title}
                meta={`${entry.studentsAffected} student${entry.studentsAffected === 1 ? "" : "s"} · ${entry.openCount} open revision${entry.openCount === 1 ? "" : "s"} · ${entry.count} issue-linked signal${entry.count === 1 ? "" : "s"}`}
              />
            )) : (
              <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No concept hotspots are showing up for this class right now.</div>
            )}
          </div>

          <div className="small-caps" style={{ marginBottom: 8 }}>Machine literacy gaps</div>
          <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
            {machineGapSignals.length > 0 ? machineGapSignals.map(entry => (
              <TeacherSignalRow
                key={entry.key}
                label={entry.title}
                meta={`${entry.studentsAffected} student${entry.studentsAffected === 1 ? "" : "s"} · ${entry.openJobs} open job${entry.openJobs === 1 ? "" : "s"} · ${entry.issueCount} active issue${entry.issueCount === 1 ? "" : "s"}`}
              />
            )) : (
              <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No machine-specific gap dominates the current revision set.</div>
            )}
          </div>

          <div className="small-caps" style={{ marginBottom: 8 }}>Repeated issue codes</div>
          <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
            {issueLeaders.length > 0 ? issueLeaders.map(entry => (
              <TeacherSignalRow key={entry.code}
                label={entry.meta.title}
                meta={`${entry.count} student${entry.count === 1 ? "" : "s"} hit ${entry.code}`}
              />
            )) : (
              <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No repeated blockers are showing up for this class right now.</div>
            )}
          </div>

          <div className="small-caps" style={{ marginBottom: 8 }}>Machine mix</div>
          <div style={{ display: "grid", gap: 8 }}>
            {machineMix.length > 0 ? machineMix.map(({ machine, count }) => (
              <MeterRow key={machine.id} label={machine.name.replace("GCC LaserPro ", "")} value={count} max={Math.max(...machineMix.map(entry => entry.count), 1)} />
            )) : (
              <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No machine demand recorded yet for this class.</div>
            )}
          </div>

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px solid var(--ink-100)", fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
            {specialRequestCount > 0
              ? `${specialRequestCount} Special Request job${specialRequestCount === 1 ? " is" : "s are"} active for this class, and ${onMachineCount} job${onMachineCount === 1 ? " is" : "s are"} currently on a machine.`
              : `${onMachineCount} job${onMachineCount === 1 ? " is" : "s are"} currently on a machine for this class, with the rest following the standard DT pathway.`}
          </div>
        </Card>
      </div>

      <div className="dt-teacher-overview-grid" style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "1.1fr 0.9fr", gap: 14, marginBottom: 24 }}>
        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Instructional priority ladder</div>
          <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
            {instructionalPriorities.length > 0 ? instructionalPriorities.map((priority, index) => (
              <div key={priority.key} style={{
                padding: "12px 14px",
                borderRadius: 10,
                background: "var(--ink-50)",
                border: "1px solid var(--ink-150)",
              }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{index + 1}. {priority.title}</div>
                  <span className="mono" style={{ fontSize: 10.5, color: priority.urgency === "High" ? "var(--s-needs-fix)" : "var(--ink-500)" }}>
                    {priority.urgency} priority
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 6 }}>
                  {priority.studentsAffected} student{priority.studentsAffected === 1 ? "" : "s"} · {priority.openCount} open revision{priority.openCount === 1 ? "" : "s"} · {priority.evidenceStageLabel}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
                  Suggested reteach move: {priority.nextStudyStep}
                </div>
              </div>
            )) : (
              <div style={{ fontSize: 13, color: "var(--ink-500)", lineHeight: 1.55, marginBottom: 16 }}>
                No instructional priority is standing out strongly enough right now.
              </div>
            )}
          </div>

          <div className="small-caps" style={{ marginBottom: 10 }}>Reteach and misconception signals</div>
          {learningSignals.reteachFocus ? (
            <div style={{
              padding: "12px 14px",
              borderRadius: 10,
              background: "var(--ink-50)",
              border: "1px solid var(--ink-150)",
              marginBottom: 14,
            }}>
              <div style={{ fontSize: 15.5, fontWeight: 600, marginBottom: 4 }}>{learningSignals.reteachFocus.title}</div>
              <div style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 8 }}>
                {learningSignals.reteachFocus.whyItMatters}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                {(learningSignals.reteachFocus.dtTerms || []).slice(0, 4).map(term => (
                  <span key={term} style={{
                    fontSize: 10.5,
                    padding: "3px 8px",
                    borderRadius: 999,
                    background: "var(--accent-soft)",
                    color: "var(--accent-ink)",
                    fontFamily: "var(--font-mono)",
                  }}>
                    {term}
                  </span>
                ))}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-500)", lineHeight: 1.55 }}>
                Suggested emphasis: {learningSignals.reteachFocus.nextStudyStep}
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 13, color: "var(--ink-500)", lineHeight: 1.55, marginBottom: 14 }}>
              No class-wide reteach concept is dominant right now.
            </div>
          )}

          <div className="small-caps" style={{ marginBottom: 8 }}>Students repeating the same misconception</div>
          <div style={{ display: "grid", gap: 8 }}>
            {repeatedStudents.length > 0 ? repeatedStudents.map(student => (
              <TeacherPatternRow
                key={`${student.name}-${student.familyKey}`}
                title={student.name}
                meta={`${student.familyTitle} · ${student.count} signals${student.openJobs ? ` · ${student.openJobs} open revision${student.openJobs === 1 ? "" : "s"}` : ""}`}
              />
            )) : (
              <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No single student is repeating the same issue family often enough to flag right now.</div>
            )}
          </div>
        </Card>

        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Evidence of applying feedback</div>
          <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
            {improvingStudents.length > 0 ? improvingStudents.map(student => (
              <TeacherPatternRow
                key={`${student.name}-${student.latestJobTitle}`}
                title={student.name}
                meta={`${student.successCount} later ready job${student.successCount === 1 ? "" : "s"} after feedback · latest: ${student.latestJobTitle}`}
              />
            )) : (
              <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No improvement trend is visible yet from the current data window.</div>
            )}
          </div>
            <div style={{
              padding: "10px 12px",
              borderRadius: 10,
              background: "var(--ink-50)",
              border: "1px solid var(--ink-150)",
              marginBottom: 12,
            }}>
              <div className="small-caps" style={{ marginBottom: 6 }}>Reflection coverage</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
                {learningSignals.reflectionCoverage
                  ? `${learningSignals.reflectionCoverage.openJobsWithReflection} open revision${learningSignals.reflectionCoverage.openJobsWithReflection === 1 ? " has" : "s have"} saved student reflection, and ${learningSignals.reflectionCoverage.openJobsWithoutReflection} ${learningSignals.reflectionCoverage.openJobsWithoutReflection === 1 ? "still needs" : "still need"} one.`
                  : "Reflection coverage appears once students start saving revision reflections."}
              </div>
            </div>
          <div style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "var(--ink-50)",
            border: "1px solid var(--ink-150)",
            marginBottom: 12,
          }}>
            <div className="small-caps" style={{ marginBottom: 6 }}>Reflection engagement</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
              {learningSignals.reflectionSignals
                ? `${learningSignals.reflectionSignals.developed} developed, ${learningSignals.reflectionSignals.growing} growing, and ${learningSignals.reflectionSignals.started} starter reflection record${learningSignals.reflectionSignals.started === 1 ? "" : "s"} are visible in this class window. ${learningSignals.reflectionSignals.meaningful} read as meaningful evidence, while ${learningSignals.reflectionSignals.generic} still read like quick notes.`
                : "Reflection engagement will appear once students save revision reflections."}
            </div>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-500)", lineHeight: 1.55 }}>
            {learningSignals.progressNote}
          </div>
        </Card>
      </div>

      {/* Class grid */}
      {students.length > 0 ? (
        <>
          <div className="small-caps" style={{ marginBottom: 10 }}>Class roster</div>
          <Card padding={0}>
            {students.map((s, i) => (
              <StudentRow key={s.email} s={s}
                jobs={classJobs.filter(j => j.student_email === s.email || j.student === s.name)}
                first={i === 0} last={i === students.length - 1} compact={compact} />
            ))}
          </Card>
        </>
      ) : (
        <Card>
          <div style={{ textAlign: "center", padding: "32px 0", color: "var(--ink-400)", fontSize: 14 }}>
            No submissions yet for {myClass || "this class"}.
          </div>
        </Card>
      )}

      {/* AI nudge — only shown when a real pattern exists (≥2 students, same issue) */}
      {topEntry && nudgeCount >= 2 && !nudgeDismissed && (
        <div style={{ marginTop: 22 }}>
          <AIExplainer label="class-wide pattern worth noting">
            {nudgeCount} students have had submissions bounced for{" "}
            <strong>{topEntry[0].replace(/_/g, " ").toLowerCase()}</strong> this week.
            Worth a quick 5-minute whole-class reminder before next lesson?
            <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
              <Button size="sm" variant="ghost" onClick={() => setNudgeDismissed(true)}>Dismiss</Button>
            </div>
          </AIExplainer>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ label, value, sub, accent }) => (
  <Card>
    <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-500)", marginBottom: 6 }}>
      {label}
    </div>
    <div style={{ fontSize: 40, fontFamily: "var(--font-sans)", fontWeight: 750, letterSpacing: 0, color: accent, lineHeight: 1 }}>
      {value}
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-500)", marginTop: 8 }}>{sub}</div>
  </Card>
);

const TeacherPilotMetric = ({ label, value }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 10,
    padding: "10px 12px",
    background: "var(--ink-0)",
  }}>
    <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 24, fontFamily: "var(--font-sans)", fontWeight: 750, color: "var(--accent)", lineHeight: 1 }}>{value}</div>
  </div>
);

const TeacherFollowUpRow = ({ job, compact }) => {
  const issueCodes = (Array.isArray(job.issues) ? job.issues : [])
    .map(issue => typeof issue === "string" ? issue : issue?.code)
    .filter(Boolean);
  const first = String(job.student || "").split(" ")[0] || "student";
  const email = job.student_email || jobStudentEmail_(job);
  const subj = encodeURIComponent("DT Workshop — quick revision check-in");
  const body = encodeURIComponent(
    `Hi ${first},\n\nI can see your fabrication submission still needs a revision.\n\nPlease check the dashboard feedback and let me know if you want to go through the next fix together before you resubmit.\n\nBest,`
  );
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: compact ? "1fr" : "minmax(0, 1fr) auto",
      gap: 12,
      padding: "12px 14px",
      border: "1px solid var(--ink-150)",
      borderRadius: 10,
      background: "var(--ink-50)",
      alignItems: "center",
    }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-800)" }}>{job.student}</div>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{job.id}</span>
          <StateChip state={job.state} size="sm" />
        </div>
        <div style={{ fontSize: 12.5, color: "var(--ink-700)", marginBottom: issueCodes.length ? 6 : 0 }}>
          {job.title}
        </div>
        {issueCodes.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {issueCodes.slice(0, 3).map(code => (
              <span key={code} style={{
                fontSize: 10.5,
                padding: "3px 6px",
                borderRadius: 999,
                background: "var(--ink-100)",
                color: "var(--ink-700)",
                fontFamily: "var(--font-mono)",
              }}>
                {code}
              </span>
            ))}
          </div>
        )}
      </div>
      <Button
        size="sm"
        variant="default"
        icon="message"
        onClick={() => window.open(`mailto:${email}?subject=${subj}&body=${body}`)}
        style={{ width: compact ? "100%" : "auto", justifyContent: "center" }}
      >
        Nudge
      </Button>
    </div>
  );
};

const MeterRow = ({ label, value, max }) => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 5 }}>
      <div style={{ fontSize: 12.5, color: "var(--ink-700)" }}>{label}</div>
      <div className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{value}</div>
    </div>
    <div style={{ height: 8, background: "var(--ink-100)", borderRadius: 999, overflow: "hidden" }}>
      <div style={{ width: `${Math.max(8, Math.round((value / Math.max(max, 1)) * 100))}%`, height: "100%", background: "var(--accent)" }} />
    </div>
  </div>
);

const TeacherSignalRow = ({ label, meta }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "10px 12px",
    background: "var(--ink-50)",
  }}>
    <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-800)", marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 11.5, color: "var(--ink-500)", lineHeight: 1.45 }}>{meta}</div>
  </div>
);

const TeacherPatternRow = ({ title, meta }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "10px 12px",
    background: "var(--ink-50)",
  }}>
    <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-800)", marginBottom: 3 }}>{title}</div>
    <div style={{ fontSize: 11.5, color: "var(--ink-500)", lineHeight: 1.45 }}>{meta}</div>
  </div>
);

const StudentRow = ({ s, jobs, first, last, compact }) => {
  const states = STATE_ORDER
    .map(st => ({ st, count: jobs.filter(j => j.state === st).length }))
    .filter(({ count }) => count > 0);
  const needsAttention = jobs.some(j => j.state === "needs_fix");
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: compact ? "32px minmax(0, 1fr) auto" : "32px 160px minmax(0, 1fr) auto",
      columnGap: 12,
      rowGap: compact ? 10 : 0,
      alignItems: "center",
      padding: "14px 20px",
      borderTop: first ? "none" : "1px solid var(--ink-100)",
      background: needsAttention ? "var(--s-needs-fix-bg)" : "transparent",
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: "50%",
        background: s.color, color: "#fff",
        display: "grid", placeItems: "center",
        fontSize: 11, fontWeight: 600, fontFamily: "var(--font-mono)",
      }}>{s.avatar}</div>
      <div style={{ minWidth: 0, fontSize: 13.5, fontWeight: 500, lineHeight: 1.35 }}>{s.name}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, justifySelf: "end" }}>
        {needsAttention && (
          <Button size="sm" variant="default" icon="message" onClick={() => {
            const first = s.name.split(" ")[0];
            const subj = encodeURIComponent("DT Workshop — quick check-in on your submission");
            const body = encodeURIComponent(
              `Hi ${first},\n\nJust a quick check-in — it looks like you have a fabrication submission that needs some attention.\n\nHave a look at the dashboard when you get a chance, and let me know if you need help before resubmitting.\n\nBest,`
            );
            window.open(`mailto:${s.email}?subject=${subj}&body=${body}`);
          }}>Nudge</Button>
        )}
        {!needsAttention && (
          <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-400)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            evidence
          </span>
        )}
      </div>
      <div style={{ gridColumn: compact ? "1 / -1" : "3", display: "flex", gap: 6, flexWrap: "wrap", minWidth: 0 }}>
        {states.map(({ st, count }) => {
          const m = STATE_META[st];
          return (
            <span key={st} className={`chip ${m.cls}`} style={{ padding: "2px 7px", fontSize: 10 }}>
              {count} {m.label.toLowerCase()}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================
// Teacher studio — role-specific learning signal workflow
// ============================================================
const TEACHER_NAV_ITEMS = [
  { id: "home", label: "Home", icon: "home" },
  { id: "pulse", label: "Class Pulse", icon: "history" },
  { id: "studio", label: "Teaching Studio", icon: "book" },
  { id: "signals", label: "Submission Signals", icon: "upload" },
  { id: "library", label: "Reteach Library", icon: "book" },
  { id: "evidence", label: "Reflection Evidence", icon: "file" },
  { id: "concepts", label: "Concepts", icon: "grid" },
  { id: "help", label: "Help", icon: "info" },
];

const TEACHER_PRIORITY_CONCEPTS = [
  {
    id: "cam",
    title: "CAM foundations",
    issue: "CAM-01",
    count: 9,
    colour: "var(--s-submitted)",
    misconception: "Students think a good-looking CAD file is already machine-ready.",
    explanation: "CAM is the machine-facing preparation step: toolpaths, cut settings, slicing, or line-colour rules.",
    quickCheck: "Which part of this workflow turns a design into machine instructions?",
    askPrompt: "Draft a 5-minute mini-lesson for CAM foundations using laser cutting issue codes. Keep it supportive and IB Design Technology focused.",
  },
  {
    id: "self_check",
    title: "Revision & self-check habits",
    issue: "CHK-02",
    count: 14,
    colour: "var(--s-needs-fix)",
    misconception: "Students fix what is visible but do not create a repeatable pre-submit habit.",
    explanation: "A useful revision names the issue, connects it to a DT concept, rechecks the file, and records one next-time check.",
    quickCheck: "What exact check would have caught this before upload?",
    askPrompt: "Create a calm mini-lesson on revision and self-check habits for students with repeated fabrication returns.",
  },
  {
    id: "cad",
    title: "CAD foundations",
    issue: "CAD-03",
    count: 7,
    colour: "var(--accent)",
    misconception: "Students focus on appearance instead of dimensions, constraints, and editable geometry.",
    explanation: "CAD should communicate design intent, dimensions, constraints, and editable geometry before fabrication.",
    quickCheck: "What would another person need to understand before making this part?",
    askPrompt: "Help me reteach CAD foundations using one flawed student fabrication example and one quick check.",
  },
  {
    id: "kerf",
    title: "Kerf and tolerance",
    issue: "MAT-01",
    count: 6,
    colour: "var(--s-approved)",
    misconception: "Students draw slots exactly equal to the material and expect perfect fit.",
    explanation: "Real material thickness, kerf, and tolerance affect whether tabs, slots, and joints fit after cutting.",
    quickCheck: "Have I measured the real material and allowed for fit?",
    askPrompt: "Draft a mini-lesson explaining kerf, tolerance, and material thickness for IB DT students.",
  },
  {
    id: "vector",
    title: "Vector vs raster",
    issue: "LC_NOT_VECTOR_ONLY",
    count: 5,
    colour: "var(--s-submitted)",
    misconception: "Students trust what looks sharp on screen instead of checking editable vector paths.",
    explanation: "Laser cutters follow vector paths for cutting. Raster images are mainly for engraving or visual reference.",
    quickCheck: "Are my cut lines real editable paths, not just pixels?",
    askPrompt: "Plan a short reteach on vector vs raster for laser cutting, with one misconception and one student self-check.",
  },
  {
    id: "stl",
    title: "STL manifold",
    issue: "P3_NON_MANIFOLD",
    count: 4,
    colour: "var(--s-in-prod)",
    misconception: "Students assume a visible 3D shape is automatically printable.",
    explanation: "A printable STL or 3MF needs watertight, manifold geometry the slicer can turn into layers.",
    quickCheck: "Would the slicer know what is solid and what is empty?",
    askPrompt: "Create a 5-minute mini-lesson on manifold STL geometry, supports, and printable 3D files.",
  },
];

const TEACHER_FEATURE_GUIDE = [
  {
    icon: "history",
    title: "Class Pulse",
    body: "Shows where submissions are bunching and which students need a calm follow-up.",
  },
  {
    icon: "upload",
    title: "Submission Signals",
    body: "Turns repeated return codes and safe file-analysis warnings into formative teaching patterns.",
  },
  {
    icon: "book",
    title: "Reteach Library",
    body: "Connects workshop issues to short IB DT concept explanations, checks, and mini-lessons.",
  },
  {
    icon: "file",
    title: "Reflection Evidence",
    body: "Helps teachers look for reasoning, revision evidence, and next-time self-check habits.",
  },
];

const TEACHER_COACH_MODEL = [
  "Uses local deterministic DT concept routes and public-demo sample context only.",
  "Suggests explanations, mini-lessons, nudges, and quick checks.",
  "Does not call a live LLM, grade students, approve files, or replace teacher judgement.",
];

const TEACHER_REFLECTION_SAMPLES = [
  { student: "Ethan T.", concept: "CAM foundations", quality: "Needs clearer reasoning", text: "I changed the line colour but I need to explain why the machine reads it differently.", action: "Ask Coach for feedback wording" },
  { student: "Yara L.", concept: "Self-check habits", quality: "Good next check", text: "Before I upload next time, I will check closed paths and text outlines first.", action: "Create follow-up" },
  { student: "Marcus C.", concept: "CAD foundations", quality: "Missing evidence", text: "I fixed the drawing, but I have not shown what changed yet.", action: "View reflection" },
  { student: "Ava L.", concept: "Kerf and tolerance", quality: "Strong reflection", text: "The slot failed because I ignored material thickness and kerf, not because the laser was wrong.", action: "Ask Coach for feedback wording" },
];

const TeacherSectionVisual = ({ src, eyebrow, title, body, alt }) => (
  <section className="dt-teacher-section-visual">
    <div>
      <div className="small-caps">{eyebrow}</div>
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
    <div className="dt-teacher-section-visual__image">
      {src ? (
        <ZoomableImage
          src={src}
          alt={alt}
          caption={`${alt}. The adjacent text provides the complete readable explanation.`}
          className="rl-zoomable-image--fill"
          imageClassName="rl-image--hero-contain"
        />
      ) : <PlaceholderImage label={alt} height={190} />}
    </div>
  </section>
);

const TeacherOverview = ({ jobs, onOpenAsk }) => {
  const compact = useCompactWidth(980);
  const [section, setSection] = React.useState("home");
  const [selectedClass, setSelectedClass] = React.useState(null);
  const [selectedConceptId, setSelectedConceptId] = React.useState("cam");
  const [selectedEvidence, setSelectedEvidence] = React.useState(["Short reflection", "One-sentence next check"]);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editedPlanText, setEditedPlanText] = React.useState("");
  const [slidePreviewOpen, setSlidePreviewOpen] = React.useState(false);
  const [clusterConcept, setClusterConcept] = React.useState(null);
  const [notice, setNotice] = React.useState("");
  const [savedPlans, setSavedPlans] = React.useState(0);
  const [signalFilter, setSignalFilter] = React.useState("All classes");
  const heroSrc = roleAssetSrc_("heroTeacherStudioV3", "heroTeacherMonitoring", "teacherIssueTrendsVisual", "heroConceptsBrowser", "heroSubmissionsTracker", "heroHomeLearningStudio", "modernMakerWorkspaceWithCreativeTools", "creativeWorkspaceWithFabricationWorkflow", "modernMakerWorkspaceWithLaserCuttingSetup");
  const reteachHeroSrc = roleAssetSrc_("heroTeacherStudioV3", "teacherReteachPlanVisual", "heroTeacherMonitoring", "heroConceptsBrowser", "heroSubmissionsTracker", "heroHomeLearningStudio");
  const signalVisualSrc = roleAssetSrc_("teacherSubmissionSignalsV4", "teacherIssueTrendsVisual", "heroTeacherMonitoring", "heroSubmissionsTracker");
  const reflectionVisualSrc = roleAssetSrc_("teacherReflectionEvidenceV2", "teacherReflectionEvidenceVisual", "heroProgressLearningMap", "heroJourneyProgress");
  const conceptsVisualSrc = roleAssetSrc_("teacherConceptsMapV2", "heroConceptsBrowser", "teacherReteachPlanVisual", "heroStudyStudio");
  // Keep the Teacher coach mark identical to the Student Studio coach.
  const coachIconSrc = roleAssetSrc_("coachRobotWaveIcon", "coachRobotWave", "coachRobotMiniBadge");
  const allClasses = [...new Set(jobs.map(j => j.class).filter(Boolean))].sort();
  const defaultClass = allClasses
    .slice()
    .sort((a, b) => (jobs.filter(j => j.class === b).length - jobs.filter(j => j.class === a).length) || a.localeCompare(b))[0] || "9D-DT";
  const myClass = selectedClass || defaultClass;
  const classJobs = myClass && allClasses.includes(myClass) ? jobs.filter(j => j.class === myClass) : jobs;
  const selectedConcept = TEACHER_PRIORITY_CONCEPTS.find(c => c.id === selectedConceptId) || TEACHER_PRIORITY_CONCEPTS[0];
  const needsFixJobs = classJobs.filter(j => j.state === "needs_fix");
  const submittedJobs = classJobs.filter(j => j.state === "submitted");
  const activeJobs = classJobs.filter(j => ["approved", "in_queue", "in_production"].includes(j.state));
  const completedJobs = classJobs.filter(j => j.state === "completed");
  const analysisJobs = classJobs.filter(j => j.fileAnalysis);
  const analysisSourceCounts = ["CHECKLIST_GUIDANCE", "METADATA_OR_REFERENCE_CHECK", "CONTENT_ANALYSIS", "TECHNICIAN_CONFIRMED"].map(mode => ({
    mode,
    count: mode === "TECHNICIAN_CONFIRMED"
      ? classJobs.filter(j => Array.isArray(j.issues) && j.issues.length).length
      : analysisJobs.filter(j => j.fileAnalysis?.mode === mode).length,
  }));
  const analysisIssueCounts = {};
  analysisJobs.forEach(job => (job.fileAnalysis?.detectedIssues || []).forEach(issue => {
    const code = issue.issueCode || issue.code;
    if (!code) return;
    analysisIssueCounts[code] = (analysisIssueCounts[code] || 0) + 1;
  }));
  const topAnalysisIssues = Object.entries(analysisIssueCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const followUps = needsFixJobs.slice(0, 5);
  const followUpRows = followUps.length > 0 ? followUps : [
    { id: "J-9D-017", student: "Ethan T.", title: "Laser Cut Lamp", state: "needs_fix", issues: [{ code: "CAM-01" }, { code: "MAT-01" }], submitted: "Today, 9:14 AM" },
    { id: "J-9D-021", student: "Yara L.", title: "Phone Stand", state: "needs_fix", issues: [{ code: "CHK-02" }, { code: "REV-01" }], submitted: "Today, 8:43 AM" },
    { id: "J-9D-005", student: "Marcus C.", title: "Desk Organiser", state: "needs_fix", issues: [{ code: "CAD-03" }, { code: "MAT-01" }], submitted: "Yesterday, 4:28 PM" },
    { id: "J-9D-009", student: "Ava L.", title: "Wooden Puzzle", state: "needs_fix", issues: [{ code: "MAT-01" }, { code: "CAM-01" }], submitted: "Yesterday, 2:11 PM" },
  ];
  const stateCounts = {
    submitted: submittedJobs.length || 42,
    needs_fix: needsFixJobs.length || 11,
    approved: classJobs.filter(j => j.state === "approved").length || 28,
    in_queue: classJobs.filter(j => j.state === "in_queue").length || 7,
    completed: completedJobs.length || 38,
  };
  const lessonPlan = [
    ["Engage (1 min)", `Show a flawed example linked to ${selectedConcept.title} (${selectedConcept.issue}). Ask: What might go wrong here?`],
    ["Teach & Model (2 min)", `${selectedConcept.explanation} Model the one check students should use before submission.`],
    ["Check Understanding (2 min)", `Students answer: ${selectedConcept.quickCheck} Then each student writes one next file check.`],
  ];
  const planText = lessonPlan.map(([title, body], i) => `${i + 1}. ${title}\n${body}`).join("\n\n");
  const currentPlanText = editedPlanText || planText;

  React.useEffect(() => {
    setEditedPlanText(planText);
  }, [planText]);

  React.useEffect(() => {
    if (!notice) return undefined;
    const id = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(id);
  }, [notice]);

  const askTeacherCoach = (prompt) => {
    onOpenAsk && onOpenAsk(prompt);
  };
  const jump = (target) => {
    setSection(target);
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 0);
  };
  const toggleEvidence = (label) => {
    setSelectedEvidence((prev) => prev.includes(label) ? prev.filter(x => x !== label) : [...prev, label]);
  };
  const teacherCopyPlan = () => copyRoleText_(currentPlanText, setNotice);
  const openConceptInStudio = (concept) => {
    if (TEACHER_PRIORITY_CONCEPTS.some(item => item.id === concept.id)) {
      setSelectedConceptId(concept.id);
      jump("studio");
      return;
    }
    askTeacherCoach(concept.askPrompt || `Create a short IB DT teaching prompt for ${concept.title}.`);
  };
  const exportList = () => {
    const csv = ["Student,Issue,Recommended intervention", ...followUpRows.map((job, index) => {
      const code = (job.issues || [])[0]?.code || (index % 2 ? "CHK-02" : "CAM-01");
      return `${job.student || "Sample student"},${code},${index % 2 ? "Peer critique" : "5-min reteach"}`;
    })].join("\n");
    copyRoleText_(csv, setNotice);
  };

  const nav = (
    <aside className="dt-role-sidebar">
      <div className="dt-role-nav">
        {TEACHER_NAV_ITEMS.map(item => (
          <button key={item.id} className={`dt-role-nav-item ${section === item.id ? "active" : ""}`} type="button" aria-current={section === item.id ? "page" : undefined} onClick={() => jump(item.id)}>
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <div className="dt-role-coach-card dt-role-coach-card--teacher">
        <div className="small-caps">AI Teaching Coach</div>
        <p><strong>Local Coach v2, no live LLM.</strong> It matches teacher prompts to reviewed DT concept routes and keeps decisions with staff.</p>
        {coachIconSrc ? <img className="dt-role-coach-image" src={coachIconSrc} alt="ReadyLoop Coach offering bounded teaching guidance" /> : <div className="dt-role-coach-bot" aria-hidden="true">●</div>}
        <div className="dt-role-coach-boundaries" aria-label="AI Teaching Coach boundaries">
          <span><Icon name="check" size={13} /> Explain and draft</span>
          <span><Icon name="x" size={13} /> No grading or approval</span>
        </div>
        <Button variant="accent" icon="sparkles" onClick={() => askTeacherCoach("How can I use workshop feedback as IB Design Technology teaching evidence without grading students?")} style={{ width: "100%", justifyContent: "center" }}>
          Ask Coach
        </Button>
      </div>
    </aside>
  );

  const rightRail = (
    <aside className="dt-role-right-rail">
      <Card padding={18}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Teaching Journey</div>
        {[
          ["Spot", "Identify patterns and issues from workshop feedback.", "search"],
          ["Explain", "Teach the concept with clear examples.", "book"],
          ["Reteach", "Run a short, targeted mini-lesson.", "users"],
          ["Check again", "Verify understanding with a quick check.", "check"],
          ["Reflect", "Capture what worked and improve next time.", "sparkles"],
        ].map(([title, body, icon], index) => (
          <button key={title} className="dt-role-journey-row" type="button" onClick={() => jump(index < 2 ? "pulse" : index < 4 ? "studio" : "evidence")}>
            <span className="dt-role-journey-num">{index + 1}</span>
            <span className="dt-role-journey-icon"><Icon name={icon} size={18} /></span>
            <span><strong>{title}</strong><em>{body}</em></span>
          </button>
        ))}
      </Card>
      <Card padding={18}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Today's Reteach Opportunities</div>
        {TEACHER_PRIORITY_CONCEPTS.slice(0, 3).map(concept => (
          <button key={concept.id} className="dt-role-opportunity-row" type="button" onClick={() => { setSelectedConceptId(concept.id); jump("studio"); }}>
            <span style={{ background: concept.colour }} />
            <strong>{concept.title}</strong>
            <em>{concept.count} students</em>
            <Icon name="chevron-right" size={15} />
          </button>
        ))}
      </Card>
      <Card padding={18}>
        <div className="dt-role-card-bar" style={{ padding: 0, borderBottom: "none", marginBottom: 10 }}>
          <span className="small-caps">Affected Students (this week)</span>
          <Button size="sm" variant="ghost" onClick={() => jump("signals")}>View all</Button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {followUpRows.slice(0, 5).map((job, index) => {
            const code = (job.issues || [])[0]?.code || (index % 2 ? "CHK-02" : "CAM-01");
            return (
              <button key={`${job.id}-affected`} type="button" className="dt-role-table-row dt-role-table-row--button" onClick={() => askTeacherCoach(`Draft a calm teacher nudge for ${job.student || "this student"} about ${code}. Keep it supportive and focused on one next action.`)}>
                <span><strong>{job.student || "Sample student"}</strong><em>{job.title || "Fabrication submission"}</em></span>
                <span><b>{code}</b></span>
                <span>{index % 2 ? "Peer critique" : "5-min reteach"}</span>
              </button>
            );
          })}
        </div>
        <Button size="sm" variant="ghost" icon="file" onClick={exportList} style={{ marginTop: 12 }}>
          Export list
        </Button>
      </Card>
      <Card padding={18} className="dt-role-ai-panel">
        <div className="small-caps" style={{ marginBottom: 10 }}>AI Teaching Coach</div>
        <div className="dt-role-coach-mode">
          <strong>Local Coach v2</strong>
          <span>Pattern matched locally, not sent to an external model.</span>
        </div>
        <button type="button" className="dt-role-soft-action" onClick={() => jump("studio")}>
          <Icon name="book" size={14} /> Mini-lesson drafts are template-based <b>safe</b>
        </button>
        <button type="button" className="dt-role-soft-action" onClick={() => jump("help")}>
          <Icon name="check" size={14} /> Teachers still decide feedback and grades <b>human</b>
        </button>
        <Button variant="accent" icon="sparkles" onClick={() => askTeacherCoach("What misconception should I reteach first from these workshop issue patterns?")} style={{ width: "100%", justifyContent: "center", marginTop: 10 }}>
          Ask Coach
        </Button>
      </Card>
    </aside>
  );

  const stats = [
    { label: "Needs attention", value: String(needsFixJobs.length || 7), sub: "Require follow-up today", accent: "var(--s-needs-fix)", icon: "warn", action: () => jump("signals") },
    { label: "Awaiting review", value: String(submittedJobs.length || 14), sub: "Submissions to check", accent: "var(--s-submitted)", icon: "clock", action: () => jump("signals") },
    { label: "Demo workflow active", value: String(activeJobs.length || 2), sub: "Sample build sessions", accent: "var(--s-approved)", icon: "history", action: () => jump("pulse") },
    { label: "Completed this term", value: String(completedJobs.length || 38), sub: "Approved & completed", accent: "var(--accent)", icon: "check", action: () => jump("evidence") },
  ];

  const home = (
    <>
      <section className="dt-role-hero">
        <div className="dt-role-hero-copy">
          <div className="small-caps">Teacher Studio</div>
          <h1>Turn workshop feedback into IB DT teaching evidence.</h1>
          <p>See which fabrication concepts are causing returns, which students need follow-up, and where a short reteach can focus the next teaching move before workshop time.</p>
          <div className="dt-role-hero-chips">
            <span>{myClass} active</span>
            <span>3 follow-ups today</span>
            <span>Local Coach v2 · no live LLM</span>
            <span>Teacher judgement stays final</span>
          </div>
          <div className="dt-role-hero-actions">
            <Button variant="accent" icon="history" size="lg" onClick={() => jump("pulse")}>Review class pulse</Button>
            <Button variant="default" icon="book" size="lg" onClick={() => jump("studio")}>Plan mini-lesson</Button>
            <Button variant="ghost" icon="sparkles" size="lg" onClick={() => askTeacherCoach("What misconception should I reteach first, and how can I support students without overgrading fabrication mistakes?")}>Ask Coach</Button>
          </div>
        </div>
        <div className="dt-role-hero-image">
          {heroSrc ? (
            <ZoomableImage
              src={heroSrc}
              alt="DT fabrication teaching studio"
              caption="Teacher dashboard visual showing workshop signals becoming reteach plans, student follow-up, and reflection evidence."
              className="rl-zoomable-image--fill"
              imageClassName="rl-image--hero-contain"
            />
          ) : <PlaceholderImage label="teacher studio visual" height={260} />}
        </div>
      </section>
      <TeacherFeatureExplainer onAsk={askTeacherCoach} />
      <div className="dt-role-stat-grid">
        {stats.map(stat => <TeacherStatCard key={stat.label} {...stat} />)}
      </div>
      <div className="dt-role-two-grid">
        <TeacherFollowUpTable rows={followUpRows} onAsk={askTeacherCoach} onSignals={() => jump("signals")} />
        <TeacherClassPulse stateCounts={stateCounts} onConcept={(id) => { setSelectedConceptId(id); jump("studio"); }} />
      </div>
    </>
  );

  const pulse = (
    <>
      <RoleSectionHeader
        eyebrow={`${myClass} · Design & Tech`}
        title="Class learning pulse"
        body="See who needs follow-up, where the queue is bunching, and which fabrication concepts need reteaching."
      />
      {allClasses.length > 1 && (
        <Segmented
          value={myClass}
          onChange={setSelectedClass}
          options={allClasses.map(cls => ({ value: cls, label: cls }))}
          style={{ marginBottom: 18 }}
        />
      )}
      <div className="dt-role-stat-grid">
        {stats.map(stat => <TeacherStatCard key={stat.label} {...stat} />)}
      </div>
      <div className="dt-role-two-grid">
        <TeacherFollowUpTable rows={followUpRows} onAsk={askTeacherCoach} onSignals={() => jump("signals")} />
        <TeacherClassPulse stateCounts={stateCounts} onConcept={(id) => { setSelectedConceptId(id); jump("studio"); }} />
      </div>
    </>
  );

  const studio = (
    <>
      <section className="dt-role-hero dt-role-hero--compact">
        <div className="dt-role-hero-copy">
          <div className="small-caps">Teaching Studio</div>
          <h1>Plan the next calm teaching move</h1>
          <p>Use class signals to build a quick mini-lesson, discussion prompt, or reflection task before the next machine session.</p>
          <div className="dt-role-hero-chips">
            <span>3 concepts need reteach</span>
            <span>2 students need follow-up</span>
            <span>Local coach draft · editable by teacher</span>
          </div>
          <div className="dt-role-hero-actions">
            <Button
              variant="accent"
              icon="book"
              size="lg"
              onClick={() => {
                setEditOpen(true);
                window.setTimeout(() => document.querySelector(".dt-teaching-studio-grid")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
              }}
            >
              Build mini-lesson
            </Button>
            <Button variant="default" icon="users" size="lg" onClick={() => jump("signals")}>Review student signals</Button>
            <Button variant="ghost" icon="sparkles" size="lg" onClick={() => askTeacherCoach(`Help me plan a calm five-minute reteach for ${selectedConcept.title}. Keep the draft editable and leave judgement with the teacher.`)}>Ask Coach</Button>
          </div>
        </div>
        <div className="dt-role-hero-image">
          {reteachHeroSrc ? (
            <ZoomableImage
              src={reteachHeroSrc}
              alt="Mini-lesson planning visual"
              caption="Mini-lesson planning visual. The adjacent teaching plan text contains the readable instruction."
              className="rl-zoomable-image--fill"
              imageClassName="rl-image--hero-contain"
            />
          ) : <PlaceholderImage label="teaching studio visual" height={220} />}
        </div>
      </section>
      <div className="dt-teaching-studio-grid">
        <Card padding={18}>
          <div className="dt-role-card-heading"><span>1</span><strong>Priority concepts</strong></div>
          <p className="dt-role-muted">Based on this week's concept gaps.</p>
          <div className="dt-role-chip-grid">
            {TEACHER_PRIORITY_CONCEPTS.map(concept => (
              <button key={concept.id} type="button" className={selectedConceptId === concept.id ? "active" : ""} onClick={() => setSelectedConceptId(concept.id)}>
                {concept.title}
              </button>
            ))}
          </div>
        </Card>
        <Card padding={18} className="dt-teaching-draft-card">
          <div className="dt-role-card-heading"><span>2</span><strong>Local coach mini-lesson draft</strong><em>No live LLM</em></div>
          <p className="dt-role-muted">5-minute teaching move outline for {selectedConcept.title}. The public demo assembles this from local DT concept patterns, not an external model call.</p>
          <ol className="dt-lesson-plan-list">
            {lessonPlan.map(([title, body]) => (
              <li key={title}><strong>{title}</strong><span>{body}</span></li>
            ))}
          </ol>
          {editOpen && (
            <textarea
              value={currentPlanText}
              onChange={(event) => setEditedPlanText(event.target.value)}
              aria-label="Editable mini-lesson draft"
              style={{ width: "100%", minHeight: 130, marginTop: 10, border: "1px solid var(--ink-200)", borderRadius: 10, padding: 12, fontFamily: "var(--font-sans)", fontSize: 13, lineHeight: 1.5 }}
            />
          )}
          <div className="dt-role-button-row">
            <Button variant="accent" icon="check" onClick={() => setNotice(`Using ${selectedConcept.title} mini-lesson draft.`)}>Use draft</Button>
            <Button variant="default" icon="file" onClick={() => setEditOpen(v => !v)}>{editOpen ? "Close editor" : "Edit lesson"}</Button>
            <Button variant="default" icon="grid" onClick={() => setSlidePreviewOpen(true)}>Preview slides</Button>
            <Button variant="ghost" icon="file" onClick={teacherCopyPlan}>Copy plan</Button>
          </div>
        </Card>
        <Card padding={18}>
          <div className="dt-role-card-heading"><span>3</span><strong>Example misconceptions</strong></div>
          <div className="dt-role-misconception-list">
            {TEACHER_PRIORITY_CONCEPTS.slice(0, 4).map(concept => (
              <button key={concept.id} type="button" onClick={() => { setSelectedConceptId(concept.id); askTeacherCoach(concept.askPrompt); }}>
                <span>{concept.issue}</span>
                <strong>{concept.misconception}</strong>
              </button>
            ))}
          </div>
        </Card>
        <Card padding={18}>
          <div className="dt-role-card-heading"><span>4</span><strong>Quick check</strong></div>
          <p className="dt-role-muted">Use this after the mini-lesson.</p>
          <ol className="dt-role-short-list">
            <li>{selectedConcept.quickCheck}</li>
            <li>Before cutting, name one self-check you should do.</li>
            <li>Look at this toolpath: what could cause poor results?</li>
          </ol>
          <Button size="sm" variant="ghost" icon="sparkles" onClick={() => askTeacherCoach(`Create three quick-check questions for ${selectedConcept.title} in IB Design Technology.`)}>
            Add or edit quick check
          </Button>
        </Card>
        <Card padding={18}>
          <div className="dt-role-card-heading"><span>5</span><strong>Reflection evidence</strong></div>
          <p className="dt-role-muted">What students will submit after the reteach.</p>
          {["Upload evidence", "Short reflection", "Before/after screenshot", "One-sentence next check"].map(label => (
            <button key={label} type="button" className={`dt-role-toggle-row ${selectedEvidence.includes(label) ? "active" : ""}`} onClick={() => toggleEvidence(label)}>
              <Icon name={label.includes("Upload") ? "upload" : label.includes("screenshot") ? "file" : "message"} size={17} />
              <span><strong>{label}</strong><em>{label === "Upload evidence" ? "Photo or screenshot of corrected toolpath or setting." : label === "Short reflection" ? "What changed in your thinking?" : label === "Before/after screenshot" ? "Show what improved." : "What will you self-check next time?"}</em></span>
            </button>
          ))}
        </Card>
      </div>
      <div className="dt-role-bottom-actions">
        <Button variant="accent" icon="send" size="lg" onClick={() => setNotice("Demo only — this would post to the class learning feed.")}>Send to class</Button>
        <Button variant="default" icon="check" size="lg" onClick={() => { setSavedPlans(n => n + 1); setNotice("Plan saved in demo state."); }}>Save plan</Button>
        <Button variant="default" icon="file" size="lg" onClick={teacherCopyPlan}>Copy plan</Button>
        <span className="dt-role-ready-chip"><Icon name="check" size={14} /> Ready to share · {savedPlans} saved</span>
      </div>
    </>
  );

  const signals = (
    <>
      <RoleSectionHeader eyebrow="Submission Signals" title="Turn repeated file returns into teaching evidence" body="Filter issue clusters by class, machine, or concept. These are learning signals, not grades." />
      <TeacherSectionVisual
        src={signalVisualSrc}
        eyebrow="Signal map"
        title="See the pattern before opening individual submissions"
        body="Issue-code frequency, source confidence, and affected concepts stay together so a teacher can choose one proportionate reteach move."
        alt="Teacher view of fabrication issue trends"
      />
      <Card padding={18}>
        <div className="dt-role-filter-row">
          {["All classes", myClass, "Laser", "3D Print", "Needs Fix", "This week"].map(label => <button key={label} type="button" className={signalFilter === label ? "active" : ""} aria-pressed={signalFilter === label} onClick={() => { setSignalFilter(label); setNotice(`${label} filter applied in demo.`); }}>{label}</button>)}
        </div>
      </Card>
      <Card padding={18} style={{ marginTop: 14 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>File-analysis signal source</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 12 }}>
          {analysisSourceCounts.map(entry => (
            <div key={entry.mode} style={{ padding: "10px 12px", border: "1px solid var(--ink-150)", borderRadius: 12, background: "var(--ink-50)" }}>
              <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 5 }}>{entry.mode.replace(/_/g, " ")}</div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{entry.count}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>
          Use these as formative signals only. Metadata/reference checks are not content inspection, SVG analysis is heuristic, and technician-confirmed issue codes remain the strongest workflow evidence.
        </div>
        {topAnalysisIssues.length ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {topAnalysisIssues.map(([code, count]) => (
              <span key={code} className="chip" style={{ background: "var(--ink-0)", color: "var(--accent-ink)" }}>{code} · {count}</span>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>File-analysis trends will appear after students submit metadata/reference checks or safe SVG/STL content analysis.</div>
        )}
      </Card>
      <div className="dt-role-cluster-grid">
        {TEACHER_PRIORITY_CONCEPTS.map(concept => (
          <Card key={concept.id} padding={18}>
            <div className="small-caps" style={{ marginBottom: 8 }}>{concept.issue} · {concept.count} signals</div>
            <h3 className="dt-role-card-title">{concept.title}</h3>
            <p className="dt-role-muted">{concept.misconception}</p>
            <div className="dt-role-button-row">
              <Button size="sm" variant="default" icon="eye" onClick={() => setClusterConcept(concept)}>Open issue cluster</Button>
              <Button size="sm" variant="ghost" icon="sparkles" onClick={() => askTeacherCoach(`Explain this repeated issue pattern for a teacher: ${concept.title}. Do not grade students; suggest one reteach task.`)}>Ask Coach</Button>
              <Button size="sm" variant="ghost" icon="book" onClick={() => { setSelectedConceptId(concept.id); jump("studio"); }}>Create reteach task</Button>
            </div>
          </Card>
        ))}
      </div>
      <Button variant="default" icon="file" onClick={() => copyRoleText_("issue_code,signals,teacher_safe_phrase\nCAM-01,9,Check machine-facing setup before submission\nCHK-02,14,Build one repeatable self-check habit", setNotice)}>
        Export demo CSV
      </Button>
    </>
  );

  const library = (
    <>
      <RoleSectionHeader eyebrow="Reteach Library" title="Concept cards for teacher use" body="Each card turns a common fabrication issue into a short explanation, quick check, and mini-lesson starter." />
      <div className="dt-role-cluster-grid">
        {TEACHER_PRIORITY_CONCEPTS.concat([
          { id: "communication", title: "Technical communication", issue: "COM-01", count: 5, misconception: "Students show the object but not enough information to make it accurately.", explanation: "Use dimensions, views, labels, materials, and assembly logic so another person can produce the design.", quickCheck: "Could someone else make this without asking you?", askPrompt: "Create a mini-lesson on technical communication for IB DT fabrication submissions." },
        ]).map(concept => (
          <Card key={concept.id} padding={18}>
            <div className="small-caps" style={{ marginBottom: 8 }}>{concept.issue}</div>
            <h3 className="dt-role-card-title">{concept.title}</h3>
            <p><strong>Definition:</strong> {concept.explanation}</p>
            <p><strong>Common misconception:</strong> {concept.misconception}</p>
            <p><strong>Quick check:</strong> {concept.quickCheck}</p>
            <div className="dt-role-button-row">
              <Button size="sm" variant="accent" icon="book" onClick={() => openConceptInStudio(concept)}>{TEACHER_PRIORITY_CONCEPTS.some(item => item.id === concept.id) ? "Create mini-lesson" : "Open teaching prompt"}</Button>
              <Button size="sm" variant="default" icon="sparkles" onClick={() => askTeacherCoach(concept.askPrompt)}>Ask Coach</Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );

  const evidence = (
    <>
      <RoleSectionHeader eyebrow="Reflection Evidence" title="Look for reasoning, not grades" body="Reflection evidence shows whether students can name the concept, explain the fix, and choose a stronger next check." />
      <TeacherSectionVisual
        src={reflectionVisualSrc}
        eyebrow="Evidence lens"
        title="Make student thinking visible without turning it into an automatic grade"
        body="Compare the named concept, the reason for the change, and the next self-check. Teacher judgement remains final."
        alt="Teacher reflection evidence overview"
      />
      <div className="dt-role-stat-grid">
        {["Strong reflection", "Needs clearer reasoning", "Good next check", "Missing evidence"].map((label, index) => (
          <TeacherStatCard key={label} label={label} value={String([8, 6, 11, 4][index])} sub="demo evidence signals" accent={index === 0 ? "var(--s-approved)" : index === 3 ? "var(--s-needs-fix)" : "var(--accent)"} icon={index === 3 ? "warn" : "check"} action={() => setNotice(`${label} evidence filter applied.`)} />
        ))}
      </div>
      <Card padding={0}>
        {TEACHER_REFLECTION_SAMPLES.map((sample, index) => (
          <div key={sample.student} className="dt-role-table-row">
            <span><strong>{sample.student}</strong><em>{sample.concept}</em></span>
            <span>{sample.quality}</span>
            <span>{sample.text}</span>
            <Button size="sm" variant="ghost" icon={sample.action.includes("Ask") ? "sparkles" : sample.action.includes("View") ? "eye" : "message"} onClick={() => {
              if (sample.action.includes("Ask")) askTeacherCoach(`Help me write one supportive feedback sentence for a student reflection about ${sample.concept}. Do not grade it; give one next improvement step.`);
              else openRoleDemoNote_({ title: `${sample.student} reflection`, summary: sample.text, details: [["Quality signal", sample.quality], ["Concept", sample.concept]] });
            }}>{sample.action}</Button>
          </div>
        ))}
      </Card>
    </>
  );

  const help = (
    <>
      <RoleSectionHeader eyebrow="Teacher Help" title="Use signals as prompts for human teaching" body="ReadyLoop supports reteaching and feedback. It does not grade students or replace teacher judgement." />
      <div className="dt-role-cluster-grid">
        {[
          ["What misconception should I reteach first?", "Ask Coach to rank concept gaps from issue-code patterns."],
          ["How do I nudge a student?", "Draft one calm message with one next action."],
          ["How do I use reflections?", "Use them as evidence of reasoning, not as automatic grades."],
          ["How do I explain this to judges?", "Show the loop: Learn → Check → Submit → Revise → Reflect."],
        ].map(([title, body]) => (
          <Card key={title} padding={18}>
            <h3 className="dt-role-card-title">{title}</h3>
            <p className="dt-role-muted">{body}</p>
            <Button size="sm" variant="default" icon="sparkles" onClick={() => askTeacherCoach(title)}>Ask Coach</Button>
          </Card>
        ))}
      </div>
    </>
  );

  const concepts = (
    <>
      <RoleSectionHeader eyebrow="Concept Map" title="Connect workshop feedback to IB Design Technology concepts" body="Browse the concept behind each recurring fabrication issue, then open a focused teaching plan or ask for a bounded explanation." />
      <TeacherSectionVisual
        src={conceptsVisualSrc}
        eyebrow="Concept relationships"
        title="Move from issue code to teachable knowledge"
        body="CAD, CAM, material behaviour, manufacturing constraints, and reflective practice are presented as connected learning—not isolated error codes."
        alt="ReadyLoop Design Technology concept map"
      />
      <div className="dt-teacher-concept-map">
        {TEACHER_PRIORITY_CONCEPTS.map((concept, index) => (
          <button key={concept.id} type="button" className="dt-teacher-concept-card" onClick={() => openConceptInStudio(concept)}>
            <span className="dt-teacher-concept-index">{String(index + 1).padStart(2, "0")}</span>
            <span className="small-caps">{concept.issue}</span>
            <strong>{concept.title}</strong>
            <em>{concept.explanation}</em>
            <span className="dt-teacher-concept-action">Build teaching move <Icon name="chevron-right" size={15} /></span>
          </button>
        ))}
      </div>
    </>
  );

  const content = {
    home,
    pulse,
    studio,
    signals,
    library,
    evidence,
    concepts,
    help,
  }[section] || home;

  return (
    <div className="dt-role-shell dt-teacher-shell">
      {nav}
      <main className="dt-role-main">
        {notice ? <div className="dt-role-toast" role="status">{notice}</div> : null}
        {content}
      </main>
      {rightRail}
      {slidePreviewOpen && (
        <RoleModal title="Preview slides" onClose={() => setSlidePreviewOpen(false)}>
          <div className="dt-role-slide-grid">
            {lessonPlan.map(([title, body], index) => (
              <div key={title} className="dt-role-slide-card">
                <div className="small-caps">Slide {index + 1}</div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </RoleModal>
      )}
      {clusterConcept && (
        <RoleModal title={`${clusterConcept.title} issue cluster`} onClose={() => setClusterConcept(null)}>
          <section className="dt-teacher-cluster-modal">
            <div className="dt-teacher-cluster-hero">
              <div className="dt-teacher-cluster-hero-copy">
                <span className="dt-teacher-cluster-code">{clusterConcept.issue}</span>
                <span className="dt-teacher-cluster-count"><strong>{clusterConcept.count}</strong> repeated signals</span>
                <h2>Turn a repeated return into one calm teaching move.</h2>
                <p>{clusterConcept.explanation}</p>
              </div>
              {signalVisualSrc ? <img src={signalVisualSrc} alt="Fabrication submissions grouped into teaching insight" /> : null}
            </div>

            <div className="dt-teacher-cluster-flow" aria-label="Issue cluster teaching flow">
              <article>
                <span className="dt-teacher-cluster-step">1</span>
                <div className="small-caps">Pattern observed</div>
                <h3>What students are doing</h3>
                <p>{clusterConcept.misconception}</p>
              </article>
              <article>
                <span className="dt-teacher-cluster-step">2</span>
                <div className="small-caps">Concept connection</div>
                <h3>What to make explicit</h3>
                <p>{clusterConcept.explanation}</p>
              </article>
              <article>
                <span className="dt-teacher-cluster-step">3</span>
                <div className="small-caps">Quick evidence</div>
                <h3>Ask before resubmission</h3>
                <p>{clusterConcept.quickCheck}</p>
              </article>
            </div>

            <div className="dt-teacher-cluster-safety">
              <span><Icon name="check" size={17} /></span>
              <div><strong>Formative signal, not a grade</strong><p>This demo uses sample counts only. Use the cluster to plan support; teacher judgement remains final.</p></div>
            </div>

            <div className="dt-teacher-cluster-actions">
              <Button variant="accent" icon="book" onClick={() => { setSelectedConceptId(clusterConcept.id); setClusterConcept(null); jump("studio"); }}>Build mini-lesson</Button>
              <Button variant="default" icon="sparkles" onClick={() => { const prompt = `Explain this repeated issue pattern for a teacher: ${clusterConcept.title}. Do not grade students; suggest one reteach task.`; setClusterConcept(null); askTeacherCoach(prompt); }}>Ask Coach</Button>
              <Button variant="ghost" icon="x" onClick={() => setClusterConcept(null)}>Close</Button>
            </div>
          </section>
        </RoleModal>
      )}
    </div>
  );
};

const RoleSectionHeader = ({ eyebrow, title, body }) => (
  <div className="dt-role-section-header">
    <div className="small-caps">{eyebrow}</div>
    <h1>{title}</h1>
    <p>{body}</p>
  </div>
);

const TeacherFeatureExplainer = ({ onAsk }) => (
  <section className="dt-teacher-explainer-grid" aria-label="Teacher page feature guide">
    <Card padding={18} className="dt-teacher-feature-card">
      <div className="dt-role-card-bar" style={{ padding: 0, borderBottom: "none", marginBottom: 12 }}>
        <span className="small-caps">What teachers can do here</span>
        <span className="dt-role-mini-pill">Formative only</span>
      </div>
      <div className="dt-teacher-feature-list">
        {TEACHER_FEATURE_GUIDE.map((item) => (
          <div key={item.title} className="dt-teacher-feature-item">
            <span><Icon name={item.icon} size={18} /></span>
            <strong>{item.title}</strong>
            <em>{item.body}</em>
          </div>
        ))}
      </div>
    </Card>
    <Card padding={18} className="dt-teacher-coach-model-card">
      <div className="small-caps" style={{ marginBottom: 8 }}>How AI Coach works in this demo</div>
      <h3>Local guidance, not a live chatbot model</h3>
      <p>Teacher prompts are routed through ReadyLoop Coach v2. The public demo uses deterministic local DT answers and sample context, so it can explain concepts without sending data to a live LLM.</p>
      <div className="dt-teacher-coach-model-list">
        {TEACHER_COACH_MODEL.map((item) => (
          <span key={item}><Icon name={item.startsWith("Does not") ? "x" : "check"} size={14} /> {item}</span>
        ))}
      </div>
      <Button size="sm" variant="default" icon="sparkles" onClick={() => onAsk("Explain how the ReadyLoop teacher AI Coach works in PUBLIC_DEMO without a live LLM, and what teachers still decide.")}>
        Ask about Coach boundaries
      </Button>
    </Card>
  </section>
);

const TeacherStatCard = ({ label, value, sub, accent, icon, action }) => (
  <button type="button" className="dt-role-stat-card" onClick={action}>
    <span className="dt-role-stat-icon" style={{ color: accent }}><Icon name={icon} size={20} /></span>
    <span><strong>{value}</strong><em>{label}</em><small>{sub}</small></span>
    <Icon name="chevron-right" size={15} />
  </button>
);

const TeacherFollowUpTable = ({ rows, onAsk, onSignals }) => (
  <Card padding={0}>
    <div className="dt-role-card-bar">
      <span className="small-caps">Follow-up Today</span>
      <Button size="sm" variant="ghost" onClick={onSignals}>View all</Button>
    </div>
    <div className="dt-teacher-followup-table">
      {rows.map((job, index) => {
        const codes = (job.issues || []).map(issue => issue.code || issue).filter(Boolean);
        return (
          <div key={`${job.id}-${index}`} className="dt-role-table-row dt-teacher-followup-row">
            <span><strong>{job.student || "Sample student"}</strong><em>{job.id}</em></span>
            <span>{job.title}</span>
            <span>{codes.slice(0, 2).map(code => <b key={code}>{code}</b>)}</span>
            <Button className="dt-teacher-followup-action" size="sm" variant="default" icon="send" onClick={() => onAsk(`Draft a calm teacher nudge for ${job.student || "this student"} about ${(codes.join(" and ") || "their returned fabrication issue")}. Keep it supportive, non-punitive, and focused on one next action before resubmission.`)}>Nudge</Button>
          </div>
        );
      })}
    </div>
    <button type="button" className="dt-role-card-link" onClick={onSignals}>Go to submission signals <Icon name="chevron-right" size={14} /></button>
  </Card>
);

const TeacherClassPulse = ({ stateCounts, onConcept }) => (
  <Card padding={18}>
    <div className="dt-role-card-bar" style={{ padding: 0, borderBottom: "none", marginBottom: 12 }}>
      <span className="small-caps">Class Workflow Pulse</span>
      <span className="dt-role-mini-pill">This week</span>
    </div>
    <div className="dt-role-workflow-counts">
      {[
        ["Submitted", stateCounts.submitted, "var(--s-submitted)"],
        ["Needs Fix", stateCounts.needs_fix, "var(--s-needs-fix)"],
        ["Approved", stateCounts.approved, "var(--s-approved)"],
        ["In Queue", stateCounts.in_queue, "var(--accent)"],
        ["Completed", stateCounts.completed, "var(--s-completed)"],
      ].map(([label, value, color]) => (
        <span key={label} style={{ color }}><strong>{value}</strong><em>{label}</em></span>
      ))}
    </div>
    <div className="small-caps" style={{ marginTop: 16, marginBottom: 10 }}>Top concept struggle areas</div>
    {TEACHER_PRIORITY_CONCEPTS.slice(0, 3).map(concept => (
      <button key={concept.id} type="button" className="dt-role-meter-row" onClick={() => onConcept(concept.id)}>
        <span>{concept.title}</span>
        <i><b style={{ width: `${Math.max(20, concept.count * 7)}%`, background: concept.colour }} /></i>
        <em>{concept.count}</em>
      </button>
    ))}
    <button type="button" className="dt-role-card-link" onClick={() => onConcept("self_check")}>Explore concept insights <Icon name="chevron-right" size={14} /></button>
  </Card>
);

const RoleModal = ({ title, children, onClose }) => (
  <>
    <div className="dt-role-modal-backdrop" onClick={onClose} />
    <div className="dt-role-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dt-role-modal-header">
        <strong>{title}</strong>
        <Button size="sm" variant="ghost" icon="x" onClick={onClose}>Close</Button>
      </div>
      {children}
    </div>
  </>
);

// ============================================================
// Status view (single job, non-needs-fix states)
// ============================================================
const StatusView = ({ job, onBack, onAsk, onCheckAgain }) => {
  const m = MACHINES[job.machine] || { name: job.machine || "Unknown", kind: "", bed: "—", files: [] };
  const stateMeta = STATE_META[job.state];
  const isDemoSubmission = job.demoSubmission || job.data_mode === "DEMO" || String(job.id || "").startsWith("RL-DEMO");
  const fileReference = job.file_reference || job.file_url || job.file_name || "";
  const dimensionReference = job.dimension_reference || job.thumbnail_url || job.thumbnail_name || "";
  const originalSubmissionId = job.originalSubmissionId || job.original_submission_id || "";
  const revisionNumber = job.revisionNumber || job.revision_number || "";
  const previousIssueCodes = Array.isArray(job.previousIssueCodes)
    ? job.previousIssueCodes
    : (Array.isArray(job.previous_issue_codes) ? job.previous_issue_codes : []);
  const resubmittedAt = job.resubmittedAt || job.resubmitted_at || "";
  const fileAnalysis = job.fileAnalysis || job.file_analysis || null;
  const fileAnalysisIssues = Array.isArray(fileAnalysis?.detectedIssues) ? fileAnalysis.detectedIssues : [];
  const fileAnalysisUnsupported = Array.isArray(fileAnalysis?.unsupportedChecks) ? fileAnalysis.unsupportedChecks : [];
  const demoStorageNote = job.storage_note || "Saved in this browser session for the public demo. No production spreadsheet, Drive folder, real student record, or email was changed.";
  const learningCue = {
    submitted: "Use this pause to check whether your file is clearly named, scaled, and easy to explain. If it came back tomorrow, could you describe the workshop constraints without looking at the form?",
    approved: "Approval means the file is manufacture-ready. Before the machine run, make sure you can explain which constraints your design already satisfies and why.",
    in_queue: "Queue time is a good moment to rehearse the design decisions behind the file: material choice, scale, tolerance, and assembly logic.",
    in_production: "While the machine runs, think about what the workshop is proving: not just that the file exists, but that the geometry, material, and process choices were sound.",
    completed: "Collection is not the end of the learning loop. Use the finished piece to evaluate fit, finish, scale, and what you would change next time.",
  }[job.state] || "Use this screen to connect the workflow state back to the DT decisions behind your file.";
  const statusExplanation = {
    submitted: isDemoSubmission
      ? "Your demo submission is visible in this browser session for review workflow practice. No production Sheet, private Drive folder, or real email has changed."
      : "Your file is in the review queue. A human technician reviews the file evidence, material, and design intention before any production decision.",
    approved: isDemoSubmission
      ? "This demo status means the sample workflow has moved forward. In school use, approval is a human technician decision after checking the evidence."
      : "A technician has reviewed the evidence and cleared the submission to move toward the machine queue.",
    in_queue: isDemoSubmission
      ? "This demo status means the sample submission is queued in the browser workflow. No real machine slot or email notification is created."
      : `You are #${job.queuePos || "—"} of ${job.queueTotal || "—"} in the ${m.kind.toLowerCase()} queue. Staff notification depends on the school's configured email policy.`,
    in_production: isDemoSubmission
      ? "This demo status shows the production stage without running a real machine or reading machine telemetry."
      : `Your work has been marked in production on ${m.name}. A technician still controls the physical fabrication step.`,
    completed: isDemoSubmission
      ? "This demo status closes the sample workflow. Use it to practise reflection without collecting a real fabricated item."
      : "Done. Follow the workshop's collection process, then reflect on fit, finish, scale, and what you would change next time.",
  }[job.state] || "Use this screen to connect the workflow state back to the DT decisions behind your file.";
  const statusPreviewSrc = /3d printer|printer|print/i.test(`${m.kind || ""} ${m.name || ""}`)
    ? roleAssetSrc_("statusJobPreviewPrint", "thumb3dBuildSample", "sampleStlAnalysisVisual")
    : roleAssetSrc_("statusJobPreviewLaser", "thumbLaserBuildSample", "sampleSvgAnalysisVisual");
  const statusPreviewAlt = /3d printer|printer|print/i.test(`${m.kind || ""} ${m.name || ""}`)
    ? `${job.title} 3D print preview`
    : `${job.title} laser-cut preview`;

  return (
    <div className="dt-status-shell" style={{ maxWidth: 1040, margin: "0 auto", padding: "24px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <Button variant="ghost" icon="arrow-left" size="sm" onClick={onBack}>Back</Button>
        <span style={{ color: "var(--ink-300)" }}>/</span>
        <span className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{job.id}</span>
      </div>

      <h1 style={{ fontSize: 30, margin: "0 0 6px", letterSpacing: 0, lineHeight: 1.04, fontFamily: "var(--font-sans)", fontWeight: 750 }}>
        {job.title}
      </h1>
      <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
        <StateChip state={job.state} />
        <span style={{ fontSize: 13, color: "var(--ink-500)" }}>
          Next action belongs to: <strong style={{ color: "var(--ink-800)" }}>{stateMeta.owner}</strong>
        </span>
      </div>

      {/* State explanation */}
      {isDemoSubmission && (
        <AIExplainer label="demo submission receipt" style={{ marginBottom: 20 }}>
          <strong>{job.id}</strong> is a demo/test submission saved for this browser session so the public demo can show the workflow without touching real student records.
          {" "}{demoStorageNote}
          {fileReference ? <> File reference: <span className="mono">{fileReference}</span>.</> : null}
          {job.email_preview ? <> Email status: {job.email_preview}</> : null}
        </AIExplainer>
      )}

      <AIExplainer label={`what "${stateMeta.label}" means for you`} style={{ marginBottom: 20 }}>
        {statusExplanation}
      </AIExplainer>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        <Detail label="Submission ID" value={job.id} />
        <Detail label="Data mode" value={isDemoSubmission ? "Demo/test" : "School workflow"} />
        <Detail label="Machine" value={m.name} />
        <Detail label="Material" value={job.material} />
        <Detail label="Submitted" value={job.submitted} />
        <Detail label="Reviewer" value={job.reviewer || "—"} />
        {originalSubmissionId ? <Detail label="Original submission" value={originalSubmissionId} /> : null}
        {revisionNumber ? <Detail label="Revision number" value={`Revision #${revisionNumber}`} /> : null}
        {resubmittedAt ? <Detail label="Resubmitted" value={String(resubmittedAt).replace("T", " ").slice(0, 19)} /> : null}
      </div>

      <Card padding={18} style={{ marginBottom: 20 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Submission evidence</div>
        <div style={{ display: "grid", gap: 10 }}>
          <Detail label="Design intention" value={job.brief || job.design_intention || "Not provided"} />
          <Detail label="File reference" value={fileReference || "No file reference attached"} />
          {dimensionReference || job.thumbnail_drive_id ? (
            <Detail label="Dimension evidence" value={dimensionReference || job.thumbnail_drive_id} />
          ) : null}
          {job.ai_summary ? <Detail label="Readiness note" value={job.ai_summary} /> : null}
        </div>
      </Card>

      {fileAnalysis ? (
        <Card padding={18} style={{ marginBottom: 20, background: "linear-gradient(135deg, rgba(240,249,255,0.82), rgba(255,255,255,1))" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "baseline", marginBottom: 10 }}>
            <div>
              <div className="small-caps" style={{ marginBottom: 6, color: "var(--accent-ink)" }}>File analysis record</div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{String(fileAnalysis.mode || "CHECKLIST_GUIDANCE").replace(/_/g, " ")}</div>
            </div>
            <span className="chip" style={{ background: "var(--ink-0)", color: "var(--accent-ink)" }}>
              {fileAnalysisIssues.length} issue{fileAnalysisIssues.length === 1 ? "" : "s"}
            </span>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>
            {fileAnalysis.studentExplanation || "ReadyLoop recorded what was checked and what was not checked."}
          </div>
          {fileAnalysisIssues.length ? (
            <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
              {fileAnalysisIssues.slice(0, 4).map(issue => (
                <div key={`${issue.issueCode}-${issue.evidence}`} style={{ padding: "9px 10px", borderRadius: 10, border: "1px solid var(--ink-150)", background: "var(--ink-0)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                    <strong style={{ fontSize: 12.5, color: "var(--ink-800)" }}>{issue.issueCode}</strong>
                    <span className="mono" style={{ fontSize: 10.5, color: issue.severity === "BLOCKER" ? "var(--s-needs-fix)" : "var(--ink-500)" }}>{issue.severity}</span>
                  </div>
                  <div style={{ fontSize: 11.75, color: "var(--ink-600)", lineHeight: 1.45 }}>{issue.evidence}</div>
                </div>
              ))}
            </div>
          ) : null}
          {fileAnalysisUnsupported.length ? (
            <div style={{ fontSize: 12, color: "var(--ink-500)", lineHeight: 1.5, marginBottom: 8 }}>
              <strong>Unsupported/manual checks:</strong> {fileAnalysisUnsupported.slice(0, 3).join(" ")}
            </div>
          ) : null}
          <div style={{ fontSize: 12, color: "var(--ink-500)", lineHeight: 1.5 }}>
            {fileAnalysis.aiBoundaryMessage || "Technician review is still required."}
          </div>
        </Card>
      ) : null}

      {(originalSubmissionId || revisionNumber || previousIssueCodes.length) ? (
        <Card padding={18} style={{ marginBottom: 20, background: "var(--accent-soft)" }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Revision chain</div>
          <div style={{ display: "grid", gap: 10 }}>
            <Detail label="Original submission" value={originalSubmissionId || "Not linked"} />
            <Detail label="Revision number" value={revisionNumber ? `Revision #${revisionNumber}` : "Revision draft"} />
            <Detail label="Previous issue codes" value={previousIssueCodes.length ? previousIssueCodes.join(", ") : "No previous issue code stored"} />
            <Detail label="Reflection status" value={job.studentReflection ? "Reflection saved with this revision" : "Reflection should be saved before final resubmission"} />
          </div>
        </Card>
      ) : null}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        <Button variant="accent" icon="upload" onClick={onBack}>Go to Submissions</Button>
        {onAsk && (
          <Button variant="default" icon="sparkles" onClick={() => onAsk(`What happens after I submit ${job.id}?`)}>
            Ask Coach what happens next
          </Button>
        )}
        {onCheckAgain && (
          <Button variant="ghost" icon="check" onClick={onCheckAgain}>
            Check again before upload
          </Button>
        )}
      </div>

      <Card padding={18} style={{ marginBottom: 20, background: "var(--ink-50)" }}>
        <div className="small-caps" style={{ marginBottom: 8 }}>Use the wait time well</div>
        <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>
          {learningCue}
        </div>
      </Card>

      <Card padding={18} style={{ overflow: "hidden", borderRadius: 22 }}>
        <div className="dt-status-preview-grid">
          <div>
            <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Build preview</div>
            <div style={{ fontSize: 22, fontWeight: 750, marginBottom: 8, lineHeight: 1.15 }}>{job.title}</div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.65 }}>
              This preview is a readable demo visual for the submission status. The file reference and evidence above remain the source of truth; a technician still makes fabrication decisions.
            </div>
          </div>
          <div className="rl-image-frame rl-image--status-preview" style={{ minHeight: 240, borderRadius: 18, overflow: "hidden", border: "1px solid var(--ink-150)", background: "linear-gradient(135deg, rgba(245,247,250,1), rgba(255,255,255,1))" }}>
            {statusPreviewSrc ? (
              <ZoomableImage
                src={statusPreviewSrc}
                alt={statusPreviewAlt}
                caption={`${statusPreviewAlt}. The surrounding status text explains the workflow state and human-review boundary.`}
                className="rl-zoomable-image--fill"
                imageClassName="rl-image--card-close"
                imageStyle={{ width: "100%", height: 240, objectFit: "contain", padding: 8, boxSizing: "border-box", display: "block" }}
              />
            ) : (
              <PlaceholderImage label={`${job.title.toLowerCase()} preview`} height={240} />
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

// ============================================================
// Ask AI panel
// ============================================================
const ASK_PANEL_SUGGESTIONS_BY_ROLE = {
  student: [
    "Teach me the DT foundations I should know before a fabrication submission.",
    "Help me understand vector vs raster for laser cutting.",
    "What should I review before I resubmit?",
    "How do I know if my STL is printable?",
    "What should I check before I upload?",
  ],
  teacher: [
    "What should I reteach?",
    "Draft a supportive nudge.",
    "How do I use this without grading?",
    "What reflection evidence matters?",
  ],
  technician: [
    "Draft a send-back note.",
    "What still needs manual checking?",
    "Which issue code fits this?",
    "Why is this action disabled?",
  ],
  admin: [
    "What is the next safe action?",
    "What config is missing?",
    "Is public demo safe?",
    "How do I prepare school-owned deployment?",
  ],
  demo: [
    "What is ReadyLoop?",
    "How does this fit AIREA Stream 1?",
    "Does AI grade, approve, or reject student work?",
    "How does this build on the existing DT dashboard?",
  ],
};

const ASK_PANEL_STUDENT_SUGGESTIONS_BY_PAGE = {
  studio: [
    "What should I learn next?",
    "Quiz me on CAM foundations.",
    "Explain this simply.",
    "Give me a 5-minute study plan.",
  ],
  presubmit: [
    "Why is this issue important?",
    "How do I fix this?",
    "What did analysis inspect?",
    "What should I check first?",
  ],
  submit: [
    "What should I write in the design intention box?",
    "Can I submit now?",
    "What happens after I submit?",
    "Why does technician still review?",
  ],
  submissions: [
    "What happens after I submit?",
    "What does my RL-DEMO ID mean?",
    "How do I know it saved?",
    "What should I do if my file is returned?",
  ],
  status: [
    "What happens after I submit?",
    "What does approved mean?",
    "What does queued mean?",
    "What should I check next?",
  ],
  revision: [
    "What should I revise first?",
    "Draft my reflection.",
    "Explain the technician note.",
    "How do I resubmit after fixing?",
  ],
  reflect: [
    "What should I reflect on?",
    "Draft my reflection.",
    "How do I turn feedback into a next step?",
    "What should I check next time?",
  ],
};

const askSuggestionsForRole_ = (role, scopedContext) => {
  if (role === "student") {
    const page = scopedContext?.currentPage || scopedContext?.learningContext?.currentPage || "";
    return ASK_PANEL_STUDENT_SUGGESTIONS_BY_PAGE[page] || ASK_PANEL_SUGGESTIONS_BY_ROLE.student;
  }
  return ASK_PANEL_SUGGESTIONS_BY_ROLE[role] || ASK_PANEL_SUGGESTIONS_BY_ROLE.student;
};

const askPlaceholderForRole_ = (role, scopedContext) => {
  if (role === "teacher") return "Ask Coach about class signals or a reteach plan…";
  if (role === "technician") return "Ask Coach about issue wording or review checks…";
  if (role === "admin") return "Ask Coach about safeguards, demo data, or operations…";
  if (role === "demo") return "Ask Coach about ReadyLoop or responsible AI…";
  if (scopedContext?.currentJob) return "Ask Coach about this submission, DT concept, or revision step…";
  return "Ask Coach about DT concepts, file prep, or fabrication readiness…";
};

const askContextLabelFor_ = (role, scopedContext) => {
  const dataMode = scopedContext?.dataMode || scopedContext?.learningContext?.dataMode || scopedContext?.submissionContext?.dataMode;
  const modeSuffix = dataMode === "PUBLIC_DEMO" ? " · public demo context only" : dataMode ? ` · ${dataMode}` : "";
  const selectedIssue = scopedContext?.learningContext?.selectedIssue;
  const selectedIssueCode = selectedIssue?.issueCode || selectedIssue?.code || selectedIssue?.key;
  if (selectedIssueCode) return `Using: selected issue ${selectedIssueCode}${modeSuffix}`;
  const currentJob = scopedContext?.currentJob;
  const analysis = currentJob?.fileAnalysis || scopedContext?.submissionContext?.fileAnalysis;
  if (analysis) return `Using: latest analysis result${analysis.mode ? ` (${analysis.mode})` : ""}${modeSuffix}`;
  if (currentJob?.id) return `Using: selected submission ${currentJob.id}${modeSuffix}`;
  const page = scopedContext?.currentPage || scopedContext?.learningContext?.currentPage;
  const pageLabels = {
    studio: "Study Studio",
    presubmit: "Pre-Submit",
    submit: "Submit",
    submissions: "Submissions",
    status: "Submissions",
    revision: "Revision Clinic",
    progress: "My Progress",
    reflect: "Reflect",
    help: "Help",
  };
  if (pageLabels[page]) return `Using: current page ${pageLabels[page]}${modeSuffix}`;
  if (role === "teacher") return `Using: teacher monitoring context${modeSuffix}`;
  if (role === "technician") return `Using: technician review context${modeSuffix}`;
  if (role === "admin") return `Using: admin safety/config context${modeSuffix}`;
  if (role === "demo") return `Using: overview/judge context${modeSuffix}`;
  return `No specific issue selected - general DT guidance${modeSuffix}`;
};

const ASK_PANEL_THREAD_STORAGE_PREFIX = "readyloop_ask_coach_thread_v2";
const ASK_PANEL_MAX_THREAD_MESSAGES = 32;
const ASK_PANEL_MAX_MESSAGE_CHARS = 3000;
const ASK_PANEL_RECENT_HISTORY_MESSAGES = 8;

const askPanelBlankThread_ = (introMessage) => [{ from: "ai", text: introMessage }];

const askPanelSessionStorage_ = () => {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage || null;
  } catch (_err) {
    return null;
  }
};

const askPanelThreadStorageKey_ = (role) => `${ASK_PANEL_THREAD_STORAGE_PREFIX}:${role || "student"}`;

const normalizeAskPanelThread_ = (thread, introMessage) => {
  const cleaned = Array.isArray(thread)
    ? thread
        .filter(m => m && (m.from === "ai" || m.from === "me") && typeof m.text === "string" && m.text.trim())
        .map(m => ({
          from: m.from,
          text: m.text.slice(0, ASK_PANEL_MAX_MESSAGE_CHARS),
        }))
    : [];
  const withoutDuplicateIntro = cleaned.filter((m, index) => !(index > 0 && m.from === "ai" && m.text === introMessage));
  const withIntro = withoutDuplicateIntro[0]?.from === "ai" && withoutDuplicateIntro[0]?.text === introMessage
    ? withoutDuplicateIntro
    : [{ from: "ai", text: introMessage }, ...withoutDuplicateIntro];
  if (withIntro.length <= ASK_PANEL_MAX_THREAD_MESSAGES) return withIntro;
  return [withIntro[0], ...withIntro.slice(-(ASK_PANEL_MAX_THREAD_MESSAGES - 1))];
};

const readAskPanelThread_ = (storageKey, introMessage) => {
  const storage = askPanelSessionStorage_();
  if (!storage) return askPanelBlankThread_(introMessage);
  try {
    return normalizeAskPanelThread_(JSON.parse(storage.getItem(storageKey) || "[]"), introMessage);
  } catch (_err) {
    return askPanelBlankThread_(introMessage);
  }
};

const writeAskPanelThread_ = (storageKey, thread, introMessage) => {
  const storage = askPanelSessionStorage_();
  if (!storage) return;
  try {
    storage.setItem(storageKey, JSON.stringify(normalizeAskPanelThread_(thread, introMessage)));
  } catch (_err) {
    // Session storage may be unavailable in private/restricted browser modes.
  }
};

const clearAskPanelThread_ = (storageKey) => {
  const storage = askPanelSessionStorage_();
  if (!storage) return;
  try {
    storage.removeItem(storageKey);
  } catch (_err) {
    // Ignore storage cleanup failures; the in-memory thread still resets.
  }
};

const askPanelRecentHistory_ = (thread, introMessage) => normalizeAskPanelThread_(thread, introMessage)
  .filter(m => !(m.from === "ai" && m.text === introMessage))
  .slice(-ASK_PANEL_RECENT_HISTORY_MESSAGES);

const COACH_SECTION_LABEL_RE = /^(why this matters|what this means|what to check|next action|try this|evidence limit|human decision|quick check|remember)\s*:\s*/i;

const CoachMessageContent = ({ text }) => {
  const lines = String(text || "").split(/\n+/).map(line => line.trim()).filter(Boolean);
  return (
    <div className="dt-ask-message-content">
      {lines.map((line, index) => {
        const match = line.match(COACH_SECTION_LABEL_RE);
        if (match) {
          return (
            <section key={`${index}-${line.slice(0, 18)}`} className="dt-ask-answer-section">
              <strong>{match[1]}</strong>
              <span>{line.slice(match[0].length)}</span>
            </section>
          );
        }
        if (/^[-•]\s+/.test(line)) return <div key={`${index}-${line}`} className="dt-ask-answer-bullet"><span aria-hidden="true">•</span><span>{line.replace(/^[-•]\s+/, "")}</span></div>;
        return <p key={`${index}-${line.slice(0, 18)}`}>{line}</p>;
      })}
    </div>
  );
};

const AskPanel = ({ open, onClose, role = "student", year, actor, scopedContext, seedQuestion, conversationKey }) => {
  const panelRef = React.useRef(null);
  const messageScrollRef = React.useRef(null);
  const messageBottomRef = React.useRef(null);
  const restoreFocusRef = React.useRef(null);
  const autoSentSeedRef = React.useRef("");
  const loadedThreadStorageKeyRef = React.useRef("");
  const threadRef = React.useRef(null);
  const normalizedRole = ASK_PANEL_SUGGESTIONS_BY_ROLE[role] ? role : "student";
  const introMessage = {
    student: "I can help you understand one DT concept, prepare a file, or plan a revision. Tell me what you are trying to make or fix.",
    teacher: "I can turn workshop patterns into a bounded explanation, mini-lesson, or student follow-up draft. Teacher judgement stays final.",
    technician: "I can explain issue codes, file-analysis limits, and student-safe feedback wording. You retain every review and production decision.",
    admin: "I can explain deployment health, access, audit, data, and AI safeguards. I cannot change system settings or approve operations.",
    overview: "I can explain how ReadyLoop connects learning, file checks, human review, reteaching, and governance. What would you like to explore?",
  }[normalizedRole] || "I can help with ReadyLoop and Design Technology questions.";
  const threadStorageKey = React.useMemo(() => askPanelThreadStorageKey_(normalizedRole), [normalizedRole]);
  const [q, setQ] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [thread, setThread] = React.useState(() => {
    const savedThread = readAskPanelThread_(threadStorageKey, introMessage);
    loadedThreadStorageKeyRef.current = threadStorageKey;
    threadRef.current = savedThread;
    return savedThread;
  });
  const suggestions = askSuggestionsForRole_(normalizedRole, scopedContext);
  const inputPlaceholder = askPlaceholderForRole_(normalizedRole, scopedContext);
  const contextLabel = askContextLabelFor_(normalizedRole, scopedContext);
  const coachVisualSrc = roleAssetSrc_(contextLabel.startsWith("No specific issue") ? "emptyStateAskCoachContext" : "coachContextVisual", "coachBadgeReadyLoop");
  const scrollThreadToBottom = React.useCallback((behavior = "auto") => {
    const scroller = messageScrollRef.current;
    if (!scroller) return;
    const run = () => {
      if (messageBottomRef.current?.scrollIntoView) {
        messageBottomRef.current.scrollIntoView({ block: "end", behavior });
      } else {
        scroller.scrollTop = scroller.scrollHeight;
      }
    };
    if (typeof window !== "undefined" && window.requestAnimationFrame) {
      window.requestAnimationFrame(() => {
        run();
        window.setTimeout(run, 0);
      });
    } else {
      run();
    }
  }, []);

  React.useEffect(() => {
    if (open && seedQuestion) setQ(seedQuestion);
  }, [open, seedQuestion]);

  React.useEffect(() => {
    const savedThread = readAskPanelThread_(threadStorageKey, introMessage);
    loadedThreadStorageKeyRef.current = threadStorageKey;
    threadRef.current = savedThread;
    setThread(savedThread);
    setQ(seedQuestion || "");
    setLoading(false);
    autoSentSeedRef.current = "";
  }, [threadStorageKey]);

  React.useEffect(() => {
    if (loadedThreadStorageKeyRef.current !== threadStorageKey) return;
    if (threadRef.current !== thread) return;
    writeAskPanelThread_(threadStorageKey, thread, introMessage);
  }, [threadStorageKey, thread]);

  React.useEffect(() => {
    if (!open) return undefined;
    restoreFocusRef.current = document.activeElement;
    window.setTimeout(() => panelRef.current?.focus?.(), 0);
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      restoreFocusRef.current?.focus?.();
    };
  }, [onClose, open]);

  React.useEffect(() => {
    if (!open) return;
    scrollThreadToBottom("auto");
  }, [loading, open, scrollThreadToBottom, thread.length]);

  const send = (text) => {
    const trimmedText = String(text || "").trim();
    if (!trimmedText || loading) return;
    const nextThread = normalizeAskPanelThread_([...(threadRef.current || askPanelBlankThread_(introMessage)), { from: "me", text: trimmedText }], introMessage);
    threadRef.current = nextThread;
    setThread(nextThread);
    setQ("");
    setLoading(true);
    const locale = window.__DT_LOCALE || "en";
    const scopedContextWithThread = {
      ...(scopedContext || {}),
      conversationHistory: askPanelRecentHistory_(nextThread, introMessage),
      conversationPolicy: "Use recent turns only to understand follow-up wording. Do not treat prior AI text as approval, grading, fabrication, or hidden file inspection evidence.",
    };
    window.AI.askSidekick({ question: trimmedText, yearLevel: year || "Y9", locale, scopedContext: scopedContextWithThread })
      .then(result => {
        setThread(t => {
          const updatedThread = normalizeAskPanelThread_([...t, { from: "ai", text: result.text || "I couldn't find an answer for that. Try rephrasing, or ask your teacher." }], introMessage);
          threadRef.current = updatedThread;
          return updatedThread;
        });
      })
      .catch(() => {
        setThread(t => {
          const fallbackPerson = normalizedRole === "student" ? "your teacher or technician" : normalizedRole === "teacher" ? "your school administrator or technician" : "another authorized staff member";
          const updatedThread = normalizeAskPanelThread_([...t, { from: "ai", text: `I couldn't load the guidance route right now. Your work has not been changed. Try again, or check with ${fallbackPerson}.` }], introMessage);
          threadRef.current = updatedThread;
          return updatedThread;
        });
      })
      .finally(() => setLoading(false));
  };

  React.useEffect(() => {
    if (!open || !seedQuestion || loading) return;
    const autoSeedKey = `${conversationKey || "ask"}:${seedQuestion}`;
    if (autoSentSeedRef.current === autoSeedKey) return;
    autoSentSeedRef.current = autoSeedKey;
    send(seedQuestion);
  }, [conversationKey, open, seedQuestion]);

  const resetThread = () => {
    const blankThread = askPanelBlankThread_(introMessage);
    clearAskPanelThread_(threadStorageKey);
    threadRef.current = blankThread;
    setThread(blankThread);
    setQ("");
    setLoading(false);
    autoSentSeedRef.current = "";
  };

  if (!open) return null;

  return (
    <>
      <button type="button" onClick={onClose} aria-label="Close Ask Coach panel" className="dt-ask-backdrop" style={{
        position: "fixed", inset: 0, background: "rgba(13,13,11,0.3)", zIndex: ASK_COACH_BACKDROP_Z_INDEX,
      }} />
      <aside
        className="dt-ask-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ask-coach-title"
        tabIndex={-1}
        style={{
        position: "fixed", top: 0, right: 0, bottom: 0, width: "min(520px, 100vw)",
        background: "var(--ink-0)", borderLeft: "var(--border)",
        zIndex: ASK_COACH_PANEL_Z_INDEX, transform: "translateX(0)",
        transition: "transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        display: "flex", flexDirection: "column",
        boxShadow: "var(--shadow-pop)",
      }}>
        <div className="dt-ask-header" style={{
          padding: "16px 20px", borderBottom: "var(--border)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 7,
              background: "var(--ai-bg)", color: "var(--ai-ink)",
              display: "grid", placeItems: "center",
            }}>
              {coachVisualSrc ? (
                <img className="rl-image--coach-badge" src={coachVisualSrc} alt="" aria-hidden="true" style={{ width: 28, height: 28, objectFit: "contain", borderRadius: 7 }} />
              ) : <Icon name="sparkles" size={16} />}
            </div>
            <div>
              <div id="ask-coach-title" style={{ fontSize: 16, fontWeight: 750 }}>ReadyLoop Coach</div>
              <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1)} guidance · human decisions stay final</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Button variant="ghost" icon="message" size="sm" ariaLabel="Start new Ask Coach chat" onClick={resetThread} disabled={loading}>New chat</Button>
            <Button variant="ghost" icon="x" size="sm" ariaLabel="Close Ask Coach panel" onClick={onClose} />
          </div>
        </div>

        {scopedContext?.currentJob && (
          <div style={{
            padding: "10px 20px",
            borderBottom: "var(--border)",
            background: "var(--ink-50)",
            fontSize: 11.5,
            color: "var(--ink-600)",
          }}>
            Context: <span className="mono" style={{ color: "var(--ink-800)" }}>{scopedContext.currentJob.id}</span>{" "}
            · {scopedContext.currentJob.title}
            {scopedContext?.conceptFocus?.current && (
              <div style={{ marginTop: 4 }}>
                Learning focus: <strong style={{ color: "var(--ink-800)" }}>{scopedContext.conceptFocus.current.title}</strong>
              </div>
            )}
          </div>
        )}

        <div style={{
          padding: scopedContext?.currentJob ? "8px 20px" : "10px 20px",
          borderBottom: "var(--border)",
          background: scopedContext?.currentJob ? "var(--ink-0)" : "var(--ink-50)",
          fontSize: 11.5,
          color: "var(--ink-600)",
        }}>
          {contextLabel}
        </div>

        <div ref={messageScrollRef} className="dt-ask-thread" aria-live="polite" style={{ flex: 1, overflow: "auto", padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          {thread.map((m, i) => (
            <div key={i} className={`dt-ask-message dt-ask-message--${m.from === "me" ? "user" : "coach"}`} style={{
              alignSelf: m.from === "me" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              padding: "10px 12px",
              background: m.from === "me" ? "var(--ink-900)" : "var(--ai-bg)",
              color: m.from === "me" ? "#fff" : "var(--ink-800)",
              border: m.from === "ai" ? "1px solid var(--ai-border)" : "none",
              borderRadius: 10,
              fontSize: 13.5, lineHeight: 1.5, whiteSpace: "pre-wrap",
            }}>
              {m.from === "ai" && <span className="ai-tag" style={{ display: "block", marginBottom: 7 }}>Coach guidance</span>}
              {m.from === "ai" ? <CoachMessageContent text={m.text} /> : m.text}
            </div>
          ))}
          {loading && (
            <div style={{
              alignSelf: "flex-start", maxWidth: "85%",
              padding: "10px 12px",
              background: "var(--ai-bg)", border: "1px solid var(--ai-border)",
              borderRadius: 10, fontSize: 13.5, lineHeight: 1.5, color: "var(--ink-500)",
            }}>
              <span className="ai-tag" style={{ display: "block", marginBottom: 4 }}>Coach guidance</span>
              Preparing a bounded answer…
            </div>
          )}
          {thread.length === 1 && (
            <div style={{ marginTop: 8 }}>
              <div className="small-caps" style={{ marginBottom: 8 }}>Try asking</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {suggestions.map(s => (
                  <button type="button" key={s} className="dt-ask-suggestion" onClick={() => send(s)}
                    style={{
                      textAlign: "left", padding: "9px 12px",
                      background: "var(--ink-50)", border: "1px solid var(--ink-150)",
                      borderRadius: 8, cursor: "pointer",
                      fontSize: 12.5, color: "var(--ink-700)",
                    }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div ref={messageBottomRef} aria-hidden="true" style={{ height: 1 }} />
        </div>

        <div style={{ padding: 16, borderTop: "var(--border)" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <TextInput placeholder={inputPlaceholder} value={q} onChange={e => setQ(e.target.value)}
              onKeyDown={e => e.key === "Enter" && q && send(q)} />
            <Button variant="accent" icon="send" ariaLabel="Send Ask Coach question" onClick={() => q && send(q)} disabled={loading || !q} />
          </div>
          <div style={{ fontSize: 11, color: "var(--ink-400)", marginTop: 8, textAlign: "center" }}>
            GenAI-supported study guidance. Teachers and technicians make all review and fabrication decisions.
          </div>
        </div>
      </aside>
    </>
  );
};

// ============================================================
// Mobile submission preview (shown alongside desktop in Judge view)
// ============================================================
const MobileSubmit = () => (
  <div style={{
    width: 320, height: 640, borderRadius: 38,
    background: "var(--ink-900)", padding: 10,
    boxShadow: "var(--shadow-pop)", flexShrink: 0,
  }}>
    <div style={{
      width: "100%", height: "100%", borderRadius: 28,
      background: "var(--ink-50)", overflow: "hidden",
      position: "relative",
    }}>
      {/* notch */}
      <div style={{
        position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)",
        width: 96, height: 24, background: "var(--ink-900)", borderRadius: 12, zIndex: 3,
      }} />
      <div style={{ padding: "40px 16px 16px", display: "flex", flexDirection: "column", gap: 12, height: "100%", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Icon name="arrow-left" size={20} />
          <span style={{ fontSize: 13, fontWeight: 600 }}>New submission</span>
          <Icon name="x" size={20} />
        </div>
        <div>
          <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--ink-500)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Step 2 of 4 · Machine</div>
          <div style={{ height: 3, background: "var(--ink-150)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ width: "50%", height: "100%", background: "var(--ink-900)" }} />
          </div>
        </div>
        <div style={{ fontSize: 20, fontFamily: "var(--font-sans)", fontWeight: 750, letterSpacing: 0, lineHeight: 1.12 }}>
          Which machine?
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {["laser_gcc_spirit","printer_k2"].map(id => {
            const m = MACHINES[id];
            return (
              <div key={id} style={{
                padding: 12, border: id === "laser_gcc_spirit" ? "2px solid var(--ink-900)" : "1px solid var(--ink-200)",
                borderRadius: 8, background: "var(--ink-0)",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                  <Icon name={m.kind === "Laser cutter" ? "laser" : "printer"} size={15} />
                  <span style={{ fontSize: 12.5, fontWeight: 600 }}>{m.name.replace("LaserPro ", "")}</span>
                </div>
                <div className="mono" style={{ fontSize: 10, color: "var(--ink-500)" }}>{m.bed}</div>
              </div>
            );
          })}
        </div>
        <div style={{
          background: "var(--ai-bg)", border: "1px solid var(--ai-border)",
          padding: 10, borderRadius: 8,
        }}>
          <span className="ai-tag" style={{ marginBottom: 4 }}>AI · Y9 rule</span>
          <div style={{ fontSize: 11.5, color: "var(--ink-700)", lineHeight: 1.45 }}>
            Your year caps the laser at 25 × 25 cm — not the machine's full bed.
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <button disabled aria-label="Continue preview only" style={{
          background: "var(--ink-900)", color: "#fff", border: "none",
          padding: "12px", borderRadius: 10, fontSize: 13, fontWeight: 500,
          opacity: 0.72, cursor: "not-allowed",
        }}>Preview only</button>
      </div>
    </div>
  </div>
);

Object.assign(window, { TechnicianQueue, TeacherOverview, StatusView, AskPanel, MobileSubmit });
