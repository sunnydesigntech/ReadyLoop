// tests/demo-mode.test.mjs
// Verifies that when DEMO_MODE = true writes stay demo-local: they may update
// the in-memory/browser-session demo store, but never call real Google
// Workspace backends.
//
// Strategy: load lib/state.jsx + lib/data.jsx + lib/api.jsx inside a Node vm
// context (same technique as state-machine.test.mjs) with __DT_DEMO_MODE set
// before the API IIFE runs. Each test creates a fresh context and a fake
// sessionStorage instance so state never leaks between cases.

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
  const storageRows = new Map();
  const storage = {
    getItem: (key) => storageRows.has(key) ? storageRows.get(key) : null,
    setItem: (key, value) => storageRows.set(key, String(value)),
    removeItem: (key) => storageRows.delete(key),
  };
  const ctx = createContext({
    // Minimal browser globals the modules expect
    window:       { __DT_DEMO_MODE: demoMode, sessionStorage: storage, localStorage: storage },
    localStorage: storage,
    sessionStorage: storage,
    console,
    // google is intentionally absent → HAS_GSR = false → in-memory backend
  });
  runInContext(stateSrc, ctx); // provides window.StateMachine
  runInContext(dataSrc,  ctx); // provides window.DEMO_JOBS + STATE_META etc.
  runInContext(apiSrc,   ctx); // provides window.API; reads DEMO_JOBS at init
  return ctx.window.API;
}

export default {
  // ── DEMO_MODE = true: writes are browser-session/demo-local only ──────────

  async "DEMO_MODE on: createJob returns safe demo submission and grows local demo store only"() {
    const api   = makeApi(true);
    const before = (await api.listJobs()).length;
    const result = await api.createJob({
      title: "Test job",
      machine: "laser",
      material: "3mm birch ply",
      file_reference: "test_panel.svg",
      brief: "Demo submission",
    });
    assert.equal(result.demo, true, "result.demo should be true");
    assert.equal(result.demoSubmission, true, "result.demoSubmission should be true");
    assert.equal(result.data_mode, "DEMO", "result should be marked as DEMO data");
    assert.match(result.id, /^RL-DEMO-\d{8}-\d{3}$/);
    assert.match(result.email_preview, /Demo only/i);
    const after = (await api.listJobs()).length;
    assert.equal(after, before + 1, `demo-local store did not grow from ${before} to ${before + 1}`);
  },

  async 'DEMO_MODE on: string "true" also activates safe demo-local persistence'() {
    const api = makeApi("true");
    const before = (await api.listJobs()).length;
    const result = await api.createJob({ title: "String demo", machine: "laser", material: "card", file_reference: "string_demo.svg", brief: "Demo design intention" });
    assert.equal(result.demo, true, "string demo flag should still enable guard");
    assert.equal(result.data_mode, "DEMO");
    const after = (await api.listJobs()).length;
    assert.equal(after, before + 1, "safe demo store should grow when demo flag is injected as a string");
  },

  async "DEMO_MODE on: updateJobState mutates local demo state only"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs.find(j => j.state === "submitted");
    if (!job) return; // skip if seed data has no submitted job

    const result = await api.updateJobState(job.id, "approved", "", "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.equal(refetch.state, "approved",
      `job ${job.id} did not change to approved in local demo state`);
  },

  async "DEMO_MODE on: setIssues mutates local demo issues only"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs.find(j => j.issues && j.issues.length > 0);
    if (!job) return; // skip if no seed job has issues

    const result = await api.setIssues(job.id, ["LC_OPEN_PATHS"], "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.deepEqual(refetch.issues, ["LC_OPEN_PATHS"]);
  },

  async "DEMO_MODE on: setNote mutates local demo note only"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs[0];

    const result = await api.setNote(job.id, "injected note", "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.equal(refetch.note || "", "injected note");
  },

  async "DEMO_MODE on: setIssuePins mutates local demo issue pins only"() {
    const api  = makeApi(true);
    const jobs = await api.listJobs();
    const job  = jobs.find(j => Array.isArray(j.issuePins) && j.issuePins.length > 0) || jobs.find(j => j.issues?.length) || jobs[0];

    const nextPins = [{ code: "LC_PIXEL_LAYER_FOUND", x: 0.2, y: 0.2 }];
    const result = await api.setIssuePins(job.id, nextPins, "test@demo.school");
    assert.equal(result.demo, true, "result.demo should be true");

    const after   = await api.listJobs();
    const refetch = after.find(j => j.id === job.id);
    assert.deepEqual(refetch.issuePins || [], nextPins);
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
