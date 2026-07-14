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
    // In demo mode (competition / anonymous visitor) start on the student
    // dashboard. The Overview remains available from the role switcher.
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
  const readyLoopMode = window.__READYLOOP_MODE || (demoMode ? "PUBLIC_DEMO" : "SCHOOL_INTERNAL");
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
            ? "Explain how ReadyLoop turns IB Design Technology fabrication submission into a GenAI-supported learning and revision loop."
            : "";
  const askContext = React.useMemo(() => {
    const learningLoopByPage = {
      home: "learn",
      journey: "learn",
      studio: "learn",
      concepts: "learn",
      progress: "learn",
      presubmit: "check",
      submit: "submit",
      status: "submit",
      submissions: "submit",
      needsfix: "revise",
      revision: "revise",
      reflect: "reflect",
      help: "support",
    };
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
    const sessionStudyProgress = (() => {
      try {
        const storage = window.sessionStorage || window.localStorage;
        const parsed = storage && JSON.parse(storage.getItem("readyloop_student_study_progress_v1") || "{}");
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch {
        return {};
      }
    })();
    const sessionQuizEntries = Object.values(sessionStudyProgress.quizAttempts || {});
    const selectedIssueContext = (() => {
      try {
        const parsed = JSON.parse((window.sessionStorage || window.localStorage)?.getItem("readyloop_selected_issue_context_v1") || "null");
        return parsed && typeof parsed === "object" ? parsed : null;
      } catch {
        return null;
      }
    })();
    const orderedRelevantJobs = relevantJobs
      .slice()
      .sort((a, b) => recency(b) - recency(a));
    const latestSubmission = orderedRelevantJobs[0] || null;
    const latestSubmissionIssues = normalizeIssues(latestSubmission);
    const readyJobsCount = learningProfile?.readyJobsCount || relevantJobs.filter(job => ["approved", "in_queue", "in_production", "completed"].includes(job.state)).length;
    const completedJobsCount = learningProfile?.completedJobsCount || relevantJobs.filter(job => job.state === "completed").length;
    const reflectionCount = learningProfile?.reflectionCount || relevantJobs.filter(job => job.studentReflection).length;
    const confidenceScore = Math.min(92, 54 + readyJobsCount * 8 + reflectionCount * 4 + completedJobsCount * 3);
    const classSignals = window.deriveClassLearningSignals ? window.deriveClassLearningSignals(jobs) : null;
    const statusCounts = jobs.reduce((acc, job) => {
      const state = job.state || "unknown";
      acc[state] = (acc[state] || 0) + 1;
      return acc;
    }, {});
    const maskedStudentName = (name) => {
      const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
      if (!parts.length) return "";
      return parts.length === 1 ? parts[0] : `${parts[0]} ${parts[1][0]}.`;
    };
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
      role,
      currentPage: screen.name,
      learningLoopStep: learningLoopByPage[screen.name] || "learn",
      dataMode: readyLoopMode,
      safetyBoundary: "AI explains and suggests learning next steps; teachers and technicians make final review, approval, rejection, safety, and fabrication decisions.",
      learningContext: {
        currentPage: screen.name,
        loopStep: learningLoopByPage[screen.name] || "learn",
        selectedIssue: screen.name === "presubmit" ? selectedIssueContext : null,
        confidenceScore,
        completedLessonsCount: Math.max(1, (learningProfile?.featuredConcepts || []).length + reflectionCount),
        sessionOpenedLessonsCount: Array.isArray(sessionStudyProgress.openedConceptIds) ? sessionStudyProgress.openedConceptIds.length : 0,
        sessionQuizAttemptCount: sessionQuizEntries.reduce((total, entry) => total + (entry?.attempts || 0), 0),
        sessionQuizCorrectCount: sessionQuizEntries.filter(entry => entry?.correct).length,
        lastOpenedConceptId: sessionStudyProgress.lastOpenedConceptId || null,
        currentConceptFocus: learningProfile?.currentFocus?.title || learningProfile?.recommendedFocus?.title || null,
        recommendedConceptFocus: learningProfile?.recommendedFocus?.title || null,
        readinessNote: learningProfile?.progressNote || null,
        activeRevisionCount: learningProfile?.openRevisions || 0,
        readySubmissionsCount: readyJobsCount,
        reflectionCount,
      },
      submissionContext: latestSubmission ? {
        latestSubmissionId: latestSubmission.id,
        latestSubmissionTitle: latestSubmission.title,
        latestSubmissionStatus: latestSubmission.state,
        latestIssueCodes: latestSubmissionIssues,
        machine: latestSubmission.machine,
        machineLabel: (window.MACHINES?.[latestSubmission.machine] || {}).name || latestSubmission.machine,
        material: latestSubmission.material,
        dataMode: latestSubmission.dataMode || latestSubmission.data_mode || readyLoopMode,
        fileReferencePresent: Boolean(latestSubmission.file_reference || latestSubmission.file_url || latestSubmission.file_drive_id),
        fileAnalysis: latestSubmission.fileAnalysis ? {
          mode: latestSubmission.fileAnalysis.mode,
          issueCodes: (latestSubmission.fileAnalysis.detectedIssues || []).map(issue => issue.issueCode).filter(Boolean).slice(0, 8),
          unsupportedChecks: (latestSubmission.fileAnalysis.unsupportedChecks || []).slice(0, 4),
          boundary: latestSubmission.fileAnalysis.aiBoundaryMessage,
        } : null,
      } : null,
      roleContext: role === "teacher" ? {
        classGroup: "sample IB DT class",
        repeatedIssueCodes: (classSignals?.topCodes || []).slice(0, 6).map(item => item.code || item.id || item.label).filter(Boolean),
        misconceptionSignals: (classSignals?.topFamilies || classSignals?.familyStats || []).slice(0, 4).map(item => item.title || item.label).filter(Boolean),
        followUpCount: jobs.filter(job => job.state === "needs_fix").length,
        dataMode: readyLoopMode,
      } : role === "technician" ? {
        queueCounts: statusCounts,
        latestSubmission: latestSubmission ? {
          id: latestSubmission.id,
          title: latestSubmission.title,
          status: latestSubmission.state,
          machine: latestSubmission.machine,
          material: latestSubmission.material,
          issueCodes: latestSubmissionIssues,
          fileReferencePresent: Boolean(latestSubmission.file_reference || latestSubmission.file_url || latestSubmission.file_drive_id),
          fileAnalysisMode: latestSubmission.fileAnalysis?.mode || null,
          fileAnalysisIssueCodes: (latestSubmission.fileAnalysis?.detectedIssues || []).map(issue => issue.issueCode).filter(Boolean).slice(0, 8),
        } : null,
        humanDecisionBoundary: "Technician applies approve, queue, send-back, reject, in-production, and completed decisions.",
        dataMode: readyLoopMode,
      } : role === "admin" ? {
        mode: readyLoopMode,
        publicDemo: readyLoopMode === "PUBLIC_DEMO",
        sheetMode: readyLoopMode === "PUBLIC_DEMO" ? "session/demo storage unless explicitly configured" : "configured school Sheet required",
        driveMode: readyLoopMode === "PUBLIC_DEMO" ? "file reference only" : "configured Drive evidence folder required",
        mailMode: readyLoopMode === "PUBLIC_DEMO" ? "preview/status only" : "explicit email configuration required",
        auditSummary: "Status and review actions should create audit events in school-internal mode.",
      } : role === "demo" ? {
        mode: readyLoopMode,
        project: "ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication",
        loop: "Learn · Check · Submit · Revise · Reflect",
        publicDemoBoundary: "sample/demo data only",
      } : null,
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
        fileAnalysis: currentAskJob.fileAnalysis ? {
          mode: currentAskJob.fileAnalysis.mode,
          accessStatus: currentAskJob.fileAnalysis.accessStatus,
          issueCodes: (currentAskJob.fileAnalysis.detectedIssues || []).map(issue => issue.issueCode).filter(Boolean).slice(0, 8),
          issues: (currentAskJob.fileAnalysis.detectedIssues || []).slice(0, 4).map(issue => ({
            issueCode: issue.issueCode,
            severity: issue.severity,
            evidence: issue.evidence,
            suggestedFix: issue.suggestedFix,
            relatedConcept: issue.relatedConcept,
          })),
          unsupportedChecks: (currentAskJob.fileAnalysis.unsupportedChecks || []).slice(0, 4),
          boundary: currentAskJob.fileAnalysis.aiBoundaryMessage,
        } : null,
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
  }, [actorEmail, askOpen, currentAskJob, jobs, readyLoopMode, role, screen.name, tweaks.year]);

  const askConversationKey = React.useMemo(() => {
    const selectedIssue = askContext?.learningContext?.selectedIssue;
    const selectedIssueCode = selectedIssue?.issueCode || selectedIssue?.code || selectedIssue?.key || "no-issue";
    const analysis = askContext?.currentJob?.fileAnalysis || askContext?.submissionContext?.fileAnalysis || null;
    const analysisKey = analysis
      ? [
          analysis.mode || "analysis",
          (analysis.issueCodes || analysis.issues || [])
            .map(issue => typeof issue === "string" ? issue : issue?.issueCode)
            .filter(Boolean)
            .slice(0, 3)
            .join("+") || "no-analysis-issues",
        ].join(":")
      : "no-analysis";
    const statusKey = askContext?.currentJob?.state || askContext?.submissionContext?.latestSubmissionStatus || "no-status";
    return [role, screen.name, currentAskJob?.id || "no-job", selectedIssueCode, analysisKey, statusKey].join("|");
  }, [askContext, currentAskJob?.id, role, screen.name]);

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
    const previousJob = baseJobs.find(j => j.id === jobId) || null;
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
      })
      .catch(err => {
        if (previousJob) {
          setBaseJobs(prev => prev.map(j => j.id === jobId ? previousJob : j));
        }
        throw err;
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

  const handleSubmissionCreated = React.useCallback((job) => {
    if (job && job.id) {
      setBaseJobs(prev => {
        const exists = prev.some(existing => existing.id === job.id);
        return exists
          ? prev.map(existing => existing.id === job.id ? { ...existing, ...job } : existing)
          : [job, ...prev];
      });
      setNewActivity({ jobId: job.id, title: job.title || job.id, state: job.state || "submitted" });
      setTimeout(() => setNewActivity(null), 4000);
      setScreen({ name: "status", jobId: job.id });
      return;
    }
    setScreen({ name: "submissions", jobId: null });
    setTimeout(fetchJobs, 1000);
  }, [fetchJobs]);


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
            revisionSourceJob={jobs.find(x => x.id === screen.jobId) || null}
            onCancel={() => setScreen({ name: "presubmit" })}
            onSubmit={handleSubmissionCreated}
            onOpenAsk={openAsk} />
        : runtimeFallback("Submit view unavailable", "The submission form module did not register in this runtime.");
    } else if (screen.name === "needsfix") {
      const j = jobs.find(x => x.id === screen.jobId) || demoJob;
      setScreen({ name: "revision", jobId: j?.id || null });
      content = null;
    } else if (screen.name === "status") {
      const j = jobs.find(x => x.id === screen.jobId);
      if (!j) { content = null; setScreen({ name: "submissions" }); }
      else content = <StatusView
        job={j}
        onBack={() => setScreen({ name: "submissions", jobId: j.id })}
        onAsk={openAsk}
        onCheckAgain={() => setScreen({ name: "presubmit", jobId: j.id })}
      />;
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
          onOpenAsk={() => openAsk("")}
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
        role={role}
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

const OVERVIEW_ASK_PROMPT = "Explain how ReadyLoop uses IB Design Technology fabrication submissions as a GenAI-supported learning and revision loop, while keeping teachers and technicians in control.";

const JudgeLanding = ({ onJumpTo, onOpenAsk }) => {
  const heroSrc = overviewAssetSrc_(
    "heroOverviewSystemLoopV3",
    "heroOverviewReadyLoopV2",
    "heroOverviewReadyLoop",
    "heroHomeLearningStudio",
    "heroStudyStudio",
    "modernMakerWorkspaceWithCreativeTools",
    "creativeWorkspaceWithFabricationWorkflow",
    "modernMakerWorkspaceWithLaserCuttingSetup",
    "heroLaserCutting"
  );

  const stats = [
    { label: "Original build", value: "2 days", icon: "settings" },
    { label: "Early submissions", value: "500+", icon: "queue" },
    { label: "Owner-reported requests", value: "1200+", icon: "history" },
    { label: "Role views", value: "5", icon: "users" },
    { label: "Learning loops", value: "186", icon: "history" },
  ];
  const visualStory = [
    {
      label: "1 · Learn and check",
      title: "Understand the idea before the machine",
      body: "Study Studio and Pre-Submit Check turn common file risks into visual DT concepts, a clear check, and one safe next action.",
      src: overviewAssetSrc_("heroStudyStudio", "heroHomeLearningStudio"),
      alt: "ReadyLoop student learning studio with fabrication concepts and checks",
      onClick: () => onJumpTo("student", { name: "studio", jobId: null }),
    },
    {
      label: "2 · Submit and review",
      title: "Keep workshop decisions human-controlled",
      body: "Structured evidence reaches the technician queue, where staff—not AI—review files, apply issue codes, and decide what happens next.",
      src: overviewAssetSrc_("heroTechnicianReviewV3", "heroTechnicianQueue"),
      alt: "ReadyLoop technician workspace for human-controlled fabrication review",
      onClick: () => onJumpTo("technician"),
    },
    {
      label: "3 · Revise and teach",
      title: "Return feedback as learning evidence",
      body: "Students revise and reflect while teachers see patterns they can turn into focused follow-up and calm mini-lessons.",
      src: overviewAssetSrc_("heroTeacherStudioV3", "heroTeacherMonitoring", "heroJourneyProgress"),
      alt: "ReadyLoop teacher studio turning workshop feedback into learning evidence",
      onClick: () => onJumpTo("teacher"),
    },
  ];
  const projectMap = [
    {
      icon: "globe",
      label: "Origin",
      title: "A real DT request workflow",
      body: "The first version used Google Forms, Apps Script, Sheets, Drive, and Gmail to collect fabrication requests, track jobs, and return technician feedback.",
    },
    {
      icon: "warn",
      label: "Learning gap",
      title: "Students needed help before upload",
      body: "The recurring problem was not only queue management. Students needed clearer DT concepts, file checks, and revision language before a technician saw the work.",
    },
    {
      icon: "sparkles",
      label: "ReadyLoop layer",
      title: "Workshop feedback becomes pedagogy",
      body: "ReadyLoop turns common workshop issues into Learn -> Check -> Submit -> Review -> Return -> Revise -> Reflect, with AI used at teachable moments.",
    },
  ];
  const boundaryCards = [
    {
      icon: "check",
      label: "Public demo today",
      body: "Sample/session data only, deterministic AI Coach v2, zoomable visuals, and role views for student, teacher, technician, admin, and reviewer.",
    },
    {
      icon: "x",
      label: "Not enabled here",
      body: "No live student data, no real Gmail sending, no private Drive fetch, no production Sheet writes, no live LLM calls, and no AI approval or grading.",
    },
    {
      icon: "info",
      label: "School use gate",
      body: "SCHOOL_INTERNAL remains disabled until a school-owned Apps Script project, Sheet, policies, staff UAT evidence, and leadership sign-off exist.",
    },
  ];
  const workflowSteps = [
    { num: "1", icon: "book", title: "Learn", body: "Students explore concepts and real workshop examples with issue codes." },
    { num: "2", icon: "check", title: "Check", body: "AI-powered pre-submit check surfaces likely issues and suggestions." },
    { num: "3", icon: "upload", title: "Submit", body: "Students submit their work; feedback is linked to the workflow." },
    { num: "4", icon: "history", title: "Revise", body: "Students revise with targeted coaching and retry their work." },
    { num: "5", icon: "sparkles", title: "Reflect", body: "Students reflect on what they improved and why it matters." },
  ];
  const differentiators = [
    { icon: "globe", label: "Real workflow", body: "Grew from a Google Forms and Workspace request workflow: nearly 500 early submissions in repo evidence, with 1200+ wider requests reported by the owner." },
    { icon: "book", label: "IB DT pedagogy", body: "Every returned job names a concept: CAD/CAM, vector paths, tolerance, material thickness, supports, or reflection." },
    { icon: "users", label: "Equity", body: "The quiet student gets the same patient explanation as the confident one, before confidence or material is wasted." },
    { icon: "info", label: "Safeguards", body: "AI never grades, approves, rejects, fabricates, or replaces teachers and technicians. Humans lead all decisions." },
  ];
  const aireaEvidence = [
    { icon: "target", label: "Problem relevance", body: "Targets repeated workshop errors that students actually meet in laser cutting and 3D printing workflows." },
    { icon: "settings", label: "Feasible platform", body: "Topic 6 fit: AI is integrated into a Google Apps Script learning platform and workshop workflow, not bolted on as a standalone chatbot." },
    { icon: "sparkles", label: "Responsible GenAI", body: "The local AI Coach explains DT concepts and next checks; it does not grade, approve, inspect hidden files, or replace staff." },
    { icon: "history", label: "Learning outcome path", body: "Each loop connects a file issue to a DT concept, a safer next action, a revision, and a reflection habit." },
    { icon: "shield", label: "Sustainable scale", body: "Real school use remains gated by school-owned setup evidence, staff UAT, privacy review, and sign-off." },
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
  const featureOverview = [
    { icon: "book", title: "Study Studio", body: "Concept pathways, mini-lessons, common mistakes, and quick checks before making.", onClick: () => onJumpTo("student", { name: "studio", jobId: null }) },
    { icon: "check", title: "Pre-Submit Check", body: "Machine-aware checks explain likely file risks and the next safe action.", onClick: () => onJumpTo("student", { name: "presubmit", jobId: null }) },
    { icon: "upload", title: "Guided Submission", body: "A structured fabrication request flow captures intent, material, machine, files, and evidence.", onClick: () => onJumpTo("student", { name: "submissions", jobId: null }) },
    { icon: "history", title: "Revision Clinic", body: "Returned issue codes become visual explanations, coached retries, and reflection prompts.", onClick: () => onJumpTo("student", { name: "revision", jobId: "J-2043" }) },
    { icon: "sparkles", title: "ReadyLoop Coach", body: "Role-aware help explains concepts and next checks without grading or approval.", onClick: () => onOpenAsk(OVERVIEW_ASK_PROMPT) },
    { icon: "grid", title: "Teacher Studio", body: "Class signals become targeted reteach plans, follow-up prompts, and learning evidence.", onClick: () => onJumpTo("teacher") },
    { icon: "settings", title: "Technician Workspace", body: "A human-controlled queue combines submission preview, review evidence, issue codes, and workflow actions.", onClick: () => onJumpTo("technician") },
    { icon: "shield", title: "System Governance", body: "Authorized administrators monitor deployment, storage, access, audit, privacy, and AI safeguards.", onClick: () => onJumpTo("admin") },
  ];

  return (
    <div className="dt-overview-shell">
      <section className="dt-overview-hero" aria-labelledby="overview-hero-title">
        <div className="dt-overview-hero-copy">
          <div className="dt-overview-eyebrow">
            AIREA 2026 · STREAM 1 · TOPIC 6 · EFFECTIVE INTEGRATION OF GENAI TOOLS
          </div>
          <div className="dt-overview-project-title">ReadyLoop: AI-Supported IB Design Technology Learning Before Fabrication</div>
          <div className="dt-overview-loop-tagline">準備好，先好交 · Learn · Check · Submit · Revise · Reflect</div>
          <h1 id="overview-hero-title" className="dt-overview-headline">
            Meet ReadyLoop: learn, check, submit, revise, and reflect before fabrication.
          </h1>
          <p className="dt-overview-intro">
            ReadyLoop turns real workshop feedback into learning before fabrication. Students learn, check, submit, revise, and reflect while teachers, technicians, and authorized administrators remain in clearly bounded human-led roles.
          </p>
          <div className="dt-overview-hero-actions" aria-label="Start exploring ReadyLoop">
            <Button variant="accent" icon="book" onClick={() => onJumpTo("student", { name: "home", jobId: null })}>Start student demo</Button>
            <Button variant="secondary" icon="arrow-right" onClick={() => document.getElementById("overview-connected-loop")?.scrollIntoView({ behavior: "smooth", block: "start" })}>See the connected loop</Button>
            <Button variant="ghost" icon="sparkles" onClick={() => onOpenAsk(OVERVIEW_ASK_PROMPT)}>Ask ReadyLoop Coach</Button>
          </div>
          <div className="dt-overview-proof-row" aria-label="ReadyLoop origin and scale">
            <span><strong>2-day</strong> original workflow build</span>
            <span><strong>500+</strong> early submissions in repo evidence</span>
            <span><strong>1200+</strong> wider requests owner-reported</span>
          </div>
          <p className="dt-overview-origin-note">
            ReadyLoop / DT Learning Studio grew from a real Google Forms and Google Workspace DT fabrication request workflow first built in two days. Repo evidence records nearly 500 early laser cutting and 3D printing submissions; the owner reports the wider workflow has since handled 1200+ requests. ReadyLoop adds the missing learning layer before submission.
          </p>
        </div>
        <div className="dt-overview-hero-visual" aria-label="CAD, 3D modelling, and laser cutting studio visual">
          {heroSrc ? (
            <ZoomableImage
              src={heroSrc}
              alt="DT workspace showing CAD, 3D design, and laser cutting"
              caption="ReadyLoop overview visual showing CAD, 3D design, and laser cutting as a supporting public-demo illustration."
              className="rl-zoomable-image--fill"
              imageClassName="rl-image--hero-contain"
            />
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

      <section id="overview-connected-loop" className="dt-overview-card dt-overview-story-card" aria-labelledby="overview-story-title">
        <div className="dt-overview-section-heading">
          <div>
            <div className="dt-overview-card-title">ONE CONNECTED READYLOOP</div>
            <h2 id="overview-story-title">From a student question to safer making—and back to learning.</h2>
          </div>
          <p>Three purpose-built views share one learning loop while preserving the different responsibilities of students, teachers, and technicians.</p>
        </div>
        <div className="dt-overview-story-grid">
          {visualStory.map((item) => <OverviewStory key={item.label} {...item} />)}
        </div>
      </section>

      <section id="overview-features" className="dt-overview-card dt-overview-feature-card" aria-label="ReadyLoop feature overview">
        <div className="dt-overview-card-title">READYLOOP AT A GLANCE · EXPLORE EVERY MAJOR FEATURE</div>
        <p className="dt-overview-feature-intro">Start here for the complete product summary, then open any feature to demonstrate the connected student, teacher, technician, or administrator experience.</p>
        <div className="dt-overview-feature-grid">
          {featureOverview.map((feature) => <OverviewFeature key={feature.title} {...feature} />)}
        </div>
      </section>

      <section id="overview-origin" className="dt-overview-card dt-overview-project-map-card" aria-label="ReadyLoop project map">
        <div className="dt-overview-card-title">PROJECT MAP · FROM REQUEST DASHBOARD TO LEARNING PLATFORM</div>
        <div className="dt-overview-project-map-grid">
          {projectMap.map((item) => <OverviewProjectMapItem key={item.label} {...item} />)}
        </div>
      </section>

      <section id="overview-evidence" className="dt-overview-card dt-overview-airea-card" aria-label="AIREA judging evidence snapshot">
        <div className="dt-overview-card-title">AIREA JUDGING EVIDENCE SNAPSHOT</div>
        <div className="dt-overview-airea-grid">
          {aireaEvidence.map((item) => <OverviewEvidence key={item.label} {...item} />)}
        </div>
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

        <div className="dt-overview-card dt-overview-boundary-card">
          <div className="dt-overview-card-title">WHAT IS LIVE, WHAT IS PROTECTED</div>
          <div className="dt-overview-boundary-grid">
            {boundaryCards.map((item) => <OverviewBoundary key={item.label} {...item} />)}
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

const OverviewStory = ({ label, title, body, src, alt, onClick }) => (
  <article className="dt-overview-story-item">
    <div className="dt-overview-story-visual">
      {src ? (
        <ZoomableImage
          src={src}
          alt={alt}
          caption={alt}
          className="rl-zoomable-image--fill"
          imageClassName="rl-image--hero-contain"
        />
      ) : <div className="dt-overview-hero-fallback"><Icon name="sparkles" size={38} /></div>}
    </div>
    <div className="dt-overview-story-copy">
      <div className="dt-overview-story-label">{label}</div>
      <h3>{title}</h3>
      <p>{body}</p>
      <button type="button" onClick={onClick}>Open this view <Icon name="chevron-right" size={14} /></button>
    </div>
  </article>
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

const OverviewEvidence = ({ icon, label, body }) => (
  <div className="dt-overview-airea-item">
    <div className="dt-overview-airea-icon"><Icon name={icon} size={18} /></div>
    <div>
      <div className="dt-overview-airea-label">{label}</div>
      <p>{body}</p>
    </div>
  </div>
);

const OverviewProjectMapItem = ({ icon, label, title, body }) => (
  <div className="dt-overview-project-map-item">
    <div className="dt-overview-project-map-icon"><Icon name={icon} size={20} /></div>
    <div>
      <div className="dt-overview-project-map-label">{label}</div>
      <div className="dt-overview-project-map-title">{title}</div>
      <p>{body}</p>
    </div>
  </div>
);

const OverviewBoundary = ({ icon, label, body }) => (
  <div className="dt-overview-boundary-item">
    <span><Icon name={icon} size={15} /></span>
    <div>
      <strong>{label}</strong>
      <p>{body}</p>
    </div>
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

const OverviewFeature = ({ icon, title, body, onClick }) => (
  <button type="button" className="dt-overview-feature-item" onClick={onClick}>
    <span><Icon name={icon} size={19} /></span>
    <strong>{title}</strong>
    <em>{body}</em>
    <b>Open feature <Icon name="chevron-right" size={14} /></b>
  </button>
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
