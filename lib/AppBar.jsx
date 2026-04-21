// Top chrome: app bar + POV switcher + Ask button

const AppBar = ({ role, setRole, onOpenAsk, demoState, setDemoState, genaiLevel, setGenaiLevel, year, setYear, actor, demoMode, isAdmin }) => {
  const [compact, setCompact] = React.useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 720 : false
  );

  React.useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onResize = () => setCompact(window.innerWidth <= 720);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const roleOpts = [
    { value: "student",    label: "Student",     icon: "user" },
    { value: "teacher",    label: "Teacher",     icon: "book" },
    { value: "technician", label: "Technician",  icon: "settings" },
    { value: "admin",      label: "Admin",       icon: "settings" },
    { value: "demo",       label: "Overview",    icon: "eye" },
  ];

  const avatarNode = (() => {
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
        flexShrink: 0,
      }}>{initials}</div>
    );
  })();

  return (
    <header style={{
      minHeight: 56, position: "sticky", top: 0, zIndex: 40,
      background: "rgba(255,255,255,0.85)",
      backdropFilter: "saturate(140%) blur(10px)",
      borderBottom: "var(--border)",
      display: "flex", alignItems: compact ? "flex-start" : "center",
      flexWrap: "wrap",
      padding: compact ? "10px 12px" : "0 24px", gap: compact ? 10 : 20,
    }}>
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: compact ? "1 1 auto" : "0 0 auto", minWidth: 0 }}>
        <div style={{
          width: 26, height: 26, borderRadius: 5,
          background: "var(--ink-900)",
          display: "grid", placeItems: "center",
          color: "#fff", fontFamily: "var(--font-mono)",
          fontSize: 12, fontWeight: 600, letterSpacing: "0.05em",
        }}>DT</div>
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: -0.1 }}>DT Learning Studio</div>
          <div style={{ fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--ink-500)", letterSpacing: "0.06em", textTransform: "uppercase" }}>Victoria Shanghai Academy · fabrication as guided practice</div>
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

      {compact ? avatarNode : <div style={{ flex: 1 }} />}
      {compact && <div style={{ flexBasis: "100%", height: 0 }} />}

      <div style={{
        display: "flex",
        alignItems: "center",
        gap: compact ? 8 : 12,
        flexWrap: "wrap",
        width: compact ? "100%" : "auto",
        justifyContent: compact ? "stretch" : "flex-end",
      }}>
        <div style={{ flex: compact ? "1 1 100%" : "0 0 auto", minWidth: 0 }}>
          <Segmented options={roleOpts} value={role} onChange={setRole} size="sm" />
        </div>

        <Button
          icon="sparkles"
          onClick={onOpenAsk}
          variant="default"
          size={compact ? "sm" : "md"}
          style={{
            color: "var(--ai-ink)",
            width: compact ? "100%" : "auto",
            justifyContent: "center",
          }}
        >
          Ask learning guide
        </Button>

        {!compact && avatarNode}
      </div>
    </header>
  );
};

window.AppBar = AppBar;
