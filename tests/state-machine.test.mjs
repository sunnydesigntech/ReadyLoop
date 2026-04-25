import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Load the browser state machine and eval in a sandbox so we can reuse the same code.
const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "..", "lib", "state.jsx"), "utf8");
const ctx = createContext({ window: {} });
runInContext(src, ctx);
const SM = ctx.window.StateMachine;

export default {
  "canTransition allows valid forward moves"() {
    assert.equal(SM.canTransition("submitted", "approved"), true);
    assert.equal(SM.canTransition("submitted", "needs_fix"), true);
    assert.equal(SM.canTransition("approved", "in_queue"), true);
    assert.equal(SM.canTransition("in_queue", "in_production"), true);
    assert.equal(SM.canTransition("in_production", "completed"), true);
  },

  "canTransition blocks invalid moves"() {
    assert.equal(SM.canTransition("submitted", "in_queue"), false);
    assert.equal(SM.canTransition("completed", "in_production"), false);
    assert.equal(SM.canTransition("rejected", "submitted"), false);
  },

  "terminal states cannot move"() {
    assert.equal(SM.TRANSITIONS.completed.length, 0);
    assert.equal(SM.TRANSITIONS.rejected.length, 0);
  },

  "needs_fix bounces back to submitted on resubmit"() {
    assert.equal(SM.canTransition("needs_fix", "submitted"), true);
    assert.equal(SM.canTransition("needs_fix", "approved"), false);
  },

  "in_production can bounce to needs_fix on print failure"() {
    assert.equal(SM.canTransition("in_production", "needs_fix"), true);
  },

  "role gating: student cannot approve"() {
    assert.equal(SM.canDo("student", "approve"), false);
    assert.equal(SM.canDo("student", "submit"), true);
  },

  "role gating: technician has full review powers"() {
    assert.equal(SM.canDo("technician", "approve"), true);
    assert.equal(SM.canDo("technician", "reject"), true);
    assert.equal(SM.canDo("technician", "complete"), true);
  },

  "no AI role exists"() {
    assert.equal(SM.ROLE_ACTIONS.ai, undefined);
    for (const [role, actions] of Object.entries(SM.ROLE_ACTIONS)) {
      assert.ok(!actions.includes("ai_approve"), `${role} must not have AI approval`);
    }
  },

  "reducer applies STATE_CHANGED when valid"() {
    const jobs = [{ id: "J-1", state: "submitted" }];
    const next = SM.jobsReducer(jobs, { type: "STATE_CHANGED", jobId: "J-1", to: "approved", ts: "2026-04-20T09:00:00Z" });
    assert.equal(next[0].state, "approved");
    assert.equal(next[0].updated_at, "2026-04-20T09:00:00Z");
  },

  "reducer throws on invalid STATE_CHANGED"() {
    const jobs = [{ id: "J-1", state: "submitted" }];
    assert.throws(() => {
      SM.jobsReducer(jobs, { type: "STATE_CHANGED", jobId: "J-1", to: "completed" });
    }, /Invalid transition/);
  },

  "reducer is pure (does not mutate input)"() {
    const jobs = [{ id: "J-1", state: "submitted" }];
    const snapshot = JSON.stringify(jobs);
    SM.jobsReducer(jobs, { type: "STATE_CHANGED", jobId: "J-1", to: "approved", ts: "x" });
    assert.equal(JSON.stringify(jobs), snapshot);
  },
};
