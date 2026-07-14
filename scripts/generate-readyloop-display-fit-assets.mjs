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
  return `${panel(115, 95, 670, 410)}
    <path d="M250 410 H650 V205 H272 V318" fill="none" stroke="${c.red}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="272" cy="318" r="28" fill="#fff" stroke="${c.orange}" stroke-width="12"/>
    <circle cx="250" cy="410" r="28" fill="#fff" stroke="${c.orange}" stroke-width="12"/>
    <path d="M304 318 C360 364 390 398 430 410" fill="none" stroke="${c.violet}" stroke-width="12" stroke-linecap="round" stroke-dasharray="10 18"/>
    <path d="M205 465 H704" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.42"/>
    <g filter="url(#shadow)"><rect x="668" y="168" width="70" height="96" rx="18" fill="#fff" stroke="#dfe5f2" stroke-width="4"/><circle cx="703" cy="216" r="14" fill="${c.blue}"/></g>`;
}

function rasterIssue() {
  return svg(900, 600, `${panel(105, 105, 300, 370)}${panel(495, 105, 300, 370)}
    <g opacity="0.86">${Array.from({ length: 6 }).map((_, row) => Array.from({ length: 6 }).map((__, col) => `<rect x="${170 + col * 34}" y="${190 + row * 34}" width="26" height="26" rx="4" fill="${(row + col) % 2 ? c.orange : c.violet2}"/>`).join("")).join("")}</g>
    <path d="M560 385 C598 220 704 220 740 385 C690 338 610 338 560 385 Z" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M425 295 H478" stroke="${c.orange}" stroke-width="18" stroke-linecap="round"/><path d="M462 265 l38 30 l-38 30" fill="none" stroke="${c.orange}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`, { accent: c.orange });
}

function textOutlineIssue() {
  return svg(900, 600, `${panel(105, 110, 310, 360)}${panel(505, 110, 290, 360)}
    <path d="M198 395 L270 205 L342 395 M226 330 H314" fill="none" stroke="${c.ink}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M570 385 L642 215 L715 385 M598 320 H688" fill="none" stroke="${c.violet}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="570" cy="385" r="14" fill="${c.orange}"/><circle cx="642" cy="215" r="14" fill="${c.orange}"/><circle cx="715" cy="385" r="14" fill="${c.orange}"/><circle cx="598" cy="320" r="12" fill="${c.blue}"/><circle cx="688" cy="320" r="12" fill="${c.blue}"/>
    <path d="M428 295 H490" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M474 265 l38 30 l-38 30" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`);
}

function duplicateLines() {
  return svg(900, 600, `${panel(130, 115, 640, 360)}
    <rect x="245" y="235" width="380" height="190" rx="18" fill="url(#wood)" opacity="0.78"/>
    <path d="M308 360 C360 245 525 245 580 360 C500 315 388 315 308 360 Z" fill="none" stroke="${c.red}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M318 370 C370 255 535 255 590 370 C510 325 398 325 318 370 Z" fill="none" stroke="${c.orange}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>
    <path d="M292 455 H608" stroke="${c.red}" stroke-width="12" stroke-linecap="round" opacity="0.22"/>
    <circle cx="322" cy="366" r="24" fill="none" stroke="${c.orange}" stroke-width="10"/><circle cx="584" cy="366" r="24" fill="none" stroke="${c.orange}" stroke-width="10"/>`, { accent: c.orange });
}

function dimensionsIssue() {
  return svg(900, 600, `${panel(145, 105, 610, 380)}
    <rect x="305" y="205" width="290" height="205" rx="18" fill="none" stroke="${c.violet}" stroke-width="17"/>
    <path d="M305 455 H595 M305 455 l26-18 M305 455 l26 18 M595 455 l-26-18 M595 455 l-26 18" stroke="${c.orange}" stroke-width="11" stroke-linecap="round"/>
    <path d="M252 205 V410 M252 205 l-18 26 M252 205 l18 26 M252 410 l-18-26 M252 410 l18-26" stroke="${c.green}" stroke-width="11" stroke-linecap="round"/>
    <circle cx="660" cy="215" r="34" fill="${c.red}" opacity="0.82"/><path d="M660 198 V222 M660 248 v2" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`);
}

