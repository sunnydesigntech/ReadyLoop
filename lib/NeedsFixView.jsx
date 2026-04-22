// The Needs-Fix coaching moment — the hero learning screen.

// Severity chip — hard / soft / advisory (different emotional register)
const SevChip = ({ kind, n }) => {
  const m = {
    hard:     { label: "must fix to cut", bg: "var(--s-needs-fix-bg)", fg: "var(--s-needs-fix)" },
    soft:     { label: "should fix",      bg: "oklch(96% 0.03 200)",   fg: "oklch(45% 0.11 200)" },
    advisory: { label: "advisory",        bg: "var(--ink-100)",        fg: "var(--ink-600)" },
  }[kind];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      padding: "3px 9px", borderRadius: 999,
      background: m.bg, color: m.fg,
      fontSize: 11, fontFamily: "var(--font-mono)",
      textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 500,
    }}>
      <strong>{n}</strong> {m.label}
    </span>
  );
};

const KNOWN_ISSUE_PINS = {
  LC_PIXEL_LAYER_FOUND:    { x: 0.38, y: 0.52 },
  LC_SIZE_OVER_YEAR_LIMIT: { x: 0.12, y: 0.10 },
  LC_KERF_NOT_ACCOUNTED:   { x: 0.78, y: 0.40 },
  LC_FILENAME_UNCLEAR:     { x: 0.50, y: 0.92 },
  LC_NOT_VECTOR_ONLY:      { x: 0.38, y: 0.52 },
  LC_OPEN_PATHS:           { x: 0.74, y: 0.28 },
  P3_NON_MANIFOLD:         { x: 0.45, y: 0.50 },
  P3_MISSING_DIMENSIONS:   { x: 0.85, y: 0.12 },
  P3_THIN_WALLS:           { x: 0.58, y: 0.66 },
};

