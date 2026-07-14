// Admin surfaces: year-group rules, users & roles, machines, audit log.
// Read-only in demo mode; writes go through API.* so swap-out is trivial.

const AdminOverview = ({ jobs, onOpenAsk }) => {
  const compact = useCompactWidth();
  const [tab, setTab] = React.useState("ops");
  return (
    <div className="dt-admin-shell">
      <div className="dt-admin-page-heading">
        <div className="small-caps" style={{ marginBottom: 6 }}>School IT & platform administration</div>
        <h1>
          ReadyLoop system governance
        </h1>
        <p>
          A protected operations view for authorized school IT, digital-learning leadership, or an approved external administrator—not a student, teacher, or workshop-technician workspace.
        </p>
      </div>
      <AdminMissionPanel
        onOpenAsk={onOpenAsk}
        compact={compact}
        onCheckHealth={() => setTab("ops")}
        onViewAudit={() => setTab("audit")}
      />
      <div className="dt-admin-tabs">
        <Segmented
          value={tab}
          onChange={setTab}
          size="sm"
          options={[
            { value: "ops",      label: "Deployment & storage", icon: "eye" },
            { value: "rules",    label: "Policy rules",         icon: "book" },
            { value: "users",    label: "Identity & access",    icon: "user" },
            { value: "machines", label: "Machine registry",     icon: "settings" },
            { value: "audit",    label: "Audit log",        icon: "list" },
            { value: "safeguards", label: "AI safeguards",   icon: "check" },
          ]}
        />
      </div>
      {tab === "ops"      && <AdminOps jobs={jobs} onOpenAsk={onOpenAsk} />}
      {tab === "rules"    && <AdminRules />}
      {tab === "users"    && <AdminUsers compact={compact} />}
      {tab === "machines" && <AdminMachines />}
      {tab === "audit"    && <AdminAudit />}
      {tab === "safeguards" && <AdminAISafeguards onOpenAsk={onOpenAsk} />}
    </div>
  );
};

const adminAssetSrc_ = (...keys) => {
  for (const key of keys) {
    const src = window.STUDENT_IMAGE_ASSETS && window.STUDENT_IMAGE_ASSETS[key];
    if (src) return src;
  }
  return "";
};

const AdminMissionPanel = ({ onOpenAsk, compact, onCheckHealth, onViewAudit }) => {
  const adminHeroSrc = adminAssetSrc_("heroAdminGovernanceV3", "heroAdminSafety", "publicDemoSafetyVisual", "adminPreflightVisual");
  return (
  <div className="dt-role-mission-card dt-role-mission-card--admin dt-admin-hero-card">
    <div className="dt-admin-hero-grid">
      <div className="dt-admin-hero-copy">
        <div className="small-caps" style={{ marginBottom: 6 }}>Authorized admin POV · governance & safeguards</div>
        <div className="dt-role-mission-title">Operate the platform without entering teaching or workshop decisions</div>
        <div className="dt-role-mission-body">
          ReadyLoop runs as a Google Workspace layer: Sheets for job data, Drive for files, Gmail for notifications, and Apps Script for the web app. This view is for deployment health, identity and access, data governance, audit evidence, and responsible-AI controls. Teachers retain learning decisions; technicians retain fabrication approval and safety decisions.
        </div>
      </div>
      {adminHeroSrc ? (
        <div className="dt-admin-hero-visual">
          <ZoomableImage
            src={adminHeroSrc}
            alt="Admin safety dashboard showing public-demo boundaries and operational checks"
            caption="Admin safety dashboard visual showing public-demo boundaries and operational checks. The checklist beside it is the readable source of instruction."
            imageClassName="rl-image--hero-contain"
            imageStyle={{ width: "100%", height: compact ? 220 : 300, objectFit: "contain", objectPosition: "center", display: "block" }}
          />
        </div>
      ) : null}
      <div className="dt-role-mission-points dt-admin-hero-checklist">
        <div className="dt-admin-audience-badge"><Icon name="settings" size={14} /><span>School IT / authorized external administrator</span></div>
        <div className="dt-role-mission-point"><Icon name="check" size={13} /><span>Public demo uses sample data only</span></div>
        <div className="dt-role-mission-point"><Icon name="check" size={13} /><span>PUBLIC_DEMO does not write production records.</span></div>
        <div className="dt-role-mission-point"><Icon name="check" size={13} /><span>SCHOOL_INTERNAL requires approved Sheet, Drive folder, roles, audit policy, and staff UAT.</span></div>
        <div className="dt-role-mission-point"><Icon name="check" size={13} /><span>Emails are masked where demo-safe display is needed</span></div>
        <div className="dt-role-mission-point"><Icon name="check" size={13} /><span>AI supports explanation, not grading or approval</span></div>
        <div className="dt-role-mission-point"><Icon name="check" size={13} /><span>Admins manage access and policy; they do not grade students or approve fabrication</span></div>
        <div className="dt-admin-hero-actions">
          <Button size="sm" variant="default" icon="eye" onClick={onCheckHealth}>
            Check system health
          </Button>
          <Button size="sm" variant="default" icon="list" onClick={onViewAudit}>
            View audit log
          </Button>
        </div>
        {onOpenAsk ? (
          <Button size="sm" variant="default" icon="sparkles" onClick={() => onOpenAsk("How should ReadyLoop explain admin safeguards, demo privacy, role-based access, and human oversight?")} style={{ marginTop: 6, justifyContent: "center" }}>
            Ask Coach
          </Button>
        ) : null}
      </div>
    </div>
  </div>
  );
};

const openAdminReference = ({ label, href, value, meta, extra = [] }) => {
  if (href) {
    window.open(href, "_blank");
    return;
  }
  openReferenceWindow({
    title: label,
    summary: value,
    details: [["Reference", meta], ...extra],
  });
};

const adminDemoPrivacyMode_ = () => {
  try {
    return String(window.__DT_DEMO_MODE || "").toLowerCase() === "true"
      || String(window.__DT_ACTOR || "").toLowerCase() === "anonymous@public";
  } catch (err) {
    return false;
  }
};

const maskAdminEmailForDemo_ = (email) => {
  const value = String(email || "");
  const [local, domain] = value.split("@");
  if (!local || !domain) return value ? "sample•••" : "—";
  return `${local.slice(0, 1)}•••••@${domain}`;
};

const maskAdminNameForDemo_ = (name) => {
  const value = String(name || "").trim();
  if (!value) return "Sample user";
  const parts = value.split(/\s+/);
  if (parts.length === 1) return `${parts[0].slice(0, 1)}. user`;
  return `${parts[0]} ${parts[1].slice(0, 1)}.`;
};

const maskAdminMessageForDisplay_ = (message) => {
  const value = String(message || "");
  return value.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, email => maskAdminEmailForDemo_(email));
};

const copyAdminText_ = (text) => {
  const value = String(text || "");
  if (window?.navigator?.clipboard?.writeText) {
    window.navigator.clipboard.writeText(value)
      .catch(() => openReferenceWindow({
        title: "Copy fallback",
        summary: "Clipboard access was unavailable, so the text is shown here.",
        details: [["Text", value]],
      }));
    return;
  }
  openReferenceWindow({
    title: "Copy fallback",
    summary: "Clipboard access is not available in this browser context, so the text is shown here.",
    details: [["Text", value]],
  });
};

