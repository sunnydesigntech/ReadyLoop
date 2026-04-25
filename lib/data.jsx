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
  LC_OPEN_PATHS: {
    code: "LC_OPEN_PATHS",
    severity: "hard",
    title: "Outer profile contains open paths",
    short: "At least one cut path is not closed, so the laser cannot resolve a complete shape.",
    body:
      "Node inspection found 3 open endpoints on the outer profile and 1 disconnected interior cut path. The file may preview correctly on screen, but the laser software will not treat those segments as a closed shape.",
    aiContext:
      "One of the easiest mistakes to miss is an open path. The line looks finished on screen, but the start and end points are not actually connected. For the laser, that means the shape is incomplete, so the cut can stop early or behave unpredictably.",
    fix: [
      "Open the Node tool and zoom into the outer profile.",
      "Select each loose endpoint and join it to the matching node.",
      "Use Layer → Geometry → Close Curve where appropriate.",
      "Run a final scan around the outline to confirm there are no gaps.",
      "Export again and resubmit the corrected vector file.",
    ],
    learnLink: "Closing paths before laser cutting",
  },
  LC_TEXT_NOT_CURVES: {
    code: "LC_TEXT_NOT_CURVES",
    severity: "soft",
    title: "Text has not been converted to curves",
    short: "Live text depends on font files being installed on the workshop machine.",
    body:
      "Typography remains editable text in the submitted file. If the workshop machine does not have the same font installed, letterforms can reflow or substitute incorrectly.",
    aiContext:
      "Live text is convenient while you are designing, but the workshop machine may not have the same font. Converting the text to curves locks the shapes so the letters will look exactly the way you intended.",
    fix: [
      "Select all text objects in the file.",
      "Use Layer → Convert to Curves.",
      "Ungroup if necessary so each letter is now vector geometry.",
      "Check spacing one more time after conversion.",
      "Save the converted file and re-upload it.",
    ],
    learnLink: "Converting text to curves",
  },
  LC_DUPLICATE_LINES: {
    code: "LC_DUPLICATE_LINES",
    severity: "soft",
    title: "Duplicate lines will double-cut the material",
    short: "Two identical paths are sitting on top of each other in the same place.",
    body:
      "The file contains overlapping duplicate vector paths on 6 edges. The laser will cut those edges twice, increasing burn, widening kerf, and darkening the finish.",
    aiContext:
      "This is a very normal cleanup issue. You probably copied or mirrored part of the file and ended up with two lines in the same place. The machine does not know one is a duplicate — it just cuts both, which burns the edge more than intended.",
    fix: [
      "Select the affected geometry and move it slightly to check for duplicates.",
      "Delete the extra overlapping path so each cut edge exists only once.",
      "Join any remaining segments cleanly after cleanup.",
      "Preview the file at high zoom to confirm single outlines only.",
    ],
    learnLink: "Why duplicate cut lines matter",
  },
  P3_THIN_WALLS: {
    code: "P3_THIN_WALLS",
    severity: "soft",
    title: "Walls are too thin for reliable printing",
    short: "Some sections are below the workshop's safe print thickness.",
    body:
      "Model inspection found wall sections between 0.55 mm and 0.72 mm. Those regions are likely to print weakly, curl, or fail during support removal.",
    aiContext:
      "The printer can technically attempt very thin sections, but they come out fragile and often fail when the part is removed from the bed. This is not about appearance — it is about whether the part survives real handling.",
    fix: [
      "Open the CAD model and inspect the thin ribs or shell sections.",
      "Increase structural walls to at least 1.2 mm.",
      "If a feature is decorative only, keep it above 0.8 mm.",
      "Re-export the STL after thickening the weak sections.",
      "Capture a fresh dimension screenshot if the overall size changed.",
    ],
    learnLink: "Minimum wall thickness for classroom 3D printing",
  },
  P3_EXCEEDS_SIZE: {
    code: "P3_EXCEEDS_SIZE",
    severity: "soft",
    title: "Model exceeds the approved print size",
    short: "The part is printable in theory, but outside the allowed workflow limit.",
    body:
      "Bounding box of STL exceeds the approved print envelope for this year/pathway. This is a workflow cap rather than a hard machine maximum.",
    aiContext:
      "Your model is bigger than the allowed submission size. That does not always mean the printer is physically too small. It means the job would take more material and machine time than this pathway is designed to allow.",
    fix: [
      "Scale the model down until it fits within the year-group print cap.",
      "If scaling breaks the design, split the part into two printable pieces.",
      "If the larger size is educationally justified, move it to the Special Request pathway with teacher backing.",
    ],
    learnLink: "When a 3D print needs the Special Request pathway",
  },
  GENERAL_INCOMPLETE: {
    code: "GENERAL_INCOMPLETE",
    severity: "soft",
    title: "Submission pack is incomplete",
    short: "The form and files do not yet give staff everything needed to review the job.",
    body:
      "One or more required submission elements are missing: machine detail, file evidence, supporting screenshot, or teacher sponsorship metadata.",
    aiContext:
      "The workshop can only review what it can actually see. If key fields or supporting files are missing, the job gets stuck before the real design feedback can even begin.",
    fix: [
      "Re-open the form and check every required field.",
      "Upload the working design file, not just a screenshot.",
      "Add any missing supporting evidence such as dimensions or teacher email.",
      "Review the pathway guidance and resubmit once the pack is complete.",
    ],
    learnLink: "What a complete submission pack looks like",
  },
};

const LEARNING_DIMENSIONS = {
  cad_cam_understanding: {
    label: "CAD/CAM understanding",
    body: "How design intent becomes machine-ready geometry.",
  },
  machine_literacy: {
    label: "Machine literacy",
    body: "How laser and 3D print constraints shape what can be fabricated.",
  },
  file_readiness: {
    label: "File readiness",
    body: "Whether another person could review and manufacture the file safely.",
  },
  revision_skill: {
    label: "Revision skill",
    body: "How feedback turns into a stronger next version.",
  },
  fabrication_vocabulary: {
    label: "Fabrication vocabulary",
    body: "The DT terms you can use to explain process, geometry, and feedback.",
  },
  submission_readiness: {
    label: "Submission readiness",
    body: "Whether the file, evidence, and workflow pathway are ready for review.",
  },
  self_correction_habits: {
    label: "Self-correction habits",
    body: "How often you catch issues before the workshop has to return the file.",
  },
};

const ISSUE_FAMILY_META = {
  laser_file_logic: {
    title: "Laser file logic",
    whyItMatters: "Laser cutters follow clean vector geometry, not screenshots, broken paths, or font-dependent objects. A file can look right on screen and still fail in production.",
    dtTerms: ["vector", "raster", "curves", "nodes", "stroke", "artboard"],
    machineContext: { family: "laser", label: "Laser cutter workflow", process: "CO2 vector cutting" },
    defaultLearningLevel: "beginner",
    nextStudyStep: "Walk through one laser file from layers panel to export, checking that every visible cut path is a clean vector object.",
    ibAlignmentTag: "design_communication",
    progressDimensions: ["cad_cam_understanding", "machine_literacy", "file_readiness", "fabrication_vocabulary"],
  },
  laser_fit_tolerance: {
    title: "Laser fit and tolerance",
    whyItMatters: "Laser joints only work when kerf, material thickness, and slot sizing are designed deliberately. Screen-perfect geometry is not enough.",
    dtTerms: ["kerf", "tolerance", "slot width", "material thickness", "press fit"],
    machineContext: { family: "laser", label: "Laser cutter workflow", process: "CO2 cutting with material loss" },
    defaultLearningLevel: "intermediate",
    nextStudyStep: "Measure one joint and calculate the difference between material thickness and final slot width before the next test cut.",
    ibAlignmentTag: "iteration_and_testing",
    progressDimensions: ["cad_cam_understanding", "machine_literacy", "revision_skill", "self_correction_habits"],
  },
  workflow_constraints: {
    title: "Workflow constraints and pathway choices",
    whyItMatters: "School workflow caps shape how projects get made, even when the machine could physically do more. Students need to understand pathway, scale, and timing constraints honestly.",
    dtTerms: ["scale", "bed size", "workflow cap", "pathway", "special request"],
    machineContext: { family: "workflow", label: "Submission pathway", process: "Curriculum, scheduling, and machine-time limits" },
    defaultLearningLevel: "beginner",
    nextStudyStep: "Compare the project size with the year-group cap and decide whether to resize, split, or justify a different pathway.",
    ibAlignmentTag: "constraints_and_specification",
    progressDimensions: ["machine_literacy", "submission_readiness", "cad_cam_understanding"],
  },
  workflow_hygiene: {
    title: "Workshop file hygiene",
    whyItMatters: "Clear filenames and traceable submission habits stop jobs getting lost once many files are moving through the workshop.",
    dtTerms: ["filename", "version", "traceability", "material tag"],
    machineContext: { family: "workflow", label: "Workshop operations", process: "Queue handling and file traceability" },
    defaultLearningLevel: "beginner",
    nextStudyStep: "Use the naming convention and a clear version habit before the next upload so the workshop can trace the file immediately.",
    ibAlignmentTag: "design_communication",
    progressDimensions: ["file_readiness", "submission_readiness", "self_correction_habits"],
  },
  print_geometry: {
    title: "Printable 3D geometry",
    whyItMatters: "A 3D model has to survive slicing, support removal, and real handling. Mesh closure, wall thickness, and geometry quality all matter before printing starts.",
    dtTerms: ["mesh", "manifold", "normals", "wall thickness", "support", "slicer"],
    machineContext: { family: "print", label: "3D printing workflow", process: "FDM slicing and layer-based fabrication" },
    defaultLearningLevel: "intermediate",
    nextStudyStep: "Inspect the model in the CAD or mesh tool, then verify that the slicer sees a closed, printable volume before resubmitting.",
    ibAlignmentTag: "technical_modelling",
    progressDimensions: ["cad_cam_understanding", "machine_literacy", "file_readiness", "fabrication_vocabulary"],
  },
  print_scale_proof: {
    title: "3D print scale proof",
    whyItMatters: "A print file needs clear dimension evidence so the workshop knows the intended size before committing material and machine time.",
    dtTerms: ["dimensions", "units", "scale", "X/Y/Z", "screenshot"],
    machineContext: { family: "print", label: "3D printing workflow", process: "Scale verification before slicing" },
    defaultLearningLevel: "beginner",
    nextStudyStep: "Capture one screenshot that clearly shows X, Y, and Z measurements beside the model before uploading again.",
    ibAlignmentTag: "design_communication",
    progressDimensions: ["file_readiness", "submission_readiness", "fabrication_vocabulary"],
  },
  submission_pack: {
    title: "Complete submission evidence",
    whyItMatters: "The workshop can only review what the submission pack actually shows. Missing evidence hides the real design question and slows down everyone.",
    dtTerms: ["pathway", "evidence", "supporting file", "dimension proof", "sponsor"],
    machineContext: { family: "workflow", label: "Submission workflow", process: "Review readiness and evidence checking" },
    defaultLearningLevel: "beginner",
    nextStudyStep: "Use the form like a pre-flight checklist: machine, file, screenshot, and pathway evidence all need to be visible together.",
    ibAlignmentTag: "design_communication",
    progressDimensions: ["submission_readiness", "revision_skill", "self_correction_habits"],
  },
};

const ISSUE_LEARNING_OVERRIDES = {
  LC_PIXEL_LAYER_FOUND: {
    conceptTitle: "Vector vs raster",
    dtTerms: ["vector", "raster", "trace"],
    nextStudyStep: "Trace one imported image into clean curves, then compare the layers panel before and after so you can see the difference clearly.",
    relatedChecks: [
      "Every visible element is a curve, not a screenshot or placed image",
      "The layers panel no longer shows imported pixel artwork",
      "The laser preview only shows cuttable or engravable geometry",
    ],
  },
  LC_NOT_VECTOR_ONLY: {
    conceptTitle: "Cut, engrave, or remove",
    dtTerms: ["vector", "engrave", "bitmap fill"],
    nextStudyStep: "Decide for each visual element whether it belongs as a cut path, an engrave, or something that should stay out of the fabrication file entirely.",
    relatedChecks: [
      "Each mixed-media element has been removed, traced, or moved to the right engrave layer",
      "No decorative bitmap content remains on cut layers",
      "The final export reflects only the geometry the machine should interpret",
    ],
  },
  LC_KERF_NOT_ACCOUNTED: {
    conceptTitle: "Kerf compensation",
    dtTerms: ["kerf", "tolerance", "slot width", "test cut"],
    nextStudyStep: "Measure a sample joint, compare it with material thickness, and adjust slot geometry before scaling up to the full assembly.",
    relatedChecks: [
      "Slots have been reduced below nominal material thickness",
      "A test-fit plan exists before the full sheet is cut",
      "Joint geometry matches the actual material and machine kerf",
    ],
    ibAlignmentTag: "iteration_and_testing",
  },
  LC_SIZE_OVER_YEAR_LIMIT: {
    conceptTitle: "Curriculum size caps",
    dtTerms: ["scale", "workflow cap", "special request"],
    nextStudyStep: "Explain whether the design should be scaled, tiled, or justified through a different pathway before you try to submit it again.",
    relatedChecks: [
      "The design now fits the year-group size cap or has a justified alternate pathway",
      "The artboard dimensions match the revised plan",
      "You can explain why the chosen size suits the workflow and the design intent",
    ],
    ibAlignmentTag: "constraints_and_specification",
  },
  LC_FILENAME_UNCLEAR: {
    conceptTitle: "Traceable workshop filenames",
    dtTerms: ["filename", "version", "traceability"],
    nextStudyStep: "Adopt the workshop naming convention before the next upload so another person can identify the file without opening it.",
    relatedChecks: [
      "The filename includes surname, project, and material or size cue",
      "The file no longer uses 'final', 'untitled', or bracketed duplicates",
      "The upload name matches the physical part the workshop will return",
    ],
  },
  P3_NON_MANIFOLD: {
    conceptTitle: "Printable closed geometry",
    dtTerms: ["manifold", "mesh", "normals", "repair"],
    nextStudyStep: "Run mesh repair, then confirm in a slicer or checker that the model is a closed printable volume before exporting again.",
    relatedChecks: [
      "The mesh checker reports a printable or manifold model",
      "Holes, flipped faces, and broken edges have been repaired",
      "The exported STL or 3MF slices cleanly without missing regions",
    ],
    ibAlignmentTag: "technical_modelling",
  },
  P3_MISSING_DIMENSIONS: {
    conceptTitle: "Dimension proof and unit clarity",
    dtTerms: ["dimensions", "units", "scale", "screenshot"],
    nextStudyStep: "Capture one clean screenshot that shows the model dimensions clearly so the workshop can verify your intended size.",
    relatedChecks: [
      "The screenshot shows X, Y, and Z dimensions clearly",
      "The screenshot and file refer to the same model version",
      "You can state the intended units without guessing",
    ],
  },
  LC_OPEN_PATHS: {
    conceptTitle: "Closed cut geometry",
    dtTerms: ["open path", "closed curve", "nodes"],
    nextStudyStep: "Zoom into the outline with the node tool and deliberately close every start and end point before exporting.",
    relatedChecks: [
      "All outer and inner cut paths are closed curves",
      "The node tool shows no loose endpoints",
      "The laser preview recognises complete shapes instead of broken segments",
    ],
  },
  LC_TEXT_NOT_CURVES: {
    conceptTitle: "Font-independent vector text",
    dtTerms: ["text", "curves", "font dependency"],
    nextStudyStep: "Convert live text to curves and compare the result so you understand why the workshop no longer depends on the installed font.",
    relatedChecks: [
      "All text objects have been converted to curves",
      "Letter spacing still looks correct after conversion",
      "The file no longer depends on fonts installed on another machine",
    ],
  },
  LC_DUPLICATE_LINES: {
    conceptTitle: "Single-path cut planning",
    dtTerms: ["duplicate path", "double cut", "burn"],
    nextStudyStep: "Inspect overlapping geometry at high zoom so you can prove each cut edge is represented only once.",
    relatedChecks: [
      "Overlapping duplicate paths have been removed",
      "Each final cut edge exists only once in the file",
      "The expected burn and kerf match a single pass, not a double pass",
    ],
  },
  P3_THIN_WALLS: {
    conceptTitle: "Minimum printable wall thickness",
    dtTerms: ["wall thickness", "shell", "support", "handling"],
    nextStudyStep: "Measure the thinnest areas in CAD and thicken them until they are strong enough for the chosen material and handling conditions.",
    relatedChecks: [
      "Thin ribs or shells have been thickened to workshop-safe values",
      "Decorative details still survive at the revised thickness",
      "The updated model can be handled without snapping after printing",
    ],
  },
  P3_EXCEEDS_SIZE: {
    conceptTitle: "Print pathway size limits",
    dtTerms: ["print volume", "workflow cap", "special request"],
    nextStudyStep: "Check whether the part should be scaled down, split, or moved to a different pathway before the next submission.",
    relatedChecks: [
      "The revised part fits the approved print size or has a justified alternate pathway",
      "Any split parts still preserve the function of the original design",
      "The model dimensions match the updated submission plan",
    ],
    ibAlignmentTag: "constraints_and_specification",
  },
  GENERAL_INCOMPLETE: {
    conceptTitle: "Complete submission pack",
    dtTerms: ["evidence", "supporting file", "pathway", "sponsor"],
    nextStudyStep: "Use the form like a checklist and make sure every file and support field needed for review is visible before you submit.",
    relatedChecks: [
      "All required form fields are complete",
      "The working file and any supporting screenshot are attached",
      "The chosen pathway has the extra information it requires",
    ],
  },
};

