// Top chrome: app bar + role switcher + demo badge + Ask button

const AppBar = ({ role, setRole, onOpenAsk, demoState, setDemoState, genaiLevel, setGenaiLevel, year, setYear, actor }) => {
  const roleOpts = [
    { value: "student",    label: "Student",    icon: "user" },
    { value: "teacher",    label: "Teacher",    icon: "book" },
    { value: "technician", label: "Technician", icon: "settings" },
    { value: "admin",      label: "Admin",      icon: "settings" },
    { value: "demo",       label: "Judge view", icon: "eye" },
  ];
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

      {/* Demo badge */}
      <div style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "4px 10px", borderRadius: 999,
        background: "oklch(96% 0.04 80)",
        color: "oklch(45% 0.12 80)",
        fontSize: 11, fontFamily: "var(--font-mono)",
        letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 500,
      }}>
        <Icon name="eye" size={12} />
        Competition showcase — sample data
      </div>

      <div style={{ flex: 1 }} />

      {/* Search */}
      <div style={{
        position: "relative", width: 280,
        display: role === "student" ? "none" : "block",
      }}>
        <Icon name="search" size={15} style={{
          position: "absolute", left: 10, top: "50%",
          transform: "translateY(-50%)", color: "var(--ink-400)",
        }} />
        <input placeholder="Search jobs, students, machines…"
          style={{
            width: "100%", height: 32, padding: "0 10px 0 32px",
            background: "var(--ink-100)",
            border: "1px solid transparent", borderRadius: 6,
            fontSize: 13, outline: "none", color: "var(--ink-800)",
          }}
          onFocus={e => { e.currentTarget.style.background = "var(--ink-0)"; e.currentTarget.style.borderColor = "var(--ink-200)"; }}
          onBlur={e => { e.currentTarget.style.background = "var(--ink-100)"; e.currentTarget.style.borderColor = "transparent"; }}
        />
        <span style={{
          position: "absolute", right: 8, top: "50%",
          transform: "translateY(-50%)", display: "inline-flex", gap: 3,
        }}>
          <Kbd>⌘</Kbd><Kbd>K</Kbd>
        </span>
      </div>

      {/* Role switcher */}
      <Segmented options={roleOpts} value={role} onChange={setRole} size="sm" />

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
