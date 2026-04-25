// Main app shell — routes between views based on role + current screen.

const App = () => {
  const readDemoMode = () => String(window.__DT_DEMO_MODE).toLowerCase() === "true";
  const STUDENT_PAGES = [
    "home",
    "journey",
    "studio",
    "presubmit",
    "submissions",
    "revision",
    "concepts",
    "progress",
    "reflect",
    "help",
  ];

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
    // In demo mode (competition / anonymous visitor) start on the judge-facing
    // Overview so the public URL explains the project without presenter setup.
    if (readDemoMode()) return { ...TWEAKS, role: 'demo' };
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
  const currentAskJob = role === "student"
    ? ((screen.jobId && jobs.find(x => x.id === screen.jobId)) || demoJob || null)
    : null;
  const defaultAskSeed = role === "student"
    ? ((screen.name === "needsfix" || screen.name === "revision") && currentAskJob
        ? `Help me understand the next fix for ${currentAskJob.title}.`
        : screen.name === "presubmit"
          ? "What should I check before I upload?"
          : screen.name === "concepts"
            ? "Which DT concept should I learn next?"
            : screen.name === "reflect"
              ? "Help me turn this reflection into my next action."
              : "What should I learn next before I upload?")
    : role === "teacher"
      ? "How should I interpret class misconception signals without treating them as grades?"
      : role === "technician"
        ? "Help me explain a fabrication issue clearly while keeping the final review decision human-controlled."
        : role === "admin"
          ? "How should this platform describe bounded AI support and human oversight?"
          : role === "demo"
            ? "Explain how DT Learning Studio turns fabrication submission into a GenAI-supported learning and revision loop."
            : "";
  const askConversationKey = `${role}:${screen.name}:${currentAskJob?.id || "no-job"}`;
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
    setScreen({ name: j.state === "needs_fix" ? "revision" : "status", jobId: id });
  };

  const scrollAppToTop_ = React.useCallback(() => {
    const scrollNow = () => {
      window.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
      document.scrollingElement?.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
      document.documentElement?.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
      document.body?.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
    };
    scrollNow();
    window.requestAnimationFrame?.(scrollNow);
  }, []);

  const navigateStudent = React.useCallback((name, jobId = null) => {
    setScreen({ name, jobId });
    scrollAppToTop_();
  }, [scrollAppToTop_]);

  const handleRoleChange = (nextRole) => {
    if (nextRole !== role) {
      setScreen({ name: "home", jobId: null });
      setAskOpen(false);
      setAskSeedQuestion("");
    }
    setTweak("role", nextRole);
    window.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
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

  const AppBarView = window.AppBar || null;
  const SubmissionFormView = window.SubmissionForm || null;
  const NeedsFixViewView = window.NeedsFixView || null;
  const StudentStudioView = window.StudentStudio || window.StudentHome || null;

  const runtimeFallback = (title, body) => (
    <div style={{ maxWidth: 960, margin: "32px auto", padding: "0 20px 64px" }}>
      <Panel title={title} body={body} tone="warn">
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{
            padding: 14,
            borderRadius: "var(--radius-lg)",
            border: "1px solid color-mix(in oklab, var(--s-needs-fix) 18%, white)",
            background: "color-mix(in oklab, var(--s-needs-fix-bg) 92%, white)",
            color: "var(--ink-700)",
            fontSize: 14,
            lineHeight: 1.6,
          }}>
            The page could not load one student UI module cleanly. Refresh first. If it still fails, re-sync the frontend bundle and redeploy the current build.
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button onClick={() => window.location.reload()} icon="refresh">Refresh page</Button>
            <Button variant="ghost" onClick={() => setScreen({ name: "home", jobId: null })}>Back to Home</Button>
          </div>
        </div>
      </Panel>
    </div>
  );

  // Render by role
  let content = null;
  if (role === "student") {
    if (screen.name === "submit") {
      content = SubmissionFormView
        ? <SubmissionFormView
            year={tweaks.year} genaiLevel={tweaks.genaiLevel}
            onCancel={() => setScreen({ name: "presubmit" })}
            onSubmit={() => setScreen({ name: "submissions" })}
            onOpenAsk={openAsk} />
        : runtimeFallback("Submit view unavailable", "The submission form module did not register in this runtime.");
    } else if (screen.name === "needsfix") {
      const j = jobs.find(x => x.id === screen.jobId) || demoJob;
      setScreen({ name: "revision", jobId: j?.id || null });
      content = null;
    } else if (screen.name === "status") {
      const j = jobs.find(x => x.id === screen.jobId);
      if (!j) { content = null; setScreen({ name: "submissions" }); }
      else content = <StatusView job={j} onBack={() => setScreen({ name: "submissions", jobId: j.id })} />;
    } else {
      const studentPage = STUDENT_PAGES.includes(screen.name) ? screen.name : "home";
      content = StudentStudioView
        ? <StudentStudioView
            page={studentPage}
            jobId={screen.jobId || null}
            jobs={jobs}
            actor={actorEmail}
            onNavigate={navigateStudent}
            onOpenJob={openJob}
            onNewSubmission={() => setScreen({ name: "submit" })}
            onOpenAsk={openAsk}
            askCoachOpen={askOpen}
            year={tweaks.year} />
        : runtimeFallback("Student studio unavailable", "The Learning Studio module did not register in this runtime.");
    }
  } else if (role === "technician") {
    content = <TechnicianQueue jobs={jobs} onOpenJob={openJob} onJobUpdate={handleJobUpdate} onOpenAsk={openAsk} />;
  } else if (role === "teacher") {
    content = <TeacherOverview jobs={jobs} onOpenAsk={openAsk} />;
  } else if (role === "admin") {
    content = <AdminOverview jobs={jobs} onOpenAsk={openAsk} />;
  } else if (role === "demo") {
    content = <JudgeLanding jobs={jobs} setTweak={setTweak}
      onJumpTo={(r, s) => {
        setAskOpen(false);
        setAskSeedQuestion("");
        setTweak("role", r);
        if (s) setScreen(s);
        else setScreen({ name: "home", jobId: null });
        scrollAppToTop_();
      }}
      onOpenAsk={openAsk} />;
  }

  return (
    <>
      {AppBarView ? (
        <AppBarView
          role={role} setRole={handleRoleChange}
          onOpenAsk={() => openAsk(defaultAskSeed)}
          demoState={tweaks.demoState} setDemoState={(v) => setTweak("demoJobState", v)}
          genaiLevel={tweaks.genaiLevel} setGenaiLevel={(v) => setTweak("genaiLevel", v)}
          year={tweaks.year} setYear={(v) => setTweak("year", v)}
          actor={actorEmail}
          demoMode={demoMode}
          isAdmin={isAdmin}
        />
      ) : null}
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
        conversationKey={askConversationKey}
      />

      {tweaksVisible && (
        <TweaksPanel tweaks={tweaks} setTweak={setTweak}
          onClose={() => setTweaksVisible(false)} />
      )}
    </>
  );
};

