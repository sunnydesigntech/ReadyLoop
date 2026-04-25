// Student home: guided landing, sample journey, recent jobs, and quick actions

const DEMO_STUDENT_NAME = "Maya Iqbal";

const StudentHome = ({ jobs, actor, onOpenJob, onNewSubmission, onOpenAsk, year }) => {
  const compact = useCompactWidth();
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
  const sampleJourneyJobs = ["submitted", "needs_fix", "approved", "in_queue", "completed"]
    .map(st => myJobs.find(j => j.state === st))
    .filter(Boolean);
  const issueFrequency = {};
  myJobs.forEach(job => {
    (Array.isArray(job.issues) ? job.issues : []).forEach(issue => {
      const code = typeof issue === "string" ? issue : issue?.code;
      if (!code) return;
      issueFrequency[code] = (issueFrequency[code] || 0) + 1;
    });
  });
  const starterIssueCodes = ({
    Y6: ["GENERAL_INCOMPLETE", "LC_PIXEL_LAYER_FOUND", "LC_OPEN_PATHS"],
    Y7: ["GENERAL_INCOMPLETE", "LC_PIXEL_LAYER_FOUND", "P3_MISSING_DIMENSIONS"],
    Y8: ["LC_PIXEL_LAYER_FOUND", "LC_TEXT_NOT_CURVES", "P3_MISSING_DIMENSIONS"],
    Y9: ["LC_PIXEL_LAYER_FOUND", "LC_KERF_NOT_ACCOUNTED", "LC_SIZE_OVER_YEAR_LIMIT", "P3_MISSING_DIMENSIONS"],
    Y10: ["LC_KERF_NOT_ACCOUNTED", "LC_TEXT_NOT_CURVES", "P3_NON_MANIFOLD", "P3_THIN_WALLS"],
    Y11: ["LC_KERF_NOT_ACCOUNTED", "LC_TEXT_NOT_CURVES", "P3_NON_MANIFOLD", "P3_EXCEEDS_SIZE"],
    Y12: ["LC_KERF_NOT_ACCOUNTED", "LC_TEXT_NOT_CURVES", "P3_THIN_WALLS", "P3_EXCEEDS_SIZE"],
  })[year] || ["GENERAL_INCOMPLETE", "LC_PIXEL_LAYER_FOUND", "P3_MISSING_DIMENSIONS"];
  const focusIssueCodes = Array.from(new Set([
    ...needsFix.flatMap(job => (Array.isArray(job.issues) ? job.issues : [])
      .map(issue => typeof issue === "string" ? issue : issue?.code)
      .filter(Boolean)),
    ...Object.keys(issueFrequency),
    ...starterIssueCodes,
  ])).slice(0, 4);
  const learningFocuses = focusIssueCodes.map(code => {
    const issue = ISSUE_CODES[code];
    if (!issue) return null;
    return {
      code,
      title: issue.learnLink || issue.title,
      summary: issue.short,
      explanation: issue.aiContext,
      prompt: `Help me understand ${issue.learnLink || issue.title} for ${year} DT work.`,
      seenCount: issueFrequency[code] || 0,
      exampleJob: myJobs.find(job =>
        (Array.isArray(job.issues) ? job.issues : []).some(issueCode => (typeof issueCode === "string" ? issueCode : issueCode?.code) === code)
      ) || null,
    };
  }).filter(Boolean);
  const conceptCount = new Set(
    Object.keys(issueFrequency).map(code => (ISSUE_CODES[code] || {}).learnLink || code)
  ).size;
  const revisionCount = myJobs.filter(job => Array.isArray(job.issues) && job.issues.length > 0).length;
  const learningProfile = (window.deriveStudentLearningProfile && window.deriveStudentLearningProfile(myJobs, year)) || {
    dimensions: [],
    masteryMap: [],
    featuredConcepts: [],
    conceptExplorer: [],
    studyPathways: [],
    commonMistakes: [],
    onboardingMissions: [],
    evidenceLedger: [],
    currentFocus: null,
    recommendedFocus: null,
    repeatedFamily: null,
    latestReflection: null,
    latestReflectionEvidence: null,
    reflectionCount: 0,
    conceptCoverageCount: 0,
    progressNote: "These signals appear once you have submission and revision history.",
  };
  const laserCoach = window.derivePreSubmissionCoach_
    ? window.derivePreSubmissionCoach_(year, "laser_gcc_spirit", "dt")
    : { checks: [], commonMistakes: [] };
  const printCoach = window.derivePreSubmissionCoach_
    ? window.derivePreSubmissionCoach_(year, "printer_k2", "dt")
    : { checks: [], commonMistakes: [] };
  const [explorerGroup, setExplorerGroup] = React.useState("all");
  const [showEvidenceLedger, setShowEvidenceLedger] = React.useState(false);
  const [showExplorer, setShowExplorer] = React.useState(false);
  const [showAllMastery, setShowAllMastery] = React.useState(false);
  const [showMistakeGallery, setShowMistakeGallery] = React.useState(false);
  const [showProgressDetails, setShowProgressDetails] = React.useState(false);
  const [showDeepStudy, setShowDeepStudy] = React.useState(false);
  const [showCoachPrep, setShowCoachPrep] = React.useState(false);
  const [showSupportRoutes, setShowSupportRoutes] = React.useState(false);
  const [activeJourneyLane, setActiveJourneyLane] = React.useState(() => (
    needsFix.length > 0 ? "mistakes" : active.length > 0 ? "check" : "study"
  ));
  const [activeProgressPanel, setActiveProgressPanel] = React.useState("focus");
  const startRef = React.useRef(null);
  const studioRef = React.useRef(null);
  const mistakesRef = React.useRef(null);
  const submissionPrepRef = React.useRef(null);
  const progressRef = React.useRef(null);
  const currentLearningFocus = learningProfile.currentFocus;
  const recommendedFocus = learningProfile.recommendedFocus;
  const featuredConcepts = (learningProfile.featuredConcepts || []).map(concept => ({
    ...concept,
    exampleJob: myJobs.find(job =>
      (Array.isArray(job.issues) ? job.issues : []).some(issue => {
        const code = typeof issue === "string" ? issue : issue?.code;
        return (concept.relatedIssueCodes || []).includes(code);
      })
    ) || null,
  }));
  const latestReflection = learningProfile.latestReflection;
  const latestReflectionEvidence = learningProfile.latestReflectionEvidence;
  const studyPathways = learningProfile.studyPathways || [];
  const commonMistakes = (learningProfile.commonMistakes || learningFocuses).map(item => ({
    ...item,
    exampleJob: myJobs.find(job =>
      (Array.isArray(job.issues) ? job.issues : []).some(issue => {
        const code = typeof issue === "string" ? issue : issue?.code;
        return code === item.code;
      })
    ) || null,
  }));
  const onboardingMissions = learningProfile.onboardingMissions || [];
  const conceptExplorer = (learningProfile.conceptExplorer || []).map(group => ({
    ...group,
    concepts: (group.concepts || []).map(concept => ({
      ...concept,
      exampleJob: myJobs.find(job =>
        (Array.isArray(job.issues) ? job.issues : []).some(issue => {
          const code = typeof issue === "string" ? issue : issue?.code;
          return (concept.relatedIssueCodes || []).includes(code);
        })
      ) || null,
    })),
  }));
  const evidenceLedger = learningProfile.evidenceLedger || [];
  const [selectedPathwayId, setSelectedPathwayId] = React.useState(() => (learningProfile.studyPathways || [])[0]?.id || null);
  const explorerGroupOptions = [{ key: "all", title: "All concepts" }, ...conceptExplorer.map(group => ({ key: group.key, title: group.title }))];
  const visibleExplorerGroups = explorerGroup === "all"
    ? conceptExplorer
    : conceptExplorer.filter(group => group.key === explorerGroup);
  const activePathway = studyPathways.find(pathway => pathway.id === selectedPathwayId) || studyPathways[0] || null;
  const visibleMasteryConcepts = showAllMastery ? featuredConcepts : featuredConcepts.slice(0, compact ? 3 : 4);
  const spotlightMission = onboardingMissions[0] || null;
  const spotlightMistake = commonMistakes[0] || null;
  const spotlightConcept = currentLearningFocus || recommendedFocus || featuredConcepts[0] || null;
  const learningSnapshot = [
    { label: "Concepts mapped", value: learningProfile.conceptCoverageCount > 0 ? `${learningProfile.conceptCoverageCount} with real workflow evidence` : (conceptCount > 0 ? `${conceptCount} from your own submissions` : `Starter concepts ready for ${year}`) },
    { label: "Revision loops", value: revisionCount > 0 ? `${revisionCount} coaching cycle${revisionCount === 1 ? "" : "s"}` : "No revision history yet" },
    { label: "Reflection notes", value: learningProfile.reflectionCount > 0 ? `${learningProfile.reflectionCount} saved reflection${learningProfile.reflectionCount === 1 ? "" : "s"}` : "No saved revision reflection yet" },
    { label: `${year} file types`, value: rules.files_ok.join(", ") },
    { label: "Size caps", value: `Laser ${rules.laser_max} · Print ${rules.print_max}` },
  ];
  const heroSnapshot = learningSnapshot.slice(0, 4);
  const scrollToRef = React.useCallback((ref) => {
    if (!ref?.current) return;
    ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  const openPathway = React.useCallback((pathwayId, revealExplorer = false) => {
    setActiveJourneyLane("study");
    if (pathwayId) setSelectedPathwayId(pathwayId);
    setShowDeepStudy(true);
    if (revealExplorer) setShowExplorer(true);
    requestAnimationFrame(() => scrollToRef(studioRef));
  }, [scrollToRef]);
  const foundationsPath = studyPathways.find(pathway => pathway.id === "dt_foundations") || studyPathways[0] || null;
  const camPath = studyPathways.find(pathway => pathway.id === "cam_and_fabrication") || foundationsPath || null;
  const laserPath = studyPathways.find(pathway => pathway.id === "laser_cutting_essentials") || studyPathways.find(pathway => pathway.machineFamily === "laser") || null;
  const printPath = studyPathways.find(pathway => pathway.id === "print_essentials") || studyPathways.find(pathway => pathway.machineFamily === "print") || null;
  const drawingPath = studyPathways.find(pathway => pathway.id === "drawing_and_representation") || null;
  const revisionPath = studyPathways.find(pathway => pathway.id === "common_mistakes_and_revision") || studyPathways.find(pathway => /revision/i.test(pathway.title)) || null;
  const quickStartCards = [
    needsFix[0]
        ? {
            key: "revision",
            eyebrow: "Start here",
            title: "Finish one revision loop",
          body: `Open ${needsFix[0].title} and work through the issue cards one at a time. The goal is to learn the workshop idea behind the return, not to rush the re-upload.`,
          points: [
            "Open the first issue card.",
            "Fix only one workshop problem at a time.",
            "Save a short reflection before you upload again.",
          ],
          actionLabel: "Open revision clinic",
          onAction: () => onOpenJob(needsFix[0].id),
          tone: "warn",
        }
      : myJobs.length === 0
        ? {
            key: "mission",
            eyebrow: "Start here",
            title: "Take one low-pressure mission",
          body: "Begin with one short DT idea before you upload anything. This is the calmest way into CAD, CAM, and machine literacy.",
          points: [
            "Start with one mission, not the whole studio.",
            "Use the guide when a term or rule feels unclear.",
            "Submit only after the idea makes sense to you.",
          ],
          actionLabel: spotlightMission ? "Start first mission" : "Study one concept",
          onAction: spotlightMission ? () => onOpenAsk(spotlightMission.prompt) : () => openPathway(foundationsPath?.id || camPath?.id),
          tone: "accent",
        }
        : {
            key: "workflow",
            eyebrow: "Start here",
            title: "Check your next live workflow step",
          body: active[0]
              ? `You already have ${active.length} live fabrication attempt${active.length === 1 ? "" : "s"}. Open the current one, then use the studio to learn the next concept before you submit again.`
              : "You are between submissions right now. Use the studio to strengthen one concept before your next workshop attempt.",
          points: active[0]
            ? [
                "See what stage your current job is in.",
                "Learn one concept while staff handle the workflow.",
                "Use the next upload to show the improvement.",
              ]
            : [
                "Pick one concept to strengthen.",
                "Review one common mistake before you submit.",
                "Open deeper study only if you want more detail.",
              ],
          actionLabel: active[0] ? "View current workflow" : "Study one concept",
          onAction: active[0] ? () => onOpenJob(active[0].id) : () => openPathway(foundationsPath?.id || camPath?.id),
          tone: "ink",
        },
    spotlightConcept
      ? {
          key: "concept",
          eyebrow: "Learn next",
          title: spotlightConcept.title,
          body: spotlightConcept.nextStudyStep || spotlightConcept.whyItMatters || spotlightConcept.summary,
          actionLabel: "Study this next",
          onAction: () => onOpenAsk(`Teach me ${spotlightConcept.title} for ${year} DT work. ${spotlightConcept.nextStudyStep || spotlightConcept.selfCheck || ""}`),
          tone: "soft",
        }
      : null,
    spotlightMistake
      ? {
          key: "mistake",
          eyebrow: "Prevent next",
          title: spotlightMistake.title,
          body: spotlightMistake.summary,
          points: [
            spotlightMistake.whyItMatters,
            (spotlightMistake.relatedChecks || []).slice(0, 1)[0],
          ].filter(Boolean),
          actionLabel: "See why this happens",
          onAction: () => onOpenAsk(spotlightMistake.askPrompt),
          tone: "plain",
        }
      : null,
  ].filter(Boolean);
  const primaryQuickStart = quickStartCards[0] || null;
  const secondaryQuickStarts = quickStartCards.slice(1, 3);
  const visibleMistakes = showMistakeGallery
    ? commonMistakes.slice(0, compact ? 4 : 6)
    : commonMistakes.slice(0, compact ? 1 : 2);
  const compactDimensions = (learningProfile.dimensions || []).slice(0, compact ? 2 : 3);
  const previewPathways = showDeepStudy ? studyPathways : studyPathways.slice(0, compact ? 1 : 2);
  const startHereCards = [
    {
      id: "foundations",
      icon: foundationsPath?.icon || "book",
      lane: "project",
      eyebrow: "Design communication",
      title: "Learn DT foundations",
      body: "Start with design communication, file readiness, and the difference between CAD thinking and machine-ready work.",
      points: foundationsPath?.whatYouWillLearn?.slice(0, 2) || [
        "Learn how another person reads your DT file.",
        "Understand why dimensions, views, and file format choices matter.",
      ],
      actionLabel: "Start with foundations",
      onAction: () => openPathway(foundationsPath?.id || camPath?.id),
    },
    {
      id: "laser",
      icon: laserPath?.icon || "laser",
      lane: "project",
      eyebrow: "Laser pathway",
      title: "Learn laser cutting",
      body: "Practise vector logic, cut vs engrave choices, and laser-specific file hygiene before you upload.",
      points: laserPath?.whatYouWillLearn?.slice(0, 2) || [
        "Check vector paths, curves, and kerf.",
        "Learn why the screen preview can still hide a workshop problem.",
      ],
      actionLabel: "Open laser pathway",
      onAction: () => openPathway(laserPath?.id),
    },
    {
      id: "print",
      icon: printPath?.icon || "printer",
      lane: "project",
      eyebrow: "3D print pathway",
      title: "Learn 3D printing",
      body: "Study printability, scale proof, supports, and wall thickness before you trust the model on screen.",
      points: printPath?.whatYouWillLearn?.slice(0, 2) || [
        "Learn what makes a model printable, not just visible.",
        "Check scale and structure before machine time is wasted.",
      ],
      actionLabel: "Open print pathway",
      onAction: () => openPathway(printPath?.id),
    },
    {
      id: "coach",
      icon: "check",
      lane: "support",
      eyebrow: "Submission support",
      title: "Check before submission",
      body: "Run a guided mini-check before you upload, so the workshop catches fewer preventable issues later.",
      points: [
        laserCoach.checks?.[0]?.title,
        printCoach.checks?.[0]?.title,
      ].filter(Boolean),
      actionLabel: "Open pre-submit checks",
      onAction: () => {
        setActiveJourneyLane("check");
        setShowCoachPrep(true);
        requestAnimationFrame(() => scrollToRef(submissionPrepRef));
      },
    },
    {
      id: "revision",
      icon: "warn",
      lane: "support",
      eyebrow: "Revision support",
      title: "Fix and improve returned work",
      body: needsFix[0]
        ? "You already have a live coaching loop. Open it and work through one issue at a time."
        : "Study returned-work habits even before you get feedback, so revision feels like learning rather than punishment.",
      points: needsFix[0]
        ? [
            "Understand the issue before changing the file.",
            "Save one short reflection after the fix makes sense.",
          ]
        : revisionPath?.whatYouWillLearn?.slice(0, 2) || [
            "Turn common mistakes into a reusable self-check routine.",
            "Learn how reflection strengthens the next submission.",
          ],
      actionLabel: needsFix[0] ? "Start revision clinic" : "Study revision habits",
      onAction: needsFix[0] ? () => onOpenJob(needsFix[0].id) : () => openPathway(revisionPath?.id),
    },
    {
      id: "progress",
      icon: "history",
      lane: "support",
      eyebrow: "Learning evidence",
      title: "Track your learning progress",
      body: "See which DT ideas are just surfacing, which ones you are practising, and which ones now show real evidence.",
      points: [
        "Progress is shown as honest evidence bands, not fake percentages.",
        "Open the deeper view only when you want the record behind the summary.",
      ],
      actionLabel: "View progress",
      onAction: () => {
        setActiveJourneyLane("progress");
        setActiveProgressPanel("focus");
        setShowProgressDetails(true);
        requestAnimationFrame(() => scrollToRef(progressRef));
      },
    },
  ];
  const primaryPathCards = startHereCards.filter(card => card.lane === "project");
  const supportPathCards = startHereCards.filter(card => card.lane === "support");
  const submissionPrepCards = [
    {
      key: "laser",
      label: "Laser self-check",
      title: "Check paths, stroke logic, and kerf before you upload.",
      body: "A laser file can look finished on screen and still fail because the machine reads geometry, not appearance.",
      coach: laserCoach,
      openPrompt: laserCoach.checks?.[0]?.prompt || "Walk me through a laser-ready file checklist.",
      openSubmission: onNewSubmission,
    },
    {
      key: "print",
      label: "3D print self-check",
      title: "Check printability, scale proof, and material realism before you upload.",
      body: "A printable model has to survive slicing, support removal, and real handling, not just look correct in CAD.",
      coach: printCoach,
      openPrompt: printCoach.checks?.[0]?.prompt || "Walk me through a 3D printability self-check.",
      openSubmission: onNewSubmission,
    },
  ];
  const heroPoints = myJobs.length === 0
    ? [
        "Learn one DT idea before you upload anything.",
        "Use guided checks to avoid common workshop mistakes.",
        "Keep progress low-pressure and evidence-based.",
      ]
    : needsFix.length > 0
      ? [
          "Open the revision clinic and fix one issue at a time.",
          "Save a short reflection after you understand the change.",
          "Use the studio to prevent the same mistake next time.",
        ]
      : active.length > 0
        ? [
            "Check the current workflow so you know what is happening now.",
            "Use the studio to learn the next concept while staff review the file.",
            "Keep your next upload calmer by practising one idea at a time.",
          ]
        : [
            "Choose one concept to strengthen before your next workshop attempt.",
            "Review one common mistake before it becomes a return slip.",
            "Open deeper study only when you want more detail.",
          ];
  const progressBullets = [
    learningProfile.progressNote,
    currentLearningFocus
      ? `Current focus: ${currentLearningFocus.title}`
      : "No active revision blocker is dominating right now.",
    recommendedFocus
      ? `Next likely review target: ${recommendedFocus.title}`
      : "The next focus will appear once enough real evidence exists.",
  ].filter(Boolean);
  const journeyLaneCards = [
    {
      key: "study",
      eyebrow: "Learn now",
      title: "Open one pathway",
      body: "See one DT pathway at a time, with chapters and deeper concept notes only when you choose to open them.",
      meta: activePathway?.title || "Study studio",
      icon: "book",
    },
    {
      key: "mistakes",
      eyebrow: needsFix.length > 0 ? "Fix returned work" : "Prevent next mistake",
      title: needsFix.length > 0 ? "Use the repair gallery" : "Review one common mistake",
      body: needsFix.length > 0
        ? "Study one returned-work idea at a time so revision feels like coaching, not punishment."
        : "Use the mistake gallery as a low-pressure DT lesson before the workshop has to send work back.",
      meta: needsFix.length > 0 ? `${needsFix.length} open revision loop${needsFix.length === 1 ? "" : "s"}` : `${commonMistakes.length} mistake card${commonMistakes.length === 1 ? "" : "s"}`,
      icon: "warn",
    },
    {
      key: "check",
      eyebrow: "Prepare calmly",
      title: "Run one pre-submit check",
      body: "Use the coach like a checkpoint: understand what the machine reads, then upload only when the reasoning feels clear.",
      meta: "Machine-aware self-checks",
      icon: "check",
    },
    {
      key: "progress",
      eyebrow: "Look back lightly",
      title: "See progress as a journey",
      body: "Start with the short summary, then open the record behind it only if you want more detail.",
      meta: `${compactDimensions.length} summary card${compactDimensions.length === 1 ? "" : "s"}`,
      icon: "history",
    },
  ];
  const progressPanelOptions = [
    { value: "focus", label: "What now", icon: "sparkles" },
    { value: "map", label: "Map", icon: "book" },
    { value: "evidence", label: "Evidence", icon: "history" },
    { value: "history", label: "History", icon: "eye" },
  ];
  const journeySteps = [
    {
      label: "Understand",
      body: myJobs.length === 0
        ? "Start with the DT idea before you start worrying about upload rules."
        : (spotlightConcept?.title || "Choose one concept to strengthen"),
      active: !myJobs.length && !needsFix.length && !active.length,
    },
    {
      label: "Check",
      body: "Run one calm self-check so the machine logic makes sense before review starts.",
      active: !needsFix.length && showCoachPrep,
    },
    {
      label: "Submit",
      body: active.length > 0
        ? `${active.length} live workflow step${active.length === 1 ? "" : "s"} in motion.`
        : "Upload only when the reasoning feels clear in your own words.",
      active: active.length > 0 && needsFix.length === 0,
    },
    {
      label: "Improve",
      body: needsFix.length > 0
        ? `${needsFix.length} revision loop${needsFix.length === 1 ? "" : "s"} open right now.`
        : "Turn common mistakes into reusable workshop habits.",
      active: needsFix.length > 0,
    },
    {
      label: "Reflect",
      body: latestReflection
        ? `Latest note: ${latestReflection.conceptLearned || latestReflection.whatChanged || "Reflection saved."}`
        : "Save what changed so the next submission starts stronger.",
      active: !needsFix.length && !!latestReflection,
    },
  ];

  React.useEffect(() => {
    if (studyPathways.length === 0) return;
    if (!selectedPathwayId || !studyPathways.some((pathway) => pathway.id === selectedPathwayId)) {
      setSelectedPathwayId(studyPathways[0].id);
    }
  }, [selectedPathwayId, studyPathways]);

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
            {isDemoStudent ? "DT learning studio · demo walkthrough" : `DT learning studio · ${year}`}
          </div>
          <h1 style={{ fontSize: 36, margin: 0, letterSpacing: -0.9, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
            {myJobs.length === 0 ? "Start with the concept, not the upload" : `Hi ${displayName} — keep building your DT judgement`}
          </h1>
          <div style={{ fontSize: 15.5, color: "var(--ink-600)", marginTop: 10, maxWidth: 700, lineHeight: 1.6 }}>
            {myJobs.length === 0
              ? "Use this learning studio to understand fabrication-ready files, practise workshop habits, and get guided feedback when you submit real DT work."
              : needsFix.length > 0
                ? `You currently have ${needsFix.length} revision loop${needsFix.length === 1 ? "" : "s"} open. Treat them as guided practice rounds: the point is to understand what the workshop is asking you to improve.`
                : active.length > 0
                  ? `You have ${active.length} active fabrication attempt${active.length === 1 ? "" : "s"} moving through review and production. While staff handle the workflow, use this space to understand why a file is ready and what to practise next.`
                  : `You are caught up right now. Use this space to choose the next DT concept to strengthen before your next workshop attempt.`}
          </div>
          <div style={{ marginTop: 12, maxWidth: 720 }}>
            <BulletList items={heroPoints} />
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            {needsFix[0] ? (
              <Button variant="primary" icon="warn" size="lg" onClick={() => onOpenJob(needsFix[0].id)}>
                Continue revision clinic
              </Button>
            ) : (
              <Button variant="primary" icon="sparkles" size="lg" onClick={() => onOpenAsk(`Help me choose the next DT fabrication skill to practise for ${year}.`)}>
                Ask learning guide
              </Button>
            )}
            <Button variant="default" icon="plus" size="lg" onClick={onNewSubmission}>
              Share a fabrication attempt
            </Button>
            {!needsFix[0] && sampleJourneyJobs[0] && isDemoStudent && (
              <Button variant="ghost" icon="eye" size="lg" onClick={() => onOpenJob(sampleJourneyJobs[0].id)}>
                View sample learning walkthrough
              </Button>
            )}
              <Button variant="ghost" icon="book" size="lg" onClick={() => openPathway(foundationsPath?.id || camPath?.id)}>
                Study one concept
              </Button>
            {needsFix[0] && (
              <Button variant="ghost" icon="sparkles" size="lg" onClick={() => onOpenAsk(`Help me understand the feedback on ${needsFix[0].title}.`)}>
                Ask about this feedback
              </Button>
            )}
          </div>
        </Card>

        <StudioJourneyCard
          steps={journeySteps}
          snapshot={heroSnapshot}
          nextStep={primaryQuickStart}
          boundedNote="Teachers and technicians still decide what gets approved, queued, and produced."
        />
      </div>

      <AIExplainer label="how support stays bounded" style={{ marginBottom: 28 }}>
        <BulletList
          items={[
            "AI here explains DT terms, machine rules, and revision steps in student-friendly language.",
            "It helps you learn before and after submission, but it does not approve, reject, queue, or grade work.",
            "Teachers and technicians still make every real workshop decision.",
          ]}
        />
      </AIExplainer>

      <div ref={startRef} style={{ marginBottom: 30 }}>
        <SectionLead
          step="1"
          title="Start here"
          intro="Start with the calmest possible entry. Learn one idea first, then open deeper detail only when you need it."
        />
        <Card padding={18} style={{ background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
          <div className="small-caps" style={{ marginBottom: 8 }}>Choose a pathway, not a dashboard mode</div>
          <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14 }}>
            Pick the kind of project you are making first. Support routes stay tucked away until you need them, so the page does not shout everything at once.
          </div>
          <div className="dt-studio-path-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 14,
          }}>
            {primaryPathCards.map(card => (
              <StartPathCard key={card.id} card={card} />
            ))}
          </div>
          <div style={{ marginTop: 14 }}>
            <Button
              size="sm"
              variant="ghost"
              icon={showSupportRoutes ? "chevron-down" : "chevron-right"}
              onClick={() => setShowSupportRoutes(!showSupportRoutes)}
            >
              {showSupportRoutes ? "Hide support routes" : "Open support routes"}
            </Button>
          </div>
          {showSupportRoutes && (
            <div style={{ marginTop: 14 }}>
              <div className="small-caps" style={{ marginBottom: 8 }}>Support routes</div>
              <div className="dt-studio-support-grid" style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 12,
              }}>
                {supportPathCards.map(card => (
                  <SecondaryActionCard key={card.id} card={card} />
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      <div style={{ marginBottom: 30 }}>
        <SectionLead
          step="2"
          title="My next step"
          intro="This block narrows the page down to the single most helpful move right now, plus one or two optional follow-ups."
        />
        {primaryQuickStart && (
          <div style={{ marginBottom: 16 }}>
            <TodayActionCard card={primaryQuickStart} />
          </div>
        )}
        {secondaryQuickStarts.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div className="small-caps" style={{ marginBottom: 10 }}>Only if useful right now</div>
            <div className="dt-studio-support-grid" style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
            }}>
              {secondaryQuickStarts.map(card => (
                <SecondaryActionCard key={card.key} card={card} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ marginBottom: 24 }}>
        <SectionLead
          step="3"
          title="Guided journey"
          intro="Open only one lane at a time. The rest stays quiet until you want a deeper study, checking, or progress record."
        />
        <div className="dt-learning-progress-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
        }}>
          {journeyLaneCards.map(card => (
            <JourneyLaneCard
              key={card.key}
              card={card}
              active={activeJourneyLane === card.key}
              onClick={() => {
                setActiveJourneyLane(card.key);
                requestAnimationFrame(() => scrollToRef({
                  study: studioRef,
                  mistakes: mistakesRef,
                  check: submissionPrepRef,
                  progress: progressRef,
                }[card.key]));
              }}
            />
          ))}
        </div>
      </div>

      {activeJourneyLane === "study" && (
      <div ref={studioRef} style={{ marginBottom: 30 }}>
        <SectionLead
          step="3A"
          title="Study studio"
          intro="Study one pathway at a time. Each pathway is organised as short DT chapters so you can learn the idea, why it matters, and how to check it yourself."
          action={(
            <Button size="sm" variant="ghost" onClick={() => setShowDeepStudy(!showDeepStudy)}>
              {showDeepStudy ? "Show fewer pathways" : "Open full studio"}
            </Button>
          )}
        />
        <div className="dt-student-guide-grid" style={{
          display: "grid",
          gridTemplateColumns: "1.05fr 0.95fr",
          gap: 24,
          marginBottom: 18,
        }}>
          <TodayFocusCard
            label="What to learn now"
            title={(currentLearningFocus || recommendedFocus)?.title || "Choose one DT pathway to open"}
            body={(currentLearningFocus || recommendedFocus)?.whyItMatters || "If nothing is actively blocking a submission, start with one pathway and one chapter instead of browsing everything at once."}
            meta={(currentLearningFocus || recommendedFocus)?.machineContext?.label || "Workshop practice"}
            tags={(currentLearningFocus || recommendedFocus)?.dtTerms || []}
            points={[
              (currentLearningFocus || recommendedFocus)?.nextStudyStep,
              (currentLearningFocus || recommendedFocus)?.selfCheck,
              (currentLearningFocus || recommendedFocus)?.whatGoodLooksLike,
            ].filter(Boolean).slice(0, 3)}
            actionLabel={currentLearningFocus ? "Ask about this focus" : "Get a starting point"}
            onAction={() => onOpenAsk(
              currentLearningFocus
                ? `Help me understand ${currentLearningFocus.title} for ${year} DT work. ${currentLearningFocus.nextStudyStep}`
                : `Give me one good DT starting point for ${year}.`
            )}
          />
          {activePathway ? (
            <StudyPathwayFocusCard
              pathway={activePathway}
              onAsk={() => onOpenAsk(activePathway.askPrompt)}
              onOpenStudio={() => openPathway(activePathway?.id || foundationsPath?.id || camPath?.id)}
            />
          ) : spotlightMission ? (
            <OnboardingMissionCard
              mission={spotlightMission}
              onAsk={() => onOpenAsk(spotlightMission.prompt)}
            />
          ) : (
            <Card padding={20}>
              <div className="small-caps" style={{ marginBottom: 8 }}>Pathway next</div>
              <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>Open one study chapter</div>
              <BulletList
                items={[
                  "Choose one pathway instead of browsing the whole concept library.",
                  "Follow its chapters in order.",
                  "Open deeper concept notes only when you need them.",
                ]}
              />
            </Card>
          )}
        </div>

        {previewPathways.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <div className="small-caps" style={{ marginBottom: 10 }}>Pathways in the studio</div>
            <div className="dt-learning-progress-grid" style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}>
              {previewPathways.map(pathway => (
                <StudyPathwayCard
                  key={pathway.id}
                  pathway={pathway}
                  onAsk={() => {
                    setSelectedPathwayId(pathway.id);
                    onOpenAsk(pathway.askPrompt);
                  }}
                  active={pathway.id === activePathway?.id}
                  onSelect={() => setSelectedPathwayId(pathway.id)}
                />
              ))}
            </div>
          </div>
        )}

        {onboardingMissions.length > 0 && (
          <details style={{
            marginBottom: 18,
            border: "1px solid var(--ink-150)",
            borderRadius: "var(--radius-lg)",
            background: "var(--ink-0)",
            overflow: "hidden",
          }}>
            <summary style={{
              cursor: "pointer",
              padding: "14px 18px",
              fontSize: 13.5,
              fontWeight: 600,
              color: "var(--ink-800)",
              background: "var(--ink-50)",
            }}>
              Need a smaller mission first?
            </summary>
            <div style={{ padding: 18 }}>
              <div className="dt-learning-progress-grid" style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: 14,
              }}>
                {onboardingMissions.slice(0, compact ? 2 : 3).map(mission => (
                  <OnboardingMissionCard
                    key={mission.id}
                    mission={mission}
                    onAsk={() => onOpenAsk(mission.prompt)}
                  />
                ))}
              </div>
            </div>
          </details>
        )}

        {conceptExplorer.length > 0 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
              <div className="small-caps">Concept library</div>
              <Button
                size="sm"
                variant="ghost"
                icon={showExplorer ? "chevron-down" : "chevron-right"}
                onClick={() => setShowExplorer(!showExplorer)}
              >
                {showExplorer ? "Hide concept library" : "Open concept library"}
              </Button>
            </div>
            {showExplorer && (
              <>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                  {explorerGroupOptions.map(option => (
                    <button
                      key={option.key}
                      onClick={() => setExplorerGroup(option.key)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: "1px solid var(--ink-200)",
                        background: explorerGroup === option.key ? "var(--ink-900)" : "var(--ink-0)",
                        color: explorerGroup === option.key ? "#fff" : "var(--ink-700)",
                        fontSize: 11.5,
                        fontFamily: "var(--font-mono)",
                        cursor: "pointer",
                      }}
                    >
                      {option.title}
                    </button>
                  ))}
                </div>
                <div style={{ display: "grid", gap: 18 }}>
                  {visibleExplorerGroups.map(group => (
                    <div key={group.key}>
                      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
                        <div>
                          <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>{group.title}</div>
                          <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>{group.body}</div>
                        </div>
                        <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{group.concepts.length} concept{group.concepts.length === 1 ? "" : "s"}</div>
                      </div>
                      <div className="dt-learning-focus-grid" style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                        gap: 14,
                      }}>
                        {group.concepts.map(concept => (
                          <ConceptExplorerCard
                            key={`explorer-${concept.id}`}
                            concept={concept}
                            onAsk={() => onOpenAsk(`Teach me ${concept.title}. Start with ${concept.selfCheck}`)}
                            onOpenJob={concept.exampleJob ? () => onOpenJob(concept.exampleJob.id) : null}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      )}

      {activeJourneyLane === "mistakes" && (
      <div ref={mistakesRef} style={{ marginBottom: 30 }}>
        <SectionLead
          step="3B"
          title="Common mistakes gallery"
          intro="Use these as mini DT lessons. Each one shows what students often do, why it fails, which concept sits behind it, and how to catch it earlier next time."
          action={commonMistakes.length > visibleMistakes.length ? (
            <Button size="sm" variant="ghost" onClick={() => setShowMistakeGallery(!showMistakeGallery)}>
              {showMistakeGallery ? "Show fewer" : "Show more"}
            </Button>
          ) : null}
        />
        {visibleMistakes.length > 0 ? (
          <div className="dt-learning-focus-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 14,
          }}>
            {visibleMistakes.map(item => (
              <MistakeGalleryCard
                key={item.code}
                item={item}
                onAsk={() => onOpenAsk(item.askPrompt)}
                onOpenJob={item.exampleJob ? () => onOpenJob(item.exampleJob.id) : null}
              />
            ))}
          </div>
        ) : (
          <Card padding={18}>
            <div className="small-caps" style={{ marginBottom: 8 }}>Mistake prevention</div>
            <BulletList
              items={[
                "A mistake-prevention gallery appears once the system has enough machine and issue evidence.",
                "Until then, start with one study pathway and one pre-submit coach check.",
              ]}
            />
          </Card>
        )}
      </div>

      )}

      {activeJourneyLane === "check" && (
      <div ref={submissionPrepRef} style={{ marginBottom: 30 }}>
        <SectionLead
          step="3C"
          title="Check before submission"
          intro="Submission is a checkpoint after learning, not the start of the learning journey. Open one self-check first, then upload when the reasoning makes sense to you."
          action={(
            <Button size="sm" variant="default" icon="plus" onClick={onNewSubmission}>
              Open submission form
            </Button>
          )}
        />
        <div className="dt-learning-progress-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 14,
          marginBottom: 14,
        }}>
          {submissionPrepCards.map(card => (
            <SubmissionCoachPreviewCard
              key={card.key}
              card={card}
              expanded={showCoachPrep}
              onAsk={() => onOpenAsk(card.openPrompt)}
              onSubmit={card.openSubmission}
            />
          ))}
        </div>
        <Card padding={18} style={{ background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
          <div className="small-caps" style={{ marginBottom: 8 }}>What the technician is looking for</div>
          <BulletList
            items={[
              "A file the machine can actually read, not only a nice-looking screen preview.",
              "Clear evidence of scale, material choice, and intended process.",
              "Signs that you have already checked the common failure points for that workflow.",
            ]}
          />
        </Card>
      </div>

      )}

      {activeJourneyLane === "progress" && (
      <div ref={progressRef}>
      <SectionLead
        step="3D"
        title="My learning progress"
        intro="Start with the summary. Open the deeper evidence view only when you want to inspect the record behind the progress labels."
        action={(
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setShowProgressDetails(!showProgressDetails);
              if (!showProgressDetails) setActiveProgressPanel("focus");
            }}
          >
            {showProgressDetails ? "Hide detailed progress" : "Open detailed progress"}
          </Button>
        )}
      />
      <div className="dt-learning-progress-grid" style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 14,
        marginBottom: 18,
      }}>
        {compactDimensions.map(dimension => (
          <ProgressPulseCard
            key={dimension.id}
            dimension={dimension}
            onAsk={() => onOpenAsk(`Help me strengthen ${dimension.label.toLowerCase()} for ${year} DT work. ${dimension.nextFocus}`)}
          />
        ))}
      </div>
      <Card padding={18} style={{ marginBottom: 24, background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
        <div className="small-caps" style={{ marginBottom: 8 }}>Progress summary</div>
        <BulletList items={progressBullets} />
      </Card>

      {showProgressDetails && (
        <>
          <div style={{ marginBottom: 18 }}>
            <Segmented
              value={activeProgressPanel}
              onChange={setActiveProgressPanel}
              size="sm"
              options={progressPanelOptions}
            />
          </div>

          {activeProgressPanel === "focus" && (
          <div className="dt-student-guide-grid" style={{
            display: "grid",
            gridTemplateColumns: "1.05fr 0.95fr",
            gap: 24,
            marginBottom: 28,
          }}>
            <TodayFocusCard
              label="Current learning focus"
              title={currentLearningFocus?.title || "No active revision blocker right now"}
              body={currentLearningFocus?.whyItMatters || "Use the study section below to choose the next concept before a workshop return has to surface it for you."}
              meta={currentLearningFocus?.machineContext?.label || "Workshop practice"}
              tags={currentLearningFocus?.dtTerms || []}
              points={[
                currentLearningFocus?.nextStudyStep,
                currentLearningFocus?.selfCheck,
                currentLearningFocus?.whatGoodLooksLike,
              ].filter(Boolean).slice(0, 3)}
              actionLabel={currentLearningFocus ? "Ask about this focus" : "Open deeper study"}
              onAction={() => currentLearningFocus
                ? onOpenAsk(`Help me understand ${currentLearningFocus.title} for ${year} DT work. ${currentLearningFocus.nextStudyStep}`)
                : openPathway(activePathway?.id || foundationsPath?.id || camPath?.id)}
            />
            <TodayFocusCard
              label="What to review next"
              title={recommendedFocus?.title || "Next focus will appear later"}
              body={recommendedFocus?.nextStudyStep || "Your next concept focus appears once the system has enough real evidence to infer it honestly."}
              meta={recommendedFocus?.machineContext?.label || "Workshop practice"}
              tags={recommendedFocus?.dtTerms || []}
              points={[
                recommendedFocus?.selfCheck,
                recommendedFocus?.whatGoodLooksLike,
              ].filter(Boolean).slice(0, 2)}
              actionLabel={recommendedFocus ? "Turn this into a study plan" : "Ask for a starting point"}
              onAction={() => recommendedFocus
                ? onOpenAsk(`What should I review next for ${recommendedFocus.title}?`)
                : onOpenAsk(`Give me one good DT starting point for ${year}.`)}
            />
          </div>
          )}

          {activeProgressPanel === "map" && (
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
              <div className="small-caps">Mastery map</div>
              {featuredConcepts.length > (compact ? 3 : 4) && (
                <Button size="sm" variant="ghost" onClick={() => setShowAllMastery(!showAllMastery)}>
                  {showAllMastery ? "Show fewer cards" : "Show more cards"}
                </Button>
              )}
            </div>
            <div className="dt-learning-progress-grid" style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 14,
            }}>
              {visibleMasteryConcepts.map(concept => (
                <MasteryConceptCard
                  key={concept.id}
                  concept={concept}
                  onAsk={() => onOpenAsk(`Help me understand ${concept.title}. ${concept.selfCheck}`)}
                  onOpenJob={concept.exampleJob ? () => onOpenJob(concept.exampleJob.id) : null}
                />
              ))}
            </div>
          </div>
          )}

          {activeProgressPanel === "evidence" && (
            <>
              {evidenceLedger.length > 0 && (
                <div style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
                    <div className="small-caps">Evidence ledger</div>
                    <Button size="sm" variant="ghost" onClick={() => setShowEvidenceLedger(!showEvidenceLedger)}>
                      {showEvidenceLedger ? "Hide ledger" : "Show ledger"}
                    </Button>
                  </div>
                  {showEvidenceLedger && (
                    <div className="dt-learning-progress-grid" style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: 14,
                    }}>
                      {evidenceLedger.map(entry => (
                        <EvidenceLedgerCard key={entry.label} entry={entry} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {latestReflection && (
                <div style={{ marginBottom: 28 }}>
                  <div className="small-caps" style={{ marginBottom: 10 }}>Latest saved reflection</div>
                  <ReflectionSummaryCard
                    reflection={latestReflection}
                    reflectionEvidence={latestReflectionEvidence}
                    onOpenJob={() => onOpenJob(latestReflection.jobId)}
                    onAsk={() => onOpenAsk(`Help me turn this reflection into a stronger DT self-check: ${latestReflection.nextTimeCheck}`)}
                  />
                </div>
              )}

              {!evidenceLedger.length && !latestReflection && (
                <Card padding={18} style={{ marginBottom: 28 }}>
                  <div className="small-caps" style={{ marginBottom: 8 }}>Evidence builds later</div>
                  <BulletList
                    items={[
                      "Evidence appears after real submissions, revision loops, and reflections exist.",
                      "For now, stay with one study pathway and one pre-submit check.",
                    ]}
                  />
                </Card>
              )}
            </>
          )}

          {activeProgressPanel === "history" && (
            <>
              {isDemoStudent && sampleJourneyJobs.length > 0 && (
                <div style={{ marginBottom: 28 }}>
                  <div className="small-caps" style={{ marginBottom: 12 }}>Demo learning journey</div>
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
                <Card padding={22} style={{ marginBottom: 28 }}>
                  <div className="small-caps" style={{ marginBottom: 8 }}>How a submission becomes learning</div>
                  <BulletList
                    items={[
                      "A technician reviews the file against workshop constraints.",
                      "If something is unclear, the job comes back with structured issue coaching.",
                      "Once approved, the job becomes real production evidence instead of only a digital file.",
                    ]}
                  />
                  <div className="dt-student-story-grid" style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 14,
                    marginTop: 16,
                  }}>
                    <OutcomeCard title="Submitted" body="Your file enters review with enough information for someone else to understand and make it." state="submitted" />
                    <OutcomeCard title="Needs fix" body="You get structured issue codes and plain-language coaching on what concept to strengthen next." state="needs_fix" />
                    <OutcomeCard title="In queue" body="Once approved, the file proves it is fabrication-ready and joins the real workshop production line." state="in_queue" />
                    <OutcomeCard title="Completed" body="The finished piece is evidence of what you now understand about process, scale, and readiness." state="completed" />
                  </div>
                </Card>
              ) : (
                <div className="dt-student-main-grid" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 24, marginBottom: 28 }}>
                  <div>
                    <div className="small-caps" style={{ marginBottom: 12 }}>Current workflow</div>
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
                    <div className="small-caps" style={{ marginBottom: 12 }}>Evidence of learning</div>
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
                          <AIExplainer label={`pattern in your ${myJobs.length} submission${myJobs.length !== 1 ? "s" : ""}`}>
                            <BulletList
                              items={[
                                `${info.title} has come up ${count} time${count !== 1 ? "s" : ""} in your submissions.`,
                                info.short,
                                "Use the guide to understand the concept before it appears again in a review.",
                              ]}
                            />
                            <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                              <Button size="sm" variant="ghost" onClick={() => onOpenAsk(`Help me understand ${info.learnLink || info.title}.`)}>Ask about this concept</Button>
                            </div>
                          </AIExplainer>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
      </div>
      )}
    </div>
  );
};

const MasteryConceptCard = ({ concept, onAsk, onOpenJob }) => {
  const tone = {
    revisit: { bg: "var(--s-needs-fix-bg)", fg: "var(--s-needs-fix)" },
    building: { bg: "var(--ink-100)", fg: "var(--ink-700)" },
    improving: { bg: "var(--accent-soft)", fg: "var(--accent-ink)" },
    strong: { bg: "oklch(95% 0.05 145)", fg: "oklch(42% 0.12 145)" },
    emerging: { bg: "oklch(96% 0.03 220)", fg: "oklch(45% 0.11 220)" },
    ready: { bg: "var(--ink-100)", fg: "var(--ink-500)" },
    hidden: { bg: "var(--ink-100)", fg: "var(--ink-500)" },
  }[concept.statusKey] || { bg: "var(--ink-100)", fg: "var(--ink-700)" };

  return (
    <Card padding={18}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
        <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{concept.groupTitle}</span>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <span style={{
            fontSize: 10.5,
            padding: "3px 8px",
            borderRadius: 999,
            background: tone.bg,
            color: tone.fg,
            fontFamily: "var(--font-mono)",
          }}>
            {concept.statusLabel}
          </span>
          <span style={{
            fontSize: 10.5,
            padding: "3px 8px",
            borderRadius: 999,
            background: "var(--ink-100)",
            color: "var(--ink-700)",
            fontFamily: "var(--font-mono)",
          }}>
            {concept.masteryBandLabel}
          </span>
        </div>
      </div>
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{concept.title}</div>
      <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 8 }}>
        {concept.exposureCount} exposure signal{concept.exposureCount === 1 ? "" : "s"} · {concept.demonstratedCount} demonstrated signal{concept.demonstratedCount === 1 ? "" : "s"}
        {concept.reflectionCount ? ` · ${concept.reflectionCount} reflection${concept.reflectionCount === 1 ? "" : "s"}` : ""}
      </div>
      <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>
        {concept.summary}
      </div>
      <div style={{
        padding: "10px 12px",
        borderRadius: 10,
        background: "var(--ink-50)",
        border: "1px solid var(--ink-150)",
        fontSize: 12.5,
        color: "var(--ink-700)",
        lineHeight: 1.55,
        marginBottom: 10,
      }}>
        {concept.evidenceSummary}
      </div>
      <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 10 }}>
        <strong>Evidence stage:</strong> {concept.evidenceStageLabel}
      </div>
      <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 10, lineHeight: 1.6 }}>
        {concept.firstSeenAt ? `first seen ${concept.firstSeenAt.slice(0, 10)}` : "first seen pending"}
        {concept.latestAppliedAt ? ` · latest applied ${concept.latestAppliedAt.slice(0, 10)}` : ""}
        {concept.repeatedStruggle ? " · repeated struggle still open" : ""}
      </div>
      {(concept.relatedTerms || []).length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {(concept.relatedTerms || []).slice(0, 4).map(term => (
            <span key={term} style={{
              fontSize: 10.5,
              padding: "3px 8px",
              borderRadius: 999,
              background: "var(--ink-100)",
              color: "var(--ink-700)",
              fontFamily: "var(--font-mono)",
            }}>
              {term}
            </span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
          Study this concept
        </Button>
        {onOpenJob && (
          <Button size="sm" variant="default" icon="eye" onClick={onOpenJob}>
            Open example
          </Button>
        )}
      </div>
    </Card>
  );
};

const ReflectionSummaryCard = ({ reflection, reflectionEvidence, onOpenJob, onAsk }) => (
  <Card padding={20} style={{ background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, marginBottom: 10, flexWrap: "wrap" }}>
      <div>
        <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>{reflection.jobTitle}</div>
        <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{reflection.jobId}{reflection.updated_at ? ` · saved ${reflection.updated_at.slice(0, 10)}` : ""}</div>
      </div>
      <span style={{
        fontSize: 10.5,
        padding: "3px 8px",
        borderRadius: 999,
        background: "var(--accent-soft)",
        color: "var(--accent-ink)",
        fontFamily: "var(--font-mono)",
      }}>
        Reflection evidence{reflectionEvidence?.qualityLabel ? ` · ${reflectionEvidence.qualityLabel}` : reflectionEvidence?.engagementLabel ? ` · ${reflectionEvidence.engagementLabel}` : ""}
      </span>
    </div>
    {reflectionEvidence?.summary && (
      <div style={{
        marginBottom: 12,
        padding: "10px 12px",
        borderRadius: 10,
        background: "var(--ink-50)",
        border: "1px solid var(--ink-150)",
        fontSize: 12.5,
        color: "var(--ink-700)",
        lineHeight: 1.55,
      }}>
        {reflectionEvidence.summary}
      </div>
    )}
    {reflectionEvidence?.qualitySummary && (
      <div style={{
        marginBottom: 12,
        padding: "10px 12px",
        borderRadius: 10,
        background: "var(--ink-0)",
        border: "1px solid var(--ink-150)",
        fontSize: 12.5,
        color: "var(--ink-700)",
        lineHeight: 1.55,
      }}>
        {reflectionEvidence.qualitySummary}
      </div>
    )}
    <div className="dt-student-guide-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
      <ReflectionField label="What changed" value={reflection.whatChanged} />
      <ReflectionField label="Concept learned" value={reflection.conceptLearned} />
      <ReflectionField label="Why it matters" value={reflection.whyItMatters} />
      <ReflectionField label="Next time check" value={reflection.nextTimeCheck} />
    </div>
    {reflection.vocabularyNowUnderstand && (
      <div style={{ marginTop: 12 }}>
        <div className="small-caps" style={{ marginBottom: 6 }}>Vocabulary now in use</div>
        <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.6 }}>{reflection.vocabularyNowUnderstand}</div>
      </div>
    )}
    <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button size="sm" variant="ghost" icon="eye" onClick={onOpenJob}>
        Re-open that revision
      </Button>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Turn this into a stronger self-check
      </Button>
    </div>
  </Card>
);

const ReflectionField = ({ label, value }) => (
  <div style={{
    padding: "12px 14px",
    borderRadius: 10,
    background: "var(--ink-0)",
    border: "1px solid var(--ink-150)",
  }}>
    <div className="small-caps" style={{ marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.6 }}>{value || "No note saved yet."}</div>
  </div>
);

const EvidenceLedgerCard = ({ entry }) => (
  <Card padding={18}>
    <div className="small-caps" style={{ marginBottom: 8 }}>{entry.label}</div>
    <div style={{ fontSize: 30, fontFamily: "var(--font-serif)", letterSpacing: -0.6, marginBottom: 6 }}>{entry.value}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>{entry.detail}</div>
  </Card>
);

const OnboardingMissionCard = ({ mission, onAsk }) => (
  <Card padding={18}>
    <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>Low-pressure mission</div>
    <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{mission.title}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 12 }}>{mission.body}</div>
    <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
      Start with the guide
    </Button>
  </Card>
);

