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
  const conceptFoundation = [
    {
      label: "CAD",
      title: "CAD is where design intent becomes precise geometry",
      body: "In this studio, CAD means the editable design space where you choose size, shape, tolerance, and structure. A file is not ready just because it looks right on screen.",
      askPrompt: `Explain CAD in simple DT terms for a ${year} student.`,
    },
    {
      label: "CAM",
      title: "CAM is how the machine interprets your design",
      body: "CAM is the manufacturing step where your file has to survive real machine rules: path type, wall thickness, dimensions, material limits, and production time.",
      askPrompt: `Explain CAM and how it is different from CAD for a ${year} DT student.`,
    },
    {
      label: "Ready file",
      title: "A fabrication-ready file is not the same as a design sketch",
      body: "A strong submission is machine-aware. It uses the right file type, clear dimensions, correct geometry, and enough information for someone else to manufacture it safely.",
      askPrompt: "What is the difference between a design file and a fabrication-ready file?",
    },
  ];
  const machineLearningPaths = [
    {
      key: "laser",
      title: "Laser cutting literacy",
      subtitle: `Vector workflow · max ${rules.laser_max}`,
      body: "Learn how vector paths, stroke settings, kerf, material thickness, and artboard size affect whether a piece can actually be cut cleanly.",
      askPrompt: `Teach me the basics of laser cutting for ${year} DT work.`,
    },
    {
      key: "print",
      title: "3D printing literacy",
      subtitle: `Print workflow · max ${rules.print_max}`,
      body: "Learn why manifold geometry, wall thickness, support, scale proof, and print time matter before a model becomes a reliable classroom print.",
      askPrompt: `Teach me the basics of 3D printing for ${year} DT work.`,
    },
  ];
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
  const [explorerGroup, setExplorerGroup] = React.useState("all");
  const [studentMode, setStudentMode] = React.useState(myJobs.length === 0 ? "study" : "dashboard");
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
  const explorerGroupOptions = [{ key: "all", title: "All concepts" }, ...conceptExplorer.map(group => ({ key: group.key, title: group.title }))];
  const visibleExplorerGroups = explorerGroup === "all"
    ? conceptExplorer
    : conceptExplorer.filter(group => group.key === explorerGroup);
  const learningSnapshot = [
    { label: "Concepts mapped", value: learningProfile.conceptCoverageCount > 0 ? `${learningProfile.conceptCoverageCount} with real workflow evidence` : (conceptCount > 0 ? `${conceptCount} from your own submissions` : `Starter concepts ready for ${year}`) },
    { label: "Revision loops", value: revisionCount > 0 ? `${revisionCount} coaching cycle${revisionCount === 1 ? "" : "s"}` : "No revision history yet" },
    { label: "Reflection notes", value: learningProfile.reflectionCount > 0 ? `${learningProfile.reflectionCount} saved reflection${learningProfile.reflectionCount === 1 ? "" : "s"}` : "No saved revision reflection yet" },
    { label: `${year} file types`, value: rules.files_ok.join(", ") },
    { label: "Size caps", value: `Laser ${rules.laser_max} · Print ${rules.print_max}` },
  ];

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
          <div style={{ fontSize: 15.5, color: "var(--ink-600)", marginTop: 10, maxWidth: 700, lineHeight: 1.65 }}>
            {myJobs.length === 0
              ? "Use this learning studio to understand fabrication-ready files, practise workshop habits, and get guided feedback when you submit real DT work."
              : needsFix.length > 0
                ? `You currently have ${needsFix.length} revision loop${needsFix.length === 1 ? "" : "s"} open. Treat them as guided practice rounds: the point is to understand what the workshop is asking you to improve.`
                : active.length > 0
                  ? `You have ${active.length} active fabrication attempt${active.length === 1 ? "" : "s"} moving through review and production. While staff handle the workflow, use this space to understand why a file is ready and what to practise next.`
                  : `You are caught up right now. Use this space to choose the next DT concept to strengthen before your next workshop attempt.`}
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            {needsFix[0] ? (
              <Button variant="primary" icon="warn" size="lg" onClick={() => onOpenJob(needsFix[0].id)}>
                Continue revision clinic
              </Button>
            ) : (
              <Button variant="primary" icon="sparkles" size="lg" onClick={() => onOpenAsk(`Help me choose the next DT fabrication skill to practise for ${year}.`)}>
                Open learning guide
              </Button>
            )}
            <Button variant="default" icon="plus" size="lg" onClick={onNewSubmission}>
              Share a fabrication attempt
            </Button>
            {!needsFix[0] && sampleJourneyJobs[0] && isDemoStudent && (
              <Button variant="ghost" icon="eye" size="lg" onClick={() => onOpenJob(sampleJourneyJobs[0].id)}>
                Open sample learning walkthrough
              </Button>
            )}
            <Button variant="ghost" icon="book" size="lg" onClick={() => setStudentMode("study")}>
              Open study mode
            </Button>
            {needsFix[0] && (
              <Button variant="ghost" icon="sparkles" size="lg" onClick={() => onOpenAsk(`Help me understand the feedback on ${needsFix[0].title}.`)}>
                Ask about this feedback
              </Button>
            )}
          </div>
        </Card>

        <Card padding={22} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="small-caps" style={{ marginBottom: 8 }}>Learning snapshot</div>
            <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 16 }}>
              The strongest version of this product helps you understand the workshop before, during, and after submission.
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {learningSnapshot.map(item => (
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
            Special requests are still possible, but they need a sponsoring teacher because teachers and technicians remain the human decision-makers.
          </div>
        </Card>
      </div>

      <AIExplainer label="how this learning guide works" style={{ marginBottom: 28 }}>
        AI here is used as a <strong>bounded explanation layer</strong>. It can clarify common issue codes, machine rules, and revision steps in student-friendly language.
        {" "}It does <strong>not</strong> approve, reject, queue, or grade work. Teachers and technicians still make every real decision.
      </AIExplainer>

      <div style={{ marginBottom: 24 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Choose your mode</div>
        <Segmented
          value={studentMode}
          onChange={setStudentMode}
          options={[
            { value: "dashboard", label: "My progress", icon: "eye" },
            { value: "study", label: "Study mode", icon: "book" },
            { value: "mistakes", label: "Common mistakes", icon: "warn" },
          ]}
          size="sm"
        />
      </div>

      {studentMode === "dashboard" && (
      <div style={{ marginBottom: 28 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Learning progress from real evidence</div>
        <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 860 }}>
          {learningProfile.progressNote}
        </div>
        <div className="dt-learning-progress-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 14,
        }}>
          {learningProfile.dimensions.map(dimension => (
            <LearningDimensionCard
              key={dimension.id}
              dimension={dimension}
              onAsk={() => onOpenAsk(`Help me strengthen ${dimension.label.toLowerCase()} for ${year} DT work. ${dimension.nextFocus}`)}
            />
          ))}
        </div>
      </div>
      )}

      {studentMode === "dashboard" && (
      <div style={{ marginBottom: 28 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Mastery map from real evidence</div>
        <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 860 }}>
          This map stays honest. It separates exposure from demonstrated understanding, so you can see whether a concept has only surfaced in feedback or has already shown up in later ready work and reflection.
        </div>
        <div className="dt-learning-progress-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
        }}>
          {featuredConcepts.map(concept => (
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

      {studentMode === "dashboard" && evidenceLedger.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Learning evidence ledger</div>
        <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 860 }}>
            These are evidence counters, not grades. They show what the system can honestly call exposure, what it can call demonstrated understanding, and where your reflection record is still thin.
        </div>
          <div className="dt-learning-progress-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
          }}>
            {evidenceLedger.map(entry => (
              <EvidenceLedgerCard key={entry.label} entry={entry} />
            ))}
          </div>
        </div>
      )}

      {studentMode === "dashboard" && (
      <div className="dt-student-guide-grid" style={{
        display: "grid",
        gridTemplateColumns: "1.05fr 0.95fr",
        gap: 24,
        marginBottom: 28,
      }}>
        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 10 }}>What you are learning now</div>
          {currentLearningFocus ? (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                <div style={{ fontSize: 17, fontWeight: 600 }}>{currentLearningFocus.title}</div>
                <span style={{
                  fontSize: 10.5,
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: "var(--s-needs-fix-bg)",
                  color: "var(--s-needs-fix)",
                  fontFamily: "var(--font-mono)",
                }}>
                  {currentLearningFocus.submissionImpactLabel}
                </span>
              </div>
              <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>
                {currentLearningFocus.whyItMatters}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                {(currentLearningFocus.dtTerms || []).slice(0, 5).map(term => (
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
              <div style={{ fontSize: 12.5, color: "var(--ink-500)", marginBottom: 12 }}>
                Connected to: {currentLearningFocus.machineContext?.label || "Workshop practice"}
              </div>
              <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(`Help me understand ${currentLearningFocus.title} for ${year} DT work. ${currentLearningFocus.nextStudyStep}`)} style={{ color: "var(--ai-ink)" }}>
                Ask about this learning focus
              </Button>
            </>
          ) : (
            <>
              <div style={{ fontSize: 15.5, fontWeight: 600, marginBottom: 6 }}>No active revision blocker right now</div>
              <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 12 }}>
                Use the CAD/CAM and machine pathway cards below to build vocabulary before your next submission surfaces new evidence.
              </div>
              <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(`Give me a DT self-study starting point for ${year}.`)} style={{ color: "var(--ai-ink)" }}>
                Ask for a starting point
              </Button>
            </>
          )}
        </Card>

        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 10 }}>What to review next</div>
          {recommendedFocus ? (
            <>
              <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>{recommendedFocus.title}</div>
              <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>
                {recommendedFocus.nextStudyStep}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-500)", marginBottom: 10 }}>
                Machine or process: {recommendedFocus.machineContext?.label || "Workshop practice"}
              </div>
              {learningProfile.repeatedFamily && (
                <div style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "var(--ink-50)",
                  color: "var(--ink-700)",
                  fontSize: 12.5,
                  lineHeight: 1.55,
                  marginBottom: 12,
                }}>
                  Repeated misconception alert: <strong>{learningProfile.repeatedFamily.title}</strong> has surfaced {learningProfile.repeatedFamily.count} times in your submission history.
                </div>
              )}
              <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(`What should I review next for ${recommendedFocus.title}?`)} style={{ color: "var(--ai-ink)" }}>
                Turn this into a study plan
              </Button>
            </>
          ) : (
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>
              Your next concept focus will appear once the system has enough issue or workflow evidence to infer it honestly.
            </div>
          )}
        </Card>
      </div>
      )}

      {studentMode === "dashboard" && latestReflection && (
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

      {studentMode !== "dashboard" && onboardingMissions.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Start learning with one small mission</div>
          <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 860 }}>
            These missions are low-pressure entry points. You can use them even when you are not ready to submit anything yet.
          </div>
          <div className="dt-learning-progress-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 14,
          }}>
            {onboardingMissions.map(mission => (
              <OnboardingMissionCard
                key={mission.id}
                mission={mission}
                onAsk={() => onOpenAsk(mission.prompt)}
              />
            ))}
          </div>
        </div>
      )}

      {studentMode !== "dashboard" && studyPathways.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Study pathways</div>
          <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 860 }}>
            Use these pathways when you want to learn before a mistake costs you a submission round. Each one groups concepts into a study journey instead of a checklist.
          </div>
          <div className="dt-learning-progress-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 14,
          }}>
            {studyPathways.map(pathway => (
              <StudyPathwayCard
                key={pathway.id}
                pathway={pathway}
                onAsk={() => onOpenAsk(pathway.askPrompt)}
              />
            ))}
          </div>
        </div>
      )}

      {studentMode !== "dashboard" && commonMistakes.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Common mistakes gallery</div>
          <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 860 }}>
            Treat these like a prediction gallery. The goal is to recognise the mistake before it becomes your next returned job.
          </div>
          <div className="dt-learning-focus-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 14,
          }}>
            {commonMistakes.map(item => (
              <MistakeGalleryCard
                key={item.code}
                item={item}
                onAsk={() => onOpenAsk(item.askPrompt)}
                onOpenJob={item.exampleJob ? () => onOpenJob(item.exampleJob.id) : null}
              />
            ))}
          </div>
        </div>
      )}

      {studentMode !== "mistakes" && (
      <div style={{ marginBottom: 28 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>DT concept library</div>
        <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 780 }}>
          These cards combine year-level starting points with concepts your own submissions have already surfaced. Use them before you submit, while you wait, or when a job comes back for revision.
        </div>
        <div className="dt-learning-focus-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
        }}>
          {featuredConcepts.map(concept => (
            <ConceptLibraryCard
              key={`library-${concept.id}`}
              concept={concept}
              onAsk={() => onOpenAsk(`Teach me ${concept.title} for ${year} DT work. Use the terms ${(concept.relatedTerms || []).slice(0, 4).join(", ")}.`)}
              onOpenJob={concept.exampleJob ? () => onOpenJob(concept.exampleJob.id) : null}
            />
          ))}
        </div>
      </div>
      )}

      {studentMode !== "dashboard" && conceptExplorer.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Concept explorer</div>
          <div style={{ fontSize: 14.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14, maxWidth: 860 }}>
            Use this explorer when you want more than a summary card. It groups concepts by pathway, shows what comes before and after, and keeps the evidence trail visible.
          </div>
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
        </div>
      )}

      {studentMode !== "mistakes" && (
      <div className="dt-student-guide-grid" style={{
        display: "grid",
        gridTemplateColumns: "1.05fr 0.95fr",
        gap: 24,
        marginBottom: 28,
      }}>
        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 10 }}>CAD and CAM, in studio language</div>
          <div style={{ display: "grid", gap: 14 }}>
            {conceptFoundation.map(item => (
              <div key={item.label} style={{
                paddingBottom: 14,
                borderBottom: item.label === conceptFoundation[conceptFoundation.length - 1].label ? "none" : "1px solid var(--ink-100)",
              }}>
                <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)", marginBottom: 6 }}>{item.label}</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 5 }}>{item.title}</div>
                <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>{item.body}</div>
                <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(item.askPrompt)} style={{ color: "var(--ai-ink)" }}>
                  Ask for a clearer explanation
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Machine learning pathways</div>
          <div style={{ display: "grid", gap: 12 }}>
            {machineLearningPaths.map(path => (
              <div key={path.key} style={{
                padding: "14px 0",
                borderBottom: path.key === machineLearningPaths[machineLearningPaths.length - 1].key ? "none" : "1px solid var(--ink-100)",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <Icon name={path.key === "laser" ? "laser" : "printer"} size={16} style={{ color: "var(--ink-700)" }} />
                  <div style={{ fontSize: 15.5, fontWeight: 600 }}>{path.title}</div>
                </div>
                <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 6 }}>{path.subtitle}</div>
                <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>{path.body}</div>
                <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(path.askPrompt)} style={{ color: "var(--ai-ink)" }}>
                  Study this pathway
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
      )}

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
          <div className="small-caps" style={{ marginBottom: 10 }}>How this studio builds DT judgement</div>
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
          <div className="small-caps" style={{ marginBottom: 10 }}>How the learning loop works</div>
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
        <Card padding={22}>
          <div className="small-caps" style={{ marginBottom: 8 }}>How a submission becomes learning</div>
          <div style={{ fontSize: 15, marginBottom: 16, color: "var(--ink-700)", maxWidth: 760, lineHeight: 1.6 }}>
            Once you submit, a technician reviews the file, checks workshop constraints, and either clears it into the queue or returns it with specific guidance. This turns fabrication into a learning cycle instead of a black box.
          </div>
          <div className="dt-student-story-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 14,
          }}>
            <OutcomeCard title="Submitted" body="Your file enters review with enough information for someone else to understand and make it." state="submitted" />
            <OutcomeCard title="Needs fix" body="You get structured issue codes and plain-language coaching on what concept to strengthen next." state="needs_fix" />
            <OutcomeCard title="In queue" body="Once approved, the file proves it is fabrication-ready and joins the real workshop production line." state="in_queue" />
            <OutcomeCard title="Completed" body="The finished piece is evidence of what you now understand about process, scale, and readiness." state="completed" />
          </div>
        </Card>
      ) : (
        <>
          <div style={{ marginBottom: 28 }}>
            <div className="small-caps" style={{ marginBottom: 12 }}>Your learning loop in action</div>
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
                      <strong>{info.title}</strong> has come up {count} time{count !== 1 ? "s" : ""} in your submissions.
                      {" "}{info.short}
                      <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                        <Button size="sm" variant="ghost" onClick={() => onOpenAsk(`Help me understand ${info.learnLink || info.title}.`)}>Ask about this concept</Button>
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

const StudyPathwayCard = ({ pathway, onAsk }) => (
  <Card padding={18}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <span className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)" }}>{pathway.stageLabel}</span>
      <span style={{
        fontSize: 10.5,
        padding: "3px 8px",
        borderRadius: 999,
        background: "var(--ink-100)",
        color: "var(--ink-700)",
        fontFamily: "var(--font-mono)",
      }}>
        {pathway.entryLabel}
      </span>
    </div>
    <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6, lineHeight: 1.35 }}>{pathway.title}</div>
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>{pathway.body}</div>
    <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)", marginBottom: 10 }}>
      {pathway.conceptCount} concept{pathway.conceptCount === 1 ? "" : "s"} · {pathway.demonstratedCount} demonstrated signal{pathway.demonstratedCount === 1 ? "" : "s"} · {pathway.activeCount} active
    </div>
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
      {(pathway.concepts || []).slice(0, 4).map(concept => (
        <span key={concept.id} style={{
          fontSize: 10.5,
          padding: "3px 8px",
          borderRadius: 999,
          background: "var(--ink-100)",
          color: "var(--ink-700)",
          fontFamily: "var(--font-mono)",
        }}>
          {concept.title}
        </span>
      ))}
    </div>
    <Button size="sm" variant="ghost" icon="sparkles" onClick={onAsk} style={{ color: "var(--ai-ink)" }}>
      Study this pathway
    </Button>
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
    <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>{item.summary}</div>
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
      {item.whyItMatters}
    </div>
    {(item.relatedChecks || []).length > 0 && (
      <div style={{ marginBottom: 10 }}>
        <div className="small-caps" style={{ marginBottom: 6 }}>Check before submit</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
          {(item.relatedChecks || []).join(" · ")}
        </div>
      </div>
    )}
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
