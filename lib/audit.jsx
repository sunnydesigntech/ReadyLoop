// Append-only audit log — the trust backbone.
// Every state change + every AI call + every file upload lands here.
// In production this syncs to the Audit sheet via AI.gs/Jobs.gs server-side.
// In the browser we also keep a local ring buffer for the Admin "Audit" view.

(function () {
  const IN_BROWSER = typeof window !== "undefined";
  const MAX_LOCAL = 500;
  const entries = [];

  function currentActor() {
    if (IN_BROWSER && window.__DT_ACTOR) return window.__DT_ACTOR;
    return "demo@local";
  }

  function log(entry) {
    const record = {
      ts: new Date().toISOString(),
      actor: entry.actor || currentActor(),
      jobId: entry.jobId || null,
      action: entry.action,
      before: entry.before ?? null,
      after: entry.after ?? null,
      meta: entry.meta ?? null,
    };
    entries.push(record);
    if (entries.length > MAX_LOCAL) entries.shift();
    // Mirror to server (best-effort, fire-and-forget)
    if (IN_BROWSER && typeof google !== "undefined" && google.script?.run?.appendAudit) {
      try { google.script.run.appendAudit(record); } catch {}
    }
    return record;
  }

  function logStateChange({ jobId, from, to, reason, actor }) {
    return log({
      action: "state_change",
      jobId, actor,
      before: { state: from },
      after: { state: to },
      meta: { reason: reason || "" },
    });
  }

  function logAiCall({ promptId, promptVersion, model, inputChars, outputChars, locale, jobId, refused, refusalReason }) {
    return log({
      action: "ai_call",
      jobId,
      meta: { promptId, promptVersion, model, inputChars, outputChars, locale, refused: !!refused, refusalReason: refusalReason || null },
    });
  }

  function read() { return entries.slice().reverse(); }  // newest first

  const Audit = { log, logStateChange, logAiCall, read, currentActor };
  if (IN_BROWSER) window.Audit = Audit;
  if (typeof module !== "undefined" && module.exports) module.exports = Audit;
})();
