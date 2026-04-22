// Main app shell — routes between views based on role + current screen.

const App = () => {
  const readDemoMode = () => String(window.__DT_DEMO_MODE).toLowerCase() === "true";

  // Tweakable defaults (persisted via Tweaks protocol)
  const TWEAKS = /*EDITMODE-BEGIN*/{
    "role": "student",
    "year": "Y9",
    "genaiLevel": "ambient_plus_ask",
    "demoJobState": "needs_fix",
    "showMobilePreview": false
  }/*EDITMODE-END*/;

  const [tweaks, setTweaks] = React.useState(() => {
    // In production (Apps Script), __DT_ROLE is server-injected; honour it.
    const serverRole = (window.__DT_ROLE && !readDemoMode()) ? window.__DT_ROLE : null;
    if (serverRole) return { ...TWEAKS, role: serverRole };
    // In demo mode (competition / anonymous visitor) start as a student so the
    // landing feels like the real product. Presenters can switch POV via the top bar.
    if (readDemoMode()) return { ...TWEAKS, role: 'student' };
    return TWEAKS;
  });
  const [tweaksVisible, setTweaksVisible] = React.useState(false);

  // Persistence for current screen (so refresh doesn't lose place)
  const [screen, setScreen] = React.useState(() => {
    // In demo mode always start fresh on home — presenters shouldn't inherit
    // a stale detail screen from a previous session on the same browser.
    if (readDemoMode()) { localStorage.removeItem("vsa_dt_screen"); return { name: "home", jobId: null }; }
    try {
      const v = JSON.parse(localStorage.getItem("vsa_dt_screen"));
      // Guard against stale jobIds from earlier iterations.
      if (v && v.jobId && !DEMO_JOBS.find(j => j.id === v.jobId)) return { name: "home", jobId: null };
      return v || { name: "home", jobId: null };
    } catch { return { name: "home", jobId: null }; }
  });
  React.useEffect(() => { localStorage.setItem("vsa_dt_screen", JSON.stringify(screen)); }, [screen]);

  const [askOpen, setAskOpen] = React.useState(false);
  const [askSeedQuestion, setAskSeedQuestion] = React.useState("");

  // Tweaks protocol
  React.useEffect(() => {
    const onMsg = (e) => {
      if (e.data?.type === "__activate_edit_mode") setTweaksVisible(true);
      if (e.data?.type === "__deactivate_edit_mode") setTweaksVisible(false);
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const setTweak = (key, value) => {
    const next = { ...tweaks, [key]: value };
    setTweaks(next);
    window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [key]: value } }, "*");
  };

  const openAsk = React.useCallback((question = "") => {
    setAskSeedQuestion(question || "");
    setAskOpen(true);
  }, []);

  // Jobs via API adapter — seam for Apps Script backend.
  const [baseJobs, setBaseJobs] = React.useState(DEMO_JOBS);
  const [lastPollAt, setLastPollAt] = React.useState(null);
  const [newActivity, setNewActivity] = React.useState(null); // { jobId, state } flash on change

  const fetchJobs = React.useCallback(() => {
    API.listJobs().then(fresh => {
      setBaseJobs(prev => {
        // Detect state changes since last poll and surface as a brief notification
        fresh.forEach(j => {
          const old = prev.find(p => p.id === j.id);
          if (old && old.state !== j.state) {
            setNewActivity({ jobId: j.id, title: j.title || j.id, state: j.state });
            setTimeout(() => setNewActivity(null), 4000);
          }
        });
        return fresh;
      });
      setLastPollAt(Date.now());
    }).catch(() => {
      setBaseJobs(DEMO_JOBS);
    });
  }, []);

  React.useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Poll every 30 seconds for real-time-feel updates
  React.useEffect(() => {
    const id = setInterval(fetchJobs, 30000);
    return () => clearInterval(id);
  }, [fetchJobs]);

  // Demo-job state override (tweak) — for judges to click through states on J-2043.
  const jobs = React.useMemo(() => {
    return baseJobs.map(j => j.id === "J-2043" ? { ...j, state: tweaks.demoJobState } : j);
  }, [baseJobs, tweaks.demoJobState]);

  const role = tweaks.role;
  // Treat both local and public anonymous visitors as demo users so the student
  // POV shows the seeded walkthrough instead of an empty first-time account.
  const actorEmail = (
    window.__DT_ACTOR &&
    window.__DT_ACTOR !== "anonymous@local" &&
    window.__DT_ACTOR !== "anonymous@public"
  ) ? window.__DT_ACTOR : null;
  const demoMode = readDemoMode();
  const isAdmin = role === "admin";
  const demoJob = jobs.find(j => j.id === "J-2043");
  const currentAskJob = (screen.jobId && jobs.find(x => x.id === screen.jobId)) || demoJob || null;
  const defaultAskSeed = role === "student"
    ? (screen.name === "needsfix" && currentAskJob
        ? `Help me understand the next fix for ${currentAskJob.title}.`
        : "What should I learn next before I upload?")
    : "";
  const askContext = React.useMemo(() => {
    const actorKey = actorEmail ? actorEmail.toLowerCase() : "";
    const recency = (job) => Date.parse(job.updated_at || job.submitted_at || "") || 0;
    const relevantJobs = actorEmail
      ? jobs.filter(j => [j.student_email, j.actor_email, j.student].some(v => (v || "").toString().toLowerCase() === actorKey))
      : jobs.filter(j => j.student === "Maya Iqbal");
    const normalizeIssues = (job) => (Array.isArray(job?.issues) ? job.issues : [])
      .map(issue => typeof issue === "string" ? issue : issue?.code)
      .filter(Boolean);
    const uniqueList = (values) => Array.from(new Set((values || []).filter(Boolean)));
    const issueRecordsFor = (job) => normalizeIssues(job)
      .map(code => (window.ISSUE_CODES && window.ISSUE_CODES[code]) || null)
      .filter(Boolean);
    const learningProfile = window.deriveStudentLearningProfile
      ? window.deriveStudentLearningProfile(relevantJobs, tweaks.year)
      : null;
    const history = relevantJobs
      .slice()
      .sort((a, b) => recency(b) - recency(a))
      .slice(0, 8)
      .map(job => {
        const issueRecords = issueRecordsFor(job);
        return {
          id: job.id,
          title: job.title,
          state: job.state,
          issues: normalizeIssues(job),
          issueFamilies: uniqueList(issueRecords.map(issue => issue.conceptFamily)),
          conceptFocus: uniqueList(issueRecords.map(issue => issue.conceptTitle)).slice(0, 2),
          machine: job.machine,
          machineKind: (window.MACHINES?.[job.machine] || {}).kind || null,
          material: job.material,
          blocksSubmission: issueRecords.some(issue => issue.blocksSubmission),
        };
      });
    const currentIssueRecords = currentAskJob ? issueRecordsFor(currentAskJob) : [];
    return {
      history,
      currentJob: currentAskJob ? {
        id: currentAskJob.id,
        title: currentAskJob.title,
        state: currentAskJob.state,
        issues: normalizeIssues(currentAskJob),
        issueFamilies: uniqueList(currentIssueRecords.map(issue => issue.conceptFamily)),
        conceptFocus: uniqueList(currentIssueRecords.map(issue => issue.conceptTitle)).slice(0, 3),
        conceptLibrary: uniqueList(currentIssueRecords.flatMap(issue => issue.concepts || [])).slice(0, 4),
        machine: currentAskJob.machine,
        machineLabel: (window.MACHINES?.[currentAskJob.machine] || {}).name || currentAskJob.machine,
        machineProcess: (window.MACHINES?.[currentAskJob.machine] || {}).process || "",
        material: currentAskJob.material,
        year: currentAskJob.year,
        pathway: currentAskJob.pathway,
        note: currentAskJob.note || "",
        studentReflection: currentAskJob.studentReflection || null,
        revisionState: window.OPEN_REVISION_STATES?.includes(currentAskJob.state) ? "open_revision" : "not_in_revision",
        relatedTerms: uniqueList(currentIssueRecords.flatMap(issue => issue.dtTerms || [])).slice(0, 8),
        relatedChecks: uniqueList(currentIssueRecords.flatMap(issue => issue.relatedChecks || [])).slice(0, 4),
      } : null,
      issueFamilies: (learningProfile?.familyStats || []).slice(0, 4).map(family => ({
        key: family.key,
        title: family.title,
        count: family.count,
        openCount: family.openCount,
        dtTerms: (family.dtTerms || []).slice(0, 5),
        machineContext: family.machineContext,
      })),
      conceptFocus: learningProfile ? {
        current: learningProfile.currentFocus,
        recommended: learningProfile.recommendedFocus,
      } : null,
      conceptLibrary: learningProfile ? (learningProfile.featuredConcepts || []).slice(0, 6).map(concept => ({
        id: concept.id,
        title: concept.title,
        statusLabel: concept.statusLabel,
        masteryBandLabel: concept.masteryBandLabel,
        evidenceStageLabel: concept.evidenceStageLabel,
        definition: concept.definition,
        whyItMatters: concept.whyItMatters,
        relatedTerms: (concept.relatedTerms || []).slice(0, 5),
        selfCheck: concept.selfCheck,
        whatGoodLooksLike: concept.whatGoodLooksLike,
        evidenceSummary: concept.evidenceSummary,
        nextConceptTitles: concept.nextConceptTitles || [],
        prerequisiteConceptTitles: concept.prerequisiteConceptTitles || [],
      })) : [],
      masteryMap: learningProfile ? (learningProfile.masteryMap || []).slice(0, 6).map(concept => ({
        id: concept.id,
        title: concept.title,
        statusLabel: concept.statusLabel,
        masteryBandLabel: concept.masteryBandLabel,
        evidenceStageLabel: concept.evidenceStageLabel,
        signalCount: concept.signalCount,
        activeCount: concept.activeCount,
        readyEvidenceCount: concept.readyEvidenceCount,
        reflectionCount: concept.reflectionCount,
        exposureCount: concept.exposureCount,
        demonstratedCount: concept.demonstratedCount,
        evidenceSummary: concept.evidenceSummary,
        repeatedStruggle: concept.repeatedStruggle,
      })) : [],
      progress: learningProfile ? {
        note: learningProfile.progressNote,
        repeatedFamily: learningProfile.repeatedFamily ? {
          title: learningProfile.repeatedFamily.title,
          count: learningProfile.repeatedFamily.count,
        } : null,
        latestReflection: learningProfile.latestReflection || null,
        latestReflectionEvidence: learningProfile.latestReflectionEvidence || null,
        vocabTerms: (learningProfile.vocabTerms || []).slice(0, 8),
        machinesExplored: learningProfile.machinesExplored || [],
        evidenceLedger: learningProfile.evidenceLedger || [],
        instructionalPriorities: learningProfile.instructionalPriorities || [],
        dimensions: (learningProfile.dimensions || []).map(dimension => ({
          id: dimension.id,
          label: dimension.label,
          statusLabel: dimension.statusLabel,
          surfacedCount: dimension.surfacedCount,
          activeCount: dimension.activeCount,
          evidenceCount: dimension.evidenceCount,
        })),
      } : null,
      reflection: currentAskJob?.studentReflection || learningProfile?.latestReflection || null,
    };
  }, [actorEmail, currentAskJob, jobs, tweaks.year]);

  const openJob = (id) => {
    const j = jobs.find(x => x.id === id);
    if (!j) return;
    setScreen({ name: j.state === "needs_fix" ? "needsfix" : "status", jobId: id });
  };

  const handleRoleChange = (nextRole) => {
    if (nextRole !== role) setScreen({ name: "home", jobId: null });
    setTweak("role", nextRole);
  };

  // Technician/admin review actions — optimistic update then server sync
  const handleJobUpdate = (jobId, newState, { codes, note, issuePins } = {}) => {
    // Optimistic update so the UI responds immediately
    setBaseJobs(prev => prev.map(j => j.id === jobId ? {
      ...j,
      state: newState,
      ...(codes ? { issues: codes } : null),
      ...(note !== undefined ? { note } : null),
      ...(issuePins ? { issuePins } : null),
    } : j));
    const ops = [];
    if (codes && codes.length) ops.push(API.setIssues(jobId, codes));
    if (issuePins) ops.push(API.setIssuePins(jobId, issuePins));
    if (note) ops.push(API.setNote(jobId, note));
    return Promise.all(ops)
      .then(() => API.updateJobState(jobId, newState, note || ""))
      .then(updated => {
        if (updated && !updated.demo) {
          setBaseJobs(prev => prev.map(j => j.id === jobId ? { ...j, ...updated } : j));
        }
        // Refresh the full list after a write to stay in sync
        setTimeout(fetchJobs, 1000);
      });
  };

  const handleStudentReflectionSave = (jobId, reflection) => {
    const previousReflection = (baseJobs.find(j => j.id === jobId) || {}).studentReflection || null;
    const normalized = window.normalizeStudentReflection
      ? window.normalizeStudentReflection(reflection)
      : { ...(reflection || {}) };
    normalized.updated_at = new Date().toISOString();

    setBaseJobs(prev => prev.map(j => j.id === jobId ? { ...j, studentReflection: normalized } : j));

    return API.setStudentReflection(jobId, reflection)
      .then(updated => {
        if (updated && !updated.demo) {
          setBaseJobs(prev => prev.map(j => j.id === jobId ? { ...j, ...updated } : j));
        }
        setTimeout(fetchJobs, 1000);
        return updated || { id: jobId, studentReflection: normalized };
      })
      .catch(err => {
        setBaseJobs(prev => prev.map(j => j.id === jobId ? { ...j, studentReflection: previousReflection } : j));
        throw err;
      });
  };

  // Render by role
  let content = null;
  if (role === "student") {
    if (screen.name === "submit") {
      content = <SubmissionForm
        year={tweaks.year} genaiLevel={tweaks.genaiLevel}
        onCancel={() => setScreen({ name: "home" })}
        onSubmit={() => setScreen({ name: "home" })}
        onOpenAsk={openAsk} />;
    } else if (screen.name === "needsfix") {
      const j = jobs.find(x => x.id === screen.jobId) || demoJob;
      if (!j) { content = null; setScreen({ name: "home" }); }
      else content = <NeedsFixView job={j}
        onBack={() => setScreen({ name: "home" })}
        onOpenAsk={openAsk}
        onSaveReflection={handleStudentReflectionSave}
        onResubmit={() => setScreen({ name: "submit" })} />;
    } else if (screen.name === "status") {
      const j = jobs.find(x => x.id === screen.jobId);
      if (!j) { content = null; setScreen({ name: "home" }); }
      else content = <StatusView job={j} onBack={() => setScreen({ name: "home" })} />;
    } else {
      content = <StudentHome jobs={jobs} actor={actorEmail}
        onOpenJob={openJob}
        onNewSubmission={() => setScreen({ name: "submit" })}
        onOpenAsk={openAsk}
        year={tweaks.year} />;
    }
  } else if (role === "technician") {
    content = <TechnicianQueue jobs={jobs} onOpenJob={openJob} onJobUpdate={handleJobUpdate} />;
  } else if (role === "teacher") {
    content = <TeacherOverview jobs={jobs} />;
  } else if (role === "admin") {
    content = <AdminOverview jobs={jobs} />;
  } else if (role === "demo") {
    content = <JudgeLanding jobs={jobs} setTweak={setTweak}
      onJumpTo={(r, s) => { setTweak("role", r); if (s) setScreen(s); else setScreen({ name: "home" }); }}
      onOpenAsk={openAsk} />;
  }

  return (
    <>
      <AppBar
        role={role} setRole={handleRoleChange}
        onOpenAsk={() => openAsk(defaultAskSeed)}
        demoState={tweaks.demoState} setDemoState={(v) => setTweak("demoJobState", v)}
        genaiLevel={tweaks.genaiLevel} setGenaiLevel={(v) => setTweak("genaiLevel", v)}
        year={tweaks.year} setYear={(v) => setTweak("year", v)}
        actor={actorEmail}
        demoMode={demoMode}
        isAdmin={isAdmin}
      />
      {/* Live activity flash — shown when job state changes detected on poll */}
      {newActivity && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 9999,
          background: "var(--ink-900)", color: "#fff",
          padding: "12px 18px", borderRadius: "var(--radius-lg)",
          fontSize: 13.5, display: "flex", alignItems: "center", gap: 10,
          boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
          animation: "fadeInUp 180ms ease",
        }}>
          <Icon name="refresh" size={14} style={{ color: "var(--ai-ink)", flexShrink: 0 }} />
          <span><strong>{newActivity.title}</strong> → {STATE_META[newActivity.state]?.label || newActivity.state}</span>
        </div>
      )}
      <main data-screen-label={`${role} · ${screen.name}`}>
        {content}
      </main>
      <AskPanel
        open={askOpen}
        onClose={() => setAskOpen(false)}
        year={tweaks.year}
        actor={actorEmail}
        scopedContext={askContext}
        seedQuestion={askSeedQuestion}
      />

      {tweaksVisible && (
        <TweaksPanel tweaks={tweaks} setTweak={setTweak}
          onClose={() => setTweaksVisible(false)} />
      )}
    </>
  );
};