const SectionLead = ({ step, title, intro, action }) => (
  <div style={{
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
    flexWrap: "wrap",
    marginBottom: 14,
  }}>
    <div style={{ maxWidth: 760 }}>
      <div className="small-caps" style={{ marginBottom: 6 }}>{step}. {title}</div>
      <div style={{ fontSize: 14, color: "var(--ink-600)", lineHeight: 1.6 }}>{intro}</div>
    </div>
    {action}
  </div>
);

const JourneyLaneCard = ({ card, active, onClick }) => (
  <Card
    padding={16}
    interactive
    onClick={onClick}
    style={{
      border: active ? "1px solid var(--ink-900)" : "var(--border)",
      background: active ? "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" : "var(--ink-0)",
    }}
  >
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <div>
        <div className="small-caps" style={{ marginBottom: 6, color: active ? "var(--accent-ink)" : "var(--ink-500)" }}>{card.eyebrow}</div>
        <div style={{ fontSize: 15.5, fontWeight: 600, lineHeight: 1.35 }}>{card.title}</div>
      </div>
      <div style={{
        width: 34,
        height: 34,
        borderRadius: 12,
        background: active ? "var(--ink-900)" : "var(--ink-100)",
        color: active ? "#fff" : "var(--ink-700)",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}>
        <Icon name={card.icon || "book"} size={16} />
      </div>
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>{card.body}</div>
    <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{card.meta}</div>
  </Card>
);

const BulletList = ({ items, color = "var(--ink-700)", fontSize = 13.5 }) => (
  <ul style={{ margin: 0, paddingLeft: 18, color, lineHeight: 1.6, fontSize, display: "grid", gap: 6 }}>
    {items.map(item => <li key={item}>{item}</li>)}
  </ul>
);

const StudioJourneyCard = ({ steps, snapshot, nextStep, boundedNote }) => (
  <Card padding={22} style={{ display: "flex", flexDirection: "column", gap: 16, justifyContent: "space-between" }}>
    <div>
      <div className="small-caps" style={{ marginBottom: 8 }}>Studio journey</div>
      <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>
        Read this top to bottom. The highlighted step is the one the studio is trying to help with right now.
      </div>
      <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
        {steps.map((step, index) => (
          <div key={step.label} style={{
            display: "grid",
            gridTemplateColumns: "30px 1fr",
            gap: 10,
            alignItems: "start",
            padding: "10px 12px",
            borderRadius: 12,
            background: step.active ? "linear-gradient(135deg, rgba(92,128,214,0.14), rgba(255,255,255,0.92))" : "var(--ink-50)",
            border: step.active ? "1px solid color-mix(in oklab, var(--accent) 28%, white)" : "1px solid var(--ink-150)",
          }}>
            <div style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              display: "grid",
              placeItems: "center",
              background: step.active ? "var(--ink-900)" : "var(--ink-100)",
              color: step.active ? "#fff" : "var(--ink-700)",
              fontSize: 10.5,
              fontFamily: "var(--font-mono)",
              fontWeight: 700,
            }}>
              {index + 1}
            </div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 3 }}>{step.label}</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{step.body}</div>
            </div>
          </div>
        ))}
      </div>
      {nextStep && (
        <div style={{
          padding: "12px 14px",
          borderRadius: 12,
          background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
          border: "1px solid var(--ink-150)",
        }}>
          <div className="small-caps" style={{ marginBottom: 6 }}>Next helpful move</div>
          <div style={{ fontSize: 15.5, fontWeight: 600, marginBottom: 4 }}>{nextStep.title}</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{nextStep.body}</div>
        </div>
      )}
    </div>
    <div>
      <div className="small-caps" style={{ marginBottom: 8 }}>Quick snapshot</div>
      <div style={{ display: "grid", gap: 8 }}>
        {snapshot.map(item => (
          <ChecklistRow key={item.label} label={item.label} value={item.value} />
        ))}
      </div>
      <div style={{
        marginTop: 16,
        paddingTop: 14,
        borderTop: "1px solid var(--ink-100)",
        fontSize: 12.5,
        color: "var(--ink-500)",
        lineHeight: 1.6,
      }}>
        {boundedNote}
      </div>
    </div>
  </Card>
);