function scaleIssue() {
  return svg(900, 600, `${panel(125, 110, 650, 365)}
    <rect x="235" y="250" width="145" height="100" rx="16" fill="${c.violet2}" opacity="0.72" stroke="${c.violet}" stroke-width="8"/>
    <rect x="500" y="205" width="260" height="190" rx="20" fill="none" stroke="${c.violet}" stroke-width="16"/>
    <path d="M420 300 H488" stroke="${c.orange}" stroke-width="17" stroke-linecap="round"/><path d="M472 270 l42 30 l-42 30" fill="none" stroke="${c.orange}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M220 405 H395 M505 440 H760" stroke="${c.violet2}" stroke-width="9" stroke-linecap="round" opacity="0.48"/>`);
}

function lineColourIssue() {
  return svg(900, 600, `${panel(120, 105, 660, 385)}
    <rect x="230" y="200" width="410" height="230" rx="22" fill="url(#wood)" opacity="0.7"/>
    <path d="M300 355 H570 V245 H300 Z" fill="none" stroke="${c.red}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M335 300 C385 248 485 248 535 300" fill="none" stroke="${c.blue}" stroke-width="13" stroke-linecap="round"/>
    <path d="M260 455 H635" stroke="${c.ink}" stroke-width="10" stroke-linecap="round" opacity="0.28"/>
    <circle cx="675" cy="240" r="20" fill="${c.red}"/><circle cx="675" cy="300" r="20" fill="${c.blue}"/><circle cx="675" cy="360" r="20" fill="${c.muted}"/>`, { accent: c.red });
}

function preSubmitAnalysisMap() {
  return svg(900, 600, `${panel(90, 80, 720, 440)}
    <rect x="170" y="165" width="275" height="285" rx="26" fill="#fff" stroke="#dfe5f2" stroke-width="5"/>
    <path d="M230 360 H385 V235 H240 V300" fill="none" stroke="${c.red}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="240" cy="300" r="24" fill="#fff" stroke="${c.orange}" stroke-width="10"/>
    <path d="M492 205 H662 M492 270 H620 M492 335 H690" stroke="${c.ink}" stroke-width="12" stroke-linecap="round" opacity="0.22"/>
    <rect x="555" y="185" width="125" height="95" rx="20" fill="#fff" stroke="#dfe5f2" stroke-width="5"/>
    <path d="M585 235 H655 M585 260 H635" stroke="${c.violet}" stroke-width="9" stroke-linecap="round"/>
    <rect x="520" y="330" width="165" height="94" rx="20" fill="#fff" stroke="#dfe5f2" stroke-width="5"/>
    <path d="M555 380 C588 344 648 344 672 382" fill="none" stroke="${c.orange}" stroke-width="12" stroke-linecap="round"/>
    <circle cx="190" cy="172" r="30" fill="${c.violet}"/><circle cx="450" cy="182" r="30" fill="${c.orange}"/><circle cx="705" cy="314" r="30" fill="${c.blue}"/><circle cx="420" cy="452" r="30" fill="${c.red}"/>
    <path d="M722 438 l28 30 l58-78" fill="none" stroke="${c.green}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`);
}