const AdminOps = ({ jobs, onOpenAsk }) => {
  const [ops, setOps] = React.useState(null);
  const [users, setUsers] = React.useState([]);

  React.useEffect(() => {
    API.opsContext().then(setOps).catch(() => setOps(null));
    API.listUsers().then(setUsers).catch(() => setUsers([]));
  }, []);

  const activeJobs = jobs.filter(j => ["submitted", "approved", "in_queue", "in_production"].includes(j.state)).length;
  const filesLinked = jobs.filter(j => j.file_drive_id || j.file_url).length;
  const screenshotsLinked = jobs.filter(j => j.thumbnail_drive_id || j.thumbnail_url).length;
  const fileAnalysisJobs = jobs.filter(j => j.fileAnalysis);
  const contentAnalysisJobs = fileAnalysisJobs.filter(j => j.fileAnalysis?.mode === "CONTENT_ANALYSIS").length;
  const metadataAnalysisJobs = fileAnalysisJobs.filter(j => j.fileAnalysis?.mode === "METADATA_OR_REFERENCE_CHECK").length;
  const stateCounts = ["submitted", "needs_fix", "approved", "in_queue", "in_production", "completed", "rejected"]
    .map(st => ({ st, count: jobs.filter(j => j.state === st).length }))
    .filter(entry => entry.count > 0);
  const machineMix = Object.values(MACHINES)
    .map(machine => ({ machine, count: jobs.filter(j => j.machine === machine.id).length }))
    .filter(entry => entry.count > 0)
    .sort((a, b) => b.count - a.count);
  const maxMachineCount = Math.max(...machineMix.map(entry => entry.count), 1);
  const activeUsers = users.filter(u => String(u.active || "true").toLowerCase() !== "false");
  const roleCounts = ["student", "teacher", "technician", "admin"].map(role => ({
    role,
    count: activeUsers.filter(u => u.role === role).length,
  }));
  const studentsMissingProfile = activeUsers.filter(u => u.role === "student" && (!u.year || !u.class)).length;
  const classCount = new Set(jobs.map(j => j.class).filter(Boolean)).size;
  const specialRequestCount = jobs.filter(j => j.pathway === "special").length;
  const provisionedStaff = activeUsers.filter(u => ["teacher", "technician", "admin"].includes(u.role)).length;
  const auditRows = ops?.storage?.auditSheet?.rows || 0;
  const learningSignals = window.deriveClassLearningSignals
    ? window.deriveClassLearningSignals(jobs)
    : { topFamilies: [], topConcepts: [], repeatedStudents: [], improvingStudents: [], machineGapSignals: [], reflectionCoverage: null, progressNote: "" };
  const topLearningFamilies = (learningSignals.topConcepts || learningSignals.topFamilies || []).slice(0, 3);
  const repeatedPatterns = (learningSignals.repeatedStudents || []).slice(0, 3);
  const improvingPatterns = (learningSignals.improvingStudents || []).slice(0, 3);
  const machineGapSignals = (learningSignals.machineGapSignals || []).slice(0, 3);
  const instructionalPriorities = (learningSignals.instructionalPriorities || []).slice(0, 4);
  const readyLoopMode = ops?.mode || ops?.configHealth?.mode || (ops?.demoMode ? "PUBLIC_DEMO" : "SCHOOL_INTERNAL");
  const driveMode = ops?.integrations?.driveMode || ops?.configHealth?.drive?.mode || (ops?.storage?.driveRootUrl ? "MANAGED_DRIVE_FOLDER" : "REFERENCE_ONLY");
  const mailMode = ops?.integrations?.mailMode || ops?.configHealth?.email?.mode || "PREVIEW_ONLY";
  const modeCaption = readyLoopMode === "SCHOOL_INTERNAL"
    ? "School-internal mode: saves to configured school workflow when authorised."
    : "Public/demo mode: browser/session or safe demo data only; no production write.";

  return (
    <>
      <div className="dt-admin-stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 22 }}>
        <AdminStatCard label="Current mode" value={readyLoopMode.replace("_", " ")} accent="var(--accent)" sub={modeCaption} />
        <AdminStatCard label="Total submissions" value={String(jobs.length)} accent="var(--accent)" sub="all jobs visible in this deployment" />
        <AdminStatCard label="Active workflow" value={String(activeJobs)} accent="var(--s-submitted)" sub="submitted, queued, or on machine" />
        <AdminStatCard label="Files in Drive" value={String(filesLinked)} accent="var(--s-approved)" sub="jobs linked to uploaded design files" />
        <AdminStatCard label="Print screenshots" value={String(screenshotsLinked)} accent="var(--s-in-prod)" sub="dimension captures attached for 3D prints" />
      </div>

      <AdminPreflightPanel preflight={ops?.preflight} onOpenAsk={onOpenAsk} />

      <div className="dt-admin-ops-grid" style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 14, marginBottom: 22 }}>
        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Data stores</div>
          <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
            <AdminLinkRow
              label="Spreadsheet"
              value={ops?.storage?.spreadsheetUrl ? "Master workbook for jobs, audit, and users." : "Demo snapshot mirrors the live workbook schema, row counts, and sheet structure."}
              meta={ops?.storage?.spreadsheetUrl || ops?.storage?.spreadsheetId || "Demo workbook id unavailable"}
              action="Open spreadsheet"
              href={ops?.storage?.spreadsheetUrl}
              extra={[
                ["Jobs rows", ops?.storage?.jobsSheet?.rows || "Unavailable"],
                ["Audit rows", ops?.storage?.auditSheet?.rows || "Unavailable"],
                ["Users rows", ops?.storage?.usersSheet?.rows || "Unavailable"],
              ]}
            />
            <AdminLinkRow
              label="Jobs sheet"
              value={ops?.storage?.jobsSheet ? `${ops.storage.jobsSheet.rows} rows · ${ops.storage.jobsSheet.headers} headers` : "No Jobs sheet metadata yet."}
              meta={ops?.storage?.jobsSheet?.url || [ops?.storage?.jobsSheet?.name || "Jobs", ops?.storage?.spreadsheetId ? `workbook ${ops.storage.spreadsheetId}` : null].filter(Boolean).join(" · ")}
              action="Open Jobs sheet"
              href={ops?.storage?.jobsSheet?.url}
              extra={[
                ["Sheet", ops?.storage?.jobsSheet?.name || "Jobs"],
                ["Rows", ops?.storage?.jobsSheet?.rows || "Unavailable"],
                ["Headers", ops?.storage?.jobsSheet?.headers || "Unavailable"],
              ]}
            />
            <AdminLinkRow
              label="Audit sheet"
              value={ops?.storage?.auditSheet ? `${ops.storage.auditSheet.rows} rows · ${ops.storage.auditSheet.headers} headers` : "No Audit sheet metadata yet."}
              meta={ops?.storage?.auditSheet?.url || [ops?.storage?.auditSheet?.name || "Audit", ops?.storage?.spreadsheetId ? `workbook ${ops.storage.spreadsheetId}` : null].filter(Boolean).join(" · ")}
              action="Open Audit sheet"
              href={ops?.storage?.auditSheet?.url}
              extra={[
                ["Sheet", ops?.storage?.auditSheet?.name || "Audit"],
                ["Rows", ops?.storage?.auditSheet?.rows || "Unavailable"],
                ["Headers", ops?.storage?.auditSheet?.headers || "Unavailable"],
              ]}
            />
            <AdminLinkRow
              label="Users sheet"
              value={ops?.storage?.usersSheet ? `${ops.storage.usersSheet.rows} rows · ${ops.storage.usersSheet.headers} headers` : "No Users sheet metadata yet."}
              meta={ops?.storage?.usersSheet?.url || [ops?.storage?.usersSheet?.name || "Users", ops?.storage?.spreadsheetId ? `workbook ${ops.storage.spreadsheetId}` : null].filter(Boolean).join(" · ")}
              action="Open Users sheet"
              href={ops?.storage?.usersSheet?.url}
              extra={[
                ["Sheet", ops?.storage?.usersSheet?.name || "Users"],
                ["Rows", ops?.storage?.usersSheet?.rows || "Unavailable"],
                ["Headers", ops?.storage?.usersSheet?.headers || "Unavailable"],
              ]}
            />
            <AdminLinkRow
              label="Uploads folder"
              value={ops?.storage?.driveRootUrl ? "Student files and screenshots are stored in Google Drive." : "Demo storage mirrors the live Drive hierarchy even when direct links stay disabled."}
              meta={[ops?.storage?.driveFolderId || null, ops?.storage?.driveLayout || null].filter(Boolean).join(" · ") || "Drive folder id unavailable in demo mode"}
              action="Open uploads folder"
              href={ops?.storage?.driveRootUrl}
              extra={[
                ["Folder ID", ops?.storage?.driveFolderId || "Unavailable"],
                ["Folder layout", ops?.storage?.driveLayout || "Unavailable"],
              ]}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8, marginBottom: 16 }}>
            <AdminMiniKpi label="Classes live" value={String(classCount)} />
            <AdminMiniKpi label="Special requests" value={String(specialRequestCount)} />
            <AdminMiniKpi label="Staff provisioned" value={String(provisionedStaff)} />
            <AdminMiniKpi label="Audit rows" value={String(auditRows)} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <div className="small-caps" style={{ marginBottom: 8 }}>Integrations</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8 }}>
              <IntegrationStatus
                label="Sheets + Jobs"
                ready={!!ops?.integrations?.sheetsConnected}
                detail={ops?.storage?.spreadsheetUrl ? "Live workbook linked" : "Demo workbook story loaded"}
              />
              <IntegrationStatus
                label="Drive uploads"
                ready={!!ops?.integrations?.driveConnected}
                detail={driveMode === "REFERENCE_ONLY" ? "Reference/link mode" : (ops?.storage?.driveFolderId || "Folder id missing")}
              />
              <IntegrationStatus
                label="Mail notifications"
                ready={!!ops?.integrations?.mailConnected}
                detail={mailMode === "SEND_ENABLED" ? "Real email enabled by config" : "Preview/log only by default"}
              />
              <IntegrationStatus
                label="Coach guidance"
                ready={readyLoopMode === "PUBLIC_DEMO" || !!ops?.integrations?.aiEnabled}
                detail={readyLoopMode === "PUBLIC_DEMO" ? "Local deterministic Coach v2 routes" : (ops?.integrations?.aiEnabled ? "Approved school AI service configured" : "Template fallback active")}
              />
              <IntegrationStatus
                label="Google Site"
                ready={!!ops?.integrations?.siteConnected}
                detail={ops?.integrations?.googleSiteUrl || "Optional handoff link not configured"}
              />
              <IntegrationStatus
                label="File analysis"
                ready={true}
                detail="Reference checks + safe SVG/STL limited analysis; no Drive content fetch in PUBLIC_DEMO"
              />
            </div>
          </div>
          <div style={{
            padding: "12px 14px",
            borderRadius: 12,
            border: "1px solid var(--ink-150)",
            background: "linear-gradient(135deg, rgba(240,249,255,0.82), rgba(255,255,255,1))",
            marginBottom: 16,
          }}>
            <div className="small-caps" style={{ marginBottom: 6, color: "var(--accent-ink)" }}>File analysis capability</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 8 }}>
              Metadata/reference checks are enabled. SVG content analysis runs only on safe pasted/sample SVG text. STL analysis is limited to ASCII STL metadata and explicit not-verified warnings. PUBLIC_DEMO does not fetch private Drive contents or approve files.
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="chip" style={{ background: "var(--ink-0)", color: "var(--accent-ink)" }}>metadata/reference {metadataAnalysisJobs}</span>
              <span className="chip" style={{ background: "var(--ink-0)", color: "var(--accent-ink)" }}>content analysis {contentAnalysisJobs}</span>
              <span className="chip" style={{ background: "var(--ink-0)", color: "var(--ink-600)" }}>Drive fetch disabled in PUBLIC_DEMO</span>
              <span className="chip" style={{ background: "var(--ink-0)", color: "var(--ink-600)" }}>technician remains final reviewer</span>
            </div>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-500)", lineHeight: 1.55 }}>
            {ops?.storage?.jobsSheet?.url
              ? `${readyLoopMode} is active: authorised staff can use the configured Google Workspace records, while email remains ${mailMode.toLowerCase().replace("_", " ")}.`
              : "Demo mode is active: the operator layout uses seeded records, but workbook ids, sheet structure, row counts, and Drive hierarchy still reflect the real deployment story."}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <Button size="sm" variant="default" icon="file" onClick={() => copyAdminText_("ReadyLoop public demo uses sample data only; AI supports explanation and reflection, while humans keep grading, approval, rejection, safety, and production decisions.")}>
              Copy privacy statement
            </Button>
            <Button size="sm" variant="ghost" icon="file" onClick={() => copyAdminText_("metric,value\nTotal submissions," + jobs.length + "\nActive workflow," + activeJobs + "\nFiles in Drive," + filesLinked + "\nPrint screenshots," + screenshotsLinked)}>
              Export audit summary
            </Button>
            {onOpenAsk ? (
              <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk("Explain how Google Workspace supports ReadyLoop using Sheets, Drive, Gmail, and Apps Script, including privacy and human oversight boundaries.")}>
                Ask Coach
              </Button>
            ) : null}
          </div>
        </Card>

        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Workflow distribution</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
            {stateCounts.map(({ st, count }) => (
              <span key={st} className={`chip ${STATE_META[st]?.cls || "submitted"}`}>
                {count} {(STATE_META[st]?.label || st).toLowerCase()}
              </span>
            ))}
          </div>

          <div className="small-caps" style={{ marginBottom: 8 }}>Machine demand</div>
          <div style={{ display: "grid", gap: 8 }}>
            {machineMix.length > 0 ? machineMix.map(({ machine, count }) => (
              <AdminMeterRow
                key={machine.id}
                label={machine.name.replace("GCC LaserPro ", "")}
                value={count}
                max={maxMachineCount}
              />
            )) : (
              <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No jobs yet.</div>
            )}
          </div>
        </Card>
      </div>

      <div className="dt-admin-ops-grid" style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 14 }}>
        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>Provisioning</div>
          <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
            {roleCounts.map(entry => (
              <AdminCountRow key={entry.role} label={entry.role} value={entry.count} />
            ))}
          </div>
          <div style={{
            padding: "10px 12px",
            border: "1px solid var(--ink-150)",
            borderRadius: 8,
            background: studentsMissingProfile > 0 ? "var(--s-needs-fix-bg)" : "var(--ink-50)",
            fontSize: 12.5,
            color: studentsMissingProfile > 0 ? "var(--s-needs-fix)" : "var(--ink-600)",
          }}>
            {studentsMissingProfile > 0
              ? `${studentsMissingProfile} student account(s) are missing year or class. Those students will be rejected when they try to submit.`
              : "All active student accounts shown here have year and class information, so teacher scoping and submission validation will work cleanly."}
          </div>
        </Card>

        <Card padding={18}>
          <div className="small-caps" style={{ marginBottom: 10 }}>System path</div>
          <div style={{ display: "grid", gap: 10 }}>
            <AdminFlowStep num="01" title="Student submits" body="Working file and form data enter the dashboard. 3D prints also require a dimension screenshot." />
            <AdminFlowStep num="02" title="Files go to Drive" body="Attachments are stored in the configured Google Drive folder, grouped for workshop operations." />
            <AdminFlowStep num="03" title="Metadata goes to Jobs" body="Submission data, state, reviewer notes, queue position, and Drive ids are written to the Jobs sheet." />
            <AdminFlowStep num="04" title="History goes to Audit" body="Every state change, issue assignment, note update, and AI call is written to the Audit sheet." />
          </div>
        </Card>
      </div>

      <Card padding={18} style={{ marginTop: 22 }}>
        <div className="small-caps" style={{ marginBottom: 10 }}>Learning signals across the system</div>
        <div className="dt-admin-ops-grid" style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 14 }}>
          <div>
            <div className="small-caps" style={{ marginBottom: 8 }}>Instructional priority ladder</div>
            <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
              {instructionalPriorities.length > 0 ? instructionalPriorities.map((priority, index) => (
                <AdminPatternRow
                  key={`priority-${priority.key}`}
                  label={`${index + 1}. ${priority.title}`}
                  meta={`${priority.urgency} priority · ${priority.studentsAffected} student${priority.studentsAffected === 1 ? "" : "s"} · ${priority.openCount} open revision${priority.openCount === 1 ? "" : "s"} · ${priority.evidenceStageLabel} · ${priority.nextStudyStep}`}
                />
              )) : (
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No whole-system instructional priority is dominating the current data window.</div>
              )}
            </div>

            <div className="small-caps" style={{ marginBottom: 8 }}>Top concept struggle areas</div>
            <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
              {topLearningFamilies.length > 0 ? topLearningFamilies.map(family => (
                <AdminPatternRow
                  key={family.key}
                  label={family.title}
                  meta={`${family.studentsAffected} student${family.studentsAffected === 1 ? "" : "s"} · ${family.openCount} open revision${family.openCount === 1 ? "" : "s"} · ${family.count} issue-linked signal${family.count === 1 ? "" : "s"}`}
                />
              )) : (
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No concept hotspots are visible from current jobs.</div>
              )}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-500)", lineHeight: 1.55 }}>
              {learningSignals.progressNote}
            </div>

            <div className="small-caps" style={{ marginTop: 14, marginBottom: 8 }}>Machine literacy gaps</div>
            <div style={{ display: "grid", gap: 8 }}>
              {machineGapSignals.length > 0 ? machineGapSignals.map(entry => (
                <AdminPatternRow
                  key={entry.key}
                  label={entry.title}
                  meta={`${entry.studentsAffected} student${entry.studentsAffected === 1 ? "" : "s"} · ${entry.openJobs} open job${entry.openJobs === 1 ? "" : "s"} · ${entry.issueCount} active issue${entry.issueCount === 1 ? "" : "s"}`}
                />
              )) : (
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No machine-specific gap is dominating the current revision set.</div>
              )}
            </div>
          </div>

          <div>
            <div className="small-caps" style={{ marginBottom: 8 }}>Student pattern signals</div>
            <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
              {repeatedPatterns.length > 0 ? repeatedPatterns.map(student => (
                <AdminPatternRow
                  key={`${student.name}-${student.familyKey}`}
                  label={student.name}
                  meta={`${student.familyTitle} repeating ${student.count} time${student.count === 1 ? "" : "s"}`}
                />
              )) : (
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No repeating misconception crosses the alert threshold right now.</div>
              )}
            </div>

            <div className="small-caps" style={{ marginBottom: 8 }}>Applying feedback</div>
            <div style={{ display: "grid", gap: 8 }}>
              {improvingPatterns.length > 0 ? improvingPatterns.map(student => (
                <AdminPatternRow
                  key={`${student.name}-${student.latestJobTitle}`}
                  label={student.name}
                  meta={`${student.successCount} later ready job${student.successCount === 1 ? "" : "s"} after feedback · latest: ${student.latestJobTitle}`}
                />
              )) : (
                <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>No improvement pattern is visible yet from the current data window.</div>
              )}
            </div>

            <div style={{
              marginTop: 14,
              padding: "10px 12px",
              borderRadius: 10,
              background: "var(--ink-50)",
              border: "1px solid var(--ink-150)",
            }}>
              <div className="small-caps" style={{ marginBottom: 6 }}>Reflection coverage</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
                {learningSignals.reflectionCoverage
                  ? `${learningSignals.reflectionCoverage.totalReflections} saved reflection${learningSignals.reflectionCoverage.totalReflections === 1 ? "" : "s"} across the visible system. ${learningSignals.reflectionCoverage.openJobsWithReflection} open revision${learningSignals.reflectionCoverage.openJobsWithReflection === 1 ? " has" : "s have"} a student reflection, while ${learningSignals.reflectionCoverage.openJobsWithoutReflection} ${learningSignals.reflectionCoverage.openJobsWithoutReflection === 1 ? "still needs" : "still need"} one.`
                  : "Reflection coverage will appear once students start saving revision reflections."}
              </div>
            </div>
            <div style={{
              marginTop: 10,
              padding: "10px 12px",
              borderRadius: 10,
              background: "var(--ink-50)",
              border: "1px solid var(--ink-150)",
            }}>
              <div className="small-caps" style={{ marginBottom: 6 }}>Reflection engagement</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
                {learningSignals.reflectionSignals
                  ? `${learningSignals.reflectionSignals.developed} developed, ${learningSignals.reflectionSignals.growing} growing, and ${learningSignals.reflectionSignals.started} starter reflection record${learningSignals.reflectionSignals.started === 1 ? "" : "s"} across visible jobs. ${learningSignals.reflectionSignals.meaningful} count as meaningful evidence, while ${learningSignals.reflectionSignals.generic} still read like quick notes.`
                  : "Reflection engagement appears once students save reflections."}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </>
  );
};