// ---- Judge / demo landing — AIREA Stream 1 competition overview ----
const overviewAssetSrc_ = (...keys) => {
  for (const key of keys) {
    const src = window.STUDENT_IMAGE_ASSETS && window.STUDENT_IMAGE_ASSETS[key];
    if (src) return src;
  }
  return "";
};

const OVERVIEW_ASK_PROMPT = "Explain how MakeReady: Learn Before You Submit uses DT fabrication submissions as a GenAI-supported learning and revision loop, while keeping teachers and technicians in control.";

const JudgeLanding = ({ onJumpTo, onOpenAsk }) => {
  const heroSrc = overviewAssetSrc_(
    "modernMakerWorkspaceWithCreativeTools",
    "creativeWorkspaceWithFabricationWorkflow",
    "modernMakerWorkspaceWithLaserCuttingSetup",
    "heroLaserCutting"
  );

  const stats = [
    { label: "Original build", value: "2 days", icon: "settings" },
    { label: "Submissions supported", value: "500+", icon: "queue" },
    { label: "Workspace tools", value: "3", icon: "grid" },
    { label: "Role views", value: "5", icon: "users" },
    { label: "Learning loops", value: "186", icon: "history" },
  ];
  const workflowSteps = [
    { num: "1", icon: "book", title: "Learn", body: "Students explore concepts and real workshop examples with issue codes." },
    { num: "2", icon: "check", title: "Check", body: "AI-powered pre-submit check surfaces likely issues and suggestions." },
    { num: "3", icon: "upload", title: "Submit", body: "Students submit their work; feedback is linked to the workflow." },
    { num: "4", icon: "history", title: "Revise", body: "Students revise with targeted coaching and retry their work." },
    { num: "5", icon: "sparkles", title: "Reflect", body: "Students reflect on what they improved and why it matters." },
  ];
  const differentiators = [
    { icon: "globe", label: "Real workflow", body: "Built from a Google Apps Script, Sheets, Drive, and Gmail dashboard that handled 500+ DT fabrication submissions." },
    { icon: "book", label: "IB DT pedagogy", body: "Every returned job names a concept: CAD/CAM, vector paths, tolerance, material thickness, supports, or reflection." },
    { icon: "users", label: "Equity", body: "The quiet student gets the same patient explanation as the confident one, before confidence or material is wasted." },
    { icon: "info", label: "Safeguards", body: "AI never grades, approves, rejects, fabricates, or replaces teachers and technicians. Humans lead all decisions." },
  ];
  const roles = [
    { icon: "user", label: "Student", body: "Learn at their pace, get feedback, revise, and track progress." },
    { icon: "book", label: "Teacher", body: "See learning loops, coach conceptually, and guide reflection." },
    { icon: "settings", label: "Technician", body: "Manage the queue, review files, and run machines." },
    { icon: "eye", label: "Admin", body: "Monitor usage, ensure safety, and keep data safe." },
  ];
  const demoPaths = [
    { icon: "book", label: "Student learning loop", onClick: () => onJumpTo("student", { name: "home", jobId: null }) },
    { icon: "check", label: "Pre-submit check", onClick: () => onJumpTo("student", { name: "presubmit", jobId: null }) },
    { icon: "history", label: "Revision Clinic", onClick: () => onJumpTo("student", { name: "revision", jobId: "J-2043" }) },
    { icon: "sparkles", label: "Ask Coach", onClick: () => onOpenAsk(OVERVIEW_ASK_PROMPT) },
    { icon: "grid", label: "Teacher dashboard", onClick: () => onJumpTo("teacher") },
    { icon: "settings", label: "Technician queue", onClick: () => onJumpTo("technician") },
    { icon: "info", label: "Admin safeguards", onClick: () => onJumpTo("admin") },
  ];

  return (
    <div className="dt-overview-shell">
      <section className="dt-overview-hero" aria-labelledby="overview-hero-title">
        <div className="dt-overview-hero-copy">
          <div className="dt-overview-eyebrow">
            AIREA 2026 · STREAM 1 · USE OF GENAI TOOLS · VICTORIA SHANGHAI ACADEMY
          </div>
          <div className="dt-overview-project-title">MakeReady: Learn Before You Submit</div>
          <h1 id="overview-hero-title" className="dt-overview-headline">
            An AI-supported IB Design Technology self-study platform, using real workshop feedback as the teaching material.
          </h1>
          <p className="dt-overview-intro">
            MakeReady / DT Learning Studio builds on a real school fabrication dashboard first built in two days with Google Apps Script, Sheets, Drive, and Gmail. After supporting more than 500 laser cutting and 3D printing submissions, it now adds a student learning layer with concept cards, issue codes, AI explanation, revision coaching, and reflection — turning workshop feedback into living IB Design Technology teaching material.
          </p>
        </div>
        <div className="dt-overview-hero-visual" aria-label="CAD, 3D modelling, and laser cutting studio visual">
          {heroSrc ? (
            <img src={heroSrc} alt="DT workspace showing CAD, 3D design, and laser cutting" />
          ) : (
            <div className="dt-overview-hero-fallback">
              <Icon name="laser" size={44} />
              <Icon name="printer" size={44} />
              <Icon name="book" size={44} />
            </div>
          )}
        </div>
      </section>

      <section className="dt-overview-stats" aria-label="Overview statistics">
        {stats.map((stat) => <OverviewStat key={stat.label} {...stat} />)}
      </section>

      <section className="dt-overview-main-grid">
        <div className="dt-overview-card dt-overview-workflow-card">
          <div className="dt-overview-card-title">HOW THE SYSTEM WORKS</div>
          <div className="dt-overview-workflow-grid">
            {workflowSteps.map((step) => <OverviewStep key={step.title} {...step} />)}
          </div>
        </div>

        <div className="dt-overview-card dt-overview-ai-card">
          <div className="dt-overview-card-title">AI IN THIS SYSTEM</div>
          <div className="dt-overview-ai-body">
            <div className="dt-overview-ai-icon"><Icon name="sparkles" size={34} /></div>
            <div>
              <p><strong>AI supports learning, explanation, retry, and reflection.</strong></p>
              <p>AI does not grade, approve, reject, fabricate work, or replace teachers or technicians. Human judgement leads learning, safety, and production decisions.</p>
              <div className="dt-overview-ai-tags">
                {["Explain", "Coach", "Suggest", "Reflect"].map((tag) => <span key={tag}>{tag} <Icon name="check" size={12} /></span>)}
              </div>
            </div>
          </div>
        </div>

        <div className="dt-overview-card dt-overview-different-card">
          <div className="dt-overview-card-title">WHAT MAKES THIS PROJECT DIFFERENT</div>
          <div className="dt-overview-different-list">
            {differentiators.map((item) => <OverviewRow key={item.label} {...item} />)}
          </div>
        </div>

        <div className="dt-overview-card dt-overview-roles-card">
          <div className="dt-overview-card-title">WHO USES IT</div>
          <div className="dt-overview-role-grid">
            {roles.map((role) => <OverviewRole key={role.label} {...role} />)}
          </div>
        </div>
      </section>

      <section className="dt-overview-card dt-overview-demo-card" aria-label="Live demo pathways">
        <div className="dt-overview-card-title">LIVE DEMO PATHWAYS · WHAT JUDGES CAN CLICK</div>
        <div className="dt-overview-demo-grid">
          {demoPaths.map((path) => <OverviewPathButton key={path.label} {...path} />)}
        </div>
      </section>

      <div className="dt-overview-disclaimer">
        <Icon name="info" size={15} />
        This page uses demo/sample data for the AIREA presentation. No real student information is shown.
      </div>
    </div>
  );
};