function submitCamPrepVisual() {
  return svg(900, 600, `${laptop(115, 145, 250, 185)}
    <path d="M410 295 H485" stroke="${c.violet}" stroke-width="19" stroke-linecap="round"/>
    <path d="M468 260 l48 35 l-48 35" fill="none" stroke="${c.violet}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="540" y="160" width="230" height="250" rx="30" fill="${c.ink}" opacity="0.88" filter="url(#shadow)"/>
    <rect x="585" y="210" width="140" height="64" rx="12" fill="#fff" opacity="0.92"/>
    <path d="M615 242 H695" stroke="${c.red}" stroke-width="11" stroke-linecap="round"/>
    <path d="M615 260 H668" stroke="${c.blue}" stroke-width="9" stroke-linecap="round"/>
    <path d="M600 330 C635 280 695 280 730 330 C690 305 642 305 600 330 Z" fill="none" stroke="${c.orange}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="598" cy="365" r="18" fill="${c.green}"/><circle cx="654" cy="365" r="18" fill="${c.orange}"/><circle cx="710" cy="365" r="18" fill="${c.blue}"/>`, { accent: c.violet });
}

function submitUploadCheckLaser() {
  return svg(900, 600, `${panel(120, 95, 660, 400)}
    <rect x="235" y="185" width="360" height="230" rx="24" fill="url(#wood)" opacity="0.72"/>
    <path d="M305 345 H540 V235 H315 V295" fill="none" stroke="${c.red}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="315" cy="295" r="22" fill="#fff" stroke="${c.orange}" stroke-width="9"/>
    <path d="M330 385 H560" stroke="${c.blue}" stroke-width="12" stroke-linecap="round"/>
    <rect x="625" y="205" width="96" height="148" rx="22" fill="#fff" stroke="#dfe5f2" stroke-width="6" filter="url(#shadow)"/>
    <path d="M650 278 l20 22 l44-58" fill="none" stroke="${c.green}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M258 455 H642" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.42"/>`, { accent: c.orange });
}

function submitUploadCheckPrint() {
  return svg(900, 600, `${printer(130, 105, 410, 330, true)}
    <path d="M610 190 l96 56 l-22 130 l-112 42 l-82-96 z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M610 190 L572 418 M706 246 L490 322 M684 376 L610 190" stroke="${c.blue}" stroke-width="8" opacity="0.65"/>
    <path d="M520 470 H728" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
    <rect x="640" y="130" width="118" height="80" rx="20" fill="#fff" stroke="#dfe5f2" stroke-width="6" filter="url(#shadow)"/>
    <path d="M670 170 l18 20 l40-52" fill="none" stroke="${c.green}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`, { accent: c.blue });
}

function statusJobPreviewLaser() {
  return svg(900, 600, `${panel(110, 90, 680, 420)}
    <rect x="210" y="180" width="380" height="235" rx="26" fill="url(#wood)" opacity="0.75"/>
    <path d="M290 335 H505 V235 H305 V285" fill="none" stroke="${c.red}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="305" cy="285" r="21" fill="#fff" stroke="${c.orange}" stroke-width="9"/>
    <path d="M300 382 H530" stroke="${c.blue}" stroke-width="10" stroke-linecap="round"/>
    <circle cx="650" cy="230" r="40" fill="${c.green}"/><path d="M630 230 l16 17 l35-47" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M620 335 H720 M620 380 H690" stroke="${c.violet}" stroke-width="13" stroke-linecap="round" opacity="0.6"/>`, { accent: c.green });
}

