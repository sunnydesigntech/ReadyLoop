import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = join(process.cwd(), "assets", "student");
mkdirSync(outDir, { recursive: true });

const palette = {
  ink: "#263143",
  muted: "#7b8498",
  paper: "#fffdf8",
  panel: "#f5f7ff",
  violet: "#7b61ff",
  violet2: "#b9adff",
  blue: "#53b7ff",
  orange: "#ffad58",
  orange2: "#ffe1bd",
  green: "#56c59a",
  red: "#f46d6d",
  wood: "#d79a5d",
  wood2: "#f2c58b",
};

function shell(width, height, children, opts = {}) {
  const { accent = palette.violet, warm = palette.orange2 } = opts;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-hidden="true">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f8fbff"/>
      <stop offset="0.55" stop-color="#ffffff"/>
      <stop offset="1" stop-color="${warm}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${accent}"/>
      <stop offset="1" stop-color="${palette.blue}"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.wood2}"/>
      <stop offset="1" stop-color="${palette.wood}"/>
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#263143" flood-opacity="0.14"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" rx="${Math.round(Math.min(width, height) * 0.04)}" fill="url(#bg)"/>
  <circle cx="${width * 0.12}" cy="${height * 0.18}" r="${height * 0.18}" fill="${accent}" opacity="0.08"/>
  <circle cx="${width * 0.88}" cy="${height * 0.16}" r="${height * 0.14}" fill="${palette.orange}" opacity="0.12"/>
  <path d="M${width * 0.08} ${height * 0.86} C${width * 0.28} ${height * 0.72}, ${width * 0.7} ${height * 0.98}, ${width * 0.94} ${height * 0.76}" fill="none" stroke="${palette.violet2}" stroke-width="${height * 0.012}" opacity="0.28" stroke-linecap="round"/>
  ${children}