const TodayActionCard = ({ card }) => {
  const tone = {
    warn: { bg: "var(--s-needs-fix-bg)", border: "1px solid oklch(86% 0.09 45)" },
    accent: { bg: "var(--accent-soft)", border: "1px solid color-mix(in oklab, var(--accent) 20%, white)" },
    soft: { bg: "var(--ink-50)", border: "1px solid var(--ink-150)" },
    plain: { bg: "var(--ink-0)", border: "1px solid var(--ink-150)" },
    ink: { bg: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))", border: "1px solid var(--ink-150)" },
  }[card.tone || "plain"];

  return (
    <Card padding={18} style={{ background: tone.bg, border: tone.border }}>
      <div className="small-caps" style={{ marginBottom: 8, color: card.tone === "warn" ? "var(--s-needs-fix)" : "var(--accent-ink)" }}>
        {card.eyebrow}
      </div>
      <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{card.title}</div>
      <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: card.points?.length ? 10 : 12 }}>{card.body}</div>
      {card.points?.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <BulletList items={card.points} color="var(--ink-700)" fontSize={12.5} />
        </div>
      )}
      <Button size="sm" variant={card.tone === "warn" ? "default" : "ghost"} icon="arrow-right" onClick={card.onAction}>
        {card.actionLabel}
      </Button>
    </Card>
  );
};