function statusJobPreviewPrint() {
  return svg(900, 600, `${panel(115, 95, 670, 410)}
    ${printer(170, 140, 310, 250, true)}
    <path d="M595 195 l94 54 l-20 122 l-106 40 l-80-92 z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M595 195 L563 411 M689 249 L583 319 M669 371 L595 195" stroke="${c.blue}" stroke-width="8" opacity="0.68"/>
    <circle cx="705" cy="175" r="39" fill="${c.green}"/><path d="M685 175 l16 18 l35-48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M535 455 H720" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.5"/>`, { accent: c.blue });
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
  return `${panel(72, 105, 250, 370)}
    <circle cx="125" cy="178" r="24" fill="${c.red}" opacity="0.8"/><path d="M164 178 H272" stroke="${c.red}" stroke-width="12" stroke-linecap="round" opacity="0.45"/>
    <circle cx="125" cy="258" r="24" fill="${c.orange}" opacity="0.85"/><path d="M164 258 H292" stroke="${c.orange}" stroke-width="12" stroke-linecap="round" opacity="0.5"/>
    <circle cx="125" cy="338" r="24" fill="${c.violet}" opacity="0.85"/><path d="M164 338 H252" stroke="${c.violet}" stroke-width="12" stroke-linecap="round" opacity="0.5"/>
    <path d="M110 415 H278" stroke="${c.green}" stroke-width="12" stroke-linecap="round" opacity="0.5"/>
    ${panel(382, 82, 335, 260)}
    <rect x="430" y="142" width="92" height="78" rx="18" fill="${c.violet2}" opacity="0.55"/>
    <rect x="550" y="142" width="92" height="78" rx="18" fill="${c.blue}" opacity="0.36"/>
    <rect x="430" y="240" width="92" height="62" rx="18" fill="${c.orange}" opacity="0.45"/>
    <rect x="550" y="240" width="92" height="62" rx="18" fill="${c.green}" opacity="0.38"/>
    <path d="M340 285 C380 210 438 205 486 236 S585 285 675 202" fill="none" stroke="${c.violet}" stroke-width="13" stroke-linecap="round"/>
    <path d="M324 288 H372 M716 225 H770" stroke="${c.violet}" stroke-width="16" stroke-linecap="round"/><path d="M754 195 l42 30 l-42 30" fill="none" stroke="${c.violet}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    ${panel(568, 385, 252, 116)}
    <path d="M615 445 l32 34 l72-88" fill="none" stroke="${c.green}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="760" cy="444" r="32" fill="${c.violet2}" opacity="0.55"/>
    ${bot(685, 112, 128, "point")}`;
}

function teacherReteachPlanBody() {
  return `${panel(85, 100, 305, 365)}
    <path d="M140 185 H330 M140 245 H300 M140 305 H340" stroke="${c.ink}" stroke-width="12" stroke-linecap="round" opacity="0.18"/>
    <circle cx="132" cy="185" r="18" fill="${c.violet}"/><circle cx="132" cy="245" r="18" fill="${c.orange}"/><circle cx="132" cy="305" r="18" fill="${c.green}"/>
    ${panel(450, 105, 315, 230)}
    <path d="M505 220 l46 48 l98-120" fill="none" stroke="${c.green}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="655" y="178" width="52" height="116" rx="15" fill="${c.violet2}" opacity="0.65"/>
    <path d="M395 280 H440 M760 335 H810" stroke="${c.violet}" stroke-width="16" stroke-linecap="round"/><path d="M794 305 l40 30 l-40 30" fill="none" stroke="${c.violet}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    ${panel(500, 390, 260, 92)}
    <circle cx="555" cy="436" r="24" fill="${c.blue}" opacity="0.5"/><circle cx="630" cy="436" r="24" fill="${c.orange}" opacity="0.62"/><circle cx="705" cy="436" r="24" fill="${c.green}" opacity="0.6"/>
    <path d="M158 430 C250 370 375 456 485 390" fill="none" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.72"/>`;
}

function teacherReflectionBody() {
  return `${panel(95, 116, 290, 330)}${panel(515, 116, 290, 330)}
    <path d="M155 245 H325 M155 315 H295 M155 380 H335" stroke="${c.ink}" stroke-width="12" stroke-linecap="round" opacity="0.15"/>
    <circle cx="185" cy="190" r="30" fill="${c.red}" opacity="0.5"/>
    <path d="M405 280 H495" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M480 250 l42 30 l-42 30" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M575 285 l40 44 l95-130" fill="none" stroke="${c.green}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M575 380 H740" stroke="${c.violet2}" stroke-width="12" stroke-linecap="round" opacity="0.56"/>
    <circle cx="750" cy="205" r="38" fill="${c.green}" opacity="0.28"/>`;
}