// ---- Judge / demo landing — AIREA Stream 1 narrative ----
const JudgeLanding = ({ jobs, onJumpTo, onOpenAsk }) => {
  const compact = useCompactWidth();
  const specialRequestJobs = jobs.filter(j => j.pathway === "special").length;
  const showcaseStats = [
    { label: "demo jobs", value: String(jobs.length) },
    { label: "classes represented", value: String(new Set(jobs.map(j => j.class).filter(Boolean)).size) },
    { label: "special requests", value: String(specialRequestJobs) },
    { label: "on machine now", value: String(jobs.filter(j => j.state === "in_production").length) },
  ];

  return (
  <div style={{ maxWidth: 1200, margin: "0 auto", padding: compact ? "24px 20px 72px" : "32px 32px 80px" }}>
    {/* Hero */}
    <div style={{ marginBottom: 36 }}>
      <div className="small-caps" style={{ marginBottom: 10, color: "var(--ai-ink)" }}>
        AIREA 2026 · Stream 1 · Use of GenAI Tools · Victoria Shanghai Academy
      </div>
      <h1 style={{ fontSize: compact ? 34 : 52, margin: "0 0 16px", letterSpacing: compact ? -0.9 : -1.3, fontFamily: "var(--font-serif)", fontWeight: 500, lineHeight: compact ? 1.06 : 1.02, maxWidth: compact ? "100%" : 980 }}>
        An AI-supported DT self-study platform, using real workshop feedback as the teaching material.
      </h1>
      <p style={{ fontSize: compact ? 15 : 16, lineHeight: 1.6, color: "var(--ink-600)", maxWidth: 820 }}>
        Our Design & Technology department already had a working workshop workflow and 400+ real submissions.
        What v2 adds is a clearer learning layer: a student-facing hub, reusable concept cards, structured issue codes,
        contextual AI explanation, and human-reviewed revision coaching. <strong>The workflow still matters, but it now serves a more important goal:</strong>
        helping students understand design-for-manufacture, not just move files through a queue.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${compact ? 120 : 140}px, 1fr))`, gap: 10, maxWidth: 760, marginTop: 18 }}>
        {showcaseStats.map(stat => <ShowcaseStat key={stat.label} {...stat} />)}
      </div>
    </div>

    {/* Three pillars */}
    <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${compact ? 210 : 240}px, 1fr))`, gap: 16, marginBottom: 36 }}>
      <Pillar kicker="Pedagogy" title="Every rejection names a learning outcome"
        body="Issue codes map to Y6–Y12 curriculum goals: design-for-manufacture, file hygiene, iteration literacy, self-advocacy. A 'LC_KERF_NOT_ACCOUNTED' isn't a failure — it's Y9 learning design constraints, on schedule." />
      <Pillar kicker="Equity" title="The quiet student gets the same answer as the confident one"
        body="The hidden knowledge of the workshop used to reward kids who already knew to ask. Paraphrased explanations, an opt-in 'Ask' sidekick, and plain-language rule explainers inline make the system legible to every student, not just the ones already fluent." />
      <Pillar kicker="Safeguards" title="AI never approves, rejects, or grades"
        body="AI only paraphrases what a human has already decided. Every AI string wears a violet tag. Every state change is logged to the same audit trail the Sheets version already produces. Conservative by design." />
    </div>

    {/* Demo paths */}
    <div style={{ background: "var(--ink-0)", border: "var(--border)", borderRadius: "var(--radius-lg)", padding: compact ? 18 : 24, marginBottom: 36 }}>
      <div className="small-caps" style={{ marginBottom: 14 }}>Three ways to experience it</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${compact ? 190 : 220}px, 1fr))`, gap: 12 }}>
        <DemoPath num="01" title="Student learning hub"
          body="Start where the student starts: concept focus cards, guided rule understanding, active revision, and contextual AI follow-up."
          action="Open learning hub"
          onClick={() => onJumpTo("student")} />
        <DemoPath num="02" title="Feedback clinic"
          body="Open Maya's returned job and see how structured issue codes become a revision lesson, not just a rejection."
          action="Open clinic"
          onClick={() => onJumpTo("student", { name: "needsfix", jobId: "J-2043" })} />
        <DemoPath num="03" title="Teacher learning pulse"
          body="See the class through learning signals: revision pressure, repeated misconceptions, and who needs a human intervention next."
          action="Open teacher view"
          onClick={() => onJumpTo("teacher")} />
      </div>
    </div>

    {/* Stream 1 rubric map + AI map */}
    <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${compact ? 260 : 320}px, 1fr))`, gap: compact ? 20 : 28 }}>
      <div>
        <div className="small-caps" style={{ marginBottom: 10 }}>How v2 answers the Stream 1 brief</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 0, border: "var(--border)", borderRadius: "var(--radius)" }}>
          <RubricRow criterion="Practical integration" compact={compact}
            answer="v2 wraps the existing Google Sheets backend — the 400+ submissions stay, the email flow stays. New UI, same schema + issue-code extensions." />
          <RubricRow criterion="Ethical integration" compact={compact}
            answer="Every AI string is labelled; AI is blocked from approve/reject/grade/schedule; student-facing text is always human-reviewed before send." />
          <RubricRow criterion="Learning outcomes" compact={compact}
            answer="Issue codes carry curriculum tags. Students see 'this is Y9 kerf' — not just 'rejected'. Teacher view aggregates by outcome." />
          <RubricRow criterion="Engaging" compact={compact}
            answer="Coaching cards with annotated file previews, revision timeline, progress checklist. Rejection becomes a structured moment, not a red X." />
          <RubricRow criterion="Efficient" compact={compact}
            answer="Technician triage is 3-col keyboard-driven. AI drafts the paraphrase; technician reviews in seconds instead of writing from scratch." />
          <RubricRow criterion="Equitable" compact={compact}
            answer="Plain language, bilingual (EN/繁中) copy surface, opt-in Ask sidekick. Students who wouldn't approach a technician can still get the answer." last />
        </div>
      </div>

      <div style={{ background: "var(--ink-0)", border: "var(--border)", borderRadius: "var(--radius-lg)", padding: 22 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Where AI shows up (and where it doesn't)</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <AIPoint num="01" title="Rule explainers (inline, pre-submit)"
            text="Plain-language paraphrase of year-group rules, next to the fields that invoke them. Read-only; cannot change state." />
          <AIPoint num="02" title="Issue-code paraphrase ('Needs Fix')"
            text="Technician picks a structured code; AI turns the dry technical body into Y6-readable prose. Technician reviews before send." />
          <AIPoint num="03" title="Ask sidekick (opt-in)"
            text="Contextual Q&A, scoped to workshop concepts and this student's own submission history. No state mutation." />
          <AIPoint num="04" title="Pattern nudges"
            text="Surfaces repeat-issues as a learning invitation ('you've hit kerf 3 times; want a quick walkthrough?'). Framed as offer, not judgement." />
          <AIPoint num="05" title="What AI does NOT do"
            text="Approve · reject · grade · schedule · send email · change state. HUMAN ONLY." danger />
        </div>
        <div style={{ marginTop: 14, padding: "10px 12px", background: "var(--ink-50)", borderRadius: 6, fontSize: 12, color: "var(--ink-600)" }}>
          Companion artifacts: <a href="Design Notes.html" style={{ color: "var(--ai-ink)" }}>Design Notes</a> · <a href="Pedagogy.html" style={{ color: "var(--ai-ink)" }}>Pedagogy</a> · <a href="Case Study.html" style={{ color: "var(--ai-ink)" }}>Case Study</a> · <a href="Responsible AI.html" style={{ color: "var(--ai-ink)" }}>Responsible AI</a>
        </div>
      </div>
    </div>
  </div>
  );
};

const Pillar = ({ kicker, title, body }) => (
  <div style={{ background: "var(--ink-0)", border: "var(--border)", borderRadius: "var(--radius-lg)", padding: 22 }}>
    <div className="small-caps" style={{ marginBottom: 8, color: "var(--ai-ink)" }}>{kicker}</div>
    <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.3, lineHeight: 1.25, marginBottom: 10, fontFamily: "var(--font-serif)" }}>{title}</div>
    <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--ink-600)" }}>{body}</div>
  </div>
);

