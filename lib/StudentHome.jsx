// Student home: guided landing, sample journey, recent jobs, and quick actions

const DEMO_STUDENT_NAME = "Maya Iqbal";

const StudentHome = ({ jobs, actor, onOpenJob, onNewSubmission, onOpenAsk, year }) => {
  const actorKey = actor ? actor.toLowerCase() : "";
  const isDemoStudent = !actor || actor === "anonymous@public" || actor === "anonymous@local";
  const myJobs = isDemoStudent
    ? jobs.filter(j => j.student === DEMO_STUDENT_NAME)
    : jobs.filter(j => [j.student_email, j.actor_email, j.student].some(v => (v || "").toString().toLowerCase() === actorKey));
  const needsFix = myJobs.filter(j => j.state === "needs_fix");
  const active = myJobs.filter(j => ["submitted", "approved", "in_queue", "in_production"].includes(j.state));
  const done = myJobs.filter(j => j.state === "completed");
  const rules = YEAR_RULES[year] || YEAR_RULES.Y9;
  const displayName = isDemoStudent
    ? DEMO_STUDENT_NAME.split(" ")[0]
    : actor.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
  const guideCards = [
    {
      eyebrow: "Prepare",
      title: "Check the file before you submit",
      body: `For ${year}, accepted formats are ${rules.files_ok.join(", ")}. The point is not just upload speed — it is learning what a fabrication-ready file actually looks like.`,
    },
    {
      eyebrow: "Understand",
      title: "Review feedback is meant to teach, not just return work",
      body: "Technicians use structured issue codes. The AI layer translates those into plain language so you know what went wrong, why it matters, and what to fix next.",
    },
    {
      eyebrow: "Revise",
      title: "Resubmission becomes part of the design process",
      body: "The goal is not one perfect upload. The goal is to move from file prep, to review, to revision, and come out understanding workshop constraints more clearly.",
    },
  ];
  const checklist = [
    { label: `${year} file types`, value: rules.files_ok.join(", ") },
    { label: "Laser size cap", value: rules.laser_max },
    { label: "3D print cap", value: rules.print_max },
    { label: "Teacher note", value: rules.note },
  ];
  const sampleJourneyJobs = ["submitted", "needs_fix", "approved", "in_queue", "completed"]
    .map(st => myJobs.find(j => j.state === st))
    .filter(Boolean);

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 32px 80px" }}>
      <div className="dt-student-hero-grid" style={{
        display: "grid",
        gridTemplateColumns: "1.25fr 0.75fr",
        gap: 24,
        alignItems: "stretch",
        marginBottom: 28,
      }}>
        <Card padding={26} style={{
          background: "linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(245,247,250,0.95) 100%)",
          position: "relative",
          overflow: "hidden",
        }}>
          <div style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at top right, rgba(92,128,214,0.12), transparent 38%)",
            pointerEvents: "none",
          }} />
          <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>
            {isDemoStudent ? "Student workspace · demo walkthrough" : `Student workspace · ${year}`}
          </div>
          <h1 style={{ fontSize: 36, margin: 0, letterSpacing: -0.9, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
            {myJobs.length === 0 ? "Welcome —" : `Hi ${displayName} —`}
          </h1>
          <div style={{ fontSize: 15.5, color: "var(--ink-600)", marginTop: 10, maxWidth: 700, lineHeight: 1.65 }}>
            {myJobs.length === 0
              ? "This dashboard is here to help you prepare a fabrication-ready file, understand workshop expectations, and revise with confidence when feedback comes back."
              : needsFix.length > 0
                ? `You currently have ${needsFix.length} job${needsFix.length === 1 ? "" : "s"} waiting on revision. The goal is not just to resubmit fast — it is to understand what the workshop is asking you to improve.`
                : active.length > 0
                  ? `You have ${active.length} active submission${active.length === 1 ? "" : "s"} moving through review and production. Use this space to track status, understand feedback, and decide your next step.`
                  : `You are caught up right now. Use this space to prepare your next submission and see how your workshop history is building your fabrication literacy over time.`}
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            <Button variant="primary" icon="plus" size="lg" onClick={onNewSubmission}>
              New submission
            </Button>
            {needsFix[0] && (
              <Button variant="default" icon="warn" size="lg" onClick={() => onOpenJob(needsFix[0].id)}>
                Open feedback example
              </Button>
            )}
            {!needsFix[0] && sampleJourneyJobs[0] && isDemoStudent && (
              <Button variant="default" icon="eye" size="lg" onClick={() => onOpenJob(sampleJourneyJobs[0].id)}>
                Open sample submission
              </Button>
            )}
            <Button variant="ghost" icon="sparkles" size="lg" onClick={onOpenAsk}>
              Ask guidance
            </Button>
          </div>
        </Card>

        <Card padding={22} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="small-caps" style={{ marginBottom: 8 }}>Before you upload</div>
            <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 16 }}>
              The strongest competition story here is not “submit and wait”. It is prepare, understand, revise, and improve.
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {checklist.map(item => (
                <ChecklistRow key={item.label} label={item.label} value={item.value} />
              ))}
            </div>
          </div>
          <div style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: "1px solid var(--ink-100)",
            fontSize: 12.5,
            color: "var(--ink-500)",
            lineHeight: 1.6,
          }}>
            Special requests are possible, but they need a sponsoring teacher because teachers and technicians remain the human decision-makers.
          </div>
        </Card>
      </div>

      <AIExplainer label="how guidance works" style={{ marginBottom: 28 }}>
        AI here is used as a <strong>bounded explanation layer</strong>. It can clarify common issue codes, machine rules, and revision steps in student-friendly language.
        {" "}It does <strong>not</strong> approve, reject, queue, or grade work. Teachers and technicians still make every real decision.
      </AIExplainer>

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
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 3, flexWrap: "wrap" }}>
              <span className="mono" style={{ fontSize: 11, color: "var(--s-needs-fix)", fontWeight: 500 }}>{j.id}</span>
              <StateChip state="needs_fix" size="sm" />
              <span style={{ fontSize: 12, color: "var(--ink-500)" }}>
                reviewed by {j.reviewer || j.reviewer_email || "technician"} · due back {j.dueBack || j.due_back || "TBC"}
              </span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "var(--ink-900)", marginBottom: 2, letterSpacing: -0.2 }}>
              {j.title}
            </div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)" }}>
              {(j.issues || []).length} thing{(j.issues || []).length === 1 ? "" : "s"} to fix: {(j.issues || []).map(code => (ISSUE_CODES[code] || {}).title || code).join(" · ")}
            </div>
          </div>
          <Button variant="primary" iconRight="arrow-right" onClick={() => onOpenJob(j.id)}>
            Open coaching
          </Button>
        </div>
      ))}

      <div className="dt-student-guide-grid" style={{
        display: "grid",
        gridTemplateColumns: "1.15fr 0.85fr",
        gap: 24,
        marginBottom: 28,
      }}>
        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 10 }}>What this system teaches</div>
          <div style={{ display: "grid", gap: 14 }}>
            {guideCards.map(card => (
              <div key={card.title} style={{
                padding: "14px 0",
                borderBottom: card.title === guideCards[guideCards.length - 1].title ? "none" : "1px solid var(--ink-100)",
              }}>
                <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)", marginBottom: 6 }}>{card.eyebrow}</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{card.title}</div>
                <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--ink-600)" }}>{card.body}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 10 }}>How your first submission works</div>
          <div style={{ display: "grid", gap: 12 }}>
            <RoadmapStep
              num="01"
              title="Choose the right workflow"
              body="Pick the machine, material, and pathway first. The constraints are part of the design brief, not a technical afterthought."
            />
            <RoadmapStep
              num="02"
              title="Upload a working file"
              body="The workshop needs the actual fabrication file. For 3D printing, include a dimension screenshot so scale is unambiguous."
            />
            <RoadmapStep
              num="03"
              title="Read the review carefully"
              body="A returned job is not failure. It is the moment where hidden workshop knowledge becomes visible and actionable."
            />
            <RoadmapStep
              num="04"
              title="Revise and resubmit"
              body="Use the issue explanations, ask guidance if you need clarification, then resubmit with clearer intent and stronger fabrication understanding."
            />
          </div>
        </Card>
      </div>

      {isDemoStudent && sampleJourneyJobs.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div className="small-caps" style={{ marginBottom: 12 }}>Demo student journey</div>
          <div className="dt-student-story-grid" style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(sampleJourneyJobs.length, 4)}, 1fr)`,
            gap: 14,
          }}>
            {sampleJourneyJobs.map(job => (
              <StoryCard key={job.id} job={job} onOpenJob={onOpenJob} />
            ))}
          </div>
        </div>
      )}

      {myJobs.length === 0 ? (
        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 8 }}>What happens after submission</div>
          <div style={{ fontSize: 15, marginBottom: 16, color: "var(--ink-700)", maxWidth: 760, lineHeight: 1.6 }}>
            Once you submit, a technician reviews the file, checks workshop constraints, and either clears it into the queue or returns it with specific guidance. This turns fabrication into a learning cycle instead of a black box.
          </div>
          <div className="dt-student-story-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 14,
          }}>
            <OutcomeCard title="Submitted" body="Your file enters review with the details needed for someone to make it." state="submitted" />
            <OutcomeCard title="Needs fix" body="You get structured issue codes and plain-language explanation of what to change." state="needs_fix" />
            <OutcomeCard title="In queue" body="Once approved, the job joins the real workshop production line." state="in_queue" />
            <OutcomeCard title="Completed" body="The final piece is ready to collect, and you have learned what made it fabrication-ready." state="completed" />
          </div>
        </Card>
      ) : (
        <>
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
                    {!isLast && count > 0 && myJobs.some(j => j.state === STATE_ORDER[i + 1]) && (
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

          <div className="dt-student-main-grid" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 24 }}>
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

              {(() => {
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
        </>
      )}
    </div>
  );
};

const ChecklistRow = ({ label, value }) => (
  <div style={{
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    padding: "10px 0",
    borderBottom: "1px solid var(--ink-100)",
  }}>
    <div style={{
      width: 20, height: 20, borderRadius: "50%",
      background: "var(--accent-soft)", color: "var(--accent-ink)",
      display: "grid", placeItems: "center", flexShrink: 0,
      fontSize: 11, fontWeight: 700,
    }}>
      ✓
    </div>
    <div>
      <div style={{ fontSize: 12, color: "var(--ink-500)", marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13.5, color: "var(--ink-800)", lineHeight: 1.5 }}>{value}</div>
    </div>
  </div>
);

const RoadmapStep = ({ num, title, body }) => (
  <div style={{ display: "grid", gridTemplateColumns: "38px 1fr", gap: 12, alignItems: "start" }}>
    <div style={{
      width: 38, height: 38, borderRadius: 9,
      background: "var(--ink-100)", color: "var(--ink-700)",
      display: "grid", placeItems: "center",
      fontSize: 11, fontFamily: "var(--font-mono)", fontWeight: 600,
    }}>
      {num}
    </div>
    <div>
      <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>{body}</div>
    </div>
  </div>
);

const StoryCard = ({ job, onOpenJob }) => {
  const issueCount = (job.issues || []).length;
  const storyText = {
    submitted: "A fresh upload is waiting for technician review.",
    needs_fix: issueCount > 0
      ? `${issueCount} structured issue${issueCount === 1 ? "" : "s"} came back for revision and coaching.`
      : "This submission has been returned for revision.",
    approved: "The file passed review and is ready for the machine queue.",
    in_queue: "This job has been approved and is now waiting for machine time.",
    completed: "This piece has already been fabricated and is ready to collect.",
  }[job.state] || "This job shows one stage of the fabrication workflow.";
  return (
    <Card padding={18} interactive onClick={() => onOpenJob(job.id)} style={{ minHeight: 188 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
        <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{job.id}</span>
        <StateChip state={job.state} size="sm" />
      </div>
      <div style={{ fontSize: 15.5, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{job.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-500)", marginBottom: 10 }}>
        {job.machine && MACHINES[job.machine] ? MACHINES[job.machine].name : job.machine} · {job.material}
      </div>
      <div style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.6 }}>
        {storyText}
      </div>
      <div style={{ marginTop: 14, fontSize: 12.5, color: "var(--accent-ink)", fontWeight: 600 }}>
        Open this stage →
      </div>
    </Card>
  );
};

const OutcomeCard = ({ title, body, state }) => (
  <Card padding={18}>
    <div style={{ marginBottom: 10 }}>
      <StateChip state={state} size="sm" />
    </div>
    <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{title}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>{body}</div>
  </Card>
);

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
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2, flexWrap: "wrap" }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{job.id}</span>
          <StateChip state={job.state} size="sm" />
          {showQueue && job.state === "in_queue" && (
            <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)" }}>
              #{job.queuePos} of {job.queueTotal} · est. Thu
            </span>
          )}
          {showQueue && job.state === "in_production" && (
            <span style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)" }}>
              {Math.round((job.progress || 0) * 100)}% · on machine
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