function statusFlow() {
  return svg(900, 600, `${panel(100, 160, 700, 270)}
    <circle cx="205" cy="295" r="46" fill="${c.blue}"/><circle cx="355" cy="295" r="46" fill="${c.orange}"/><circle cx="505" cy="295" r="46" fill="${c.violet}"/><circle cx="655" cy="295" r="46" fill="${c.green}"/>
    <path d="M252 295 H308 M402 295 H458 M552 295 H608" stroke="${c.ink}" stroke-width="12" stroke-linecap="round" opacity="0.35"/>`);
}

function studyFoundations() {
  return svg(900, 600, `${panel(95, 120, 190, 300)}${panel(355, 120, 190, 300)}${panel(615, 120, 190, 300)}
    <path d="M150 335 V215 C185 195 220 195 250 215 V335 C215 318 185 318 150 335 Z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M150 335 V215 C120 195 90 195 70 215 V335 C100 318 125 318 150 335 Z" fill="#eef3ff" stroke="${c.violet}" stroke-width="12" stroke-linejoin="round" transform="translate(52 0)"/>
    <path d="M410 285 l35 40 l78-98" fill="none" stroke="${c.green}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M680 345 V235 M632 285 l48-50 l48 50" fill="none" stroke="${c.orange}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M290 270 H340 M550 270 H600" stroke="${c.violet2}" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 30"/>
    <circle cx="190" cy="448" r="16" fill="${c.violet}"/><circle cx="450" cy="448" r="16" fill="${c.green}"/><circle cx="710" cy="448" r="16" fill="${c.orange}"/>`);
}

function laserPathway() {
  return svg(900, 600, `${laptop(80, 170, 275, 200)}<path d="M385 300 H455" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M440 270 l38 30 l-38 30" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>${laser(500, 140, 310, 245, true)}
    <path d="M155 455 H760" stroke="${c.violet2}" stroke-width="9" stroke-linecap="round" opacity="0.45"/>
    <circle cx="230" cy="455" r="25" fill="none" stroke="${c.orange}" stroke-width="10"/><circle cx="670" cy="455" r="25" fill="none" stroke="${c.orange}" stroke-width="10"/>`, { accent: c.orange });
}

function printPathway() {
  return svg(900, 600, `${printer(145, 95, 565, 400, true)}
    <path d="M355 405 l115-82 l128 82 l-128 92z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="13"/>
    <path d="M470 323 V495 M355 405 l115 55 l128-55" stroke="${c.violet}" stroke-width="9" opacity="0.58"/>
    <path d="M740 215 h58 v120 h-58zM740 350 h58" fill="none" stroke="${c.blue}" stroke-width="10" stroke-linecap="round"/>`);
}

function technicalDrawing() {
  return svg(900, 600, `${panel(120, 110, 640, 370)}
    <path d="M245 215 h210 v145 H245zM535 205 l115 65 l-115 65 l-115-65zM535 335 l115 65 l-115 65 l-115-65z" fill="none" stroke="${c.blue}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M245 405 H455 M245 440 H390 M600 205 V465 M210 180 H715" stroke="${c.violet2}" stroke-width="8" stroke-linecap="round" opacity="0.55"/>
    <path d="M190 475 C300 425 410 508 520 460 S680 430 735 470" fill="none" stroke="${c.violet}" stroke-width="10" stroke-linecap="round" opacity="0.45"/>`);
}

function cadFoundations() {
  return svg(900, 600, `${panel(120, 105, 650, 390)}
    <rect x="210" y="185" width="250" height="190" rx="24" fill="#f7f9ff" stroke="#dce4f2" stroke-width="7" filter="url(#shadow)"/>
    <path d="M260 315 H405 V235 H260 Z" fill="none" stroke="${c.violet}" stroke-width="12" stroke-linejoin="round"/>
    <circle cx="260" cy="315" r="15" fill="${c.blue}"/><circle cx="405" cy="315" r="15" fill="${c.blue}"/><circle cx="405" cy="235" r="15" fill="${c.blue}"/><circle cx="260" cy="235" r="15" fill="${c.blue}"/>
    <path d="M510 205 H695 M510 270 H650 M510 335 H715" stroke="${c.ink}" stroke-width="12" stroke-linecap="round" opacity="0.18"/>
    <path d="M520 430 C575 360 665 360 725 430" fill="none" stroke="${c.orange}" stroke-width="14" stroke-linecap="round"/>
    <circle cx="332" cy="275" r="45" fill="${c.orange}" opacity="0.2"/>`, { accent: c.blue });
}

