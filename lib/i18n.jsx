// Minimal i18n — EN / 繁中. Everything student-facing can be translated.
// Usage:   t("student.home.greeting", { name: "Maya" })
// Hook:    const [locale, setLocale] = useLocale();

(function () {
  const IN_BROWSER = typeof window !== "undefined";

  const STRINGS = {
    en: {
      "app.role.student":    "Student",
      "app.role.teacher":    "Teacher",
      "app.role.technician": "Technician",
      "app.role.admin":      "Admin",
      "app.role.demo":       "Judge view",
      "app.demo_badge":      "Demo mode — no live data",
      "app.ask":             "Ask",
      "student.new_submission": "New submission",
      "student.needs_fix_cta": "Open coaching",
      "student.pipeline":      "My pipeline",
      "student.in_progress":   "In progress",
      "student.done":          "Done this term",
      "state.submitted":       "Submitted",
      "state.needs_fix":       "Needs fix",
      "state.approved":        "Approved",
      "state.in_queue":        "In queue",
      "state.in_production":   "In production",
      "state.completed":       "Completed",
      "state.rejected":        "Rejected",
      "ai.badge":              "AI · {label}",
      "ai.human_reviewed":     "human-reviewed",
      "ai.refused":            "I can't answer that here — try asking a teacher or technician directly.",
      "ai.off_topic":          "That's outside what I can help with in the workshop. Ask your teacher instead.",
      "empty.no_jobs":         "Nothing here yet. Start a new submission to see it appear.",
      "empty.first_time":      "Welcome to the workshop. Your first submission is the biggest step — we'll walk you through it.",
    },
    "zh-Hant": {
      "app.role.student":    "學生",
      "app.role.teacher":    "老師",
      "app.role.technician": "技師",
      "app.role.admin":      "管理員",
      "app.role.demo":       "評審視圖",
      "app.demo_badge":      "示範模式 — 非即時資料",
      "app.ask":             "詢問",
      "student.new_submission": "新增提交",
      "student.needs_fix_cta": "開啟指導",
      "student.pipeline":      "我的進度",
      "student.in_progress":   "進行中",
      "student.done":          "本學期已完成",
      "state.submitted":       "已提交",
      "state.needs_fix":       "需修改",
      "state.approved":        "已核准",
      "state.in_queue":        "排隊中",
      "state.in_production":   "製作中",
      "state.completed":       "已完成",
      "state.rejected":        "已拒絕",
      "ai.badge":              "AI · {label}",
      "ai.human_reviewed":     "已由人工審核",
      "ai.refused":            "這個問題我無法在這裡回答 — 請直接詢問老師或技師。",
      "ai.off_topic":          "這個問題不在工作室能協助的範圍內。請詢問你的老師。",
      "empty.no_jobs":         "目前還沒有作業。開始新的提交就會顯示在這裡。",
      "empty.first_time":      "歡迎來到工作室。第一次提交是最大的一步 — 我們會一步步帶你完成。",
    },
  };

  function interp(s, vars) {
    if (!vars) return s;
    return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
  }

  let currentLocale = (IN_BROWSER && localStorage.getItem("vsa_dt_locale")) || "en";

  function t(key, vars, locale) {
    const L = locale || currentLocale;
    const s = (STRINGS[L] && STRINGS[L][key]) || (STRINGS.en && STRINGS.en[key]) || key;
    return interp(s, vars);
  }

  function setLocale(locale) {
    if (!STRINGS[locale]) return;
    currentLocale = locale;
    if (IN_BROWSER) localStorage.setItem("vsa_dt_locale", locale);
    if (IN_BROWSER) window.dispatchEvent(new Event("vsa_locale_change"));
  }

  function getLocale() { return currentLocale; }

  // React hook (only if React is around)
  function useLocale() {
    if (!IN_BROWSER || typeof React === "undefined") return [currentLocale, setLocale];
    const [v, setV] = React.useState(currentLocale);
    React.useEffect(() => {
      const h = () => setV(getLocale());
      window.addEventListener("vsa_locale_change", h);
      return () => window.removeEventListener("vsa_locale_change", h);
    }, []);
    return [v, setLocale];
  }

  const i18n = { t, setLocale, getLocale, useLocale, LOCALES: Object.keys(STRINGS) };
  if (IN_BROWSER) Object.assign(window, { t, i18n });
  if (typeof module !== "undefined" && module.exports) module.exports = i18n;
})();
