// Shared primitives for the VSA DT prototype

// ----- Button -----
const Button = ({ variant = "default", size = "md", icon, iconRight, children, onClick, disabled, style = {}, type = "button", className, ariaLabel, title }) => {
  const sz = {
    sm: { padding: "4px 10px", fontSize: 12, height: 28 },
    md: { padding: "6px 14px", fontSize: 13, height: 34 },
    lg: { padding: "10px 18px", fontSize: 14, height: 42 },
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
  const buttonClassName = [
    "dt-button",
    `dt-button--${variant}`,
    `dt-button--${size}`,
    className,
  ].filter(Boolean).join(" ");

  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={buttonClassName}
      aria-label={ariaLabel}
      title={title || ariaLabel}
      style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        padding: sz.padding, height: sz.height,
        fontSize: sz.fontSize, fontWeight: 500, lineHeight: 1,
        fontFamily: "var(--font-sans)",
        letterSpacing: 0,
        transition: "background 120ms, border 120ms, transform 80ms",
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        ...variants, ...style,
        borderRadius: "var(--radius-control)",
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
const Card = ({ children, style = {}, padding = 20, onClick, interactive, className }) => (
  <div
    onClick={onClick}
    className={className}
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

const useCompactWidth = (maxWidth = 720) => {
  const [compact, setCompact] = React.useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= maxWidth : false
  );

  React.useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onResize = () => setCompact(window.innerWidth <= maxWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [maxWidth]);

  return compact;
};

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
const Segmented = ({ options, value, onChange, size = "md", className, style = {}, wrap = true }) => {
  const sz = size === "sm" ? { height: 28, pad: "4px 10px", font: 12 } : { height: 34, pad: "6px 14px", font: 13 };
  return (
    <div className={className} style={{
      display: "inline-flex", padding: 3,
      flexWrap: wrap ? "wrap" : "nowrap", gap: 3,
      background: "var(--ink-100)", borderRadius: 7,
      border: "1px solid var(--ink-150)",
      ...style,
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

const ZoomableImage = ({
  src,
  alt,
  caption,
  className = "",
  imageClassName = "",
  style = {},
  imageStyle = {},
  buttonLabel = "View larger",
  modalTitle,
  showCaption = false,
}) => {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef(null);
  const closeRef = React.useRef(null);
  const imageId = React.useId();
  const accessibleText = caption || alt || "ReadyLoop visual";
  const titleText = modalTitle || accessibleText;
  const openImage = () => setOpen(true);
  const closeImage = () => setOpen(false);
  const isActivationKey = (event) => event.key === "Enter" || event.key === " " || event.key === "Space" || event.key === "Spacebar";
  const onTriggerKeyDown = (event) => {
    if (!isActivationKey(event)) return;
    event.preventDefault();
    openImage();
  };
  const onCloseKeyDown = (event) => {
    if (!isActivationKey(event)) return;
    event.preventDefault();
    closeImage();
  };

  React.useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    window.setTimeout(() => closeRef.current?.focus(), 0);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    };
  }, [open]);

  if (!src) return null;

  const lightbox = open ? (
    <div
      className="rl-image-lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${imageId}-title`}
      aria-describedby={`${imageId}-caption`}
      onMouseDown={closeImage}
      onClick={closeImage}
    >
      <div className="rl-image-lightbox__panel" onMouseDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}>
        <div className="rl-image-lightbox__header">
          <div id={`${imageId}-title`} className="rl-image-lightbox__title">{titleText}</div>
          <button
            ref={closeRef}
            type="button"
            className="rl-image-lightbox__close"
            onMouseDown={(event) => { event.stopPropagation(); closeImage(); }}
            onClick={(event) => { event.stopPropagation(); closeImage(); }}
            onKeyDown={onCloseKeyDown}
            aria-label="Close enlarged image"
          >
            <Icon name="x" size={17} />
          </button>
        </div>
        <div className="rl-image-lightbox__media">
          <img src={src} alt={alt || accessibleText} className="rl-image-lightbox__image" />
        </div>
        <div id={`${imageId}-caption`} className="rl-image-lightbox__caption">
          {caption || alt || "ReadyLoop instructional visual"}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <figure className={`rl-zoomable-image ${className}`.trim()} style={style}>
      <button
        ref={triggerRef}
        type="button"
        className="rl-zoomable-image__trigger"
        aria-label={`${buttonLabel}: ${accessibleText}`}
        onClick={openImage}
        onKeyDown={onTriggerKeyDown}
      >
        <img className={imageClassName} src={src} alt={alt || accessibleText} style={imageStyle} />
        <span className="rl-zoomable-image__badge" aria-hidden="true">
          <Icon name="search" size={13} />
          {buttonLabel}
        </span>
      </button>
      {showCaption && caption ? (
        <figcaption className="rl-zoomable-image__caption">{caption}</figcaption>
      ) : null}
      {lightbox && typeof ReactDOM !== "undefined" && ReactDOM.createPortal
        ? ReactDOM.createPortal(lightbox, document.body)
        : lightbox}
    </figure>
  );
};

const openReferenceWindow = ({ title, summary, details = [] }) => {
  if (typeof window === "undefined") return;
  const escapeHtml = (value) => String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  // `noopener` in the feature string makes Chromium return `null` even when it
  // successfully creates a tab, which left reference buttons looking dead.
  // Open synchronously from the user gesture, retain the handle long enough to
  // render the bounded demo content, then sever the opener relationship.
  const popup = window.open("", "_blank", "width=760,height=640");
  if (!popup) return;
  try { popup.opener = null; } catch (_) {}
  const rows = details
    .filter(([label, value]) => value != null && String(value).trim() !== "")
    .map(([label, value]) => `
      <div style="padding:12px 0;border-top:1px solid #e4e4df;">
        <div style="font:11px 'JetBrains Mono', monospace;text-transform:uppercase;letter-spacing:0.08em;color:#6b6b62;margin-bottom:6px;">${escapeHtml(label)}</div>
        <div style="font:14px 'Inter Tight','Helvetica Neue',Arial,sans-serif;color:#1a1a16;line-height:1.55;word-break:break-word;">${escapeHtml(value)}</div>
      </div>
    `)
    .join("");
  popup.document.open();
  popup.document.write(`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${escapeHtml(title)}</title>
      </head>
      <body style="margin:0;background:#f7f7f5;color:#1a1a16;font-family:'Inter Tight','Helvetica Neue',Arial,sans-serif;">
        <main style="max-width:760px;margin:0 auto;padding:32px 24px 48px;">
          <div style="font:11px 'JetBrains Mono', monospace;text-transform:uppercase;letter-spacing:0.1em;color:#6b6b62;margin-bottom:10px;">Demo reference</div>
          <h1 style="margin:0 0 12px;font:700 32px 'Inter Tight','Helvetica Neue',Arial,sans-serif;letter-spacing:0;">${escapeHtml(title)}</h1>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#4a4a42;">${escapeHtml(summary || "This demo view mirrors the live system metadata without exposing the real staff links.")}</p>
          <section style="padding:0 18px;background:#fff;border:1px solid #e4e4df;border-radius:12px;box-shadow:0 1px 2px rgba(13,13,11,0.05);">
            ${rows || `<div style="padding:18px 0;font-size:14px;color:#4a4a42;">No additional metadata available.</div>`}
          </section>
        </main>
      </body>
    </html>`);
  popup.document.close();
};

Object.assign(window, {
  Button, Card, StateChip, AIExplainer, Divider,
  FieldLabel, TextInput, Kbd, Segmented, PlaceholderImage, ZoomableImage, openReferenceWindow,
});