const READY_STATES = ["approved", "in_queue", "in_production", "completed"];
const OPEN_REVISION_STATES = ["needs_fix", "rejected"];

const uniqList_ = (values) => Array.from(new Set((values || []).filter(Boolean)));

function issueFamilyForCode_(code) {
  switch (code) {
    case "LC_PIXEL_LAYER_FOUND":
    case "LC_NOT_VECTOR_ONLY":
    case "LC_OPEN_PATHS":
    case "LC_TEXT_NOT_CURVES":
    case "LC_DUPLICATE_LINES":
      return "laser_file_logic";
    case "LC_KERF_NOT_ACCOUNTED":
      return "laser_fit_tolerance";
    case "LC_SIZE_OVER_YEAR_LIMIT":
    case "P3_EXCEEDS_SIZE":
      return "workflow_constraints";
    case "LC_FILENAME_UNCLEAR":
      return "workflow_hygiene";
    case "P3_NON_MANIFOLD":
    case "P3_THIN_WALLS":
      return "print_geometry";
    case "P3_MISSING_DIMENSIONS":
      return "print_scale_proof";
    case "GENERAL_INCOMPLETE":
    default:
      return "submission_pack";
  }
}

function buildIssueLearningMeta_(code, issue) {
  const familyKey = issueFamilyForCode_(code);
  const family = ISSUE_FAMILY_META[familyKey] || ISSUE_FAMILY_META.submission_pack;
  const override = ISSUE_LEARNING_OVERRIDES[code] || {};
  const relatedChecks = override.relatedChecks || (Array.isArray(issue.fix) ? issue.fix.slice(0, 3).map(step => step.replace(/\.$/, "")) : []);
  return {
    code,
    conceptFamily: familyKey,
    familyTitle: family.title,
    conceptTitle: override.conceptTitle || issue.learnLink || issue.title,
    whyItMatters: override.whyItMatters || family.whyItMatters,
    dtTerms: uniqList_([...(family.dtTerms || []), ...(override.dtTerms || [])]),
    machineContext: override.machineContext || family.machineContext,
    learningLevel: override.learningLevel || family.defaultLearningLevel || "beginner",
    nextStudyStep: override.nextStudyStep || family.nextStudyStep,
    relatedChecks,
    ibAlignmentTag: override.ibAlignmentTag || family.ibAlignmentTag,
    progressDimensions: uniqList_([...(family.progressDimensions || []), ...(override.progressDimensions || [])]),
    blocksSubmission: issue.severity === "hard",
    submissionImpact: issue.severity === "hard" ? "blocking" : issue.severity === "advisory" ? "advisory" : "needs_revision",
    submissionImpactLabel: issue.severity === "hard"
      ? "Blocks submission"
      : issue.severity === "advisory"
      ? "Advisory only"
      : "Needs revision before ready",
    recommendedAsk: `Help me understand ${override.conceptTitle || issue.learnLink || issue.title}. What should I check before I resubmit?`,
  };
}

Object.keys(ISSUE_CODES).forEach((code) => {
  Object.assign(ISSUE_CODES[code], buildIssueLearningMeta_(code, ISSUE_CODES[code]));
});

const REFLECTION_FIELDS = [
  {
    id: "whatChanged",
    label: "What did you change in the file?",
    helper: "Describe the actual edit, not just that you fixed it.",
  },
  {
    id: "conceptLearned",
    label: "What DT or CAD/CAM idea became clearer?",
    helper: "Name the concept in your own words.",
  },
  {
    id: "whyItMatters",
    label: "Why does that idea matter to the machine or workflow?",
    helper: "Connect the concept to a real fabrication consequence.",
  },
  {
    id: "nextTimeCheck",
    label: "What will you check earlier next time?",
    helper: "Turn this round of feedback into a pre-submit habit.",
  },
  {
    id: "vocabularyNowUnderstand",
    label: "Which DT terms can you now use accurately?",
    helper: "List a few words you could now explain to someone else.",
  },
];

const CONCEPT_GROUP_META = {
  foundations: {
    title: "CAD/CAM foundations",
    body: "The ideas that connect design intent, geometry, and machine-ready output.",
  },
  laser: {
    title: "Laser cutter literacy",
    body: "How vector geometry, layers, kerf, and artboards affect laser output.",
  },
  print: {
    title: "3D print literacy",
    body: "How printable geometry, wall thickness, and scale affect the print path.",
  },
  workflow: {
    title: "Workflow and revision habits",
    body: "How submissions, evidence, and reflection turn feedback into stronger fabrication judgement.",
  },
};

const DT_CONCEPTS = {
  cad_foundations: {
    id: "cad_foundations",
    group: "foundations",
    title: "CAD foundations",
    definition: "CAD is the editable design space where you define size, geometry, and relationships deliberately.",
    whyItMatters: "If the geometry is vague or accidental, the machine only reproduces that uncertainty more precisely.",
    relatedTerms: ["CAD", "geometry", "constraints", "dimensions", "sketch"],
    relatedMachines: ["laser", "print", "workflow"],
    relatedIssueCodes: ["LC_PIXEL_LAYER_FOUND", "LC_NOT_VECTOR_ONLY", "LC_OPEN_PATHS", "LC_TEXT_NOT_CURVES", "LC_DUPLICATE_LINES", "P3_NON_MANIFOLD", "P3_MISSING_DIMENSIONS", "P3_THIN_WALLS"],
    relatedFamilies: ["laser_file_logic", "print_geometry", "submission_pack"],
    commonMisconceptions: [
      "If it looks right on screen, it is ready to make.",
      "Aesthetic appearance matters more than editable geometry.",
    ],
    selfCheck: "Can I point to the dimensions, shapes, and constraints that define this part?",
    whatGoodLooksLike: "The file shows clear, editable geometry that another person could inspect and understand.",
    suggestedNextConcepts: ["cam_foundations", "file_formats_and_exports", "revision_and_self_check"],
    ibAlignmentTag: "technical_modelling",
  },
  cam_foundations: {
    id: "cam_foundations",
    group: "foundations",
    title: "CAM foundations",
    definition: "CAM is the step where a machine interprets your file through its own rules, toolpath logic, and material limits.",
    whyItMatters: "A file that makes sense to a student may still fail if it does not match the machine's interpretation rules.",
    relatedTerms: ["CAM", "toolpath", "slicer", "output", "machine setup"],
    relatedMachines: ["laser", "print"],
    relatedIssueCodes: ["LC_KERF_NOT_ACCOUNTED", "LC_NOT_VECTOR_ONLY", "P3_NON_MANIFOLD", "P3_THIN_WALLS", "P3_MISSING_DIMENSIONS"],
    relatedFamilies: ["laser_file_logic", "laser_fit_tolerance", "print_geometry", "print_scale_proof"],
    commonMisconceptions: [
      "Exporting a file is the same as making it machine-ready.",
      "The machine will figure out unclear geometry for me.",
    ],
    selfCheck: "Can I explain how the laser software or slicer will read this file before production starts?",
    whatGoodLooksLike: "You can predict what the machine will cut, engrave, or print before it actually runs.",
    suggestedNextConcepts: ["machine_constraints", "kerf_and_tolerance", "print_geometry"],
    ibAlignmentTag: "technical_modelling",
  },
  vector_vs_raster: {
    id: "vector_vs_raster",
    group: "laser",
    title: "Vector vs raster",
    definition: "Vector geometry is made of paths and nodes; raster content is made of pixels. Laser cutting depends on that difference.",
    whyItMatters: "A laser cutter follows vector paths. Pixel artwork may look correct on screen but cannot behave like a clean cut path.",
    relatedTerms: ["vector", "raster", "curves", "nodes", "trace"],
    relatedMachines: ["laser"],
    relatedIssueCodes: ["LC_PIXEL_LAYER_FOUND", "LC_NOT_VECTOR_ONLY"],
    relatedFamilies: ["laser_file_logic"],
    commonMisconceptions: [
      "A screenshot inside the file is close enough.",
      "Exporting a JPEG as SVG turns it into vector geometry.",
    ],
    selfCheck: "Can I prove that every cut element is a path rather than an image?",
    whatGoodLooksLike: "The layers panel shows curves and groups, not placed screenshots or pixel layers.",
    suggestedNextConcepts: ["layer_logic", "cut_vs_engrave", "artboard_and_bounds"],
    ibAlignmentTag: "design_communication",
  },
  artboard_and_bounds: {
    id: "artboard_and_bounds",
    group: "laser",
    title: "Artboard size and bounds",
    definition: "The artboard and design bounds tell the workflow how large the part is and what area the machine should respect.",
    whyItMatters: "Oversized or badly bounded work can fail year-group limits, workflow caps, or place geometry outside the intended cut area.",
    relatedTerms: ["artboard", "bounds", "scale", "bed size", "layout"],
    relatedMachines: ["laser", "workflow"],
    relatedIssueCodes: ["LC_SIZE_OVER_YEAR_LIMIT", "P3_EXCEEDS_SIZE"],
    relatedFamilies: ["workflow_constraints"],
    commonMisconceptions: [
      "The artboard is just a visual frame.",
      "If the machine could physically fit it, the workflow should allow it.",
    ],
    selfCheck: "Do the artboard and part dimensions match the approved pathway and year-group limit?",
    whatGoodLooksLike: "The file size, part size, and submission pathway all match the intended machine workflow.",
    suggestedNextConcepts: ["machine_constraints", "workflow_and_queue_planning"],
    ibAlignmentTag: "constraints_and_specification",
  },
  cut_vs_engrave: {
    id: "cut_vs_engrave",
    group: "laser",
    title: "Cut vs engrave logic",
    definition: "Laser files need a deliberate decision about what should cut through, what should engrave, and what should stay out of the fabrication file.",
    whyItMatters: "Mixed signals in the file cause wrong output, wasted material, and confusion between visual appearance and fabrication intent.",
    relatedTerms: ["cut", "engrave", "stroke", "fill", "output logic"],
    relatedMachines: ["laser"],
    relatedIssueCodes: ["LC_NOT_VECTOR_ONLY"],
    relatedFamilies: ["laser_file_logic"],
    commonMisconceptions: [
      "Anything visible in the file should go to the machine.",
      "Decorative bitmap content belongs on cut layers.",
    ],
    selfCheck: "Can I explain what should cut, what should engrave, and why?",
    whatGoodLooksLike: "The final file only contains geometry the laser should interpret, with a clear intention for each visible element.",
    suggestedNextConcepts: ["layer_logic", "vector_vs_raster"],
    ibAlignmentTag: "design_communication",
  },
  layer_logic: {
    id: "layer_logic",
    group: "laser",
    title: "Layer logic and clean geometry",
    definition: "Laser-ready files use layers, nodes, and path hygiene so every edge is present once and behaves predictably.",
    whyItMatters: "Open paths, duplicate lines, and live text create unreliable cut results even when the drawing looks tidy at first glance.",
    relatedTerms: ["layers", "open path", "duplicate path", "curves", "font dependency"],
    relatedMachines: ["laser"],
    relatedIssueCodes: ["LC_OPEN_PATHS", "LC_TEXT_NOT_CURVES", "LC_DUPLICATE_LINES", "LC_PIXEL_LAYER_FOUND"],
    relatedFamilies: ["laser_file_logic", "workflow_hygiene"],
    commonMisconceptions: [
      "Messy geometry is okay if the outline looks correct.",
      "Fonts and overlapping lines will sort themselves out during export.",
    ],
    selfCheck: "Have I checked nodes, overlaps, and text conversion rather than just looking at the overall shape?",
    whatGoodLooksLike: "Each cut edge exists once, all paths are closed, and the file no longer depends on installed fonts.",
    suggestedNextConcepts: ["kerf_and_tolerance", "vector_vs_raster"],
    ibAlignmentTag: "technical_modelling",
  },
  kerf_and_tolerance: {
    id: "kerf_and_tolerance",
    group: "laser",
    title: "Kerf and tolerance",
    definition: "Kerf is the material removed by the laser. Tolerance is the planned difference between nominal geometry and real fit.",
    whyItMatters: "A press-fit joint that ignores kerf may look perfect in CAD and fail immediately in material.",
    relatedTerms: ["kerf", "tolerance", "slot width", "material thickness", "press fit"],
    relatedMachines: ["laser"],
    relatedIssueCodes: ["LC_KERF_NOT_ACCOUNTED"],
    relatedFamilies: ["laser_fit_tolerance"],
    commonMisconceptions: [
      "A 3 mm slot should always be drawn as 3 mm.",
      "Fit problems happen because the machine was inaccurate, not because the design ignored material loss.",
    ],
    selfCheck: "Can I explain the difference between nominal material thickness and the final slot size I need?",
    whatGoodLooksLike: "You measure, test, and deliberately compensate rather than trusting the screen-only dimensions.",
    suggestedNextConcepts: ["machine_constraints", "revision_and_self_check"],
    ibAlignmentTag: "iteration_and_testing",
  },
  file_formats_and_exports: {
    id: "file_formats_and_exports",
    group: "foundations",
    title: "File formats and exports",
    definition: "Different file formats keep or discard different kinds of fabrication information.",
    whyItMatters: "Choosing the wrong file type can strip out vectors, scale meaning, or machine-readable structure before review even begins.",
    relatedTerms: ["SVG", "DXF", "STL", "3MF", "export"],
    relatedMachines: ["laser", "print", "workflow"],
    relatedIssueCodes: ["GENERAL_INCOMPLETE", "LC_FILENAME_UNCLEAR", "P3_MISSING_DIMENSIONS"],
    relatedFamilies: ["submission_pack", "workflow_hygiene", "print_scale_proof"],
    commonMisconceptions: [
      "All exports preserve the same fabrication meaning.",
      "A file extension proves the content is machine-ready.",
    ],
    selfCheck: "Do I know what information this export keeps, and what it leaves out?",
    whatGoodLooksLike: "You can justify the file type and explain why the reviewer has enough evidence to trust it.",
    suggestedNextConcepts: ["scale_and_dimension_proof", "workflow_and_queue_planning"],
    ibAlignmentTag: "design_communication",
  },
  print_geometry: {
    id: "print_geometry",
    group: "print",
    title: "Printable 3D geometry",
    definition: "A printable model must behave as a closed, manufacturable volume that the slicer can interpret safely.",
    whyItMatters: "Models that look acceptable in CAD can still fail when sliced, supported, or handled physically.",
    relatedTerms: ["mesh", "volume", "slicer", "support", "geometry"],
    relatedMachines: ["print"],
    relatedIssueCodes: ["P3_NON_MANIFOLD", "P3_THIN_WALLS"],
    relatedFamilies: ["print_geometry"],
    commonMisconceptions: [
      "If the model looks solid on screen, the slicer will understand it.",
      "Tiny decorative features will survive because they are visible in CAD.",
    ],
    selfCheck: "Have I checked the printable volume in the slicer, not just in the modelling space?",
    whatGoodLooksLike: "The slicer sees a clear volume, sensible walls, and a realistic fabrication plan.",
    suggestedNextConcepts: ["non_manifold_geometry", "wall_thickness", "supports_and_overhangs"],
    ibAlignmentTag: "technical_modelling",
  },
  non_manifold_geometry: {
    id: "non_manifold_geometry",
    group: "print",
    title: "Non-manifold geometry",
    definition: "Non-manifold geometry means the model does not form a clean inside and outside for printing.",
    whyItMatters: "The slicer needs a watertight volume. Holes, flipped faces, and broken edges make the print unreliable or impossible.",
    relatedTerms: ["non-manifold", "watertight", "normals", "repair", "mesh"],
    relatedMachines: ["print"],
    relatedIssueCodes: ["P3_NON_MANIFOLD"],
    relatedFamilies: ["print_geometry"],
    commonMisconceptions: [
      "A model can have gaps and still print because the printer will fill them in.",
      "Mesh repair is optional cleanup rather than part of the fabrication workflow.",
    ],
    selfCheck: "Can I prove the model is a closed printable volume before I export again?",
    whatGoodLooksLike: "A repair or slicer check confirms the model slices cleanly without missing regions or impossible shells.",
    suggestedNextConcepts: ["print_geometry", "scale_and_dimension_proof"],
    ibAlignmentTag: "technical_modelling",
  },
  supports_and_overhangs: {
    id: "supports_and_overhangs",
    group: "print",
    title: "Supports and overhangs",
    definition: "Print orientation and support strategy determine whether overhanging geometry can be fabricated cleanly.",
    whyItMatters: "A shape that exists in CAD may still sag, scar, or fail if it depends on unsupported material during printing.",
    relatedTerms: ["support", "overhang", "orientation", "bridging", "print path"],
    relatedMachines: ["print"],
    relatedIssueCodes: [],
    relatedFamilies: ["print_geometry"],
    commonMisconceptions: [
      "The printer can hold up any shape just because the model is closed.",
      "Supports are only a slicing detail, not part of the design decision.",
    ],
    selfCheck: "Have I checked whether the chosen orientation and support strategy match the real shape?",
    whatGoodLooksLike: "You can explain how the model will sit on the bed, where supports appear, and what that means for finish quality.",
    suggestedNextConcepts: ["wall_thickness", "print_geometry"],
    ibAlignmentTag: "iteration_and_testing",
  },
  wall_thickness: {
    id: "wall_thickness",
    group: "print",
    title: "Wall thickness",
    definition: "Wall thickness is the real physical thickness of shells, ribs, and details in a printed part.",
    whyItMatters: "Geometry that is too thin may fail during printing or handling even if it looks detailed and elegant on screen.",
    relatedTerms: ["wall thickness", "shell", "rib", "strength", "handling"],
    relatedMachines: ["print"],
    relatedIssueCodes: ["P3_THIN_WALLS"],
    relatedFamilies: ["print_geometry"],
    commonMisconceptions: [
      "Tiny details are acceptable as long as they are visible in the model.",
      "Wall thickness is only about print success, not about later handling and use.",
    ],
    selfCheck: "Can I identify the thinnest structural feature and justify that value for the chosen print process?",
    whatGoodLooksLike: "Thin areas are thickened intentionally enough to print and survive real use.",
    suggestedNextConcepts: ["supports_and_overhangs", "scale_and_dimension_proof"],
    ibAlignmentTag: "iteration_and_testing",
  },
  scale_and_dimension_proof: {
    id: "scale_and_dimension_proof",
    group: "print",
    title: "Scale and dimension proof",
    definition: "Dimension proof shows that the file, the intended units, and the real fabrication scale all agree.",
    whyItMatters: "Print files can lose unit meaning. Without clear evidence, the workshop cannot trust the intended size.",
    relatedTerms: ["dimensions", "units", "scale", "X/Y/Z", "proof"],
    relatedMachines: ["print", "workflow"],
    relatedIssueCodes: ["P3_MISSING_DIMENSIONS", "P3_EXCEEDS_SIZE", "LC_SIZE_OVER_YEAR_LIMIT"],
    relatedFamilies: ["print_scale_proof", "workflow_constraints"],
    commonMisconceptions: [
      "The STL already tells the reviewer the real size.",
      "Scale only matters after the job is approved.",
    ],
    selfCheck: "Could someone else verify the intended size from my evidence without guessing?",
    whatGoodLooksLike: "The file and screenshot show matching dimensions and a justified fit for the workflow.",
    suggestedNextConcepts: ["machine_constraints", "workflow_and_queue_planning"],
    ibAlignmentTag: "design_communication",
  },
  machine_constraints: {
    id: "machine_constraints",
    group: "foundations",
    title: "Machine constraints and workflow caps",
    definition: "Machine constraints include physical limits, while workflow caps include curriculum and queue decisions layered on top of them.",
    whyItMatters: "Students make better decisions when they understand both the technical limit and the school workflow limit honestly.",
    relatedTerms: ["bed size", "print volume", "workflow cap", "pathway", "constraints"],
    relatedMachines: ["laser", "print", "workflow"],
    relatedIssueCodes: ["LC_SIZE_OVER_YEAR_LIMIT", "P3_EXCEEDS_SIZE", "LC_KERF_NOT_ACCOUNTED", "P3_THIN_WALLS"],
    relatedFamilies: ["workflow_constraints", "laser_fit_tolerance", "print_geometry"],
    commonMisconceptions: [
      "If the machine might do it, the dashboard should accept it.",
      "Workflow caps are random rather than teaching and operations decisions.",
    ],
    selfCheck: "Can I explain whether this limit comes from the machine, the material, or the school workflow?",
    whatGoodLooksLike: "You choose scale, pathway, and process with honest awareness of both technical and curriculum limits.",
    suggestedNextConcepts: ["workflow_and_queue_planning", "revision_and_self_check"],
    ibAlignmentTag: "constraints_and_specification",
  },
  technical_representation: {
    id: "technical_representation",
    group: "foundations",
    title: "Technical representation",
    definition: "Design communication in DT means showing enough views, dimensions, and structure that another person can understand your intent without guessing.",
    whyItMatters: "A strong workshop file is not only visually appealing. It is also legible as technical communication.",
    relatedTerms: ["technical drawing", "views", "dimensions", "annotation", "design communication"],
    relatedMachines: ["workflow", "laser", "print"],
    relatedIssueCodes: ["GENERAL_INCOMPLETE", "P3_MISSING_DIMENSIONS", "LC_FILENAME_UNCLEAR"],
    relatedFamilies: ["submission_pack", "print_scale_proof", "workflow_hygiene"],
    commonMisconceptions: [
      "If I know what I meant, the file is already clear enough.",
      "A screenshot is only decoration, not part of communication quality.",
    ],
    selfCheck: "Could another student explain what this design is and how big it should be from my file and evidence alone?",
    whatGoodLooksLike: "The design intent, scale, and structure are all visible enough for a reviewer or technician to follow.",
    suggestedNextConcepts: ["orthographic_and_dimensioning", "isometric_and_visualisation", "workflow_and_queue_planning"],
    ibAlignmentTag: "design_communication",
  },
  orthographic_and_dimensioning: {
    id: "orthographic_and_dimensioning",
    group: "foundations",
    title: "Orthographic views and dimensioning",
    definition: "Orthographic drawing shows the object in clear front, side, and plan views, while dimensioning makes the intended size explicit rather than guessed.",
    whyItMatters: "Workshop review depends on more than a nice render. Orthographic views, dimensions, and annotations show whether the idea is actually buildable and correctly scaled.",
    relatedTerms: ["orthographic", "front view", "plan view", "side view", "dimensioning", "annotation"],
    relatedMachines: ["workflow", "laser", "print"],
    relatedIssueCodes: ["GENERAL_INCOMPLETE", "P3_MISSING_DIMENSIONS", "LC_SIZE_OVER_YEAR_LIMIT"],
    relatedFamilies: ["submission_pack", "print_scale_proof", "workflow_constraints"],
    commonMisconceptions: [
      "A perspective screenshot is enough to communicate the real size.",
      "If I know the size in my head, the reviewer should be able to infer it too.",
    ],
    selfCheck: "Could another person rebuild or verify the scale of this design from the views, dimensions, and annotations I provided?",
    whatGoodLooksLike: "Front, side, and plan information work together so the reviewer can see the intended size and proportion without guessing.",
    suggestedNextConcepts: ["technical_representation", "isometric_and_visualisation"],
    ibAlignmentTag: "design_communication",
  },
  isometric_and_visualisation: {
    id: "isometric_and_visualisation",
    group: "foundations",
    title: "Isometric and visual communication",
    definition: "DT learners often need to move between sketch ideas, isometric views, and fabrication-ready files without losing the underlying design intent.",
    whyItMatters: "Students make stronger CAD and CAM decisions when they can visualise form clearly and communicate that form across different representations.",
    relatedTerms: ["isometric", "perspective", "orthographic", "visualisation", "form"],
    relatedMachines: ["workflow", "laser", "print"],
    relatedIssueCodes: ["GENERAL_INCOMPLETE", "P3_MISSING_DIMENSIONS"],
    relatedFamilies: ["submission_pack", "print_scale_proof"],
    commonMisconceptions: [
      "A model and a communicated drawing are the same thing.",
      "If the final file exists, earlier representation choices no longer matter.",
    ],
    selfCheck: "Can I explain this design in sketch language and in fabrication language without changing the intended form?",
    whatGoodLooksLike: "The student can move from design visualisation to technical communication without confusion about size, shape, or orientation.",
    suggestedNextConcepts: ["technical_representation", "orthographic_and_dimensioning", "cad_foundations"],
    ibAlignmentTag: "design_communication",
  },
  exploded_and_net_views: {
    id: "exploded_and_net_views",
    group: "foundations",
    title: "Exploded views and nets",
    definition: "Exploded views separate parts to explain assembly, while nets show how a flat development becomes a folded or assembled 3D form.",
    whyItMatters: "Laser projects, packaging, and multi-part builds become easier to review when the student shows how flat pieces relate, fold, or assemble before cutting starts.",
    relatedTerms: ["exploded view", "net", "development", "assembly sequence", "tabs", "fold lines"],
    relatedMachines: ["workflow", "laser"],
    relatedIssueCodes: ["GENERAL_INCOMPLETE", "LC_OPEN_PATHS", "LC_KERF_NOT_ACCOUNTED"],
    relatedFamilies: ["submission_pack", "laser_file_logic", "laser_fit_tolerance"],
    commonMisconceptions: [
      "If the cut file exists, assembly logic no longer needs to be shown.",
      "A flat layout automatically explains how the object becomes 3D.",
    ],
    selfCheck: "Could another student explain how this flat layout folds or assembles just from the drawing and supporting views?",
    whatGoodLooksLike: "The relationship between flat parts, assembly order, and final form is clear before any material is cut.",
    suggestedNextConcepts: ["technical_representation", "kerf_and_tolerance"],
    ibAlignmentTag: "design_communication",
  },
  revision_and_self_check: {
    id: "revision_and_self_check",
    group: "workflow",
    title: "Revision and self-check habits",
    definition: "Revision quality improves when feedback becomes a repeatable self-check rather than a one-off correction.",
    whyItMatters: "The goal is not only to clear the current blocker, but to build habits that reduce the next blocker.",
    relatedTerms: ["revision", "self-check", "resubmit", "feedback loop", "habit"],
    relatedMachines: ["workflow", "laser", "print"],
    relatedIssueCodes: ["GENERAL_INCOMPLETE", "LC_FILENAME_UNCLEAR", "LC_PIXEL_LAYER_FOUND", "LC_KERF_NOT_ACCOUNTED", "P3_NON_MANIFOLD", "P3_MISSING_DIMENSIONS"],
    relatedFamilies: ["submission_pack", "workflow_hygiene", "laser_file_logic", "laser_fit_tolerance", "print_geometry", "print_scale_proof"],
    commonMisconceptions: [
      "Feedback is only about this one file.",
      "Once a technician points it out, I do not need my own checking routine.",
    ],
    selfCheck: "Can I name the checks I will do earlier next time before the workshop has to catch them?",
    whatGoodLooksLike: "You can explain what changed, why it mattered, and what you will check before the next submission.",
    suggestedNextConcepts: ["workflow_and_queue_planning", "file_formats_and_exports"],
    ibAlignmentTag: "iteration_and_testing",
  },
  workflow_and_queue_planning: {
    id: "workflow_and_queue_planning",
    group: "workflow",
    title: "Workflow and queue planning",
    definition: "Submission quality includes timing, traceability, and giving the workshop enough evidence to review efficiently.",
    whyItMatters: "A good design can still stall if the submission pack is incomplete or hard to trace in a busy workshop queue.",
    relatedTerms: ["queue", "traceability", "evidence", "filename", "pathway"],
    relatedMachines: ["workflow"],
    relatedIssueCodes: ["GENERAL_INCOMPLETE", "LC_FILENAME_UNCLEAR", "LC_SIZE_OVER_YEAR_LIMIT", "P3_EXCEEDS_SIZE"],
    relatedFamilies: ["submission_pack", "workflow_hygiene", "workflow_constraints"],
    commonMisconceptions: [
      "The workshop can infer missing context from the file name or screenshot.",
      "Queue rules are separate from design quality.",
    ],
    selfCheck: "Could another person trace this file, its purpose, and its evidence quickly from the submission pack?",
    whatGoodLooksLike: "The file, naming, pathway choice, and evidence work together so review can start without guesswork.",
    suggestedNextConcepts: ["revision_and_self_check", "machine_constraints"],
    ibAlignmentTag: "design_communication",
  },
};