const SecondaryActionCard = ({ card }) => (
  <Card padding={16}>
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
      <div style={{
        width: 34,
        height: 34,
        borderRadius: 12,
        background: "var(--ink-100)",
        color: "var(--ink-700)",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}>
        <Icon name={card.icon || "book"} size={16} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div className="small-caps" style={{ marginBottom: 6 }}>{card.eyebrow}</div>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4, lineHeight: 1.35 }}>{card.title}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>{card.body}</div>
      </div>
    </div>
    <Button size="sm" variant="ghost" icon="arrow-right" onClick={card.onAction}>
      {card.actionLabel}
    </Button>
  </Card>
);

const StartPathCard = ({ card }) => (
  <Card padding={18} interactive onClick={card.onAction} style={{
    background: "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(247,247,245,1) 100%)",
    boxShadow: "var(--shadow-2)",
  }}>
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div>
        <div className="small-caps" style={{ marginBottom: 6, color: "var(--accent-ink)" }}>{card.eyebrow || "Learning route"}</div>
        <div style={{ fontSize: 16.5, fontWeight: 600, lineHeight: 1.35 }}>{card.title}</div>
      </div>
      <div style={{
        width: 40,
        height: 40,
        borderRadius: 14,
        background: "linear-gradient(135deg, rgba(92,128,214,0.16), rgba(245,247,250,1))",
        color: "var(--accent-ink)",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}>
        <Icon name={card.icon || "book"} size={18} />
      </div>
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>{card.body}</div>
    <BulletList items={card.points} fontSize={12} color="var(--ink-700)" />
    <div style={{ marginTop: 12 }}>
      <Button size="sm" variant="ghost" icon="arrow-right" onClick={card.onAction}>
        {card.actionLabel}
      </Button>
    </div>
  </Card>
);

const TodayFocusCard = ({ label, title, body, meta, tags = [], points = [], actionLabel, onAction }) => (
  <Card padding={20} style={{ background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
    <div className="small-caps" style={{ marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{title}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: points.length ? 10 : 12 }}>{body}</div>
    {points.length > 0 && (
      <div style={{ marginBottom: 10 }}>
        <BulletList items={points} color="var(--ink-700)" fontSize={12.5} />
      </div>
    )}
    <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: tags.length ? 10 : 12 }}>
      {meta}
    </div>
    {tags.length > 0 && (
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {tags.slice(0, 5).map(tag => (
          <span key={tag} style={{
            fontSize: 10.5,
            padding: "3px 8px",
            borderRadius: 999,
            background: "var(--ink-100)",
            color: "var(--ink-700)",
            fontFamily: "var(--font-mono)",
          }}>
            {tag}
          </span>
        ))}
      </div>
    )}
    <Button size="sm" variant="ghost" icon="sparkles" onClick={onAction} style={{ color: "var(--ai-ink)" }}>
      {actionLabel}
    </Button>
  </Card>
);

const ProgressPulseCard = ({ dimension, onAsk }) => {
  const tone = {
    "current-focus": { bg: "var(--s-needs-fix-bg)", fg: "var(--s-needs-fix)" },
    applying: { bg: "var(--accent-soft)", fg: "var(--accent-ink)" },
    building: { bg: "var(--ink-100)", fg: "var(--ink-700)" },
    "not-started": { bg: "var(--ink-100)", fg: "var(--ink-500)" },
  }[dimension.statusKey] || { bg: "var(--ink-100)", fg: "var(--ink-700)" };

  return (
    <Card padding={16}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
        <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35 }}>{dimension.label}</div>
        <span style={{
          fontSize: 10.5,
          padding: "3px 8px",
          borderRadius: 999,
          background: tone.bg,
          color: tone.fg,
          fontFamily: "var(--font-mono)",
        }}>
          {dimension.statusLabel}
        </span>
      </div>
      <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 8 }}>
        {dimension.surfacedCount} exposure · {dimension.evidenceCount} demonstrated
      </div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>
        {dimension.summary}
      </div>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Ask how to strengthen this
      </Button>
    </Card>
  );
};

