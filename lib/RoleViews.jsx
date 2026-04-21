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
      ["File", isThumb ? (job.thumbnail_name || "dimension screenshot") : (job.file_name || job.title || "submitted file")],
      ["Drive ID", isThumb ? (job.thumbnail_drive_id || "Unavailable") : (job.file_drive_id || "Unavailable")],
      ["Stored path", job.storage_path || "Unavailable"],
    ],
  });
}

const TechnicianQueue = ({ jobs, onOpenJob, onJobUpdate }) => {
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

  return (
    <div className="dt-queue-grid" style={{ display: "grid", gridTemplateColumns: "280px 1fr 1.2fr", height: "calc(100vh - 56px)" }}>
      {/* Column 1 — filters */}
      <div style={{ borderRight: "var(--border)", background: "var(--ink-0)", padding: "18px 14px" }}>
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
          <button key={f.v} onClick={() => setFilter(f.v)}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              width: "100%", padding: "8px 10px",
              background: filter === f.v ? "var(--ink-100)" : "transparent",
              border: "none", borderRadius: 6, cursor: "pointer",
              fontSize: 13, color: "var(--ink-800)",
              textAlign: "left", marginBottom: 2,
            }}>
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
      <div style={{ borderRight: "var(--border)", background: "var(--ink-50)", overflow: "auto" }}>
        <div style={{
          padding: "14px 20px", borderBottom: "var(--border)",
          background: "var(--ink-0)", display: "flex", alignItems: "center", gap: 10,
          position: "sticky", top: 0, zIndex: 2,
        }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{filtered.length} jobs</div>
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
      <div style={{ overflow: "auto", background: "var(--ink-0)" }}>
        {selected
          ? <TechDetail job={selected} ops={ops}
              onTransition={handleTransition} onReturn={handleReturn} onReject={handleReject} />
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
    <div onClick={onClick} style={{
      padding: "14px 20px", borderBottom: "1px solid var(--ink-100)",
      background: selected ? "var(--ink-0)" : "transparent",
      borderLeft: selected ? "3px solid var(--ink-900)" : "3px solid transparent",
      cursor: "pointer",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{job.id}</span>
        <StateChip state={job.state} size="sm" />
        <span style={{ fontSize: 11, color: "var(--ink-500)" }}>{(job.submitted || job.submitted_at || "").split(",")[0]}</span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{job.title}</div>
      <div style={{ fontSize: 12, color: "var(--ink-500)" }}>
        {(job.student || job.student_name || "—")} · {job.year} · {(m.kind || "").toLowerCase() || "machine"}, {job.material}
      </div>
    </div>
  );
};

const TechDetail = ({ job, ops, onTransition, onReturn, onReject }) => {
  const m = MACHINES[job.machine] || { name: job.machine || "Unknown", kind: "", bed: "—", files: [] };
  const actionConfig = STAFF_TRANSITIONS[job.state] || {};
  const primaryAction = actionConfig.primary || null;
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
  const reviewIssues = (Array.isArray(job.issues) ? job.issues : [])
    .map(issue => typeof issue === "string" ? issue : issue?.code)
    .filter(Boolean)
    .map(code => ISSUE_CODES[code] || { code, title: code.replace(/_/g, " "), short: "" });
  const currentNote = String(job.note || "").trim();
  const rawPairs = [
    ["Job ID", job.id],
    ["State", job.state],
    ["Student email", studentEmail],
    ["Teacher email", job.teacher_email || "—"],
    ["Reviewer", job.reviewer || job.reviewer_email || "—"],
    ["Sheet row", job.row_number || "—"],
    ["Sheet", job.sheet_name || ops?.storage?.jobsSheet?.name || "Jobs"],
    ["File Drive ID", job.file_drive_id || "—"],
    ["Screenshot Drive ID", job.thumbnail_drive_id || "—"],
    ["Issue pins", Array.isArray(job.issuePins) && job.issuePins.length ? job.issuePins.length : "—"],
    ["Updated", job.updated_at || "—"],
  ];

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
    if (!onReturn || busy || selectedCodes.length === 0) return;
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
    <div style={{ padding: "20px 24px" }}>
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
          <button onClick={() => setFlash(null)}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, lineHeight: 1, color: "inherit" }}>
            ×
          </button>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 4 }}>
        <span className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{job.id}</span>
        <StateChip state={job.state} size="sm" />
      </div>
      <h2 style={{ margin: "0 0 4px", fontSize: 22, fontFamily: "var(--font-serif)", fontWeight: 500, letterSpacing: -0.3 }}>
        {job.title}
      </h2>
      <div style={{ fontSize: 13, color: "var(--ink-500)", marginBottom: 18 }}>
        {job.student} · {job.year} · {job.class}
      </div>

      <div style={{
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

      <div className="dt-tech-detail-grid" style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 18 }}>
        <div>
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

          <div style={{ marginTop: 16 }}>
            <AIExplainer label="submission summary">
              <strong>{job.id}</strong> — {job.title}. Submitted {job.submitted || "recently"} by {job.student} ({job.year}, {job.class}).
              {" "}Machine: {m.name}{job.material ? `, ${job.material}` : ""}. Rule cap for this pathway: {yearRuleSummary_(job)}.
              {job.pathway === "special" && job.teacher_email ? ` Special Request backed by ${job.teacher_email}.` : ""}
              {" "}Use the raw storage links below if you need to inspect the exact sheet row or uploaded files.
            </AIExplainer>
          </div>

          <Card padding={18} style={{ marginTop: 16 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Files and storage</div>
          <div style={{ display: "grid", gap: 10 }}>
              <StorageCard
                label="Design file"
                value={job.file_url || "Stored after live upload; no direct link in demo seed."}
                meta={[job.file_drive_id || null, job.storage_path || null].filter(Boolean).join(" · ") || "No Drive ID attached"}
                action={job.file_url ? "Open file" : (job.file_drive_id ? "Open file reference" : null)}
                onAction={() => job.file_url ? window.open(job.file_url, "_blank") : openJobFileReference_(job, "file")}
              />
              <StorageCard
                label="Dimension screenshot"
                value={job.thumbnail_url || "Only required for 3D print jobs; shown here when attached."}
                meta={[job.thumbnail_drive_id || null, job.thumbnail_name || null].filter(Boolean).join(" · ") || "No screenshot attached"}
                action={job.thumbnail_url ? "Open screenshot" : (job.thumbnail_drive_id ? "Open screenshot reference" : null)}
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
            <div className="small-caps" style={{ marginBottom: 10 }}>Raw data</div>
            <div style={{ display: "grid", gap: 8 }}>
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
                Student attachments are stored in Google Drive. Submission metadata and state live in the Jobs sheet; state history is tracked separately in Audit.
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ── Idle: show decision buttons ── */}
      {mode === "idle" && (
        <Card padding={18} style={{ marginTop: 22 }}>
          <div className="small-caps" style={{ marginBottom: 8 }}>Next action</div>
          <div style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 14 }}>
            {actionConfig.helper || "Use the controls below to advance the job or send it back with clear feedback."}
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
            <div className="small-caps" style={{ marginBottom: 6 }}>Note to student <span style={{ fontWeight: 400, textTransform: "none", fontSize: 11 }}>(optional)</span></div>
            <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
              placeholder="Any extra context the student should know…"
              style={{
                width: "100%", minHeight: 72, padding: "10px 12px",
                border: "1px solid var(--ink-200)", borderRadius: 8,
                fontSize: 13, lineHeight: 1.5, resize: "vertical",
                fontFamily: "var(--font-sans)", boxSizing: "border-box",
              }} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="default" icon="warn" style={{ color: "var(--s-needs-fix)" }}
              onClick={doReturn} disabled={busy || selectedCodes.length === 0}>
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
    <Card padding={0} style={{ overflow: "hidden" }}>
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
        ) : (
          <svg viewBox="0 0 400 300" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <g stroke="var(--ink-700)" strokeWidth="2" fill="none">
              <circle cx="160" cy="150" r="75" />
              <circle cx="240" cy="150" r="75" />
              <path d="M100 110 Q200 40 300 110 Q200 180 100 110Z" />
              <path d="M100 190 Q200 260 300 190 Q200 120 100 190Z" />
            </g>
            <g>
              <rect x="135" y="135" width="50" height="38" fill="url(#techRasterPat)" opacity="0.9" />
              <defs>
                <pattern id="techRasterPat" width="6" height="6" patternUnits="userSpaceOnUse">
                  <rect width="6" height="6" fill="#d4a870" />
                  <rect x="3" width="3" height="3" fill="#b8845a" />
                  <rect y="3" width="3" height="3" fill="#b8845a" />
                </pattern>
              </defs>
            </g>
            <rect x="40" y="40" width="320" height="220" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
            <text x="44" y="36" fontSize="10" fill="var(--accent)" fontFamily="var(--font-mono)">
              {job.preview_label || "Submission preview"}
            </text>
          </svg>
        )}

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
    <div style={{ fontSize: 24, fontFamily: "var(--font-serif)", color: accent, lineHeight: 1 }}>{value}</div>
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
const TeacherOverview = ({ jobs }) => {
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
          <h1 style={{ fontSize: compact ? 26 : 30, margin: "0 0 6px", letterSpacing: -0.5, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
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

      <div className="dt-teacher-summary-grid" style={{ display: "grid", gridTemplateColumns: compact ? "repeat(auto-fit, minmax(160px, 1fr))" : "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
        <SummaryCard label="Needs your attention" value={String(stuckCount)} accent="var(--s-needs-fix)"
          sub="students with open revisions" />
        <SummaryCard label="Awaiting review" value={String(waitingReviewCount)} accent="var(--s-submitted)"
          sub="jobs still in technician review" />
        <SummaryCard label="Workshop active" value={String(inFlightCount)} accent="var(--accent)"
          sub="approved, queued, or on machine" />
        <SummaryCard label="Completed this term" value={String(completedCount)} accent="var(--s-completed)"
          sub="ready for coursework evidence" />
      </div>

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
    <div style={{ fontSize: 40, fontFamily: "var(--font-serif)", fontWeight: 500, letterSpacing: -1, color: accent, lineHeight: 1 }}>
      {value}
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-500)", marginTop: 8 }}>{sub}</div>
  </Card>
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
        <Icon name="chevron-right" size={16} style={{ color: "var(--ink-400)" }} />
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
// Status view (single job, non-needs-fix states)
// ============================================================
const StatusView = ({ job, onBack }) => {
  const m = MACHINES[job.machine] || { name: job.machine || "Unknown", kind: "", bed: "—", files: [] };
  const stateMeta = STATE_META[job.state];
  const learningCue = {
    submitted: "Use this pause to check whether your file is clearly named, scaled, and easy to explain. If it came back tomorrow, could you describe the workshop constraints without looking at the form?",
    approved: "Approval means the file is manufacture-ready. Before the machine run, make sure you can explain which constraints your design already satisfies and why.",
    in_queue: "Queue time is a good moment to rehearse the design decisions behind the file: material choice, scale, tolerance, and assembly logic.",
    in_production: "While the machine runs, think about what the workshop is proving: not just that the file exists, but that the geometry, material, and process choices were sound.",
    completed: "Collection is not the end of the learning loop. Use the finished piece to evaluate fit, finish, scale, and what you would change next time.",
  }[job.state] || "Use this screen to connect the workflow state back to the DT decisions behind your file.";
  return (
    <div style={{ maxWidth: 920, margin: "0 auto", padding: "24px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <Button variant="ghost" icon="arrow-left" size="sm" onClick={onBack}>Back</Button>
        <span style={{ color: "var(--ink-300)" }}>/</span>
        <span className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{job.id}</span>
      </div>

      <h1 style={{ fontSize: 30, margin: "0 0 6px", letterSpacing: -0.5, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
        {job.title}
      </h1>
      <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 8 }}>
        <StateChip state={job.state} />
        <span style={{ fontSize: 13, color: "var(--ink-500)" }}>
          Next action belongs to: <strong style={{ color: "var(--ink-800)" }}>{stateMeta.owner}</strong>
        </span>
      </div>

      {/* State explanation */}
      <AIExplainer label={`what "${stateMeta.label}" means for you`} style={{ marginBottom: 20 }}>
        {job.state === "in_queue" && <>You're <strong>#{job.queuePos} of {job.queueTotal}</strong> in the {m.kind.toLowerCase()} queue. Based on recent throughput, your piece should run on <strong>Thursday afternoon</strong>. You don't need to do anything — we'll email when it starts.</>}
        {job.state === "approved" && <>The technician has checked your file and it's cleared to cut. It'll join the machine queue at the next batch load (usually within a day).</>}
        {job.state === "submitted" && <>Your file is in the review pile. A technician will pick it up in the order received. Expect a decision within 1 school day.</>}
        {job.state === "in_production" && <>Your piece is <strong>physically being made right now</strong>, on the {m.name}. Progress is coming off the machine telemetry.</>}
        {job.state === "completed" && <>Done! It's on the finished-work shelf in the workshop. Bring your planner to collect.</>}
      </AIExplainer>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        <Detail label="Machine" value={m.name} />
        <Detail label="Material" value={job.material} />
        <Detail label="Submitted" value={job.submitted} />
        <Detail label="Reviewer" value={job.reviewer || "—"} />
      </div>

      <Card padding={18} style={{ marginBottom: 20, background: "var(--ink-50)" }}>
        <div className="small-caps" style={{ marginBottom: 8 }}>Use the wait time well</div>
        <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>
          {learningCue}
        </div>
      </Card>

      <Card padding={0} style={{ overflow: "hidden" }}>
        <PlaceholderImage label={`${job.title.toLowerCase()} preview`} height={260} />
      </Card>
    </div>
  );
};

// ============================================================
// Ask AI panel
// ============================================================
const AskPanel = ({ open, onClose, year, actor, scopedContext, seedQuestion }) => {
  const [q, setQ] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [thread, setThread] = React.useState([
    { from: "ai", text: "I can help you understand DT concepts, workshop rules, file prep, and revision feedback. What are you trying to figure out?" },
  ]);
  const suggestions = [
    "Help me understand vector vs raster for laser cutting.",
    "Which DT terms matter for my current revision?",
    "What should I review before I resubmit?",
    "What does kerf mean for a Y9 laser project?",
    "How do I know if my STL is printable?",
    "What can I learn while my job is in queue?",
    "What issue family keeps repeating in my work?",
  ];

  React.useEffect(() => {
    if (open && seedQuestion) setQ(seedQuestion);
  }, [open, seedQuestion]);

  const send = (text) => {
    if (!text || loading) return;
    setThread(t => [...t, { from: "me", text }]);
    setQ("");
    setLoading(true);
    const locale = window.__DT_LOCALE || "en";
    window.AI.askSidekick({ question: text, yearLevel: year || "Y9", locale, scopedContext })
      .then(result => {
        setThread(t => [...t, { from: "ai", text: result.text || "I couldn't find an answer for that. Try rephrasing, or ask your teacher." }]);
      })
      .catch(() => {
        setThread(t => [...t, { from: "ai", text: "Sorry — I couldn't reach the AI right now. Check your connection or ask a technician." }]);
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      {open && <div onClick={onClose} style={{
        position: "fixed", inset: 0, background: "rgba(13,13,11,0.3)", zIndex: 50,
      }} />}
      <aside style={{
        position: "fixed", top: 0, right: 0, bottom: 0, width: "min(420px, 100vw)",
        background: "var(--ink-0)", borderLeft: "var(--border)",
        zIndex: 51, transform: open ? "translateX(0)" : "translateX(100%)",
        transition: "transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        display: "flex", flexDirection: "column",
        boxShadow: "var(--shadow-pop)",
      }}>
        <div style={{
          padding: "16px 20px", borderBottom: "var(--border)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 7,
              background: "var(--ai-bg)", color: "var(--ai-ink)",
              display: "grid", placeItems: "center",
            }}>
              <Icon name="sparkles" size={16} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Ask learning guide</div>
              <div style={{ fontSize: 11, color: "var(--ink-500)" }}>Guidance on DT concepts, machine rules, file prep, and revision steps.</div>
            </div>
          </div>
          <Button variant="ghost" icon="x" size="sm" onClick={onClose} />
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

        <div style={{ flex: 1, overflow: "auto", padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          {thread.map((m, i) => (
            <div key={i} style={{
              alignSelf: m.from === "me" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              padding: "10px 12px",
              background: m.from === "me" ? "var(--ink-900)" : "var(--ai-bg)",
              color: m.from === "me" ? "#fff" : "var(--ink-800)",
              border: m.from === "ai" ? "1px solid var(--ai-border)" : "none",
              borderRadius: 10,
              fontSize: 13.5, lineHeight: 1.5,
            }}>
              {m.from === "ai" && <span className="ai-tag" style={{ display: "block", marginBottom: 4 }}>AI</span>}
              {m.text}
            </div>
          ))}
          {loading && (
            <div style={{
              alignSelf: "flex-start", maxWidth: "85%",
              padding: "10px 12px",
              background: "var(--ai-bg)", border: "1px solid var(--ai-border)",
              borderRadius: 10, fontSize: 13.5, lineHeight: 1.5, color: "var(--ink-500)",
            }}>
              <span className="ai-tag" style={{ display: "block", marginBottom: 4 }}>AI</span>
              Thinking…
            </div>
          )}
          {thread.length === 1 && (
            <div style={{ marginTop: 8 }}>
              <div className="small-caps" style={{ marginBottom: 8 }}>Try asking</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {suggestions.map(s => (
                  <button key={s} onClick={() => send(s)}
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
        </div>

        <div style={{ padding: 16, borderTop: "var(--border)" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <TextInput placeholder="Ask anything about your job…" value={q} onChange={e => setQ(e.target.value)}
              onKeyDown={e => e.key === "Enter" && q && send(q)} />
            <Button variant="primary" icon="send" onClick={() => q && send(q)} disabled={loading || !q} />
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
        <div style={{ fontSize: 20, fontFamily: "var(--font-serif)", fontWeight: 500, letterSpacing: -0.3 }}>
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
        <button style={{
          background: "var(--ink-900)", color: "#fff", border: "none",
          padding: "12px", borderRadius: 10, fontSize: 13, fontWeight: 500,
        }}>Continue</button>
      </div>
    </div>
  </div>
);

Object.assign(window, { TechnicianQueue, TeacherOverview, StatusView, AskPanel, MobileSubmit });
