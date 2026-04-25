// Top chrome: app bar + POV switcher + Ask button

const AppBar = ({ role, setRole, onOpenAsk, demoState, setDemoState, genaiLevel, setGenaiLevel, year, setYear, actor, demoMode, isAdmin }) => {
  const [viewportWidth, setViewportWidth] = React.useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1440
  );
  const compact = viewportWidth <= 720;
  const medium = viewportWidth <= 1180;
  const narrow = viewportWidth <= 980;

  React.useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onResize = () => setViewportWidth(window.innerWidth);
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
      : "MI";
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
  const actorLabel = actor
    ? actor.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ")
    : "Maya";
  const displayActorLabel = medium ? (actorLabel.split(" ")[0] || actorLabel) : actorLabel;
  const demoLabel = medium ? "Demo" : "Demo — sample data";

  return (
    <header className={`dt-appbar ${narrow ? "dt-appbar--narrow" : ""} ${compact ? "dt-appbar--compact" : ""}`}>
      {/* Brand */}
      <div className="dt-appbar-brand">
        <div className="dt-appbar-logo">DT</div>
        <div className="dt-appbar-brand-copy">
          <div className="dt-appbar-title">DT Learning Studio</div>
          <div className="dt-appbar-subtitle">Victoria Shanghai Academy · fabrication as guided practice</div>
        </div>
      </div>

      {/* Demo badge — only shown when demo mode is actually on */}
      {demoMode && (
        <div className="dt-appbar-demo-badge">
          <Icon name="eye" size={12} />
          {demoLabel}
        </div>
      )}

      <div className="dt-appbar-actions">
        <div className="dt-appbar-role-scroll" aria-label="Role navigation">
          <Segmented
            className="dt-appbar-role-tabs"
            options={roleOpts}
            value={role}
            onChange={setRole}
            size="sm"
            wrap={false}
          />
        </div>

        <Button
          icon="sparkles"
          onClick={onOpenAsk}
          variant="default"
          size={compact ? "sm" : "md"}
          className="dt-appbar-ask"
          style={{
            color: "var(--ai-ink)",
            justifyContent: "center",
          }}
        >
          Ask Coach
        </Button>

        <div className="dt-appbar-profile" aria-label={`Current demo user: ${actorLabel}`}>
          {avatarNode}
          <div className="dt-appbar-profile-name">
            {displayActorLabel}
          </div>
        </div>
      </div>
    </header>
  );
};

window.AppBar = AppBar;
