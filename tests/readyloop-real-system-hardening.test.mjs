import { strict as assert } from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

const apiSrc = read("lib/api.jsx");
const appSrc = read("lib/App.jsx");
const studentSrc = read("lib/StudentStudio.jsx");
const roleSrc = read("lib/RoleViews.jsx");
const adminSrc = read("lib/Admin.jsx");
const jobsSrc = read("appsscript/Jobs.gs");
const codeSrc = read("appsscript/Code.gs");
const aiSrc = read("lib/ai.jsx");
const aiServerSrc = read("appsscript/AI.gs");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("real-system hardening: public demo status updates enforce valid human workflow rules", () => {
  assert.match(apiSrc, /window\.StateMachine\?\.transitionError\?\.\(j\.state,\s*to\)/);
  assert.match(apiSrc, /Send-back requires at least one issue code/);
  assert.match(apiSrc, /Send-back requires a technician note/);
  assert.match(apiSrc, /Rejection requires a technician reason/);
  assert.match(appSrc, /previousJob = baseJobs\.find/);
  assert.match(appSrc, /setBaseJobs\(prev => prev\.map\(j => j\.id === jobId \? previousJob : j\)\)/);
});

test("real-system hardening: server-side SCHOOL_INTERNAL status updates require issue codes and notes", () => {
  assert.match(jobsSrc, /to === 'needs_fix'[\s\S]*send-back requires a technician note/);
  assert.match(jobsSrc, /to === 'needs_fix'[\s\S]*send-back requires at least one issue code/);
  assert.match(jobsSrc, /to === 'rejected'[\s\S]*rejection requires a technician reason/);
  assert.match(codeSrc, /status === 'needs_fix'[\s\S]*send-back requires at least one issue code/);
  assert.match(codeSrc, /status === 'needs_fix'[\s\S]*send-back requires a technician note/);
});

test("real-system hardening: technician send-back UI requires a student-facing note", () => {
  assert.match(roleSrc, /Note to student[\s\S]*required — explains the next fix/);
  assert.match(roleSrc, /selectedCodes\.length === 0 \|\| !noteText\.trim\(\)/);
  assert.match(roleSrc, /Write one calm, specific note/);
});

test("real-system hardening: student study progress is session-safe and included in AI context", () => {
  assert.match(studentSrc, /STUDENT_STUDY_PROGRESS_KEY/);
  assert.match(studentSrc, /readyloop_student_study_progress_v1/);
  assert.match(studentSrc, /readStudentStudyProgress_/);
  assert.match(studentSrc, /writeStudentStudyProgress_/);
  assert.match(studentSrc, /markLessonOpened/);
  assert.match(studentSrc, /recordQuizAttempt/);
  assert.match(studentSrc, /Session learning record/);
  assert.match(studentSrc, /PUBLIC_DEMO stores this study progress in this browser session only/);
  assert.match(appSrc, /sessionOpenedLessonsCount/);
  assert.match(appSrc, /sessionQuizAttemptCount/);
  assert.match(appSrc, /sessionQuizCorrectCount/);
  assert.doesNotMatch(appSrc, /sessionStudyProgress[\s\S]*student_email/);
});

test("real-system hardening: admin shows deployment-mode rollout boundaries", () => {
  assert.match(adminSrc, /PUBLIC_DEMO does not write production records/);
  assert.match(adminSrc, /SCHOOL_INTERNAL requires approved Sheet, Drive folder, roles, audit policy, and staff UAT/);
});

test("real-system hardening: AI aliases cover practical workflow questions in client and server guards", () => {
  [
    "why am i not 100% ready",
    "what happens after technician sends it back",
    "what should i write in reflection",
    "which students need follow-up",
    "which issue code fits this",
    "what if material is unavailable",
    "what config is missing",
  ].forEach((needle) => {
    assert.ok(aiSrc.toLowerCase().includes(needle), `missing client alias: ${needle}`);
    assert.ok(aiServerSrc.toLowerCase().includes(needle), `missing server alias: ${needle}`);
  });
});

test("real-system hardening: documentation exists for capability classification", () => {
  const rel = "READYLOOP-REAL-SYSTEM-HARDENING-AUDIT.md";
  assert.ok(existsSync(path.join(root, rel)), "missing hardening audit doc");
  const text = read(rel);
  ["READY_REAL", "READY_PUBLIC_DEMO", "PARTIAL", "CONFIG_READY", "BLOCKED_BY_CONFIG", "BLOCKED_BY_PERMISSION", "MISSING"].forEach(status => {
    assert.match(text, new RegExp(status));
  });
  assert.match(text, /PUBLIC_DEMO/);
  assert.match(text, /SCHOOL_INTERNAL/);
});

export default tests;
