// Top chrome: app bar + optional role switcher (demo/admin only) + Ask button

const AppBar = ({ role, setRole, onOpenAsk, demoState, setDemoState, genaiLevel, setGenaiLevel, year, setYear, actor, demoMode, isAdmin }) => {
  const roleOpts = [
    { value: "student",    label: "Student",     icon: "user" },
    { value: "teacher",    label: "Teacher",     icon: "book" },
    { value: "technician", label: "Technician",  icon: "settings" },
    { value: "admin",      label: "Admin",       icon: "settings" },
    { value: "demo",       label: "Overview",    icon: "eye" },
  ];
  // Show role switcher only for demo mode or admin users
  const showRoleSwitcher = demoMode || isAdmin;
  return (
    <header style={{
      height: 56, position: "sticky", top: 0, zIndex: 40,
      background: "rgba(255,255,255,0.85)",
      backdropFilter: "saturate(140%) blur(10px)",
      borderBottom: "var(--border)",
      display: "flex", alignItems: "center",
      padding: "0 24px", gap: 20,
    }}>
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 26, height: 26, borderRadius: 5,
          background: "var(--ink-900)",
          display: "grid", placeItems: "center",
          color: "#fff", fontFamily: "var(--font-mono)",
          fontSize: 12, fontWeight: 600, letterSpacing: "0.05em",
        }}>DT</div>
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: -0.1 }}>Fabrication</div>
          <div style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--ink-500)", letterSpacing: "0.06em", textTransform: "uppercase" }}>Victoria Shanghai Academy · DT</div>
        </div>
      </div>

      {/* Demo badge — only shown when demo mode is actually on */}
      {demoMode && (
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "4px 10px", borderRadius: 999,
          background: "oklch(96% 0.04 80)",
          color: "oklch(45% 0.12 80)",
          fontSize: 11, fontFamily: "var(--font-mono)",
          letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 500,
        }}>
          <Icon name="eye" size={12} />
          Demo — sample data
        </div>
      )}

      <div style={{ flex: 1 }} />

      {/* Role switcher — admin and demo mode only */}
      {showRoleSwitcher && (
        <Segmented options={roleOpts} value={role} onChange={setRole} size="sm" />
      )}

      {/* Ask AI */}
      <Button icon="sparkles" onClick={onOpenAsk} variant="default" size="md" style={{ color: "var(--ai-ink)" }}>
        Ask guidance
      </Button>

      {/* User avatar — derived from actor email in production */}
      {(() => {
        const initials = actor
          ? actor.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase()).join("").slice(0, 2)
          : "??";
        const hue = actor
          ? Math.abs(actor.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0)) % 360
          : 30;
        return (
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: `oklch(72% 0.08 ${hue})`,
            color: "#fff", display: "grid", placeItems: "center",
            fontSize: 12, fontWeight: 600, fontFamily: "var(--font-mono)",
            letterSpacing: "0.02em",
          }}>{initials}</div>
        );
      })()}
    </header>
  );
};

window.AppBar = AppBar;
