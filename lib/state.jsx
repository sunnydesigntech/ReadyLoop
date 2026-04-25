// Workflow state machine — single source of truth.
// Exposed to window for the browser prototype.
// Also importable as ESM (see tests/state-machine.test.mjs, which imports the shim).

// Allowed transitions keyed by [from] → [to...].
// Every state change in the app must go through canTransition().
const TRANSITIONS = {
  submitted:     ["needs_fix", "approved", "rejected"],
  needs_fix:     ["submitted"],  // student resubmits
  approved:      ["in_queue", "rejected"],
  in_queue:      ["in_production", "rejected"],
  in_production: ["completed", "needs_fix"],  // can bounce back if print fails
  completed:     [],
  rejected:      [],
};

// Role-based action whitelist. AI is intentionally absent — no AI role here.
const ROLE_ACTIONS = {
  student:    ["submit", "resubmit"],
  teacher:    ["comment"],
  technician: ["review", "approve", "reject", "queue", "start_production", "complete", "bounce_back"],
  admin:      ["review", "approve", "reject", "queue", "start_production", "complete", "bounce_back", "override"],
};

function canTransition(from, to) {
  const allowed = TRANSITIONS[from];
  return Array.isArray(allowed) && allowed.includes(to);
}

function canDo(role, action) {
  const actions = ROLE_ACTIONS[role];
  return Array.isArray(actions) && actions.includes(action);
}

function transitionError(from, to) {
  if (!TRANSITIONS[from]) return `Unknown state: ${from}`;
  if (!canTransition(from, to)) {
    return `Invalid transition: ${from} → ${to}. Allowed: ${TRANSITIONS[from].join(", ") || "(terminal)"}`;
  }
  return null;
}

// Reducer. Pure — no side effects. Audit logging happens in the action creators.
function jobsReducer(jobs, action) {
  switch (action.type) {
    case "JOBS_LOADED":
      return action.jobs;

    case "JOB_CREATED":
      return [...jobs, action.job];

    case "STATE_CHANGED": {
      const { jobId, to } = action;
      return jobs.map(j => {
        if (j.id !== jobId) return j;
        const err = transitionError(j.state, to);
        if (err) throw new Error(err);
        return { ...j, state: to, updated_at: action.ts };
      });
    }

    case "ISSUES_SET":
      return jobs.map(j => j.id === action.jobId ? { ...j, issues: action.issues } : j);

    case "NOTE_SET":
      return jobs.map(j => j.id === action.jobId ? { ...j, note: action.note } : j);

    case "REVIEWER_ASSIGNED":
      return jobs.map(j => j.id === action.jobId ? { ...j, reviewer: action.reviewer } : j);

    default:
      return jobs;
  }
}

const StateMachine = {
  TRANSITIONS,
  ROLE_ACTIONS,
  canTransition,
  canDo,
  transitionError,
  jobsReducer,
};

// Browser exposure
if (typeof window !== "undefined") {
  window.StateMachine = StateMachine;
}

// ESM export for Node tests
if (typeof module !== "undefined" && module.exports) {
  module.exports = StateMachine;
}