function camFoundations() {
  return svg(900, 600, `${laptop(95, 150, 300, 220)}
    <path d="M425 300 H510" stroke="${c.violet}" stroke-width="18" stroke-linecap="round"/><path d="M494 270 l42 30 l-42 30" fill="none" stroke="${c.violet}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <g filter="url(#shadow)">
      <rect x="565" y="165" width="245" height="230" rx="30" fill="${c.ink}" opacity="0.9"/>
      <rect x="605" y="215" width="165" height="70" rx="15" fill="#fff" opacity="0.92"/>
      <path d="M630 250 H742" stroke="${c.red}" stroke-width="11" stroke-linecap="round"/>
      <path d="M630 270 H700" stroke="${c.blue}" stroke-width="9" stroke-linecap="round"/>
      <path d="M605 350 C640 310 728 310 765 350" fill="none" stroke="${c.orange}" stroke-width="13" stroke-linecap="round"/>
    </g>
    <circle cx="610" cy="430" r="18" fill="${c.green}"/><circle cx="685" cy="430" r="18" fill="${c.orange}"/><circle cx="760" cy="430" r="18" fill="${c.violet}"/>`, { accent: c.violet });
}

function fileFormatsExports() {
  return svg(900, 600, `${panel(130, 110, 640, 370)}
    <g filter="url(#shadow)">
      <rect x="190" y="170" width="120" height="155" rx="18" fill="#fff" stroke="#dfe5f2" stroke-width="5"/>
      <rect x="350" y="170" width="120" height="155" rx="18" fill="#fff" stroke="#dfe5f2" stroke-width="5"/>
      <rect x="510" y="170" width="120" height="155" rx="18" fill="#fff" stroke="#dfe5f2" stroke-width="5"/>
    </g>
    <path d="M220 225 H280 M220 260 H265 M380 225 H440 M380 260 H425 M540 225 H600 M540 260 H585" stroke="${c.violet}" stroke-width="10" stroke-linecap="round"/>
    <path d="M250 365 H650" stroke="${c.ink}" stroke-width="11" stroke-linecap="round" opacity="0.18"/>
    <path d="M662 246 H725" stroke="${c.orange}" stroke-width="16" stroke-linecap="round"/><path d="M710 216 l38 30 l-38 30" fill="none" stroke="${c.orange}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M205 425 H695" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.42"/>`, { accent: c.orange });
}

function machineConstraints() {
  return svg(900, 600, `${panel(125, 105, 650, 390)}
    <rect x="220" y="190" width="250" height="175" rx="24" fill="#fff" stroke="#dfe5f2" stroke-width="6" filter="url(#shadow)"/>
    <path d="M270 300 H420 V230 H270 Z" fill="none" stroke="${c.red}" stroke-width="13" stroke-linejoin="round"/>
    <path d="M540 200 H700 M540 260 H660 M540 320 H720" stroke="${c.ink}" stroke-width="12" stroke-linecap="round" opacity="0.18"/>
    <circle cx="545" cy="420" r="25" fill="${c.violet}"/><circle cx="625" cy="420" r="25" fill="${c.orange}"/><circle cx="705" cy="420" r="25" fill="${c.green}"/>
    <path d="M195 420 H455" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
    <path d="M315 395 V445 M215 395 V445" stroke="${c.orange}" stroke-width="10" stroke-linecap="round"/>`, { accent: c.green });
}

