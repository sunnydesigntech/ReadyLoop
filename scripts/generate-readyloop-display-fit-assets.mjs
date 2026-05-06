import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = join(process.cwd(), "assets", "images", "readyloop-dashboard");
mkdirSync(outDir, { recursive: true });

const c = {
  ink: "#263143",
  muted: "#8a92a5",
  paper: "#fffdf8",
  panel: "#f6f7ff",
  violet: "#7b61ff",
  violet2: "#b8adff",
  blue: "#57b8ff",
  green: "#58c99c",
  orange: "#ffad58",
  orange2: "#ffe3bd",
  red: "#ef6f6c",
  wood: "#d69a5f",
  wood2: "#f4c889",
};

function svg(width, height, body, opts = {}) {
  const warm = opts.warm || c.orange2;
  const accent = opts.accent || c.violet;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f8fbff"/>
      <stop offset="0.58" stop-color="#ffffff"/>
      <stop offset="1" stop-color="${warm}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${accent}"/>
      <stop offset="1" stop-color="${c.blue}"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.wood2}"/>
      <stop offset="1" stop-color="${c.wood}"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="16" stdDeviation="20" flood-color="#263143" flood-opacity="0.15"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" rx="${Math.round(Math.min(width, height) * 0.05)}" fill="url(#bg)"/>
  <circle cx="${width * 0.12}" cy="${height * 0.18}" r="${height * 0.18}" fill="${accent}" opacity="0.08"/>
  <circle cx="${width * 0.86}" cy="${height * 0.18}" r="${height * 0.16}" fill="${c.orange}" opacity="0.12"/>
  ${body}
</svg>
`;
}

function panel(x, y, w, h, fill = "#fff") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.08}" fill="${fill}" stroke="#dfe5f2" stroke-width="${Math.max(2, w * 0.008)}" filter="url(#shadow)"/>`;
}

function laptop(x, y, w, h) {
  return `<g filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.06}" fill="${c.ink}"/>
    <rect x="${x + w * 0.08}" y="${y + h * 0.08}" width="${w * 0.84}" height="${h * 0.72}" rx="${w * 0.035}" fill="#eef3ff"/>
    <path d="M${x + w * 0.2} ${y + h * 0.62} H${x + w * 0.78} V${y + h * 0.26} H${x + w * 0.2} Z" fill="none" stroke="${c.violet}" stroke-width="${w * 0.018}"/>
    <circle cx="${x + w * 0.4}" cy="${y + h * 0.42}" r="${w * 0.075}" fill="${c.blue}" opacity="0.26"/>
    <path d="M${x + w * 0.5} ${y + h * 0.35} L${x + w * 0.72} ${y + h * 0.52} L${x + w * 0.48} ${y + h * 0.62} Z" fill="${c.orange}" opacity="0.4"/>
    <path d="M${x - w * 0.05} ${y + h * 0.9} H${x + w * 1.05} L${x + w * 0.94} ${y + h * 1.08} H${x + w * 0.06} Z" fill="#d9e0ee"/>
  </g>`;
}

function laser(x, y, w, h, active = true) {
  return `<g filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.08}" fill="#2f3748"/>
    <rect x="${x + w * 0.1}" y="${y + h * 0.18}" width="${w * 0.78}" height="${h * 0.48}" rx="${w * 0.04}" fill="url(#wood)"/>
    <path d="M${x + w * 0.24} ${y + h * 0.42} C${x + w * 0.36} ${y + h * 0.27}, ${x + w * 0.58} ${y + h * 0.27}, ${x + w * 0.7} ${y + h * 0.42} C${x + w * 0.58} ${y + h * 0.57}, ${x + w * 0.36} ${y + h * 0.57}, ${x + w * 0.24} ${y + h * 0.42} Z" fill="none" stroke="${c.violet}" stroke-width="${w * 0.018}"/>
    ${active ? `<path d="M${x + w * 0.48} ${y + h * 0.04} V${y + h * 0.63}" stroke="${c.red}" stroke-width="${w * 0.014}" stroke-linecap="round"/><circle cx="${x + w * 0.48}" cy="${y + h * 0.63}" r="${w * 0.04}" fill="${c.red}" opacity="0.75"/>` : ""}
    <rect x="${x + w * 0.12}" y="${y + h * 0.76}" width="${w * 0.2}" height="${h * 0.09}" rx="${w * 0.025}" fill="${c.green}"/>
    <rect x="${x + w * 0.38}" y="${y + h * 0.76}" width="${w * 0.2}" height="${h * 0.09}" rx="${w * 0.025}" fill="${c.orange}"/>
  </g>`;
}