const OverviewStat = ({ label, value, icon }) => (
  <div className="dt-overview-stat">
    <div className="dt-overview-stat-icon"><Icon name={icon} size={18} /></div>
    <div>
      <div className="dt-overview-stat-label">{label}</div>
      <div className="dt-overview-stat-value">{value}</div>
    </div>
  </div>
);

const OverviewStep = ({ num, icon, title, body }) => (
  <div className="dt-overview-step">
    <div className="dt-overview-step-top">
      <span className="dt-overview-step-num">{num}</span>
      <Icon name={icon} size={20} />
    </div>
    <div className="dt-overview-step-title">{title}</div>
    <div className="dt-overview-step-body">{body}</div>
  </div>
);

const OverviewRow = ({ icon, label, body }) => (
  <div className="dt-overview-row">
    <div className="dt-overview-row-icon"><Icon name={icon} size={16} /></div>
    <div className="dt-overview-row-label">{label}</div>
    <div className="dt-overview-row-body">{body}</div>
  </div>
);

const OverviewRole = ({ icon, label, body }) => (
  <div className="dt-overview-role">
    <Icon name={icon} size={22} />
    <div className="dt-overview-role-title">{label}</div>
    <div className="dt-overview-role-body">{body}</div>
  </div>
);

const OverviewPathButton = ({ icon, label, onClick }) => (
  <button className="dt-overview-path-button" onClick={onClick} type="button">
    <span><Icon name={icon} size={18} /> {label}</span>
    <Icon name="chevron-right" size={16} />
  </button>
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