function orthographicDimensioning() {
  return svg(900, 600, `${panel(120, 100, 650, 390)}
    <rect x="190" y="175" width="170" height="130" rx="14" fill="#fff" stroke="${c.violet}" stroke-width="8"/>
    <rect x="430" y="175" width="170" height="130" rx="14" fill="#fff" stroke="${c.blue}" stroke-width="8"/>
    <rect x="190" y="355" width="410" height="75" rx="14" fill="#fff" stroke="${c.green}" stroke-width="8"/>
    <path d="M190 325 H360 M430 325 H600 M190 455 H600" stroke="${c.orange}" stroke-width="8" stroke-linecap="round"/>
    <path d="M190 325 l18-14 M190 325 l18 14 M360 325 l-18-14 M360 325 l-18 14 M430 325 l18-14 M430 325 l18 14 M600 325 l-18-14 M600 325 l-18 14" stroke="${c.orange}" stroke-width="7" stroke-linecap="round"/>
    <path d="M660 185 V430 M660 185 l-14 18 M660 185 l14 18 M660 430 l-14-18 M660 430 l14-18" stroke="${c.violet2}" stroke-width="8" stroke-linecap="round"/>`, { accent: c.blue });
}

function technicalRepresentation() {
  return svg(900, 600, `${panel(130, 105, 640, 390)}
    <path d="M230 215 H440 V350 H230 Z" fill="none" stroke="${c.violet}" stroke-width="10"/>
    <path d="M520 230 l120 70 l-120 70 l-120-70z" fill="none" stroke="${c.blue}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M220 415 H650 M470 185 V430" stroke="${c.violet2}" stroke-width="8" stroke-linecap="round" opacity="0.45"/>
    <path d="M675 220 H730 M675 285 H715 M675 350 H740" stroke="${c.ink}" stroke-width="10" stroke-linecap="round" opacity="0.18"/>
    <circle cx="230" cy="215" r="16" fill="${c.orange}"/><circle cx="440" cy="350" r="16" fill="${c.green}"/>`, { accent: c.violet });
}

function explodedNetViews() {
  return svg(900, 600, `${panel(120, 105, 650, 390)}
    <path d="M265 250 h110 v90 H265zM405 225 h110 v90 H405zM545 250 h110 v90 H545z" fill="#fff" stroke="${c.violet}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M375 295 H405 M515 295 H545" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" stroke-dasharray="3 22"/>
    <path d="M255 415 h80 v-65 h80 v65 h80 v-65 h80 v65 h80" fill="none" stroke="${c.orange}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M445 185 l45 28 l-45 28 l-45-28z" fill="${c.blue}" opacity="0.35" stroke="${c.blue}" stroke-width="7"/>`, { accent: c.orange });
}

function isometricVisualisation() {
  return svg(900, 600, `${panel(130, 105, 640, 390)}
    <path d="M430 175 l160 92 l-160 92 l-160-92z" fill="${c.violet2}" opacity="0.55" stroke="${c.violet}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M270 267 v130 l160 92 l160-92 V267 M430 359 v130" fill="none" stroke="${c.violet}" stroke-width="10" stroke-linejoin="round" opacity="0.8"/>
    <path d="M180 195 C260 130 350 150 430 175" fill="none" stroke="${c.orange}" stroke-width="10" stroke-linecap="round" opacity="0.55"/>
    <path d="M620 190 H720 M620 250 H690 M620 310 H735" stroke="${c.ink}" stroke-width="10" stroke-linecap="round" opacity="0.16"/>`, { accent: c.violet });
}

function materialThicknessTolerance() {
  return svg(900, 600, `${panel(120, 105, 650, 390)}
    <rect x="220" y="255" width="230" height="115" rx="18" fill="url(#wood)" opacity="0.8"/>
    <rect x="540" y="210" width="90" height="200" rx="18" fill="url(#wood)" opacity="0.82"/>
    <path d="M450 310 H535" stroke="${c.violet}" stroke-width="15" stroke-linecap="round"/>
    <path d="M505 255 V365" stroke="${c.red}" stroke-width="8" stroke-dasharray="12 12"/>
    <path d="M650 220 V405 M650 220 l-16 18 M650 220 l16 18 M650 405 l-16-18 M650 405 l16-18" stroke="${c.orange}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="275" cy="310" r="24" fill="none" stroke="${c.green}" stroke-width="10"/><circle cx="585" cy="310" r="24" fill="none" stroke="${c.green}" stroke-width="10"/>`, { accent: c.green });
}