const AdminRules = () => (
  <Card className="dt-admin-table-card">
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr style={{ textAlign: "left", color: "var(--ink-500)", fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Year</th>
          <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Laser max</th>
          <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>3D print max</th>
          <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Accepted files</th>
          <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Note</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(YEAR_RULES).map(([y, r]) => (
          <tr key={y} style={{ borderBottom: "1px solid var(--ink-100)" }}>
            <td style={{ padding: "10px 12px", fontWeight: 600 }}>{y}</td>
            <td style={{ padding: "10px 12px", fontFamily: "var(--font-mono)" }}>{r.laser_max}</td>
            <td style={{ padding: "10px 12px", fontFamily: "var(--font-mono)" }}>{r.print_max}</td>
            <td style={{ padding: "10px 12px", color: "var(--ink-600)" }}>{r.files_ok.join(", ")}</td>
            <td style={{ padding: "10px 12px", color: "var(--ink-600)" }}>{r.note}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <div style={{ marginTop: 14, fontSize: 12, color: "var(--ink-500)" }}>
      Rules are curriculum-imposed caps (tighter than machine maxima). Edit in production to roll out new year-group access.
    </div>
  </Card>
);

const AdminPreflightPanel = ({ preflight, onOpenAsk }) => {
  const [pilotResult, setPilotResult] = React.useState(null);
  const [pilotBusy, setPilotBusy] = React.useState("");
  const statusRows = [
    ["Current mode", preflight?.activeMode || "PUBLIC_DEMO", preflight?.activeMode === "SCHOOL_INTERNAL" ? "Ready" : "Preview only"],
    ["Sheet status", preflight?.sheet?.status || "Preview only", preflight?.sheet?.status || "Preview only"],
    ["Drive status", preflight?.drive?.status || "Preview only", preflight?.drive?.status || "Preview only"],
    ["Gmail status", preflight?.gmail?.status || "Preview only", preflight?.gmail?.status || "Preview only"],
    ["Role status", preflight?.roles?.status || "Preview only", preflight?.roles?.status || "Preview only"],
    ["Audit status", preflight?.sheet?.auditSheet?.status || "Preview only", preflight?.sheet?.auditSheet?.status || "Preview only"],
  ];
  const ready = !!preflight?.readyForStaffPilot;
  const warnings = preflight?.dangerousConfigWarnings?.length
    ? preflight.dangerousConfigWarnings
    : (preflight?.warnings || []);
  const checklist = preflight?.uatChecklist || [
    { item: "Approved school Sheet configured", status: "Preview only" },
    { item: "Approved Drive evidence folder reachable", status: "Preview only" },
    { item: "Email policy reviewed", status: "Preview only" },
    { item: "Staff UAT completed", status: "Needs UAT" },
  ];
  const setupChecklistText = [
    "ReadyLoop staff-pilot setup checklist",
    "1. Set READYLOOP_MODE=SCHOOL_INTERNAL only for the internal deployment.",
    "2. Configure READYLOOP_SHEET_ID, READYLOOP_SUBMISSIONS_SHEET_NAME, and READYLOOP_AUDIT_SHEET_NAME.",
    "3. Verify Jobs, Audit, and Users headers before any write.",
    "4. Configure the approved Drive evidence folder or stay in reference-only mode.",
    "5. Keep Gmail preview-only until email policy and test recipient are approved.",
    "6. Provision admin, teacher, technician, and sample student roles.",
    "7. Run staff UAT with sample users and RL-PILOT rows before real students.",
  ].join("\n");
  const uatChecklistText = checklist.map((item, index) => `${index + 1}. ${item.item} — ${item.status}`).join("\n");
  const runPilotAction = (name, fn) => {
    setPilotBusy(name);
    return fn()
      .then((res) => setPilotResult(res))
      .catch((err) => setPilotResult({
        ok: false,
        action: name,
        mode: preflight?.activeMode || "PUBLIC_DEMO",
        actions: [],
        warnings: [],
        errors: [err?.message || "Pilot action failed."],
        nextSteps: ["Fix the reported issue, then rerun preflight."],
      }))
      .finally(() => setPilotBusy(""));
  };
  const copyPilotPackage = (name, fn, pickText) => {
    setPilotBusy(name);
    return fn()
      .then((res) => {
        setPilotResult(res);
        copyAdminText_(pickText ? pickText(res) : JSON.stringify(res || {}, null, 2));
      })
      .catch((err) => {
        const blocked = {
          ok: false,
          action: name,
          mode: preflight?.activeMode || "PUBLIC_DEMO",
          verdict: "FAILED_REHEARSAL",
          warnings: [],
          errors: [err?.message || "Copy/export failed."],
          nextSafeAction: "Fix the reported issue, then rerun preflight before UAT.",
        };
        setPilotResult(blocked);
        copyAdminText_(JSON.stringify(blocked, null, 2));
      })
      .finally(() => setPilotBusy(""));
  };
  const sampleData = pilotResult?.sampleData || null;
  const pilotWarnings = [
    ...(pilotResult?.warnings || []),
    ...(pilotResult?.errors || []),
  ];
  const pilotVerdict = String(pilotResult?.verdict || "");
  const blockedPilot = /^(BLOCKED|FAILED)/.test(pilotVerdict);
  const blockedReason = (pilotResult?.errors || [])[0] || (pilotResult?.warnings || [])[0] || "No blocker detail reported.";
  const affectedResource = /Sheet|header|tab/i.test(blockedReason) ? "Sheet / headers"
    : /Drive|folder|file/i.test(blockedReason) ? "Drive evidence"
    : /Gmail|email|Mail/i.test(blockedReason) ? "Gmail policy"
    : /role|Users|user/i.test(blockedReason) ? "Users / roles"
    : /Audit/i.test(blockedReason) ? "Audit"
    : /PUBLIC_DEMO|production|RL-PILOT|safety/i.test(blockedReason) ? "Public-demo safety boundary"
    : "Configuration or permission";
  return (
    <Card className="dt-admin-preflight-card" padding={18} style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap", marginBottom: 14 }}>
        <div>
          <div className="small-caps" style={{ marginBottom: 6 }}>School internal readiness</div>
          <h2 className="dt-admin-section-title">Controlled staff-pilot preflight</h2>
          <p style={{ margin: "8px 0 0", fontSize: 13, color: "var(--ink-600)", lineHeight: 1.55, maxWidth: 760 }}>
            This read-only check separates PUBLIC_DEMO safety from SCHOOL_INTERNAL readiness. Public users cannot toggle production mode here.
          </p>
        </div>
        <span className="chip" style={{
          background: ready ? "var(--s-approved-bg)" : "var(--s-needs-fix-bg)",
          color: ready ? "var(--s-approved)" : "var(--s-needs-fix)",
        }}>
          {ready ? "Ready for staff pilot" : (preflight?.verdict || "Needs UAT")}
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 14 }}>
        {statusRows.map(([label, value, status]) => (
          <PreflightStatusCard key={label} label={label} value={value} status={status} />
        ))}
      </div>
      <div className="dt-admin-ops-grid" style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 14 }}>
        <div style={{
          border: "1px solid var(--ink-150)",
          borderRadius: 12,
          padding: "12px 14px",
          background: "var(--ink-50)",
        }}>
          <div className="small-caps" style={{ marginBottom: 8 }}>UAT checklist</div>
          <div style={{ display: "grid", gap: 7 }}>
            {checklist.map((item) => (
              <div key={item.item} style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: "var(--ink-700)" }}>{item.item}</span>
                <PreflightPill status={item.status} />
              </div>
            ))}
          </div>
        </div>
        <div style={{
          border: "1px solid var(--ink-150)",
          borderRadius: 12,
          padding: "12px 14px",
          background: "var(--ink-50)",
        }}>
          <div className="small-caps" style={{ marginBottom: 8 }}>Pilot notes</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>
            PUBLIC_DEMO blocks production writes, real Drive uploads, and real emails. SCHOOL_INTERNAL belongs in a school-owned deployment with real IDs stored in Script Properties, not source files. Run dry-run before seed, use sample users only, keep Gmail preview-only until policy approval, and clear only RL-PILOT rows.
          </div>
          {warnings.length > 0 ? (
            <div style={{ display: "grid", gap: 6, marginBottom: 10 }}>
              {warnings.slice(0, 4).map((warning, index) => (
                <div key={index} style={{ fontSize: 11.5, color: "var(--s-needs-fix)", lineHeight: 1.45 }}>
                  {warning}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 11.5, color: "var(--s-approved)", marginBottom: 10 }}>No blocking warnings reported by preflight.</div>
          )}
          {onOpenAsk ? (
            <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk("Is ReadyLoop ready for school-internal use? Explain current preflight status, missing config, and staff UAT steps.")}>
              Ask Coach about preflight
            </Button>
          ) : null}
        </div>
      </div>
      <div style={{
        marginTop: 14,
        border: "1px solid var(--ink-150)",
        borderRadius: 12,
        padding: "14px",
        background: "linear-gradient(135deg, rgba(242,238,255,0.55), rgba(255,255,255,0.95))",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", flexWrap: "wrap", marginBottom: 12 }}>
          <div>
            <div className="small-caps" style={{ marginBottom: 6 }}>Staff pilot setup</div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Guarded sample-data tools</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, maxWidth: 760 }}>
              These actions cannot toggle production mode. PUBLIC_DEMO returns safe diagnostics only; seeding and clearing only target RL-PILOT sample rows in configured demo/test or school-internal sheets.
            </div>
          </div>
          <span className="chip" style={{ background: "var(--ink-100)", color: "var(--ink-700)" }}>
            Next safe action: {ready ? "Run sample UAT" : "Resolve preflight warnings"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          <Button size="sm" variant="default" icon="check" disabled={!!pilotBusy} onClick={() => runPilotAction("diagnostics", () => API.getReadyLoopPilotDiagnostics())}>
            {pilotBusy === "diagnostics" ? "Checking…" : "Run pilot diagnostics"}
          </Button>
          <Button size="sm" variant="default" icon="check" disabled={!!pilotBusy} onClick={() => runPilotAction("dry-run-rehearsal", () => API.runReadyLoopStaffPilotRehearsal({
            dryRun: true,
            mode: preflight?.activeMode || "PUBLIC_DEMO",
            includeSeed: true,
            includeClear: false,
            includeDriveCheck: true,
            includeAuditCheck: true,
          }))}>
            {pilotBusy === "dry-run-rehearsal" ? "Running…" : "Run dry-run rehearsal"}
          </Button>
          <Button size="sm" variant="default" icon="file" disabled={!!pilotBusy} onClick={() => copyPilotPackage("handoff-package", () => API.buildReadyLoopStaffPilotHandoffPackage(), res => res.copyReadyStaffPilotInstructions || JSON.stringify(res, null, 2))}>
            {pilotBusy === "handoff-package" ? "Preparing…" : "Copy staff-pilot handoff"}
          </Button>
          <Button size="sm" variant="ghost" icon="file" onClick={() => copyAdminText_(JSON.stringify(preflight || {}, null, 2))}>
            Copy preflight report
          </Button>
          <Button size="sm" variant="ghost" icon="settings" disabled={!!pilotBusy} onClick={() => runPilotAction("dry-run-setup", () => API.setupReadyLoopSchoolInternalPilot({ dryRun: true }))}>
            {pilotBusy === "dry-run-setup" ? "Checking…" : "Dry-run setup"}
          </Button>
          <Button size="sm" variant="ghost" icon="file" onClick={() => copyAdminText_(setupChecklistText)}>
            Copy setup checklist
          </Button>
          <Button size="sm" variant="ghost" icon="file" onClick={() => copyAdminText_(uatChecklistText)}>
            Copy UAT checklist
          </Button>
          <Button size="sm" variant="ghost" icon="file" disabled={!!pilotBusy} onClick={() => runPilotAction("dry-run-seed", () => API.seedReadyLoopPilotSampleData({ dryRun: true }))}>
            {pilotBusy === "dry-run-seed" ? "Checking…" : "Dry-run seed"}
          </Button>
          <Button size="sm" variant="ghost" icon="file" disabled={!!pilotBusy} onClick={() => runPilotAction("seed", () => API.seedReadyLoopPilotSampleData())}>
            {pilotBusy === "seed" ? "Seeding…" : "Seed RL-PILOT sample data"}
          </Button>
          <Button size="sm" variant="ghost" icon="x" disabled={!!pilotBusy} onClick={() => runPilotAction("dry-run-clear", () => API.clearReadyLoopPilotSampleData({ dryRun: true }))}>
            {pilotBusy === "dry-run-clear" ? "Checking…" : "Dry-run clear"}
          </Button>
          <Button size="sm" variant="ghost" icon="x" disabled={!!pilotBusy} onClick={() => runPilotAction("clear", () => API.clearReadyLoopPilotSampleData())}>
            {pilotBusy === "clear" ? "Clearing…" : "Clear RL-PILOT sample data"}
          </Button>
          <Button size="sm" variant="ghost" icon="check" disabled={!!pilotBusy} onClick={() => runPilotAction("verify-audit", () => API.verifyReadyLoopPilotAuditTrail())}>
            {pilotBusy === "verify-audit" ? "Verifying…" : "Verify pilot audit"}
          </Button>
          <Button size="sm" variant="ghost" icon="file" disabled={!pilotResult} onClick={() => copyAdminText_(JSON.stringify(pilotResult || {}, null, 2))}>
            Copy rehearsal report
          </Button>
          <Button size="sm" variant="ghost" icon="file" disabled={!!pilotBusy} onClick={() => copyPilotPackage("dry-run-report", () => API.runReadyLoopStaffPilotRehearsal({
            dryRun: true,
            mode: preflight?.activeMode || "PUBLIC_DEMO",
            includeSeed: true,
            includeClear: false,
            includeDriveCheck: true,
            includeAuditCheck: true,
          }), res => JSON.stringify(res || {}, null, 2))}>
            {pilotBusy === "dry-run-report" ? "Preparing…" : "Copy dry-run rehearsal report"}
          </Button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
          <PreflightStatusCard
            label="Rehearsal verdict"
            value={pilotResult?.verdict || "Not run"}
            status={pilotResult?.verdict || "Preview only"}
          />
          <PreflightStatusCard
            label="Sample data"
            value={sampleData ? `${sampleData.count || 0} RL-PILOT rows` : "Not checked"}
            status={sampleData?.status || "Preview only"}
          />
          <PreflightStatusCard
            label="Seed action"
            value={sampleData?.canSeed ? "Guarded" : "Blocked in public demo"}
            status={sampleData?.canSeed ? "Needs UAT" : "Preview only"}
          />
          <PreflightStatusCard
            label="Clear action"
            value={sampleData?.canClear ? "RL-PILOT only" : "Blocked in public demo"}
            status={sampleData?.canClear ? "Needs UAT" : "Preview only"}
          />
          <PreflightStatusCard
            label="Drive test"
            value={pilotResult?.driveDiagnostics?.parserTest?.extractedId ? "Parser ready" : "Reference only"}
            status={pilotResult?.driveDiagnostics?.status || preflight?.drive?.status || "Preview only"}
          />
          <PreflightStatusCard
            label="Audit verification"
            value={pilotResult?.auditVerification ? (pilotResult.auditVerification.ok ? "Verified" : "Missing events") : (pilotResult?.action === "verify_pilot_audit_trail" ? (pilotResult.ok ? "Verified" : "Missing events") : "Not checked")}
            status={pilotResult?.auditVerification ? (pilotResult.auditVerification.ok ? "Ready" : "Needs UAT") : (pilotResult?.action === "verify_pilot_audit_trail" ? (pilotResult.ok ? "Ready" : "Needs UAT") : "Preview only")}
          />
        </div>
        {pilotResult ? (
          <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
            <strong style={{ color: pilotResult.ok ? "var(--s-approved)" : "var(--s-needs-fix)" }}>
              {pilotResult.dryRun ? "Dry-run result:" : (pilotResult.ok ? "Pilot action completed:" : "Pilot action blocked:")}
            </strong>{" "}
            {(pilotResult.actions || []).join(" · ") || pilotWarnings.join(" · ") || "No action was taken."}
            {(pilotResult.wouldCreate || []).length || (pilotResult.wouldDelete || []).length || (pilotResult.wouldWrite || []).length ? (
              <div style={{ marginTop: 6 }}>
                Planned: {[...(pilotResult.wouldCreate || []).map(id => `create ${id}`), ...(pilotResult.wouldDelete || []).map(id => `delete ${id}`), ...(pilotResult.wouldWrite || [])].slice(0, 5).join(" · ")}
              </div>
            ) : null}
            {(pilotResult.sampleIds || pilotResult.clearedIds || []).length ? (
              <div style={{ marginTop: 6 }}>
                IDs: {(pilotResult.sampleIds || pilotResult.clearedIds || []).slice(0, 6).join(", ")}
              </div>
            ) : null}
            {(pilotResult.seededIds || pilotResult.clearedIds || []).length ? (
              <div style={{ marginTop: 6 }}>
                Rehearsal IDs: {[...(pilotResult.seededIds || []), ...(pilotResult.clearedIds || [])].slice(0, 6).join(", ")}
              </div>
            ) : null}
            {pilotResult.steps?.length ? (
              <div style={{ marginTop: 6 }}>
                Steps: {pilotResult.steps.map(step => `${step.label}:${step.ok ? "ok" : "blocked"}`).join(" · ")}
              </div>
            ) : null}
            {(pilotResult.nextSteps || []).length > 0 ? (
              <div style={{ marginTop: 6 }}>
                Next: {pilotResult.nextSteps.slice(0, 2).join(" ")}
              </div>
            ) : null}
            {pilotResult.nextSafeAction ? (
              <div style={{ marginTop: 6 }}>
                Next safe action: {pilotResult.nextSafeAction}
              </div>
            ) : null}
            {blockedPilot ? (
              <div style={{
                marginTop: 10,
                padding: "10px 12px",
                borderRadius: 10,
                border: "1px solid color-mix(in oklab, var(--s-needs-fix) 28%, var(--ink-150))",
                background: "var(--s-needs-fix-bg)",
                color: "var(--ink-700)",
              }}>
                <div style={{ fontWeight: 800, color: "var(--s-needs-fix)", marginBottom: 4 }}>Blocked-state details</div>
                <div>Exact reason: {maskAdminMessageForDisplay_(blockedReason)}</div>
                <div>Affected resource: {affectedResource}</div>
                <div>Dry-run can still proceed: {pilotVerdict === "BLOCKED_BY_SAFETY" ? "Yes, dry-run only" : "Yes, after the reported config/permission item is fixed"}</div>
                <div>UAT stop condition: stop if verdict is BLOCKED_BY_CONFIG, BLOCKED_BY_PERMISSION, BLOCKED_BY_SAFETY, or FAILED_REHEARSAL.</div>
              </div>
            ) : null}
          </div>
        ) : (
          <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-500)", lineHeight: 1.55 }}>
            Run diagnostics before staff UAT. Seed and clear are deliberately guarded and will not touch production records from PUBLIC_DEMO.
          </div>
        )}
      </div>
    </Card>
  );
};