const ShowcaseStat = ({ label, value }) => (
  <div style={{ background: "var(--ink-0)", border: "var(--border)", borderRadius: 12, padding: "12px 14px" }}>
    <div style={{ fontSize: 10.5, letterSpacing: ".11em", textTransform: "uppercase", color: "var(--ink-500)", marginBottom: 4 }}>
      {label}
    </div>
    <div style={{ fontSize: 26, lineHeight: 1, fontFamily: "var(--font-serif)", color: "var(--ink-800)" }}>{value}</div>
  </div>
);

const DemoPath = ({ num, title, body, action, onClick }) => (
  <div onClick={onClick} style={{ cursor: "pointer", padding: 16, borderRadius: "var(--radius)", border: "1px solid var(--ink-150)", transition: "border-color 120ms" }}
       onMouseOver={e => e.currentTarget.style.borderColor = "var(--ink-900)"}
       onMouseOut={e => e.currentTarget.style.borderColor = "var(--ink-150)"}>
    <div className="mono" style={{ fontSize: 10, color: "var(--ink-400)", marginBottom: 6 }}>{num}</div>
    <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{title}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.5, marginBottom: 12 }}>{body}</div>
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: "var(--ai-ink)" }}>
      {action} →
    </div>
  </div>
);

const RubricRow = ({ criterion, answer, last, compact }) => (
  <div style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "180px 1fr", gap: compact ? 6 : 16, padding: compact ? "12px 14px" : "12px 16px", borderBottom: last ? "none" : "1px solid var(--ink-100)" }}>
    <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ink-500)", paddingTop: 1 }}>{criterion}</div>
    <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--ink-700)" }}>{answer}</div>
  </div>
);

