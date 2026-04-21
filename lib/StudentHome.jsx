// Student home: status tracker, recent jobs, quick actions

const StudentHome = ({ jobs, actor, onOpenJob, onNewSubmission, onOpenAsk, year }) => {
  // In production filter by the logged-in user's email; in local demo fall back to Maya's jobs.
  const myJobs = actor
    ? jobs.filter(j => j.student_email === actor || j.student === actor)
    : jobs.filter(j => j.student === "Maya Iqbal");
  const needsFix = myJobs.filter(j => j.state === "needs_fix");
  const active = myJobs.filter(j => ["submitted","approved","in_queue","in_production"].includes(j.state));
  const done = myJobs.filter(j => j.state === "completed");

  // First-time student: no submissions at all
  if (myJobs.length === 0) {
    return (
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 32px 80px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 28 }}>
          <div>
            <div className="small-caps" style={{ marginBottom: 6 }}>Workshop</div>
            <h1 style={{ fontSize: 34, margin: 0, letterSpacing: -0.8, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
              Welcome —
            </h1>
            <div style={{ fontSize: 15, color: "var(--ink-500)", marginTop: 4, maxWidth: 420 }}>
              {(typeof t === "function" ? t("empty.first_time") : "Welcome to the workshop. Your first submission is the biggest step — we'll walk you through it.")}
            </div>
          </div>
          <Button variant="primary" icon="plus" size="lg" onClick={onNewSubmission}>
            New submission
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 32px 80px" }}>
      {/* Greeting */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div className="small-caps" style={{ marginBottom: 6 }}>Tuesday · Term 2 · Week 3</div>
          <h1 style={{ fontSize: 34, margin: 0, letterSpacing: -0.8, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
            Hi {actor ? actor.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ") : "Maya"} —
          </h1>
          <div style={{ fontSize: 15, color: "var(--ink-500)", marginTop: 4 }}>
            {needsFix.length > 0 && <><strong style={{ color: "var(--s-needs-fix)" }}>{needsFix.length} {needsFix.length === 1 ? "job" : "jobs"} waiting on you</strong>{active.length > 0 ? ` and ${active.length} ${active.length === 1 ? "piece" : "pieces"} in the queue.` : "."}</>}
            {needsFix.length === 0 && active.length > 0 && <>{active.length} {active.length === 1 ? "piece" : "pieces"} in the queue.</>}
            {needsFix.length === 0 && active.length === 0 && done.length > 0 && <>All caught up — {done.length} {done.length === 1 ? "job" : "jobs"} completed this term.</>}
          </div>
        </div>
        <Button variant="primary" icon="plus" size="lg" onClick={onNewSubmission}>
          New submission
        </Button>
      </div>

      {/* Needs-fix spotlight */}
      {needsFix.map(j => (
        <div key={j.id} onClick={() => onOpenJob(j.id)}
          style={{
            background: "var(--s-needs-fix-bg)",
            border: "1px solid oklch(86% 0.09 45)",
            borderRadius: "var(--radius-lg)",
            padding: "20px 22px", marginBottom: 28,
            cursor: "pointer", display: "flex", gap: 22, alignItems: "center",
            transition: "transform 120ms",
          }}
          onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
          onMouseLeave={e => e.currentTarget.style.transform = ""}
        >
          <div style={{
            width: 48, height: 48, borderRadius: 10,
            background: "var(--s-needs-fix)", color: "#fff",
            display: "grid", placeItems: "center", flexShrink: 0,
          }}>
            <Icon name="warn" size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 3 }}>
              <span className="mono" style={{ fontSize: 11, color: "var(--s-needs-fix)", fontWeight: 500 }}>{j.id}</span>
              <StateChip state="needs_fix" size="sm" />
              <span style={{ fontSize: 12, color: "var(--ink-500)" }}>reviewed by {j.reviewer || j.reviewer_email || "technician"} · due back {j.dueBack || j.due_back || "TBC"}</span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "var(--ink-900)", marginBottom: 2, letterSpacing: -0.2 }}>
              {j.title}
            </div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)" }}>
              {j.issues.length} thing{j.issues.length === 1 ? "" : "s"} to fix: {j.issues.map(code => (ISSUE_CODES[code] || {}).title || code).join(" · ")}
            </div>
          </div>
          <Button variant="primary" iconRight="arrow-right">Open coaching</Button>
        </div>
      ))}

      {/* Active pipeline visualisation */}
      <div style={{ marginBottom: 28 }}>
        <div className="small-caps" style={{ marginBottom: 12 }}>My pipeline</div>
        <div className="dt-pipeline-grid" style={{
          display: "grid", gridTemplateColumns: `repeat(${STATE_ORDER.length}, 1fr)`,
          gap: 0, border: "var(--border)", borderRadius: "var(--radius-lg)",
          overflow: "hidden", background: "var(--ink-0)",
        }}>
          {STATE_ORDER.map((st, i) => {
            const count = myJobs.filter(j => j.state === st).length;
            const m = STATE_META[st];
            const isLast = i === STATE_ORDER.length - 1;
            return (
              <div key={st} style={{
                padding: "14px 16px",
                borderRight: isLast ? "none" : "1px solid var(--ink-100)",
                position: "relative",
                background: count > 0 ? `var(--s-${m.cls}-bg)` : "transparent",
              }}>
                <div style={{
                  fontSize: 10.5, fontFamily: "var(--font-mono)", textTransform: "uppercase",
                  letterSpacing: "0.06em", color: count > 0 ? `var(--s-${m.cls})` : "var(--ink-400)",
                  marginBottom: 4, fontWeight: 500,
                }}>
                  {m.label}
                </div>
                <div style={{
                  fontSize: 24, fontWeight: 500,
                  fontFamily: "var(--font-serif)", letterSpacing: -0.5,
                  color: count > 0 ? "var(--ink-900)" : "var(--ink-300)",
                }}>
                  {count}
                </div>
                {!isLast && count > 0 && myJobs.some(j => j.state === STATE_ORDER[i+1]) && (
                  <div style={{
                    position: "absolute", right: -5, top: "50%", transform: "translateY(-50%)",
                    width: 10, height: 10, zIndex: 1,
                    display: "grid", placeItems: "center",
                    color: `var(--s-${m.cls})`,
                  }}>
                    <Icon name="chevron-right" size={14} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active + Done in two columns */}
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 24 }}>
        <div>
          <div className="small-caps" style={{ marginBottom: 12 }}>In progress</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {active.map(j => (
              <JobRow key={j.id} job={j} onClick={() => onOpenJob(j.id)} showQueue />
            ))}
            {active.length === 0 && (
              <div style={{ color: "var(--ink-400)", fontSize: 13, padding: "24px 0" }}>
                {(typeof t === "function" ? t("empty.no_jobs") : "Nothing in flight.")}
              </div>
            )}
          </div>
        </div>
        <div>
          <div className="small-caps" style={{ marginBottom: 12 }}>Done this term</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {done.map(j => (
              <JobRow key={j.id} job={j} onClick={() => onOpenJob(j.id)} dim />
            ))}
          </div>

          {/* Computed learning nudge — derived from real submission history */}
          {(() => {
            // Count each issue code across all of this student's jobs
            const freq = {};
            myJobs.forEach(j => {
              (j.issues || []).forEach(code => {
                const c = (code?.code || code || "").toString().trim();
                if (c) freq[c] = (freq[c] || 0) + 1;
              });
            });
            const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
            if (!top || top[1] < 2) return null;
            const [code, count] = top;
            const info = ISSUE_CODES[code];
            if (!info) return null;
            return (
              <div style={{ marginTop: 20 }}>
                <AIExplainer label={`pattern from your ${myJobs.length} submission${myJobs.length !== 1 ? "s" : ""}`}>
                  <strong>{info.title}</strong> has come up {count} time{count !== 1 ? "s" : ""} in your submissions.
                  {" "}{info.short}
                  <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                    <Button size="sm" variant="ghost" onClick={onOpenAsk}>Ask me about this</Button>
                  </div>
                </AIExplainer>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

const JobRow = ({ job, onClick, showQueue, dim }) => {
  const m = MACHINES[job.machine] || { kind: "", name: job.machine || "Unknown" };
  return (
    <div onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 14,
      padding: "12px 16px",
      background: "var(--ink-0)", border: "var(--border)",
      borderRadius: "var(--radius-lg)",
      cursor: "pointer",
      opacity: dim ? 0.78 : 1,
      transition: "box-shadow 120ms, transform 120ms",
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "var(--shadow-2)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "var(--shadow-1)"; }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 7,
        background: "var(--ink-100)", color: "var(--ink-700)",
        display: "grid", placeItems: "center", flexShrink: 0,
      }}>
        <Icon name={m.kind === "Laser cutter" ? "laser" : "printer"} size={18} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{job.id}</span>
          <StateChip state={job.state} size="sm" />
          {showQueue && job.state === "in_queue" && (
            <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)" }}>
              #{job.queuePos} of {job.queueTotal} · est. Thu
            </span>
          )}
          {showQueue && job.state === "in_production" && (
            <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)" }}>
              {Math.round(job.progress * 100)}% · on machine
            </span>
          )}
        </div>
        <div style={{ fontSize: 14, fontWeight: 500, color: "var(--ink-900)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {job.title}
        </div>
        <div style={{ fontSize: 12, color: "var(--ink-500)", marginTop: 2 }}>
          {m.name} · {job.material}
        </div>
      </div>
      <Icon name="chevron-right" size={16} style={{ color: "var(--ink-400)" }} />
    </div>
  );
};

Object.assign(window, { StudentHome, JobRow });