const AdminUsers = ({ compact }) => {
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");
  const privacyMode = adminDemoPrivacyMode_();
  React.useEffect(() => {
    let alive = true;
    setLoading(true);
    API.listUsers()
      .then(rows => {
        if (!alive) return;
        setUsers(rows || []);
        setLoadError("");
      })
      .catch(err => {
        if (!alive) return;
        setUsers([]);
        setLoadError(err?.message || "User records are not available to this viewer.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, []);

  if (loading) {
    return (
      <Card padding={18}>
        <div className="small-caps" style={{ marginBottom: 8 }}>Users & roles</div>
        <div style={{ fontSize: 13, color: "var(--ink-600)" }}>Loading user and role records…</div>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card padding={18}>
        <div className="small-caps" style={{ marginBottom: 8 }}>Users & roles</div>
        <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 8 }}>
          User management is read-only in this demo surface. The app could not load the live user sheet for this viewer.
        </div>
        <div style={{ fontSize: 11.5, color: "var(--ink-500)", fontFamily: "var(--font-mono)", wordBreak: "break-word" }}>
          {maskAdminMessageForDisplay_(loadError)}
        </div>
      </Card>
    );
  }

  if (compact) {
    return (
      <div style={{ display: "grid", gap: 10 }}>
        {privacyMode ? (
          <div className="chip" style={{ justifySelf: "start", background: "var(--ink-100)", color: "var(--ink-700)" }}>
            Demo privacy: emails are masked in this public/sample view.
          </div>
        ) : null}
        {users.map(u => {
          const rawName = u.display_name || u.name || "—";
          const displayName = privacyMode ? maskAdminNameForDemo_(rawName) : rawName;
          const displayEmail = privacyMode ? maskAdminEmailForDemo_(u.email) : u.email;
          return (
            <Card key={u.email} padding={16}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "var(--ink-800)", marginBottom: 4 }}>
                    {displayName}
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--ink-500)", wordBreak: "break-word" }}>
                    {displayEmail}
                  </div>
                </div>
                <span className="chip" style={{ background: "var(--ink-100)", color: "var(--ink-700)", flexShrink: 0 }}>
                  {u.role}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)" }}>
                <strong style={{ color: "var(--ink-700)" }}>Year / class:</strong>{" "}
                {[u.year, u.class].filter(Boolean).join(" · ") || "—"}
              </div>
            </Card>
          );
        })}
      </div>
    );
  }

  return (
    <Card className="dt-admin-table-card">
      {privacyMode ? (
        <div className="chip" style={{ marginBottom: 12, background: "var(--ink-100)", color: "var(--ink-700)" }}>
          Demo privacy: emails are masked in this public/sample view.
        </div>
      ) : null}
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ textAlign: "left", color: "var(--ink-500)", fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Email</th>
            <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Name</th>
            <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Role</th>
            <th style={{ padding: "8px 12px", borderBottom: "1px solid var(--ink-150)" }}>Year / Class</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => {
            const rawName = u.display_name || u.name || "—";
            const displayName = privacyMode ? maskAdminNameForDemo_(rawName) : rawName;
            const displayEmail = privacyMode ? maskAdminEmailForDemo_(u.email) : u.email;
            return (
              <tr key={u.email} style={{ borderBottom: "1px solid var(--ink-100)" }}>
                <td style={{ padding: "10px 12px", fontFamily: "var(--font-mono)", fontSize: 12 }}>{displayEmail}</td>
                <td style={{ padding: "10px 12px" }}>{displayName}</td>
                <td style={{ padding: "10px 12px" }}><span className={`chip`} style={{ background: "var(--ink-100)", color: "var(--ink-700)" }}>{u.role}</span></td>
                <td style={{ padding: "10px 12px", color: "var(--ink-600)" }}>{[u.year, u.class].filter(Boolean).join(" · ") || "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
};

const AdminMachines = () => (
  <div className="dt-admin-grid">
    {Object.values(MACHINES).map(m => (
      <Card key={m.id} className="dt-admin-machine-card">
        <div className="small-caps" style={{ marginBottom: 6 }}>{m.kind}</div>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{m.name}</div>
        <div style={{ fontSize: 12, color: "var(--ink-500)", fontFamily: "var(--font-mono)", marginBottom: 10 }}>{m.process} · bed {m.bed}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-700)", marginBottom: 8 }}>
          <strong>Files:</strong> {m.files.join(", ")}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.5 }}>{m.tip}</div>
      </Card>
    ))}
  </div>
);