const SubmissionCoachPreviewCard = ({ card, expanded, onAsk, onSubmit }) => {
  const visibleChecks = expanded ? (card.coach.checks || []).slice(0, 3) : (card.coach.checks || []).slice(0, 2);
  const visibleMistake = (card.coach.commonMistakes || [])[0] || null;
  const machinePerspective = card.coach.machinePerspective || null;
  return (
    <Card padding={18}>
      <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>{card.label}</div>
      <div style={{ fontSize: 16.5, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{card.title}</div>
      <div style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 12 }}>{card.body}</div>
      {machinePerspective && (
        <div style={{
          padding: "10px 12px",
          borderRadius: 10,
          background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
          border: "1px solid var(--ink-150)",
          marginBottom: 12,
        }}>
          <div className="small-caps" style={{ marginBottom: 6 }}>{machinePerspective.label}</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
            {(machinePerspective.reads || []).slice(0, 1).join(" ")}
          </div>
        </div>
      )}
      <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
        {visibleChecks.map(check => (
          <div key={check.title} style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "var(--ink-50)",
            border: "1px solid var(--ink-150)",
          }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{check.title}</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 6 }}>{check.whyItMatters || check.body}</div>
            {(check.quickChecks || []).length > 0 && (
              <BulletList items={check.quickChecks} fontSize={12} color="var(--ink-700)" />
            )}
          </div>
        ))}
      </div>
      {visibleMistake && (
        <div style={{
          padding: "10px 12px",
          borderRadius: 10,
          background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
          border: "1px solid var(--ink-150)",
          marginBottom: 12,
        }}>
          <div className="small-caps" style={{ marginBottom: 6 }}>Likely mistake to catch</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{visibleMistake.title}</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{visibleMistake.howToCheckNextTime?.[0] || visibleMistake.summary}</div>
        </div>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
          Run this self-check
        </Button>
        <Button size="sm" variant="default" icon="plus" onClick={onSubmit}>
          Submit when ready
        </Button>
      </div>
    </Card>
  );
};