</svg>
`;
}

function laptop(x, y, w, h, screen = "cad") {
  const body = screen === "progress"
    ? `<path d="M${x + w * 0.16} ${y + h * 0.62} C${x + w * 0.34} ${y + h * 0.42}, ${x + w * 0.48} ${y + h * 0.5}, ${x + w * 0.62} ${y + h * 0.26} S${x + w * 0.8} ${y + h * 0.36}, ${x + w * 0.86} ${y + h * 0.18}" fill="none" stroke="${palette.green}" stroke-width="${w * 0.018}" stroke-linecap="round"/><circle cx="${x + w * 0.86}" cy="${y + h * 0.18}" r="${w * 0.035}" fill="${palette.green}"/>`
    : screen === "analysis"
      ? `<rect x="${x + w * 0.16}" y="${y + h * 0.2}" width="${w * 0.68}" height="${h * 0.14}" rx="${w * 0.02}" fill="${palette.red}" opacity="0.22"/><rect x="${x + w * 0.16}" y="${y + h * 0.42}" width="${w * 0.52}" height="${h * 0.12}" rx="${w * 0.02}" fill="${palette.orange}" opacity="0.3"/><path d="M${x + w * 0.18} ${y + h * 0.72} H${x + w * 0.82}" stroke="${palette.violet}" stroke-width="${w * 0.02}" stroke-linecap="round"/>`
      : `<path d="M${x + w * 0.22} ${y + h * 0.66} H${x + w * 0.78} V${y + h * 0.26} H${x + w * 0.22} Z" fill="none" stroke="${palette.violet}" stroke-width="${w * 0.018}"/><circle cx="${x + w * 0.38}" cy="${y + h * 0.42}" r="${w * 0.08}" fill="${palette.blue}" opacity="0.28"/><path d="M${x + w * 0.5} ${y + h * 0.34} L${x + w * 0.72} ${y + h * 0.52} L${x + w * 0.48} ${y + h * 0.6} Z" fill="${palette.orange}" opacity="0.38"/>`;
  return `<g filter="url(#softShadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.05}" fill="${palette.ink}"/>
    <rect x="${x + w * 0.07}" y="${y + h * 0.08}" width="${w * 0.86}" height="${h * 0.76}" rx="${w * 0.035}" fill="#eef5ff"/>
    ${body}
    <path d="M${x - w * 0.06} ${y + h * 0.9} H${x + w * 1.06} L${x + w * 0.94} ${y + h * 1.08} H${x + w * 0.06} Z" fill="#d9e0ee"/>
  </g>`;
}

function laser(x, y, w, h, active = true) {
  return `<g filter="url(#softShadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.08}" fill="#2c3444"/>
    <rect x="${x + w * 0.08}" y="${y + h * 0.12}" width="${w * 0.84}" height="${h * 0.52}" rx="${w * 0.04}" fill="#ebf2ff"/>
    <rect x="${x + w * 0.18}" y="${y + h * 0.24}" width="${w * 0.58}" height="${h * 0.28}" rx="${w * 0.03}" fill="url(#wood)"/>
    <path d="M${x + w * 0.26} ${y + h * 0.38} H${x + w * 0.66} V${y + h * 0.47} H${x + w * 0.26} Z" fill="none" stroke="${palette.violet}" stroke-width="${w * 0.015}"/>
    ${active ? `<path d="M${x + w * 0.46} ${y + h * 0.12} V${y + h * 0.54}" stroke="${palette.red}" stroke-width="${w * 0.012}" stroke-linecap="round"/><circle cx="${x + w * 0.46}" cy="${y + h * 0.54}" r="${w * 0.035}" fill="${palette.red}" opacity="0.75"/>` : ""}
    <rect x="${x + w * 0.1}" y="${y + h * 0.72}" width="${w * 0.18}" height="${h * 0.09}" rx="${w * 0.025}" fill="${palette.green}"/>
    <rect x="${x + w * 0.33}" y="${y + h * 0.72}" width="${w * 0.18}" height="${h * 0.09}" rx="${w * 0.025}" fill="${palette.orange}"/>
  </g>`;
}

function printer(x, y, w, h, supports = false) {
  return `<g filter="url(#softShadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.08}" fill="#f4f7ff" stroke="#d9e1f2" stroke-width="${w * 0.015}"/>
    <path d="M${x + w * 0.18} ${y + h * 0.18} H${x + w * 0.82} V${y + h * 0.7} H${x + w * 0.18} Z" fill="none" stroke="${palette.ink}" stroke-width="${w * 0.025}" opacity="0.72"/>
    <rect x="${x + w * 0.25}" y="${y + h * 0.16}" width="${w * 0.5}" height="${h * 0.06}" rx="${w * 0.02}" fill="${palette.violet}"/>
    <path d="M${x + w * 0.36} ${y + h * 0.62} L${x + w * 0.5} ${y + h * 0.48} L${x + w * 0.66} ${y + h * 0.62} L${x + w * 0.5} ${y + h * 0.74} Z" fill="${palette.violet2}" stroke="${palette.violet}" stroke-width="${w * 0.012}"/>
    ${supports ? `<path d="M${x + w * 0.38} ${y + h * 0.66} V${y + h * 0.78} M${x + w * 0.5} ${y + h * 0.58} V${y + h * 0.78} M${x + w * 0.63} ${y + h * 0.66} V${y + h * 0.78}" stroke="${palette.orange}" stroke-width="${w * 0.014}" stroke-dasharray="7 7"/>` : ""}
  </g>`;
}

function drawingSheet(x, y, w, h, mode = "views") {
  const content = mode === "issue"
    ? `<path d="M${x + w * 0.2} ${y + h * 0.5} H${x + w * 0.8} V${y + h * 0.72} H${x + w * 0.2}" fill="none" stroke="${palette.red}" stroke-width="${w * 0.018}" stroke-linecap="round"/><circle cx="${x + w * 0.79}" cy="${y + h * 0.72}" r="${w * 0.055}" fill="none" stroke="${palette.orange}" stroke-width="${w * 0.018}"/>`
    : `<rect x="${x + w * 0.14}" y="${y + h * 0.18}" width="${w * 0.24}" height="${h * 0.24}" fill="none" stroke="${palette.violet}" stroke-width="${w * 0.014}"/><rect x="${x + w * 0.14}" y="${y + h * 0.52}" width="${w * 0.24}" height="${h * 0.24}" fill="none" stroke="${palette.violet}" stroke-width="${w * 0.014}"/><path d="M${x + w * 0.58} ${y + h * 0.26} l${w * 0.18} ${h * 0.1} v${h * 0.26} l-${w * 0.18} ${h * 0.1} l-${w * 0.18}-${h * 0.1} v-${h * 0.26}z" fill="none" stroke="${palette.blue}" stroke-width="${w * 0.014}"/>`;
  return `<g filter="url(#softShadow)"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.045}" fill="${palette.paper}" stroke="#e3e7f1" stroke-width="${w * 0.01}"/>${content}</g>`;
}