function buildIssuePinMap_(issues, issuePins) {
  const LABELS = "ABCDEFGHIJKLMNOP";
  const providedPins = {};
  (Array.isArray(issuePins) ? issuePins : []).forEach((pin) => {
    if (!pin || !pin.code) return;
    const x = Number(pin.x);
    const y = Number(pin.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    providedPins[pin.code] = {
      x: Math.max(0, Math.min(1, x)),
      y: Math.max(0, Math.min(1, y)),
    };
  });

  const pins = {};
  issues.forEach((iss, i) => {
    const code = iss.code || iss;
    const known = providedPins[code] || KNOWN_ISSUE_PINS[code] || {
      x: 0.20 + (i % 3) * 0.30,
      y: 0.25 + Math.floor(i / 3) * 0.35,
    };
    pins[code] = { ...known, label: LABELS[i] || String(i + 1) };
  });
  return pins;
}

function openSubmissionReference_(job, kind) {
  const title = kind === "thumbnail" ? "Dimension screenshot reference" : "Design file reference";
  const driveId = kind === "thumbnail" ? job.thumbnail_drive_id : job.file_drive_id;
  const fileName = kind === "thumbnail" ? (job.thumbnail_name || "dimension screenshot") : (job.file_name || job.title || "submitted file");
  openReferenceWindow({
    title,
    summary: "This seeded demo record does not expose the live Drive link, but the real system stores the file in Google Drive and links it from the Jobs sheet row.",
    details: [
      ["Job", job.id || "Unavailable"],
      ["File", fileName],
      ["Drive ID", driveId || "Unavailable"],
      ["Stored path", job.storage_path || "Unavailable"],
    ],
  });
}

const NeedsFixView = ({ job, onBack, onOpenAsk, onResubmit, onSaveReflection }) => {
  const safeIssues = Array.isArray(job.issues) ? job.issues : [];
  const [openIssue, setOpenIssue] = React.useState(safeIssues[0] || null);
  const clinicEmail = job.reviewer_email || job.reviewer || "dt.workshop@vsa.edu";
  const clinicSubject = encodeURIComponent(`DT workshop clinic request — ${job.id}`);
  const clinicBody = encodeURIComponent(
    `Hi,\n\nI would like help with the revisions on ${job.id} (${job.title}).\n\nThe issue I am most stuck on is:\n\nThanks,`
  );
  const reflectionFields = window.REFLECTION_FIELDS || [];
  const hasReflectionContent = React.useCallback((value) => (
    reflectionFields.some(field => String(value?.[field.id] || "").trim().length > 0)
  ), [reflectionFields]);
  const reflectionTemplate = React.useMemo(() => (
    window.normalizeStudentReflection
      ? window.normalizeStudentReflection(job.studentReflection)
      : (job.studentReflection || {})
  ), [job.id, job.studentReflection]);
  const [reflection, setReflection] = React.useState(reflectionTemplate);
  const [reflectionSaving, setReflectionSaving] = React.useState(false);
  const [reflectionMessage, setReflectionMessage] = React.useState("");
  const [showReflection, setShowReflection] = React.useState(hasReflectionContent(reflectionTemplate));

  React.useEffect(() => {
    setReflection(reflectionTemplate);
    setReflectionMessage("");
    setShowReflection(hasReflectionContent(reflectionTemplate));
  }, [hasReflectionContent, reflectionTemplate]);

  // Persist checklist progress in localStorage keyed by job ID
  const storageKey = `vsa_dt_progress_${job.id}`;
  const [checked, setChecked] = React.useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { return {}; }
  });
  React.useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(checked)); } catch {}
  }, [checked, storageKey]);

  // Filter out codes not present in ISSUE_CODES to prevent crashes
  const issues = safeIssues.map(c => ISSUE_CODES[c]).filter(Boolean);

  const totalSteps = issues.reduce((n, iss) => n + (Array.isArray(iss.fix) ? iss.fix.length : 0), 0);
  const doneSteps = Object.values(checked).filter(Boolean).length;
  const pct = totalSteps === 0 ? 100 : Math.round((doneSteps / totalSteps) * 100);
  const reflectionHasContent = hasReflectionContent(reflection);
  const reflectionDirty = JSON.stringify(reflection || {}) !== JSON.stringify(reflectionTemplate || {});

  const hardCount = issues.filter(i => i.severity === "hard").length;
  const softCount = issues.filter(i => i.severity === "soft").length;
  const advCount = issues.filter(i => i.severity === "advisory").length;
  const headline = hardCount > 0
    ? `${hardCount} workshop issue${hardCount > 1 ? "s" : ""} to work through before we can cut`
    : softCount > 0
    ? `A few workshop ideas to tidy up before we cut`
    : `Small workshop cleanup items`;
  const conceptLinks = Array.from(new Set(issues.map(issue => issue.learnLink).filter(Boolean)));
  const familyLinks = Array.from(new Set(issues.map(issue => issue.familyTitle).filter(Boolean)));
  const activeIssueInfo = issues.find(issue => issue.code === openIssue) || issues[0] || null;
  const issuePinMap = React.useMemo(() => buildIssuePinMap_(issues, job.issuePins), [issues, job.issuePins]);
  const activeIssuePin = activeIssueInfo ? issuePinMap[activeIssueInfo.code] : null;
  const clinicSteps = [
    {
      key: "understand",
      label: "1. Understand the return",
      status: activeIssueInfo ? activeIssueInfo.title : "Open the first issue card",
      done: !!activeIssueInfo,
      tone: "accent",
    },
    {
      key: "fix",
      label: "2. Fix in your design app",
      status: totalSteps > 0 ? `${doneSteps}/${totalSteps} checks marked` : "No checklist steps recorded yet",
      done: pct === 100,
      tone: "warn",
    },
    {
      key: "reflect",
      label: "3. Save what you learned",
      status: reflectionHasContent ? "Reflection captured for this revision" : "Add one short reflection before you re-upload",
      done: reflectionHasContent,
      tone: "soft",
    },
    {
      key: "resubmit",
      label: "4. Re-upload with confidence",
      status: pct === 100 ? "Checklist complete — ready to upload" : "Finish the checklist before you upload again",
      done: pct === 100,
      tone: "ink",
    },
  ];

  const handleSaveReflection = () => {
    if (!onSaveReflection || !reflectionHasContent) return;
    setReflectionSaving(true);
    setReflectionMessage("");
    onSaveReflection(job.id, reflection)
      .then((updatedJob) => {
        const fallbackReflection = { ...(reflection || {}), updated_at: new Date().toISOString() };
        const nextReflection = window.normalizeStudentReflection
          ? window.normalizeStudentReflection(updatedJob?.studentReflection || fallbackReflection)
          : (updatedJob?.studentReflection || fallbackReflection);
        setReflection(nextReflection);
        setReflectionMessage("Reflection saved to this revision record.");
      })
      .catch(() => {
        setReflectionMessage("Could not save reflection right now. Try again in a moment.");
      })
      .finally(() => setReflectionSaving(false));
  };

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: "24px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <Button variant="ghost" icon="arrow-left" size="sm" onClick={onBack}>Back</Button>
        <span style={{ color: "var(--ink-300)" }}>/</span>
        <span className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{job.id}</span>
        <StateChip state="needs_fix" size="sm" />
      </div>

      {/* Header */}
      <div style={{ display: "flex", gap: 22, marginBottom: 24, alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 32, margin: "0 0 6px", letterSpacing: -0.6, fontFamily: "var(--font-serif)", fontWeight: 500 }}>
            {headline}
          </h1>
          <div style={{ fontSize: 14, color: "var(--ink-600)", lineHeight: 1.5, maxWidth: 680 }}>
          {job.reviewer || job.reviewer_email
            ? <><strong>{job.reviewer || job.reviewer_email}</strong> reviewed your </>
            : <>Your </>}
          <em>{job.title}</em>{(job.submitted || job.submitted_at) ? ` on ${job.submitted || job.submitted_at}` : ""}.
          {hardCount > 0 ? " These aren't grades — they're a coaching loop. Work through each card and resubmit." : " Quick fixes — no rebuild needed."}
          {(job.dueBack || job.due_back) ? <>{" "}Due back {job.dueBack || job.due_back}.</> : null}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            {hardCount > 0 && <SevChip kind="hard" n={hardCount} />}
            {softCount > 0 && <SevChip kind="soft" n={softCount} />}
            {advCount > 0 && <SevChip kind="advisory" n={advCount} />}
          </div>
        </div>
        <div style={{ textAlign: "right", minWidth: 160 }}>
          <div className="small-caps" style={{ marginBottom: 4 }}>Revision progress</div>
          <div style={{ fontSize: 28, fontWeight: 500, fontFamily: "var(--font-serif)", letterSpacing: -0.4 }}>
            {doneSteps}<span style={{ color: "var(--ink-400)" }}>/{totalSteps}</span>
          </div>
          <div style={{ marginTop: 6, height: 4, background: "var(--ink-100)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: "var(--s-needs-fix)", transition: "width 180ms" }} />
          </div>
        </div>
      </div>

      <Card padding={18} style={{ marginBottom: 22, background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
        <div className="small-caps" style={{ marginBottom: 8 }}>What happened on this page</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.6, display: "grid", gap: 6 }}>
          <li>This file came back as a coaching loop, not a grade.</li>
          <li>Fix the first issue card before worrying about the whole page.</li>
          <li>Save one short reflection after the fixes make sense, then re-upload.</li>
        </ul>
        {(familyLinks.length > 0 || conceptLinks.length > 0) && (
          <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {familyLinks.map(family => (
              <span key={family} style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "6px 10px",
                borderRadius: 999,
                background: "var(--accent-soft)",
                color: "var(--accent-ink)",
                fontSize: 11.5,
                fontFamily: "var(--font-mono)",
              }}>
                {family}
              </span>
            ))}
            {conceptLinks.map(concept => (
              <span key={concept} style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "6px 10px",
                borderRadius: 999,
                background: "var(--ink-100)",
                color: "var(--ink-700)",
                fontSize: 11.5,
                fontFamily: "var(--font-mono)",
              }}>
                {concept}
              </span>
            ))}
          </div>
        )}
      </Card>

      <div style={{ marginBottom: 22 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Move through it in order</div>
        <div className="dt-learning-progress-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 12,
        }}>
          {clinicSteps.map(step => (
            <RevisionStepCard key={step.key} step={step} />
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 22 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>What to fix first</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {issues.map((issue, idx) => (
            <button
              key={issue.code}
              onClick={() => setOpenIssue(issue.code)}
              style={{
                padding: "8px 10px",
                borderRadius: 999,
                border: openIssue === issue.code ? "1px solid var(--s-needs-fix)" : "1px solid var(--ink-150)",
                background: openIssue === issue.code ? "var(--s-needs-fix-bg)" : "var(--ink-0)",
                color: openIssue === issue.code ? "var(--s-needs-fix)" : "var(--ink-700)",
                fontSize: 11.5,
                fontFamily: "var(--font-mono)",
                cursor: "pointer",
              }}
            >
              {idx + 1}. {issue.title}
            </button>
          ))}
        </div>
      </div>

      {activeIssueInfo && (
        <Card padding={16} style={{ marginBottom: 18, background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
          <div className="small-caps" style={{ marginBottom: 8 }}>How the technician marked this</div>
          <div className="dt-learning-progress-grid" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}>
            <IssueMetaTile
              label="Preview marker"
              value={activeIssuePin ? `Look for badge ${activeIssuePin.label} on the preview below.` : "This issue is explained in the card below."}
            />
            <IssueMetaTile
              label="Fix first"
              value={activeIssueInfo.title}
            />
            <IssueMetaTile
              label="Why it matters"
              value={activeIssueInfo.conceptTitle || activeIssueInfo.learnLink || activeIssueInfo.familyTitle || "Workshop practice"}
            />
          </div>
        </Card>
      )}

      <div style={{ marginBottom: 24 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>How to fix it</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {issues.length === 0 && (
            <div style={{ fontSize: 13.5, color: "var(--ink-500)", padding: "10px 0" }}>
              No issue details recorded — check with your reviewer.
            </div>
          )}
          {issues.map((iss, idx) => (
            <IssueCard key={iss.code} issue={iss} idx={idx + 1}
              open={openIssue === iss.code}
              onToggle={() => setOpenIssue(openIssue === iss.code ? null : iss.code)}
              checked={checked} setChecked={setChecked}
              reviewerNote={idx === 0 ? job.note : null}
              reviewerName={job.reviewer}
              jobTitle={job.title}
              pinLabel={issuePinMap[iss.code]?.label || null}
              clinicEmail={clinicEmail}
              clinicSubject={clinicSubject}
              clinicBody={clinicBody}
              onOpenAsk={onOpenAsk}
            />
          ))}
        </div>
      </div>

      <details style={{
        marginBottom: 24,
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
          See your submitted file and revision timeline
        </summary>
        <div style={{ padding: 18 }}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Your submitted file</div>
          <Card padding={0} style={{ overflow: "hidden" }}>
            <FilePreviewCanvas issues={issues} issuePins={job.issuePins} openIssue={openIssue} onPickIssue={setOpenIssue} job={job} />
            <div style={{ padding: "10px 14px", borderTop: "var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>
                {job.file_name || job.title || "Submitted file"}
                {job.file_size_kb ? ` · ${job.file_size_kb} KB` : ""}
                {job.dimensions ? ` · ${job.dimensions}` : ""}
              </div>
              <Button
                size="sm"
                variant="ghost"
                icon="ext"
                onClick={() => {
                  if (job.file_url) window.open(job.file_url, "_blank");
                  else openSubmissionReference_(job, "file");
                }}
                disabled={!job.file_url && !job.file_drive_id}
              >
                {job.file_url ? "Open file" : "Open file reference"}
              </Button>
            </div>
          </Card>

          <div style={{ marginTop: 18 }}>
            <div className="small-caps" style={{ marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span>Revision timeline</span>
              <span style={{ textTransform: "none", letterSpacing: 0, color: "var(--ink-400)", fontSize: 10 }}>
                this submission only
              </span>
            </div>
            <Card padding={16}>
              {job.submitted && (
                <TimelineEntry author="You" when={job.submitted} label="Submitted" dotState="submitted" />
              )}
              {job.reviewer && (
                <TimelineEntry author={job.reviewer} when={job.updated_at || job.submitted || ""}
                  label="Marked Needs fix" dotState="needs-fix"
                  body={job.note || "See the coaching cards below."} />
              )}
              <TimelineEntry author="AI helper" ai when={job.updated_at || job.submitted || ""}
                label="Plain-language guidance drafted"
                body="Issue codes translated into student-facing explanations. Technician reviewed before sending."
                last={!reflectionHasContent} />
              {reflectionHasContent && (
                <TimelineEntry
                  author="You"
                  when={reflection.updated_at || job.updated_at || job.submitted || ""}
                  label="Saved revision reflection"
                  dotState="approved"
                  body={reflection.conceptLearned || reflection.whatChanged || "Reflection note saved for this revision."}
                  last
                />
              )}
            </Card>
          </div>
        </div>
      </details>

      <div style={{ marginBottom: 24 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>What you learned</div>
        <Card padding={18} style={{ background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontSize: 14, color: "var(--ink-600)", lineHeight: 1.6 }}>
                Save a short note about what changed and what you learned. Reflection comes after the fix, not before it.
              </div>
              {!showReflection && (
                <div style={{ marginTop: 10, fontSize: 12.5, color: "var(--ink-500)", lineHeight: 1.55 }}>
                  {reflectionHasContent
                    ? `Saved focus: ${reflection.conceptLearned || reflection.whatChanged || "Reflection recorded for this job."}`
                    : "Open the prompts when you are ready to explain the change in your own words."}
                </div>
              )}
            </div>
            <Button
              size="sm"
              variant="ghost"
              icon={showReflection ? "chevron-down" : "chevron-right"}
              onClick={() => setShowReflection(!showReflection)}
            >
              {showReflection ? "Hide prompts" : "Open prompts"}
            </Button>
          </div>
          {showReflection && (
            <div style={{ display: "grid", gap: 12 }}>
              {reflectionFields.map(field => (
                <ReflectionPromptField
                  key={field.id}
                  field={field}
                  value={reflection?.[field.id] || ""}
                  onChange={(nextValue) => setReflection(current => ({ ...current, [field.id]: nextValue }))}
                />
              ))}
            </div>
          )}
          {reflectionMessage && (
            <div style={{ fontSize: 12.5, color: reflectionMessage.includes("saved") ? "var(--accent-ink)" : "var(--s-needs-fix)", marginTop: 12 }}>
              {reflectionMessage}
            </div>
          )}
          <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              size="sm"
              variant="default"
              icon="check"
              onClick={handleSaveReflection}
              disabled={!reflectionHasContent || (!reflectionDirty && !!reflection.updated_at) || reflectionSaving}
            >
              {reflectionSaving ? "Saving reflection..." : "Save reflection"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon="sparkles"
              onClick={() => onOpenAsk && onOpenAsk(`Help me explain what I changed in ${job.title}. I changed: ${reflection.whatChanged || ""}. The concept I learned is: ${reflection.conceptLearned || ""}.`)}
              style={{ color: "var(--ai-ink)" }}
            >
              Ask for help phrasing it
            </Button>
          </div>
        </Card>
      </div>

      {job.teacher_follow_up && (
        <details style={{
          marginBottom: 24,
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
            See teacher follow-up
          </summary>
          <div style={{ padding: 18 }}>
            <Card padding={16} style={{ background: "linear-gradient(135deg, rgba(241,231,210,.72), rgba(255,255,255,.96))" }}>
              <div style={{ fontSize: 18, fontFamily: "var(--font-serif)", color: "var(--ink-800)", marginBottom: 4 }}>
                {job.teacher_follow_up.teacher}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-500)", marginBottom: 10 }}>{job.teacher_follow_up.when}</div>
              <div style={{ fontSize: 14, lineHeight: 1.65, color: "var(--ink-700)" }}>{job.teacher_follow_up.note}</div>
            </Card>
          </div>
        </details>
      )}

      <div style={{
        padding: 18,
        border: "2px dashed var(--ink-200)",
        borderRadius: "var(--radius-lg)",
        background: "var(--ink-0)",
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16,
        flexWrap: "wrap",
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>
            {pct === 100 ? "All done — ready to resubmit" : `${totalSteps - doneSteps} steps to go`}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>
            Re-upload only after the checklist makes sense in your own words.
          </div>
        </div>
        <Button variant="primary" icon="upload" disabled={pct < 100}
          onClick={pct >= 100 && onResubmit ? onResubmit : undefined}>
          Upload revised version
        </Button>
      </div>
    </div>
  );
};

const ReflectionPromptField = ({ field, value, onChange }) => (
  <label style={{ display: "grid", gap: 6 }}>
    <div className="small-caps">{field.label}</div>
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={3}
      placeholder={field.helper}
      style={{
        width: "100%",
        resize: "vertical",
        borderRadius: 10,
        border: "1px solid var(--ink-200)",
        background: "var(--ink-0)",
        padding: "10px 12px",
        fontSize: 13.5,
        lineHeight: 1.55,
        color: "var(--ink-800)",
        fontFamily: "inherit",
      }}
    />
    <div style={{ fontSize: 12, color: "var(--ink-500)", lineHeight: 1.5 }}>{field.helper}</div>
  </label>
);

// --- Issue coaching card ---
const IssueCard = ({
  issue,
  idx,
  open,
  onToggle,
  checked,
  setChecked,
  reviewerNote,
  reviewerName,
  jobTitle,
  pinLabel,
  clinicEmail,
  clinicSubject,
  clinicBody,
  onOpenAsk,
}) => {
  const [issuePanel, setIssuePanel] = React.useState("understand");
  const sevColor = {
    hard: "var(--s-needs-fix)",
    soft: "oklch(55% 0.1 200)",
    advisory: "var(--ink-500)",
  }[issue.severity || "hard"];
  const doneCount = (issue.fix || []).filter((_, i) => checked[`${issue.code}-${i}`]).length;
  return (
    <div style={{
      background: "var(--ink-0)",
      border: open ? "1px solid var(--s-needs-fix)" : "var(--border)",
      borderRadius: "var(--radius-lg)",
      overflow: "hidden",
      transition: "border-color 120ms",
    }}>
      {/* Header */}
      <div onClick={onToggle} style={{
        padding: "14px 18px",
        display: "flex", alignItems: "center", gap: 14,
        cursor: "pointer",
        background: open ? "var(--s-needs-fix-bg)" : "transparent",
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 13,
          background: doneCount === (issue.fix || []).length ? "var(--s-approved)" : sevColor,
          color: "#fff", display: "grid", placeItems: "center",
          fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600,
          flexShrink: 0,
        }}>
          {doneCount === issue.fix.length ? <Icon name="check" size={14} /> : idx}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14.5, fontWeight: 600, letterSpacing: -0.1, marginBottom: 2 }}>
            {issue.title}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>
            {issue.short}
          </div>
          {pinLabel && (
            <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)", marginTop: 4 }}>
              preview marker {pinLabel}
            </div>
          )}
        </div>
        <span style={{ fontSize: 10.5, padding: "2px 6px", borderRadius: 3, background: sevColor, color: "#fff", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 500, marginRight: 4 }}>
          {issue.severity || "fix"}
        </span>
        <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>
          {doneCount}/{(issue.fix || []).length}
        </span>
        <Icon name={open ? "chevron-down" : "chevron-right"} size={16} style={{ color: "var(--ink-400)" }} />
      </div>

      {/* Body */}
      {open && (
        <div style={{ padding: 18, paddingTop: 4 }}>
          <div style={{ marginBottom: 14 }}>
            <Segmented
              value={issuePanel}
              onChange={setIssuePanel}
              size="sm"
              options={[
                { value: "understand", label: "Understand", icon: "book" },
                { value: "fix", label: "Fix it", icon: "check" },
                { value: "help", label: "Need help", icon: "sparkles" },
                { value: "reflect", label: "Reflect", icon: "message" },
              ]}
            />
          </div>

          {issuePanel === "understand" && (
            <>
              {reviewerNote && (
                <div style={{
                  display: "flex", gap: 10, marginBottom: 14,
                  padding: "10px 12px", background: "var(--ink-50)",
                  borderRadius: "var(--radius)", borderLeft: "3px solid var(--ink-400)",
                }}>
                  <Icon name="message" size={14} style={{ color: "var(--ink-500)", marginTop: 2 }} />
                  <div>
                    <div style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>
                      {reviewerName ? `${reviewerName} said` : "Reviewer note"} (about this submission)
                    </div>
                    <div style={{ fontSize: 13, fontStyle: "italic", color: "var(--ink-700)" }}>
                      "{reviewerNote}"
                    </div>
                  </div>
                </div>
              )}

              <AIExplainer label="in plain language" style={{ marginBottom: 14 }}>
                {issue.aiContext}
              </AIExplainer>

              <div style={{ marginBottom: 14 }}>
                <div className="small-caps" style={{ marginBottom: 8 }}>Concept behind this issue</div>
                <div style={{
                  padding: "12px 14px",
                  borderRadius: "var(--radius)",
                  border: "1px solid var(--ink-150)",
                  background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
                  marginBottom: 10,
                }}>
                  <div style={{ fontSize: 15.5, fontWeight: 600, marginBottom: 4 }}>{issue.conceptTitle || issue.learnLink || issue.title}</div>
                  <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>{issue.whyItMatters}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 10 }}>
                  <IssueMetaTile label="Machine / process" value={`${issue.machineContext?.label || "Workshop practice"}${issue.machineContext?.process ? ` · ${issue.machineContext.process}` : ""}`} />
                  <IssueMetaTile label="Learning level" value={issue.learningLevel || "beginner"} />
                  <IssueMetaTile label="Submission impact" value={issue.submissionImpactLabel || "Needs revision"} />
                  <IssueMetaTile label="DT lens" value={(issue.ibAlignmentTag || "design_communication").replace(/_/g, " ")} />
                </div>
                {(issue.dtTerms || []).length > 0 && (
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(issue.dtTerms || []).map(term => (
                      <span key={term} style={{
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "5px 9px",
                        borderRadius: 999,
                        background: "var(--ink-100)",
                        color: "var(--ink-700)",
                        fontSize: 10.5,
                        fontFamily: "var(--font-mono)",
                      }}>
                        {term}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {pinLabel && (
                <div style={{
                  padding: "10px 12px",
                  borderRadius: "var(--radius)",
                  border: "1px solid var(--ink-150)",
                  background: "var(--ink-0)",
                  marginBottom: 14,
                  display: "grid",
                  gap: 4,
                }}>
                  <div className="small-caps">Look for this on the preview</div>
                  <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.55 }}>
                    Badge <strong>{pinLabel}</strong> marks the place the technician wants you to inspect in the submitted file preview.
                  </div>
                </div>
              )}

              <details style={{
                padding: "10px 12px",
                background: "var(--ink-50)",
                border: "1px solid var(--ink-150)",
                borderRadius: "var(--radius)",
              }}>
                <summary style={{ cursor: "pointer", fontSize: 12.5, color: "var(--ink-700)", fontWeight: 500 }}>
                  Open technician diagnosis
                </summary>
                <div style={{ marginTop: 10 }}>
                  <div className="small-caps" style={{ marginBottom: 4, color: "var(--ink-600)" }}>
                    Technician's diagnosis · {issue.code}
                  </div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--ink-700)", fontFamily: "var(--font-mono)" }}>
                    {issue.body}
                  </div>
                </div>
              </details>
            </>
          )}

          {issuePanel === "fix" && (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span className="small-caps">How to fix it</span>
                <span style={{ fontSize: 10, color: "var(--ink-400)", fontFamily: "var(--font-mono)" }}>
                  from issue-code template · not AI-generated
                </span>
              </div>
              <div>
                {(issue.fix || []).map((step, i) => {
                  const id = `${issue.code}-${i}`;
                  const on = !!checked[id];
                  return (
                    <div key={i} onClick={() => setChecked(s => ({ ...s, [id]: !s[id] }))}
                      style={{
                        display: "flex", gap: 12, alignItems: "flex-start",
                        padding: "8px 10px", marginLeft: -10, marginRight: -10,
                        borderRadius: 6, cursor: "pointer",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--ink-50)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div style={{
                        width: 18, height: 18, flexShrink: 0, marginTop: 1,
                        borderRadius: 4, border: "1.5px solid var(--ink-300)",
                        background: on ? "var(--s-approved)" : "transparent",
                        borderColor: on ? "var(--s-approved)" : "var(--ink-300)",
                        display: "grid", placeItems: "center", color: "#fff",
                        transition: "all 120ms",
                      }}>
                        {on && <Icon name="check" size={12} stroke={2.4} />}
                      </div>
                      <div style={{
                        fontSize: 13.5, lineHeight: 1.5, flex: 1,
                        color: on ? "var(--ink-400)" : "var(--ink-700)",
                        textDecoration: on ? "line-through" : "none",
                      }}>
                        {step}
                      </div>
                    </div>
                  );
                })}
              </div>

              {(issue.relatedChecks || []).length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div className="small-caps" style={{ marginBottom: 8 }}>How to know you fixed it</div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {(issue.relatedChecks || []).map((check, i) => (
                      <div key={i} style={{
                        display: "grid",
                        gridTemplateColumns: "18px 1fr",
                        gap: 10,
                        alignItems: "start",
                        padding: "8px 10px",
                        borderRadius: 8,
                        background: "var(--ink-50)",
                      }}>
                        <div style={{
                          width: 18,
                          height: 18,
                          borderRadius: "50%",
                          background: "var(--accent-soft)",
                          color: "var(--accent-ink)",
                          display: "grid",
                          placeItems: "center",
                          fontSize: 11,
                          fontWeight: 700,
                        }}>
                          ✓
                        </div>
                        <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.55 }}>{check}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {issuePanel === "help" && (
            <>
              <div style={{
                padding: "12px 14px",
                borderRadius: "var(--radius)",
                background: "var(--ink-50)",
                border: "1px solid var(--ink-150)",
                marginBottom: 14,
              }}>
                <div className="small-caps" style={{ marginBottom: 4 }}>Recommended next study step</div>
                <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.6 }}>{issue.nextStudyStep}</div>
              </div>

              <div style={{
                padding: "12px 14px",
                borderRadius: "var(--radius)",
                background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
                border: "1px solid var(--ink-150)",
                marginBottom: 14,
              }}>
                <div className="small-caps" style={{ marginBottom: 4 }}>Why this matters in DT</div>
                <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.6 }}>{issue.whyItMatters}</div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 10px",
                  borderRadius: 999,
                  background: "var(--ink-100)",
                  color: "var(--ink-700)",
                  fontSize: 11.5,
                  fontFamily: "var(--font-mono)",
                }}>
                  Learning focus: {issue.learnLink}
                </div>
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 10px",
                  borderRadius: 999,
                  background: "var(--accent-soft)",
                  color: "var(--accent-ink)",
                  fontSize: 11.5,
                  fontFamily: "var(--font-mono)",
                }}>
                  {issue.machineContext?.label || "Workshop practice"}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk && onOpenAsk(`Help me understand ${issue.conceptTitle || issue.learnLink || issue.title} for ${jobTitle}. What should I check before I resubmit?`)} style={{ color: "var(--ai-ink)" }}>
                  Ask about this concept
                </Button>
                {issue.severity === "hard" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="mail"
                    onClick={() => window.open(`mailto:${clinicEmail}?subject=${clinicSubject}&body=${clinicBody}`)}
                  >
                    Book a clinic with the technician
                  </Button>
                )}
              </div>
            </>
          )}

          {issuePanel === "reflect" && (
            <>
              <div style={{
                padding: "12px 14px",
                borderRadius: "var(--radius)",
                background: "linear-gradient(135deg, rgba(245,247,250,0.96), rgba(255,255,255,1))",
                border: "1px solid var(--ink-150)",
                marginBottom: 14,
              }}>
                <div className="small-caps" style={{ marginBottom: 4 }}>What this issue teaches you</div>
                <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.6 }}>
                  {issue.conceptTitle || issue.learnLink || issue.title} matters because {issue.whyItMatters}
                </div>
              </div>

              <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
                <MistakeStep
                  label="What changed in the file"
                  body={(issue.fix || []).slice(0, 2).join(" · ") || "Describe the exact geometry, dimensions, or setup change you made."}
                />
                <MistakeStep
                  label="What to check earlier next time"
                  body={(issue.relatedChecks || [issue.selfCheck || issue.nextStudyStep]).filter(Boolean).slice(0, 2).join(" · ")}
                />
                <MistakeStep
                  label="What good looks like now"
                  body={issue.whatGoodLooksLike || issue.nextStudyStep}
                />
              </div>

              {(issue.dtTerms || []).length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <div className="small-caps" style={{ marginBottom: 6 }}>Terms you should now be able to use</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {(issue.dtTerms || []).map(term => (
                      <span key={term} style={{
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "5px 9px",
                        borderRadius: 999,
                        background: "var(--ink-100)",
                        color: "var(--ink-700)",
                        fontSize: 10.5,
                        fontFamily: "var(--font-mono)",
                      }}>
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Button
                  size="sm"
                  variant="ghost"
                  icon="sparkles"
                  onClick={() => onOpenAsk && onOpenAsk(`Help me phrase a reflection for ${issue.conceptTitle || issue.learnLink || issue.title}. I changed: ${(issue.fix || []).slice(0, 2).join("; ")}. What should I say I learned?`)}
                  style={{ color: "var(--ai-ink)" }}
                >
                  Ask how to phrase this reflection
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const RevisionStepCard = ({ step }) => {
  const tone = {
    accent: { bg: "var(--accent-soft)", fg: "var(--accent-ink)" },
    warn: { bg: "var(--s-needs-fix-bg)", fg: "var(--s-needs-fix)" },
    soft: { bg: "var(--ink-100)", fg: "var(--ink-700)" },
    ink: { bg: "var(--ink-100)", fg: "var(--ink-700)" },
  }[step.tone] || { bg: "var(--ink-100)", fg: "var(--ink-700)" };

  return (
    <Card padding={16}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
        <div className="small-caps" style={{ color: tone.fg }}>{step.label}</div>
        <span style={{
          width: 22,
          height: 22,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          background: step.done ? "var(--s-approved)" : tone.bg,
          color: step.done ? "#fff" : tone.fg,
        }}>
          <Icon name={step.done ? "check" : "arrow-right"} size={12} />
        </span>
      </div>
      <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.6 }}>
        {step.status}
      </div>
    </Card>
  );
};

const IssueMetaTile = ({ label, value }) => (
  <div style={{
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid var(--ink-150)",
    background: "var(--ink-0)",
  }}>
    <div className="small-caps" style={{ marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.5, textTransform: label === "Learning level" ? "capitalize" : "none" }}>
      {value}
    </div>
  </div>
);

// --- Annotated file preview (SVG or placeholder) ---
const FilePreviewCanvas = ({ issues, issuePins, openIssue, onPickIssue, job }) => {
  const fileUrl = job?.file_url || "";
  const fileName = job?.file_name || job?.title || "";
  const isSvg = fileUrl && (fileUrl.toLowerCase().endsWith(".svg") || fileName.toLowerCase().endsWith(".svg"));
  const pins = buildIssuePinMap_(issues, issuePins);

  return (
    <div style={{
      position: "relative", width: "100%", aspectRatio: "4/3",
      background: "#fafaf7",
      backgroundImage:
        `linear-gradient(var(--ink-100) 1px, transparent 1px), linear-gradient(90deg, var(--ink-100) 1px, transparent 1px)`,
      backgroundSize: "20px 20px",
    }}>
      {isSvg ? (
        <img
          src={fileUrl}
          alt="Your submitted design"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", padding: 20 }}
          onError={e => { e.target.style.display = "none"; }}
        />
      ) : (
        <svg viewBox="0 0 400 300" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <g stroke="var(--ink-700)" strokeWidth="2" fill="none">
            <circle cx="160" cy="150" r="75" />
            <circle cx="240" cy="150" r="75" />
            <path d="M100 110 Q200 40 300 110 Q200 180 100 110Z" />
            <path d="M100 190 Q200 260 300 190 Q200 120 100 190Z" />
          </g>
          <g>
            <rect x="135" y="135" width="50" height="38" fill="url(#rasterPat)" opacity="0.9" />
            <defs>
              <pattern id="rasterPat" width="6" height="6" patternUnits="userSpaceOnUse">
                <rect width="6" height="6" fill="#d4a870" />
                <rect x="3" width="3" height="3" fill="#b8845a" />
                <rect y="3" width="3" height="3" fill="#b8845a" />
              </pattern>
            </defs>
          </g>
          <rect x="40" y="40" width="320" height="220" stroke="var(--s-needs-fix)" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
          <text x="44" y="36" fontSize="10" fill="var(--s-needs-fix)" fontFamily="var(--font-mono)">
            {job.preview_label || "Preview not available — see issue cards below"}
          </text>
        </svg>
      )}

      {/* Issue pins */}
      {issues.map(iss => {
        const code = iss.code || iss;
        const p = pins[code];
        if (!p) return null;
        const on = openIssue === (iss.code || iss);
        return (
          <button key={code} onClick={() => onPickIssue(iss.code || iss)}
            style={{
              position: "absolute", left: `${p.x * 100}%`, top: `${p.y * 100}%`,
              transform: "translate(-50%, -50%)",
              width: on ? 34 : 28, height: on ? 34 : 28,
              borderRadius: "50%", border: "2px solid #fff",
              background: "var(--s-needs-fix)",
              color: "#fff", fontFamily: "var(--font-mono)", fontWeight: 600,
              fontSize: 13, cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              transition: "all 140ms",
              display: "grid", placeItems: "center",
            }}>
            {p.label}
          </button>
        );
      })}
    </div>
  );
};

const TimelineEntry = ({ author, when, label, body, dotState, ai, faded, last }) => (
  <div style={{ display: "flex", gap: 12, position: "relative", paddingBottom: last ? 0 : 14 }}>
    <div style={{ position: "relative", width: 16, flexShrink: 0 }}>
      <div style={{
        width: 10, height: 10, borderRadius: "50%", marginTop: 4, marginLeft: 3,
        background: ai ? "var(--ai-ink)" : dotState ? `var(--s-${dotState})` : "var(--ink-400)",
      }} />
      {!last && <div style={{
        position: "absolute", left: 7.5, top: 16, bottom: -4,
        width: 1, background: "var(--ink-150)",
      }} />}
    </div>
    <div style={{ flex: 1, opacity: faded ? 0.55 : 1 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: ai ? "var(--ai-ink)" : "var(--ink-900)" }}>
          {ai && <Icon name="sparkles" size={11} style={{ marginRight: 4, verticalAlign: "baseline" }} />}
          {author}
        </span>
        <span style={{ fontSize: 12, color: "var(--ink-500)" }}>{label}</span>
        <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-400)", marginLeft: "auto" }}>{when}</span>
      </div>
      {body && <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.5 }}>{body}</div>}
    </div>
  </div>
);

Object.assign(window, { NeedsFixView });
