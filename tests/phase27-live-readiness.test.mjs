import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(path.join(__dirname, "../lib/App.jsx"), "utf8");
const roleSrc = readFileSync(path.join(__dirname, "../lib/RoleViews.jsx"), "utf8");

const tests = {};
function test(name, fn) { tests[name] = fn; }

test("phase 27: Ask Coach is not exposed to accessibility tree while visually closed", () => {
  assert.match(roleSrc, /if \(!open\) return null/);
  assert.match(roleSrc, /role="dialog"/);
  assert.match(roleSrc, /aria-modal="true"/);
  assert.match(roleSrc, /aria-labelledby="ask-coach-title"/);
  assert.match(roleSrc, /tabIndex=\{-1\}/);
});

test("phase 27: Ask Coach supports escape close and focus restoration", () => {
  assert.match(roleSrc, /event\.key === "Escape"/);
  assert.match(roleSrc, /panelRef\.current\?\.focus/);
  assert.match(roleSrc, /restoreFocusRef\.current\?\.focus/);
  assert.match(roleSrc, /aria-label="Close Ask Coach panel"/);
  assert.match(roleSrc, /ariaLabel="Close Ask Coach panel"/);
  assert.match(roleSrc, /ariaLabel="Send Ask Coach question"/);
});

test("phase 27: Ask Coach stacks above guided coach demo overlays", () => {
  assert.match(roleSrc, /const ASK_COACH_BACKDROP_Z_INDEX = 1300;/);
  assert.match(roleSrc, /const ASK_COACH_PANEL_Z_INDEX = 1301;/);
  assert.match(roleSrc, /zIndex: ASK_COACH_BACKDROP_Z_INDEX/);
  assert.match(roleSrc, /zIndex: ASK_COACH_PANEL_Z_INDEX/);
});

test("phase 27: role switching closes Ask Coach and clears stale seed prompt", () => {
  assert.match(appSrc, /setAskOpen\(false\)/);
  assert.match(appSrc, /setAskSeedQuestion\(""\)/);
  assert.match(appSrc, /setScreen\(\{ name: "home", jobId: null \}\)/);
});

test("phase 27: Ask Coach keeps a continuous role-scoped session thread", () => {
  assert.match(roleSrc, /ASK_PANEL_THREAD_STORAGE_PREFIX/);
  assert.match(roleSrc, /sessionStorage/);
  assert.match(roleSrc, /askPanelThreadStorageKey_\(normalizedRole\)/);
  assert.match(roleSrc, /conversationHistory/);
  assert.match(roleSrc, /Start new Ask Coach chat/);
  assert.doesNotMatch(roleSrc, /setThread\(\[\{ from: "ai", text: introMessage \}\]\);\s*send\(seedQuestion\)/);
});

test("phase 27: Ask Coach opens and updates at the latest message", () => {
  assert.match(roleSrc, /const messageScrollRef = React\.useRef\(null\)/);
  assert.match(roleSrc, /const messageBottomRef = React\.useRef\(null\)/);
  assert.match(roleSrc, /const scrollThreadToBottom = React\.useCallback/);
  assert.match(roleSrc, /messageBottomRef\.current\?\.scrollIntoView/);
  assert.match(roleSrc, /scrollIntoView\(\{ block: "end", behavior \}\)/);
  assert.match(roleSrc, /scrollThreadToBottom\("auto"\)/);
  assert.match(roleSrc, /ref=\{messageScrollRef\}/);
  assert.match(roleSrc, /ref=\{messageBottomRef\}/);
});

test("phase 27: top-bar Ask Coach opens without auto-sending a page default prompt", () => {
  assert.match(appSrc, /onOpenAsk=\{\(\) => openAsk\(""\)\}/);
  assert.doesNotMatch(appSrc, /onOpenAsk=\{\(\) => openAsk\(defaultAskSeed\)\}/);
  assert.match(appSrc, /const defaultAskSeed =/);
});

export default tests;