function printer(x, y, w, h, supports = false) {
  return `<g filter="url(#shadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.08}" fill="#f7f9ff" stroke="#dce4f2" stroke-width="${w * 0.014}"/>
    <path d="M${x + w * 0.18} ${y + h * 0.18} H${x + w * 0.82} V${y + h * 0.72} H${x + w * 0.18} Z" fill="none" stroke="${c.ink}" stroke-width="${w * 0.024}" opacity="0.75"/>
    <rect x="${x + w * 0.28}" y="${y + h * 0.16}" width="${w * 0.44}" height="${h * 0.07}" rx="${w * 0.025}" fill="${c.violet}"/>
    <path d="M${x + w * 0.34} ${y + h * 0.64} L${x + w * 0.5} ${y + h * 0.46} L${x + w * 0.67} ${y + h * 0.64} L${x + w * 0.5} ${y + h * 0.78} Z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="${w * 0.014}"/>
    ${supports ? `<path d="M${x + w * 0.38} ${y + h * 0.67} V${y + h * 0.82} M${x + w * 0.5} ${y + h * 0.56} V${y + h * 0.82} M${x + w * 0.63} ${y + h * 0.67} V${y + h * 0.82}" stroke="${c.orange}" stroke-width="${w * 0.014}" stroke-dasharray="7 7"/>` : ""}
  </g>`;
}

function bot(x, y, s, mood = "wave") {
  const arm = mood === "point"
    ? `<path d="M${x + s * 0.7} ${y + s * 0.58} C${x + s * 0.95} ${y + s * 0.5}, ${x + s * 1.08} ${y + s * 0.37}, ${x + s * 1.2} ${y + s * 0.25}" stroke="${c.violet}" stroke-width="${s * 0.08}" stroke-linecap="round" fill="none"/>`
    : `<path d="M${x + s * 0.68} ${y + s * 0.5} C${x + s * 0.94} ${y + s * 0.3}, ${x + s * 0.9} ${y + s * 0.15}, ${x + s * 0.76} ${y + s * 0.15}" stroke="${c.violet}" stroke-width="${s * 0.07}" stroke-linecap="round" fill="none"/>`;
  return `<g filter="url(#shadow)">
    <rect x="${x + s * 0.16}" y="${y + s * 0.22}" width="${s * 0.66}" height="${s * 0.62}" rx="${s * 0.18}" fill="#fff" stroke="#dde4f2" stroke-width="${s * 0.025}"/>
    <rect x="${x + s * 0.3}" y="${y + s * 0.38}" width="${s * 0.38}" height="${s * 0.18}" rx="${s * 0.09}" fill="${c.ink}"/>
    <circle cx="${x + s * 0.41}" cy="${y + s * 0.47}" r="${s * 0.035}" fill="${c.blue}"/>
    <circle cx="${x + s * 0.57}" cy="${y + s * 0.47}" r="${s * 0.035}" fill="${c.blue}"/>
    ${arm}
    <path d="M${x + s * 0.28} ${y + s * 0.84} H${x + s * 0.7}" stroke="${c.violet2}" stroke-width="${s * 0.07}" stroke-linecap="round"/>
  </g>`;
}

