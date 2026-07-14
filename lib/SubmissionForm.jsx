// The submission flow: single smart page that reveals constraints live.

function submissionAssetSrc_(key) {
  const assets = window.STUDENT_IMAGE_ASSETS || {};
  const aliases = {
    coachRobotWave: "coachRobotWaveIcon",
    coachRobotThink: "coachContextVisual",
    conceptCadToCam: "lessonCadCamFoundations",
    conceptVectorVsRaster: "lessonVectorRaster",
    conceptOpenVsClosedPath: "issueOpenPathPreview",
    conceptNonManifoldVsPrintable: "lesson3dPrintBasics",
    pathwayLaserCutBasics: "sampleSvgAnalysisVisual",
    pathway3dPrintBasics: "sampleStlAnalysisVisual",
    submitCamPrepVisual: "submitStep3CamPrep",
    submitUploadCheckLaser: "submitStep3UploadCheckLaser",
    submitUploadCheckPrint: "submitStep3UploadCheckPrint",
  };
  return (aliases[key] && assets[aliases[key]]) || assets[key] || "";
}

function submissionCoachPrompt_(topic, context = "this DT submission") {
  return `Help me with one guided submission question about ${topic}. First identify the most likely student misunderstanding, explain why it matters in ${context}, teach one DT term, give one practical self-check, and end with one calm next move.`;
}

