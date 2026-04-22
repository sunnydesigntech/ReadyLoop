// The submission flow: single smart page that reveals constraints live.

const SubmissionForm = ({ onCancel, onSubmit, onOpenAsk, year, genaiLevel }) => {
  const [pathway, setPathway] = React.useState("dt");
  const [machine, setMachine] = React.useState("");
  const [material, setMaterial] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [brief, setBrief] = React.useState("");
  const [file, setFile] = React.useState(null);           // { name, size, _base64 }
  const [screenshotFile, setScreenshotFile] = React.useState(null); // 3D printer dimensions
  const [teacher, setTeacher] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState(null);
  const [sharingWarning, setSharingWarning] = React.useState(false);
  const [coachPanel, setCoachPanel] = React.useState("why");
  const [showWhyDetails, setShowWhyDetails] = React.useState(false);
  const [showAllCoachChecks, setShowAllCoachChecks] = React.useState(false);
  const [showMoreMistakes, setShowMoreMistakes] = React.useState(false);

  const rules = YEAR_RULES[year] || YEAR_RULES.Y9;
  const selectedMachine = machine ? MACHINES[machine] : null;
  const isLaser = selectedMachine?.kind === "Laser cutter";
  const isPrinter = selectedMachine?.kind === "3D printer";
  const coach = window.derivePreSubmissionCoach_
    ? window.derivePreSubmissionCoach_(year, machine, pathway)
    : { headline: "Learn before you submit", checks: [], commonMistakes: [] };
  const visibleChecks = showAllCoachChecks ? (coach.checks || []) : (coach.checks || []).slice(0, 3);
  const visibleMistakes = showMoreMistakes ? (coach.commonMistakes || []) : (coach.commonMistakes || []).slice(0, 2);
  const coachQuickQuestions = (coach.checks || []).flatMap(check => check.quickChecks || []).slice(0, 4);
  const coachTerms = Array.from(new Set((coach.checks || []).flatMap(check => check.terms || []))).slice(0, 6);
  const coachMistakePreview = (coach.commonMistakes || [])[0] || null;
  const machinePerspective = coach.machinePerspective || null;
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
      title: "Choose the workflow",
      body: "Pick the pathway, machine, and material so the coach can talk about the right process.",
    },
    {
      num: "02",
      title: "Run one calm check",
      body: "Use the coach to understand what the machine reads before you worry about uploading.",
    },
    {
      num: "03",
      title: "Upload with confidence",
      body: "Submit only when you can explain what you checked and why it matters.",
    },
  ];

  // Allowed machines by pathway
  const allowedMachines = pathway === "dt"
    ? Object.values(MACHINES)
    : Object.values(MACHINES);

  // Client-side submission guard — all required fields must be filled
  const canSubmit = (
    title.trim().length > 0 &&
    machine &&
    material &&
    file &&
    (pathway !== "special" || teacher.trim().length > 0) &&
    (!isPrinter || screenshotFile)
  );
  const missingFields = [
    !title.trim() && "project title",
    !machine && "machine",
    !material && "material",
    !file && "design file",
    pathway === "special" && !teacher.trim() && "teacher / sponsor email",
    isPrinter && !screenshotFile && "dimension screenshot",
  ].filter(Boolean);

  const handleSubmit = () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    setSharingWarning(false);

    const doCreate = (driveId, driveUrl, sharingFailed, thumbDriveId) => {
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
        thumbnail_drive_id: thumbDriveId || null,
        // student_email / student_name / year / class are resolved server-side
        // from the authenticated actor's Users sheet row — never sent by the client.
      };
      API.createJob(payload)
        .then(() => { setSubmitting(false); onSubmit(); })
        .catch(err => { setSubmitting(false); setSubmitError(String(err)); });
    };

    const uploadScreenshot = (driveId, driveUrl, sharingFailed) => {
      if (screenshotFile && screenshotFile._base64) {
        API.uploadFile(screenshotFile._base64, screenshotFile.name)
          .then(r => doCreate(driveId, driveUrl, sharingFailed || r.sharingFailed, r.driveId))
          .catch(() => doCreate(driveId, driveUrl, sharingFailed, null));
      } else {
        doCreate(driveId, driveUrl, sharingFailed, null);
      }
    };

    if (file && file._base64) {
      API.uploadFile(file._base64, file.name)
        .then(result => uploadScreenshot(result.driveId, result.url, result.sharingFailed))
        .catch(err => { setSubmitting(false); setSubmitError("File upload failed: " + String(err)); });
    } else {
      uploadScreenshot(null, null, false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <Button variant="ghost" icon="arrow-left" size="sm" onClick={onCancel}>Back</Button>
        <span style={{ color: "var(--ink-300)" }}>/</span>
        <span style={{ fontSize: 13, color: "var(--ink-500)" }}>Learning submission</span>
      </div>
      <h1 style={{ fontSize: 30, margin: "0 0 6px", letterSpacing: -0.6, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
        Share a fabrication attempt
      </h1>
      <div style={{ fontSize: 14, color: "var(--ink-500)", marginBottom: 24 }}>
        This starts a feedback loop. Rules appear live so you can understand the constraint before a human review happens.
      </div>

      <Card padding={18} style={{ marginBottom: 22, background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
        <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>Learn before you submit</div>
        <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14 }}>
          Treat this page like a short studio checkpoint. Move through it in order so the upload feels like the result of understanding, not the start of the learning.
        </div>
        <div className="dt-submission-step-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
        }}>
          {submitSteps.map(step => (
            <SubmitStepCard key={step.num} step={step} />
          ))}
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
          <div style={{ marginBottom: 20 }}>
            <FieldLabel>Project title</FieldLabel>
            <TextInput placeholder="e.g. Celtic knot wall piece" value={title} onChange={e => setTitle(e.target.value)} />
          </div>

          {pathway === "special" && (
            <div style={{ marginBottom: 20 }}>
              <FieldLabel required hint="They'll get an email to confirm">Teacher / sponsor email</FieldLabel>
              <TextInput type="email" placeholder="j.okafor@vsa.sch" value={teacher} onChange={e => setTeacher(e.target.value)} />
            </div>
          )}

          <div style={{ marginBottom: 20 }}>
            <FieldLabel required>Machine</FieldLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {allowedMachines.map(m => {
                const on = machine === m.id;
                return (
                  <div key={m.id} onClick={() => { setMachine(m.id); setMaterial(""); }}
                    style={{
                      padding: 14,
                      border: on ? "2px solid var(--ink-900)" : "1px solid var(--ink-200)",
                      borderRadius: "var(--radius)",
                      cursor: "pointer", background: on ? "var(--ink-50)" : "var(--ink-0)",
                      transition: "border-color 120ms",
                    }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <Icon name={m.kind === "Laser cutter" ? "laser" : "printer"} size={18} style={{ color: "var(--ink-700)" }} />
                      <div style={{ fontSize: 13.5, fontWeight: 500 }}>{m.name}</div>
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>
                      {m.process} · {m.bed}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedMachine && (
            <div style={{ marginBottom: 20 }}>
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
          )}

          {selectedMachine && (
            <Card padding={16} style={{ marginBottom: 20, background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
              <div className="small-caps" style={{ marginBottom: 8 }}>
                Before you upload this {isLaser ? "laser" : "3D print"} file
              </div>
              <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 10 }}>
                Treat this as a calm self-check, not a warning. If you can answer these questions, the submission usually becomes much smoother.
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.6, display: "grid", gap: 6 }}>
                {coachQuickQuestions.slice(0, 3).map(question => <li key={question}>{question}</li>)}
              </ul>
              {coachTerms.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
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
              )}
            </Card>
          )}

          <div style={{ marginBottom: 20 }}>
            <FieldLabel hint="A sentence or two helps the reviewer">What are you making, and what are you trying to learn?</FieldLabel>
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

          <div style={{ marginBottom: 20 }}>
            <FieldLabel required hint={selectedMachine ? `Accepted: ${selectedMachine.files.join(", ")}` : "Pick a machine first"}>
              Your design file
            </FieldLabel>
            <FileDrop onPick={setFile} file={file} machine={selectedMachine} />
          </div>

          {isPrinter && (
            <div style={{ marginBottom: 20 }}>
              <FieldLabel required hint="Show the X / Y / Z measurements from your modelling app">
                Dimension screenshot
              </FieldLabel>
              <FileDrop small label="Drop screenshot (PNG/JPG)" onPick={setScreenshotFile} file={screenshotFile} accept="image/*" />
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 28, flexWrap: "wrap", alignItems: "center" }}>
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
              ⚠️ Your file uploaded but the sharing link may not be accessible yet. Your technician has been notified — they can fix this manually if needed.
            </div>
          )}
          {submitError && (
            <div style={{ marginTop: 12, padding: "10px 14px", background: "var(--s-needs-fix-bg)", borderRadius: "var(--radius)", border: "1px solid var(--s-needs-fix)", fontSize: 13, color: "var(--s-needs-fix)" }}>
              Submission failed: {submitError}. Please try again or contact your technician.
            </div>
          )}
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
              <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>
                Read this in order: see the rule, run the short checks, then open deeper explanation only if you need it.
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
                    { value: "why", label: "Why it matters", icon: "book" },
                    { value: "check", label: "Check now", icon: "check" },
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
                    <Button size="sm" variant="default" icon="message" onClick={onOpenAsk}>Open learning guide</Button>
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
                    <Button size="sm" variant="ghost" icon="sparkles" onClick={onOpenAsk} style={{ color: "var(--ai-ink)" }}>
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
