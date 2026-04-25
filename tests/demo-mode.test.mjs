// tests/demo-mode.test.mjs
// Verifies that when DEMO_MODE = true the in-memory store is never mutated.
//
// Strategy: load lib/state.jsx + lib/data.jsx + lib/api.jsx inside a Node vm
// context (same technique as state-machine.test.mjs) with __DT_DEMO_MODE set
// before the API IIFE runs.  Each test creates a fresh context so state never
// leaks between cases.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

const stateSrc = readFileSync(join(here, "..", "lib", "state.jsx"), "utf8");
const dataSrc  = readFileSync(join(here, "..", "lib", "data.jsx"),  "utf8");
const apiSrc   = readFileSync(join(here, "..", "lib", "api.jsx"),   "utf8");

/**
 * Build a fresh API instance in a sandboxed vm context.
 * @param {boolean} demoMode  value of window.__DT_DEMO_MODE
 * @returns {object}  window.API
 */
function makeApi(demoMode) {
  const ctx = createContext({
    // Minimal browser globals the modules expect
    window:       { __DT_DEMO_MODE: demoMode },
    localStorage: { getItem: () => null, setItem: () => {} },
    console,
    // google is intentionally absent → HAS_GSR = false → in-memory backend
  });
  runInContext(stateSrc, ctx); // provides window.StateMachine
  runInContext(dataSrc,  ctx); // provides window.DEMO_JOBS + STATE_META etc.
  runInContext(apiSrc,   ctx); // provides window.API; reads DEMO_JOBS at init
  return ctx.window.API;
}

export default {
  // ── DEMO_MODE = true: writes are blocked ──────────────────────────────────

  async "DEMO_MODE on: createJob returns demo:true and does not grow store"() {
    const api   = makeApi(true);
    const before = (await api.listJobs()).length;
    const result = await api.createJob({ title: "Test job", student: "x@test.com", year: "Y9" });
    assert.equal(result.demo, true, "result.demo should be true");
    const after = (await api.listJobs()).length;
    assert.equal(after, before, `store grew from ${before} to ${after} — write guard failed`);
  },

  async 'DEMO_MODE on: string "true" also activates the write guard'() {
    const api = makeApi("true");
    const before = (await api.listJobs()).length;
    const result = await api.createJob({ title: "String demo", student: "x@test.com", year: "Y9" });
    assert.equal(result.demo, true, "string demo flag should still enable guard");
    const after = (await api.listJobs()).length;
    assert.equal(after, before, "store should not grow when demo flag is injected as a string");
  },

  async "DEMO_MODE on: updateJobState returns demo:true and does not mutate state"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs.find(j => j.state === "submitted");
    if (!job) return; // skip if seed data has no submitted job

    const result = await api.updateJobState(job.id, "approved", "", "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.equal(refetch.state, "submitted",
      `job ${job.id} state changed to "${refetch.state}" — write guard failed`);
  },

  async "DEMO_MODE on: setIssues returns demo:true and does not mutate issues"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs.find(j => j.issues && j.issues.length > 0);
    if (!job) return; // skip if no seed job has issues

    const originalCount = job.issues.length;
    const result = await api.setIssues(job.id, [], "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.equal(refetch.issues.length, originalCount,
      `issues mutated from ${originalCount} to ${refetch.issues.length} — write guard failed`);
  },

  async "DEMO_MODE on: setNote returns demo:true and does not mutate note"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs[0];

    const originalNote = job.note || "";
    const result = await api.setNote(job.id, "injected note", "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.equal(refetch.note || "", originalNote,
      `note mutated — write guard failed`);
  },

  async "DEMO_MODE on: setIssuePins returns demo:true and does not mutate issuePins"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs.find(j => Array.isArray(j.issuePins) && j.issuePins.length > 0) || jobs.find(j => j.issues?.length) || jobs[0];

    const originalPins = JSON.stringify(job.issuePins || []);
    const result = await api.setIssuePins(job.id, [{ code: "LC_PIXEL_LAYER_FOUND", x: 0.2, y: 0.2 }], "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.equal(JSON.stringify(refetch.issuePins || []), originalPins,
      "issuePins mutated — write guard failed");
  },

  // ── DEMO_MODE = false: writes DO persist (guard is not overly restrictive) ─

  async "DEMO_MODE off: createJob persists to store"() {
    const api    = makeApi(false);
    const before = (await api.listJobs()).length;
    await api.createJob({ title: "Persisted job", student: "x@test.com", year: "Y9" });
    const after = (await api.listJobs()).length;
    assert.equal(after, before + 1,
      `store did not grow — createJob blocked when DEMO_MODE is off`);
  },

  async "DEMO_MODE off: updateJobState mutates the job"() {
    const api  = makeApi(false);
    const jobs = await api.listJobs();
    const job  = jobs.find(j => j.state === "submitted");
    if (!job) return;

    await api.updateJobState(job.id, "approved", "", "test@demo.school");
    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.equal(refetch.state, "approved",
      `state did not update — updateJobState failed with DEMO_MODE off`);
  },
};