const STARTER_CONCEPTS_BY_YEAR = {
  Y6: ["cad_foundations", "vector_vs_raster", "file_formats_and_exports", "machine_constraints", "technical_representation", "orthographic_and_dimensioning"],
  Y7: ["cad_foundations", "cam_foundations", "vector_vs_raster", "file_formats_and_exports", "technical_representation", "orthographic_and_dimensioning"],
  Y8: ["cad_foundations", "cam_foundations", "layer_logic", "scale_and_dimension_proof", "technical_representation", "orthographic_and_dimensioning"],
  Y9: ["cam_foundations", "kerf_and_tolerance", "cut_vs_engrave", "scale_and_dimension_proof", "isometric_and_visualisation", "revision_and_self_check"],
  Y10: ["kerf_and_tolerance", "layer_logic", "print_geometry", "wall_thickness", "technical_representation", "exploded_and_net_views"],
  Y11: ["cam_foundations", "kerf_and_tolerance", "print_geometry", "supports_and_overhangs", "technical_representation", "exploded_and_net_views"],
  Y12: ["cam_foundations", "kerf_and_tolerance", "print_geometry", "machine_constraints", "isometric_and_visualisation", "exploded_and_net_views"],
};

const YEAR_SEQUENCE = ["Y6", "Y7", "Y8", "Y9", "Y10", "Y11", "Y12"];

const STUDY_PATHWAYS = [
  {
    id: "dt_foundations",
    title: "Learn DT foundations",
    body: "Start with how DT ideas are communicated, sized, and prepared before you think about machine settings.",
    icon: "book",
    visualCue: "Design communication",
    recommendedYears: YEAR_SEQUENCE,
    conceptIds: ["cad_foundations", "technical_representation", "orthographic_and_dimensioning", "file_formats_and_exports"],
    stageLabel: "Best place to begin",
    askPrompt: "Teach me the DT foundations I should know before a fabrication submission.",
    entryQuestion: "What makes a DT file understandable to another person?",
    whatYouWillLearn: [
      "How design communication supports making, not just presentation.",
      "Why views, dimensions, and clean file formats matter before fabrication.",
      "How to show design intent clearly enough for another person to review.",
    ],
  },
  {
    id: "cam_and_fabrication",
    title: "Learn CAD and CAM logic",
    body: "Understand how editable design decisions become machine-readable processes, and why precision matters before production starts.",
    icon: "grid",
    visualCue: "CAD -> CAM",
    recommendedYears: YEAR_SEQUENCE,
    conceptIds: ["cad_foundations", "cam_foundations", "machine_constraints", "scale_and_dimension_proof"],
    stageLabel: "Best before your first machine job",
    askPrompt: "Explain CAD vs CAM for DT fabrication.",
    entryQuestion: "How does a design become something a machine can actually use?",
    whatYouWillLearn: [
      "The difference between editable design space and machine output.",
      "Why file precision, units, and evidence matter before review.",
      "How machine rules connect to real production choices.",
    ],
  },
  {
    id: "laser_cutting_essentials",
    title: "Learn laser cutting essentials",
    body: "Study vector geometry, cut vs engrave choices, artboard setup, and kerf before you upload a laser job.",
    icon: "laser",
    visualCue: "Vector file habits",
    recommendedYears: YEAR_SEQUENCE,
    conceptIds: ["vector_vs_raster", "layer_logic", "cut_vs_engrave", "kerf_and_tolerance"],
    machineFamily: "laser",
    stageLabel: "Best before a laser submission",
    askPrompt: "Teach me the laser cutting basics before I submit.",
    entryQuestion: "What does the laser need from the file, not just from the idea?",
    whatYouWillLearn: [
      "Why the laser follows paths, not screenshots or pixels.",
      "How colour, stroke, kerf, and path hygiene affect the final cut.",
      "What to check before you trust the preview on screen.",
    ],
  },
  {
    id: "print_essentials",
    title: "Learn 3D printing essentials",
    body: "Learn what makes a model printable before you ask the machine to prove you wrong.",
    icon: "printer",
    visualCue: "Printability",
    recommendedYears: ["Y7", "Y8", "Y9", "Y10", "Y11", "Y12"],
    conceptIds: ["print_geometry", "wall_thickness", "supports_and_overhangs", "scale_and_dimension_proof"],
    machineFamily: "print",
    stageLabel: "Best before a print submission",
    askPrompt: "Teach me the 3D printing basics before I submit.",
    entryQuestion: "What makes a 3D model printable, not just visible on screen?",
    whatYouWillLearn: [
      "Why manifold geometry, supports, and wall thickness affect success.",
      "How orientation and scale change print time and reliability.",
      "What proof the workshop needs before committing material and machine time.",
    ],
  },
  {
    id: "materials_and_making_logic",
    title: "Learn materials and making logic",
    body: "Connect geometry to material behaviour, tolerance, and fabrication constraints so the design holds up in the real world.",
    icon: "ruler",
    visualCue: "Tolerance and fit",
    recommendedYears: YEAR_SEQUENCE,
    conceptIds: ["machine_constraints", "kerf_and_tolerance", "wall_thickness", "workflow_and_queue_planning"],
    machineFamily: "workflow",
    stageLabel: "Best for design-for-making thinking",
    askPrompt: "Teach me kerf, tolerance, and material thickness.",
    entryQuestion: "What changes when the design meets real material and machine limits?",
    whatYouWillLearn: [
      "Why material thickness, kerf, and tolerance affect fit and function.",
      "How machine time and workflow caps shape responsible design choices.",
      "Why fabrication decisions are design decisions, not just workshop rules.",
    ],
  },
  {
    id: "drawing_and_representation",
    title: "Learn drawing and representation",
    body: "Use DT drawing language to communicate form, size, assembly, and intent before the fabrication file does the final technical work.",
    icon: "compass",
    visualCue: "Views and drawing",
    recommendedYears: YEAR_SEQUENCE,
    conceptIds: ["technical_representation", "orthographic_and_dimensioning", "isometric_and_visualisation", "exploded_and_net_views"],
    machineFamily: "workflow",
    stageLabel: "Best for design communication practice",
    askPrompt: "Explain orthographic and isometric drawing for DT fabrication.",
    entryQuestion: "How do I show the design clearly before the machine sees it?",
    whatYouWillLearn: [
      "When to use orthographic, isometric, exploded views, and nets.",
      "How annotation and dimensions reduce workshop guesswork.",
      "How good drawing supports stronger CAD and fabrication choices.",
    ],
  },
  {
    id: "common_mistakes_and_revision",
    title: "Learn common mistakes and revision habits",
    body: "Turn frequent workshop issues into reusable self-checks so the next submission is stronger before review starts.",
    icon: "warn",
    visualCue: "Fix and improve",
    recommendedYears: YEAR_SEQUENCE,
    conceptIds: ["revision_and_self_check", "workflow_and_queue_planning", "machine_constraints", "file_formats_and_exports"],
    machineFamily: "workflow",
    stageLabel: "Best after your first feedback loop",
    askPrompt: "Help me learn from my fabrication mistake.",
    entryQuestion: "How do I stop the same workshop issue from coming back again?",
    whatYouWillLearn: [
      "Why a returned job is a learning loop, not just a correction.",
      "How to build a before-submit routine from repeated mistakes.",
      "How reflection can make the next file stronger, not just the current one fixed.",
    ],
  },
];

