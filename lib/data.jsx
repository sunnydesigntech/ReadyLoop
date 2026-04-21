// Shared demo data for the prototype.
// All state lives in a global store so Tweaks and role-switching work across screens.

const MACHINES = {
  laser_gcc_spirit: {
    id: "laser_gcc_spirit",
    name: "GCC LaserPro Spirit LS Pro",
    kind: "Laser cutter",
    process: "CO₂ laser, vector",
    bed: "740 × 460 mm",
    files: [".af", ".afdesign", ".svg", ".dxf"],
    tip: "Trace everything as a vector path. Raster images will be ignored.",
  },
  laser_gcc_mercury: {
    id: "laser_gcc_mercury",
    name: "GCC LaserPro Mercury III",
    kind: "Laser cutter",
    process: "CO₂ laser, vector",
    bed: "635 × 457 mm",
    files: [".af", ".afdesign", ".svg", ".dxf"],
    tip: "Older bed — slightly smaller than the Spirit. Keep 5mm margin from edges.",
  },
  printer_k2: {
    id: "printer_k2",
    name: "Creality K2 Plus",
    kind: "3D printer",
    process: "FDM, PLA/PETG",
    bed: "350 × 350 × 350 mm",
    files: [".stl", ".3mf", "+ dimension screenshot"],
    tip: "Hollow where you can. Walls under 0.8 mm will fail; overhangs above 45° need supports.",
  },
  printer_guider: {
    id: "printer_guider",
    name: "Flashforge Guider IIs",
    kind: "3D printer",
    process: "FDM, PLA",
    bed: "280 × 250 × 300 mm",
    files: [".stl", ".3mf", "+ dimension screenshot"],
    tip: "Best for detailed small parts. Slower but reliable.",
  },
};

// Year-group curriculum rules (tighter than machine maxima; these are teaching choices)
const YEAR_RULES = {
  Y6: { laser_max: "10 × 10 cm", print_max: "10 × 10 × 10 cm", files_ok: [".svg"], note: "Introduction: simple shapes only." },
  Y7: { laser_max: "15 × 15 cm", print_max: "15 × 15 × 15 cm", files_ok: [".svg", ".stl"], note: "Single material, single piece." },
  Y8: { laser_max: "20 × 20 cm", print_max: "20 × 20 × 20 cm", files_ok: [".svg", ".dxf", ".stl"], note: "Intro to parametric thinking." },
  Y9: { laser_max: "25 × 25 cm", print_max: "25 × 25 × 25 cm", files_ok: [".svg", ".dxf", ".stl", ".3mf"], note: "Multi-part projects allowed." },
  Y10: { laser_max: "30 × 30 cm", print_max: "30 × 30 × 30 cm", files_ok: [".af", ".afdesign", ".svg", ".dxf", ".stl", ".3mf"], note: "Full workshop access." },
  Y11: { laser_max: "40 × 30 cm", print_max: "30 × 30 × 30 cm", files_ok: [".af", ".afdesign", ".svg", ".dxf", ".stl", ".3mf"], note: "Coursework priority in Term 2." },
  Y12: { laser_max: "60 × 40 cm", print_max: "35 × 35 × 35 cm", files_ok: [".af", ".afdesign", ".svg", ".dxf", ".stl", ".3mf"], note: "Unrestricted within machine limits." },
};