function coachBot(x, y, s, mood = "wave") {
  const arm = mood === "point"
    ? `<path d="M${x + s * 0.7} ${y + s * 0.58} C${x + s * 1.02} ${y + s * 0.48}, ${x + s * 1.12} ${y + s * 0.38}, ${x + s * 1.24} ${y + s * 0.26}" stroke="${palette.violet}" stroke-width="${s * 0.08}" stroke-linecap="round" fill="none"/>`
    : `<path d="M${x + s * 0.68} ${y + s * 0.5} C${x + s * 0.94} ${y + s * 0.28}, ${x + s * 0.9} ${y + s * 0.14}, ${x + s * 0.76} ${y + s * 0.14}" stroke="${palette.violet}" stroke-width="${s * 0.07}" stroke-linecap="round" fill="none"/>`;
  return `<g filter="url(#softShadow)">
    <rect x="${x + s * 0.16}" y="${y + s * 0.22}" width="${s * 0.66}" height="${s * 0.62}" rx="${s * 0.18}" fill="#ffffff" stroke="#dde4f2" stroke-width="${s * 0.025}"/>
    <rect x="${x + s * 0.3}" y="${y + s * 0.38}" width="${s * 0.38}" height="${s * 0.18}" rx="${s * 0.09}" fill="${palette.ink}"/>
    <circle cx="${x + s * 0.41}" cy="${y + s * 0.47}" r="${s * 0.035}" fill="${palette.blue}"/>
    <circle cx="${x + s * 0.57}" cy="${y + s * 0.47}" r="${s * 0.035}" fill="${palette.blue}"/>
    ${arm}
    <path d="M${x + s * 0.28} ${y + s * 0.84} H${x + s * 0.7}" stroke="${palette.violet2}" stroke-width="${s * 0.07}" stroke-linecap="round"/>
    ${mood === "think" ? `<circle cx="${x + s * 0.78}" cy="${y + s * 0.18}" r="${s * 0.05}" fill="${palette.orange}"/><circle cx="${x + s * 0.9}" cy="${y + s * 0.1}" r="${s * 0.035}" fill="${palette.orange2}" stroke="${palette.orange}" stroke-width="${s * 0.01}"/>` : ""}
  </g>`;
}

function checkCards(x, y, w, h) {
  return `<g filter="url(#softShadow)">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.06}" fill="#fff"/>
    <circle cx="${x + w * 0.18}" cy="${y + h * 0.28}" r="${w * 0.055}" fill="${palette.green}"/><path d="M${x + w * 0.15} ${y + h * 0.28} l${w * 0.025} ${h * 0.035} l${w * 0.06}-${h * 0.075}" fill="none" stroke="#fff" stroke-width="${w * 0.018}" stroke-linecap="round"/>
    <rect x="${x + w * 0.3}" y="${y + h * 0.22}" width="${w * 0.52}" height="${h * 0.09}" rx="${w * 0.025}" fill="#e7ecf8"/>
    <circle cx="${x + w * 0.18}" cy="${y + h * 0.58}" r="${w * 0.055}" fill="${palette.orange}"/><path d="M${x + w * 0.15} ${y + h * 0.58} h${w * 0.06}" stroke="#fff" stroke-width="${w * 0.018}" stroke-linecap="round"/>
    <rect x="${x + w * 0.3}" y="${y + h * 0.52}" width="${w * 0.44}" height="${h * 0.09}" rx="${w * 0.025}" fill="#f3e2cc"/>
  </g>`;
}