const STARTER_ISSUES_BY_YEAR = {
  Y6: ["GENERAL_INCOMPLETE", "LC_PIXEL_LAYER_FOUND", "LC_OPEN_PATHS"],
  Y7: ["GENERAL_INCOMPLETE", "LC_PIXEL_LAYER_FOUND", "P3_MISSING_DIMENSIONS"],
  Y8: ["LC_PIXEL_LAYER_FOUND", "LC_TEXT_NOT_CURVES", "P3_MISSING_DIMENSIONS"],
  Y9: ["LC_PIXEL_LAYER_FOUND", "LC_KERF_NOT_ACCOUNTED", "LC_SIZE_OVER_YEAR_LIMIT", "P3_MISSING_DIMENSIONS"],
  Y10: ["LC_KERF_NOT_ACCOUNTED", "LC_TEXT_NOT_CURVES", "P3_NON_MANIFOLD", "P3_THIN_WALLS"],
  Y11: ["LC_KERF_NOT_ACCOUNTED", "LC_TEXT_NOT_CURVES", "P3_NON_MANIFOLD", "P3_EXCEEDS_SIZE"],
  Y12: ["LC_KERF_NOT_ACCOUNTED", "LC_TEXT_NOT_CURVES", "P3_THIN_WALLS", "P3_EXCEEDS_SIZE"],
};

const CONCEPT_IDS_BY_ISSUE_CODE = {};
Object.values(DT_CONCEPTS).forEach((concept) => {
  (concept.relatedIssueCodes || []).forEach((code) => {
    if (!CONCEPT_IDS_BY_ISSUE_CODE[code]) CONCEPT_IDS_BY_ISSUE_CODE[code] = [];
    CONCEPT_IDS_BY_ISSUE_CODE[code].push(concept.id);
  });
});

Object.keys(ISSUE_CODES).forEach((code) => {
  ISSUE_CODES[code].conceptIds = uniqList_(CONCEPT_IDS_BY_ISSUE_CODE[code] || []);
  ISSUE_CODES[code].concepts = ISSUE_CODES[code].conceptIds
    .map((conceptId) => (DT_CONCEPTS[conceptId] || {}).title)
    .filter(Boolean);
});

function buildStudyPathways_(conceptSignals, yearLevel) {
  const signalById = (conceptSignals || []).reduce((acc, concept) => {
    acc[concept.id] = concept;
    return acc;
  }, {});
  return STUDY_PATHWAYS
    .filter((pathway) => (pathway.recommendedYears || []).includes(yearLevel))
    .map((pathway) => {
      const concepts = (pathway.conceptIds || [])
        .map((id) => signalById[id] || DT_CONCEPTS[id] || null)
        .filter(Boolean);
      const activeCount = concepts.reduce((sum, concept) => sum + (concept.activeCount || 0), 0);
      const demonstratedCount = concepts.reduce((sum, concept) => sum + (concept.demonstratedCount || 0), 0);
      const starterCount = concepts.filter((concept) => concept.starter).length;
      const entryLabel = activeCount > 0
        ? "Live revision relevance"
        : demonstratedCount > 0
        ? "Already evidenced"
        : starterCount > 0
        ? "Low-pressure starter"
        : "Worth browsing next";
      return {
        ...pathway,
        concepts,
        activeCount,
        demonstratedCount,
        starterCount,
        conceptCount: concepts.length,
        entryLabel,
      };
    });
}

function buildCommonMistakeGallery_(jobs, yearLevel) {
  const safeJobs = Array.isArray(jobs) ? jobs.filter(Boolean) : [];
  const issueCounts = {};
  safeJobs.forEach((job) => {
    getIssueCodesForJob(job).forEach((code) => {
      issueCounts[code] = (issueCounts[code] || 0) + 1;
    });
  });
  const seeded = STARTER_ISSUES_BY_YEAR[yearLevel] || STARTER_ISSUES_BY_YEAR.Y9 || [];
  const issueCodes = uniqList_([
    ...Object.entries(issueCounts).sort((a, b) => b[1] - a[1]).map(([code]) => code),
    ...seeded,
  ]).slice(0, 6);

  return issueCodes.map((code) => {
    const issue = ISSUE_CODES[code];
    if (!issue) return null;
    return {
      code,
      title: issue.learnLink || issue.title,
      summary: issue.short,
      whyItMatters: issue.whyItMatters || issue.aiContext || issue.body,
      whatStudentsOftenDo: issue.short,
      whyItFails: issue.aiContext || issue.body,
      conceptBehindIt: issue.conceptTitle || issue.learnLink || issue.familyTitle || issue.title,
      howToFix: (issue.fix || []).slice(0, 2),
      howToCheckNextTime: (issue.relatedChecks || []).slice(0, 2),
      nextLearningStep: issue.nextStudyStep || issue.whatGoodLooksLike || "",
      machineLabel: issue.machineContext?.label || "Workshop workflow",
      machineFamily: issue.machineContext?.family || "workflow",
      seenCount: issueCounts[code] || 0,
      relatedChecks: (issue.relatedChecks || []).slice(0, 3),
      dtTerms: (issue.dtTerms || []).slice(0, 5),
      askPrompt: issue.recommendedAsk || `Help me understand ${issue.learnLink || issue.title}.`,
    };
  }).filter(Boolean);
}

function derivePreSubmissionCoach_(yearLevel, machineId, pathway) {
  const rules = YEAR_RULES[yearLevel] || YEAR_RULES.Y9;
  const machine = machineId ? MACHINES[machineId] : null;
  const machineFamily = machine ? machineFamilyForJob_({ machine: machineId }) : "workflow";
  const machinePerspective = machineFamily === "laser"
    ? {
        label: "What the laser sees",
        reads: [
          "Vector paths, node connections, stroke logic, and artboard size.",
          "Whether a line is cut geometry or only visual decoration.",
          "Whether duplicated or open paths will make the cut unreliable.",
        ],
        ignores: [
          "How neat the file looks if the geometry underneath is messy.",
          "Pretty screenshots or placed bitmap images pretending to be cut paths.",
        ],
        prove: [
          "A clean vector working file with clear cut and engrave logic.",
          `A layout that stays inside the ${rules.laser_max} curriculum cap.`,
        ],
      }
    : machineFamily === "print"
    ? {
        label: "What the printer sees",
        reads: [
          "A printable volume, wall thickness, orientation risk, and slicing reality.",
          "Whether the size proof matches the real X, Y, and Z dimensions.",
          "Whether supports and print time are realistic for a school workflow.",
        ],
        ignores: [
          "Surface appearance alone if the mesh or thickness is not fabrication-ready.",
          "Screen scale if no dimension proof is attached.",
        ],
        prove: [
          "A watertight model with realistic thickness and orientation choices.",
          `A clear scale screenshot that stays inside the ${rules.print_max} curriculum cap.`,
        ],
      }
    : {
        label: "What the review workflow sees",
        reads: [
          "A working file, a clear title, and enough evidence for another person to understand the job.",
          "Whether the chosen pathway and machine match the design intention.",
          "Whether the submission pack is complete enough to review without guessing.",
        ],
        ignores: [
          "Private assumptions that only the student knows but the file does not show.",
          "A good idea if the supporting evidence is missing or unclear.",
        ],
        prove: [
          "A complete submission pack with the right working file and any required screenshots.",
          "A short explanation of what the student is making and what they are learning.",
        ],
      };
  const commonChecks = [
    {
      title: "Name the process before you upload",
      body: "Say out loud what the machine is supposed to do: cut, engrave, or print. If you cannot name the process, you probably have not checked the file in the right way yet.",
      whyItMatters: "The file has to communicate a process, not only an appearance.",
      quickChecks: [
        "I can name what the machine should do.",
        "I know what evidence that process needs.",
      ],
      terms: ["process", "CAD", "CAM"],
      prompt: "Help me name the process and what the machine will actually do.",
    },
    {
      title: "Match the file to the pathway",
      body: `For ${yearLevel}, the accepted file types are ${rules.files_ok.join(", ")}. A correct-looking file in the wrong format is still not fabrication-ready.`,
      whyItMatters: "Machines and reviewers need the working file, not only something that looks right on screen.",
      quickChecks: [
        "The uploaded file type is accepted for this year and machine.",
        "I am uploading the editable working file, not only a preview image.",
      ],
      terms: ["file format", "export", "working file"],
      prompt: `Explain which file formats are acceptable for ${yearLevel} and why.`,
    },
  ];

  const machineChecks = machineFamily === "laser"
    ? [
        {
          title: "Prove that every cut element is vector geometry",
          body: "The laser follows paths, not pixels. Check vector vs raster before a technician has to catch it for you.",
          whyItMatters: "A file can look correct on screen and still fail because the machine cannot follow raster content as a cut path.",
          quickChecks: [
            "Every cut object is a real curve or path.",
            "No screenshot or pixel layer is pretending to be geometry.",
          ],
          terms: ["vector", "raster", "path"],
          prompt: "How do I prove that a laser file is really vector, not raster?",
        },
        {
          title: "Check stroke, fill, and path hygiene",
          body: "Wrong stroke settings, open paths, duplicate lines, or live text can all break a laser submission even when the screen preview looks fine.",
          whyItMatters: "Laser logic depends on how the file is built, not only on how the artwork looks.",
          quickChecks: [
            "Closed paths stay closed and duplicate lines are removed.",
            "Text is converted to curves and cut intent is obvious.",
          ],
          terms: ["stroke", "fill", "open path", "curves"],
          prompt: "Give me a laser file self-check for stroke settings, open paths, and text.",
        },
        {
          title: "Check artboard size and kerf logic",
          body: `Keep the file within the ${rules.laser_max} curriculum cap and decide whether fit or kerf compensation matters for your design.`,
          whyItMatters: "Laser projects fail when scale or tolerance decisions are left until after the cut.",
          quickChecks: [
            "The artboard fits the approved size cap.",
            "Joints or slots account for kerf if fit matters.",
          ],
          terms: ["artboard", "kerf", "tolerance"],
          prompt: `Help me check artboard size and kerf before I submit a ${yearLevel} laser job.`,
        },
      ]
    : machineFamily === "print"
    ? [
        {
          title: "Check printability, not just appearance",
          body: "A model can look complete and still fail because of manifold errors, thin walls, or support-heavy geometry.",
          whyItMatters: "A printable model has to survive slicing and handling, not only look complete in CAD.",
          quickChecks: [
            "The model is watertight and structurally realistic.",
            "Thin walls or support-heavy areas are intentional, not accidental.",
          ],
          terms: ["manifold", "wall thickness", "supports"],
          prompt: "Give me a 3D printability self-check before I upload.",
        },
        {
          title: "Show scale proof clearly",
          body: `Your print evidence should make the X, Y, and Z size unambiguous. For ${yearLevel}, the print cap is ${rules.print_max}.`,
          whyItMatters: "Screen appearance does not prove physical size. The workshop needs explicit scale evidence.",
          quickChecks: [
            "The dimension screenshot clearly shows X, Y, and Z.",
            "The reported size matches the intended workflow and use case.",
          ],
          terms: ["scale", "dimensions", "units"],
          prompt: `Explain how to prove the scale of a 3D print clearly for ${yearLevel}.`,
        },
        {
          title: "Check machine time and material realism",
          body: "Long prints, heavy supports, and fragile walls are design decisions, not only slicer problems.",
          whyItMatters: "Production feasibility is part of DT judgement, not an afterthought.",
          quickChecks: [
            "The print time and support demand are realistic for a school workshop.",
            "The geometry is strong enough for handling after printing.",
          ],
          terms: ["print time", "supports", "material use"],
          prompt: "Help me judge whether this 3D print is realistic for a school workshop workflow.",
        },
      ]
    : [
        {
          title: "Check whether someone else could review this without guessing",
          body: "A strong submission pack makes the design intent, pathway, and evidence legible to another person.",
          whyItMatters: "A reviewer can only respond to what the file and evidence actually communicate.",
          quickChecks: [
            "The file, title, and evidence explain what I am making.",
            "Another person could review this without chasing missing context.",
          ],
          terms: ["submission pack", "evidence", "design intent"],
          prompt: "How do I make a DT submission pack easier to review?",
        },
      ];

  const specialCheck = pathway === "special"
    ? [{
      title: "Justify why this needs the special pathway",
      body: "Extended work still needs a learning reason, a sponsoring teacher, and evidence that the workshop can review it responsibly.",
      whyItMatters: "Special requests still belong inside a school workflow and need clear learning value.",
      quickChecks: [
        "A sponsoring teacher is named clearly.",
        "I can explain why the standard pathway is not the right fit.",
      ],
      terms: ["special request", "pathway", "sponsorship"],
      prompt: "Help me explain why my job should use the special pathway.",
    }]
    : [];

  const commonMistakes = buildCommonMistakeGallery_([], yearLevel)
    .filter((entry) => machineFamily === "workflow" || entry.machineLabel.toLowerCase().includes(machineFamily))
    .slice(0, 3);

  return {
    machineFamily,
    headline: machine
      ? `Learn before you submit to ${machine.name}`
      : "Learn before you submit",
    checks: [...commonChecks, ...machineChecks, ...specialCheck],
    commonMistakes,
    machinePerspective,
  };
}

function machineFamilyForJob_(job) {
  const machine = MACHINES[job?.machine] || {};
  const kind = String(machine.kind || "").toLowerCase();
  if (kind.includes("laser")) return "laser";
  if (kind.includes("3d") || kind.includes("print")) return "print";
  return "workflow";
}

function normalizeStudentReflection(reflection) {
  const source = (reflection && typeof reflection === "object") ? reflection : {};
  const normalized = REFLECTION_FIELDS.reduce((acc, field) => {
    acc[field.id] = typeof source[field.id] === "string" ? source[field.id] : "";
    return acc;
  }, {});
  normalized.updated_at = typeof source.updated_at === "string" ? source.updated_at : "";
  return normalized;
}

function reflectionHasContent_(reflection) {
  const normalized = normalizeStudentReflection(reflection);
  return REFLECTION_FIELDS.some((field) => String(normalized[field.id] || "").trim().length > 0);
}

function reflectionEvidenceStats_(reflection) {
  const normalized = normalizeStudentReflection(reflection);
  const textEntries = REFLECTION_FIELDS
    .map((field) => String(normalized[field.id] || "").trim())
    .filter(Boolean);
  const filledFieldIds = REFLECTION_FIELDS
    .filter((field) => String(normalized[field.id] || "").trim().length > 0)
    .map((field) => field.id);
  const vocabularyTerms = String(normalized.vocabularyNowUnderstand || "")
    .split(/[,;\n]/)
    .map((term) => term.trim())
    .filter(Boolean);
  const filledFieldsCount = filledFieldIds.length;
  const totalChars = textEntries.reduce((sum, value) => sum + value.length, 0);
  const longResponsesCount = textEntries.filter((value) => value.length >= 48).length;
  const meaningfulFieldCount = textEntries.filter((value) => value.length >= 20).length;
  let engagementKey = "empty";
  let engagementLabel = "Not saved";
  if (filledFieldsCount >= 4) {
    engagementKey = "developed";
    engagementLabel = "Developed";
  } else if (filledFieldsCount >= 2) {
    engagementKey = "growing";
    engagementLabel = "Growing";
  } else if (filledFieldsCount >= 1) {
    engagementKey = "started";
    engagementLabel = "Started";
  }
  const summary = filledFieldsCount === 0
    ? "No reflection saved yet."
    : filledFieldsCount >= 4
    ? `This reflection captures what changed, the concept learned, why it matters, and what to check next time.`
    : filledFieldsCount >= 2
    ? `This reflection records part of the learning story, but it can still be strengthened into a fuller self-check.`
    : `This reflection has started, but it still reads more like a quick note than a reusable learning record.`;
  let qualityKey = "none";
  let qualityLabel = "No evidence";
  if (filledFieldsCount === 0) {
    qualityKey = "none";
    qualityLabel = "No evidence";
  } else if (filledFieldsCount >= 4 && (longResponsesCount >= 2 || totalChars >= 180 || vocabularyTerms.length >= 2)) {
    qualityKey = "meaningful";
    qualityLabel = "Meaningful reflection";
  } else if (filledFieldsCount >= 2 && (meaningfulFieldCount >= 2 || totalChars >= 90 || vocabularyTerms.length >= 1)) {
    qualityKey = "developing";
    qualityLabel = "Developing reflection";
  } else {
    qualityKey = "generic";
    qualityLabel = "Quick note";
  }
  const qualitySummary = qualityKey === "none"
    ? "No reflection evidence is recorded yet."
    : qualityKey === "meaningful"
    ? "This reads like reusable learning evidence: it explains the change, the concept, and the next habit."
    : qualityKey === "developing"
    ? "This reflection is useful, but it still needs more precise explanation or vocabulary to become strong evidence."
    : "This note shows that the student started reflecting, but it still needs detail to become reusable DT evidence.";
  return {
    normalized,
    filledFieldIds,
    filledFieldsCount,
    vocabularyTerms,
    totalChars,
    longResponsesCount,
    meaningfulFieldCount,
    engagementKey,
    engagementLabel,
    summary,
    qualityKey,
    qualityLabel,
    qualitySummary,
  };
}

function conceptMatchesIssue_(concept, issue) {
  if (!concept || !issue) return false;
  return (concept.relatedIssueCodes || []).includes(issue.code)
    || (concept.relatedFamilies || []).includes(issue.conceptFamily);
}