function submissionReferenceLooksValid_(value, demoMode) {
  const ref = String(value || "").trim();
  if (!ref) return true;
  if (/^https:\/\/(drive|docs)\.google\.com\//i.test(ref)) return true;
  if (demoMode && /^[\w .()[\]-]+\.(svg|dxf|af|afdesign|stl|3mf|pdf|png|jpe?g)$/i.test(ref)) return true;
  return false;
}

function driveEvidenceFromReference_(value, demoMode) {
  const ref = String(value || "").trim();
  if (!ref) return { driveId: null, url: null, reference: "" };
  const idMatch =
    ref.match(/\/d\/([A-Za-z0-9_-]{10,})/) ||
    ref.match(/[?&]id=([A-Za-z0-9_-]{10,})/) ||
    ref.match(/\/folders\/([A-Za-z0-9_-]{10,})/);
  if (idMatch) return { driveId: idMatch[1], url: ref, reference: ref };
  if (demoMode) return { driveId: `demo-reference-${Date.now()}`, url: null, reference: ref };
  return { driveId: null, url: null, reference: ref };
}

const READYLOOP_SAMPLE_SVG_ANALYSIS = {
  clean: {
    label: "Clean laser SVG",
    text: `<svg xmlns="http://www.w3.org/2000/svg" width="120mm" height="80mm" viewBox="0 0 120 80"><path d="M10 10 H110 V70 H10 Z" stroke="#ff0000" fill="none"/></svg>`,
  },
  raster: {
    label: "SVG with raster image",
    text: `<svg xmlns="http://www.w3.org/2000/svg" width="120mm" height="80mm" viewBox="0 0 120 80"><image href="logo.png" x="10" y="10" width="80" height="40"/><path d="M5 5 H115 V75 H5 Z" stroke="#ff0000" fill="none"/></svg>`,
  },
  text: {
    label: "SVG with editable text",
    text: `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="60mm" viewBox="0 0 100 60"><text x="10" y="30">Name</text><path d="M5 5 H95 V55 H5 Z" stroke="#ff0000" fill="none"/></svg>`,
  },
  open: {
    label: "SVG with possible open paths",
    text: `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="60mm" viewBox="0 0 100 60"><path d="M10 10 H90 V50 H10" stroke="#ff0000" fill="none"/><polyline points="10,55 40,55 40,45" stroke="#0000ff" fill="none"/></svg>`,
  },
  duplicate: {
    label: "SVG with duplicate path",
    text: `<svg xmlns="http://www.w3.org/2000/svg" width="80mm" height="80mm" viewBox="0 0 80 80"><path d="M10 10 H70 V70 H10 Z" stroke="#ff0000" fill="none"/><path d="M10 10 H70 V70 H10 Z" stroke="#ff0000" fill="none"/></svg>`,
  },
};

const FILE_ANALYSIS_HUMAN_BOUNDARY =
  "Technician still reviews. Technician review is still required. ReadyLoop can explain likely issues, but it does not approve, reject, grade, schedule, or fabricate.";

const SubmissionForm = ({ onCancel, onSubmit, onOpenAsk, year, genaiLevel, revisionSourceJob = null }) => {
  const [pathway, setPathway] = React.useState("dt");
  const [machine, setMachine] = React.useState("");
  const [material, setMaterial] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [brief, setBrief] = React.useState("");
  const [file, setFile] = React.useState(null);           // { name, size, _base64 }
  const [fileReference, setFileReference] = React.useState("");
  const [screenshotFile, setScreenshotFile] = React.useState(null); // 3D printer dimensions
  const [dimensionReference, setDimensionReference] = React.useState("");
  const [teacher, setTeacher] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState(null);
  const [sharingWarning, setSharingWarning] = React.useState(false);
  const [coachPanel, setCoachPanel] = React.useState("why");
  const [showWhyDetails, setShowWhyDetails] = React.useState(false);
  const [showAllCoachChecks, setShowAllCoachChecks] = React.useState(false);
  const [showMoreMistakes, setShowMoreMistakes] = React.useState(false);
  const [submitQuizAnswer, setSubmitQuizAnswer] = React.useState(null);
  const [localSvgText, setLocalSvgText] = React.useState("");

  const rules = YEAR_RULES[year] || YEAR_RULES.Y9;
  const demoMode = !!(window.API?.getMode?.().demo);
  const selectedMachine = machine ? MACHINES[machine] : null;
  const revisionIssueCodes = React.useMemo(() => {
    if (!revisionSourceJob || !Array.isArray(revisionSourceJob.issues)) return [];
    return revisionSourceJob.issues
      .map(issue => typeof issue === "string" ? issue : issue?.code)
      .filter(Boolean);
  }, [revisionSourceJob]);
  const revisionNumber = revisionSourceJob
    ? (Number(revisionSourceJob.revisionNumber || revisionSourceJob.revision_number || 0) + 1)
    : null;
  const isLaser = selectedMachine?.kind === "Laser cutter";
  const isPrinter = selectedMachine?.kind === "3D printer";
  const coach = window.derivePreSubmissionCoach_
    ? window.derivePreSubmissionCoach_(year, machine, pathway)
    : { headline: "Learn before you submit", checks: [], commonMistakes: [] };
  const fileReferenceValid = submissionReferenceLooksValid_(fileReference, demoMode);
  const hasFileEvidence = !!file || (fileReference.trim().length > 0 && fileReferenceValid);
  const dimensionReferenceValid = submissionReferenceLooksValid_(dimensionReference, demoMode);
  const hasDimensionEvidence = !isPrinter || !!screenshotFile || (dimensionReference.trim().length > 0 && dimensionReferenceValid);
  const canSubmit = (
    title.trim().length > 0 &&
    brief.trim().length > 0 &&
    machine &&
    material &&
    hasFileEvidence &&
    (pathway !== "special" || teacher.trim().length > 0) &&
    hasDimensionEvidence
  );
  const visibleChecks = showAllCoachChecks ? (coach.checks || []) : (coach.checks || []).slice(0, 3);
  const visibleMistakes = showMoreMistakes ? (coach.commonMistakes || []) : (coach.commonMistakes || []).slice(0, 2);
  const coachQuickQuestions = (coach.checks || []).flatMap(check => check.quickChecks || []).slice(0, 4);
  const coachTerms = Array.from(new Set((coach.checks || []).flatMap(check => check.terms || []))).slice(0, 6);
  const coachMistakePreview = (coach.commonMistakes || [])[0] || null;
  const machinePerspective = coach.machinePerspective || null;
  const coachNow = !selectedMachine
    ? {
        title: "Pick the machine first",
        body: "That unlocks the correct workshop rules, file types, and common mistake checks.",
        meta: "Start with workflow setup",
      }
    : !material
      ? {
          title: "Choose the material next",
          body: "Material changes what the technician expects and how realistic the build is for school production.",
          meta: "Finish setup before upload",
        }
      : !hasFileEvidence || !title.trim() || !brief.trim() || !hasDimensionEvidence
        ? {
            title: "Run one short self-check",
            body: "Use the quick checks below, then finish the remaining upload evidence when the logic makes sense.",
            meta: "Best next move: Check now",
          }
        : {
            title: "Ready when your explanation is clear",
            body: "The key fields are in place. Do one final scan of what the machine reads, then submit for feedback.",
            meta: "Best next move: Upload with confidence",
          };
  const runCoachDemo = () => {
    setCoachPanel("check");
    onOpenAsk(submissionCoachPrompt_(
      isLaser ? "a laser cutting misconception" : isPrinter ? "a 3D printing misconception" : "a DT fabrication misconception",
      isLaser ? "the laser-cut workflow" : isPrinter ? "the 3D printing workflow" : "this DT submission"
    ));
  };
  const coachGuideSteps = [
    {
      key: "setup",
      label: "Choose",
      done: !!selectedMachine && !!material,
      active: !selectedMachine || !material,
      onClick: () => setCoachPanel("why"),
    },
    {
      key: "check",
      label: "Check",
      done: !!selectedMachine && !!material && hasFileEvidence && hasDimensionEvidence,
      active: !!selectedMachine && !!material && (!hasFileEvidence || !hasDimensionEvidence),
      onClick: () => setCoachPanel("check"),
    },
    {
      key: "upload",
      label: "Upload",
      done: canSubmit,
      active: canSubmit,
      onClick: () => setCoachPanel("machine"),
    },
  ];
  const whyBullets = selectedMachine
    ? isLaser
      ? [
          `Stay within the ${rules.laser_max} curriculum cap for ${year}.`,
          "Vector paths matter more than how the preview looks on screen.",
          "Smaller, cleaner files cut faster and are easier to review safely.",
        ]
      : [
          `Stay within the ${rules.print_max} curriculum cap for ${year}.`,
          "Printability matters more than surface appearance alone.",
          "Long prints and fragile geometry become workshop problems, not only slicer problems.",
        ]
      : [
        "Pick the machine first so the coach can show the right checks.",
        "The page will then narrow the file rules and common mistakes for that workflow.",
      ];
  const submitSteps = [
    {
      num: "01",
      title: "Understand the machine",
      body: "Choose the pathway, machine, and material so the studio can show the right DT rules.",
    },
    {
      num: "02",
      title: "Check the file logic",
      body: "Use the coach to see what the machine reads before you worry about the upload button.",
    },
    {
      num: "03",
      title: "Prove the evidence",
      body: "Show the working file, the scale proof, and the short project context another person needs.",
    },
    {
      num: "04",
      title: "Submit with confidence",
      body: "Upload only when you can explain the key rule, the likely risk, and the DT term behind it.",
    },
  ];
  const keyRuleCard = !selectedMachine
    ? {
        title: "Pick the workflow first",
        body: "The studio can only coach the right rule when it knows whether you are preparing a laser file or a 3D print.",
        terms: ["process", "machine", "workflow"],
      }
    : isLaser
      ? {
          title: "Laser files must stay as machine-readable vector logic",
          body: "A laser cutter reads paths, stroke logic, and clean geometry. It does not care whether a screenshot looks tidy if the underlying file is still raster, open, or duplicated.",
          terms: ["vector", "open path", "line colour"],
        }
      : {
          title: "Print files must prove scale and printability",
          body: "A printer needs a watertight model, realistic wall thickness, sensible orientation, and clear dimension proof. Appearance alone is not enough.",
          terms: ["manifold", "wall thickness", "dimensions"],
        };
  const whatStudentsMiss = !selectedMachine
    ? "Students often jump into upload before choosing the exact process the file needs to survive."
    : isLaser
      ? "Students often think visible artwork is enough, even when the laser actually needs clean vector paths, closed loops, and workshop line rules."
      : "Students often trust how the model looks in CAD and forget that slicers judge thickness, support need, orientation, and real scale.";
  const submissionMicroQuiz = !selectedMachine
    ? null
    : isLaser
      ? {
          question: "What does the laser actually follow when it cuts?",
          options: ["Pixel colours", "Vector paths", "Rendered shadows"],
          answer: "Vector paths",
        }
      : {
          question: "What proves the real size of a 3D print most clearly?",
          options: ["A nice perspective view", "A dimension screenshot", "A colourful render"],
          answer: "A dimension screenshot",
        };
  const heroAssetKey = "heroGuidedSubmit";
  const heroAssetSrc = submissionAssetSrc_(heroAssetKey);
  const coachRobotSrc = submissionAssetSrc_(isPrinter ? "coachRobotThink" : "coachRobotWave");
  const fileAnalysisPayload = React.useMemo(() => ({
    fileName: file?.name || fileReference.trim(),
    file_reference: fileReference.trim() || file?.name || "",
    file_url: fileReference.trim(),
    machine,
    machineLabel: selectedMachine?.kind || selectedMachine?.name || "",
    material,
    materialThickness: String(material || "").match(/\b\d+(\.\d+)?\s*mm\b/i)?.[0] || "",
    dimension_reference: dimensionReference.trim(),
    design_intention: brief.trim(),
    brief: brief.trim(),
    dataMode: demoMode ? "PUBLIC_DEMO" : "SCHOOL_INTERNAL",
    svgText: localSvgText.trim(),
  }), [brief, demoMode, dimensionReference, file, fileReference, localSvgText, machine, material, selectedMachine]);
  const fileAnalysis = React.useMemo(() => {
    if (!window.ReadyLoopFileAnalysis?.analyseAvailableSubmissionFile) return null;
    return window.ReadyLoopFileAnalysis.analyseAvailableSubmissionFile(fileAnalysisPayload);
  }, [fileAnalysisPayload]);
  const fileAnalysisIssues = fileAnalysis?.detectedIssues || [];
  const fileAnalysisBlockers = fileAnalysisIssues.filter(issue => issue.severity === "BLOCKER");
  const fileAnalysisModeLabel = fileAnalysis?.mode === "CONTENT_ANALYSIS"
    ? "Content analysis"
    : fileAnalysis?.mode === "METADATA_OR_REFERENCE_CHECK"
      ? "Metadata/reference check"
      : "Checklist guidance";
  const fileAnalysisPrimaryNextAction = fileAnalysis?.nextActions?.[0]
    || (fileAnalysisBlockers.length
      ? "Fix the first blocker before submitting, then re-run the check."
      : "Do one final self-check, then submit for technician review.");

  // Allowed machines by pathway
  const allowedMachines = pathway === "dt"
    ? Object.values(MACHINES)
    : Object.values(MACHINES);

  const missingFields = [
    !title.trim() && "project title",
    !brief.trim() && "design intention",
    !machine && "machine",
    !material && "material",
    !hasFileEvidence && "design file or Drive reference",
    fileReference.trim() && !fileReferenceValid && "valid Google Drive link or demo filename",
    pathway === "special" && !teacher.trim() && "teacher / sponsor email",
    isPrinter && !hasDimensionEvidence && "dimension screenshot or reference",
    isPrinter && dimensionReference.trim() && !dimensionReferenceValid && "valid dimension screenshot reference",
  ].filter(Boolean);

  React.useEffect(() => {
    if (!selectedMachine || !material) {
      setCoachPanel("why");
      return;
    }
    if (!hasFileEvidence || !title.trim() || !brief.trim() || !hasDimensionEvidence) {
      setCoachPanel("check");
      return;
    }
    setCoachPanel("machine");
  }, [selectedMachine, material, hasFileEvidence, hasDimensionEvidence, title, brief]);

  React.useEffect(() => {
    setSubmitQuizAnswer(null);
  }, [machine, pathway]);

  const handleSubmit = () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    setSharingWarning(false);

    const doCreate = (driveId, driveUrl, sharingFailed, thumbDriveId, fileReferenceValue = "") => {
      if (sharingFailed) setSharingWarning(true);
      const payload = {
        title: title.trim(),
        pathway,
        machine,
        material,
        brief: brief.trim(),
        teacher_email: teacher.trim() || null,
        file_drive_id: driveId || null,
        file_url: driveUrl || null,
        file_reference: fileReferenceValue || file?.name || driveUrl || null,
        thumbnail_drive_id: thumbDriveId || null,
        dimension_reference: dimensionReference.trim() || null,
        data_mode: demoMode ? "DEMO" : "LIVE",
        ai_summary: fileAnalysis
          ? `${fileAnalysis.mode}: ${(fileAnalysis.detectedIssues || []).length} issue(s), ${(fileAnalysis.unsupportedChecks || []).length} unsupported/manual check(s). ${fileAnalysis.aiBoundaryMessage || FILE_ANALYSIS_HUMAN_BOUNDARY}`
          : (coachNow?.body || null),
        fileAnalysis: fileAnalysis || null,
        file_analysis_json: fileAnalysis ? JSON.stringify(fileAnalysis) : "",
        pre_submit_issue_codes: fileAnalysis ? (fileAnalysis.detectedIssues || []).map(issue => issue.issueCode).filter(Boolean) : [],
        originalSubmissionId: revisionSourceJob?.originalSubmissionId || revisionSourceJob?.original_submission_id || revisionSourceJob?.id || null,
        revisionNumber,
        resubmittedAt: revisionSourceJob ? new Date().toISOString() : null,
        previousIssueCodes: revisionIssueCodes,
        // student_email / student_name / year / class are resolved server-side
        // from the authenticated actor's Users sheet row — never sent by the client.
      };
      API.createJob(payload)
        .then((job) => { setSubmitting(false); onSubmit(job); })
        .catch(err => { setSubmitting(false); setSubmitError(String(err)); });
    };

    const uploadScreenshot = (driveId, driveUrl, sharingFailed) => {
      if (screenshotFile && screenshotFile._base64) {
        API.uploadFile(screenshotFile._base64, screenshotFile.name)
          .then(r => doCreate(driveId, driveUrl, sharingFailed || r.sharingFailed, r.driveId, fileReference.trim()))
          .catch(() => doCreate(driveId, driveUrl, sharingFailed, null, fileReference.trim()));
      } else {
        const dimensionEvidence = driveEvidenceFromReference_(dimensionReference, demoMode);
        doCreate(driveId, driveUrl, sharingFailed, dimensionEvidence.driveId, fileReference.trim());
      }
    };

    if (file && file._base64) {
      API.uploadFile(file._base64, file.name)
        .then(result => uploadScreenshot(result.driveId, result.url, result.sharingFailed))
        .catch(err => { setSubmitting(false); setSubmitError("File upload failed: " + String(err)); });
    } else {
      const evidence = driveEvidenceFromReference_(fileReference, demoMode);
      if (!evidence.driveId) {
        setSubmitting(false);
        setSubmitError("Use a Google Drive file link here, or upload a file directly.");
        return;
      }
      uploadScreenshot(evidence.driveId, evidence.url, false);
    }
  };

  return (
    <div className="dt-guided-submit-shell" style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 32px 80px" }}>
      {revisionSourceJob ? (
        <Card padding={14} style={{ marginBottom: 16, background: "var(--accent-soft)", borderColor: "color-mix(in oklab, var(--accent) 24%, white)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <div>
              <div className="small-caps" style={{ marginBottom: 4 }}>Revision resubmission</div>
              <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.5 }}>
                This upload is linked to {revisionSourceJob.id}. Revision #{revisionNumber} keeps the previous issue codes connected to the new file.
              </div>
            </div>
            <span className="chip" style={{ background: "var(--ink-0)", color: "var(--accent-ink)" }}>
              {revisionIssueCodes.length ? revisionIssueCodes.join(", ") : "No issue code"}
            </span>
          </div>
        </Card>
      ) : null}
      <Card padding={0} className="dt-guided-submit-hero" style={{ overflow: "hidden", marginBottom: 22, borderRadius: 24, boxShadow: "var(--shadow-pop)" }}>
        <div className="dt-student-hero-grid" style={{ alignItems: "stretch" }}>
          <div style={{ padding: "24px 26px 20px" }}>
            <div className="small-caps" style={{ marginBottom: 10, color: "var(--accent-ink)" }}>Guided upload flow</div>
            <h1 style={{ fontSize: 36, margin: "0 0 8px", letterSpacing: -1.35, lineHeight: 0.98 }}>
              Submit with understanding,<br />
              not with guesswork.
            </h1>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.56, maxWidth: 500 }}>
              Choose the workflow, run one calm check, then upload when you can explain why the file is ready for the workshop.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
              <span style={{ padding: "8px 12px", borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent-ink)", fontSize: 12.5, fontWeight: 700 }}>
                {selectedMachine ? selectedMachine.kind : "Pick a machine first"}
              </span>
              <span style={{ padding: "8px 12px", borderRadius: 999, background: "var(--ink-50)", color: "var(--ink-600)", fontSize: 12.5, fontWeight: 700 }}>
                {missingFields.length ? `${missingFields.length} checks still open` : "Ready to upload"}
              </span>
              <span style={{ padding: "8px 12px", borderRadius: 999, background: "oklch(97% 0.04 50)", color: "oklch(56% 0.15 50)", fontSize: 12.5, fontWeight: 700 }}>
                {pathway === "special" ? "Extended request" : "DT class build"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
              <Button variant="default" size="sm" icon="arrow-left" onClick={onCancel}>Back to studio</Button>
              <Button variant="ghost" size="sm" icon="message" onClick={() => onOpenAsk(submissionCoachPrompt_("how to use this guided upload flow", "this DT submission"))}>Ask upload guide</Button>
              <Button variant="ghost" size="sm" icon="sparkles" onClick={runCoachDemo}>Try Demo</Button>
            </div>
          </div>
          <div style={{ minHeight: 206, position: "relative", background: "linear-gradient(135deg, rgba(234,240,255,1), rgba(255,241,232,0.98))", overflow: "hidden" }}>
            {heroAssetSrc ? (
              <ZoomableImage
                src={heroAssetSrc}
                alt={isPrinter ? "3D printing workspace preview" : "Laser cutting workspace preview"}
                caption={`${isPrinter ? "3D printing workspace preview" : "Laser cutting workspace preview"}. The guided upload instructions remain visible as HTML text beside the image.`}
                className="rl-zoomable-image--absolute rl-zoomable-image--fill"
                imageClassName="rl-image--hero-contain"
                imageStyle={{ width: "100%", height: "100%", objectFit: "contain", padding: 8, boxSizing: "border-box", display: "block" }}
              />
            ) : null}
            <div style={{ position: "absolute", inset: 20, borderRadius: 22, background: "rgba(255,255,255,0.32)", border: "1px solid rgba(130,96,250,0.16)", backdropFilter: "blur(2px)" }} />
            <div style={{ position: "absolute", left: 24, top: 22, right: 24, display: "grid", gap: 10 }}>
              <div style={{ padding: "12px 14px", borderRadius: 18, background: "rgba(255,255,255,0.9)", border: "1px solid rgba(130,96,250,0.16)", display: "grid", gridTemplateColumns: coachRobotSrc ? "1fr 64px" : "1fr", gap: 12, alignItems: "center" }}>
                <div>
                  <div className="small-caps" style={{ marginBottom: 6 }}>Studio coach</div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{coachNow.title}</div>
                  <div style={{ fontSize: 12, color: "var(--ink-600)", lineHeight: 1.5 }}>{coachNow.body}</div>
                </div>
                {coachRobotSrc ? (
                  <img
                    className="rl-image--coach-badge"
                    src={coachRobotSrc}
                    alt="Studio coach robot"
                    style={{ width: 64, height: 64, objectFit: "contain", justifySelf: "end", filter: "drop-shadow(0 10px 18px rgba(20,24,30,0.1))" }}
                  />
                ) : null}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
                {coachGuideSteps.map(step => (
                  <div key={step.key} style={{
                    padding: "12px 12px 10px",
                    borderRadius: 16,
                    background: step.active ? "rgba(130,96,250,0.18)" : "rgba(255,255,255,0.88)",
                    border: step.active ? "1px solid rgba(130,96,250,0.28)" : "1px solid rgba(20,24,30,0.08)",
                    boxShadow: step.active ? "0 10px 22px rgba(92,77,255,0.12)" : "none",
                  }}>
                    <div className="mono" style={{ fontSize: 10.5, color: step.active ? "var(--accent-ink)" : "var(--ink-500)", marginBottom: 4 }}>
                      {step.done ? "done" : step.active ? "now" : "next"}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{step.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card padding={20} style={{ marginBottom: 22, borderRadius: 24, background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
          <div>
            <div className="small-caps" style={{ marginBottom: 6, color: "var(--accent-ink)" }}>Submission as learning</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Move through one calm studio sequence.</div>
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>Understand → Check → Prove → Submit</div>
        </div>
        <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 16 }}>
          This upload should feel like guided practice. Learn one key rule, catch one likely mistake, and only then move into the real submission.
        </div>
        <div className="dt-submission-step-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          marginBottom: 16,
        }}>
          {submitSteps.map(step => (
            <SubmitStepCard key={step.num} step={step} />
          ))}
        </div>
        <div className="dt-studio-submit-learning-grid">
          <SubmissionLearningPromptCard
            eyebrow="Key rule"
            title={keyRuleCard.title}
            body={keyRuleCard.body}
            footer={(keyRuleCard.terms || []).join(" · ")}
            accent="var(--accent)"
            mediaKey={!selectedMachine ? null : isLaser ? "lessonVectorRaster" : "lesson3dPrintBasics"}
            mediaAlt={isLaser ? "Vector versus raster concept visual" : "Printable versus non-manifold model visual"}
            mediaFit="contain"
          />
          <SubmissionLearningPromptCard
            eyebrow="Students often miss"
            title="What causes weak submissions?"
            body={whatStudentsMiss}
            footer={selectedMachine ? (isLaser ? "Vector logic · line rules" : "Scale proof · printability") : "Pick a workflow first"}
            accent="oklch(72% 0.16 48)"
            mediaKey={!selectedMachine ? null : isLaser ? "issueOpenPathPreview" : "sampleStlAnalysisVisual"}
            mediaAlt={isLaser ? "Open versus closed path mistake visual" : "3D print model validation visual"}
            mediaFit="contain"
          />
          <SubmissionLearningPromptCard
            eyebrow="What the workshop reads"
            title={machinePerspective?.label || "What the reviewer needs"}
            body={(machinePerspective?.reads || coachQuickQuestions || []).slice(0, 2).join(" ")}
            footer={selectedMachine ? "Use this when you explain your file." : "Choose the machine to unlock the right view."}
            accent="oklch(67% 0.14 225)"
            mediaKey={!selectedMachine ? null : isLaser ? "sampleSvgAnalysisVisual" : "sampleStlAnalysisVisual"}
            mediaAlt={isLaser ? "Laser workshop preview" : "3D print workshop preview"}
            mediaFit="contain"
          />
        </div>
      </Card>

      {/* Pathway */}
      <div style={{ marginBottom: 20 }}>
        <FieldLabel>Which pathway matches this build?</FieldLabel>
        <div className="dt-pathway-grid">
          <PathwayCard
            active={pathway === "dt"} onClick={() => setPathway("dt")}
            label="DT class build" icon="book"
            desc={`Your regular Design & Technology work. ${year} rules and learning cues apply automatically.`}
          />
          <PathwayCard
            active={pathway === "special"} onClick={() => setPathway("special")}
            label="Extended / special request" icon="compass"
            desc="Competitions, clubs, and cross-curricular builds. Needs a teacher to back it."
          />
        </div>
      </div>

      <div className="dt-form-grid">
        {/* LEFT — form */}
        <div>
          <div className="dt-studio-submit-form-stack">
            <Card padding={22} style={{ borderRadius: 24 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                <div>
                  <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Step 1</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>Choose the workflow first.</div>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>Machine rules come before upload.</div>
              </div>
              <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 16 }}>
                Pick the exact process so the studio can show the right DT checks, vocabulary, and common mistakes.
              </div>
              <div style={{ marginBottom: 18 }}>
                <FieldLabel required>Machine</FieldLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {allowedMachines.map(m => {
                    const on = machine === m.id;
                    return (
                      <div key={m.id} onClick={() => { setMachine(m.id); setMaterial(""); setCoachPanel("check"); }}
                        style={{
                          padding: 14,
                          border: on ? "2px solid var(--ink-900)" : "1px solid var(--ink-200)",
                          borderRadius: "var(--radius)",
                          cursor: "pointer",
                          background: on ? "var(--ink-50)" : "var(--ink-0)",
                          transition: "border-color 120ms, transform 120ms",
                        }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                          <Icon name={m.kind === "Laser cutter" ? "laser" : "printer"} size={18} style={{ color: "var(--ink-700)" }} />
                          <div style={{ fontSize: 13.5, fontWeight: 600 }}>{m.name}</div>
                        </div>
                        <div className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>
                          {m.process} · {m.bed}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedMachine ? (
                <div className="dt-studio-two-up">
                  <div>
                    <FieldLabel required>Material</FieldLabel>
                    <select value={material} onChange={e => setMaterial(e.target.value)}
                      style={{
                        width: "100%", padding: "9px 12px", fontSize: 13.5,
                        border: "1px solid var(--ink-200)", borderRadius: "var(--radius)",
                        background: "var(--ink-0)",
                      }}>
                      <option value="">Pick a material…</option>
                      {isLaser && <>
                        <option>3mm Birch ply</option>
                        <option>3mm MDF</option>
                        <option>3mm Acrylic (clear)</option>
                        <option>3mm Acrylic (black)</option>
                        <option>2mm Card</option>
                      </>}
                      {isPrinter && <>
                        <option>PLA — white</option>
                        <option>PLA — black</option>
                        <option>PLA — grey</option>
                        <option>PETG — clear</option>
                      </>}
                    </select>
                  </div>
                  <div style={{
                    padding: "14px 16px",
                    borderRadius: 16,
                    background: "linear-gradient(135deg, rgba(242,238,255,0.84), rgba(255,255,255,1))",
                    border: "1px solid color-mix(in oklab, var(--accent) 18%, white)",
                  }}>
                    <div className="small-caps" style={{ marginBottom: 6 }}>Key DT rule</div>
                    <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 6 }}>{keyRuleCard.title}</div>
                    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>{keyRuleCard.body}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {(keyRuleCard.terms || []).map((term) => (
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
                </div>
              ) : (
                <div style={{
                  padding: "14px 16px",
                  borderRadius: 16,
                  background: "var(--ink-50)",
                  border: "1px solid var(--ink-150)",
                  fontSize: 12.5,
                  color: "var(--ink-600)",
                  lineHeight: 1.55,
                }}>
                  Pick the machine first so the studio can show the right file logic, workshop checks, and DT terms.
                </div>
              )}
            </Card>

            <Card padding={22} style={{ borderRadius: 24 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                <div>
                  <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Step 2</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>Show the file clearly.</div>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>Give the workshop enough evidence to understand it.</div>
              </div>

              <div className="dt-studio-two-up" style={{ marginBottom: 18 }}>
                <div>
                  <FieldLabel>Project title</FieldLabel>
                  <TextInput placeholder="e.g. Celtic knot wall piece" value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                {pathway === "special" ? (
                  <div>
                    <FieldLabel required hint="They'll get an email to confirm">Teacher / sponsor email</FieldLabel>
                    <TextInput type="email" placeholder="j.okafor@demo.school" value={teacher} onChange={e => setTeacher(e.target.value)} />
                  </div>
                ) : (
                  <div style={{
                    padding: "14px 16px",
                    borderRadius: 16,
                    background: "var(--ink-50)",
                    border: "1px solid var(--ink-150)",
                    fontSize: 12.5,
                    color: "var(--ink-600)",
                    lineHeight: 1.55,
                  }}>
                    <strong>Workshop note:</strong> A short title plus a clear file is usually enough for standard DT class builds. Use the brief box below to explain the design idea or learning goal.
                  </div>
                )}
              </div>

              <div style={{ marginBottom: 18 }}>
                <FieldLabel required hint="A sentence or two helps the reviewer">What are you making, and what are you trying to learn?</FieldLabel>
                <textarea value={brief} onChange={e => setBrief(e.target.value)} rows={3}
                  placeholder="A wall piece inspired by Celtic knots. It's one of a set of 3 — this is the largest."
                  style={{
                    width: "100%", padding: "10px 12px",
                    border: "1px solid var(--ink-200)", borderRadius: "var(--radius)",
                    fontSize: 13.5, resize: "vertical",
                    outline: "none", fontFamily: "inherit",
                  }}
                />
              </div>

              <div className="dt-studio-two-up">
                <div>
                  <FieldLabel required hint={selectedMachine ? `Accepted: ${selectedMachine.files.join(", ")} or a Google Drive link` : "Pick a machine first"}>
                    Your design file or Drive reference
                  </FieldLabel>
                  <FileDrop onPick={setFile} file={file} machine={selectedMachine} />
                  <div style={{ marginTop: 10 }}>
                    <TextInput
                      value={fileReference}
                      onChange={(e) => setFileReference(e.target.value)}
                      placeholder={demoMode ? "Or paste a Drive link / type a demo filename, e.g. maya_laser_panel.svg" : "Or paste a Google Drive file link"}
                    />
                    <div style={{
                      marginTop: 6,
                      fontSize: 11.5,
                      color: fileReference.trim() && !fileReferenceValid ? "var(--s-needs-fix)" : "var(--ink-500)",
                      lineHeight: 1.45,
                    }}>
                      {fileReference.trim() && !fileReferenceValid
                        ? "Use a Google Drive link. In public demo mode, a realistic filename is also accepted as a safe reference."
                        : demoMode
                          ? "Public demo mode saves this as a browser-session reference only. No real Drive folder or student record is changed."
                          : "Live mode stores the Drive file link with the submission metadata."}
                    </div>
                  </div>
                </div>
                <div>
                  {isPrinter ? (
                    <>
                      <FieldLabel required hint="Show the X / Y / Z measurements from your modelling app">
                        Dimension screenshot or reference
                      </FieldLabel>
                      <FileDrop small label="Drop screenshot (PNG/JPG)" onPick={setScreenshotFile} file={screenshotFile} accept="image/*" />
                      <div style={{ marginTop: 10 }}>
                        <TextInput
                          value={dimensionReference}
                          onChange={(e) => setDimensionReference(e.target.value)}
                          placeholder={demoMode ? "Or type/paste a demo dimension screenshot reference" : "Or paste a Drive link to the dimension screenshot"}
                        />
                        <div style={{
                          marginTop: 6,
                          fontSize: 11.5,
                          color: dimensionReference.trim() && !dimensionReferenceValid ? "var(--s-needs-fix)" : "var(--ink-500)",
                          lineHeight: 1.45,
                        }}>
                          {dimensionReference.trim() && !dimensionReferenceValid
                            ? "Use a Google Drive link. In public demo mode, an image/PDF filename is also accepted as a safe reference."
                            : demoMode
                              ? "Public demo mode keeps this as dimension evidence metadata only. No real Drive upload is performed."
                              : "Live mode stores this as supporting dimension evidence for human review."}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div style={{
                      padding: "14px 16px",
                      borderRadius: 16,
                      background: "linear-gradient(135deg, rgba(255,243,236,0.8), rgba(255,255,255,1))",
                      border: "1px solid color-mix(in oklab, oklch(72% 0.16 48) 24%, white)",
                    }}>
                      <div className="small-caps" style={{ marginBottom: 6, color: "oklch(56% 0.15 50)" }}>What students often miss</div>
                      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>The workshop reads geometry, not screenshots.</div>
                      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>
                        A laser file can look fine as a picture but still fail because of open paths, colour mapping, or duplicate lines.
                      </div>
                      <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(submissionCoachPrompt_("why a laser file can look fine but still fail fabrication", "the laser-cut workflow"))}>
                        Show me why
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div style={{
                marginTop: 18,
                padding: "16px 16px",
                borderRadius: 18,
                background: "linear-gradient(135deg, rgba(240,249,255,0.82), rgba(255,255,255,1))",
                border: "1px solid color-mix(in oklab, var(--accent) 16%, white)",
              }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
                  <div>
                    <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 4 }}>Bounded file analysis</div>
                    <div style={{ fontSize: 16, fontWeight: 800 }}>{fileAnalysisModeLabel}</div>
                  </div>
                  <span className="chip" style={{ background: fileAnalysisBlockers.length ? "var(--s-needs-fix-bg)" : "var(--ink-0)", color: fileAnalysisBlockers.length ? "var(--s-needs-fix)" : "var(--accent-ink)" }}>
                    {fileAnalysisIssues.length} issue{fileAnalysisIssues.length === 1 ? "" : "s"} found
                  </span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>
                  ReadyLoop separates checklist guidance, metadata/reference checks, and real content analysis. A Drive link or filename is not treated as hidden file inspection; pasted/sample SVG text can be analysed locally in this public demo, and no Drive file is fetched.
                </div>
                <div style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid color-mix(in oklab, var(--accent) 18%, white)",
                  background: "rgba(255,255,255,0.78)",
                  marginBottom: 12,
                }}>
                  <div className="small-caps" style={{ marginBottom: 4, color: "var(--accent-ink)" }}>Best next action</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
                    {fileAnalysisPrimaryNextAction}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                  {Object.entries(READYLOOP_SAMPLE_SVG_ANALYSIS).map(([key, sample]) => (
                    <Button key={key} size="sm" variant="ghost" onClick={() => setLocalSvgText(sample.text)}>
                      {sample.label}
                    </Button>
                  ))}
                  {localSvgText ? (
                    <Button size="sm" variant="ghost" onClick={() => setLocalSvgText("")}>
                      Clear SVG content
                    </Button>
                  ) : null}
                </div>
                <textarea
                  value={localSvgText}
                  onChange={(e) => setLocalSvgText(e.target.value)}
                  rows={localSvgText ? 4 : 2}
                  placeholder="Optional: paste safe SVG markup for local/demo content analysis. No Drive file is fetched and no file is uploaded."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid var(--ink-200)",
                    borderRadius: 14,
                    fontSize: 12.5,
                    resize: "vertical",
                    fontFamily: "var(--font-mono)",
                    outline: "none",
                    marginBottom: 12,
                  }}
                />
                {fileAnalysis ? (
                  <div style={{ display: "grid", gap: 10 }}>
                    {(fileAnalysis.detectedIssues || []).slice(0, 4).map(issue => (
                      <div key={`${issue.issueCode}-${issue.evidence}`} style={{
                        padding: "10px 12px",
                        borderRadius: 12,
                        border: "1px solid var(--ink-150)",
                        background: issue.severity === "BLOCKER" ? "var(--s-needs-fix-bg)" : "var(--ink-0)",
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                          <strong style={{ fontSize: 12.5, color: "var(--ink-800)" }}>{issue.issueCode}</strong>
                          <span className="mono" style={{ fontSize: 10.5, color: issue.severity === "BLOCKER" ? "var(--s-needs-fix)" : "var(--ink-500)" }}>{issue.severity}</span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--ink-600)", lineHeight: 1.5 }}>
                          {issue.evidence} {issue.suggestedFix ? `Next: ${issue.suggestedFix}` : ""}
                        </div>
                      </div>
                    ))}
                    {(fileAnalysis.unsupportedChecks || []).length ? (
                      <div style={{ fontSize: 12, color: "var(--ink-500)", lineHeight: 1.55 }}>
                        <strong>Manual checks still needed:</strong> {(fileAnalysis.unsupportedChecks || []).slice(0, 2).join(" ")}
                      </div>
                    ) : null}
                    <div style={{ fontSize: 12, color: "var(--ink-500)", lineHeight: 1.55 }}>
                      {fileAnalysis.aiBoundaryMessage || FILE_ANALYSIS_HUMAN_BOUNDARY}
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: "var(--ink-500)" }}>File-analysis utilities are not loaded yet; checklist guidance still applies.</div>
                )}
              </div>
            </Card>

            <Card padding={22} style={{ borderRadius: 24 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                <div>
                  <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Step 3</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>Pause before you submit.</div>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>One concept check can prevent a weak upload.</div>
              </div>

              {selectedMachine && submissionMicroQuiz ? (
                <div className="dt-studio-submit-quiz-grid" style={{ marginBottom: 18 }}>
                  <div className="dt-guided-submit-quiz-card" style={{
                    padding: "16px 16px 14px",
                    borderRadius: 16,
                    background: "linear-gradient(135deg, rgba(242,238,255,0.82), rgba(255,255,255,1))",
                    border: "1px solid color-mix(in oklab, var(--accent) 16%, white)",
                  }}>
                    <div className="small-caps" style={{ marginBottom: 6, color: "var(--accent-ink)" }}>Quick revision check</div>
                    <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>{submissionMicroQuiz.question}</div>
                    <div style={{ display: "grid", gap: 8 }}>
                      {submissionMicroQuiz.options.map((option) => {
                        const active = submitQuizAnswer === option;
                        const isCorrect = active && option === submissionMicroQuiz.answer;
                        const isWrong = active && option !== submissionMicroQuiz.answer;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setSubmitQuizAnswer(option)}
                            style={{
                              padding: "10px 12px",
                              borderRadius: 12,
                              border: isCorrect ? "1px solid color-mix(in oklab, var(--s-approved) 35%, white)" : isWrong ? "1px solid color-mix(in oklab, var(--s-needs-fix) 35%, white)" : "1px solid var(--ink-150)",
                              background: isCorrect ? "oklch(96% 0.04 160)" : isWrong ? "oklch(97% 0.04 35)" : "var(--ink-0)",
                              color: isCorrect ? "oklch(40% 0.09 160)" : isWrong ? "oklch(50% 0.16 35)" : "var(--ink-700)",
                              fontSize: 12.75,
                              fontWeight: 600,
                              textAlign: "left",
                              cursor: "pointer",
                            }}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    {submitQuizAnswer && (
                      <div style={{
                        marginTop: 12,
                        padding: "11px 12px",
                        borderRadius: 12,
                        background: submitQuizAnswer === submissionMicroQuiz.answer ? "oklch(96% 0.04 160)" : "oklch(97% 0.04 35)",
                        color: submitQuizAnswer === submissionMicroQuiz.answer ? "oklch(40% 0.09 160)" : "oklch(50% 0.16 35)",
                        fontSize: 12.5,
                        lineHeight: 1.55,
                      }}>
                        {submitQuizAnswer === submissionMicroQuiz.answer
                          ? `Correct. ${isLaser ? "CAM for laser cutting means preparing clean vector paths and line logic the machine can follow." : "A dimension screenshot proves real scale before the slicer turns the model into print instructions."}`
                          : `Try once more. ${isLaser ? "The laser follows paths, not the appearance of the artwork." : "The printer needs proof of physical size and printability, not only a good-looking render."}`}
                      </div>
                    )}
                  </div>
                  <div className="dt-guided-submit-learning-grid">
                    <SubmissionLearningPromptCard
                      eyebrow="What this teaches you"
                      title={isLaser ? "CAM is preparation for machine action." : "Print readiness is part of CAM logic."}
                      body={isLaser
                        ? "In a laser workflow, CAD creates the shapes and CAM prepares those shapes as toolpaths, colours, and clean vector decisions the cutter can actually follow."
                        : "In a print workflow, CAD creates the model and CAM happens when the model becomes a real print plan with scale, orientation, supports, and slicing decisions."}
                      footer={isLaser ? "CAD · CAM · vector · toolpath" : "CAD · CAM · STL · slicing"}
                      accent="var(--accent)"
                      mediaKey="submitCamPrepVisual"
                      mediaAlt={isLaser ? "CAD to CAM preparation preview" : "CAD to print preparation preview"}
                      mediaFit="contain"
                    />
                    <SubmissionLearningPromptCard
                      eyebrow="Before you upload, confirm this"
                      title={isLaser ? "Can the workshop read your cut logic?" : "Can the workshop verify your print logic?"}
                      body={isLaser
                        ? "Make sure the file proves what should cut, what should engrave, and why the geometry is clean enough to machine safely."
                        : "Make sure the upload proves the real dimensions, the likely support need, and why the model should print successfully at school scale."}
                      footer={isLaser ? "line colour · open path · duplicate lines" : "dimensions · support · wall thickness"}
                      accent="oklch(72% 0.16 48)"
                      mediaKey={isLaser ? "submitUploadCheckLaser" : "submitUploadCheckPrint"}
                      mediaAlt={isLaser ? "Laser pre-submit guide preview" : "3D print pre-submit guide preview"}
                      mediaFit="contain"
                    />
                  </div>
                </div>
              ) : null}

              <div style={{
                padding: "14px 16px",
                borderRadius: 16,
                background: "var(--ink-50)",
                border: "1px solid var(--ink-150)",
                marginBottom: 18,
              }}>
                <div className="small-caps" style={{ marginBottom: 6 }}>Confidence before submit</div>
                <div style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 6 }}>
                  {isLaser ? "Can you explain the laser logic?" : isPrinter ? "Can you explain the print logic?" : "Pick the workflow, then explain the logic."}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.6, display: "grid", gap: 6 }}>
                  <li>{isLaser ? "I know what should cut, engrave, or be ignored." : isPrinter ? "I know what proves printability, not just appearance." : "I know which machine this file is meant for."}</li>
                  <li>{isLaser ? "I can explain why vector paths matter more than a screenshot." : isPrinter ? "I can explain why size proof and orientation matter to the printer." : "I can explain what the workshop needs to read first."}</li>
                  <li>{isLaser ? "I know which line or path issue would stop this file." : isPrinter ? "I know which mesh or wall issue would stop this file." : "I know which likely mistake to check before upload."}</li>
                </ul>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
                <Button variant="primary" size="lg" icon="send" onClick={handleSubmit} disabled={!canSubmit || submitting}>
                  {submitting ? "Submitting…" : "Submit for feedback"}
                </Button>
                <Button variant="ghost" size="lg" onClick={onCancel} disabled={submitting}>Cancel</Button>
                {!canSubmit && missingFields.length > 0 && (
                  <span style={{ fontSize: 12.5, color: "var(--ink-500)" }}>
                    Still needed: {missingFields.join(", ")}.
                  </span>
                )}
              </div>
              {sharingWarning && (
                <div style={{ marginTop: 12, padding: "10px 14px", background: "oklch(96% 0.05 70)", borderRadius: "var(--radius)", border: "1px solid oklch(80% 0.08 70)", fontSize: 13, color: "oklch(40% 0.1 70)" }}>
                  Your file uploaded but the sharing link may not be accessible yet. Your technician has been notified, and they can fix this manually if needed.
                </div>
              )}
              {submitError && (
                <div style={{ marginTop: 12, padding: "10px 14px", background: "var(--s-needs-fix-bg)", borderRadius: "var(--radius)", border: "1px solid var(--s-needs-fix)", fontSize: 13, color: "var(--s-needs-fix)" }}>
                  Submission failed: {submitError}. Please try again or contact your technician.
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* RIGHT — live rules */}
        <aside>
          <div style={{
            position: "sticky", top: 72,
            border: "var(--border)", borderRadius: "var(--radius-lg)",
            background: "var(--ink-0)", overflow: "hidden",
          }}>
            <div style={{
              padding: "14px 18px",
              borderBottom: "var(--border)",
              background: "var(--ink-50)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon name="book" size={15} style={{ color: "var(--accent-ink)" }} />
                <span style={{ fontSize: 13, fontWeight: 600 }}>Pre-submit coach</span>
              </div>
              <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{year}</span>
            </div>
            <div style={{ padding: 18 }}>
              <div style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
                border: "1px solid var(--ink-150)",
                marginBottom: 14,
              }}>
                <div className="small-caps" style={{ marginBottom: 6 }}>Right now</div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4, lineHeight: 1.35 }}>{coachNow.title}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 8 }}>{coachNow.body}</div>
                <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)" }}>{coachNow.meta}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
                {coachGuideSteps.map(step => (
                  <CoachStageChip key={step.key} step={step} />
                ))}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>
                Follow the highlighted step first. The other tabs stay here only when you want deeper explanation.
              </div>
              <RuleRow
                label="Size limit"
                value={isLaser ? rules.laser_max : isPrinter ? rules.print_max : "—"}
                dim={!selectedMachine}
              />
              <RuleRow
                label="File types"
                value={selectedMachine ? selectedMachine.files.join(", ") : "—"}
                dim={!selectedMachine}
              />
              <RuleRow
                label="Review owner"
                value={pathway === "special" ? "Teacher + Technician" : "Technician"}
              />
              <RuleRow
                label="Est. turnaround"
                value={pathway === "special" ? "5–7 school days" : "2–3 school days"}
              />
              <div style={{ marginTop: 16, marginBottom: 14 }}>
                <Segmented
                  value={coachPanel}
                  onChange={setCoachPanel}
                  size="sm"
                  options={[
                    { value: "check", label: "Do now", icon: "check" },
                    { value: "why", label: "Why", icon: "book" },
                    { value: "machine", label: "Machine sees", icon: selectedMachine ? (isLaser ? "laser" : "printer") : "eye" },
                    { value: "avoid", label: "Avoid this", icon: "warn" },
                  ]}
                />
              </div>

              {coachPanel === "why" && (
                <>
                  <div style={{
                    padding: "12px 14px",
                    borderRadius: 10,
                    background: "var(--ink-50)",
                    border: "1px solid var(--ink-150)",
                    marginBottom: 14,
                  }}>
                    <div className="small-caps" style={{ marginBottom: 6 }}>Why this rule exists</div>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, display: "grid", gap: 6 }}>
                      {whyBullets.map(point => <li key={point}>{point}</li>)}
                    </ul>
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={showWhyDetails ? "chevron-down" : "chevron-right"}
                      onClick={() => setShowWhyDetails(!showWhyDetails)}
                    >
                      {showWhyDetails ? "Hide deeper explanation" : "Show deeper explanation"}
                    </Button>
                  </div>
                  {showWhyDetails && selectedMachine && (
                    <AIExplainer label={`why this ${selectedMachine.kind.toLowerCase()} has that limit`} style={{ marginBottom: 14 }}>
                      {isLaser
                        ? <>The <strong>{selectedMachine.name}</strong> actually has a {selectedMachine.bed} bed, but your year group is capped at <strong>{rules.laser_max}</strong>. That is a teaching choice, not a hardware problem. Smaller pieces cut faster, waste less material, and let you practise the right workshop habits first.</>
                        : <>The <strong>{selectedMachine.name}</strong> prints up to {selectedMachine.bed}, but your year is capped at <strong>{rules.print_max}</strong>. That keeps prints realistic for a school workflow instead of turning one model into a multi-day machine block.</>
                      }
                    </AIExplainer>
                  )}
                  <div style={{ padding: "12px 14px", border: "1px dashed var(--ink-200)", borderRadius: "var(--radius)", background: "var(--ink-0)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <Icon name="sparkles" size={14} style={{ color: "var(--ai-ink)" }} />
                      <span style={{ fontSize: 12, fontWeight: 500 }}>Need a concept check?</span>
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.5, display: "grid", gap: 5, marginBottom: 8 }}>
                      <li>vector vs raster</li>
                      <li>STL vs 3MF</li>
                      <li>why the workshop limit exists</li>
                    </ul>
                    <Button size="sm" variant="default" icon="message" onClick={() => onOpenAsk(submissionCoachPrompt_("what to learn before I finish this upload", "this DT submission"))}>Open learning guide</Button>
                  </div>
                </>
              )}

              {coachPanel === "check" && (
                <>
                  <div className="small-caps" style={{ marginBottom: 8 }}>{coach.headline}</div>
                  <div style={{ display: "grid", gap: 10 }}>
                    {visibleChecks.map(check => (
                      <div key={check.title} style={{
                        padding: "10px 12px",
                        borderRadius: 10,
                        background: "var(--ink-50)",
                        border: "1px solid var(--ink-150)",
                      }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>{check.title}</div>
                        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 8 }}>
                          {check.whyItMatters || check.body}
                        </div>
                        {(check.quickChecks || []).length > 0 && (
                          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "var(--ink-700)", lineHeight: 1.55, display: "grid", gap: 5, marginBottom: 8 }}>
                            {(check.quickChecks || []).slice(0, 2).map(point => <li key={point}>{point}</li>)}
                          </ul>
                        )}
                        {(check.terms || []).length > 0 && (
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                            {(check.terms || []).slice(0, 4).map(term => (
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
                        <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(check.prompt)} style={{ color: "var(--ai-ink)" }}>
                          Open walkthrough
                        </Button>
                      </div>
                    ))}
                  </div>
                  {(coach.checks || []).length > visibleChecks.length && (
                    <div style={{ marginTop: 12 }}>
                      <Button size="sm" variant="ghost" onClick={() => setShowAllCoachChecks(!showAllCoachChecks)}>
                        {showAllCoachChecks ? "Show fewer checks" : `Show all ${(coach.checks || []).length} checks`}
                      </Button>
                    </div>
                  )}
                </>
              )}

              {coachPanel === "machine" && (
                <>
                  <div className="small-caps" style={{ marginBottom: 8 }}>
                    {machinePerspective?.label || "What the machine sees"}
                  </div>
                  <div style={{ display: "grid", gap: 10 }}>
                    <CoachLensCard
                      label="It reads"
                      items={(machinePerspective?.reads || whyBullets).slice(0, 3)}
                      tone="accent"
                    />
                    <CoachLensCard
                      label="It ignores"
                      items={(machinePerspective?.ignores || [
                        "A neat-looking screen preview if the underlying file logic is wrong.",
                        "Private assumptions that only you know but the submission does not show.",
                      ]).slice(0, 2)}
                      tone="soft"
                    />
                    <CoachLensCard
                      label="Best proof to show"
                      items={(machinePerspective?.prove || coachQuickQuestions).slice(0, 3)}
                      tone="plain"
                    />
                  </div>
                  {coachTerms.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <div className="small-caps" style={{ marginBottom: 6 }}>DT terms in this check</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {coachTerms.map(term => (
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
                  <div style={{ marginTop: 12 }}>
                    <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(submissionCoachPrompt_(
                      machinePerspective?.label || "what this machine checks before submission",
                      selectedMachine?.kind || "this DT workflow"
                    ))} style={{ color: "var(--ai-ink)" }}>
                      Ask what this machine checks
                    </Button>
                  </div>
                </>
              )}

              {coachPanel === "avoid" && (
                <>
                  <div className="small-caps" style={{ marginBottom: 8 }}>Mistakes students often miss</div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {visibleMistakes.map(item => (
                      <div key={item.code} style={{
                        padding: "10px 12px",
                        borderRadius: 10,
                        background: "var(--ink-0)",
                        border: "1px solid var(--ink-150)",
                      }}>
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 600 }}>{item.title}</div>
                          <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{item.code}</span>
                        </div>
                        <div style={{ display: "grid", gap: 8, marginBottom: 8 }}>
                          <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
                            <strong>What students often do:</strong> {item.whatStudentsOftenDo || item.summary}
                          </div>
                          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
                            <strong>Why it fails:</strong> {item.whyItFails || item.whyItMatters}
                          </div>
                          {item.howToCheckNextTime?.[0] && (
                            <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
                              <strong>Check next time:</strong> {item.howToCheckNextTime[0]}
                            </div>
                          )}
                        </div>
                        {(item.dtTerms || []).length > 0 && (
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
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
                        <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(item.askPrompt)} style={{ color: "var(--ai-ink)" }}>
                          Why this happens
                        </Button>
                      </div>
                    ))}
                  </div>
                  {coachMistakePreview?.nextLearningStep && (
                    <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
                      <strong>What this teaches you about DT:</strong> {coachMistakePreview.nextLearningStep}
                    </div>
                  )}
                  {(coach.commonMistakes || []).length > visibleMistakes.length && (
                    <div style={{ marginTop: 12 }}>
                      <Button size="sm" variant="ghost" onClick={() => setShowMoreMistakes(!showMoreMistakes)}>
                        {showMoreMistakes ? "Show fewer mistakes" : "Show more mistakes"}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

const SubmitStepCard = ({ step }) => (
  <div style={{
    padding: "12px 14px",
    borderRadius: 12,
    background: "var(--ink-0)",
    border: "1px solid var(--ink-150)",
  }}>
    <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)", marginBottom: 6 }}>{step.num}</div>
    <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 4, lineHeight: 1.35 }}>{step.title}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{step.body}</div>
  </div>
);

const SubmissionLearningPromptCard = ({ eyebrow, title, body, footer, accent, mediaKey, mediaAlt, mediaFit = "cover" }) => {
  const mediaSrc = mediaKey ? submissionAssetSrc_(mediaKey) : "";

  return (
    <div style={{
      padding: "16px 16px 14px",
      borderRadius: 16,
      background: "var(--ink-0)",
      border: "1px solid color-mix(in oklab, var(--ink-150) 78%, white)",
      boxShadow: "0 10px 22px rgba(20,24,30,0.04)",
    }}>
      {mediaSrc ? (
        <div style={{ marginBottom: 12, borderRadius: 14, overflow: "hidden", border: "1px solid var(--ink-150)", background: "var(--ink-50)", minHeight: mediaFit === "contain" ? 168 : 128 }}>
          <ZoomableImage
            src={mediaSrc}
            alt={mediaAlt || title}
            caption={`${mediaAlt || title}. The surrounding card text contains the readable submission guidance.`}
            imageClassName={mediaFit === "contain" ? "rl-image--card-close" : "rl-image--hero-cover"}
            imageStyle={{ width: "100%", height: mediaFit === "contain" ? 168 : 128, objectFit: mediaFit === "contain" ? "contain" : mediaFit, padding: mediaFit === "contain" ? 8 : 0, boxSizing: "border-box", display: "block" }}
          />
        </div>
      ) : null}
      <div className="small-caps" style={{ marginBottom: 6, color: accent || "var(--accent-ink)" }}>{eyebrow}</div>
      <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 6, lineHeight: 1.35 }}>{title}</div>
      <div style={{ fontSize: 12.75, color: "var(--ink-600)", lineHeight: 1.6 }}>{body}</div>
      {footer ? (
        <div className="mono" style={{ marginTop: 10, fontSize: 10.5, color: "var(--ink-500)" }}>{footer}</div>
      ) : null}
    </div>
  );
};

const CoachStageChip = ({ step }) => (
  <button
    type="button"
    onClick={step.onClick}
    style={{
      padding: "10px 12px",
      borderRadius: 10,
      border: step.active ? "1px solid var(--ink-900)" : "1px solid var(--ink-150)",
      background: step.active ? "var(--ink-900)" : step.done ? "var(--ink-50)" : "var(--ink-0)",
      color: step.active ? "#fff" : "var(--ink-700)",
      textAlign: "left",
      cursor: "pointer",
    }}
  >
    <div className="mono" style={{ fontSize: 10.5, marginBottom: 4, color: step.active ? "rgba(255,255,255,0.82)" : step.done ? "var(--accent-ink)" : "var(--ink-500)" }}>
      {step.done ? "done" : step.active ? "now" : "later"}
    </div>
    <div style={{ fontSize: 13, fontWeight: 600 }}>{step.label}</div>
  </button>
);

const CoachLensCard = ({ label, items, tone = "plain" }) => {
  const palette = {
    accent: { bg: "linear-gradient(135deg, rgba(92,128,214,0.10), rgba(255,255,255,1))", border: "1px solid color-mix(in oklab, var(--accent) 22%, white)" },
    soft: { bg: "var(--ink-50)", border: "1px solid var(--ink-150)" },
    plain: { bg: "var(--ink-0)", border: "1px solid var(--ink-150)" },
  }[tone] || { bg: "var(--ink-0)", border: "1px solid var(--ink-150)" };

  return (
    <div style={{
      padding: "12px 14px",
      borderRadius: 10,
      background: palette.bg,
      border: palette.border,
    }}>
      <div className="small-caps" style={{ marginBottom: 6 }}>{label}</div>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, display: "grid", gap: 5 }}>
        {(items || []).filter(Boolean).map(item => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
};

const PathwayCard = ({ active, onClick, label, icon, desc }) => (
  <div onClick={onClick} style={{
    padding: 16, borderRadius: "var(--radius)",
    border: active ? "2px solid var(--ink-900)" : "1px solid var(--ink-200)",
    background: active ? "var(--ink-50)" : "var(--ink-0)",
    cursor: "pointer", transition: "all 120ms",
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
      <Icon name={icon} size={18} style={{ color: "var(--ink-700)" }} />
      <div style={{ fontSize: 14, fontWeight: 600 }}>{label}</div>
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>{desc}</div>
  </div>
);

const RuleRow = ({ label, value, dim }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", alignItems: "baseline",
    padding: "8px 0", borderBottom: "1px dashed var(--ink-150)",
    opacity: dim ? 0.4 : 1,
  }}>
    <span style={{ fontSize: 12.5, color: "var(--ink-500)" }}>{label}</span>
    <span className="mono" style={{ fontSize: 12, color: "var(--ink-800)", fontWeight: 500 }}>{value}</span>
  </div>
);

const FileDrop = ({ onPick, file, machine, small, label, accept }) => {
  const inputRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  const [readError, setReadError] = React.useState(null);

  const acceptTypes = accept || (machine ? machine.files.map(f => f.startsWith(".") ? f : `.${f}`).join(",") : "*");

  const readFile = (f) => {
    if (!f) return;
    setReadError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      // Strip the data-URL prefix to get raw base64
      const dataUrl = e.target.result;
      const base64 = dataUrl.split(",")[1] || dataUrl;
      if (onPick) onPick({ name: f.name, size: f.size, type: f.type, _base64: base64 });
    };
    reader.onerror = () => setReadError("Could not read the file — try again.");
    reader.readAsDataURL(f);
  };

  const onInputChange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) readFile(f);
    e.target.value = "";
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) readFile(f);
  };

  const fmtSize = (bytes) => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes/1024).toFixed(0)} KB` : `${(bytes/1048576).toFixed(1)} MB`;

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragEnter={e => { e.preventDefault(); setDragging(true); }}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      style={{
        padding: small ? 14 : 24,
        border: `1.5px ${dragging ? "solid var(--accent)" : "dashed var(--ink-200)"}`,
        borderRadius: "var(--radius)",
        background: dragging ? "var(--accent-soft)" : file ? "oklch(97% 0.02 160)" : "var(--ink-50)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        textAlign: "center", cursor: "pointer", transition: "background 120ms, border-color 120ms",
        userSelect: "none",
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={acceptTypes}
        style={{ display: "none" }}
        onChange={onInputChange}
      />
      {file ? (
        <>
          <Icon name="check" size={small ? 16 : 22} style={{ color: "var(--s-approved)", flexShrink: 0 }} />
          <div style={{ fontSize: 13, color: "var(--ink-800)", fontWeight: 500, wordBreak: "break-all" }}>{file.name}</div>
          <div className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{fmtSize(file.size)} · tap to replace</div>
        </>
      ) : (
        <>
          <Icon name="upload" size={small ? 20 : 28} style={{ color: dragging ? "var(--accent)" : "var(--ink-400)" }} />
          <div style={{ fontSize: 13, color: "var(--ink-700)" }}>
            <strong>{label || "Drop your file here"}</strong> or{" "}
            <span style={{ color: "var(--accent-ink)", textDecoration: "underline" }}>browse</span>
          </div>
          {machine && !small && (
            <div className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>
              Accepted: {machine.files.join(" · ")}
            </div>
          )}
        </>
      )}
      {readError && (
        <div style={{ fontSize: 12, color: "var(--s-needs-fix)", marginTop: 4 }}>{readError}</div>
      )}
    </div>
  );
};

window.SubmissionForm = SubmissionForm;