function hero(kind) {
  const w = 1600, h = 1000;
  const map = {
    home: `${laptop(170, 230, 520, 360)}${laser(820, 220, 520, 330)}${printer(650, 560, 340, 270, false)}${checkCards(1060, 600, 300, 220)}`,
    journey: `${laptop(170, 240, 430, 320, "progress")}<path d="M620 520 C760 330, 900 690, 1060 450 S1320 380, 1410 230" fill="none" stroke="${palette.violet}" stroke-width="24" stroke-linecap="round" stroke-dasharray="4 54"/><circle cx="620" cy="520" r="44" fill="${palette.green}"/><circle cx="1060" cy="450" r="44" fill="${palette.orange}"/>${printer(1030, 560, 300, 240)}`,
    studio: `${laptop(140, 250, 500, 350)}${laser(870, 210, 450, 290)}${printer(640, 560, 310, 250)}${drawingSheet(1050, 590, 320, 240)}`,
    presubmit: `${laptop(160, 240, 480, 340, "analysis")}${checkCards(710, 260, 310, 260)}${laser(1040, 280, 420, 270, true)}${drawingSheet(720, 590, 360, 260, "issue")}`,
    submissions: `${laptop(160, 250, 480, 330, "progress")}${laser(720, 240, 330, 230, false)}${printer(1090, 240, 310, 240)}${checkCards(760, 590, 420, 250)}`,
    revision: `${drawingSheet(180, 250, 470, 340, "issue")}${coachBot(710, 340, 220, "point")}${laser(1010, 280, 390, 260, false)}<circle cx="580" cy="510" r="52" fill="none" stroke="${palette.orange}" stroke-width="18"/>`,
    concepts: `${laptop(150, 260, 430, 320)}${drawingSheet(670, 230, 340, 270)}${printer(1080, 500, 310, 250)}${laser(1020, 190, 340, 220, false)}`,
    progress: `${laptop(170, 250, 500, 350, "progress")}${checkCards(820, 290, 360, 260)}<path d="M790 650 C980 560, 1100 720, 1360 470" fill="none" stroke="${palette.green}" stroke-width="18" stroke-linecap="round"/><circle cx="1360" cy="470" r="46" fill="${palette.green}"/>`,
    reflect: `${drawingSheet(220, 260, 430, 320)}${coachBot(730, 330, 230, "think")}${printer(1050, 480, 280, 220)}<path d="M260 660 H1320" stroke="#e3d3c0" stroke-width="18" stroke-linecap="round"/>`,
    help: `${coachBot(210, 310, 300, "wave")}${laptop(610, 270, 450, 320)}${checkCards(1100, 290, 300, 240)}${drawingSheet(1030, 610, 330, 220, "issue")}`,
  };
  return shell(w, h, map[kind], kind === "revision" ? { accent: palette.orange } : {});
}