const StudyPathwayFocusCard = ({ pathway, onAsk, onOpenStudio }) => (
  <Card padding={20}>
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
      <div className="small-caps" style={{ color: "var(--accent-ink)" }}>{pathway.stageLabel}</div>
      <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{pathway.entryLabel}</div>
    </div>
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
      <div style={{
        width: 36,
        height: 36,
        borderRadius: 12,
        background: "var(--accent-soft)",
        color: "var(--accent-ink)",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}>
        <Icon name={pathway.icon || "book"} size={18} />
      </div>
      <div>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>{pathway.title}</div>
        {pathway.visualCue && (
          <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{pathway.visualCue}</div>
        )}
      </div>
    </div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14 }}>
      {pathway.body}
    </div>
    {pathway.entryQuestion && (
      <div style={{
        padding: "10px 12px",
        borderRadius: 10,
        background: "var(--ink-50)",
        border: "1px solid var(--ink-150)",
        fontSize: 12.5,
        color: "var(--ink-700)",
        lineHeight: 1.55,
        marginBottom: 12,
      }}>
        <strong>Guiding question:</strong> {pathway.entryQuestion}
      </div>
    )}
    {(pathway.whatYouWillLearn || []).length > 0 && (
      <div style={{ marginBottom: 14 }}>
        <div className="small-caps" style={{ marginBottom: 6 }}>What you will learn</div>
        <BulletList items={pathway.whatYouWillLearn} fontSize={12.5} />
      </div>
    )}
    <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
      {(pathway.concepts || []).slice(0, 4).map((concept, index) => (
        <StudyChapterCard key={concept.id} concept={concept} index={index} />
      ))}
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Walk me through this pathway
      </Button>
      {onOpenStudio && (
        <Button size="sm" variant="default" icon="book" onClick={onOpenStudio}>
          Open studio
        </Button>
      )}
    </div>
  </Card>
);