function conceptMatchesJob_(concept, job) {
  if (!concept || !job) return false;
  const issueMatch = getIssueRecordsForJob(job).some((issue) => conceptMatchesIssue_(concept, issue));
  if (issueMatch) return true;
  return (concept.relatedMachines || []).includes(machineFamilyForJob_(job));
}

function formatConceptMasteryStatus_(stat) {
  if (stat.activeCount > 0 && stat.signalCount >= 2) return { key: "revisit", label: "Revisit" };
  if (stat.activeCount > 0) return { key: "building", label: "Building now" };
  if (stat.readyEvidenceCount >= 2 && stat.reflectionCount > 0) return { key: "strong", label: "Strong signal" };
  if (stat.readyEvidenceCount > 0 && stat.signalCount > 0) return { key: "improving", label: "Improving" };
  if (stat.signalCount > 0 || stat.machineExposureCount > 0) return { key: "emerging", label: "Emerging" };
  if (stat.starter) return { key: "ready", label: "Ready to study" };
  return { key: "hidden", label: "Not surfaced yet" };
}

function formatMasteryBand_(stat) {
  if (stat.activeCount > 0 && stat.signalCount >= 2) return { key: "revisit", label: "Revisit" };
  if (stat.activeCount > 0) return { key: "building", label: "Building" };
  if (stat.readyEvidenceCount >= 2 && stat.reflectionCount > 0) return { key: "secure", label: "Secure" };
  if (stat.signalCount > 0 || stat.readyEvidenceCount > 0 || stat.machineExposureCount > 0) return { key: "emerging", label: "Emerging" };
  if (stat.starter) return { key: "starter", label: "Starter" };
  return { key: "hidden", label: "Hidden" };
}

function summarizeConceptSignal_(concept, stat) {
  const group = CONCEPT_GROUP_META[concept.group] || { title: concept.group };
  if (stat.statusKey === "revisit") {
    return `${stat.activeCount} open revision signal${stat.activeCount === 1 ? "" : "s"} currently point back to this ${group.title.toLowerCase()} idea.`;
  }
  if (stat.statusKey === "building") {
    return `This concept is active in your current revision loop, so it is the right place to slow down and build understanding.`;
  }
  if (stat.statusKey === "strong") {
    return `You have later ready-work evidence plus at least one reflection on this concept, so there is a strong applied-learning signal here.`;
  }
  if (stat.statusKey === "improving") {
    return `This concept has appeared before and later work suggests you are applying it more reliably.`;
  }
  if (stat.statusKey === "emerging") {
    return stat.signalCount > 0
      ? `This concept has appeared in your issue history, so it is worth naming and checking deliberately.`
      : `Your machine choices already make this concept relevant, even if no issue has surfaced it yet.`;
  }
  if (stat.statusKey === "ready") {
    return `This is a useful next study concept for ${stat.yearLevel || "your current pathway"}, even before the workshop has surfaced it through an issue.`;
  }
  return concept.definition;
}

function conceptTimelineForJobs_(jobs, concept) {
  const matchedJobs = (Array.isArray(jobs) ? jobs : []).filter((job) => conceptMatchesJob_(concept, job));
  const dated = matchedJobs
    .map((job) => ({
      job,
      ts: Date.parse(job?.updated_at || job?.submitted_at || job?.submitted || "") || 0,
    }))
    .filter((entry) => entry.ts > 0)
    .sort((a, b) => a.ts - b.ts);
  const ready = dated.filter((entry) => READY_STATES.includes(entry.job.state));
  return {
    firstSeenAt: dated[0]?.job?.submitted_at || dated[0]?.job?.updated_at || "",
    latestSignalAt: dated[dated.length - 1]?.job?.updated_at || dated[dated.length - 1]?.job?.submitted_at || "",
    latestAppliedAt: ready[ready.length - 1]?.job?.updated_at || ready[ready.length - 1]?.job?.submitted_at || "",
  };
}

function conceptPrerequisiteTitles_(conceptId) {
  return Object.values(DT_CONCEPTS)
    .filter((concept) => (concept.suggestedNextConcepts || []).includes(conceptId))
    .map((concept) => concept.title);
}

function conceptMachinePathways_(concept) {
  const labels = {
    laser: "Laser cutter pathway",
    print: "3D print pathway",
    workflow: "Workflow and submission pathway",
  };
  return uniqList_((concept.relatedMachines || []).map((machine) => labels[machine] || machine));
}

function summarizeConceptEvidence_(conceptSignal) {
  const parts = [];
  if (conceptSignal.exposureCount > 0) parts.push(`${conceptSignal.exposureCount} exposure signal${conceptSignal.exposureCount === 1 ? "" : "s"}`);
  if (conceptSignal.activeCount > 0) parts.push(`${conceptSignal.activeCount} currently active`);
  if (conceptSignal.demonstratedCount > 0) parts.push(`${conceptSignal.demonstratedCount} demonstrated signal${conceptSignal.demonstratedCount === 1 ? "" : "s"}`);
  if (conceptSignal.readyEvidenceCount > 0) parts.push(`${conceptSignal.readyEvidenceCount} later ready job${conceptSignal.readyEvidenceCount === 1 ? "" : "s"}`);
  if (conceptSignal.reflectionCount > 0) parts.push(`${conceptSignal.reflectionCount} reflection${conceptSignal.reflectionCount === 1 ? "" : "s"}`);
  if (parts.length === 0) return "Starter concept with no live evidence yet.";
  return parts.join(" · ");
}

function buildConceptExplorer_(conceptSignals, yearLevel) {
  const visibleConcepts = (conceptSignals || [])
    .filter((concept) => concept.statusKey !== "hidden" || concept.starter)
    .map((concept) => ({
      ...concept,
      prerequisiteConceptTitles: conceptPrerequisiteTitles_(concept.id),
      nextConceptTitles: (concept.suggestedNextConcepts || [])
        .map((conceptId) => (DT_CONCEPTS[conceptId] || {}).title)
        .filter(Boolean),
      machinePathways: conceptMachinePathways_(concept),
      vocabularyCluster: (concept.relatedTerms || []).slice(0, 6),
      evidenceSummary: summarizeConceptEvidence_(concept),
      yearRelevance: (STARTER_CONCEPTS_BY_YEAR[yearLevel] || []).includes(concept.id) ? "Year-level starter" : "Surfaced from workflow evidence",
    }));

  const groupOrder = ["foundations", "laser", "print", "workflow"];
  return groupOrder.map((groupKey) => ({
    key: groupKey,
    title: (CONCEPT_GROUP_META[groupKey] || {}).title || groupKey,
    body: (CONCEPT_GROUP_META[groupKey] || {}).body || "",
    concepts: visibleConcepts.filter((concept) => concept.group === groupKey),
  })).filter((group) => group.concepts.length > 0);
}

function buildConceptSignals_(jobs, yearLevel) {
  const safeJobs = Array.isArray(jobs) ? jobs.filter(Boolean) : [];
  const starterIds = STARTER_CONCEPTS_BY_YEAR[yearLevel] || STARTER_CONCEPTS_BY_YEAR.Y9 || [];
  const openJobs = safeJobs.filter((job) => OPEN_REVISION_STATES.includes(job.state));
  const readyJobs = safeJobs.filter((job) => READY_STATES.includes(job.state));

  const signals = Object.values(DT_CONCEPTS).map((concept) => {
    const issueMatches = safeJobs.flatMap((job) => getIssueRecordsForJob(job).filter((issue) => conceptMatchesIssue_(concept, issue)));
    const activeMatches = openJobs.flatMap((job) => getIssueRecordsForJob(job).filter((issue) => conceptMatchesIssue_(concept, issue)));
    const machineExposureCount = safeJobs.filter((job) => (concept.relatedMachines || []).includes(machineFamilyForJob_(job))).length;
    const readyEvidenceCount = readyJobs.filter((job) => conceptMatchesJob_(concept, job)).length;
    const reflectionCount = safeJobs.filter((job) => {
      if (!reflectionHasContent_(job.studentReflection)) return false;
      return conceptMatchesJob_(concept, job);
    }).length;
    const starter = starterIds.includes(concept.id);
    const stat = {
      signalCount: issueMatches.length,
      activeCount: activeMatches.length,
      machineExposureCount,
      readyEvidenceCount,
      reflectionCount,
      exposureCount: issueMatches.length + machineExposureCount,
      demonstratedCount: readyEvidenceCount + reflectionCount,
      starter,
      yearLevel: yearLevel || null,
    };
    const status = formatConceptMasteryStatus_(stat);
    const masteryBand = formatMasteryBand_(stat);
    const timeline = conceptTimelineForJobs_(safeJobs, concept);
    const studentCount = uniqList_(safeJobs.filter((job) => conceptMatchesJob_(concept, job)).map((job) => job.student || job.student_name || job.student_email || job.id)).length;
    return {
      ...concept,
      groupTitle: (CONCEPT_GROUP_META[concept.group] || {}).title || concept.group,
      signalCount: stat.signalCount,
      activeCount: stat.activeCount,
      machineExposureCount: stat.machineExposureCount,
      readyEvidenceCount: stat.readyEvidenceCount,
      reflectionCount: stat.reflectionCount,
      exposureCount: stat.exposureCount,
      demonstratedCount: stat.demonstratedCount,
      starter,
      studentsAffected: studentCount,
      statusKey: status.key,
      statusLabel: status.label,
      masteryBandKey: masteryBand.key,
      masteryBandLabel: masteryBand.label,
      repeatedStruggle: stat.signalCount >= 2 && stat.activeCount > 0,
      recentlyApplied: stat.readyEvidenceCount > 0,
      evidenceStageLabel: stat.demonstratedCount > 0
        ? "Demonstrated in later work"
        : stat.exposureCount > 0
        ? "Surfaced through feedback"
        : starter
        ? "Year-level starter"
        : "No evidence yet",
      firstSeenAt: timeline.firstSeenAt,
      latestSignalAt: timeline.latestSignalAt,
      latestAppliedAt: timeline.latestAppliedAt,
      prerequisiteConceptTitles: conceptPrerequisiteTitles_(concept.id),
      nextConceptTitles: (concept.suggestedNextConcepts || [])
        .map((conceptId) => (DT_CONCEPTS[conceptId] || {}).title)
        .filter(Boolean),
      machinePathways: conceptMachinePathways_(concept),
      summary: summarizeConceptSignal_(concept, { ...stat, statusKey: status.key }),
      evidenceSummary: summarizeConceptEvidence_({
        signalCount: stat.signalCount,
        activeCount: stat.activeCount,
        readyEvidenceCount: stat.readyEvidenceCount,
        reflectionCount: stat.reflectionCount,
        exposureCount: stat.exposureCount,
        demonstratedCount: stat.demonstratedCount,
      }),
      askPrompt: `Help me understand ${concept.title}. ${concept.selfCheck}`,
    };
  });

  const statusRank = { revisit: 6, building: 5, improving: 4, strong: 3, emerging: 2, ready: 1, hidden: 0 };
  const sorted = signals.slice().sort((a, b) => {
    return (statusRank[b.statusKey] || 0) - (statusRank[a.statusKey] || 0)
      || b.activeCount - a.activeCount
      || b.signalCount - a.signalCount
      || b.readyEvidenceCount - a.readyEvidenceCount
      || a.title.localeCompare(b.title);
  });

  return {
    all: sorted,
    featured: sorted.filter((concept) => concept.statusKey !== "hidden").slice(0, 8),
    coverageCount: sorted.filter((concept) => concept.signalCount > 0 || concept.activeCount > 0 || concept.readyEvidenceCount > 0).length,
  };
}

function getIssueCodesForJob(job) {
  return (Array.isArray(job?.issues) ? job.issues : [])
    .map(issue => typeof issue === "string" ? issue : issue?.code)
    .filter(Boolean);
}

function getIssueRecordsForJob(job) {
  return getIssueCodesForJob(job).map(code => ISSUE_CODES[code]).filter(Boolean);
}

function jobRecencyScore(job) {
  return Date.parse(job?.updated_at || job?.submitted_at || job?.submitted || "") || 0;
}

function formatLearningStatus_(surfacedCount, activeCount, evidenceCount) {
  if (activeCount > 0) return { key: "current-focus", label: "Current focus" };
  if (surfacedCount > 0 && evidenceCount > 0) return { key: "applying", label: "Applying" };
  if (surfacedCount > 0) return { key: "building", label: "Building" };
  return { key: "not-started", label: "Not surfaced yet" };
}