function vectorRaster() {
  return svg(900, 600, `${panel(90, 115, 310, 330)}${panel(500, 115, 310, 330)}
    <path d="M155 345 C175 215 315 215 335 345 C290 300 205 300 155 345 Z" fill="none" stroke="${c.violet}" stroke-width="15" stroke-linejoin="round"/>
    <path d="M585 205 h35 v35 h-35zM625 205 h35 v35h-35zM665 205h35v35h-35zM585 245h35v35h-35zM625 245h35v35h-35zM665 245h35v35h-35zM585 285h35v35h-35zM625 285h35v35h-35zM665 285h35v35h-35z" fill="${c.orange}" opacity="0.68"/>
    <circle cx="258" cy="280" r="42" fill="${c.blue}" opacity="0.28"/>`);
}

function cadCam() {
  return svg(900, 600, `${laptop(90, 145, 330, 230)}<path d="M455 300 H530" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M515 270 l38 30 l-38 30" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>${laser(560, 150, 280, 210, true)}`);
}

function lineColour() {
  return svg(900, 600, `${panel(115, 110, 670, 360)}
    <path d="M205 220 H700" stroke="${c.red}" stroke-width="16" stroke-linecap="round"/>
    <path d="M205 300 H700" stroke="${c.blue}" stroke-width="16" stroke-linecap="round" stroke-dasharray="22 24"/>
    <path d="M205 380 H700" stroke="${c.green}" stroke-width="16" stroke-linecap="round"/>
    <circle cx="150" cy="220" r="24" fill="${c.red}"/><circle cx="150" cy="300" r="24" fill="${c.blue}"/><circle cx="150" cy="380" r="24" fill="${c.green}"/>`);
}

function toleranceKerf() {
  return svg(900, 600, `<g filter="url(#shadow)"><rect x="170" y="240" width="210" height="140" rx="20" fill="url(#wood)"/><rect x="515" y="190" width="140" height="240" rx="20" fill="url(#wood)"/><path d="M383 310 H512" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M440 260 V360" stroke="${c.red}" stroke-width="8" stroke-dasharray="12 12"/><path d="M485 260 V360" stroke="${c.green}" stroke-width="8" stroke-dasharray="12 12"/></g>`);
}

function openPath() {
  return svg(900, 600, openPathBody(), { accent: c.red });
}

function openPathBody() {
  return `${panel(145, 115, 610, 360)}
    <path d="M280 380 H610 V215 H290 V315" fill="none" stroke="${c.red}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="290" cy="315" r="34" fill="none" stroke="${c.orange}" stroke-width="12"/>
    <path d="M230 430 H675" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.45"/>`;
}

function rasterIssue() {
  return svg(900, 600, `${panel(150, 100, 600, 390)}
    <g opacity="0.82">${Array.from({ length: 7 }).map((_, row) => Array.from({ length: 9 }).map((__, col) => `<rect x="${265 + col * 38}" y="${180 + row * 34}" width="28" height="24" rx="4" fill="${(row + col) % 2 ? c.orange : c.violet2}"/>`).join("")).join("")}</g>
    <path d="M245 420 C345 300 540 300 655 420" fill="none" stroke="${c.ink}" stroke-width="11" stroke-linecap="round" opacity="0.32"/>`, { accent: c.orange });
}

function textOutlineIssue() {
  return svg(900, 600, `${panel(130, 110, 640, 365)}
    <path d="M240 395 V205 H335 C405 205 405 295 335 295 H240 M470 395 V205 M470 205 H620 M470 295 H595 M470 395 H630" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M205 430 H695" stroke="${c.orange}" stroke-width="10" stroke-dasharray="20 18" stroke-linecap="round"/>`);
}

function duplicateLines() {
  return svg(900, 600, `${panel(160, 115, 580, 360)}
    <path d="M280 360 C350 210 550 210 620 360 C520 295 380 295 280 360 Z" fill="none" stroke="${c.violet}" stroke-width="16"/>
    <path d="M292 372 C362 222 562 222 632 372 C532 307 392 307 292 372 Z" fill="none" stroke="${c.orange}" stroke-width="10" opacity="0.8"/>`);
}