function card(kind, square = false) {
  const w = square ? 900 : 900, h = square ? 900 : 600;
  const map = {
    fixReturned: `${drawingSheet(100, 120, 390, 300, "issue")}${coachBot(550, 180, 190, "point")}<circle cx="430" cy="330" r="44" fill="none" stroke="${palette.orange}" stroke-width="14"/>`,
    nextMoveLaser: `${laser(130, 120, 620, 360, true)}<circle cx="500" cy="330" r="54" fill="none" stroke="${palette.orange}" stroke-width="16"/>`,
    quickChallenge: `${drawingSheet(90, 150, 310, 310)}${drawingSheet(500, 150, 310, 310, "issue")}<circle cx="450" cy="305" r="38" fill="${palette.violet}" opacity="0.22"/>`,
    laserPathway: `${laser(140, 120, 620, 360, true)}<path d="M240 400 H650 V455 H240 Z" fill="none" stroke="${palette.violet}" stroke-width="12"/>`,
    printPathway: `${printer(210, 90, 480, 390, false)}<path d="M350 430 L450 350 L560 430 L450 500 Z" fill="${palette.violet2}" opacity="0.72"/>`,
    drawingPathway: `${drawingSheet(180, 80, 540, 420)}<path d="M130 520 H760" stroke="${palette.orange}" stroke-width="14" stroke-linecap="round"/>`,
    openPath: `${drawingSheet(90, 120, 330, 320, "issue")}<path d="M510 270 H760 V430 H510 Z" fill="none" stroke="${palette.green}" stroke-width="14" stroke-linejoin="round"/><circle cx="356" cy="350" r="34" fill="none" stroke="${palette.red}" stroke-width="12"/>`,
    badMesh: `${printer(80, 110, 340, 330, true)}<path d="M540 180 l160 70 l-40 160 l-170 40 l-70-130 z" fill="${palette.violet2}" stroke="${palette.violet}" stroke-width="10"/><path d="M590 245 l80 90 M520 300 h170" stroke="${palette.red}" stroke-width="10" stroke-linecap="round"/>`,
    laserBuild: `${laser(130, 120, 620, 360, false)}<path d="M300 330 c80-90 210-90 290 0 c-90 70-200 70-290 0z" fill="none" stroke="${palette.wood}" stroke-width="14"/>`,
    printBuild: `${printer(190, 90, 520, 400, false)}<path d="M350 410 l110-85 l120 85 l-120 80z" fill="${palette.violet2}" stroke="${palette.violet}" stroke-width="12"/>`,
    joints: `<rect x="190" y="270" width="240" height="120" rx="18" fill="url(#wood)" filter="url(#softShadow)"/><rect x="470" y="220" width="120" height="260" rx="18" fill="url(#wood)" filter="url(#softShadow)"/><path d="M430 330 h90" stroke="${palette.violet}" stroke-width="18" stroke-linecap="round"/><path d="M308 250 v160 M536 220 v260" stroke="#a86d39" stroke-width="8" opacity="0.38"/>`,
    progressEvidence: `${checkCards(100, 120, 330, 300)}${drawingSheet(500, 120, 300, 280)}<circle cx="530" cy="430" r="42" fill="${palette.green}"/>`,
    helpQuick: `${coachBot(210, 170, 300, "wave")}<rect x="510" y="190" width="240" height="150" rx="50" fill="#ffffff" filter="url(#softShadow)"/><circle cx="570" cy="265" r="18" fill="${palette.violet}"/><circle cx="630" cy="265" r="18" fill="${palette.blue}"/><circle cx="690" cy="265" r="18" fill="${palette.orange}"/>`,
    reflectionStudio: `${drawingSheet(130, 120, 330, 310)}${coachBot(520, 150, 210, "think")}<path d="M190 440 H710" stroke="${palette.wood}" stroke-width="18" stroke-linecap="round"/><circle cx="280" cy="255" r="32" fill="none" stroke="${palette.green}" stroke-width="10"/><path d="M255 255 l18 20 l42-52" fill="none" stroke="${palette.green}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
    miniBadge: `${coachBot(190, 150, 520, "wave")}`,
  };
  return shell(w, h, map[kind], kind.includes("Laser") || kind === "openPath" ? { accent: palette.orange } : {});
}

const assets = {
  "hero-home-learning-studio.svg": hero("home"),
  "hero-journey-progress.svg": hero("journey"),
  "hero-study-studio.svg": hero("studio"),
  "hero-pre-submit-check.svg": hero("presubmit"),
  "hero-submissions-tracker.svg": hero("submissions"),
  "hero-revision-clinic.svg": hero("revision"),
  "hero-concepts-browser.svg": hero("concepts"),
  "hero-progress-growth.svg": hero("progress"),
  "hero-reflect-studio.svg": hero("reflect"),
  "hero-help-support.svg": hero("help"),
  "thumb-fix-returned.svg": card("fixReturned"),
  "thumb-next-move-laser.svg": card("nextMoveLaser"),
  "thumb-journey-quick-challenge.svg": card("quickChallenge", true),
  "pathway-laser-cut-basics.svg": card("laserPathway"),
  "pathway-3d-print-basics.svg": card("printPathway"),
  "pathway-technical-drawing.svg": card("drawingPathway"),
  "issue-open-path-preview.svg": card("openPath"),
  "issue-bad-mesh-preview.svg": card("badMesh"),
  "thumb-laser-build-sample.svg": card("laserBuild"),
  "thumb-3d-build-sample.svg": card("printBuild"),
  "concept-joints-assembly.svg": card("joints", true),
  "thumb-progress-evidence.svg": card("progressEvidence"),
  "thumb-help-quick-answer.svg": card("helpQuick", true),
  "thumb-reflection-studio.svg": card("reflectionStudio", true),
  "coach-robot-mini-badge.svg": card("miniBadge", true),
};

for (const [fileName, svg] of Object.entries(assets)) {
  writeFileSync(join(outDir, fileName), svg);
}

console.log(`generated ${Object.keys(assets).length} ReadyLoop SVG assets in assets/student/`);
