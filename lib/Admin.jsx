// Admin surfaces: year-group rules, users & roles, machines, audit log.
// Read-only in demo mode; writes go through API.* so swap-out is trivial.

const AdminOverview = ({ jobs }) => {
  const [tab, setTab] = React.useState("rules");
  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 32px 80px" }}>
      <div style={{ marginBottom: 20 }}>
        <div className="small-caps" style={{ marginBottom: 6 }}>Admin</div>
        <h1 style={{ margin: 0, fontSize: 30, fontFamily: "var(--font-serif)", fontWeight: 500, letterSpacing: -0.6 }}>
          System configuration
        </h1>
      </div>
      <div style={{ marginBottom: 18 }}>
        <Segmented
          value={tab}
          onChange={setTab}
          size="sm"
          options={[
            { value: "rules",    label: "Year-group rules", icon: "book" },
            { value: "users",    label: "Users & roles",    icon: "user" },
            { value: "machines", label: "Machines",         icon: "settings" },
            { value: "audit",    label: "Audit log",        icon: "list" },
          ]}
        />
      </div>
      {tab === "rules"    && <AdminRules />}
      {tab === "users"    && <AdminUsers />}
      {tab === "machines" && <AdminMachines />}
      {tab === "audit"    && <AdminAudit />}
    </div>
  );
};

const AdminRules = () => (
  <Card>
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

const AdminUsers = () => {
  const [users, setUsers] = React.useState([]);
  React.useEffect(() => { API.listUsers().then(setUsers); }, []);
  return (
    <Card>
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
          {users.map(u => (
            <tr key={u.email} style={{ borderBottom: "1px solid var(--ink-100)" }}>
              <td style={{ padding: "10px 12px", fontFamily: "var(--font-mono)", fontSize: 12 }}>{u.email}</td>
              <td style={{ padding: "10px 12px" }}>{u.display_name || u.name || "—"}</td>
              <td style={{ padding: "10px 12px" }}><span className={`chip`} style={{ background: "var(--ink-100)", color: "var(--ink-700)" }}>{u.role}</span></td>
              <td style={{ padding: "10px 12px", color: "var(--ink-600)" }}>{[u.year, u.class].filter(Boolean).join(" · ") || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
};

const AdminMachines = () => (
  <div className="dt-admin-grid">
    {Object.values(MACHINES).map(m => (
      <Card key={m.id}>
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
  React.useEffect(() => {
    const tick = () => API.listAudit().then(setEntries);
    tick();
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, []);
  return (
    <Card>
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
            {entries.map((e, i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--ink-100)" }}>
                <td style={{ padding: "8px 10px", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink-600)" }}>{String(e.ts || "").replace("T", " ").slice(0, 19)}</td>
                <td style={{ padding: "8px 10px", fontSize: 11.5 }}>{e.actor_email || e.actor || "—"}</td>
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
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

Object.assign(window, { AdminOverview });