const AdminAudit = () => {
  const [entries, setEntries] = React.useState([]);
  const [loadError, setLoadError] = React.useState("");
  const privacyMode = adminDemoPrivacyMode_();
  React.useEffect(() => {
    let alive = true;
    const tick = () => API.listAudit()
      .then(rows => {
        if (!alive) return;
        setEntries(rows || []);
        setLoadError("");
      })
      .catch(err => {
        if (!alive) return;
        setLoadError(err?.message || "Audit log is unavailable for this viewer.");
      });
    tick();
    const id = setInterval(tick, 2000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return (
    <Card className="dt-admin-table-card dt-admin-audit-card">
      {loadError && (
        <div style={{
          marginBottom: 12,
          padding: "10px 12px",
          borderRadius: 10,
          background: "var(--ink-50)",
          border: "1px solid var(--ink-150)",
          fontSize: 12.5,
          color: "var(--ink-600)",
          lineHeight: 1.45,
        }}>
          Audit is read-only here. Live audit rows could not be loaded for this viewer: <span style={{ fontFamily: "var(--font-mono)" }}>{maskAdminMessageForDisplay_(loadError)}</span>
        </div>
      )}
      <div style={{ maxHeight: 520, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead style={{ position: "sticky", top: 0, background: "var(--ink-0)" }}>
            <tr style={{ textAlign: "left", color: "var(--ink-500)", fontFamily: "var(--font-mono)", fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              <th style={{ padding: "8px 10px", borderBottom: "1px solid var(--ink-150)", width: 170 }}>When</th>
              <th style={{ padding: "8px 10px", borderBottom: "1px solid var(--ink-150)", width: 160 }}>Actor</th>
              <th style={{ padding: "8px 10px", borderBottom: "1px solid var(--ink-150)", width: 90 }}>Job</th>
              <th style={{ padding: "8px 10px", borderBottom: "1px solid var(--ink-150)", width: 130 }}>Action</th>
              <th style={{ padding: "8px 10px", borderBottom: "1px solid var(--ink-150)" }}>Detail</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 && (
              <tr><td colSpan={5} style={{ padding: 30, textAlign: "center", color: "var(--ink-400)" }}>No audit entries yet. Actions in the app will show here.</td></tr>
            )}
            {entries.map((e, i) => {
              const actor = e.actor_email || e.actor || "—";
              const displayActor = privacyMode ? maskAdminEmailForDemo_(actor) : actor;
              return (
              <tr key={i} style={{ borderBottom: "1px solid var(--ink-100)" }}>
                <td style={{ padding: "8px 10px", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink-600)" }}>{String(e.ts || "").replace("T", " ").slice(0, 19)}</td>
                <td style={{ padding: "8px 10px", fontSize: 11.5 }}>{displayActor}</td>
                <td style={{ padding: "8px 10px", fontFamily: "var(--font-mono)", fontSize: 11 }}>{e.job_id || e.jobId || "—"}</td>
                <td style={{ padding: "8px 10px" }}>
                  <span className={`chip`} style={{
                    background: e.action === "ai_call" ? "var(--ai-bg)" : "var(--ink-100)",
                    color:      e.action === "ai_call" ? "var(--ai-ink)" : "var(--ink-700)",
                  }}>{e.action || "—"}</span>
                </td>
                <td style={{ padding: "8px 10px", fontSize: 11.5, color: "var(--ink-600)" }}>
                  {(() => {
                    const before = e.before_json || e.before;
                    const after  = e.after_json  || e.after;
                    const meta   = e.meta_json   || e.meta;
                    return <>
                      {before && after && typeof before === "object" && typeof after === "object" && before.state && after.state
                        ? `${before.state} → ${after.state}` : null}
                      {meta?.reason && ` · ${meta.reason}`}
                      {meta?.promptId && ` · ${meta.promptId} v${meta.promptVersion} · ${meta.model}`}
                      {meta?.refused && <span style={{ color: "var(--s-rejected)" }}> · refused</span>}
                    </>;
                  })()}
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

const AdminAISafeguards = ({ onOpenAsk }) => {
  const privacyStatement = "ReadyLoop uses sample/demo data in the public build. AI supports explanation, revision, and reflection only; teachers and technicians keep final grading, approval, rejection, safety, and production decisions.";
  const rules = [
    ["No grading", "The AI coach may explain a concept or suggest a retry, but it does not assign marks or judge achievement."],
    ["No approval or rejection", "Technicians and teachers keep final review, safety, fabrication, queue, approval, return, and rejection decisions."],
    ["Sample public data", "The public AIREA demo uses seeded sample records. Real student information is not shown in the public visitor flow."],
    ["Bounded content", "Known IB Design Technology prompts use pre-authored mini-lessons and responsible fallback wording before any generic response."],
    ["Audit trail", "State changes and AI calls are designed to be logged so the workflow remains explainable and reviewable."],
    ["Google Workspace fit", "Sheets, Drive, Gmail, and Apps Script provide a low-cost school deployment path with familiar admin controls."],
  ];
  return (
    <div className="dt-admin-safeguards-layout">
      <Card padding={18} className="dt-admin-safeguards-lead">
        <div className="small-caps" style={{ marginBottom: 10 }}>AI safeguards</div>
        <h2 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 750, letterSpacing: 0, lineHeight: 1.1 }}>Bounded AI, human-led workflow</h2>
        <p style={{ margin: "0 0 14px", fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>
          ReadyLoop is a GenAI-supported learning layer, not an automated assessor or workshop controller.
          The AI explains, coaches, suggests, and prompts reflection. Humans keep decisions that affect safety,
          production, grading, and student care.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button size="sm" variant="default" icon="file" onClick={() => copyAdminText_(privacyStatement)}>
            Copy privacy statement
          </Button>
          <Button size="sm" variant="ghost" icon="file" onClick={() => copyAdminText_(["Safeguard,Meaning", ...rules.map(([title, body]) => `${title},"${body}"`)].join("\n"))}>
            Export safeguards summary
          </Button>
          {onOpenAsk ? (
            <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk("Explain ReadyLoop's responsible AI safeguards for a school admin and competition judge. Mention sample data, human oversight, and what AI does not do.")}>
              Ask Coach
            </Button>
          ) : null}
        </div>
      </Card>
      <div className="dt-admin-grid">
        {rules.map(([title, body]) => (
          <Card key={title} padding={16} className="dt-admin-safeguard-card">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                background: "var(--accent-soft)",
                color: "var(--accent-ink)",
                display: "grid",
                placeItems: "center",
              }}>
                <Icon name="check" size={16} />
              </span>
              <strong style={{ fontSize: 14.5 }}>{title}</strong>
            </div>
            <div style={{ fontSize: 12.8, color: "var(--ink-600)", lineHeight: 1.55 }}>{body}</div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const AdminStatCard = ({ label, value, accent, sub }) => (
  <Card className="dt-admin-stat-card">
    <div className="dt-admin-stat-label" style={{ color: "var(--ink-500)" }}>
      {label}
    </div>
    <div className="dt-admin-stat-value" style={{ color: accent }}>
      {value}
    </div>
    <div className="dt-admin-stat-sub">{sub}</div>
  </Card>
);

const AdminLinkRow = ({ label, value, meta, action, href, extra = [] }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 10,
    padding: "12px 14px",
    background: "var(--ink-50)",
  }}>
    <div className="small-caps" style={{ marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55, marginBottom: 6 }}>{value}</div>
    <div style={{ fontSize: 11.5, color: "var(--ink-500)", fontFamily: "var(--font-mono)", wordBreak: "break-word", marginBottom: action ? 10 : 0 }}>
      {meta}
    </div>
    {action && (
      <Button size="sm" variant="ghost" onClick={() => openAdminReference({ label, href, value, meta, extra })}>
        {action}
      </Button>
    )}
  </div>
);

const AdminCountRow = ({ label, value }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", textTransform: "capitalize" }}>{label}</div>
    <div className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{value}</div>
  </div>
);

const AdminMiniKpi = ({ label, value }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "10px 12px",
    background: "var(--ink-50)",
  }}>
    <div style={{ fontSize: 10.5, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
      {label}
    </div>
    <div style={{ fontSize: 20, fontFamily: "var(--font-sans)", fontWeight: 750, color: "var(--ink-800)", lineHeight: 1 }}>{value}</div>
  </div>
);

const preflightStatusTone_ = (status) => {
  const value = String(status || "").toLowerCase();
  if (value.includes("ready")) return { bg: "var(--s-approved-bg)", fg: "var(--s-approved)" };
  if (value.includes("preview") || value.includes("disabled")) return { bg: "var(--ink-100)", fg: "var(--ink-600)" };
  if (value.includes("uat")) return { bg: "var(--s-in-queue-bg)", fg: "var(--s-in-queue)" };
  if (value.includes("permission") || value.includes("missing")) return { bg: "var(--s-needs-fix-bg)", fg: "var(--s-needs-fix)" };
  return { bg: "var(--ink-100)", fg: "var(--ink-700)" };
};

const PreflightPill = ({ status }) => {
  const tone = preflightStatusTone_(status);
  return (
    <span className="chip" style={{ background: tone.bg, color: tone.fg, flexShrink: 0 }}>
      {status || "Unknown"}
    </span>
  );
};

const PreflightStatusCard = ({ label, value, status }) => {
  const tone = preflightStatusTone_(status);
  return (
    <div style={{
      border: "1px solid var(--ink-150)",
      borderRadius: 10,
      padding: "11px 12px",
      background: "var(--ink-50)",
    }}>
      <div className="small-caps" style={{ marginBottom: 5 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 650, color: "var(--ink-800)", lineHeight: 1.25, wordBreak: "break-word" }}>{value}</div>
      <span className="chip" style={{ marginTop: 8, background: tone.bg, color: tone.fg }}>{status || "Unknown"}</span>
    </div>
  );
};

const IntegrationStatus = ({ label, ready, detail }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "10px 12px",
    background: ready ? "oklch(97% 0.03 145)" : "var(--ink-50)",
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
      <span style={{
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: ready ? "var(--s-approved)" : "var(--ink-300)",
        flexShrink: 0,
      }} />
      <div style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </div>
    </div>
    <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.5 }}>
      {detail}
    </div>
  </div>
);

const AdminMeterRow = ({ label, value, max }) => (
  <div>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 5 }}>
      <div style={{ fontSize: 12.5, color: "var(--ink-700)" }}>{label}</div>
      <div className="mono" style={{ fontSize: 11, color: "var(--ink-500)" }}>{value}</div>
    </div>
    <div style={{ height: 8, background: "var(--ink-100)", borderRadius: 999, overflow: "hidden" }}>
      <div style={{ width: `${Math.max(8, Math.round((value / Math.max(max, 1)) * 100))}%`, height: "100%", background: "var(--accent)" }} />
    </div>
  </div>
);

const AdminPatternRow = ({ label, meta }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 8,
    padding: "10px 12px",
    background: "var(--ink-50)",
  }}>
    <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-800)", marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 11.5, color: "var(--ink-500)", lineHeight: 1.45 }}>{meta}</div>
  </div>
);

const AdminFlowStep = ({ num, title, body }) => (
  <div style={{
    display: "grid",
    gridTemplateColumns: "44px 1fr",
    gap: 12,
    padding: "12px 14px",
    border: "1px solid var(--ink-150)",
    borderRadius: 10,
    background: "var(--ink-50)",
  }}>
    <div style={{
      width: 30,
      height: 30,
      borderRadius: "50%",
      background: "var(--accent-soft)",
      color: "var(--accent-ink)",
      display: "grid",
      placeItems: "center",
      fontSize: 11,
      fontFamily: "var(--font-mono)",
      fontWeight: 600,
    }}>
      {num}
    </div>
    <div>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink-800)", marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{body}</div>
    </div>
  </div>
);

Object.assign(window, { AdminOverview });
