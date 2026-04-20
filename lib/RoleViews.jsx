// Technician queue, teacher overview, status view, Ask panel, mobile preview

// ============================================================
// Technician queue
// ============================================================
const TechnicianQueue = ({ jobs, onOpenJob }) => {
  const [filter, setFilter] = React.useState("submitted");
  const [selectedId, setSelectedId] = React.useState("J-2049");
  const filtered = jobs.filter(j =>
    filter === "all" ? true :
    filter === "in_flight" ? ["submitted","approved","in_queue","in_production"].includes(j.state) :
    j.state === filter
  );
  const selected = jobs.find(j => j.id === selectedId) || filtered[0];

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

  return (
    <div style={{ display: "grid", gridTemplateColumns: "320px 1fr 1fr", height: "calc(100vh - 56px)" }}>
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
        {filtered.map(j => (
          <TechQueueRow key={j.id} job={j} selected={selectedId === j.id}
            onClick={() => setSelectedId(j.id)} />
        ))}
      </div>

      {/* Column 3 — detail */}
      <div style={{ overflow: "auto", background: "var(--ink-0)" }}>
        {selected && <TechDetail job={selected} />}
      </div>
    </div>
  );
};

const TechQueueRow = ({ job, selected, onClick }) => {
  const m = MACHINES[job.machine];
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
        <span style={{ fontSize: 11, color: "var(--ink-500)" }}>{job.submitted.split(",")[0]}</span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{job.title}</div>
      <div style={{ fontSize: 12, color: "var(--ink-500)" }}>
        {job.student} · {job.year} · {m.kind.toLowerCase()}, {job.material}
      </div>
    </div>
  );
};

const TechDetail = ({ job }) => {
  const m = MACHINES[job.machine];
  return (
    <div style={{ padding: "20px 24px" }}>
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
        <AIExplainer label="pre-flight check">
          I've scanned <code style={{ background: "var(--ai-bg)", padding: "1px 4px", borderRadius: 3 }}>{job.id}</code>. The file is vector-clean
          and measures <strong>243 × 180 mm</strong> — inside the Y10 limit.
          No overlapping cut paths detected. <strong>Safe to approve</strong>, but you have the final call.
        </AIExplainer>
      </div>

      <div className="small-caps" style={{ margin: "22px 0 10px" }}>Decide</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Button variant="primary" icon="check" size="lg">Approve — send to queue</Button>
        <Button variant="default" icon="warn" size="lg" style={{ color: "var(--s-needs-fix)" }}>Send back with issues</Button>
        <Button variant="ghost" icon="x" size="lg" style={{ color: "var(--s-rejected)" }}>Reject</Button>
      </div>
      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
        <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)" }}>Shortcuts:</span>
        <Kbd>A</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>approve</span>
        <Kbd>R</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>return</span>
        <Kbd>X</Kbd><span style={{ fontSize: 11, color: "var(--ink-500)" }}>reject</span>
      </div>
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
  const myClass = "9D-DT";
  const classJobs = jobs.filter(j => j.class === myClass);
  const students = [
    { name: "Maya Iqbal",    avatar: "MI", color: "oklch(72% 0.08 30)" },
    { name: "Noah Park",     avatar: "NP", color: "oklch(72% 0.08 160)" },
    { name: "Alia Chen",     avatar: "AC", color: "oklch(72% 0.08 240)" },
    { name: "Ben Ortiz",     avatar: "BO", color: "oklch(72% 0.08 100)" },
    { name: "Yuki Tanaka",   avatar: "YT", color: "oklch(72% 0.08 300)" },
    { name: "Sam Khan",      avatar: "SK", color: "oklch(72% 0.08 50)" },
  ];

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 32px 80px" }}>
      <div className="small-caps" style={{ marginBottom: 6 }}>9D Design & Tech · Term 2 · Week 3</div>
      <h1 style={{ fontSize: 30, margin: "0 0 6px", letterSpacing: -0.5, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
        Your class, at a glance
      </h1>
      <div style={{ fontSize: 14, color: "var(--ink-500)", marginBottom: 24 }}>
        No queue-manager complexity. Who's stuck, who's making progress, who needs a nudge.
      </div>

      {/* 3 summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 28 }}>
        <SummaryCard label="Needs your attention" value="2" accent="var(--s-needs-fix)"
          sub="students stuck on revisions for >2 days" />
        <SummaryCard label="In flight" value="4" accent="var(--accent)"
          sub="submitted, approved, or in production" />
        <SummaryCard label="Completed this term" value="11" accent="var(--s-completed)"
          sub="ready for coursework evidence" />
      </div>

      {/* Class grid */}
      <div className="small-caps" style={{ marginBottom: 10 }}>Class roster</div>
      <Card padding={0}>
        {students.map((s, i) => (
          <StudentRow key={s.name} s={s} jobs={classJobs.filter(j => j.student === s.name)}
            first={i === 0} last={i === students.length - 1} />
        ))}
      </Card>

      {/* AI nudge for teacher */}
      <div style={{ marginTop: 22 }}>
        <AIExplainer label="class-wide pattern worth noting">
          Three students in 9D have had submissions bounced for the same reason this week
          (<strong>raster vs vector</strong>). Worth a quick 5-minute whole-class reminder before
          next lesson? Draft slide ready if you want it.
          <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
            <Button size="sm" variant="default" icon="book">See draft slide</Button>
            <Button size="sm" variant="ghost">Dismiss</Button>
          </div>
        </AIExplainer>
      </div>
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
        <Button size="sm" variant="default" icon="message">Nudge</Button>
      )}
      <Icon name="chevron-right" size={16} style={{ color: "var(--ink-400)" }} />
    </div>
  );
};

// ============================================================
// Status view (single job, non-needs-fix states)
// ============================================================
const StatusView = ({ job, onBack }) => {
  const m = MACHINES[job.machine];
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
const AskPanel = ({ open, onClose }) => {
  const [q, setQ] = React.useState("");
  const [thread, setThread] = React.useState([
    { from: "ai", text: "Hi Maya — I can help with file prep, machine limits, year-group rules, or explain feedback. What's up?" },
  ]);
  const suggestions = [
    "Why does my file say 'raster'?",
    "What's the difference between STL and 3MF?",
    "How do I check my design fits within 25 × 25 cm?",
  ];

  const send = (text) => {
    setThread(t => [...t, { from: "me", text }]);
    setQ("");
    setTimeout(() => {
      setThread(t => [...t, {
        from: "ai",
        text: "A raster is a pixel image — made of dots, like a photo. A vector is shapes defined by maths: lines and curves. The laser can only cut along vector paths; it has no way to 'follow' a pixel image. You'll need to trace the outline you want as an actual path in Affinity, then delete the raster layer.",
      }]);
    }, 400);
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
              <div style={{ fontSize: 11, color: "var(--ink-500)" }}>A sidekick for file prep, rules & feedback.</div>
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
            <Button variant="primary" icon="send" onClick={() => q && send(q)} />
          </div>
          <div style={{ fontSize: 11, color: "var(--ink-400)", marginTop: 8, textAlign: "center" }}>
            Answers explain rules; they don't make approval decisions.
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