function dimensionsIssue() {
  return svg(900, 600, `${panel(145, 110, 610, 365)}
    <rect x="300" y="210" width="300" height="200" rx="18" fill="none" stroke="${c.violet}" stroke-width="16"/>
    <path d="M300 455 H600 M300 455 l26-18 M300 455 l26 18 M600 455 l-26-18 M600 455 l-26 18" stroke="${c.orange}" stroke-width="10" stroke-linecap="round"/>
    <path d="M255 210 V410 M255 210 l-18 26 M255 210 l18 26 M255 410 l-18-26 M255 410 l18-26" stroke="${c.green}" stroke-width="10" stroke-linecap="round"/>`);
}

function scaleIssue() {
  return svg(900, 600, `${panel(145, 110, 610, 365)}
    <rect x="255" y="205" width="150" height="105" rx="16" fill="${c.violet2}" opacity="0.72"/>
    <rect x="490" y="225" width="245" height="170" rx="20" fill="none" stroke="${c.violet}" stroke-width="15"/>
    <path d="M435 310 H485" stroke="${c.orange}" stroke-width="16" stroke-linecap="round"/><path d="M472 282 l38 28 l-38 28" fill="none" stroke="${c.orange}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`);
}

function analysisGroups() {
  return svg(900, 600, analysisGroupsBody());
}

function analysisGroupsBody() {
  return `${panel(95, 120, 210, 330)}${panel(345, 120, 210, 330)}${panel(595, 120, 210, 330)}
    <circle cx="200" cy="230" r="44" fill="${c.red}" opacity="0.85"/><path d="M176 230 h48" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    <circle cx="450" cy="230" r="44" fill="${c.orange}" opacity="0.88"/><path d="M450 200 v60 M420 230 h60" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <circle cx="700" cy="230" r="44" fill="${c.green}" opacity="0.88"/><path d="M675 230 l18 20 l42-52" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M150 345 H250 M400 345 H500 M650 345 H750" stroke="${c.muted}" stroke-width="12" stroke-linecap="round" opacity="0.45"/>`;
}

function teacherTrend() {
  return svg(900, 600, teacherTrendBody());
}

function teacherTrendBody() {
  return `${panel(100, 115, 700, 360)}
    <rect x="190" y="340" width="70" height="95" rx="18" fill="${c.violet}"/>
    <rect x="315" y="270" width="70" height="165" rx="18" fill="${c.orange}"/>
    <rect x="440" y="220" width="70" height="215" rx="18" fill="${c.green}"/>
    <rect x="565" y="300" width="70" height="135" rx="18" fill="${c.blue}"/>
    <path d="M170 205 C300 320 415 125 555 245 S690 180 735 220" fill="none" stroke="${c.violet}" stroke-width="13" stroke-linecap="round"/>`;
}

function statusFlow() {
  return svg(900, 600, `${panel(100, 160, 700, 270)}
    <circle cx="205" cy="295" r="46" fill="${c.blue}"/><circle cx="355" cy="295" r="46" fill="${c.orange}"/><circle cx="505" cy="295" r="46" fill="${c.violet}"/><circle cx="655" cy="295" r="46" fill="${c.green}"/>
    <path d="M252 295 H308 M402 295 H458 M552 295 H608" stroke="${c.ink}" stroke-width="12" stroke-linecap="round" opacity="0.35"/>`);
}

function adminMatrix() {
  return svg(900, 600, `${panel(130, 100, 640, 390)}
    ${[0, 1, 2].map((row) => [0, 1, 2].map((col) => `<rect x="${215 + col * 155}" y="${170 + row * 88}" width="92" height="50" rx="16" fill="${row === col ? c.green : row < col ? c.orange : c.violet2}" opacity="0.82"/>`).join("")).join("")}
    <path d="M180 250 H720 M180 338 H720 M370 140 V455 M525 140 V455" stroke="#dfe5f2" stroke-width="8"/>`);
}