// ──────────────────────────────────────────────────────────────────
// Issue codes: structured, technician-authored. Fix checklists are
// TEMPLATED (not AI-generated) so there's nothing to hallucinate.
// AI's job is to paraphrase the `body` field into beginner language
// and provide the `aiContext` — it never authors the fix steps.
// ──────────────────────────────────────────────────────────────────
const ISSUE_CODES = {
  LC_PIXEL_LAYER_FOUND: {
    code: "LC_PIXEL_LAYER_FOUND",
    severity: "hard",         // blocks cutting entirely
    title: "File contains a raster (pixel) layer",
    short: "The laser only follows vector paths. Pixel images get ignored or engraved unpredictably.",
    // technician body — existing content from the old system, dry and accurate
    body:
      "Embedded raster detected on Layer 'imported' (PNG, 640×480 px). Laser cutters trace vector paths; rasters cannot be cut and may trigger unintended engraving depending on bed settings.",
    // AI paraphrase — what it adds over `body`
    aiContext:
      "I spotted a pixel image sitting inside your file on a layer called 'imported'. Pixels can't be cut because the laser follows lines, not dots. You'll need to redraw that part as outlines, or trace it.",
    fix: [
      "Open the file in Affinity Designer.",
      "Select the layer called 'imported' and hide it (toggle the eye).",
      "If you need the outline of that image, use Layer → Trace to convert it to curves.",
      "Delete the original raster layer when you're done.",
      "Check the Layers panel — every visible item should say 'Curves' or 'Group of Curves'.",
    ],
    learnLink: "Vector vs raster for laser cutting",
  },
  LC_NOT_VECTOR_ONLY: {
    code: "LC_NOT_VECTOR_ONLY",
    severity: "hard",
    title: "Mixed vector + embedded image",
    short: "Most of your file is vector, but 2 elements are still embedded images.",
    body:
      "File contains 2 linked/embedded bitmap fills within otherwise valid vector geometry. Elements: <logo_png>, <texture_fill>. Flatten or remove before cutting.",
    aiContext:
      "The outline is fine — but the logo and the wood-texture fill are still pixel images. The laser will just skip them. Decide whether each one should be cut, engraved, or removed entirely.",
    fix: [
      "Open Affinity and locate the elements: 'logo_png' and 'texture_fill'.",
      "For each one, decide: cut outline? engrave? or remove?",
      "Cut → trace to curves, then set stroke to 0.01 mm red.",
      "Engrave → flatten to greyscale raster on a dedicated engrave layer.",
      "Remove → delete the element.",
      "Re-export.",
    ],
    learnLink: "Cut, engrave, or remove: the 3 laser options",
  },
  LC_KERF_NOT_ACCOUNTED: {
    code: "LC_KERF_NOT_ACCOUNTED",
    severity: "soft",
    title: "Interlocking joints don't account for kerf",
    short: "The laser beam removes material — joints cut to exact size will fall apart.",
    body:
      "File appears to contain finger-joint or slot geometry (detected at edges). No kerf compensation detected; slots measured at nominal 3.00 mm. Recommended slot width for 3mm ply on GCC Spirit: 2.85 mm (0.15 mm kerf).",
    aiContext:
      "You've drawn nice finger joints — but they're drawn at exactly 3 mm, which is the thickness of the material. The laser itself burns away about 0.15 mm as it cuts, so a 3 mm slot ends up as 3.15 mm, and the pieces will be loose. You need to undersize the slots on purpose.",
    fix: [
      "Decide slot width: material thickness − kerf. For 3mm ply here, aim for 2.85 mm.",
      "In Affinity, select all slot edges and use Transform to resize by −0.15 mm.",
      "Alternatively, use the 'Contour Tool' and inset slot paths by 0.075 mm on each side.",
      "Test-cut a single joint first before cutting the full piece (ask the technician about offcuts).",
    ],
    learnLink: "Kerf, and why your joints keep falling apart",
  },
  LC_SIZE_OVER_YEAR_LIMIT: {
    code: "LC_SIZE_OVER_YEAR_LIMIT",
    severity: "soft",
    title: "Design exceeds your year group's size limit",
    short: "You're Y9 — the laser cap for your year is 25 × 25 cm. Your file is 312 × 280 mm.",
    body:
      "Bounding box of combined cut paths: 312 × 280 mm. Year-group limit (Y9 laser): 250 × 250 mm. Machine bed (Spirit LS Pro): 740 × 460 mm — this is a curriculum cap, not a hardware cap.",
    aiContext:
      "Your piece is larger than the Y9 limit — but I want you to notice that the machine itself could cut this. The limit exists so Y9 projects finish in a lesson and don't burn through a whole sheet. Y10 unlocks larger pieces. If you genuinely need the larger size for a real reason, there's a Special Request route.",
    fix: [
      "Scale your design so it fits inside 250 × 250 mm.",
      "Verify with the Measure tool — both axes ≤ 250 mm.",
      "If scaling ruins the design, split it into 2 tiles that fit the limit and glue after cutting.",
      "If it really needs to be one larger piece, submit a Special Request with your teacher's email.",
    ],
    learnLink: "Why year-group caps exist",
  },
  LC_FILENAME_UNCLEAR: {
    code: "LC_FILENAME_UNCLEAR",
    severity: "advisory",    // doesn't block — just asks for a rename
    title: "Filename isn't self-describing",
    short: "'Untitled_v2_FINAL (1).af' makes it hard to find your work after cutting.",
    body:
      "Filename does not follow convention: `LASTNAME_project_material-mm.af`. Expected pattern for your submission: `IQBAL_celticknot_ply-3.af`. Non-blocking advisory.",
    aiContext:
      "This one won't stop the cut. But in the workshop, we queue 40+ files a week — if yours is called 'Untitled_v2_FINAL (1)', it can get misplaced, especially after cutting when we're matching pieces back to students. A proper filename is a 10-second fix that saves a 20-minute hunt later.",
    fix: [
      "Rename the file: LASTNAME_projectname_material-mm.af",
      "Example for you: IQBAL_celticknot_ply-3.af",
      "Keep it short, all lowercase, use underscores not spaces.",
      "Upload the renamed file (no need to change any contents).",
    ],
    learnLink: "The workshop naming convention",
  },
  P3_NON_MANIFOLD: {
    code: "P3_NON_MANIFOLD",
    severity: "hard",
    title: "Model is non-manifold",
    short: "The mesh has holes or self-intersections. The slicer can't tell what's 'inside'.",
    body:
      "Mesh analysis: 14 non-manifold edges, 2 flipped-normal faces, 1 hole (26 edge boundary). Slicer will produce unpredictable infill and may fail mid-print.",
    aiContext:
      "Imagine your 3D model should be like a perfectly sealed envelope — completely closed, with an inside and an outside. Yours has some torn spots: 14 edges where the faces don't quite meet, and a small hole. The printer slices the model by asking 'is this point inside or outside?' at every layer — and it can't answer that if the envelope is torn. This is the most common cause of 3D print failures.",
    fix: [
      "Open your model in your CAD tool (Fusion 360 / Tinkercad / Blender).",
      "Run the built-in mesh repair (Fusion: Mesh → Repair; Blender: Mesh → Clean Up → Merge by Distance).",
      "Specifically fix: 14 non-manifold edges, 1 hole in the surface.",
      "Re-export STL and verify in a free tool like 3D Builder — it'll report 'Mesh is printable'.",
      "If repair fails, the model may need to be rebuilt — book a Drop-in clinic with the technician.",
    ],
    learnLink: "What 'non-manifold' actually means",
  },
  P3_MISSING_DIMENSIONS: {
    code: "P3_MISSING_DIMENSIONS",
    severity: "soft",
    title: "Missing dimension screenshot",
    short: "3D prints need a screenshot showing X / Y / Z so we know the intended scale.",
    body:
      "Submission missing the required dimension screenshot. STL files have no intrinsic unit; ambiguity between mm/in causes scale errors ~3% of submissions.",
    aiContext:
      "An STL file is just a list of triangles in space — it has no idea whether '47' means millimetres or inches. Your modelling app knows, but once it's exported, that's lost. The screenshot is how we prove what scale you meant.",
    fix: [
      "Open your model in your modelling app.",
      "Switch on Show Dimensions (Fusion: 'N', Tinkercad: ruler tool).",
      "Screenshot the view showing X, Y and Z measurements clearly.",
      "Upload the screenshot (PNG or JPG) alongside your STL.",
    ],
    learnLink: "Taking a dimension screenshot",
  },
};