const StudyChapterCard = ({ concept, index }) => (
  <details style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 10,
    background: "var(--ink-50)",
    overflow: "hidden",
  }}>
    <summary style={{
      cursor: "pointer",
      listStyle: "none",
      padding: "12px 14px",
      display: "flex",
      alignItems: "baseline",
      gap: 10,
    }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)" }}>chapter {index + 1}</span>
      <span style={{ fontSize: 14.5, fontWeight: 600, color: "var(--ink-800)" }}>{concept.title}</span>
    </summary>
    <div style={{ padding: "0 14px 14px" }}>
      <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 10 }}>
        {concept.definition}
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        <MistakeStep label="Why it matters" body={concept.whyItMatters} />
        <MistakeStep label="Check yourself" body={concept.selfCheck} />
        <MistakeStep label="What good looks like" body={concept.whatGoodLooksLike || concept.evidenceSummary} />
      </div>
      {(concept.relatedTerms || []).length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
          {(concept.relatedTerms || []).slice(0, 5).map(term => (
            <span key={term} style={{
              fontSize: 10.5,
              padding: "3px 8px",
              borderRadius: 999,
              background: "var(--ink-100)",
              color: "var(--ink-700)",
              fontFamily: "var(--font-mono)",
            }}>
              {term}
            </span>
          ))}
        </div>
      )}
    </div>
  </details>
);

const StudyPathwayCard = ({ pathway, onAsk, active, onSelect }) => (
  <Card padding={18} interactive onClick={onSelect} style={{
    border: active ? "1px solid var(--ink-900)" : "var(--border)",
    background: active ? "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" : "var(--ink-0)",
  }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)" }}>{pathway.stageLabel}</span>
      <span style={{
        fontSize: 10.5,
        padding: "3px 8px",
        borderRadius: 999,
        background: active ? "var(--ink-900)" : "var(--ink-100)",
        color: active ? "#fff" : "var(--ink-700)",
        fontFamily: "var(--font-mono)",
      }}>
        {pathway.entryLabel}
      </span>
    </div>
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
      <div style={{
        width: 34,
        height: 34,
        borderRadius: 12,
        background: active ? "var(--ink-900)" : "var(--accent-soft)",
        color: active ? "#fff" : "var(--accent-ink)",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}>
        <Icon name={pathway.icon || "book"} size={16} />
      </div>
      <div>
        <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 4, lineHeight: 1.35 }}>{pathway.title}</div>
        {pathway.visualCue && (
          <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{pathway.visualCue}</div>
        )}
      </div>
    </div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>{pathway.body}</div>
    {pathway.entryQuestion && (
      <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 10 }}>
        <strong>Start with:</strong> {pathway.entryQuestion}
      </div>
    )}
    <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 10 }}>
      {pathway.conceptCount} concept{pathway.conceptCount === 1 ? "" : "s"} · {pathway.demonstratedCount} demonstrated signal{pathway.demonstratedCount === 1 ? "" : "s"} · {pathway.activeCount} active
    </div>
    {(pathway.whatYouWillLearn || []).length > 0 && (
      <div style={{ marginBottom: 12 }}>
        <BulletList items={pathway.whatYouWillLearn.slice(0, 2)} fontSize={12} color="var(--ink-700)" />
      </div>
    )}
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button size="sm" variant={active ? "default" : "ghost"} icon="book" onClick={onSelect}>
        {active ? "Pathway open" : "Open pathway"}
      </Button>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Ask about this pathway
      </Button>
    </div>
  </Card>
);