function helpCoach() {
  return svg(900, 600, `${bot(250, 115, 380, "wave")}<rect x="560" y="165" width="170" height="120" rx="44" fill="#fff" filter="url(#shadow)"/><circle cx="615" cy="225" r="16" fill="${c.violet}"/><circle cx="655" cy="225" r="16" fill="${c.blue}"/><circle cx="695" cy="225" r="16" fill="${c.orange}"/>`);
}

const assets = {
  "hero-journey-progress.svg": svg(900, 600, `${laptop(95, 145, 260, 190)}<path d="M365 320 C455 190 540 425 635 260 S735 240 790 175" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-dasharray="4 42"/><circle cx="365" cy="320" r="38" fill="${c.green}"/><circle cx="635" cy="260" r="38" fill="${c.orange}"/>${printer(585, 340, 215, 160)}`),
  "pathway-learn-check-submit.svg": statusFlow(),
  "lesson-cad-cam-foundations.svg": cadCam(),
  "lesson-vector-raster.svg": vectorRaster(),
  "lesson-line-colour-rules.svg": lineColour(),
  "lesson-tolerance-kerf.svg": toleranceKerf(),
  "lesson-3d-print-basics.svg": svg(900, 600, `${printer(165, 95, 570, 410, true)}<path d="M330 420 l125-90 l135 90 l-135 95z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="14"/>`),
  "issue-open-path-preview.svg": openPath(),
  "issue-raster-image-preview.svg": rasterIssue(),
  "issue-text-not-outlined-preview.svg": textOutlineIssue(),
  "issue-line-colour-preview.svg": lineColour(),
  "issue-duplicate-lines-preview.svg": duplicateLines(),
  "issue-missing-dimensions-preview.svg": dimensionsIssue(),
  "issue-scale-unclear-preview.svg": scaleIssue(),
  "analysis-detected-possible-manual.svg": analysisGroups(),
  "sample-svg-analysis-visual.svg": openPath(),
  "sample-stl-analysis-visual.svg": svg(900, 600, `${printer(150, 90, 420, 350, true)}<path d="M610 185 l95 55 l-22 130 l-110 40 l-82-92 z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="12"/><path d="M610 185 L573 410 M705 240 L491 318 M683 370 L610 185" stroke="${c.red}" stroke-width="8" opacity="0.7"/>`),
  "coach-badge-ready-loop.svg": helpCoach(),
  "thumb-fix-returned.svg": svg(900, 600, `${openPathBody()}<circle cx="615" cy="340" r="54" fill="none" stroke="${c.orange}" stroke-width="14"/>${bot(575, 120, 180, "point")}`),
  "thumb-reflection-studio.svg": svg(900, 600, `${panel(125, 120, 320, 330)}${bot(525, 145, 220, "wave")}<path d="M205 285 l42 48 l96-130" fill="none" stroke="${c.green}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M185 410 H390" stroke="${c.violet2}" stroke-width="12" stroke-linecap="round" opacity="0.55"/>`),
  "submissions-status-timeline.svg": statusFlow(),
  "drive-reference-only-visual.svg": svg(900, 600, `${panel(175, 130, 240, 290)}${panel(485, 130, 240, 290)}<path d="M420 275 H480" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M464 245 l42 30 l-42 30" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><circle cx="295" cy="275" r="52" fill="${c.blue}" opacity="0.58"/><path d="M575 275 l36 36 l78-105" fill="none" stroke="${c.green}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`),
  "receipt-demo-safe-visual.svg": svg(900, 600, `${panel(155, 120, 590, 360)}<path d="M270 300 l70 70 l150-185" fill="none" stroke="${c.green}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><circle cx="625" cy="300" r="78" fill="none" stroke="${c.violet}" stroke-width="18"/><path d="M625 248 v70" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><circle cx="625" cy="365" r="10" fill="${c.violet}"/>`),
  "empty-state-no-submissions.svg": svg(900, 600, `${panel(230, 135, 440, 330)}<path d="M330 235 H570 M330 305 H530 M330 375 H500" stroke="${c.violet2}" stroke-width="16" stroke-linecap="round"/><circle cx="610" cy="225" r="42" fill="${c.orange}" opacity="0.75"/><path d="M585 225 H635" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`),
  "public-demo-safety-visual.svg": svg(900, 600, `${panel(170, 120, 560, 360)}<path d="M450 190 l165 70 v120 c0 55-58 92-165 135 c-107-43-165-80-165-135 V260z" fill="${c.violet2}" opacity="0.55" stroke="${c.violet}" stroke-width="14"/><path d="M390 335 l40 42 l95-120" fill="none" stroke="${c.green}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`),
  "release-candidate-visual.svg": svg(900, 600, `${panel(160, 120, 580, 360)}<path d="M270 260 H620 M270 335 H560 M270 410 H660" stroke="${c.violet}" stroke-width="16" stroke-linecap="round"/><circle cx="665" cy="220" r="44" fill="${c.green}"/><path d="M640 220 l18 20 l42-52" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),
  "hero-teacher-monitoring.svg": teacherTrend(),
  "hero-technician-queue.svg": statusFlow(),
  "hero-admin-safety.svg": adminMatrix(),
  "empty-state-ask-coach-context.svg": helpCoach(),
  "teacher-issue-trends-visual.svg": teacherTrend(),
  "teacher-reteach-plan-visual.svg": svg(900, 600, `${teacherTrendBody()}<path d="M245 455 C330 390 485 470 660 375" fill="none" stroke="${c.green}" stroke-width="16" stroke-linecap="round"/>`),
  "teacher-reflection-evidence-visual.svg": svg(900, 600, `${panel(120, 120, 300, 330)}${panel(485, 120, 300, 330)}<path d="M185 290 l42 48 l96-130" fill="none" stroke="${c.green}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M545 240 H715 M545 315 H685 M545 390 H735" stroke="${c.violet}" stroke-width="14" stroke-linecap="round"/>`),
  "technician-file-review-visual.svg": svg(900, 600, `${laptop(95, 165, 300, 210)}<g transform="translate(310 18) scale(0.58)">${openPathBody()}</g><circle cx="660" cy="325" r="54" fill="none" stroke="${c.orange}" stroke-width="14"/>`),
  "technician-human-decision-visual.svg": svg(900, 600, `${panel(130, 120, 640, 360)}<path d="M260 300 l70 70 l155-170" fill="none" stroke="${c.green}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><circle cx="610" cy="300" r="78" fill="none" stroke="${c.violet}" stroke-width="18"/><path d="M610 245 v70" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><circle cx="610" cy="360" r="10" fill="${c.violet}"/>`),
  "technician-status-history-visual.svg": statusFlow(),
  "admin-analysis-capability-visual.svg": adminMatrix(),
  "admin-preflight-visual.svg": adminMatrix(),
  "admin-school-owned-deployment-visual.svg": svg(900, 600, `${panel(120, 130, 250, 250)}${panel(525, 130, 250, 250)}<path d="M390 255 H510" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M494 225 l42 30 l-42 30" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><circle cx="245" cy="255" r="58" fill="${c.blue}" opacity="0.55"/><circle cx="650" cy="255" r="58" fill="${c.green}" opacity="0.55"/>`),
  "empty-state-unsupported-file.svg": svg(900, 600, `${panel(250, 115, 400, 360)}<path d="M365 205 H535 V390 H365 Z" fill="none" stroke="${c.violet}" stroke-width="15"/><path d="M350 420 L555 205" stroke="${c.red}" stroke-width="18" stroke-linecap="round"/><circle cx="600" cy="170" r="36" fill="${c.orange}"/>`),
  "loading-analysis-visual.svg": svg(900, 600, `${analysisGroupsBody()}<path d="M260 500 C350 450 445 550 540 500 S700 470 760 515" fill="none" stroke="${c.violet}" stroke-width="13" stroke-linecap="round" stroke-dasharray="2 34"/>`),
};

for (const [fileName, content] of Object.entries(assets)) {
  writeFileSync(join(outDir, fileName), content);
}

console.log(`generated ${Object.keys(assets).length} ReadyLoop display-fit SVG overrides in assets/images/readyloop-dashboard/`);