function deriveStudentLearningProfile(jobs, yearLevel) {
  const safeJobs = Array.isArray(jobs) ? jobs.filter(Boolean) : [];
  const allIssueRecords = safeJobs.flatMap(getIssueRecordsForJob);
  const openJobs = safeJobs
    .filter(job => OPEN_REVISION_STATES.includes(job.state) && getIssueCodesForJob(job).length > 0)
    .slice()
    .sort((a, b) => jobRecencyScore(b) - jobRecencyScore(a));
  const openIssueRecords = openJobs.flatMap(getIssueRecordsForJob);
  const readyJobs = safeJobs.filter(job => READY_STATES.includes(job.state));
  const revisionJobs = safeJobs.filter(job => getIssueCodesForJob(job).length > 0);
  const machineKindsExplored = uniqList_(safeJobs.map(job => (MACHINES[job.machine] || {}).kind || null));
  const machinesExplored = uniqList_(safeJobs.map(job => (MACHINES[job.machine] || {}).name || null));
  const vocabTerms = uniqList_(allIssueRecords.flatMap(issue => issue.dtTerms || []));
  const reflectionJobs = safeJobs.filter((job) => reflectionHasContent_(job.studentReflection));
  const conceptSignals = buildConceptSignals_(safeJobs, yearLevel);
  const familyStatsMap = {};
  const dimensionStats = Object.keys(LEARNING_DIMENSIONS).reduce((acc, key) => {
    acc[key] = { surfacedCount: 0, activeCount: 0, evidenceCount: 0, terms: [], nextFocus: "" };
    return acc;
  }, {});

  allIssueRecords.forEach((issue) => {
    if (!familyStatsMap[issue.conceptFamily]) {
      familyStatsMap[issue.conceptFamily] = {
        key: issue.conceptFamily,
        title: issue.familyTitle,
        count: 0,
        openCount: 0,
        dtTerms: [],
        whyItMatters: issue.whyItMatters,
        nextStudyStep: issue.nextStudyStep,
        machineContext: issue.machineContext,
        conceptTitles: [],
        issueCodes: [],
      };
    }
    const family = familyStatsMap[issue.conceptFamily];
    family.count += 1;
    family.dtTerms.push(...(issue.dtTerms || []));
    family.conceptTitles.push(issue.conceptTitle);
    family.issueCodes.push(issue.code);
    (issue.progressDimensions || []).forEach((dimensionId) => {
      const stat = dimensionStats[dimensionId];
      if (!stat) return;
      stat.surfacedCount += 1;
      stat.terms.push(...(issue.dtTerms || []));
      if (!stat.nextFocus) stat.nextFocus = issue.nextStudyStep;
    });
  });

  openIssueRecords.forEach((issue) => {
    const family = familyStatsMap[issue.conceptFamily];
    if (family) family.openCount += 1;
    (issue.progressDimensions || []).forEach((dimensionId) => {
      const stat = dimensionStats[dimensionId];
      if (!stat) return;
      stat.activeCount += 1;
      stat.nextFocus = issue.nextStudyStep || stat.nextFocus;
    });
  });

  Object.keys(dimensionStats).forEach((dimensionId) => {
    const stat = dimensionStats[dimensionId];
    stat.terms = uniqList_(stat.terms);
    stat.evidenceCount = Math.max(stat.surfacedCount - stat.activeCount, 0);
  });

  dimensionStats.machine_literacy.evidenceCount = Math.max(dimensionStats.machine_literacy.evidenceCount, machinesExplored.length);
  dimensionStats.fabrication_vocabulary.evidenceCount = Math.max(dimensionStats.fabrication_vocabulary.evidenceCount, vocabTerms.length);
  dimensionStats.submission_readiness.evidenceCount = Math.max(dimensionStats.submission_readiness.evidenceCount, readyJobs.length);
  dimensionStats.revision_skill.evidenceCount = Math.max(dimensionStats.revision_skill.evidenceCount, Math.max(revisionJobs.length - openJobs.length, 0));
  dimensionStats.self_correction_habits.evidenceCount = Math.max(dimensionStats.self_correction_habits.evidenceCount, Math.max(readyJobs.length - openJobs.length, 0));

  const familyStats = Object.values(familyStatsMap)
    .map((family) => ({
      ...family,
      dtTerms: uniqList_(family.dtTerms),
      conceptTitles: uniqList_(family.conceptTitles),
      issueCodes: uniqList_(family.issueCodes),
    }))
    .sort((a, b) => b.openCount - a.openCount || b.count - a.count || a.title.localeCompare(b.title));

  const latestOpenJob = openJobs[0] || null;
  const currentIssue = latestOpenJob ? getIssueRecordsForJob(latestOpenJob)[0] || null : null;
  const currentFocus = currentIssue ? {
    key: currentIssue.conceptFamily,
    title: currentIssue.conceptTitle,
    familyTitle: currentIssue.familyTitle,
    whyItMatters: currentIssue.whyItMatters,
    dtTerms: currentIssue.dtTerms,
    nextStudyStep: currentIssue.nextStudyStep,
    relatedChecks: currentIssue.relatedChecks,
    issueCode: currentIssue.code,
    machineContext: currentIssue.machineContext,
    submissionImpactLabel: currentIssue.submissionImpactLabel,
  } : null;
  const repeatedFamily = familyStats.find(family => family.count >= 2) || null;
  const latestReflectionJob = reflectionJobs
    .slice()
    .sort((a, b) => {
      const left = Date.parse(a?.studentReflection?.updated_at || a?.updated_at || 0) || 0;
      const right = Date.parse(b?.studentReflection?.updated_at || b?.updated_at || 0) || 0;
      return right - left;
    })[0] || null;
  const latestReflection = latestReflectionJob ? {
    ...normalizeStudentReflection(latestReflectionJob.studentReflection),
    jobId: latestReflectionJob.id,
    jobTitle: latestReflectionJob.title,
    state: latestReflectionJob.state,
  } : null;
  const latestReflectionEvidence = reflectionEvidenceStats_(latestReflection);
  const recommendedFocus = currentFocus || (repeatedFamily ? {
    key: repeatedFamily.key,
    title: repeatedFamily.title,
    whyItMatters: repeatedFamily.whyItMatters,
    dtTerms: repeatedFamily.dtTerms,
    nextStudyStep: repeatedFamily.nextStudyStep,
    machineContext: repeatedFamily.machineContext,
  } : familyStats[0] ? {
    key: familyStats[0].key,
    title: familyStats[0].title,
    whyItMatters: familyStats[0].whyItMatters,
    dtTerms: familyStats[0].dtTerms,
    nextStudyStep: familyStats[0].nextStudyStep,
    machineContext: familyStats[0].machineContext,
  } : null);

  const dimensionSummaries = {
    cad_cam_understanding: (stat) => stat.surfacedCount > 0
      ? `${stat.surfacedCount} concept-linked CAD/CAM signal${stat.surfacedCount === 1 ? "" : "s"} surfaced${stat.activeCount ? ` · ${stat.activeCount} still active` : ""}`
      : `No CAD/CAM evidence yet for ${yearLevel || "this student"}.`,
    machine_literacy: (stat) => machinesExplored.length > 0
      ? `${machinesExplored.length} machine pathway${machinesExplored.length === 1 ? "" : "s"} explored${stat.activeCount ? ` · ${stat.activeCount} active machine-related blocker${stat.activeCount === 1 ? "" : "s"}` : ""}`
      : "No machine evidence yet.",
    file_readiness: (stat) => stat.surfacedCount > 0 || readyJobs.length > 0
      ? `${readyJobs.length} ready job${readyJobs.length === 1 ? "" : "s"} and ${stat.activeCount} current file blocker${stat.activeCount === 1 ? "" : "s"}`
      : "No file-readiness evidence yet.",
    revision_skill: (stat) => revisionJobs.length > 0
      ? `${revisionJobs.length} revision round${revisionJobs.length === 1 ? "" : "s"} surfaced${openJobs.length ? ` · ${openJobs.length} still open` : " · no open revision right now"}`
      : "No revision history yet.",
    fabrication_vocabulary: () => vocabTerms.length > 0
      ? `${vocabTerms.length} DT term${vocabTerms.length === 1 ? "" : "s"} surfaced through your feedback history`
      : "No DT vocabulary surfaced from issue history yet.",
    submission_readiness: (stat) => readyJobs.length > 0 || stat.activeCount > 0
      ? `${readyJobs.length} job${readyJobs.length === 1 ? "" : "s"} have cleared review or better${stat.activeCount ? ` · ${stat.activeCount} current readiness blocker${stat.activeCount === 1 ? "" : "s"}` : ""}`
      : "No review-readiness evidence yet.",
    self_correction_habits: () => repeatedFamily
      ? `Repeated pattern detected in ${repeatedFamily.title.toLowerCase()} (${repeatedFamily.count} signals)`
      : openJobs.length > 0
      ? "Use the current revision as a pre-submit checklist for the next attempt."
      : "No repeated misconception signal is showing right now.",
  };

  const dimensions = Object.entries(LEARNING_DIMENSIONS).map(([id, meta]) => {
    const stat = dimensionStats[id];
    const status = formatLearningStatus_(stat.surfacedCount, stat.activeCount, stat.evidenceCount);
    return {
      id,
      label: meta.label,
      body: meta.body,
      statusKey: status.key,
      statusLabel: status.label,
      surfacedCount: stat.surfacedCount,
      activeCount: stat.activeCount,
      evidenceCount: stat.evidenceCount,
      terms: stat.terms.slice(0, 6),
      summary: (dimensionSummaries[id] || (() => meta.body))(stat),
      nextFocus: stat.nextFocus || recommendedFocus?.nextStudyStep || meta.body,
    };
  });

  const conceptExplorer = buildConceptExplorer_(conceptSignals.all, yearLevel);
  const studyPathways = buildStudyPathways_(conceptSignals.all, yearLevel);
  const commonMistakes = buildCommonMistakeGallery_(safeJobs, yearLevel);
  const demonstratedConceptCount = conceptSignals.all.filter((concept) => concept.demonstratedCount > 0).length;
  const activeConceptCount = conceptSignals.all.filter((concept) => concept.activeCount > 0).length;
  const reflectionQuality = reflectionJobs.map((job) => reflectionEvidenceStats_(job.studentReflection));
  const meaningfulReflectionCount = reflectionQuality.filter((entry) => entry.qualityKey === "meaningful").length;
  const genericReflectionCount = reflectionQuality.filter((entry) => entry.qualityKey === "generic").length;
  const onboardingMissions = [
    {
      id: "study-cad-cam",
      title: "Understand the path from CAD to CAM",
      body: "Learn how editable geometry becomes a machine-readable process before you worry about queue states.",
      prompt: "Teach me the journey from CAD to CAM using DT examples.",
    },
    {
      id: "predict-one-mistake",
      title: "Predict one likely mistake before you upload",
      body: commonMistakes[0]
        ? `Start with ${commonMistakes[0].title} and learn how to catch it earlier.`
        : "Open a common-mistake card and practise one pre-submit check before your next upload.",
      prompt: commonMistakes[0]?.askPrompt || "Show me one common DT submission mistake and how to catch it earlier.",
    },
    {
      id: "build-self-check",
      title: "Build a reusable self-check habit",
      body: latestReflectionEvidence?.qualityKey === "meaningful"
        ? "You already have reflection evidence. Turn that into a repeatable pre-submit routine."
        : "Use one revision lesson to build a next-time check, even if you are not submitting today.",
      prompt: "Help me turn workshop feedback into a reusable self-check habit.",
    },
  ];
  const evidenceLedger = [
    {
      label: "Concepts with live evidence",
      value: `${conceptSignals.coverageCount}`,
      detail: "Concepts surfaced by issue history, ready-work evidence, or active machine pathways.",
    },
    {
      label: "Demonstrated concepts",
      value: `${demonstratedConceptCount}`,
      detail: demonstratedConceptCount > 0
        ? "These concepts have later ready work or saved reflection evidence, not just exposure through issues."
        : "No concept has demonstrated evidence yet beyond exposure through workflow issues.",
    },
    {
      label: "Active blockers",
      value: `${activeConceptCount}`,
      detail: activeConceptCount > 0
        ? "These concepts are still active inside open revision loops, so they should shape the next study move."
        : "No concept is currently blocked by an open revision loop.",
    },
    {
      label: "Reflection quality",
      value: reflectionJobs.length > 0 ? `${meaningfulReflectionCount} meaningful` : "0",
      detail: reflectionJobs.length > 0
        ? `${meaningfulReflectionCount} meaningful reflection record${meaningfulReflectionCount === 1 ? "" : "s"} and ${genericReflectionCount} quick note${genericReflectionCount === 1 ? "" : "s"} are visible right now.`
        : "No reflection evidence recorded yet.",
    },
    {
      label: "Repeated misconception families",
      value: `${familyStats.filter((family) => family.count >= 2).length}`,
      detail: repeatedFamily
        ? `${repeatedFamily.title} is the clearest repeat pattern right now.`
        : "No repeated misconception family is dominant right now.",
    },
  ];

  return {
    jobsCount: safeJobs.length,
    yearLevel: yearLevel || null,
    dimensions,
    familyStats,
    masteryMap: conceptSignals.all,
    featuredConcepts: conceptSignals.featured,
    conceptCoverageCount: conceptSignals.coverageCount,
    currentFocus,
    repeatedFamily,
    recommendedFocus,
    revisionJobsCount: revisionJobs.length,
    openRevisions: openJobs.length,
    readyJobsCount: readyJobs.length,
    completedJobsCount: safeJobs.filter(job => job.state === "completed").length,
    vocabTerms,
    machineKindsExplored,
    machinesExplored,
    reflectionCount: reflectionJobs.length,
    latestReflection,
    latestReflectionEvidence,
    conceptExplorer,
    studyPathways,
    commonMistakes,
    onboardingMissions,
    evidenceLedger,
    reflectionNote: reflectionJobs.length > 0
      ? `${reflectionJobs.length} job${reflectionJobs.length === 1 ? " has" : "s have"} saved student reflection notes.`
      : "Reflection notes will appear here once you save a revision reflection.",
    progressNote: "These are derived learning signals based on issue history, workflow states, and optional student reflections. They are not grades or guaranteed mastery claims.",
  };
}

