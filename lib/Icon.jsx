// Minimal line-icon set. All strokes, no fills. currentColor.
// Keep the set small and consistent — 20px default, 1.6 stroke.

const Icon = ({ name, size = 18, stroke = 1.6, style = {}, className = "" }) => {
  const P = {
    width: size, height: size, viewBox: "0 0 24 24",
    fill: "none", stroke: "currentColor",
    strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round",
    style: { flexShrink: 0, ...style }, className,
  };
  switch (name) {
    case "home":
      return (<svg {...P}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9z"/></svg>);
    case "plus":
      return (<svg {...P}><path d="M12 5v14M5 12h14"/></svg>);
    case "upload":
      return (<svg {...P}><path d="M12 15V4M7 9l5-5 5 5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>);
    case "file":
      return (<svg {...P}><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6z"/><path d="M14 3v6h6"/></svg>);
    case "check":
      return (<svg {...P}><path d="M5 12l5 5 9-11"/></svg>);
    case "x":
      return (<svg {...P}><path d="M6 6l12 12M18 6l-12 12"/></svg>);
    case "arrow-right":
      return (<svg {...P}><path d="M5 12h14M13 6l6 6-6 6"/></svg>);
    case "arrow-left":
      return (<svg {...P}><path d="M19 12H5M11 6l-6 6 6 6"/></svg>);
    case "chevron-down":
      return (<svg {...P}><path d="M6 9l6 6 6-6"/></svg>);
    case "chevron-right":
      return (<svg {...P}><path d="M9 6l6 6-6 6"/></svg>);
    case "clock":
      return (<svg {...P}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>);
    case "warn":
      return (<svg {...P}><path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17.5v.5"/></svg>);
    case "info":
      return (<svg {...P}><circle cx="12" cy="12" r="9"/><path d="M12 8v.5M12 11v5"/></svg>);
    case "target":
      return (<svg {...P}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>);
    case "shield":
      return (<svg {...P}><path d="M12 3l7 3v5c0 4.8-2.8 8.2-7 10-4.2-1.8-7-5.2-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>);
    case "book":
      return (<svg {...P}><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4V4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7V4z"/></svg>);
    case "laser":
      return (<svg {...P}><rect x="3" y="5" width="18" height="10" rx="1"/><path d="M12 15v4M8 19h8M7 9h2M7 12h4"/></svg>);
    case "printer":
      return (<svg {...P}><path d="M6 3h12v6H6z"/><path d="M4 9h16v8h-4v3H8v-3H4z"/><path d="M17 13h.5"/></svg>);
    case "user":
      return (<svg {...P}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>);
    case "users":
      return (<svg {...P}><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 3-5.5 6-5.5s6 2 6 5.5"/><path d="M16 5a3 3 0 0 1 0 6M20 20c0-2.5-1.5-4.3-4-5"/></svg>);
    case "sparkles":
      return (<svg {...P}><path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z"/><path d="M19 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/></svg>);
    case "message":
      return (<svg {...P}><path d="M4 5h16v11H9l-5 4V5z"/></svg>);
    case "search":
      return (<svg {...P}><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>);
    case "filter":
      return (<svg {...P}><path d="M4 5h16l-6 8v6l-4-2v-4L4 5z"/></svg>);
    case "settings":
      return (<svg {...P}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .4 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.4 1.7 1.7 0 0 0-1 1.6V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.4l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .4-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.4-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.4H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.4l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.4 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>);
    case "ruler":
      return (<svg {...P}><path d="M3 14l11-11 7 7L10 21l-7-7z"/><path d="M7 10l2 2M10 7l2 2M13 4l2 2M4 13l2 2"/></svg>);
    case "queue":
      return (<svg {...P}><path d="M4 6h16M4 12h16M4 18h10"/></svg>);
    case "eye":
      return (<svg {...P}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>);
    case "mail":
      return (<svg {...P}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>);
    case "send":
      return (<svg {...P}><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>);
    case "ext":
      return (<svg {...P}><path d="M14 4h6v6M20 4l-9 9M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>);
    case "history":
      return (<svg {...P}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 8v4l3 2"/></svg>);
    case "refresh":
      return (<svg {...P}><path d="M20 6v5h-5M4 18v-5h5"/><path d="M18.5 9a7 7 0 0 0-12-2.5L4 9M5.5 15a7 7 0 0 0 12 2.5L20 15"/></svg>);
    case "grid":
      return (<svg {...P}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>);
    case "compass":
      return (<svg {...P}><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/></svg>);
    case "dot":
      return (<svg {...P}><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></svg>);
    case "list":
      return (<svg {...P}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>);
    case "globe":
      return (<svg {...P}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>);
    default:
      return null;
  }
};

window.Icon = Icon;