function supportOrientationIssue() {
  return svg(900, 600, `${printer(135, 95, 390, 330, true)}
    <path d="M620 180 l100 58 l-22 130 l-115 42 l-84-98 z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M575 335 V435 M630 270 V435 M690 335 V435" stroke="${c.orange}" stroke-width="9" stroke-dasharray="10 12" stroke-linecap="round"/>
    <path d="M510 455 H742" stroke="${c.violet2}" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
    <path d="M725 160 l28 30 l58-78" fill="none" stroke="${c.green}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`, { accent: c.blue });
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
  "pathway-learn-check-submit.svg": studyFoundations(),
  "pathway-laser-cut-basics.svg": laserPathway(),
  "pathway-3d-print-basics.svg": printPathway(),
  "pathway-technical-drawing.svg": technicalDrawing(),
  "concept-cad-foundations.svg": cadFoundations(),
  "concept-cam-foundations.svg": camFoundations(),
  "concept-file-formats-exports.svg": fileFormatsExports(),
  "concept-machine-constraints.svg": machineConstraints(),
  "concept-orthographic-dimensioning.svg": orthographicDimensioning(),
  "concept-technical-representation.svg": technicalRepresentation(),
  "concept-exploded-net-views.svg": explodedNetViews(),
  "concept-isometric-visualisation.svg": isometricVisualisation(),
  "concept-material-thickness-tolerance.svg": materialThicknessTolerance(),
  "lesson-cad-cam-foundations.svg": cadCam(),
  "lesson-vector-raster.svg": vectorRaster(),
  "lesson-line-colour-rules.svg": lineColour(),
  "lesson-tolerance-kerf.svg": toleranceKerf(),
  "lesson-3d-print-basics.svg": printPathway(),
  "issue-open-path-preview.svg": openPath(),
  "issue-raster-image-preview.svg": rasterIssue(),
  "issue-text-not-outlined-preview.svg": textOutlineIssue(),
  "issue-line-colour-preview.svg": lineColourIssue(),
  "issue-duplicate-lines-preview.svg": duplicateLines(),
  "issue-missing-dimensions-preview.svg": dimensionsIssue(),
  "issue-scale-unclear-preview.svg": scaleIssue(),
  "issue-support-orientation-preview.svg": supportOrientationIssue(),
  "analysis-detected-possible-manual.svg": preSubmitAnalysisMap(),
  "sample-svg-analysis-visual.svg": openPath(),
  "sample-stl-analysis-visual.svg": svg(900, 600, `${printer(150, 90, 420, 350, true)}<path d="M610 185 l95 55 l-22 130 l-110 40 l-82-92 z" fill="${c.violet2}" stroke="${c.violet}" stroke-width="12"/><path d="M610 185 L573 410 M705 240 L491 318 M683 370 L610 185" stroke="${c.red}" stroke-width="8" opacity="0.7"/>`),
  "submit-step3-cam-prep.svg": submitCamPrepVisual(),
  "submit-step3-upload-check-laser.svg": submitUploadCheckLaser(),
  "submit-step3-upload-check-print.svg": submitUploadCheckPrint(),
  "status-job-preview-laser.svg": statusJobPreviewLaser(),
  "status-job-preview-print.svg": statusJobPreviewPrint(),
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
  "teacher-reteach-plan-visual.svg": svg(900, 600, teacherReteachPlanBody()),
  "teacher-reflection-evidence-visual.svg": svg(900, 600, teacherReflectionBody()),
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