const RolePreview = ({ label, desc, icon, onClick, active }) => (
  <div onClick={onClick} style={{
    padding: 14, borderRadius: "var(--radius)",
    border: active ? "1px solid var(--ink-900)" : "1px solid var(--ink-200)",
    background: active ? "var(--ink-50)" : "var(--ink-0)",
    cursor: onClick ? "pointer" : "default",
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
      <Icon name={icon} size={16} style={{ color: "var(--ink-700)" }} />
      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{label}</div>
    </div>
    <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{desc}</div>
  </div>
);

const AIPoint = ({ num, title, text, danger }) => (
  <div style={{ display: "flex", gap: 12 }}>
    <div className="mono" style={{
      fontSize: 10, color: danger ? "var(--s-rejected)" : "var(--ai-ink)",
      fontWeight: 600, paddingTop: 2,
    }}>{num}</div>
    <div>
      <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 2 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.5 }}>{text}</div>
    </div>
  </div>
);

// ---- Tweaks panel ----
const TweaksPanel = ({ tweaks, setTweak, onClose }) => (
  <div style={{
    position: "fixed", bottom: 20, right: 20, zIndex: 60,
    width: 280,
    background: "var(--ink-0)", borderRadius: "var(--radius-lg)",
    boxShadow: "var(--shadow-pop)",
    border: "var(--border)",
    overflow: "hidden",
  }}>
    <div style={{
      padding: "10px 14px", borderBottom: "var(--border)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: "var(--ink-50)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <Icon name="settings" size={13} style={{ color: "var(--ink-600)" }} />
        <span style={{ fontSize: 12, fontWeight: 600 }}>Tweaks</span>
      </div>
      <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", padding: 2, color: "var(--ink-500)" }}>
        <Icon name="x" size={14} />
      </button>
    </div>
    <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 14 }}>
      <TweakSelect label="Role" value={tweaks.role} onChange={v => setTweak("role", v)}
        options={[["student","Student"],["teacher","Teacher"],["technician","Technician"],["admin","Admin"],["demo","Overview"]]} />
      <TweakSelect label="Student year group" value={tweaks.year} onChange={v => setTweak("year", v)}
        options={Object.keys(YEAR_RULES).map(y => [y, y])} />
      <TweakSelect label="Demo job state" value={tweaks.demoJobState} onChange={v => setTweak("demoJobState", v)}
        options={STATE_ORDER.map(s => [s, STATE_META[s].label])} />
      <TweakSelect label="GenAI visibility" value={tweaks.genaiLevel} onChange={v => setTweak("genaiLevel", v)}
        options={[
          ["invisible","Invisible"],
          ["ambient","Ambient inline"],
          ["ambient_plus_ask","Ambient + Ask (default)"],
          ["copilot","Always-present co-pilot"],
        ]} />
    </div>
  </div>
);

const TweakSelect = ({ label, value, onChange, options }) => (
  <div>
    <div style={{ fontSize: 11, color: "var(--ink-500)", marginBottom: 4, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
      {label}
    </div>
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", padding: "6px 8px", fontSize: 12.5,
        border: "1px solid var(--ink-200)", borderRadius: 5,
        background: "var(--ink-0)", color: "var(--ink-800)",
      }}>
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  </div>
);

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