const DEMO_JOBS = [
  {
    id: "J-2043",
    student: "Maya Iqbal",
    year: "Y9",
    class: "9D-DT",
    title: "Celtic knot wall piece",
    machine: "laser_gcc_spirit",
    material: "3mm Birch ply",
    submitted: "Mon 13 Apr, 09:14",
    state: "needs_fix",
    reviewer: "Mr Okafor",
    issues: ["LC_PIXEL_LAYER_FOUND", "LC_SIZE_OVER_YEAR_LIMIT", "LC_KERF_NOT_ACCOUNTED", "LC_FILENAME_UNCLEAR"],
    note:
      "Your knot has the right idea but a few things need fixing before it can be cut.",
    dueBack: "Wed 15 Apr",
  },
  {
    id: "J-2041",
    student: "Maya Iqbal",
    year: "Y9",
    class: "9D-DT",
    title: "Nameplate prototype",
    machine: "laser_gcc_mercury",
    material: "3mm MDF",
    submitted: "Thu 09 Apr, 14:02",
    state: "completed",
    reviewer: "Mr Okafor",
    issues: [],
    note: "",
    dueBack: "—",
  },
  {
    id: "J-2047",
    student: "Maya Iqbal",
    year: "Y9",
    class: "9D-DT",
    title: "Gear train test piece",
    machine: "printer_k2",
    material: "PLA, grey",
    submitted: "Tue 14 Apr, 11:47",
    state: "in_queue",
    reviewer: "Ms Tan",
    issues: [],
    note: "",
    dueBack: "—",
    queuePos: 4,
    queueTotal: 11,
  },
  {
    id: "J-2054",
    student: "Maya Iqbal",
    year: "Y9",
    class: "9D-DT",
    title: "Desk organiser front panel",
    machine: "laser_gcc_spirit",
    material: "3mm Birch ply",
    submitted: "Fri 18 Apr, 10:06",
    state: "submitted",
    reviewer: "—",
    issues: [],
    note: "Fresh submission for the showcase walkthrough.",
  },
  {
    id: "J-2049",
    student: "Jordan Mwangi",
    year: "Y10",
    class: "10A-DT",
    title: "Speaker grille",
    machine: "laser_gcc_spirit",
    material: "3mm Acrylic black",
    submitted: "Wed 15 Apr, 08:31",
    state: "submitted",
    reviewer: "—",
    issues: [],
  },
  {
    id: "J-2050",
    student: "Priya Shah",
    year: "Y11",
    class: "11B-DT",
    title: "Coursework chassis",
    machine: "printer_guider",
    material: "PLA, white",
    submitted: "Wed 15 Apr, 08:45",
    state: "submitted",
    reviewer: "—",
    issues: [],
  },
  {
    id: "J-2048",
    student: "Theo Lind",
    year: "Y12",
    class: "12-DT",
    title: "Exhibition sign",
    machine: "laser_gcc_spirit",
    material: "6mm Ply",
    submitted: "Tue 14 Apr, 16:02",
    state: "in_production",
    reviewer: "Ms Tan",
    issues: [],
    note: "",
    progress: 0.6,
  },
  {
    id: "J-2044",
    student: "Alia Chen",
    year: "Y9",
    class: "9D-DT",
    title: "Jewellery pendant",
    machine: "printer_k2",
    material: "PLA, silver",
    submitted: "Mon 13 Apr, 10:12",
    state: "approved",
    reviewer: "Ms Tan",
    issues: [],
  },
  {
    id: "J-2042",
    student: "Noah Park",
    year: "Y9",
    class: "9D-DT",
    title: "Phone stand prototype",
    machine: "printer_guider",
    material: "PLA, white",
    submitted: "Thu 09 Apr, 13:58",
    state: "needs_fix",
    reviewer: "Mr Okafor",
    issues: ["P3_NON_MANIFOLD", "P3_MISSING_DIMENSIONS"],
    note: "Repair the mesh first, then re-upload with a dimension screenshot.",
  },
  // ── Extra seed rows for judge-view breadth ──────────────────────
  {
    id: "J-2051",
    student: "Luca Ferreira",
    year: "Y6",
    class: "6A-DT",
    title: "Butterfly bookmark",
    machine: "laser_gcc_mercury",
    material: "3mm MDF",
    submitted: "Thu 17 Apr, 13:15",
    state: "completed",
    reviewer: "Mr Okafor",
    issues: [],
    note: "",
    dueBack: "—",
  },
  {
    id: "J-2052",
    student: "Soren Andersen",
    year: "Y11",
    class: "11B-DT",
    title: "Robotics competition mount",
    pathway: "special",
    machine: "printer_k2",
    material: "PETG, black",
    submitted: "Fri 18 Apr, 08:55",
    state: "approved",
    reviewer: "Ms Tan",
    issues: [],
    note: "Robotics team competition 24 Apr — prioritise queue.",
    sponsor: "ms.tan@vsa.edu",
  },
  {
    id: "J-2053",
    student: "Hannah Kovacs",
    year: "Y8",
    class: "8C-DT",
    title: "Decorative panel (SVG export)",
    machine: "laser_gcc_spirit",
    material: "3mm Birch ply",
    submitted: "Mon 14 Apr, 11:30",
    state: "rejected",
    reviewer: "Mr Okafor",
    issues: ["LC_PIXEL_LAYER_FOUND", "LC_NOT_VECTOR_ONLY"],
    note: "File was a JPEG exported as SVG — all pixels, no vector paths. Student asked to start fresh in Affinity Designer.",
    dueBack: "—",
  },
];

const STATE_META = {
  submitted:     { label: "Submitted",     cls: "submitted",   owner: "Technician" },
  needs_fix:     { label: "Needs fix",     cls: "needs-fix",   owner: "You" },
  approved:      { label: "Approved",      cls: "approved",    owner: "Technician" },
  in_queue:      { label: "In queue",      cls: "in-queue",    owner: "Technician" },
  in_production: { label: "In production", cls: "in-prod",     owner: "Technician" },
  completed:     { label: "Completed",     cls: "completed",   owner: "—" },
  rejected:      { label: "Rejected",      cls: "rejected",    owner: "—" },
};

const STATE_ORDER = ["submitted", "needs_fix", "approved", "in_queue", "in_production", "completed"];

Object.assign(window, {
  MACHINES, YEAR_RULES, ISSUE_CODES, DEMO_JOBS, STATE_META, STATE_ORDER,
});
