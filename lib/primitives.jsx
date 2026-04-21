// Shared primitives for the VSA DT prototype

// ----- Button -----
const Button = ({ variant = "default", size = "md", icon, iconRight, children, onClick, disabled, style = {}, type = "button" }) => {
  const sz = {
    sm: { padding: "4px 10px", fontSize: 12, height: 26, radius: 4 },
    md: { padding: "6px 14px", fontSize: 13, height: 32, radius: 5 },
    lg: { padding: "10px 18px", fontSize: 14, height: 40, radius: 6 },
  }[size];
  const variants = {
    primary: {
      background: "var(--ink-900)", color: "var(--ink-0)", border: "1px solid var(--ink-900)",
    },
    default: {
      background: "var(--ink-0)", color: "var(--ink-800)", border: "1px solid var(--ink-200)",
    },
    ghost: {
      background: "transparent", color: "var(--ink-700)", border: "1px solid transparent",
    },
    quiet: {
      background: "var(--ink-100)", color: "var(--ink-700)", border: "1px solid transparent",
    },
    danger: {
      background: "var(--ink-0)", color: "var(--s-rejected)", border: "1px solid var(--ink-200)",
    },
    accent: {
      background: "var(--accent)", color: "#fff", border: "1px solid var(--accent)",
    },
  }[variant];
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        padding: sz.padding, height: sz.height, borderRadius: sz.radius,
        fontSize: sz.fontSize, fontWeight: 500, lineHeight: 1,
        transition: "background 120ms, border 120ms, transform 80ms",
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        ...variants, ...style,
      }}
      onMouseDown={e => { if (!disabled) e.currentTarget.style.transform = "translateY(0.5px)"; }}
      onMouseUp={e => { e.currentTarget.style.transform = ""; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; }}
    >
      {icon && <Icon name={icon} size={size === "lg" ? 18 : 15} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "lg" ? 18 : 15} />}
    </button>
  );
};

// ----- Card -----
const Card = ({ children, style = {}, padding = 20, onClick, interactive }) => (
  <div
    onClick={onClick}
    style={{
      background: "var(--ink-0)",
      border: "var(--border)",
      borderRadius: "var(--radius-lg)",
      boxShadow: "var(--shadow-1)",
      padding,
      cursor: onClick || interactive ? "pointer" : "default",
      transition: "box-shadow 140ms, border-color 140ms",
      ...style,
    }}
    onMouseEnter={e => {
      if (onClick || interactive) e.currentTarget.style.boxShadow = "var(--shadow-2)";
    }}
    onMouseLeave={e => {
      if (onClick || interactive) e.currentTarget.style.boxShadow = "var(--shadow-1)";
    }}
  >
    {children}
  </div>
);

// ----- Chip (workflow state) -----
// Colour is the primary visual cue; the prefix symbol is a secondary non-colour
// indicator for colorblind users and screen-reader accessible via aria-label.
const STATE_CHIP_PREFIX = {
  submitted:     "→",
  needs_fix:     "!",
  approved:      "✓",
  in_queue:      "⋯",
  in_production: "▶",
  completed:     "✓",
  rejected:      "✕",
};
const StateChip = ({ state, size = "md" }) => {
  const m = STATE_META[state];
  if (!m) return null;
  const prefix = STATE_CHIP_PREFIX[state];
  const s = size === "sm" ? { fontSize: 10, padding: "2px 7px 2px 6px" } : {};
  return (
    <span className={`chip ${m.cls}`} style={s} aria-label={m.label}>
      {prefix && <span aria-hidden="true" style={{ marginRight: 2, fontSize: "0.9em", letterSpacing: 0 }}>{prefix}</span>}
      {m.label}
    </span>
  );
};

// ----- AI blockquote — the ambient inline explainer -----
const AIExplainer = ({ children, label = "AI plain-language explanation", style = {} }) => (
  <div style={{
    background: "var(--ai-bg)",
    border: "1px solid var(--ai-border)",
    borderRadius: "var(--radius)",
    padding: "12px 14px 14px",
    position: "relative",
    ...style,
  }}>
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      marginBottom: 6,
    }}>
      <span className="ai-tag">AI · {label}</span>
      <span style={{ fontSize: 10, color: "var(--ai-ink)", opacity: 0.55, fontFamily: "var(--font-mono)" }}>
        human-reviewed
      </span>
    </div>
    <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--ink-700)" }}>
      {children}
    </div>
  </div>
);