const MistakeGalleryCard = ({ item, onAsk, onOpenJob }) => (
  <Card padding={18}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--s-needs-fix)" }}>{item.code}</span>
      <span style={{
        fontSize: 10.5,
        padding: "3px 8px",
        borderRadius: 999,
        background: item.seenCount > 0 ? "var(--accent-soft)" : "var(--ink-100)",
        color: item.seenCount > 0 ? "var(--accent-ink)" : "var(--ink-600)",
        fontFamily: "var(--font-mono)",
      }}>
        {item.seenCount > 0 ? `Seen ${item.seenCount}x` : "Starter check"}
      </span>
    </div>
    <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{item.title}</div>
    <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
      <MistakeStep label="What students often do" body={item.whatStudentsOftenDo || item.summary} />
      <MistakeStep label="Why it fails" body={item.whyItFails || item.whyItMatters} />
      <MistakeStep label="DT concept behind it" body={item.conceptBehindIt || item.machineLabel} />
      {(item.howToFix || []).length > 0 && (
        <MistakeStep label="How to fix it" body={(item.howToFix || []).join(" · ")} />
      )}
      {(item.howToCheckNextTime || []).length > 0 && (
        <MistakeStep label="How to check next time" body={(item.howToCheckNextTime || []).join(" · ")} />
      )}
    </div>
    {(item.dtTerms || []).length > 0 && (
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {(item.dtTerms || []).slice(0, 4).map(term => (
          <span key={term} style={{
            fontSize: 10.5,
            padding: "3px 8px",
            borderRadius: 999,
            background: "var(--ink-100)",
            color: "var(--ink-700)",
            fontFamily: "var(--font-mono)",
          }}>
            {term}
          </span>
        ))}
      </div>
    )}
    {item.nextLearningStep && (
      <div style={{
        padding: "10px 12px",
        borderRadius: 10,
        background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
        border: "1px solid var(--ink-150)",
        fontSize: 12.5,
        color: "var(--ink-700)",
        lineHeight: 1.55,
        marginBottom: 12,
      }}>
        <strong>What to learn next:</strong> {item.nextLearningStep}
      </div>
    )}
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Learn this mistake
      </Button>
      {onOpenJob && (
        <Button size="sm" variant="default" icon="eye" onClick={onOpenJob}>
          Open example
        </Button>
      )}
    </div>
  </Card>
);

const MistakeStep = ({ label, body }) => (
  <div style={{
    padding: "10px 12px",
    borderRadius: 10,
    background: "var(--ink-50)",
    border: "1px solid var(--ink-150)",
  }}>
    <div className="small-caps" style={{ marginBottom: 5 }}>{label}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>{body}</div>
  </div>
);

const ConceptLibraryCard = ({ concept, onAsk, onOpenJob }) => (
  <Card padding={18}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)" }}>{concept.groupTitle}</span>
      <span style={{
        fontSize: 10.5,
        padding: "3px 8px",
        borderRadius: 999,
        background: "var(--ink-100)",
        color: "var(--ink-700)",
        fontFamily: "var(--font-mono)",
      }}>
        {concept.statusLabel}
      </span>
    </div>
    <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{concept.title}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>{concept.definition}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 10 }}>
      <strong>Self-check:</strong> {concept.selfCheck}
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-500)", lineHeight: 1.55, marginBottom: 12 }}>
      What good looks like: {concept.whatGoodLooksLike}
    </div>
    {(concept.relatedTerms || []).length > 0 && (
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {(concept.relatedTerms || []).slice(0, 4).map(term => (
          <span key={term} style={{
            fontSize: 10.5,
            padding: "3px 8px",
            borderRadius: 999,
            background: "var(--ink-100)",
            color: "var(--ink-700)",
            fontFamily: "var(--font-mono)",
          }}>
            {term}
          </span>
        ))}
      </div>
    )}
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Ask for an explanation
      </Button>
      {onOpenJob && (
        <Button size="sm" variant="default" icon="eye" onClick={onOpenJob}>
          Open linked revision
        </Button>
      )}
    </div>
  </Card>
);

const ConceptExplorerCard = ({ concept, onAsk, onOpenJob }) => (
  <Card padding={18}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)" }}>{concept.groupTitle}</span>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
        <span style={{
          fontSize: 10.5,
          padding: "3px 8px",
          borderRadius: 999,
          background: "var(--ink-100)",
          color: "var(--ink-700)",
          fontFamily: "var(--font-mono)",
        }}>
          {concept.masteryBandLabel}
        </span>
        <span style={{
          fontSize: 10.5,
          padding: "3px 8px",
          borderRadius: 999,
          background: "var(--ink-100)",
          color: "var(--ink-500)",
          fontFamily: "var(--font-mono)",
        }}>
          {concept.yearRelevance}
        </span>
      </div>
    </div>
    <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{concept.title}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>{concept.definition}</div>
    <div style={{
      padding: "10px 12px",
      borderRadius: 10,
      background: "var(--ink-50)",
      border: "1px solid var(--ink-150)",
      fontSize: 12.5,
      color: "var(--ink-700)",
      lineHeight: 1.55,
      marginBottom: 10,
    }}>
      {concept.evidenceSummary}
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 10 }}>
      <strong>Evidence stage:</strong> {concept.evidenceStageLabel}
    </div>
    {(concept.machinePathways || []).length > 0 && (
      <div style={{ marginBottom: 10 }}>
        <div className="small-caps" style={{ marginBottom: 6 }}>Pathways</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {concept.machinePathways.map(pathway => (
            <span key={pathway} style={{
              fontSize: 10.5,
              padding: "3px 8px",
              borderRadius: 999,
              background: "var(--accent-soft)",
              color: "var(--accent-ink)",
              fontFamily: "var(--font-mono)",
            }}>
              {pathway}
            </span>
          ))}
        </div>
      </div>
    )}
    {(concept.vocabularyCluster || []).length > 0 && (
      <div style={{ marginBottom: 10 }}>
        <div className="small-caps" style={{ marginBottom: 6 }}>Vocabulary cluster</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {concept.vocabularyCluster.slice(0, 5).map(term => (
            <span key={term} style={{
              fontSize: 10.5,
              padding: "3px 8px",
              borderRadius: 999,
              background: "var(--ink-100)",
              color: "var(--ink-700)",
              fontFamily: "var(--font-mono)",
            }}>
              {term}
            </span>
          ))}
        </div>
      </div>
    )}
    {(concept.prerequisiteConceptTitles?.length > 0 || concept.nextConceptTitles?.length > 0) && (
      <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
        {concept.prerequisiteConceptTitles?.length > 0 && (
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
            <strong style={{ color: "var(--ink-700)" }}>Comes after:</strong> {concept.prerequisiteConceptTitles.join(" · ")}
          </div>
        )}
        {concept.nextConceptTitles?.length > 0 && (
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
            <strong style={{ color: "var(--ink-700)" }}>Usually leads to:</strong> {concept.nextConceptTitles.join(" · ")}
          </div>
        )}
      </div>
    )}
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 12 }}>
      <strong>Self-check:</strong> {concept.selfCheck}
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Study this concept
      </Button>
      {onOpenJob && (
        <Button size="sm" variant="default" icon="eye" onClick={onOpenJob}>
          Open evidence
        </Button>
      )}
    </div>
  </Card>
);

const LearningFocusCard = ({ focus, onAsk, onOpenJob }) => (
  <Card padding={18}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{focus.code}</span>
      <span style={{
        fontSize: 10.5,
        padding: "3px 8px",
        borderRadius: 999,
        background: focus.seenCount > 0 ? "var(--accent-soft)" : "var(--ink-100)",
        color: focus.seenCount > 0 ? "var(--accent-ink)" : "var(--ink-600)",
        fontFamily: "var(--font-mono)",
      }}>
        {focus.seenCount > 0 ? `Seen ${focus.seenCount}x` : "Recommended next"}
      </span>
    </div>
    <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{focus.title}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>{focus.summary}</div>
    <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Ask about this
      </Button>
      {onOpenJob && (
        <Button size="sm" variant="default" icon="eye" onClick={onOpenJob}>
          Open example
        </Button>
      )}
    </div>
  </Card>
);

const LearningDimensionCard = ({ dimension, onAsk }) => {
  const tone = {
    "current-focus": { bg: "var(--s-needs-fix-bg)", fg: "var(--s-needs-fix)" },
    applying: { bg: "var(--accent-soft)", fg: "var(--accent-ink)" },
    building: { bg: "var(--ink-100)", fg: "var(--ink-700)" },
    "not-started": { bg: "var(--ink-100)", fg: "var(--ink-500)" },
  }[dimension.statusKey] || { bg: "var(--ink-100)", fg: "var(--ink-700)" };

  return (
    <Card padding={18}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
        <div style={{ fontSize: 15.5, fontWeight: 600, lineHeight: 1.35 }}>{dimension.label}</div>
        <span style={{
          fontSize: 10.5,
          padding: "3px 8px",
          borderRadius: 999,
          background: tone.bg,
          color: tone.fg,
          fontFamily: "var(--font-mono)",
        }}>
          {dimension.statusLabel}
        </span>
      </div>
      <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 8 }}>
        {dimension.surfacedCount} exposure · {dimension.activeCount} active · {dimension.evidenceCount} demonstrated
      </div>
      <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>
        {dimension.summary}
      </div>
      {dimension.terms?.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {dimension.terms.slice(0, 4).map(term => (
            <span key={term} style={{
              fontSize: 10.5,
              padding: "3px 8px",
              borderRadius: 999,
              background: "var(--ink-100)",
              color: "var(--ink-700)",
              fontFamily: "var(--font-mono)",
            }}>
              {term}
            </span>
          ))}
        </div>
      )}
      <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
        Ask how to strengthen this
      </Button>
    </Card>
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
