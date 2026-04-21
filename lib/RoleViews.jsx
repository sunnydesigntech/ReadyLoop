// Technician queue, teacher overview, status view, Ask panel, mobile preview

// ============================================================
// Technician queue
// ============================================================
const TechnicianQueue = ({ jobs, onOpenJob, onJobUpdate }) => {
  const [filter, setFilter] = React.useState("submitted");
  const [selectedId, setSelectedId] = React.useState(() => jobs.find(j => j.state === "submitted")?.id || jobs[0]?.id || null);
  const filtered = jobs.filter(j =>
    filter === "all" ? true :
    filter === "in_flight" ? ["submitted","approved","in_queue","in_production"].includes(j.state) :
    j.state === filter
  );
  const selected = jobs.find(j => j.id === selectedId) || filtered[0];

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

  const handleApprove = React.useCallback((jobId) => {
    const list = filteredRef.current;
    const idx = list.findIndex(j => j.id === jobId);
    const next = list[idx + 1] || list[idx - 1];
    const nextId = (next && next.id !== jobId) ? next.id : null;
    const p = onJobUpdate ? onJobUpdate(jobId, "approved") : Promise.resolve();
    return p.then(() => { if (nextId) setSelectedId(nextId); });
  }, [onJobUpdate]);

  const handleReturn = React.useCallback((jobId, codes, note) => {
    const list = filteredRef.current;
    const idx = list.findIndex(j => j.id === jobId);
    const next = list[idx + 1] || list[idx - 1];
    const nextId = (next && next.id !== jobId) ? next.id : null;
    const p = onJobUpdate ? onJobUpdate(jobId, "needs_fix", { codes, note }) : Promise.resolve();
    return p.then(() => { if (nextId) setSelectedId(nextId); });
  }, [onJobUpdate]);

  const handleReject = React.useCallback((jobId, note) => {
    const list = filteredRef.current;
    const idx = list.findIndex(j => j.id === jobId);
    const next = list[idx + 1] || list[idx - 1];
    const nextId = (next && next.id !== jobId) ? next.id : null;
    const p = onJobUpdate ? onJobUpdate(jobId, "rejected", { note }) : Promise.resolve();
    return p.then(() => { if (nextId) setSelectedId(nextId); });
  }, [onJobUpdate]);

  return (
    <div className="dt-queue-grid" style={{ display: "grid", gridTemplateColumns: "280px 1fr 1.2fr", height: "calc(100vh - 56px)" }}>
      {/* Column 1 — filters */}
      <div style={{ borderRight: "var(--border)", background: "var(--ink-0)", padding: "18px 14px" }}>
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

        <div className="small-caps" style={{ margin: "20px 6px 10px" }}>Machines</div>
        {Object.values(MACHINES).map(m => (
          <div key={m.id} style={{ display: "flex", gap: 8, padding: "8px 10px", fontSize: 12.5, color: "var(--ink-700)" }}>
            <Icon name={m.kind === "Laser cutter" ? "laser" : "printer"} size={14} style={{ color: "var(--ink-500)" }} />
            <span style={{ flex: 1 }}>{m.name.replace("LaserPro ", "")}</span>
            <span className="mono" style={{ fontSize: 11, color: "var(--s-approved)" }}>●</span>
          </div>
        ))}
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
          <Button size="sm" variant="ghost" icon="filter">Filter</Button>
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
          ? <TechDetail job={selected}
              onApprove={handleApprove} onReturn={handleReturn} onReject={handleReject} />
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

const TechDetail = ({ job, onApprove, onReturn, onReject }) => {
  const m = MACHINES[job.machine] || { name: job.machine || "Unknown", kind: "", bed: "—", files: [] };
  const [mode, setMode] = React.useState("idle"); // idle | returning | rejecting
  const [selectedCodes, setSelectedCodes] = React.useState([]);
  const [noteText, setNoteText] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [flash, setFlash] = React.useState(null); // { type: 'success'|'error', msg }

  // Reset local state when selected job changes
  React.useEffect(() => {
    setMode("idle");
    setSelectedCodes([]);
    setNoteText("");
    setFlash(null);
  }, [job.id]);

  // Keyboard shortcuts A / R / X when idle and not typing
  React.useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (mode !== "idle") return;
      if (e.key === "a" || e.key === "A") doApprove();
      else if (e.key === "r" || e.key === "R") setMode("returning");
      else if (e.key === "x" || e.key === "X") setMode("rejecting");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, job.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const doApprove = () => {
    if (!onApprove || busy) return;
    setBusy(true);
    onApprove(job.id)
      .then(() => setFlash({ type: "success", msg: "Approved — job sent to machine queue." }))
      .catch(err => setFlash({ type: "error", msg: err?.message || "Approval failed. Try again." }))
      .finally(() => setBusy(false));
  };

  const doReturn = () => {
    if (!onReturn || busy || selectedCodes.length === 0) return;
    setBusy(true);
    onReturn(job.id, selectedCodes, noteText)
      .then(() => { setMode("idle"); setFlash({ type: "success", msg: "Sent back — student will be notified." }); })
      .catch(err => setFlash({ type: "error", msg: err?.message || "Failed. Try again." }))
      .finally(() => setBusy(false));
  };

  const doReject = () => {
    if (!onReject || busy || !noteText.trim()) return;
    setBusy(true);
    onReject(job.id, noteText)
      .then(() => { setMode("idle"); setFlash({ type: "success", msg: "Rejected — student will be notified." }); })
      .catch(err => setFlash({ type: "error", msg: err?.message || "Failed. Try again." }))
      .finally(() => setBusy(false));
  };

  const toggleCode = (code) => {
    setSelectedCodes(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  };

  // Issue codes relevant to this machine type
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

      <PlaceholderImage label="file preview" height={220} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 18 }}>
        <Detail label="Machine" value={m.name} />
        <Detail label="Material" value={job.material} />
        <Detail label="Bed size" value={m.bed} />
        <Detail label="File" value={m.files.join(", ")} />
        <Detail label="Submitted" value={job.submitted} />
        <Detail label="Year rule" value={YEAR_RULES[job.year]?.laser_max || "—"} />
      </div>

      <div style={{ marginTop: 20 }}>
        <AIExplainer label="submission summary">
          <strong>{job.id}</strong> — {job.title}.
          Submitted {job.submitted || "recently"} by {job.student} ({job.year}).
          Machine: {m.name}{job.material ? `, ${job.material}` : ""}.
          {" "}Check the file against the rules panel before deciding.
        </AIExplainer>
      </div>

      {/* ── Idle: show decision buttons ── */}
      {mode === "idle" && (
        <>
          <div className="small-caps" style={{ margin: "22px 0 10px" }}>Decide</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="primary" icon="check" size="lg" onClick={doApprove} disabled={busy}>
              {busy ? "Approving…" : "Approve — send to queue"}
            </Button>
            <Button variant="default" icon="warn" size="lg"
              style={{ color: "var(--s-needs-fix)" }}
              onClick={() => setMode("returning")} disabled={busy}>
              Send back with issues
            </Button>
            <Button variant="ghost" icon="x" size="lg"
              style={{ color: "var(--s-rejected)" }}
              onClick={() => setMode("rejecting")} disabled={busy}>
              Reject
            </Button>
          </div>
          <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)" }}>Shortcuts:</span>
            <Kbd>A</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>approve</span>
            <Kbd>R</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>return</span>
            <Kbd>X</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>reject</span>
          </div>
        </>
      )}

      {/* ── Send back: issue picker ── */}
      {mode === "returning" && (
        <div style={{ marginTop: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div className="small-caps">Select issue codes</div>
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

const Detail = ({ label, value }) => (
  <div>
    <div style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 13, color: "var(--ink-800)" }}>{value}</div>
  </div>
);

// ============================================================
// Teacher overview
// ============================================================
const TeacherOverview = ({ jobs }) => {
  // Derive all unique class codes from job data
  const allClasses = [...new Set(jobs.map(j => j.class).filter(Boolean))].sort();
  const [selectedClass, setSelectedClass] = React.useState(null);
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
  const inFlightCount = classJobs.filter(j => ["submitted", "approved", "in_queue", "in_production"].includes(j.state)).length;
  const completedCount = classJobs.filter(j => j.state === "completed").length;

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

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div className="small-caps" style={{ marginBottom: 6 }}>
            {myClass ? `${myClass} · ` : ""}Design & Tech
          </div>
          <h1 style={{ fontSize: 30, margin: "0 0 6px", letterSpacing: -0.5, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
            Your class, at a glance
          </h1>
          <div style={{ fontSize: 14, color: "var(--ink-500)" }}>
            Who's stuck, who's making progress, who needs a nudge.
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

      {/* 3 summary cards — all values derived from real job data */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 28 }}>
        <SummaryCard label="Needs your attention" value={String(stuckCount)} accent="var(--s-needs-fix)"
          sub="students with open revisions" />
        <SummaryCard label="In flight" value={String(inFlightCount)} accent="var(--accent)"
          sub="submitted, approved, or in production" />
        <SummaryCard label="Completed this term" value={String(completedCount)} accent="var(--s-completed)"
          sub="ready for coursework evidence" />
      </div>

      {/* Class grid */}
      {students.length > 0 ? (
        <>
          <div className="small-caps" style={{ marginBottom: 10 }}>Class roster</div>
          <Card padding={0}>
            {students.map((s, i) => (
              <StudentRow key={s.email} s={s}
                jobs={classJobs.filter(j => j.student_email === s.email || j.student === s.name)}
                first={i === 0} last={i === students.length - 1} />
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
      {topEntry && nudgeCount >= 2 && (
        <div style={{ marginTop: 22 }}>
          <AIExplainer label="class-wide pattern worth noting">
            {nudgeCount} students have had submissions bounced for{" "}
            <strong>{topEntry[0].replace(/_/g, " ").toLowerCase()}</strong> this week.
            Worth a quick 5-minute whole-class reminder before next lesson?
            <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
              <Button size="sm" variant="ghost">Dismiss</Button>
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

const StudentRow = ({ s, jobs, first, last }) => {
  const states = STATE_ORDER.map(st => ({ st, count: jobs.filter(j => j.state === st).length }));
  const needsAttention = jobs.some(j => j.state === "needs_fix");
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 16,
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
      <div style={{ width: 140, fontSize: 13.5, fontWeight: 500 }}>{s.name}</div>
      <div style={{ flex: 1, display: "flex", gap: 6 }}>
        {states.map(({ st, count }) => {
          if (count === 0) return <span key={st} style={{ width: 18, height: 18 }} />;
          const m = STATE_META[st];
          return (
            <span key={st} className={`chip ${m.cls}`} style={{ padding: "2px 7px", fontSize: 10 }}>
              {count} {m.label.toLowerCase()}
            </span>
          );
        })}
      </div>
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
  );
};

// ============================================================
// Status view (single job, non-needs-fix states)
// ============================================================
const StatusView = ({ job, onBack }) => {
  const m = MACHINES[job.machine] || { name: job.machine || "Unknown", kind: "", bed: "—", files: [] };
  const stateMeta = STATE_META[job.state];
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

      <Card padding={0} style={{ overflow: "hidden" }}>
        <PlaceholderImage label={`${job.title.toLowerCase()} preview`} height={260} />
      </Card>
    </div>
  );
};

// ============================================================
// Ask AI panel
// ============================================================
const AskPanel = ({ open, onClose, year, actor }) => {
  const [q, setQ] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [thread, setThread] = React.useState([
    { from: "ai", text: "I can help with file prep, machine limits, year-group rules, or explain feedback. What's up?" },
  ]);
  const suggestions = [
    "What file should I upload for laser cutting?",
    "Why was my file returned for a raster layer?",
    "What's the difference between STL and 3MF?",
    "Why do I need a teacher email for Special Request?",
    "What does In Queue mean?",
    "How do I convert text to curves?",
  ];

  const send = (text) => {
    if (!text || loading) return;
    setThread(t => [...t, { from: "me", text }]);
    setQ("");
    setLoading(true);
    const locale = window.__DT_LOCALE || "en";
    window.AI.askSidekick({ question: text, yearLevel: year || "Y9", locale })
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
        position: "fixed", top: 0, right: 0, bottom: 0, width: 420,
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
              <div style={{ fontSize: 14, fontWeight: 600 }}>Ask</div>
              <div style={{ fontSize: 11, color: "var(--ink-500)" }}>Guidance on file prep, machine rules, and revision steps.</div>
            </div>
          </div>
          <Button variant="ghost" icon="x" size="sm" onClick={onClose} />
        </div>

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
            GenAI-supported guidance. Teachers and technicians make all review and fabrication decisions.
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