// ----- Divider -----
const Divider = ({ label, style = {} }) => (
  <div style={{
    display: "flex", alignItems: "center", gap: 12,
    color: "var(--ink-400)", fontSize: 11, fontFamily: "var(--font-mono)",
    textTransform: "uppercase", letterSpacing: "0.08em",
    margin: "20px 0", ...style,
  }}>
    {label && <span>{label}</span>}
    <div style={{ flex: 1, height: 1, background: "var(--ink-150)" }} />
  </div>
);

// ----- Field label -----
const FieldLabel = ({ children, hint, required, style = {} }) => (
  <div style={{ marginBottom: 6, display: "flex", alignItems: "baseline", gap: 8, ...style }}>
    <label style={{ fontSize: 13, fontWeight: 500, color: "var(--ink-800)" }}>
      {children}
      {required && <span style={{ color: "var(--s-rejected)", marginLeft: 4 }}>*</span>}
    </label>
    {hint && <span style={{ fontSize: 12, color: "var(--ink-500)" }}>{hint}</span>}
  </div>
);

// ----- Input -----
const TextInput = React.forwardRef(({ style = {}, ...props }, ref) => (
  <input ref={ref} {...props}
    style={{
      width: "100%", padding: "8px 12px",
      background: "var(--ink-0)",
      border: "1px solid var(--ink-200)",
      borderRadius: "var(--radius)",
      fontSize: 13.5, color: "var(--ink-900)",
      outline: "none",
      transition: "border-color 120ms, box-shadow 120ms",
      ...style,
    }}
    onFocus={e => {
      e.currentTarget.style.borderColor = "var(--accent)";
      e.currentTarget.style.boxShadow = "0 0 0 3px var(--accent-soft)";
      props.onFocus?.(e);
    }}
    onBlur={e => {
      e.currentTarget.style.borderColor = "var(--ink-200)";
      e.currentTarget.style.boxShadow = "none";
      props.onBlur?.(e);
    }}
  />
));

// ----- Kbd -----
const Kbd = ({ children }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    minWidth: 18, height: 18, padding: "0 5px",
    background: "var(--ink-100)",
    border: "1px solid var(--ink-200)",
    borderBottomWidth: 2,
    borderRadius: 3,
    fontSize: 10.5, fontFamily: "var(--font-mono)",
    color: "var(--ink-700)",
  }}>{children}</span>
);

// ----- Segmented control -----
const Segmented = ({ options, value, onChange, size = "md" }) => {
  const sz = size === "sm" ? { height: 28, pad: "4px 10px", font: 12 } : { height: 34, pad: "6px 14px", font: 13 };
  return (
    <div style={{
      display: "inline-flex", padding: 3,
      flexWrap: "wrap", gap: 3,
      background: "var(--ink-100)", borderRadius: 7,
      border: "1px solid var(--ink-150)",
    }}>
      {options.map(opt => {
        const on = value === opt.value;
        return (
          <button key={opt.value} onClick={() => onChange(opt.value)}
            style={{
              border: "none", background: on ? "var(--ink-0)" : "transparent",
              padding: sz.pad, height: sz.height,
              borderRadius: 5, fontSize: sz.font,
              fontWeight: on ? 500 : 400,
              color: on ? "var(--ink-900)" : "var(--ink-600)",
              boxShadow: on ? "var(--shadow-1)" : "none",
              transition: "all 120ms",
              display: "inline-flex", alignItems: "center", gap: 6,
              whiteSpace: "nowrap",
            }}>
            {opt.icon && <Icon name={opt.icon} size={14} />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

// ----- Striped placeholder -----
const PlaceholderImage = ({ label = "preview", style = {}, height = 140 }) => (
  <div style={{
    width: "100%", height,
    background:
      "repeating-linear-gradient(135deg, var(--ink-100) 0 10px, var(--ink-50) 10px 20px)",
    border: "1px dashed var(--ink-200)",
    borderRadius: "var(--radius)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink-500)",
    letterSpacing: "0.06em", textTransform: "uppercase",
    ...style,
  }}>
    {label}
  </div>
);

Object.assign(window, {
  Button, Card, StateChip, AIExplainer, Divider,
  FieldLabel, TextInput, Kbd, Segmented, PlaceholderImage,
});