function deriveClassLearningSignals(jobs) {
  const safeJobs = Array.isArray(jobs) ? jobs.filter(Boolean) : [];
  const familyStatsMap = {};
  const studentStats = {};

  safeJobs.forEach((job) => {
    const studentKey = job.student_email || job.student || job.id;
    if (!studentStats[studentKey]) {
      studentStats[studentKey] = {
        key: studentKey,
        name: job.student || job.student_email || studentKey,
        familyCounts: {},
        jobs: [],
      };
    }
    const student = studentStats[studentKey];
    const issues = getIssueRecordsForJob(job);
    student.jobs.push({
      state: job.state,
      score: jobRecencyScore(job),
      issueCount: issues.length,
      machine: job.machine,
      title: job.title,
    });
    issues.forEach((issue) => {
      if (!familyStatsMap[issue.conceptFamily]) {
        familyStatsMap[issue.conceptFamily] = {
          key: issue.conceptFamily,
          title: issue.familyTitle,
          count: 0,
          openCount: 0,
          students: [],
          dtTerms: [],
          whyItMatters: issue.whyItMatters,
          nextStudyStep: issue.nextStudyStep,
          machineContext: issue.machineContext,
        };
      }
      const family = familyStatsMap[issue.conceptFamily];
      family.count += 1;
      if (OPEN_REVISION_STATES.includes(job.state)) family.openCount += 1;
      family.students.push(student.name);
      family.dtTerms.push(...(issue.dtTerms || []));
      student.familyCounts[issue.conceptFamily] = (student.familyCounts[issue.conceptFamily] || 0) + 1;
    });
  });

  const topFamilies = Object.values(familyStatsMap)
    .map((family) => ({
      ...family,
      dtTerms: uniqList_(family.dtTerms),
      studentsAffected: uniqList_(family.students).length,
    }))
    .sort((a, b) => b.openCount - a.openCount || b.count - a.count || a.title.localeCompare(b.title));

  const repeatedStudents = Object.values(studentStats)
    .map((student) => {
      const topRepeated = Object.entries(student.familyCounts).sort((a, b) => b[1] - a[1])[0] || null;
      if (!topRepeated || topRepeated[1] < 2) return null;
      const familyMeta = ISSUE_FAMILY_META[topRepeated[0]] || { title: topRepeated[0] };
      return {
        name: student.name,
        familyKey: topRepeated[0],
        familyTitle: familyMeta.title,
        count: topRepeated[1],
        openJobs: student.jobs.filter(job => OPEN_REVISION_STATES.includes(job.state)).length,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const improvingStudents = Object.values(studentStats)
    .map((student) => {
      const revisionScores = student.jobs
        .filter(job => OPEN_REVISION_STATES.includes(job.state) || job.issueCount > 0)
        .map(job => job.score)
        .filter(Boolean);
      const latestRevisionScore = revisionScores.length ? Math.max(...revisionScores) : 0;
      if (!latestRevisionScore) return null;
      const laterReadyJobs = student.jobs.filter(job => READY_STATES.includes(job.state) && job.score >= latestRevisionScore);
      if (laterReadyJobs.length === 0) return null;
      const latestReady = laterReadyJobs.slice().sort((a, b) => b.score - a.score)[0];
      return {
        name: student.name,
        successCount: laterReadyJobs.length,
        latestState: latestReady.state,
        latestJobTitle: latestReady.title,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.successCount - a.successCount || a.name.localeCompare(b.name));

  const topConcepts = Object.values(DT_CONCEPTS)
    .map((concept) => {
      const matchedJobs = safeJobs.filter((job) => conceptMatchesJob_(concept, job));
      const issueCount = safeJobs.reduce((total, job) => {
        return total + getIssueRecordsForJob(job).filter((issue) => conceptMatchesIssue_(concept, issue)).length;
      }, 0);
      const openCount = safeJobs.reduce((total, job) => {
        if (!OPEN_REVISION_STATES.includes(job.state)) return total;
        return total + getIssueRecordsForJob(job).filter((issue) => conceptMatchesIssue_(concept, issue)).length;
      }, 0);
      if (issueCount === 0) return null;
      const studentsAffected = uniqList_(matchedJobs.map((job) => job.student || job.student_name || job.student_email || job.id)).length;
      const reflectionCount = matchedJobs.filter((job) => reflectionHasContent_(job.studentReflection)).length;
      return {
        key: concept.id,
        title: concept.title,
        whyItMatters: concept.whyItMatters,
        dtTerms: concept.relatedTerms,
        nextStudyStep: concept.selfCheck,
        count: issueCount,
        openCount,
        studentsAffected,
        reflectionCount,
        groupTitle: (CONCEPT_GROUP_META[concept.group] || {}).title || concept.group,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.openCount - a.openCount || b.count - a.count || a.title.localeCompare(b.title));

  const machineGapLabels = {
    laser: "Laser cutter literacy gap",
    print: "3D print literacy gap",
    workflow: "Workflow and evidence gap",
  };
  const machineGapSignals = Object.values(safeJobs.reduce((acc, job) => {
    const issueCount = getIssueCodesForJob(job).length;
    if (!issueCount || !OPEN_REVISION_STATES.includes(job.state)) return acc;
    const family = machineFamilyForJob_(job);
    if (!acc[family]) {
      acc[family] = {
        key: family,
        title: machineGapLabels[family] || family,
        openJobs: 0,
        issueCount: 0,
        students: [],
      };
    }
    acc[family].openJobs += 1;
    acc[family].issueCount += issueCount;
    acc[family].students.push(job.student || job.student_name || job.student_email || job.id);
    return acc;
  }, {}))
    .map((entry) => ({
      ...entry,
      studentsAffected: uniqList_(entry.students).length,
    }))
    .sort((a, b) => b.openJobs - a.openJobs || b.issueCount - a.issueCount || a.title.localeCompare(b.title));

  const reflectionJobs = safeJobs.filter((job) => reflectionHasContent_(job.studentReflection));
  const openRevisionJobs = safeJobs.filter((job) => OPEN_REVISION_STATES.includes(job.state) && getIssueCodesForJob(job).length > 0);
  const reflectionEvidence = reflectionJobs.map((job) => ({
    jobId: job.id,
    student: job.student || job.student_name || job.student_email || job.id,
    stats: reflectionEvidenceStats_(job.studentReflection),
  }));
  const reflectionCoverage = {
    totalReflections: reflectionJobs.length,
    openJobsWithReflection: openRevisionJobs.filter((job) => reflectionHasContent_(job.studentReflection)).length,
    openJobsWithoutReflection: openRevisionJobs.filter((job) => !reflectionHasContent_(job.studentReflection)).length,
    studentsWithReflection: uniqList_(reflectionJobs.map((job) => job.student || job.student_name || job.student_email || job.id)).length,
  };
  const reflectionSignals = {
    developed: reflectionEvidence.filter((entry) => entry.stats.engagementKey === "developed").length,
    growing: reflectionEvidence.filter((entry) => entry.stats.engagementKey === "growing").length,
    started: reflectionEvidence.filter((entry) => entry.stats.engagementKey === "started").length,
    meaningful: reflectionEvidence.filter((entry) => entry.stats.qualityKey === "meaningful").length,
    developing: reflectionEvidence.filter((entry) => entry.stats.qualityKey === "developing").length,
    generic: reflectionEvidence.filter((entry) => entry.stats.qualityKey === "generic").length,
  };
  const instructionalPriorities = (topConcepts[0] ? topConcepts : topFamilies).slice(0, 4).map((entry, index) => ({
    key: entry.key,
    title: entry.title,
    urgency: entry.openCount >= 3 || entry.studentsAffected >= 3 ? "High" : index === 0 ? "High" : "Medium",
    studentsAffected: entry.studentsAffected || 0,
    openCount: entry.openCount || 0,
    reflectionCount: entry.reflectionCount || 0,
    evidenceStageLabel: (entry.reflectionCount || 0) > 0 ? "Reflection-backed" : "Exposure-led",
    nextStudyStep: entry.nextStudyStep || entry.selfCheck || "Use this concept in the next reteach cycle.",
    whyItMatters: entry.whyItMatters || "",
  }));

  return {
    topFamilies,
    topConcepts,
    repeatedStudents,
    improvingStudents,
    machineGapSignals,
    reflectionCoverage,
    reflectionSignals,
    instructionalPriorities,
    reteachFocus: topConcepts[0] || topFamilies[0] || null,
    totalStudents: Object.keys(studentStats).length,
    progressNote: "Teacher and admin learning signals are derived from issue history, workflow states, and saved student reflections. They highlight patterns, not grades.",
  };
}

  const demoJob = (job) => {
    const merged = {
      pathway: "dt",
      issues: [],
      issuePins: [],
      studentReflection: null,
      note: "",
      reviewer: "—",
      reviewer_email: "",
      teacher_email: "",
      dueBack: "—",
      queuePos: null,
      queueTotal: null,
      progress: null,
      file_name: "",
      file_size_kb: null,
      dimensions: "",
      storage_path: "",
      preview_label: "",
      thumbnail_drive_id: "",
      thumbnail_name: "",
      updated_at: job.updated_at || job.submitted_at || "",
      ...job,
    };
    return merged;
  };

  const DEMO_JOBS = [
    demoJob({
      id: "J-2041",
      student: "Maya Iqbal",
      student_email: "maya.iqbal@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Nameplate prototype",
      machine: "laser_gcc_mercury",
      material: "3mm MDF",
      file_drive_id: "demo-j2041-file",
      file_name: "iqbal_nameplate_v1.afdesign",
      file_size_kb: 428,
      dimensions: "142 × 48 mm artboard",
      storage_path: "2026-04/maya.iqbal@demo.school/J-2041/iqbal_nameplate_v1.afdesign",
      preview_label: "Laser prototype from Maya's first successful workshop cycle",
      submitted: "Thu 09 Apr, 14:02",
      submitted_at: "2026-04-09T06:02:00.000Z",
      updated_at: "2026-04-10T07:40:00.000Z",
      state: "completed",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      brief: "A small desktop nameplate used as the first laser-cut prototype before moving to the larger wall piece.",
    }),
    demoJob({
      id: "J-2042",
      student: "Noah Park",
      student_email: "noah.park@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Phone stand prototype",
      machine: "printer_guider",
      material: "PLA, white",
      file_drive_id: "demo-j2042-file",
      file_name: "park_phone-stand_beta.stl",
      file_size_kb: 911,
      dimensions: "128 × 74 × 86 mm",
      storage_path: "2026-04/noah.park@demo.school/J-2042/park_phone-stand_beta.stl",
      thumbnail_drive_id: "demo-j2042-dims",
      thumbnail_name: "park_phone-stand_dims.png",
      preview_label: "3D print concept missing proof of scale",
      submitted: "Thu 09 Apr, 13:58",
      submitted_at: "2026-04-09T05:58:00.000Z",
      updated_at: "2026-04-10T02:12:00.000Z",
      state: "needs_fix",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      issues: ["P3_NON_MANIFOLD", "P3_MISSING_DIMENSIONS"],
      issuePins: [
        { code: "P3_NON_MANIFOLD", x: 0.46, y: 0.47 },
        { code: "P3_MISSING_DIMENSIONS", x: 0.85, y: 0.14 },
      ],
      note: "Repair the mesh first, then re-upload with a dimension screenshot so we can confirm the stand still fits the cable slot.",
      brief: "Early 3D-printed concept for a fold-flat phone stand with cable access.",
      dueBack: "Mon 20 Apr",
    }),
    demoJob({
      id: "J-2043",
      student: "Maya Iqbal",
      student_email: "maya.iqbal@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Celtic knot wall piece",
      machine: "laser_gcc_spirit",
      material: "3mm Birch ply",
      file_drive_id: "demo-j2043-file",
      file_name: "iqbal_celtic-knot_panel_v4.afdesign",
      file_size_kb: 1842,
      dimensions: "312 × 280 mm artboard",
      storage_path: "2026-04/maya.iqbal@demo.school/J-2043/iqbal_celtic-knot_panel_v4.afdesign",
      preview_label: "Affinity file with embedded raster reference and oversize artboard",
      submitted: "Mon 13 Apr, 09:14",
      submitted_at: "2026-04-13T01:14:00.000Z",
      updated_at: "2026-04-14T03:22:00.000Z",
      state: "needs_fix",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      issues: ["LC_PIXEL_LAYER_FOUND", "LC_SIZE_OVER_YEAR_LIMIT", "LC_KERF_NOT_ACCOUNTED", "LC_FILENAME_UNCLEAR"],
      issuePins: [
        { code: "LC_PIXEL_LAYER_FOUND", x: 0.37, y: 0.51 },
        { code: "LC_SIZE_OVER_YEAR_LIMIT", x: 0.11, y: 0.11 },
        { code: "LC_KERF_NOT_ACCOUNTED", x: 0.78, y: 0.42 },
        { code: "LC_FILENAME_UNCLEAR", x: 0.51, y: 0.90 },
      ],
      note: "The cultural-pattern idea is strong. Fix the raster layer, resize it to the Y9 cap, and tighten the joint widths before we cut the full panel.",
      brief: "A decorative wall panel based on repeating Celtic-knot geometry for the Y9 cultural pattern project.",
      dueBack: "Tue 21 Apr",
      studentReflection: {
        whatChanged: "I retraced the knot reference as curves, resized the artboard to the Y9 limit, and I am re-measuring the finger joints before exporting again.",
        conceptLearned: "I understand better that vector geometry and kerf planning are part of fabrication, not just drawing neatly.",
        whyItMatters: "The laser only follows clean vector paths, and slot sizes change when the beam removes material.",
        nextTimeCheck: "Before I submit again, I will check the layers panel, artboard size, and one measured test slot instead of assuming the screen version is enough.",
        vocabularyNowUnderstand: "vector, raster, kerf, tolerance, artboard",
        updated_at: "2026-04-20T10:18:00.000Z",
      },
      teacher_follow_up: {
        teacher: "Ms Ng",
        when: "Tue 21 Apr · advisory before period 1",
        note: "Bring the Affinity file. We will trace one motif together, then you finish the kerf edits yourself before resubmitting.",
      },
    }),
    demoJob({
      id: "J-2044",
      student: "Alia Chen",
      student_email: "alia.chen@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Jewellery pendant",
      machine: "printer_k2",
      material: "PLA, silver",
      file_drive_id: "demo-j2044-file",
      file_name: "chen_pendant_v2.3mf",
      file_size_kb: 1360,
      dimensions: "42 × 42 × 4 mm",
      storage_path: "2026-04/alia.chen@demo.school/J-2044/chen_pendant_v2.3mf",
      thumbnail_drive_id: "demo-j2044-dims",
      thumbnail_name: "chen_pendant_dims.png",
      preview_label: "Completed 3D print with dimension proof captured at submission",
      submitted: "Mon 13 Apr, 10:12",
      submitted_at: "2026-04-13T02:12:00.000Z",
      updated_at: "2026-04-15T09:10:00.000Z",
      state: "completed",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      brief: "Small printed pendant exploring radial symmetry for the Y9 identity project.",
    }),
    demoJob({
      id: "J-2047",
      student: "Maya Iqbal",
      student_email: "maya.iqbal@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Gear train test piece",
      machine: "printer_k2",
      material: "PLA, grey",
      file_drive_id: "demo-j2047-file",
      file_name: "iqbal_gear-train_fit-test.stl",
      file_size_kb: 2204,
      dimensions: "84 × 46 × 19 mm",
      storage_path: "2026-04/maya.iqbal@demo.school/J-2047/iqbal_gear-train_fit-test.stl",
      thumbnail_drive_id: "demo-j2047-dims",
      thumbnail_name: "iqbal_gear-train_dims.png",
      preview_label: "Queued 3D fit-test with verified scale screenshot",
      submitted: "Tue 14 Apr, 11:47",
      submitted_at: "2026-04-14T03:47:00.000Z",
      updated_at: "2026-04-18T02:25:00.000Z",
      state: "in_queue",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      note: "Approved for batch print after the dimension screenshot matched the CAD file.",
      brief: "A quick-fit test piece to check whether the gear train housing clears the axle spacing before final assembly.",
      queuePos: 4,
      queueTotal: 11,
    }),
    demoJob({
      id: "J-2048",
      student: "Theo Lind",
      student_email: "theo.lind@demo.school",
      year: "Y12",
      class: "12-DT",
      title: "Exhibition sign",
      pathway: "special",
      machine: "laser_gcc_spirit",
      material: "6mm Ply",
      file_drive_id: "demo-j2048-file",
      file_name: "lind_exhibition-sign_final.afdesign",
      file_size_kb: 3110,
      dimensions: "610 × 390 mm artboard",
      storage_path: "2026-04/theo.lind@demo.school/J-2048/lind_exhibition-sign_final.afdesign",
      preview_label: "Senior exhibition sign currently on the Spirit LS Pro",
      submitted: "Tue 14 Apr, 16:02",
      submitted_at: "2026-04-14T08:02:00.000Z",
      updated_at: "2026-04-18T02:38:00.000Z",
      state: "in_production",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      brief: "Large-format exhibition sign for the senior showcase with engraved typography and stand tabs.",
      teacher_email: "mr.ho@demo.school",
      progress: 0.6,
      note: "Sheet loaded and first pass complete. Final stand tabs are cutting in the second batch.",
    }),
    demoJob({
      id: "J-2049",
      student: "Jordan Mwangi",
      student_email: "jordan.mwangi@demo.school",
      year: "Y10",
      class: "10A-DT",
      title: "Speaker grille",
      machine: "laser_gcc_spirit",
      material: "3mm Acrylic black",
      file_drive_id: "demo-j2049-file",
      file_name: "mwangi_speaker-grille_v3.afdesign",
      file_size_kb: 907,
      dimensions: "188 × 96 mm artboard",
      storage_path: "2026-04/jordan.mwangi@demo.school/J-2049/mwangi_speaker-grille_v3.afdesign",
      preview_label: "Approved acrylic grille ready to queue with the next black-acrylic batch",
      submitted: "Wed 15 Apr, 08:31",
      submitted_at: "2026-04-15T00:31:00.000Z",
      updated_at: "2026-04-16T05:45:00.000Z",
      state: "approved",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      brief: "Front grille panel for a portable Bluetooth speaker enclosure.",
      note: "Approved after text was converted to curves and the cut colour mapping was corrected.",
    }),
    demoJob({
      id: "J-2050",
      student: "Priya Shah",
      student_email: "priya.shah@demo.school",
      year: "Y11",
      class: "11B-DT",
      title: "Coursework chassis",
      machine: "printer_guider",
      material: "PLA, white",
      file_drive_id: "demo-j2050-file",
      file_name: "shah_coursework-chassis_v6.stl",
      file_size_kb: 4940,
      dimensions: "182 × 116 × 52 mm",
      storage_path: "2026-04/priya.shah@demo.school/J-2050/shah_coursework-chassis_v6.stl",
      thumbnail_drive_id: "demo-j2050-dims",
      thumbnail_name: "shah_coursework-chassis_dims.png",
      preview_label: "New Y11 coursework print awaiting first technician review",
      submitted: "Wed 15 Apr, 08:45",
      submitted_at: "2026-04-15T00:45:00.000Z",
      updated_at: "2026-04-15T00:45:00.000Z",
      state: "submitted",
      brief: "Main chassis for a Y11 coursework prototype, sized to fit the sensor bay and battery tray.",
      note: "Queued for first-pass review with coursework priority noted.",
    }),
    demoJob({
      id: "J-2051",
      student: "Luca Ferreira",
      student_email: "luca.ferreira@demo.school",
      year: "Y6",
      class: "6A-DT",
      title: "Butterfly bookmark",
      machine: "laser_gcc_mercury",
      material: "3mm MDF",
      file_drive_id: "demo-j2051-file",
      file_name: "ferreira_butterfly-bookmark.svg",
      file_size_kb: 142,
      dimensions: "150 × 42 mm artboard",
      storage_path: "2026-04/luca.ferreira@demo.school/J-2051/ferreira_butterfly-bookmark.svg",
      preview_label: "Introductory Y6 laser project completed cleanly",
      submitted: "Thu 16 Apr, 13:15",
      submitted_at: "2026-04-16T05:15:00.000Z",
      updated_at: "2026-04-17T03:05:00.000Z",
      state: "completed",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      brief: "Introductory Y6 bookmark project using mirrored shapes and simple internal cut-outs.",
    }),
    demoJob({
      id: "J-2052",
      student: "Soren Andersen",
      student_email: "soren.andersen@demo.school",
      year: "Y11",
      class: "11B-DT",
      title: "Robotics competition mount",
      pathway: "special",
      machine: "printer_k2",
      material: "PETG, black",
      file_drive_id: "demo-j2052-file",
      file_name: "andersen_robotics-mount_competition.3mf",
      file_size_kb: 2850,
      dimensions: "132 × 68 × 24 mm",
      storage_path: "2026-04/soren.andersen@demo.school/J-2052/andersen_robotics-mount_competition.3mf",
      thumbnail_drive_id: "demo-j2052-dims",
      thumbnail_name: "andersen_robotics-mount_dims.png",
      preview_label: "Teacher-sponsored competition part prioritised for PETG printing",
      submitted: "Thu 16 Apr, 08:55",
      submitted_at: "2026-04-16T00:55:00.000Z",
      updated_at: "2026-04-17T06:28:00.000Z",
      state: "approved",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      note: "Robotics team competition 24 Apr — hold for the next PETG window.",
      brief: "Competition-ready sensor mount designed for higher heat resistance and repeated use.",
      teacher_email: "ms.ellis@demo.school",
    }),
    demoJob({
      id: "J-2053",
      student: "Hannah Kovacs",
      student_email: "hannah.kovacs@demo.school",
      year: "Y8",
      class: "8C-DT",
      title: "Decorative panel (SVG export)",
      machine: "laser_gcc_spirit",
      material: "3mm Birch ply",
      file_drive_id: "demo-j2053-file",
      file_name: "kovacs_panel_export.svg",
      file_size_kb: 624,
      dimensions: "220 × 165 mm artboard",
      storage_path: "2026-04/hannah.kovacs@demo.school/J-2053/kovacs_panel_export.svg",
      preview_label: "Rejected submission exported as image-based SVG",
      submitted: "Thu 16 Apr, 11:30",
      submitted_at: "2026-04-16T03:30:00.000Z",
      updated_at: "2026-04-16T07:10:00.000Z",
      state: "rejected",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      issues: ["LC_PIXEL_LAYER_FOUND", "LC_NOT_VECTOR_ONLY"],
      note: "The file was a JPEG exported as SVG — all pixels, no cuttable paths. Student asked to rebuild the geometry from scratch in Affinity Designer.",
      brief: "Decorative classroom panel intended to combine a floral motif with a layered background image.",
    }),
    demoJob({
      id: "J-2054",
      student: "Maya Iqbal",
      student_email: "maya.iqbal@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Desk organiser front panel",
      machine: "laser_gcc_spirit",
      material: "3mm Birch ply",
      file_drive_id: "demo-j2054-file",
      file_name: "iqbal_desk-organiser_front.afdesign",
      file_size_kb: 1180,
      dimensions: "236 × 178 mm artboard",
      storage_path: "2026-04/maya.iqbal@demo.school/J-2054/iqbal_desk-organiser_front.afdesign",
      preview_label: "Fresh student submission entered today for the guided showcase flow",
      submitted: "Fri 18 Apr, 10:06",
      submitted_at: "2026-04-18T02:06:00.000Z",
      updated_at: "2026-04-18T02:06:00.000Z",
      state: "submitted",
      note: "Fresh submission for the showcase walkthrough.",
      brief: "Front panel for a modular desk organiser with engraved labels and finger-joint corners.",
    }),
    demoJob({
      id: "J-2055",
      student: "Ethan Lau",
      student_email: "ethan.lau@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Desk caddy side panel",
      machine: "laser_gcc_mercury",
      material: "3mm MDF",
      file_drive_id: "demo-j2055-file",
      file_name: "lau_desk-caddy_sidepanel_v2.afdesign",
      file_size_kb: 972,
      dimensions: "188 × 142 mm artboard",
      storage_path: "2026-04/ethan.lau@demo.school/J-2055/lau_desk-caddy_sidepanel_v2.afdesign",
      preview_label: "Laser side panel returned for a raster crest and open outer path",
      submitted: "Fri 18 Apr, 09:22",
      submitted_at: "2026-04-18T01:22:00.000Z",
      updated_at: "2026-04-18T01:54:00.000Z",
      state: "needs_fix",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      issues: ["LC_PIXEL_LAYER_FOUND", "LC_OPEN_PATHS"],
      issuePins: [
        { code: "LC_PIXEL_LAYER_FOUND", x: 0.40, y: 0.54 },
        { code: "LC_OPEN_PATHS", x: 0.73, y: 0.28 },
      ],
      note: "Good concept overall — remove the imported crest image and close the outer profile before resubmitting.",
      brief: "Side panel with a school crest cut-out for a collaborative classroom desk caddy.",
      dueBack: "Mon 21 Apr",
    }),
    demoJob({
      id: "J-2056",
      student: "Zoe Nakamura",
      student_email: "zoe.nakamura@demo.school",
      year: "Y10",
      class: "10A-DT",
      title: "Lamp housing test cut",
      machine: "laser_gcc_spirit",
      material: "3mm Acrylic black",
      file_drive_id: "demo-j2056-file",
      file_name: "nakamura_lamp-housing_testcut.afdesign",
      file_size_kb: 1514,
      dimensions: "248 × 212 mm artboard",
      storage_path: "2026-04/zoe.nakamura@demo.school/J-2056/nakamura_lamp-housing_testcut.afdesign",
      preview_label: "Queued acrylic batch waiting for the next Spirit LS Pro sheet",
      submitted: "Thu 17 Apr, 15:18",
      submitted_at: "2026-04-17T07:18:00.000Z",
      updated_at: "2026-04-18T02:02:00.000Z",
      state: "in_queue",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      brief: "Prototype lamp housing to validate slot fit and edge finish before the final coursework assembly.",
      queuePos: 2,
      queueTotal: 5,
    }),
    demoJob({
      id: "J-2057",
      student: "Omar Aziz",
      student_email: "omar.aziz@demo.school",
      year: "Y11",
      class: "11B-DT",
      title: "Robotics pulley bracket",
      pathway: "special",
      machine: "printer_k2",
      material: "PLA, black",
      file_drive_id: "demo-j2057-file",
      file_name: "aziz_pulley-bracket_v4.stl",
      file_size_kb: 1688,
      dimensions: "116 × 64 × 33 mm",
      storage_path: "2026-04/omar.aziz@demo.school/J-2057/aziz_pulley-bracket_v4.stl",
      thumbnail_drive_id: "demo-j2057-dims",
      thumbnail_name: "aziz_pulley-bracket_dims.png",
      preview_label: "Special-request robotics part sitting first in the K2 overnight queue",
      submitted: "Fri 18 Apr, 11:08",
      submitted_at: "2026-04-18T03:08:00.000Z",
      updated_at: "2026-04-18T05:40:00.000Z",
      state: "in_queue",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      note: "Competition robot revision — approved and moved into the overnight K2 queue.",
      brief: "Updated pulley bracket for the robotics team competition drivetrain.",
      teacher_email: "ms.ellis@demo.school",
      queuePos: 1,
      queueTotal: 3,
    }),
    demoJob({
      id: "J-2058",
      student: "Grace Liu",
      student_email: "grace.liu@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Phone stand v2",
      machine: "printer_guider",
      material: "PLA, white",
      file_drive_id: "demo-j2058-file",
      file_name: "liu_phone-stand_v2.stl",
      file_size_kb: 1448,
      dimensions: "121 × 78 × 92 mm",
      storage_path: "2026-04/grace.liu@demo.school/J-2058/liu_phone-stand_v2.stl",
      thumbnail_drive_id: "demo-j2058-dims",
      thumbnail_name: "liu_phone-stand_dims.png",
      preview_label: "Approved 3D print cleared after scale check",
      submitted: "Thu 17 Apr, 09:42",
      submitted_at: "2026-04-17T01:42:00.000Z",
      updated_at: "2026-04-17T04:20:00.000Z",
      state: "approved",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      note: "Geometry cleared after scale check and support strategy confirmed.",
      brief: "Second iteration of a foldable phone stand, updated after the first prototype tipped too easily.",
    }),
    demoJob({
      id: "J-2059",
      student: "Mila Costa",
      student_email: "mila.costa@demo.school",
      year: "Y8",
      class: "8C-DT",
      title: "Bookmark pattern panel",
      machine: "laser_gcc_mercury",
      material: "2mm Card",
      file_drive_id: "demo-j2059-file",
      file_name: "costa_bookmark-pattern_panel.svg",
      file_size_kb: 188,
      dimensions: "168 × 52 mm artboard",
      storage_path: "2026-04/mila.costa@demo.school/J-2059/costa_bookmark-pattern_panel.svg",
      preview_label: "Simple laser job just received and waiting in review",
      submitted: "Fri 18 Apr, 12:20",
      submitted_at: "2026-04-18T04:20:00.000Z",
      updated_at: "2026-04-18T04:20:00.000Z",
      state: "submitted",
      brief: "Pattern-cut bookmark panel exploring repeated geometric cut-outs in a single sheet.",
    }),
    demoJob({
      id: "J-2060",
      student: "Eva Wong",
      student_email: "eva.wong@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Pattern divider insert",
      machine: "laser_gcc_mercury",
      material: "3mm MDF",
      file_drive_id: "demo-j2060-file",
      file_name: "wong_pattern-divider_insert.afdesign",
      file_size_kb: 520,
      dimensions: "210 × 118 mm artboard",
      storage_path: "2026-04/eva.wong@demo.school/J-2060/wong_pattern-divider_insert.afdesign",
      preview_label: "Completed Y9 laser insert showing the standard DT pathway at its cleanest",
      submitted: "Fri 11 Apr, 09:18",
      submitted_at: "2026-04-11T01:18:00.000Z",
      updated_at: "2026-04-14T08:10:00.000Z",
      state: "completed",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      brief: "Divider insert for a shared classroom organiser, built from the same geometric system as the main desk caddy project.",
    }),
    demoJob({
      id: "J-2061",
      student: "Arjun Nair",
      student_email: "arjun.nair@demo.school",
      year: "Y10",
      class: "10A-DT",
      title: "Diffuser ring and stand",
      machine: "laser_gcc_spirit",
      material: "3mm Frosted acrylic",
      file_drive_id: "demo-j2061-file",
      file_name: "nair_diffuser-ring_and-stand.afdesign",
      file_size_kb: 1394,
      dimensions: "228 × 228 mm artboard",
      storage_path: "2026-04/arjun.nair@demo.school/J-2061/nair_diffuser-ring_and-stand.afdesign",
      preview_label: "Submitted lamp accessory awaiting first technician review",
      submitted: "Fri 18 Apr, 08:17",
      submitted_at: "2026-04-18T00:17:00.000Z",
      updated_at: "2026-04-18T00:17:00.000Z",
      state: "submitted",
      brief: "A diffuser ring and stand for a coursework desk lamp exploring layered translucent acrylic.",
    }),
    demoJob({
      id: "J-2062",
      student: "Maya Iqbal",
      student_email: "maya.iqbal@demo.school",
      year: "Y9",
      class: "9D-DT",
      title: "Desk organiser rib test",
      machine: "laser_gcc_spirit",
      material: "3mm Birch ply",
      file_drive_id: "demo-j2062-file",
      file_name: "iqbal_organiser_rib-test.afdesign",
      file_size_kb: 301,
      dimensions: "136 × 82 mm artboard",
      storage_path: "2026-04/maya.iqbal@demo.school/J-2062/iqbal_organiser_rib-test.afdesign",
      preview_label: "Approved sub-component showing Maya's workflow can also succeed cleanly",
      submitted: "Thu 16 Apr, 15:36",
      submitted_at: "2026-04-16T07:36:00.000Z",
      updated_at: "2026-04-17T02:48:00.000Z",
      state: "approved",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      note: "Approved as a quick dry-run before the full organiser front panel.",
      brief: "Single rib section to test slot fit before cutting the full desk organiser assembly.",
    }),
    demoJob({
      id: "J-2063",
      student: "Priya Shah",
      student_email: "priya.shah@demo.school",
      year: "Y11",
      class: "11B-DT",
      title: "Sensor cradle beta",
      machine: "printer_guider",
      material: "PLA, white",
      file_drive_id: "demo-j2063-file",
      file_name: "shah_sensor-cradle_beta.stl",
      file_size_kb: 980,
      dimensions: "58 × 31 × 42 mm",
      storage_path: "2026-04/priya.shah@demo.school/J-2063/shah_sensor-cradle_beta.stl",
      thumbnail_drive_id: "demo-j2063-dims",
      thumbnail_name: "shah_sensor-cradle_dims.png",
      preview_label: "Returned 3D print with wall-thickness coaching and missing-dimensions follow-up",
      submitted: "Thu 17 Apr, 11:15",
      submitted_at: "2026-04-17T03:15:00.000Z",
      updated_at: "2026-04-18T06:05:00.000Z",
      state: "needs_fix",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      issues: ["P3_THIN_WALLS", "P3_MISSING_DIMENSIONS"],
      issuePins: [
        { code: "P3_THIN_WALLS", x: 0.59, y: 0.65 },
        { code: "P3_MISSING_DIMENSIONS", x: 0.85, y: 0.12 },
      ],
      note: "The corner ribs print too thin at the current scale. Thicken them before the next run and refresh the dimension screenshot afterwards.",
      brief: "Secondary cradle for a coursework sensor assembly that clips onto the main chassis.",
      dueBack: "Tue 21 Apr",
    }),
    demoJob({
      id: "J-2064",
      student: "Chloe Martins",
      student_email: "chloe.martins@demo.school",
      year: "Y12",
      class: "12-DT",
      title: "Exhibition label set",
      pathway: "special",
      machine: "laser_gcc_mercury",
      material: "1.5mm Acrylic white",
      file_drive_id: "demo-j2064-file",
      file_name: "martins_exhibition-labels.afdesign",
      file_size_kb: 604,
      dimensions: "198 × 105 mm artboard",
      storage_path: "2026-04/chloe.martins@demo.school/J-2064/martins_exhibition-labels.afdesign",
      preview_label: "Completed senior-showcase label set tied to the same exhibition delivery cycle",
      submitted: "Tue 14 Apr, 13:44",
      submitted_at: "2026-04-14T05:44:00.000Z",
      updated_at: "2026-04-16T08:52:00.000Z",
      state: "completed",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      brief: "Laser-cut acrylic labels for the Year 12 exhibition plinths and installation notes.",
      teacher_email: "mr.ho@demo.school",
    }),
    demoJob({
      id: "J-2065",
      student: "Ben Yamada",
      student_email: "ben.yamada@demo.school",
      year: "Y8",
      class: "8C-DT",
      title: "Box-joint coaster set",
      machine: "laser_gcc_spirit",
      material: "3mm Birch ply",
      file_drive_id: "demo-j2065-file",
      file_name: "yamada_box-joint-coasters.afdesign",
      file_size_kb: 688,
      dimensions: "178 × 176 mm artboard",
      storage_path: "2026-04/ben.yamada@demo.school/J-2065/yamada_box-joint-coasters.afdesign",
      preview_label: "Approved intermediate laser project showing stronger file hygiene than the rejected Y8 case",
      submitted: "Thu 17 Apr, 14:08",
      submitted_at: "2026-04-17T06:08:00.000Z",
      updated_at: "2026-04-18T01:10:00.000Z",
      state: "approved",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      note: "Good recovery from the first draft — cut colours and slot widths now look correct.",
      brief: "Set of interlocking coasters that introduces box-joint thinking before larger product work.",
    }),
    demoJob({
      id: "J-2066",
      student: "Ruby Patel",
      student_email: "ruby.patel@demo.school",
      year: "Y7",
      class: "7B-DT",
      title: "Acrylic badge blank",
      machine: "laser_gcc_mercury",
      material: "2mm Acrylic clear",
      file_drive_id: "demo-j2066-file",
      file_name: "patel_badge-blank.svg",
      file_size_kb: 120,
      dimensions: "92 × 54 mm artboard",
      storage_path: "2026-04/ruby.patel@demo.school/J-2066/patel_badge-blank.svg",
      preview_label: "Completed Y7 badge job gives the younger-year teacher view a finished example",
      submitted: "Tue 14 Apr, 09:05",
      submitted_at: "2026-04-14T01:05:00.000Z",
      updated_at: "2026-04-15T06:40:00.000Z",
      state: "completed",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      brief: "Simple acrylic badge blank used in the first Y7 laser-cutting exercise.",
    }),
    demoJob({
      id: "J-2067",
      student: "Kiko Alvarez",
      student_email: "kiko.alvarez@demo.school",
      year: "Y10",
      class: "10A-DT",
      title: "Material test tower",
      machine: "printer_k2",
      material: "PLA, white",
      file_drive_id: "demo-j2067-file",
      file_name: "alvarez_material-test-tower.3mf",
      file_size_kb: 2670,
      dimensions: "38 × 38 × 150 mm",
      storage_path: "2026-04/kiko.alvarez@demo.school/J-2067/alvarez_material-test-tower.3mf",
      thumbnail_drive_id: "demo-j2067-dims",
      thumbnail_name: "alvarez_material-test-tower_dims.png",
      preview_label: "Live print run demonstrating progress tracking inside the technician queue",
      submitted: "Thu 17 Apr, 16:04",
      submitted_at: "2026-04-17T08:04:00.000Z",
      updated_at: "2026-04-18T07:42:00.000Z",
      state: "in_production",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      progress: 0.42,
      note: "Layer 120 check looks clean. Expected to finish by lunch if the tower stays stable.",
      brief: "Calibration tower to compare PLA profiles before final parts are run for the Year 10 product line.",
    }),
    demoJob({
      id: "J-2068",
      student: "Sara Cheung",
      student_email: "sara.cheung@demo.school",
      year: "Y12",
      class: "12-DT",
      title: "Edge-lit logo plate",
      pathway: "special",
      machine: "laser_gcc_spirit",
      material: "5mm Acrylic clear",
      file_drive_id: "demo-j2068-file",
      file_name: "cheung_edge-lit_logo_plate.afdesign",
      file_size_kb: 1260,
      dimensions: "248 × 168 mm artboard",
      storage_path: "2026-04/sara.cheung@demo.school/J-2068/cheung_edge-lit_logo_plate.afdesign",
      preview_label: "Teacher-backed senior showcase request already approved for acrylic stock",
      submitted: "Fri 18 Apr, 09:48",
      submitted_at: "2026-04-18T01:48:00.000Z",
      updated_at: "2026-04-18T05:05:00.000Z",
      state: "approved",
      reviewer: "Mr Okafor",
      reviewer_email: "mr.okafor@demo.school",
      note: "Approved once the engraved legend moved off the cut layer.",
      brief: "Illuminated logo plate for the Year 12 showcase plinth, using a laser-engraved acrylic edge.",
      teacher_email: "mr.ho@demo.school",
    }),
    demoJob({
      id: "J-2069",
      student: "Daniel Kim",
      student_email: "daniel.kim@demo.school",
      year: "Y7",
      class: "7B-DT",
      title: "Trophy base cut-out",
      machine: "laser_gcc_mercury",
      material: "3mm MDF",
      file_drive_id: "demo-j2069-file",
      file_name: "kim_trophy-base_cutout.svg",
      file_size_kb: 202,
      dimensions: "165 × 94 mm artboard",
      storage_path: "2026-04/daniel.kim@demo.school/J-2069/kim_trophy-base_cutout.svg",
      preview_label: "Submitted Y7 work helps the younger-year class view feel alive, not empty",
      submitted: "Fri 18 Apr, 10:52",
      submitted_at: "2026-04-18T02:52:00.000Z",
      updated_at: "2026-04-18T02:52:00.000Z",
      state: "submitted",
      brief: "Trophy base cut-out for a simple assembly exercise combining tabs, slots, and engraved text.",
    }),
    demoJob({
      id: "J-2070",
      student: "Leo Batista",
      student_email: "leo.batista@demo.school",
      year: "Y10",
      class: "10A-DT",
      title: "Wheel hub prototype",
      machine: "printer_k2",
      material: "PLA, black",
      file_drive_id: "demo-j2070-file",
      file_name: "batista_wheel-hub_proto.stl",
      file_size_kb: 1580,
      dimensions: "96 × 96 × 28 mm",
      storage_path: "2026-04/leo.batista@demo.school/J-2070/batista_wheel-hub_proto.stl",
      thumbnail_drive_id: "demo-j2070-dims",
      thumbnail_name: "batista_wheel-hub_dims.png",
      preview_label: "Queued print adds a second Y10 technical pathway with screenshot proof",
      submitted: "Fri 18 Apr, 12:02",
      submitted_at: "2026-04-18T04:02:00.000Z",
      updated_at: "2026-04-18T05:22:00.000Z",
      state: "in_queue",
      reviewer: "Ms Tan",
      reviewer_email: "ms.tan@demo.school",
      queuePos: 3,
      queueTotal: 11,
      note: "Queued behind the robotics batch because the tolerance ring still needs the latest nozzle profile.",
      brief: "Prototype wheel hub for a Year 10 product engineering unit exploring interference fits.",
    }),
    demoJob({
      id: "J-2071",
      student: "Ava Leung",
      student_email: "ava.leung@demo.school",
      year: "Y6",
      class: "6A-DT",
      title: "Animal tag key fob",
      machine: "laser_gcc_mercury",
      material: "3mm Card",
      file_drive_id: "demo-j2071-file",
      file_name: "leung_animal-tag_key-fob.svg",
      file_size_kb: 96,
      dimensions: "96 × 54 mm artboard",
      storage_path: "2026-04/ava.leung@demo.school/J-2071/leung_animal-tag_key-fob.svg",
      preview_label: "Fresh Y6 submission makes the junior class view show both finished and in-flight work",
      submitted: "Fri 18 Apr, 09:04",
      submitted_at: "2026-04-18T01:04:00.000Z",
      updated_at: "2026-04-18T01:04:00.000Z",
      state: "submitted",
      brief: "Animal-shaped key fob for the introductory vector-drawing exercise.",
    }),
    demoJob({
      id: "J-2072",
      student: "Ben Yamada",
      student_email: "ben.yamada@demo.school",
      year: "Y8",
      class: "8C-DT",
      title: "Stackable desk tray",
      machine: "laser_gcc_spirit",
      material: "3mm Birch ply",
      file_drive_id: "demo-j2072-file",
      file_name: "yamada_stackable-desk-tray_v3.afdesign",
      file_size_kb: 1280,
      dimensions: "248 × 226 mm artboard",
      storage_path: "2026-04/ben.yamada@demo.school/J-2072/yamada_stackable-desk-tray_v3.afdesign",
      preview_label: "Second Y8 job adds queue pressure and a more substantial assembly example",
      submitted: "Fri 18 Apr, 12:42",
      submitted_at: "2026-04-18T04:42:00.000Z",
      updated_at: "2026-04-18T04:42:00.000Z",
      state: "submitted",
      brief: "Stackable tray insert for storing stationery, designed to assemble without glue.",
    }),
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
  MACHINES,
  YEAR_RULES,
  ISSUE_CODES,
  ISSUE_FAMILY_META,
  LEARNING_DIMENSIONS,
  REFLECTION_FIELDS,
  CONCEPT_GROUP_META,
  DT_CONCEPTS,
  STUDY_PATHWAYS,
  STARTER_ISSUES_BY_YEAR,
  DEMO_JOBS,
  STATE_META,
  STATE_ORDER,
  READY_STATES,
  OPEN_REVISION_STATES,
  normalizeStudentReflection,
  getIssueCodesForJob,
  getIssueRecordsForJob,
  deriveStudentLearningProfile,
  deriveClassLearningSignals,
  reflectionEvidenceStats_,
  derivePreSubmissionCoach_,
});
