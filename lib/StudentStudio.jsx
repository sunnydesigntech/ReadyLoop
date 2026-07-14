const STUDENT_STUDIO_DEMO_NAME = "Maya Iqbal";

const STUDENT_STUDIO_NAV = [
  { page: "home", label: "Home", icon: "home" },
  { page: "journey", label: "My Journey", icon: "history" },
  { page: "studio", label: "Study Studio", icon: "book" },
  { page: "presubmit", label: "Pre-Submit Check", icon: "check" },
  { page: "submissions", label: "Submissions", icon: "upload" },
  { page: "revision", label: "Revision Clinic", icon: "warn" },
  { page: "concepts", label: "Concepts", icon: "grid" },
  { page: "progress", label: "My Progress", icon: "history" },
  { page: "reflect", label: "Reflect", icon: "message" },
  { page: "help", label: "Help", icon: "info" },
];

function coachPromptForConcept_(concept, context = "your current DT build") {
  return `I need one calm DT concept refresher about ${concept}. First identify the most likely student mix-up, then explain why it matters in ${context}, teach one key term, give one quick check, and end with one small next move.`;
}

function coachPromptForConceptLesson_(concept, context = "the DT concept I am learning now") {
  return `Teach me ${concept} as one short DT mini lesson. Start with a student-friendly definition, explain why it matters in ${context}, point out one common misconception, give one quick self-check, and finish with one follow-up question I can answer next.`;
}

function coachPromptForIssue_(issue, context = "this fabrication workflow") {
  return `Help me with one revision issue: ${issue}. First diagnose the likely misconception, explain why it matters in ${context}, teach one key term, give one practical fix, and end with one retry step.`;
}

function coachPromptForMisconception_(topic, context = "this DT workflow") {
  return `Show me why ${topic} causes problems in ${context}. First explain what students often mix up, then what the machine or workflow actually reads, then give one quick retry check and one calmer next move.`;
}

function coachPromptForPreSubmit_(topic, machineLabel = "this machine") {
  return `Help me with one calm pre-submit check about ${topic}. First identify the likely mix-up, explain why ${machineLabel} cares, teach one DT term, give one self-check, and finish with one low-pressure next move.`;
}

function coachPromptForSupportDraft_(topic = "my DT problem") {
  return `Help me draft a clear workshop support message about ${topic}. First tell me what detail I should mention, then write a short calm draft, then tell me one thing I should self-check before I send it.`;
}

function coachPromptForSupportQuestion_(question, context = "my current DT work") {
  return `Help me with this DT support question: ${question}. Give one direct answer, then tell me what to check first in ${context}, connect it to one DT concept, and end with one calm next action.`;
}

function coachPromptForReflection_(topic = "my latest DT reflection") {
  return `Help me turn ${topic} into one useful next step. First summarise what I learned, connect it to one DT term, then suggest one low-pressure check for my next build.`;
}

function coachPromptForNextMove_(context = "my current DT work") {
  return `Give me one calm next move for ${context}. Explain why it matters, name one DT term, and keep it short enough that I can act on it now.`;
}

function coachPromptForFaq_(question) {
  return `Answer this DT learning question in a calm student-friendly way: ${question}. Start with the most likely misunderstanding, explain one key concept, then give one practical next step.`;
}

const HELP_GUIDE_CHIPS = [
  { label: "Check before submit", prompt: coachPromptForPreSubmit_("what to check before I upload", "the workshop review flow") },
  { label: "Teach me the term", prompt: coachPromptForConceptLesson_("the DT term behind my current issue", "my current DT workflow") },
  { label: "Why this issue matters", prompt: coachPromptForMisconception_("the issue I am seeing now", "my current fabrication workflow") },
  { label: "What students often miss", prompt: coachPromptForMisconception_("the most common student fabrication mix-up", "the studio workflow") },
  { label: "What to revise next", prompt: coachPromptForReflection_("what I should revise next in my DT work") },
];

const STUDIO_PROCESS_STRIP = [
  { label: "Idea", body: "Sketch & Plan", accent: "oklch(64% 0.17 20)" },
  { label: "Design", body: "Create in CAD", accent: "oklch(60% 0.15 255)" },
  { label: "Prepare", body: "File & CAM", accent: "oklch(72% 0.15 295)" },
  { label: "Make", body: "Fabricate", accent: "oklch(72% 0.18 55)" },
  { label: "Check", body: "Review & Test", accent: "oklch(65% 0.14 200)" },
  { label: "Improve", body: "Reflect & Refine", accent: "oklch(66% 0.17 250)" },
  { label: "Share", body: "Show your work", accent: "oklch(66% 0.17 285)" },
];

const STUDENT_FAQS = [
  {
    id: "returned",
    question: "Why was my file returned?",
    answer: "A returned file is a coaching loop, not a punishment. It means the workshop found something that would stop a clean, safe, or predictable fabrication result, so you can learn and fix it before machine time is used.",
    askPrompt: coachPromptForSupportQuestion_("Why was my file returned?", "a returned DT submission"),
  },
  {
    id: "cad-cam",
    question: "What is CAD vs CAM?",
    answer: "CAD is where you create and edit the design. CAM is how that design becomes machine-ready instructions, such as cut paths or slicing steps. Good DT work connects both clearly.",
    askPrompt: coachPromptForConceptLesson_("CAD vs CAM", "a DT fabrication workflow"),
  },
  {
    id: "line-colours",
    question: "Why do line colours matter?",
    answer: "The workshop software reads line colour as meaning. For laser work, colour and stroke choices help separate cut, engrave, and ignore actions, so colour is part of fabrication communication, not decoration.",
    askPrompt: coachPromptForConceptLesson_("line colour mapping", "a laser-cut workflow"),
  },
  {
    id: "stl",
    question: "What makes a good STL?",
    answer: "A good STL is watertight, scaled correctly, and printable. That means no holes in the mesh, realistic wall thickness, and an orientation that does not depend on impossible support behaviour.",
    askPrompt: coachPromptForConceptLesson_("STL printability", "a 3D print submission"),
  },
  {
    id: "prepare",
    question: "How do I prepare before submission?",
    answer: "Choose the right machine first, run the pre-submit check calmly, confirm the file type and machine logic, and make sure you can explain why the file is ready in DT terms.",
    askPrompt: coachPromptForPreSubmit_("how to prepare before submission", "the workshop review flow"),
  },
];

const STUDENT_HELP_QUICK_ANSWERS = [
  {
    label: "What file format should I submit?",
    prompt: coachPromptForSupportQuestion_("What file format should I submit?", "my current submission"),
  },
  {
    label: "Can I submit a .zip file?",
    prompt: coachPromptForSupportQuestion_("Can I submit a .zip file?", "the upload workflow"),
  },
  {
    label: "What if I am not sure about my settings?",
    prompt: coachPromptForSupportQuestion_("What should I do if I am not sure about my settings?", "the current machine"),
  },
  {
    label: "How do I know if my file is vector?",
    prompt: coachPromptForConceptLesson_("vector vs raster", "my current laser-cut file"),
  },
];

const TERM_HINTS = {
  cad: {
    label: "CAD",
    definition: "CAD means using software to create, edit, and communicate a design.",
    why: "It matters because the file needs clear geometry before any machine can prepare it.",
    selfCheck: "Can you point to the editable design geometry, not just a screenshot?",
  },
  cam: {
    label: "CAM",
    definition: "CAM means preparing a design so a machine can make it.",
    why: "It connects your CAD work to toolpaths, slicing, line meanings, and machine settings.",
    selfCheck: "Can you explain what the machine will actually follow?",
  },
  vector: {
    label: "Vector",
    definition: "A vector is made from paths and nodes, not pixels.",
    why: "Laser cutters need clean path logic for cutting and accurate engraving setup.",
    selfCheck: "Zoom in: do the lines stay sharp and editable as paths?",
  },
  raster: {
    label: "Raster",
    definition: "A raster image is made from pixels, like a photo or screenshot.",
    why: "Raster artwork can be useful for engraving, but it is weak for precise cut paths.",
    selfCheck: "If you zoom in, do you see pixels instead of editable paths?",
  },
  kerf: {
    label: "Kerf",
    definition: "Kerf is the tiny amount of material removed by the laser beam.",
    why: "If you ignore kerf, tabs, slots, and tight-fit parts may become loose or too tight.",
    selfCheck: "Have you allowed a small gap or test cut for the fit?",
  },
  tolerance: {
    label: "Tolerance",
    definition: "Tolerance is the allowed small difference between the design size and real made size.",
    why: "Real materials, machines, and joints are never perfectly exact.",
    selfCheck: "Have you left enough clearance for parts that need to fit together?",
  },
  material_thickness: {
    label: "Material thickness",
    definition: "Material thickness is the real measured thickness of the sheet or stock you are using.",
    why: "Slots, joints, and assemblies only fit if the design matches the real material.",
    selfCheck: "Have you measured the actual material, not just used the label on the sheet?",
  },
  manifold: {
    label: "Manifold",
    definition: "A manifold 3D model is watertight, with no holes or impossible inside-out surfaces.",
    why: "Slicers need a closed solid to decide what should be printed.",
    selfCheck: "Does your model behave like one closed solid when checked in the slicer?",
  },
  stl: {
    label: "STL",
    definition: "STL is a common 3D print file format made from a triangle mesh.",
    why: "The mesh needs correct scale, wall thickness, and watertight geometry.",
    selfCheck: "After export, did you reopen the STL and check scale and mesh warnings?",
  },
  support: {
    label: "Support",
    definition: "Support is temporary printed material that holds up overhangs while printing.",
    why: "Unsupported overhangs can sag, fail, or make the print messy.",
    selfCheck: "Can the printer build each layer from something underneath it?",
  },
  orientation: {
    label: "Orientation",
    definition: "Orientation is the direction your model sits on the print bed or material.",
    why: "It affects strength, supports, finish, and print success.",
    selfCheck: "Have you rotated the model to reduce risky overhangs or weak layers?",
  },
  orthographic: {
    label: "Orthographic",
    definition: "Orthographic drawing shows flat views such as front, side, and top.",
    why: "It communicates exact shape and dimensions without perspective distortion.",
    selfCheck: "Can someone read the width, height, and depth from your views?",
  },
  isometric: {
    label: "Isometric",
    definition: "Isometric drawing shows a 3D-looking view using equal angled axes.",
    why: "It helps people understand the overall form quickly.",
    selfCheck: "Does the drawing explain the object shape, not just one flat side?",
  },
  infill: {
    label: "Infill",
    definition: "Infill is the internal structure inside a 3D print.",
    why: "It changes weight, strength, time, and material use.",
    selfCheck: "Have you chosen infill for the purpose, not just the highest number?",
  },
  line_colour: {
    label: "Line colour",
    definition: "Line colour can tell laser software what operation a line should use.",
    why: "A colour mismatch can turn a cut into an engrave or make the line ignored.",
    selfCheck: "Do your cut, engrave, and guide lines use the agreed colour rules?",
  },
  double_lines: {
    label: "Double lines",
    definition: "Double lines are overlapping duplicate paths in the same place.",
    why: "They can make the laser cut twice, causing burns, over-cutting, or weak parts.",
    selfCheck: "Have you selected and deleted duplicates before upload?",
  },
  open_path: {
    label: "Open path",
    definition: "An open path is a line or outline with a gap where the ends do not join.",
    why: "The machine may not read it as a closed shape for a clean cut.",
    selfCheck: "In node view, do the start and end points actually meet?",
  },
  text_to_curves: {
    label: "Text to curves",
    definition: "Text to curves turns live font text into editable vector outlines.",
    why: "The workshop may not have your font, so text can change or disappear.",
    selfCheck: "Can the letters be selected as outlines rather than editable typed text?",
  },
};

const TERM_HINT_ALIASES = {
  "cad_vs_cam": "cam",
  "vector_vs_raster": "vector",
  "vector_file": "vector",
  "line_color": "line_colour",
  "line_colour_mapping": "line_colour",
  "double_line": "double_lines",
  "duplicate_lines": "double_lines",
  "open_paths": "open_path",
  "text_not_converted": "text_to_curves",
  "text_to_outlines": "text_to_curves",
  "convert_text_to_curves": "text_to_curves",
  "material": "material_thickness",
  "thickness": "material_thickness",
  "stl_manifold": "manifold",
  "supports": "support",
  "support_and_orientation": "support",
  "orthographic_drawing": "orthographic",
  "isometric_drawing": "isometric",
};

function normaliseTermKey_(term) {
  return String(term || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function termHintFor_(term) {
  const directKey = normaliseTermKey_(term);
  const aliasKey = TERM_HINT_ALIASES[directKey] || directKey;
  return TERM_HINTS[aliasKey] || null;
}

const READYLOOP_DEMO_SCENARIOS = [
  {
    id: "cad-vs-cam",
    label: "CAD vs CAM",
    studentIntent: "I want to know whether I am still designing or already preparing the machine step.",
    title: "Turn one CAD/CAM mix-up into a stronger build decision.",
    question: "Which statement best describes CAM in a DT workflow?",
    options: [
      "CAM makes the drawing look more realistic.",
      "CAM prepares the design for a machine to make it.",
      "CAM is another name for the finished prototype.",
    ],
    correctIndex: 1,
    commonWrongIndex: 0,
    misconceptionTitle: "You mixed up design polish with machine preparation.",
    misconceptionBody: "Students often think CAM is about making the drawing look finished. In DT, CAM is about turning a design into instructions or setup choices that a machine can actually follow.",
    refresherTitle: "Quick refresher: CAD creates, CAM prepares.",
    refresherBody: "CAD is where you sketch, model, and edit the design. CAM is where the design becomes machine-ready through toolpaths, slicing, line logic, or other fabrication setup decisions.",
    term: "CAD vs CAM",
    hint: "Ask yourself: which part helps the machine know what to do?",
    applyLabel: "Apply this in Study Studio",
    applyPage: "studio",
    applyMessage: "Open the CAD & CAM lesson next, then bring that vocabulary into your next file check.",
    assetKey: "pathwayCadCamLogicV3",
    coachPrompt: coachPromptForConcept_("CAD vs CAM", "a simple DT fabrication example"),
  },
  {
    id: "vector-vs-raster",
    label: "Vector vs Raster",
    studentIntent: "I want to know if this file is machine-readable or only screen-readable.",
    title: "Use the right file logic before a laser file reaches the workshop.",
    question: "Which file type is usually the best starting point for laser cutting?",
    options: ["PNG", "JPG", "SVG", "A screenshot pasted into the file"],
    correctIndex: 2,
    commonWrongIndex: 0,
    misconceptionTitle: "You chose something that looks good on screen but does not carry clean path logic.",
    misconceptionBody: "Students often trust an image because it looks sharp enough in the preview. The laser cutter does not read the picture the way your eyes do. It follows machine-readable geometry.",
    refresherTitle: "Quick refresher: vectors scale and machine-read better.",
    refresherBody: "Vector files are made of paths and nodes, so the geometry can stay sharp and be interpreted as cut or engrave logic. Raster files are made of pixels, which is useful for images but weak for precise cutting paths.",
    term: "Vector vs Raster",
    hint: "Think about whether the machine follows pixels or paths.",
    applyLabel: "Apply this in Pre-Submit Check",
    applyPage: "presubmit",
    applyMessage: "Run the laser pre-submit preview next and inspect whether the file still behaves like image content instead of clean vector paths.",
    assetKey: "lessonVectorRasterV2",
    coachPrompt: coachPromptForConcept_("vector vs raster", "a laser-cut example"),
  },
  {
    id: "open-path",
    label: "Open paths",
    studentIntent: "I need to prove one outline is really closed before the laser sees it.",
    title: "Catch one small geometry gap before it becomes a real cutting problem.",
    question: "Why is an open path a problem for laser cutting?",
    options: [
      "It makes the file larger.",
      "It gives the laser no complete route to follow.",
      "It changes the wood colour.",
      "It only matters after engraving.",
    ],
    correctIndex: 1,
    commonWrongIndex: 0,
    misconceptionTitle: "You focused on the file itself, not on what the machine needs.",
    misconceptionBody: "An open path is not mainly a file-size problem. The real issue is that the cutter cannot follow a clean closed route, so the shape may not cut through as intended.",
    refresherTitle: "Quick refresher: a cut path needs a complete loop.",
    refresherBody: "Closed paths give the machine a clear start-to-finish route around the geometry. Even a tiny gap can stop a part from separating cleanly or make the result unpredictable.",
    term: "Open path",
    hint: "Think from the cutter's point of view: can it trace the whole outline without a break?",
    applyLabel: "Apply this in Revision Clinic",
    applyPage: "revision",
    applyMessage: "Open the active issue in Revision Clinic and use the preview to inspect one path gap at a time.",
    assetKey: "issueOpenPathTeachingV2",
    coachPrompt: coachPromptForConcept_("open and closed paths", "a laser-cut file"),
  },
  {
    id: "line-colour",
    label: "Line colour",
    studentIntent: "I need to understand what the workshop software reads from my line settings.",
    title: "Understand why workshop colour rules are part of fabrication communication.",
    question: "Why do laser cut lines need the correct workshop colour mapping?",
    options: [
      "Because the colour makes the design look clearer.",
      "Because the software uses colour to separate machine actions.",
      "Because bright colours cut faster.",
      "Because the technician prefers red artwork.",
    ],
    correctIndex: 1,
    commonWrongIndex: 0,
    misconceptionTitle: "You treated colour like decoration instead of instruction.",
    misconceptionBody: "Students often see colour as presentation only. In a fabrication workflow, colour can tell the software which geometry should cut, engrave, or be ignored.",
    refresherTitle: "Quick refresher: colour can act like a machine label.",
    refresherBody: "Workshop colour rules are part of CAM logic. They help the software map different actions to different lines, so the file communicates clearly before the machine starts.",
    term: "Line colour mapping",
    hint: "Ask what the workshop software is using colour to decide.",
    applyLabel: "Apply this in Submit",
    applyPage: "submit",
    applyMessage: "Continue into the guided upload flow and confirm the line rule before you send the file.",
    assetKey: "lessonLineColourRules",
    coachPrompt: coachPromptForConcept_("line colour mapping", "a school laser workflow"),
  },
  {
    id: "text-to-curves",
    label: "Text to curves",
    studentIntent: "I want to stop live text from turning into a workshop failure.",
    title: "Prevent live text from becoming a workshop problem.",
    question: "Why should text usually be converted to curves before laser cutting?",
    options: [
      "So the font becomes fixed geometry the machine can follow.",
      "So the letters become larger automatically.",
      "So the file turns into a raster image.",
      "So the machine can choose a nicer font.",
    ],
    correctIndex: 0,
    commonWrongIndex: 2,
    misconceptionTitle: "You kept thinking about appearance instead of geometry.",
    misconceptionBody: "Live text depends on font data and software support. The workshop needs predictable outlines, not a font choice that could change or break when the file moves between tools.",
    refresherTitle: "Quick refresher: convert text into stable shapes.",
    refresherBody: "Converting text to curves or outlines turns each letter into geometry. That makes the file more reliable when it is opened, checked, or cut on another machine setup.",
    term: "Convert to curves",
    hint: "Ask what survives better: a font reference or a real path outline?",
    applyLabel: "Apply this in Pre-Submit Check",
    applyPage: "presubmit",
    applyMessage: "Inspect the text warning in the pre-submit preview next, then confirm the file contains outlines instead of live fonts.",
    assetKey: "issueTextNotOutlinedPreview",
    coachPrompt: coachPromptForConcept_("text to curves", "laser cutting"),
  },
  {
    id: "stl-manifold",
    label: "STL manifold",
    studentIntent: "I need to know whether the slicer sees one printable solid or a broken mesh.",
    title: "Learn why a model that looks fine can still fail to print.",
    question: "What is the main problem with a non-manifold STL?",
    options: [
      "It prints too slowly.",
      "The model has geometry errors that break printability.",
      "It always needs more colour changes.",
      "It only matters for metal printing.",
    ],
    correctIndex: 1,
    commonWrongIndex: 0,
    misconceptionTitle: "You focused on print time instead of model integrity.",
    misconceptionBody: "Students often notice support or time first, but a non-manifold STL can break the slicer's understanding of inside versus outside. That is a geometry problem, not just a speed problem.",
    refresherTitle: "Quick refresher: printable models must be watertight.",
    refresherBody: "A manifold model behaves like a real solid. If edges are open, faces overlap badly, or the mesh is not watertight, the slicer may not know what should print as material and what should stay empty space.",
    term: "STL manifold",
    hint: "Think about whether the slicer can understand the model as one real object.",
    applyLabel: "Apply this in 3D Pre-Submit Check",
    applyPage: "presubmit",
    applyMessage: "Switch to 3D Print Check next and inspect the model validation preview before you upload.",
    assetKey: "conceptManifoldPrintabilityV2",
    coachPrompt: coachPromptForConcept_("STL manifold versus non-manifold geometry", "3D printing"),
  },
  {
    id: "support-orientation",
    label: "Supports and orientation",
    studentIntent: "I want to reduce rescue supports before I commit to a print orientation.",
    title: "Make one smarter print decision before wasting time on supports.",
    question: "What is the best first reason to change a 3D print orientation?",
    options: [
      "To reduce impossible overhangs and unnecessary supports.",
      "To make the preview look more dramatic.",
      "To change the model into CAD again.",
      "To remove all wall-thickness checks.",
    ],
    correctIndex: 0,
    commonWrongIndex: 1,
    misconceptionTitle: "You treated orientation as presentation, not print strategy.",
    misconceptionBody: "Orientation is not mainly about how the model looks on screen. It changes support demand, surface quality, print strength, and whether the print is realistic for classroom production.",
    refresherTitle: "Quick refresher: orientation changes how the printer builds the part.",
    refresherBody: "Rotating a part changes overhangs, bridging, support need, and the way layers carry load. A better orientation can make a print faster, stronger, and easier to remove cleanly.",
    term: "Orientation",
    hint: "Ask which choice helps the printer build the part with less rescue work.",
    applyLabel: "Apply this in 3D Study Studio",
    applyPage: "studio",
    applyMessage: "Open the 3D print pathway next and compare support-heavy and support-light choices.",
    assetKey: "issueSupportOrientationPreview",
    coachPrompt: coachPromptForConcept_("supports and orientation", "a 3D print workflow"),
  },
  {
    id: "double-lines",
    label: "Double lines",
    studentIntent: "I want to check whether one edge is hiding more than one cut path.",
    title: "See why duplicate geometry can turn one clean edge into a burnt cut.",
    question: "Why are duplicate cut lines a problem in a laser file?",
    options: [
      "They make the artboard easier to centre.",
      "They can make the laser cut the same edge more than once.",
      "They improve raster quality.",
      "They only matter if the material is painted.",
    ],
    correctIndex: 1,
    commonWrongIndex: 0,
    misconceptionTitle: "You treated overlap like a tidy drawing issue instead of a machine issue.",
    misconceptionBody: "Students often think duplicate lines only make the file look messy. In fabrication, stacked lines can make the laser run the same edge twice, which changes the cut depth and edge quality.",
    refresherTitle: "Quick refresher: one edge should usually equal one path.",
    refresherBody: "Clean laser files avoid accidental duplicates. If two curves sit in the same place, the machine can cut that route twice and overheat or overcut the material.",
    term: "Duplicate lines",
    hint: "Ask whether the machine sees one route or two routes in the same place.",
    applyLabel: "Apply this in Pre-Submit Check",
    applyPage: "presubmit",
    applyMessage: "Open the laser issue preview next and inspect whether one highlighted edge is hiding duplicated geometry.",
    assetKey: "issueDuplicateLinesPreview",
    coachPrompt: coachPromptForIssue_("duplicate cut lines", "a laser-cut file"),
  },
  {
    id: "kerf-fit",
    label: "Kerf and fit",
    studentIntent: "I want to know why a slot that looks right on screen can still fit badly in real material.",
    title: "Turn one fit mistake into a better fabrication decision before assembly.",
    question: "Why should you account for kerf in a slot-and-tab design?",
    options: [
      "Because the laser removes material and changes the real fit.",
      "Because kerf makes the file open faster.",
      "Because kerf changes the artboard colour.",
      "Because it only matters after painting.",
    ],
    correctIndex: 0,
    commonWrongIndex: 1,
    misconceptionTitle: "You treated fit like a drawing-only problem, not a fabrication tolerance problem.",
    misconceptionBody: "Students often think the drawn size is the final size. In real cutting, the laser removes material, so joints that look exact in CAD can come out loose or too tight.",
    refresherTitle: "Quick refresher: kerf changes the real slot size.",
    refresherBody: "Kerf is the tiny amount of material the laser removes. Good DT files plan for that tolerance before the cut, especially when parts need to fit together without guesswork.",
    term: "Kerf",
    hint: "Ask what changes between the line you drew and the material edge that remains after cutting.",
    applyLabel: "Apply this in Study Studio",
    applyPage: "studio",
    applyMessage: "Open the fit and tolerance lesson next, then compare the drawn slot size with the real material fit you want.",
    assetKey: "lessonKerfFitV2",
    coachPrompt: coachPromptForConcept_("kerf and fit", "a laser-cut assembly"),
  },
  {
    id: "material-thickness",
    label: "Material thickness",
    studentIntent: "I need to check whether my dimensions match the real material and build scale.",
    title: "Use one dimension check to stop a good-looking file from becoming the wrong size.",
    question: "Which check gives the clearest proof that a 3D print or assembly is the right size?",
    options: [
      "A perspective render",
      "A screenshot or note that shows real dimensions",
      "A darker background colour",
      "A longer project title",
    ],
    correctIndex: 1,
    commonWrongIndex: 0,
    misconceptionTitle: "You trusted appearance more than measurable evidence.",
    misconceptionBody: "Students often assume a model that looks correct on screen must already be the right size. Workshop review needs proof of real dimensions, not just a convincing perspective view.",
    refresherTitle: "Quick refresher: scale needs evidence, not guesses.",
    refresherBody: "Dimensions and material thickness are part of DT communication. They tell another person what size the object should be in the real world before fabrication begins.",
    term: "Dimensions and material thickness",
    hint: "Ask which option would let another person verify the real size without guessing.",
    applyLabel: "Apply this in Submit",
    applyPage: "submit",
    applyMessage: "Continue into the guided upload flow and add the dimension proof or material check before you submit.",
    assetKey: "conceptMaterialToleranceScaleV2",
    coachPrompt: coachPromptForConcept_("dimensions, scale, and material thickness", "your current DT submission"),
  },
  {
    id: "orthographic-vs-isometric",
    label: "Orthographic vs Isometric",
    studentIntent: "I want to choose the right drawing view to communicate a design clearly.",
    title: "Use the correct drawing view instead of relying on one attractive sketch.",
    question: "When is an orthographic drawing more useful than an isometric view?",
    options: [
      "When you need to communicate exact dimensions and flat views clearly.",
      "When you want the object to look more dramatic.",
      "When you need to hide the real shape.",
      "When you want to avoid using scale.",
    ],
    correctIndex: 0,
    commonWrongIndex: 1,
    misconceptionTitle: "You chose the view that looks exciting, not the one that communicates clearly.",
    misconceptionBody: "Students often reach for an isometric sketch because it looks more complete. Orthographic views matter when another person needs to verify shape, dimensions, and fabrication detail accurately.",
    refresherTitle: "Quick refresher: isometric shows form, orthographic proves information.",
    refresherBody: "Isometric drawings help you visualise the object in 3D. Orthographic drawings show front, top, and side views more clearly when you need exact dimensions, alignment, and build communication.",
    term: "Orthographic vs Isometric",
    hint: "Ask which drawing helps another person measure and make the part without guessing.",
    applyLabel: "Apply this in Concepts",
    applyPage: "concepts",
    applyMessage: "Open the technical drawing concepts next and compare when to visualise in 3D versus when to prove dimensions in flat views.",
    assetKey: "conceptOrthographicDimensioningV2",
    coachPrompt: coachPromptForConcept_("orthographic vs isometric drawing", "technical communication in DT"),
  },
  {
    id: "pre-submit-matters",
    label: "Why pre-submit matters",
    studentIntent: "I want to know why the studio asks me to check before I upload instead of after I fail.",
    title: "See why one calm pre-submit check saves time, material, and revision stress.",
    question: "What is the main purpose of the pre-submit check in DT Learning Studio?",
    options: [
      "To delay students before they can upload.",
      "To turn likely mistakes into learning before machine time is used.",
      "To replace the teacher's judgement completely.",
      "To make every project look identical.",
    ],
    correctIndex: 1,
    commonWrongIndex: 0,
    misconceptionTitle: "You read the check as a barrier instead of a support step.",
    misconceptionBody: "Students sometimes feel a check is there to slow them down. In this studio, the check is there to surface one likely issue early, explain the concept behind it, and let you retry before the file reaches review.",
    refresherTitle: "Quick refresher: pre-submit turns errors into practice.",
    refresherBody: "A pre-submit check helps you understand what the machine or reviewer is likely to care about. That makes submission part of learning, not a gamble followed by a return.",
    term: "Pre-submit check",
    hint: "Ask whether the check exists to punish you or to show you one better next move.",
    applyLabel: "Apply this in Pre-Submit Check",
    applyPage: "presubmit",
    applyMessage: "Open the full pre-submit check next and inspect one likely issue before you upload anything.",
    assetKey: "analysisLaserIssueInspectionV2",
    coachPrompt: coachPromptForPreSubmit_("why pre-submit checks matter", "the workshop review flow"),
  },
  {
    id: "reflection-matters",
    label: "Why reflection matters",
    studentIntent: "I want to understand why reflection should change the next build, not just describe the last one.",
    title: "Turn one reflection note into a repeatable DT self-check.",
    question: "Why does reflection matter in a fabrication learning loop?",
    options: [
      "Because it helps you turn one mistake into a better next check.",
      "Because it replaces all file evidence.",
      "Because it makes the machine faster.",
      "Because it removes the need for revision.",
    ],
    correctIndex: 0,
    commonWrongIndex: 3,
    misconceptionTitle: "You treated reflection like a final comment instead of a design habit.",
    misconceptionBody: "Students often think reflection happens after everything is finished. In this studio, reflection matters because it helps you name the lesson, connect it to a concept, and carry it into the next submission.",
    refresherTitle: "Quick refresher: reflection is only useful when it changes the next move.",
    refresherBody: "Good DT reflection is short, specific, and practical. It should help you remember one concept, one mistake pattern, and one self-check you will use next time.",
    term: "Reflection loop",
    hint: "Ask what reflection changes in the next build, not only what it says about the last one.",
    applyLabel: "Apply this in Reflect",
    applyPage: "reflect",
    applyMessage: "Open Reflect next and turn one recent lesson into a single self-check for your next build.",
    assetKey: "reflectPageTitleVisual",
    coachPrompt: coachPromptForReflection_("your latest DT reflection"),
  },
];

const STUDENT_PREVIEW_PINS = {
  laser: [
    { id: "open-path", title: "Open path", body: "A small gap breaks the cut loop.", x: 0.18, y: 0.20, term: "Open path" },
    { id: "text", title: "Text not converted", body: "Fonts need curves to travel safely.", x: 0.82, y: 0.22, term: "Convert to curves" },
    { id: "colour", title: "Line colour mismatch", body: "Cut lines must match the workshop rule.", x: 0.82, y: 0.62, term: "Line colour" },
    { id: "double", title: "Double lines", body: "Overlaps cause over-cuts.", x: 0.16, y: 0.76, term: "Duplicate lines" },
  ],
  print: [
    { id: "support", title: "Supports may be needed", body: "This overhang will sag without support.", x: 0.28, y: 0.26, term: "Support" },
    { id: "thin-wall", title: "Thin wall", body: "This section may be too fragile.", x: 0.70, y: 0.34, term: "Wall thickness" },
    { id: "orientation", title: "Orientation risk", body: "This face will need heavy support.", x: 0.54, y: 0.68, term: "Orientation" },
  ],
};

const STUDENT_STATUS_STEPS = ["submitted", "approved", "in_queue", "in_production", "completed"];
const STUDENT_STUDY_PROGRESS_KEY = "readyloop_student_study_progress_v1";

function emptyStudentStudyProgress_() {
  return { openedConceptIds: [], quizAttempts: {}, lastOpenedConceptId: null };
}

function studentStudyStorage_() {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage || window.localStorage || null;
  } catch {
    return null;
  }
}

function normalizeStudentStudyProgress_(progress) {
  const source = progress && typeof progress === "object" ? progress : {};
  return {
    openedConceptIds: Array.isArray(source.openedConceptIds) ? source.openedConceptIds.filter(Boolean) : [],
    quizAttempts: source.quizAttempts && typeof source.quizAttempts === "object" ? source.quizAttempts : {},
    lastOpenedConceptId: source.lastOpenedConceptId || null,
  };
}

function readStudentStudyProgress_() {
  const storage = studentStudyStorage_();
  if (!storage || typeof storage.getItem !== "function") return emptyStudentStudyProgress_();
  try {
    const parsed = JSON.parse(storage.getItem(STUDENT_STUDY_PROGRESS_KEY) || "{}");
    return normalizeStudentStudyProgress_(parsed);
  } catch {
    try {
      if (typeof storage.removeItem === "function") storage.removeItem(STUDENT_STUDY_PROGRESS_KEY);
    } catch {}
    return emptyStudentStudyProgress_();
  }
}

function writeStudentStudyProgress_(progress) {
  const storage = studentStudyStorage_();
  if (!storage || typeof storage.setItem !== "function") return;
  try {
    storage.setItem(STUDENT_STUDY_PROGRESS_KEY, JSON.stringify(normalizeStudentStudyProgress_(progress)));
  } catch {}
}

function clearStudentStudyProgress_() {
  const storage = studentStudyStorage_();
  if (!storage || typeof storage.removeItem !== "function") return emptyStudentStudyProgress_();
  try {
    storage.removeItem(STUDENT_STUDY_PROGRESS_KEY);
  } catch {}
  return emptyStudentStudyProgress_();
}

const PAGE_TITLES = {
  home: "Home",
  journey: "My Journey",
  studio: "Study Studio",
  presubmit: "Pre-Submit Check",
  submissions: "Submissions",
  revision: "Revision Clinic",
  concepts: "Concepts",
  progress: "My Progress",
  reflect: "Reflect",
  help: "Help",
};

const STUDENT_PAGE_SCENE_ASSETS = {
  home: { assetKey: "heroHomeLearningStudio", alt: "ReadyLoop learning studio with CAD, laser, and 3D print workflow", objectPosition: "center center" },
  journey: { assetKey: "heroJourneyProgress", alt: "DT learning journey with milestones and fabrication evidence", objectPosition: "center center" },
  studio: { assetKey: "heroStudyStudio", alt: "Study studio showing CAD, laser, 3D print, and technical drawing references", objectPosition: "center center" },
  presubmit: { assetKey: "heroPreSubmitCheck", alt: "Pre-submit checking scene with analysis cards and fabrication tools", objectPosition: "center center" },
  submissions: { assetKey: "heroSubmissionsTracker", alt: "Submission tracker timeline with laser, 3D print, and workflow evidence", objectPosition: "center center" },
  revision: { assetKey: "heroRevisionClinic", alt: "Revision clinic showing a highlighted fabrication issue", objectPosition: "center center" },
  concepts: { assetKey: "heroConceptsBrowser", alt: "DT concepts browser with CAD, drawings, laser, and print references", objectPosition: "center center" },
  progress: { assetKey: "heroProgressLearningMap", alt: "DT progress learning map with checks and growth signal", objectPosition: "center center" },
  reflect: { assetKey: "heroReflectStudio", alt: "Reflection studio with technical sketch and fabrication sample", objectPosition: "center center" },
  help: { assetKey: "heroHelpSupport", alt: "ReadyLoop help scene with coach, laptop, and support cues", objectPosition: "center center" },
};

function studentAssetSrc_(key) {
  if (typeof window === "undefined") return "";
  const aliases = {
    coachRobotWave: "coachRobotWaveIcon",
    coachRobotThink: "coachContextVisual",
    coachRobotPointing: "coachRobotWaveIcon",
    conceptCadToCam: "conceptCamFoundations",
    conceptVectorVsRaster: "lessonVectorRaster",
    conceptOpenVsClosedPath: "issueOpenPathPreview",
    conceptKerfFit: "lessonToleranceKerf",
    conceptOrthographicVsIsometric: "conceptOrthographicDimensioning",
    conceptMaterialThicknessTolerance: "conceptMaterialThicknessTolerance",
    conceptNonManifoldVsPrintable: "lesson3dPrintBasics",
    presubmitLaserAnalysis: "analysisLaserIssueInspectionV2",
    presubmit3dprintAnalysis: "sampleStlAnalysisVisual",
    issueDoubleLinesPreview: "issueDuplicateLinesPreview",
    issueTextNotConvertedPreview: "issueTextNotOutlinedPreview",
    issueLineColourMismatchPreview: "issueLineColourPreview",
    issueSupportOrientationPreview: "issueSupportOrientationPreview",
    issueOpenPathPreview: "issueOpenPathPreview",
    issueBadMeshPreview: "issueBadMeshPreview",
    thumbRevisionLaser: "thumbFixReturned",
    thumbReflectionStudio: "heroReflectStudio",
    thumbLaserBuildSample: "sampleSvgAnalysisVisual",
    thumb3dBuildSample: "sampleStlAnalysisVisual",
    thumbProgressEvidence: "heroProgressLearningMap",
    thumbHelpQuickAnswer: "coachContextVisual",
    heroJourneyProgress: "journeyPageTitleVisual",
    heroStudyStudio: "creativeWorkspaceWith3dDesignTools",
    heroPreSubmitCheck: "modernMakerWorkspaceWithLaserCuttingSetup",
    heroSubmissionsTracker: "submissionsPageTitleVisual",
    heroRevisionClinic: "minimalistDesignStudioWorkspaceWithLaserCutt",
    heroConceptsBrowser: "conceptsPageTitleVisual",
    heroProgressGrowth: "heroProgressLearningMap",
    heroReflectStudio: "reflectPageTitleVisual",
    heroHelpSupport: "pastelWorkspaceWithCreativeDesignAccents",
  };
  const assets = window.STUDENT_IMAGE_ASSETS || {};
  return (aliases[key] && assets[aliases[key]]) || assets[key] || "";
}

function studentAssetKeyForMachine_(machine, title) {
  const project = (title || "").toLowerCase();
  if (/nameplate/.test(project)) return "projectNameplatePrototypeV2";
  if (/celtic|knot/.test(project)) return "projectCelticKnotV2";
  if (/gear train|gear/.test(project)) return "projectGearTrainV2";
  if (/rib test/.test(project)) return "projectDeskOrganiserRibTestV2";
  if (/desk organiser|desk organizer/.test(project)) return "projectDeskOrganiserV2";
  const label = typeof machine === "string"
    ? machine
    : [machine?.kind, machine?.name].filter(Boolean).join(" ");
  return /3d printer|printer|print/i.test(label || "")
    ? "thumb3dBuildSample"
    : "thumbLaserBuildSample";
}

function studentAssetKeyForConcept_(title) {
  const value = (title || "").toLowerCase();
  // Resolve named concepts before broad words such as "foundation" and
  // "workflow" so adjacent cards do not reuse a generic illustration.
  if (/cad foundation|editable design|design space|relationships/.test(value)) return "conceptCadFoundationsV2";
  if (/cam foundation|toolpath|machine interprets|machine-ready|machine ready/.test(value)) return "conceptCamFoundationsV2";
  if (/exploded|\bnets?\b|flat development|assembly sequence|\bfold(?:ing| lines?)?\b/.test(value)) return "conceptExplodedNetViewsV2";
  if (/machine constraint|workflow cap/.test(value)) return "conceptMachineConstraintsV2";
  if (/queue planning|workflow and queue|production queue|job queue|queue/.test(value)) return "conceptWorkflowQueuePlanningV2";
  if (/dt foundation|design technology|learn dt|dt ideas|foundation|communicated|sized|prepared/.test(value)) return "pathwayDtFoundationsV2";
  if (/revision|self-check|self check|habit|returned/.test(value)) return "conceptRevisionSelfCheckV2";
  if (/vector|raster/.test(value)) return "lessonVectorRasterV2";
  if (/line colour|line color|cut vs engrave|cutting vs engraving|engrave logic|engraving logic/.test(value)) return "lessonLineColourRules";
  if (/layer logic|clean geometry|layer/.test(value)) return "conceptLayerCleanGeometryV2";
  if (/open|closed|path|curves|outline|text/.test(value)) return "issueOpenPathTeachingV2";
  if (/kerf|fit/.test(value)) return "lessonKerfFitV2";
  if (/laser|cutting|engrave|engraving/.test(value)) return "pathwayLaserEssentialsV2";
  if (/file format|file formats|export|exports|svg|dxf|pdf|png|jpg|3mf|stl/.test(value)) return "conceptFileFormatsExportsV2";
  if (/support|orientation|overhang|slice/.test(value)) return "issueSupportOrientationPreview";
  if (/wall thickness|thin wall|minimum wall/.test(value)) return "conceptWallThicknessV2";
  if (/non.manifold|manifold|printable geometry|watertight|mesh repair/.test(value)) return "conceptManifoldPrintabilityV2";
  if (/3d|print|printer|mesh|wall/.test(value)) return "lesson3dPrintBasics";
  if (/artboard|bounds|canvas size/.test(value)) return "conceptCadFoundationsV2";
  if (/orthographic|dimensioning|front view|plan view|side view/.test(value)) return "conceptOrthographicDimensioningV2";
  if (/isometric|visual communication|visualisation|visualization|form/.test(value)) return "conceptIsometricVisualisationV2";
  if (/technical representation|technical drawing|drawing|views|annotation/.test(value)) return "conceptTechnicalRepresentationV2";
  if (/cad|cam/.test(value)) return "conceptCamFoundationsV2";
  if (/materials? and making|making logic|material choice/.test(value)) return "conceptMaterialToleranceScaleV2";
  if (/material thickness|tolerance|dimension|scale/.test(value)) return "conceptMaterialToleranceScaleV2";
  if (/joint|slot|assembly/.test(value)) return "conceptJointsAssemblyV2";
  return "lessonCadCamFoundations";
}

function studentAssetKeyForIssue_(issue) {
  const value = `${issue?.key || ""} ${issue?.code || ""} ${issue?.title || ""} ${issue?.term || ""}`.toLowerCase();
  if (/open path|open_paths|lc_open_paths/.test(value)) return "issueOpenPathTeachingV2";
  if (/raster|pixel|image|lc_raster/.test(value)) return "lessonVectorRasterV2";
  if (/text|curves|outline|lc_text_not_curves/.test(value)) return "issueTextNotOutlinedPreview";
  if (/line colour|line color|colour mapping|color mapping|wrong_colour|wrong_color/.test(value)) return "issueLineColourPreview";
  if (/duplicate|double lines|lc_duplicate_lines/.test(value)) return "issueDuplicateLinesPreview";
  if (/bad mesh|non.manifold|non_manifold|manifold|stl|mesh|p3_non_manifold/.test(value)) return "sampleStlAnalysisVisual";
  if (/support|orientation|supports_heavy/.test(value)) return "issueSupportOrientationPreview";
  if (/scale|units/.test(value)) return "issueScaleUnclearPreview";
  if (/thin walls|material thickness|missing dimensions|dimension|tolerance/.test(value)) return "issueMissingDimensionsPreview";
  return "heroConceptsBrowser";
}

function studentAssetKeyForMistake_(mistake) {
  const value = `${mistake?.code || ""} ${mistake?.title || ""} ${mistake?.summary || ""}`.toLowerCase();
  if (/vector|raster|pixel/.test(value)) return "lessonVectorRasterV2";
  if (/year.group|workflow cap|queue cap|size cap|size limit/.test(value)) return "conceptMachineConstraintsV2";
  if (/kerf|joint|fit/.test(value)) return "lessonKerfFitV2";
  return studentAssetKeyForIssue_({
    key: mistake?.code,
    code: mistake?.code,
    title: mistake?.title,
    term: mistake?.summary,
  });
}

function studentActorName_(actor) {
  if (!actor || actor === "anonymous@public" || actor === "anonymous@local") return STUDENT_STUDIO_DEMO_NAME;
  return actor.split("@")[0].split(".").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function studentActorFirstName_(actor) {
  return studentActorName_(actor).split(" ")[0] || "Student";
}

function getStudentJobs_(jobs, actor) {
  const actorKey = (actor || "").toLowerCase();
  const demoActor = !actor || actor === "anonymous@public" || actor === "anonymous@local";
  return demoActor
    ? jobs.filter((job) => job.student === STUDENT_STUDIO_DEMO_NAME)
    : jobs.filter((job) => [job.student_email, job.actor_email, job.student].some((value) => (value || "").toString().toLowerCase() === actorKey));
}

function getIssueCodesForStudentJob_(job) {
  return (Array.isArray(job?.issues) ? job.issues : [])
    .map((issue) => typeof issue === "string" ? issue : issue?.code)
    .filter(Boolean);
}

function getIssueRecordsForStudentJob_(job) {
  return getIssueCodesForStudentJob_(job)
    .map((code) => ISSUE_CODES[code])
    .filter(Boolean);
}

function studentReadinessSnapshot_(mode, coach, year) {
  const machineId = mode === "laser" ? "laser_gcc_spirit" : "printer_k2";
  const machine = MACHINES[machineId];
  const rules = YEAR_RULES[year] || YEAR_RULES.Y9;
  const issues = mode === "laser"
    ? [
        {
          key: "LC_OPEN_PATHS",
          title: "Open paths found",
          body: "2 open paths may cause gaps or cuts not joining.",
          term: "Open path",
          action: "Zoom into the outline and close each path.",
          pinId: "open-path",
        },
        {
          key: "LC_TEXT_NOT_CURVES",
          title: "Text not converted",
          body: "Text must be converted to outlines for cutting.",
          term: "Convert to curves",
          action: "Convert the live text to curves before export.",
          pinId: "text",
        },
        {
          key: "LC_WRONG_COLOUR_MAPPING",
          title: "Line colour mismatch",
          body: "Some cut lines are not set to the workshop red.",
          term: "Line colour",
          action: "Match the stroke colour to the workshop cut rule.",
          pinId: "colour",
        },
        {
          key: "LC_DUPLICATE_LINES",
          title: "Double lines detected",
          body: "Overlapping lines can cause over-cuts and rough edges.",
          term: "Duplicate lines",
          action: "Remove stacked duplicate geometry before upload.",
          pinId: "double",
        },
      ]
    : [
        {
          key: "P3_MISSING_DIMENSIONS",
          title: "Dimension proof missing",
          body: "The model needs a screenshot showing the intended scale.",
          term: "Scale proof",
          action: "Add a dimension screenshot with X, Y, and Z values.",
          pinId: "orientation",
        },
        {
          key: "P3_THIN_WALLS",
          title: "Thin walls likely",
          body: "Some walls look weaker than the classroom print target.",
          term: "Wall thickness",
          action: "Check any thin ribs or shells before slicing.",
          pinId: "thin-wall",
        },
        {
          key: "P3_SUPPORTS_HEAVY",
          title: "Support-heavy orientation",
          body: "This current orientation may create too much support.",
          term: "Orientation",
          action: "Rotate the part and compare support demand.",
          pinId: "support",
        },
      ];
  const checklist = mode === "laser"
    ? {
        why: [
          "Cleaner cuts and edges",
          "Parts fit together better",
          "Safer workshop setup and fewer reruns",
          "Faster review because the file reads clearly",
        ],
        check: [
          "All paths are closed",
          "Text is converted to curves",
          "Cut lines use the correct colour and stroke",
          "No duplicate or overlapping cut paths remain",
        ],
        terms: ["Open path", "Convert to curves", "Line colour", "Kerf"],
      }
    : {
        why: [
          "Fewer failed prints and better surface quality",
          "Clearer scale proof for the workshop",
          "Less wasted support material",
          "More predictable strength in use",
        ],
        check: [
          "The STL is watertight and printable",
          "A dimension screenshot proves the real scale",
          "Walls are thick enough for classroom printing",
          "The chosen orientation is realistic for supports",
        ],
        terms: ["STL manifold", "Wall thickness", "Support", "Orientation"],
      };
  return {
    mode,
    title: mode === "laser" ? "Laser Cut File" : "3D Print File",
    shortLabel: mode === "laser" ? "Laser Cut" : "3D Print",
    subtitle: mode === "laser" ? "Vectors" : "Printability",
    score: mode === "laser" ? 78 : 74,
    machine,
    issues,
    checklist,
    coach,
    confidenceText: mode === "laser"
      ? `Use the ${rules.laser_max} curriculum cap as the size check, even though the machine bed is larger.`
      : `Use the ${rules.print_max} curriculum cap and include dimension proof before you upload.`,
  };
}

function conceptCategoryLabel_(concept) {
  if (!concept) return "DT concept";
  if (/laser/i.test(concept.machineLabel || concept.machineContext?.label || "")) return "Laser Cut";
  if (/print/i.test(concept.machineLabel || concept.machineContext?.label || "")) return "3D Print";
  if (/drawing|orthographic|isometric/i.test(concept.title || "")) return "Technical Drawing";
  if (/cad|cam/i.test(concept.title || "")) return "CAD & CAM";
  return "Concept";
}

function getReadyLoopCoachScenario_(scenarioId) {
  return READYLOOP_DEMO_SCENARIOS.find((scenario) => scenario.id === scenarioId) || READYLOOP_DEMO_SCENARIOS[0];
}

function readyLoopScenarioIdForConcept_(concept) {
  const title = (concept?.title || "").toLowerCase();
  if (/cad|cam/.test(title)) return "cad-vs-cam";
  if (/vector|raster/.test(title)) return "vector-vs-raster";
  if (/kerf|fit|tolerance|joint|slot|tab|assembly/.test(title)) return "kerf-fit";
  if (/dimension|scale|material thickness|thickness/.test(title)) return "material-thickness";
  if (/orthographic|isometric|technical drawing|view/.test(title)) return "orthographic-vs-isometric";
  if (/open|closed|path/.test(title)) return "open-path";
  if (/double|duplicate/.test(title)) return "double-lines";
  if (/text|curve|outline/.test(title)) return "text-to-curves";
  if (/line colour|line color|line weight/.test(title)) return "line-colour";
  if (/reflect/.test(title)) return "reflection-matters";
  if (/support|orientation/.test(title)) return "support-orientation";
  if (/stl|manifold|mesh|wall|print/.test(title)) return "stl-manifold";
  return "vector-vs-raster";
}

function readyLoopScenarioIdForIssue_(issue, mode) {
  const signature = `${mode || ""} ${(issue?.key || issue?.code || issue?.title || issue?.learnLink || "")}`.toLowerCase();
  if (/text|curve|outline/.test(signature)) return "text-to-curves";
  if (/colour|color|mapping|red/.test(signature)) return "line-colour";
  if (/duplicate|double/.test(signature)) return "double-lines";
  if (/open|path/.test(signature)) return "open-path";
  if (/kerf|fit|tolerance|joint|slot|tab/.test(signature)) return "kerf-fit";
  if (/dimension|scale|material|thin/.test(signature)) return "material-thickness";
  if (/support|orientation|overhang/.test(signature)) return "support-orientation";
  if (/manifold|mesh|wall|stl|thin/.test(signature)) return "stl-manifold";
  return mode === "print" ? "stl-manifold" : "vector-vs-raster";
}

function lessonTimeLabel_(concept, index) {
  return `${4 + (index % 4)} min`;
}

function submissionNextAction_(job) {
  if (!job) return { label: "View Details", page: "submissions" };
  if (job.state === "needs_fix") return { label: "Revise", page: "revision" };
  if (job.state === "completed") return { label: "View result", page: "submissions" };
  if (job.state === "submitted" || job.state === "approved" || job.state === "in_queue") return { label: "Continue Check", page: "submissions" };
  return { label: "View progress", page: "submissions" };
}

function studentNextActionForPage_({
  page,
  currentFocus,
  needsFixJobs,
  activeJobs,
  latestJob,
  selectedRevisionIssue,
  openedConceptIds,
  quizAttemptCount,
  quizCorrectCount,
  savedReflections,
  preSubmitSnapshot,
}) {
  const openRevision = needsFixJobs[0] || null;
  if (openRevision && page !== "home") {
    const issue = selectedRevisionIssue || getIssueRecordsForStudentJob_(openRevision)[0] || null;
    return {
      tone: "warn",
      label: "Revise",
      title: `Close the returned issue in ${openRevision.id}`,
      body: issue
        ? `Start with ${issue.code || issue.title}: understand why it matters, fix the file cause, then save a reflection before resubmitting.`
        : "Open Revision Clinic, read the technician note, fix the file cause, then save a reflection before resubmitting.",
      cta: "Open Revision Clinic",
      page: "revision",
      jobId: openRevision.id,
      ask: `What should I revise first for ${openRevision.id}, and what should I reflect on before resubmitting?`,
    };
  }
  if (page === "studio" || page === "concepts" || page === "home" || page === "journey") {
    const conceptTitle = currentFocus?.title || "one fabrication concept";
    return {
      tone: "learn",
      label: "Learn",
      title: `Learn ${conceptTitle}, then check once`,
      body: `Session progress: ${openedConceptIds.length} lesson${openedConceptIds.length === 1 ? "" : "s"} opened, ${quizAttemptCount} quiz attempt${quizAttemptCount === 1 ? "" : "s"}, ${quizCorrectCount} correct. Keep the next move small.`,
      cta: "Open Study Studio",
      page: "studio",
      ask: `What should I do next based on my progress with ${conceptTitle}?`,
    };
  }
  if (page === "presubmit") {
    return {
      tone: "check",
      label: "Check",
      title: "Inspect one issue before you upload",
      body: `${preSubmitSnapshot?.score || 78}% is a readiness signal, not approval. Use the selected issue to decide what to check in the actual design tool.`,
      cta: "Continue to Submit",
      page: "submit",
      ask: "Why am I not ready to submit, and what should I check first?",
    };
  }
  if (page === "submit") {
    return {
      tone: "submit",
      label: "Submit",
      title: "Complete the required evidence, then submit",
      body: "Add machine, material, file reference, and design intention. The public demo saves a session record only; school-internal saving requires configured school resources.",
      cta: "Run Pre-Submit Check",
      page: "presubmit",
      ask: "What should I write in the design intention box before I submit?",
    };
  }
  if (page === "submissions" || page === "status") {
    const action = submissionNextAction_(latestJob);
    return {
      tone: "submit",
      label: "Track",
      title: latestJob ? `Track ${latestJob.id}: ${STATE_META[latestJob.state]?.label || latestJob.state}` : "Start one guided submission",
      body: latestJob
        ? "Use the status as workflow evidence. If it is returned, treat the issue code as a learning step; if it is waiting, use the time to reflect on the design choices."
        : "No saved submission is visible for you yet. Start with a pre-submit check, then use guided submit.",
      cta: latestJob ? action.label : "Start Guided Submit",
      page: latestJob ? action.page : "submit",
      jobId: latestJob?.id || null,
      ask: latestJob ? `What happens next for ${latestJob.id}?` : "How do I submit safely?",
    };
  }
  if (page === "reflect" || page === "progress") {
    return {
      tone: "reflect",
      label: "Reflect",
      title: "Turn evidence into one next check",
      body: `${savedReflections.length} saved reflection${savedReflections.length === 1 ? "" : "s"} visible. A useful reflection names the issue, the DT concept, and the next file check.`,
      cta: "Ask for reflection help",
      page: "reflect",
      ask: "What should I write in reflection, and how should it change my next submission?",
    };
  }
  return {
    tone: "learn",
    label: "Next",
    title: "Choose one calm next move",
    body: "Use Learn, Check, Submit, Revise, Reflect as a loop. If you are unsure, learn one concept, run one check, then ask for help.",
    cta: "Ask Coach",
    page,
    ask: "What should I do next?",
  };
}

function scoreBand_(concept) {
  const label = concept?.masteryBandLabel || concept?.statusLabel || "Building";
  if (/secure/i.test(label)) return { label: "Secure", color: "oklch(62% 0.15 275)" };
  if (/emerging/i.test(label)) return { label: "Emerging", color: "oklch(70% 0.12 160)" };
  if (/revisit/i.test(label)) return { label: "Revisit", color: "oklch(74% 0.15 45)" };
  return { label: "Building", color: "oklch(67% 0.15 235)" };
}

function conceptMatchesQuery_(concept, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  return [
    concept.title,
    concept.definition,
    ...(concept.relatedTerms || []),
    conceptCategoryLabel_(concept),
  ].join(" ").toLowerCase().includes(q);
}

function issueLearnerTrap_(issue) {
  switch (issue?.code) {
    case "LC_OPEN_PATHS":
      return "A shape can look complete on screen even when one tiny gap means the laser never sees a closed loop.";
    case "LC_TEXT_NOT_CURVES":
      return "Students often think visible text is already fabrication-ready, but the workshop machine cannot rely on a font being installed.";
    case "LC_DUPLICATE_LINES":
      return "Overlapping geometry looks harmless until the laser cuts the same edge twice and burns the material.";
    case "LC_KERF_NOT_ACCOUNTED":
      return "A joint drawn at the exact sheet thickness can feel correct in CAD, but the laser removes material and changes the real fit.";
    case "P3_NON_MANIFOLD":
      return "A model can look solid in CAD while still being torn or inside-out as a printable mesh.";
    case "P3_THIN_WALLS":
      return "Tiny details can look elegant on screen but still be too weak to print or handle in real use.";
    case "P3_MISSING_DIMENSIONS":
      return "A 3D model can look the right size in your app and still lose its real-world scale once it becomes an STL.";
    default:
      return "Students often focus on how the file looks first, not on what the machine and the reviewer need to trust.";
  }
}

function issueConfidenceCheck_(issue) {
  if (issue?.relatedChecks?.[0]) return issue.relatedChecks[0];
  if (issue?.nextStudyStep) return issue.nextStudyStep;
  switch (issue?.code) {
    case "LC_OPEN_PATHS":
      return "Can you zoom in and prove every start point and end point are joined before export?";
    case "LC_TEXT_NOT_CURVES":
      return "Can you prove the file still reads correctly after converting the text to curves?";
    case "LC_DUPLICATE_LINES":
      return "Can you show that each edge now appears once, not twice, at high zoom?";
    case "LC_KERF_NOT_ACCOUNTED":
      return "Can you explain the difference between material thickness and the final slot size you actually need?";
    case "P3_NON_MANIFOLD":
      return "Can you show that the slicer now sees one closed printable volume instead of broken shells?";
    case "P3_THIN_WALLS":
      return "Can you point to the thinnest feature and justify that thickness for classroom printing?";
    case "P3_MISSING_DIMENSIONS":
      return "Could another person verify the real X, Y, and Z size from your screenshot without guessing?";
    default:
      return "Can you explain the key DT rule behind this issue before you upload again?";
  }
}

function issueCoachLens_(issue, mode) {
  const record = (window.ISSUE_CODES && issue?.key && window.ISSUE_CODES[issue.key]) || issue || {};
  const terms = Array.from(new Set([
    issue?.term,
    ...(record.dtTerms || []),
  ].filter(Boolean))).slice(0, 4);
  const common = {
    why: issue?.body || record.whyItMatters || record.body || "This issue makes the file harder for the machine and the reviewer to trust.",
    trap: issueLearnerTrap_(record),
    fixNow: issue?.action || (record.fix || [])[0] || record.nextStudyStep || "Run one careful self-check before you upload.",
    toolCheck: issueConfidenceCheck_(record),
    terms,
    askPrompt: record.recommendedAsk || coachPromptForIssue_(issue?.title || record.title || "this issue", "the file I am checking before submit"),
    compare: {
      riskLabel: "What students often send",
      riskBody: record.whatStudentsOftenDo || record.short || "A file that looks tidy on screen but still hides a workshop problem.",
      strongLabel: "Stronger studio move",
      strongBody: record.whatGoodLooksLike || record.nextStudyStep || "A file that proves the logic clearly before it reaches review.",
    },
    quiz: {
      id: `issue-${issue?.key || "check"}`,
      title: "Quick concept check",
      question: "Which answer best explains why this issue matters?",
      options: [
        "Because it changes the colour only",
        "Because the machine needs clearer file logic",
        "Because it makes the page look nicer",
        "Because it automatically fixes itself later",
      ],
      correctIndex: 1,
      reward: null,
    },
  };

  switch (issue?.key) {
    case "LC_OPEN_PATHS":
      return {
        ...common,
        why: "A laser needs one clean continuous path. If a start point and end point do not join, the beam cannot follow the outline as one reliable cut.",
        fixNow: "Use the node tool in outline view, zoom in, and join every loose endpoint before export.",
        toolCheck: "In Affinity or your vector app, switch to node or outline view and prove every curve is one closed loop.",
        compare: {
          riskLabel: "Looks fine on screen",
          riskBody: "A tiny gap still leaves the outline open, so the cut starts and stops in the wrong place.",
          strongLabel: "What ready geometry looks like",
          strongBody: "Each outline is one fully closed path, with no loose endpoints hiding at high zoom.",
        },
        quiz: {
          id: "issue-open-path",
          title: "Quick concept check",
          question: "Why is an open path a laser-cut problem?",
          options: [
            "The line becomes thicker",
            "The laser loses the continuous route it needs to follow",
            "The artboard turns into raster",
            "It changes the material type",
          ],
          correctIndex: 1,
          reward: "1 min check",
        },
      };
    case "LC_TEXT_NOT_CURVES":
      return {
        ...common,
        why: "Live text depends on the font file still being available. Converting text to curves makes the letters become real vector shapes the workshop can read safely.",
        fixNow: "Select the text, convert it to curves or outlines, then compare the result in the layers panel before export.",
        toolCheck: "Reopen the file and prove the letters still read correctly even if the font is no longer editable text.",
        compare: {
          riskLabel: "Live font text",
          riskBody: "It looks correct on your device, but another computer can substitute the font or fail to interpret it.",
          strongLabel: "Converted curves",
          strongBody: "The lettering is now stored as geometry, so the machine reads the real letter shapes rather than a font dependency.",
        },
        quiz: {
          id: "issue-text-curves",
          title: "Quick concept check",
          question: "What is the main benefit of converting text to curves?",
          options: [
            "The text becomes colourful",
            "The file no longer depends on the font being installed",
            "It removes kerf",
            "It adds dimensions automatically",
          ],
          correctIndex: 1,
          reward: "1 min check",
        },
      };
    case "LC_WRONG_COLOUR_MAPPING":
      return {
        ...common,
        why: "In CAM preparation, line colour is part of the machine language. The workshop uses colour and stroke rules to separate cut, engrave, and ignore actions.",
        fixNow: "Match each stroke to the workshop colour rule and remove decorative colours that only confuse the cut logic.",
        toolCheck: "Open the stroke or layer settings and confirm every fabrication line uses the intended cut or engrave rule consistently.",
        compare: {
          riskLabel: "Decorative colour choices",
          riskBody: "The file looks designed, but the machine cannot tell which geometry should cut and which should only mark.",
          strongLabel: "Clear workshop line logic",
          strongBody: "Colour now communicates action clearly, so the file behaves more like CAM instructions than decoration.",
        },
        quiz: {
          id: "issue-line-colour",
          title: "Quick concept check",
          question: "Why does line colour matter in a laser workflow?",
          options: [
            "It helps the machine separate different actions such as cut and engrave",
            "It makes the export smaller",
            "It removes duplicate nodes",
            "It guarantees perfect fit",
          ],
          correctIndex: 0,
          reward: "1 min check",
        },
      };
    case "LC_DUPLICATE_LINES":
      return {
        ...common,
        why: "Duplicate geometry makes the laser travel the same edge more than once. That can burn the material, over-cut the edge, and slow the workflow down.",
        fixNow: "Inspect the file at high zoom, delete stacked duplicates, and prove each edge appears only once.",
        toolCheck: "Use outline view or the layers panel to check whether two paths are sitting on top of each other.",
        compare: {
          riskLabel: "Overlapping cut edges",
          riskBody: "The outline looks normal until the beam hits the same edge twice and leaves a rougher result.",
          strongLabel: "One clean edge",
          strongBody: "Each cut line appears once, so the machine uses one pass for one decision.",
        },
        quiz: {
          id: "issue-duplicate-lines",
          title: "Quick concept check",
          question: "What is the main risk of duplicate cut lines?",
          options: [
            "The file becomes 3D",
            "The laser can cut the same edge twice",
            "The artboard changes size",
            "The font is removed",
          ],
          correctIndex: 1,
          reward: "1 min check",
        },
      };
    case "P3_MISSING_DIMENSIONS":
      return {
        ...common,
        why: "A 3D model can look the right size on screen while still losing its real-world scale in export. Dimension proof shows the workshop the actual X, Y, and Z values, not only a perspective view.",
        fixNow: "Capture a screenshot that clearly shows the model dimensions and keep it beside the STL as evidence of intended scale.",
        toolCheck: "Could another person verify the real X, Y, and Z size from your screenshot without guessing?",
        compare: {
          riskLabel: "Perspective only",
          riskBody: "The model looks believable, but there is no proof of physical size for slicing and classroom planning.",
          strongLabel: "Dimension proof attached",
          strongBody: "The screenshot makes the real scale explicit, so the print workflow is based on measurement, not appearance.",
        },
        quiz: {
          id: "issue-dimensions",
          title: "Quick concept check",
          question: "What gives the clearest proof of print scale?",
          options: [
            "A shaded render",
            "A dimension screenshot",
            "A colourful material preview",
            "A title only",
          ],
          correctIndex: 1,
          reward: "1 min check",
        },
      };
    case "P3_THIN_WALLS":
      return {
        ...common,
        why: "Thin walls can look elegant in CAD but still be too weak to print or handle. Classroom printability depends on real thickness, not only appearance.",
        fixNow: "Measure the thinnest ribs or shells and thicken them until they are realistic for the chosen material and use.",
        toolCheck: "Point to the thinnest feature and justify why that thickness will survive printing and handling.",
        compare: {
          riskLabel: "Looks detailed",
          riskBody: "The feature looks sharp on screen but becomes fragile or unprintable at real size.",
          strongLabel: "Print-ready thickness",
          strongBody: "The part still communicates the design idea, but the weakest areas now have realistic strength.",
        },
        quiz: {
          id: "issue-thin-walls",
          title: "Quick concept check",
          question: "Why is wall thickness part of printability?",
          options: [
            "It changes the file name",
            "It affects whether the printed part can form and survive handling",
            "It turns STL into CAD",
            "It removes the need for supports",
          ],
          correctIndex: 1,
          reward: "1 min check",
        },
      };
    case "P3_SUPPORTS_HEAVY":
      return {
        ...common,
        why: "Orientation is a design decision, not only a slicer setting. A part that leans the wrong way can create too much support, wasted material, and rougher surfaces.",
        fixNow: "Rotate the part, compare the support demand, and choose the orientation that balances strength, finish, and material use.",
        toolCheck: "Can you explain why this orientation is better than the previous one in terms of supports and surface quality?",
        compare: {
          riskLabel: "Support-heavy orientation",
          riskBody: "The part may still print, but it wastes support material and usually leaves more cleanup marks.",
          strongLabel: "More intentional orientation",
          strongBody: "The build direction now reflects a print strategy, not only how the model looked first in CAD.",
        },
        quiz: {
          id: "issue-supports",
          title: "Quick concept check",
          question: "Why does print orientation matter?",
          options: [
            "It affects support use, finish, and print reliability",
            "It changes the colour of the model",
            "It removes wall thickness checks",
            "It makes the mesh vector-based",
          ],
          correctIndex: 0,
          reward: "1 min check",
        },
      };
    default:
      return common;
  }
}

function conceptWorkflowMoments_(concept) {
  const title = concept?.title || "this concept";
  if (/CAD|orthographic|isometric|technical/i.test(title)) {
    return [
      `Use ${title} when you are shaping the idea and communicating it clearly.`,
      `Check ${title} again before submission so the reviewer can verify size, form, or intent without guessing.`,
      `Return to ${title} during revision when your file looks fine on screen but still needs clearer evidence.`,
    ];
  }
  if (/vector|kerf|line|cut|engrave|path/i.test(title)) {
    return [
      `Use ${title} while preparing a laser file, not only after a cutting issue appears.`,
      `Check ${title} before upload so the machine reads the geometry you actually intended.`,
      `Revisit ${title} after feedback so the next laser file needs less rescue from the workshop.`,
    ];
  }
  if (/print|support|wall|manifold|dimension|scale/i.test(title)) {
    return [
      `Use ${title} while planning the print so the slicer can read the model as a real object.`,
      `Check ${title} before upload to prove scale, strength, and orientation clearly.`,
      `Revisit ${title} after feedback so later print decisions become easier and more intentional.`,
    ];
  }
  return [
    `Use ${title} when you first shape the idea.`,
    `Check ${title} again before submission so your file communicates clearly.`,
    `Revisit ${title} after revision so the lesson changes your next build, not only this one.`,
  ];
}

function StudentStudio({ page = "home", jobId = null, jobs, actor, onNavigate, onOpenJob, onNewSubmission, onOpenAsk, askCoachOpen = false, year }) {
  const compact = useCompactWidth(1040);
  const name = studentActorFirstName_(actor);
  const myJobs = React.useMemo(() => getStudentJobs_(jobs, actor), [jobs, actor]);
  const needsFixJobs = React.useMemo(() => myJobs.filter((job) => job.state === "needs_fix"), [myJobs]);
  const activeJobs = React.useMemo(() => myJobs.filter((job) => ["submitted", "approved", "in_queue", "in_production"].includes(job.state)), [myJobs]);
  const completedJobs = React.useMemo(() => myJobs.filter((job) => job.state === "completed"), [myJobs]);
  const learningProfile = React.useMemo(() => (
    window.deriveStudentLearningProfile
      ? window.deriveStudentLearningProfile(myJobs, year)
      : { dimensions: [], masteryMap: [], conceptExplorer: [], studyPathways: [], commonMistakes: [], evidenceLedger: [], featuredConcepts: [], currentFocus: null, recommendedFocus: null, latestReflection: null }
  ), [myJobs, year]);
  const laserCoach = React.useMemo(() => (
    window.derivePreSubmissionCoach_
      ? window.derivePreSubmissionCoach_(year, "laser_gcc_spirit", "dt")
      : { checks: [], commonMistakes: [], machinePerspective: null }
  ), [year]);
  const printCoach = React.useMemo(() => (
    window.derivePreSubmissionCoach_
      ? window.derivePreSubmissionCoach_(year, "printer_k2", "dt")
      : { checks: [], commonMistakes: [], machinePerspective: null }
  ), [year]);
  const [preSubmitMode, setPreSubmitMode] = React.useState("laser");
  const [conceptQuery, setConceptQuery] = React.useState("");
  const [conceptFilter, setConceptFilter] = React.useState("all");
  const [faqOpenId, setFaqOpenId] = React.useState(STUDENT_FAQS[0].id);
  const [revisionIssueCode, setRevisionIssueCode] = React.useState(null);
  const [revisionTab, setRevisionTab] = React.useState("understand");
  const [selectedConceptId, setSelectedConceptId] = React.useState(null);
  const [reflectionPromptIndex, setReflectionPromptIndex] = React.useState(0);
  const [studyProgress, setStudyProgress] = React.useState(() => readStudentStudyProgress_());
  const [readyLoopDemo, setReadyLoopCoachDemo] = React.useState({
    open: false,
    scenarioId: READYLOOP_DEMO_SCENARIOS[0].id,
    phase: "question",
    selected: null,
    attempt: 0,
    source: "home",
  });
  const heroConcepts = learningProfile.featuredConcepts || [];
  const allConcepts = React.useMemo(() => {
    const flat = (learningProfile.conceptExplorer || []).flatMap((group) => group.concepts || []);
    const deduped = [];
    const seen = new Set();
    flat.forEach((concept) => {
      if (!concept || seen.has(concept.id)) return;
      seen.add(concept.id);
      deduped.push(concept);
    });
    return deduped;
  }, [learningProfile.conceptExplorer]);
  const filteredConcepts = React.useMemo(() => (
    allConcepts.filter((concept) => {
      if (!conceptMatchesQuery_(concept, conceptQuery)) return false;
      return conceptFilter === "all" || conceptCategoryLabel_(concept) === conceptFilter;
    })
  ), [allConcepts, conceptQuery, conceptFilter]);
  const selectedRevisionJob = React.useMemo(() => {
    const needsFixById = needsFixJobs.find((job) => job.id === jobId);
    return needsFixById || needsFixJobs[0] || activeJobs[0] || myJobs[0] || null;
  }, [needsFixJobs, activeJobs, myJobs, jobId]);
  const revisionIssues = React.useMemo(() => getIssueRecordsForStudentJob_(selectedRevisionJob), [selectedRevisionJob]);
  const selectedRevisionIssue = React.useMemo(() => {
    if (!revisionIssues.length) return null;
    return revisionIssues.find((issue) => issue.code === revisionIssueCode) || revisionIssues[0];
  }, [revisionIssues, revisionIssueCode]);
  const savedReflections = React.useMemo(() => myJobs
    .filter((job) => {
      const reflection = window.normalizeStudentReflection ? window.normalizeStudentReflection(job.studentReflection) : (job.studentReflection || {});
      return Object.keys(reflection || {}).some((key) => key !== "updated_at" && String(reflection[key] || "").trim().length > 0);
    })
    .slice()
    .sort((a, b) => Date.parse(b.studentReflection?.updated_at || b.updated_at || 0) - Date.parse(a.studentReflection?.updated_at || a.updated_at || 0))
    .slice(0, 5), [myJobs]);
  const preSubmitSnapshot = React.useMemo(() => studentReadinessSnapshot_(preSubmitMode, preSubmitMode === "laser" ? laserCoach : printCoach, year), [preSubmitMode, laserCoach, printCoach, year]);
  const currentFocus = learningProfile.currentFocus || learningProfile.recommendedFocus || heroConcepts[0] || null;
  const revisionOpenJob = needsFixJobs[0] || null;
  const openIssueCount = revisionIssues.length;
  const recentActivity = React.useMemo(() => myJobs
    .slice()
    .sort((a, b) => Date.parse(b.updated_at || b.submitted_at || 0) - Date.parse(a.updated_at || a.submitted_at || 0))
    .slice(0, 3), [myJobs]);
  const latestJob = recentActivity[0] || null;
  const recentWins = [
    revisionOpenJob ? null : (myJobs.length ? "No returned job needs an urgent fix" : null),
    activeJobs[0] ? `Submitted ${activeJobs[0].title}` : null,
    completedJobs[0] ? `${completedJobs[0].title} completed` : null,
    (learningProfile.reflectionCount || 0) > 0 ? `${learningProfile.reflectionCount} reflection${learningProfile.reflectionCount === 1 ? "" : "s"} saved` : null,
  ].filter(Boolean);
  if (!recentWins.length) recentWins.push("Open one short concept lesson to start building evidence");
  const journeyStats = {
    streak: Math.min(9, learningProfile.reflectionCount || 0),
    xp: (learningProfile.conceptCoverageCount || 0) * 30 + (learningProfile.reflectionCount || 0) * 20 + completedJobs.length * 25,
    lessons: (learningProfile.featuredConcepts || []).length + (learningProfile.reflectionCount || 0),
    revisionWins: myJobs.filter((job) => getIssueCodesForStudentJob_(job).length > 0 && job.state !== "needs_fix").length,
  };
  const progressConfidence = Math.min(92, 54 + (learningProfile.readyJobsCount || 0) * 8 + (learningProfile.reflectionCount || 0) * 4 + (learningProfile.completedJobsCount || 0) * 3);
  const categoryOptions = ["all", "Laser Cut", "3D Print", "CAD & CAM", "Technical Drawing", "Concept"];
  const reflectionPrompts = [
    "What mistake did you understand today?",
    "What will you check next time?",
    "Which DT term makes more sense now?",
  ];
  const openedConceptIds = studyProgress.openedConceptIds || [];
  const quizAttemptEntries = Object.values(studyProgress.quizAttempts || {});
  const quizAttemptCount = quizAttemptEntries.reduce((total, entry) => total + (entry?.attempts || 0), 0);
  const quizCorrectCount = quizAttemptEntries.filter(entry => entry?.correct).length;
  const nextAction = React.useMemo(() => studentNextActionForPage_({
    page,
    currentFocus,
    needsFixJobs,
    activeJobs,
    latestJob,
    selectedRevisionIssue,
    openedConceptIds,
    quizAttemptCount,
    quizCorrectCount,
    savedReflections,
    preSubmitSnapshot,
  }), [
    page,
    currentFocus,
    needsFixJobs,
    activeJobs,
    latestJob,
    selectedRevisionIssue,
    openedConceptIds,
    quizAttemptCount,
    quizCorrectCount,
    savedReflections,
    preSubmitSnapshot,
  ]);

  const updateStudyProgress = React.useCallback((updater) => {
    setStudyProgress((prev) => {
      const next = typeof updater === "function" ? updater(prev || {}) : updater;
      const normalized = {
        openedConceptIds: Array.isArray(next.openedConceptIds) ? next.openedConceptIds : [],
        quizAttempts: next.quizAttempts && typeof next.quizAttempts === "object" ? next.quizAttempts : {},
        lastOpenedConceptId: next.lastOpenedConceptId || null,
      };
      writeStudentStudyProgress_(normalized);
      return normalized;
    });
  }, []);

  const markLessonOpened = React.useCallback((conceptId) => {
    if (!conceptId) return;
    updateStudyProgress((prev) => {
      const opened = Array.isArray(prev.openedConceptIds) ? prev.openedConceptIds : [];
      return {
        ...prev,
        openedConceptIds: opened.includes(conceptId) ? opened : [...opened, conceptId],
        lastOpenedConceptId: conceptId,
      };
    });
  }, [updateStudyProgress]);

  const recordQuizAttempt = React.useCallback((quizId, correct) => {
    if (!quizId) return;
    updateStudyProgress((prev) => {
      const current = (prev.quizAttempts && prev.quizAttempts[quizId]) || { attempts: 0, correct: false };
      return {
        ...prev,
        quizAttempts: {
          ...(prev.quizAttempts || {}),
          [quizId]: {
            attempts: (current.attempts || 0) + 1,
            correct: Boolean(current.correct || correct),
            lastAttemptAt: new Date().toISOString(),
          },
        },
      };
    });
  }, [updateStudyProgress]);

  React.useEffect(() => {
    if (revisionIssues.length > 0 && !revisionIssues.some((issue) => issue.code === revisionIssueCode)) {
      setRevisionIssueCode(revisionIssues[0].code);
    }
  }, [revisionIssues, revisionIssueCode]);

  React.useEffect(() => {
    if (selectedConceptId && !filteredConcepts.some((concept) => concept.id === selectedConceptId)) {
      setSelectedConceptId(filteredConcepts[0]?.id || null);
    }
  }, [filteredConcepts, selectedConceptId]);

  const selectedConcept = filteredConcepts.find((concept) => concept.id === selectedConceptId) || filteredConcepts[0] || null;
  const openReadyLoopCoachDemo = React.useCallback((scenarioId, source) => {
    const scenario = getReadyLoopCoachScenario_(scenarioId);
    setReadyLoopCoachDemo({
      open: true,
      scenarioId: scenario.id,
      phase: "question",
      selected: null,
      attempt: 0,
      source: source || "home",
    });
  }, []);
  const closeReadyLoopCoachDemo = React.useCallback(() => {
    setReadyLoopCoachDemo((current) => ({ ...current, open: false }));
  }, []);
  const openPreSubmitMode = React.useCallback((mode = "laser") => {
    setPreSubmitMode(mode);
    onNavigate("presubmit");
  }, [onNavigate]);
  const selectReadyLoopCoachScenario = React.useCallback((scenarioId) => {
    const scenario = getReadyLoopCoachScenario_(scenarioId);
    setReadyLoopCoachDemo((current) => ({
      ...current,
      scenarioId: scenario.id,
      phase: "question",
      selected: null,
      attempt: 0,
    }));
  }, []);
  const answerReadyLoopCoachDemo = React.useCallback((index) => {
    setReadyLoopCoachDemo((current) => {
      const scenario = getReadyLoopCoachScenario_(current.scenarioId);
      return {
        ...current,
        selected: index,
        phase: index === scenario.correctIndex ? "success" : "hint",
      };
    });
  }, []);
  const showReadyLoopCoachCommonMistake = React.useCallback(() => {
    setReadyLoopCoachDemo((current) => ({
      ...current,
      selected: getReadyLoopCoachScenario_(current.scenarioId).commonWrongIndex,
      phase: "hint",
    }));
  }, []);
  const retryReadyLoopCoachDemo = React.useCallback(() => {
    setReadyLoopCoachDemo((current) => ({
      ...current,
      phase: "retry",
      selected: null,
      attempt: current.attempt + 1,
    }));
  }, []);
  const applyReadyLoopCoachDemo = React.useCallback(() => {
    const scenario = getReadyLoopCoachScenario_(readyLoopDemo.scenarioId);
    setReadyLoopCoachDemo((current) => ({ ...current, open: false }));
    if (scenario.applyPage) onNavigate(scenario.applyPage);
    if (scenario.applyMessage) onOpenAsk(coachPromptForNextMove_(scenario.applyMessage));
  }, [readyLoopDemo.scenarioId, onNavigate, onOpenAsk]);
  const openStudentJobFromActivity = React.useCallback((job) => {
    if (!job) return;
    const action = submissionNextAction_(job);
    if (action.page === "revision") onNavigate("revision", job.id);
    else if (job.state === "completed") onOpenJob(job.id);
    else onNavigate("submissions", job.id);
  }, [onNavigate, onOpenJob]);

  const renderPage = () => {
    switch (page) {
      case "journey":
        return (
          <JourneyPage
            name={name}
            stats={journeyStats}
            learningProfile={learningProfile}
          revisionJob={selectedRevisionJob}
          recentWins={recentWins}
          onNavigate={onNavigate}
          onOpenAsk={onOpenAsk}
          onOpenDemo={openReadyLoopCoachDemo}
        />
      );
      case "studio":
        return (
          <StudyStudioPage
            name={name}
            learningProfile={learningProfile}
            selectedConcept={selectedConcept}
            setSelectedConceptId={setSelectedConceptId}
            openedConceptIds={openedConceptIds}
            quizAttemptCount={quizAttemptCount}
            quizCorrectCount={quizCorrectCount}
            markLessonOpened={markLessonOpened}
            recordQuizAttempt={recordQuizAttempt}
            onOpenAsk={onOpenAsk}
            onNavigate={onNavigate}
            onOpenDemo={openReadyLoopCoachDemo}
          />
        );
      case "presubmit":
        return (
          <PreSubmitCheckPage
            snapshot={preSubmitSnapshot}
            mode={preSubmitMode}
            onModeChange={setPreSubmitMode}
            onOpenAsk={onOpenAsk}
            onSubmit={() => onNavigate("submit")}
            onNavigate={onNavigate}
            onOpenDemo={openReadyLoopCoachDemo}
          />
        );
      case "submissions":
        return (
          <SubmissionsPage
            jobs={myJobs}
            onNavigate={onNavigate}
            onOpenJob={onOpenJob}
            onOpenPreSubmit={openPreSubmitMode}
          />
        );
      case "revision":
        return (
          <RevisionClinicPage
            job={selectedRevisionJob}
            issues={revisionIssues}
            selectedIssue={selectedRevisionIssue}
            revisionTab={revisionTab}
            setRevisionTab={setRevisionTab}
            setRevisionIssueCode={setRevisionIssueCode}
            onOpenAsk={onOpenAsk}
            onNavigate={onNavigate}
            onOpenDemo={openReadyLoopCoachDemo}
          />
        );
      case "concepts":
        return (
          <ConceptsPage
            query={conceptQuery}
            setQuery={setConceptQuery}
            filter={conceptFilter}
            setFilter={setConceptFilter}
            concepts={filteredConcepts}
            selectedConcept={selectedConcept}
            onSelectConcept={setSelectedConceptId}
            onOpenAsk={onOpenAsk}
            onOpenDemo={openReadyLoopCoachDemo}
          />
        );
      case "progress":
        return (
          <ProgressPage
            learningProfile={learningProfile}
            confidence={progressConfidence}
            onOpenAsk={onOpenAsk}
            onNavigate={onNavigate}
          />
        );
      case "reflect":
        return (
          <ReflectPage
            prompts={reflectionPrompts}
            reflectionPromptIndex={reflectionPromptIndex}
            setReflectionPromptIndex={setReflectionPromptIndex}
            reflections={savedReflections}
            learningProfile={learningProfile}
            onOpenAsk={onOpenAsk}
            onOpenDemo={openReadyLoopCoachDemo}
          />
        );
      case "help":
        return (
          <HelpSupportPage
            faqOpenId={faqOpenId}
            setFaqOpenId={setFaqOpenId}
            onOpenAsk={onOpenAsk}
            onNavigate={onNavigate}
            onOpenDemo={openReadyLoopCoachDemo}
          />
        );
      case "home":
      default:
        return (
          <HomePage
            name={name}
            learningProfile={learningProfile}
            activeJobs={activeJobs}
            needsFixJobs={needsFixJobs}
            recentActivity={recentActivity}
            preSubmitSnapshot={preSubmitSnapshot}
            onNavigate={onNavigate}
            onOpenAsk={onOpenAsk}
            onOpenDemo={openReadyLoopCoachDemo}
            onOpenJobFromActivity={openStudentJobFromActivity}
          />
        );
    }
  };

  return (
    <>
      <div className="dt-studio-shell">
        <StudentSidebar
          compact={compact}
          page={page}
          onNavigate={onNavigate}
          onOpenAsk={onOpenAsk}
        />
        <div className="dt-studio-shell-main">
          <StudentNextActionBanner
            action={nextAction}
            onNavigate={onNavigate}
            onOpenAsk={onOpenAsk}
          />
          <StudentPageErrorBoundary
            page={page}
            onNavigate={onNavigate}
            onOpenAsk={onOpenAsk}
            onClearProgress={() => setStudyProgress(clearStudentStudyProgress_())}
          >
            {renderPage()}
          </StudentPageErrorBoundary>
          <StudioProcessStrip />
        </div>
      </div>
      <BackToTopButton hidden={askCoachOpen || readyLoopDemo.open} />
      <ReadyLoopCoachDemoModal
        state={readyLoopDemo}
        onClose={closeReadyLoopCoachDemo}
        onSelectScenario={selectReadyLoopCoachScenario}
        onAnswer={answerReadyLoopCoachDemo}
        onShowCommonMistake={showReadyLoopCoachCommonMistake}
        onRetry={retryReadyLoopCoachDemo}
        onApply={applyReadyLoopCoachDemo}
        onOpenAsk={onOpenAsk}
      />
    </>
  );
}

const StudentSidebar = ({ compact, page, onNavigate, onOpenAsk }) => (
  <aside className="dt-studio-sidebar">
    <nav className="dt-studio-nav" aria-label="Student studio sections" style={{
      display: "grid",
      gap: 4,
      marginBottom: 14,
    }}>
      {STUDENT_STUDIO_NAV.map((item) => {
        const active = item.page === page;
        return (
          <button
            key={item.page}
            className={`dt-studio-nav-button${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={() => onNavigate(item.page)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              width: "100%",
              border: "none",
              borderRadius: 14,
              padding: compact ? "9px 11px" : "10px 12px",
              background: active ? "linear-gradient(135deg, rgba(130,96,250,0.16), rgba(255,255,255,1))" : "transparent",
              color: active ? "var(--accent-ink)" : "var(--ink-600)",
              fontSize: 14,
              fontWeight: active ? 600 : 500,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
    <Card padding={14} className="dt-studio-coach-card" style={{ background: "linear-gradient(180deg, rgba(242,238,255,0.98), rgba(255,255,255,1))", borderRadius: 18 }}>
      <div className="small-caps" style={{ marginBottom: 7, color: "var(--accent-ink)" }}>Studio coach</div>
      <div style={{ fontSize: 12.8, color: "var(--ink-700)", lineHeight: 1.48, marginBottom: 10 }}>
        Ask for one concept, one check, or one next move.
      </div>
      <div className="dt-studio-coach-robot">
        <div className="dt-studio-coach-robot-inner">
          <RobotMini compact />
        </div>
      </div>
      <Button size="sm" variant="accent" icon="sparkles" onClick={() => onOpenAsk(coachPromptForNextMove_("the DT Learning Studio home page"))} style={{ width: "100%", justifyContent: "center", marginTop: 10, borderRadius: 12 }}>
        Ask Coach
      </Button>
    </Card>
  </aside>
);

const StudentNextActionBanner = ({ action, onNavigate, onOpenAsk }) => {
  if (!action) return null;
  const toneClass = `dt-studio-next-action--${action.tone || "learn"}`;
  const handlePrimary = () => {
    if (action.page === "ask") {
      onOpenAsk?.(action.ask || "What should I do next?");
      return;
    }
    onNavigate?.(action.page || "home", action.jobId || null);
  };
  return (
    <section className={`dt-studio-next-action ${toneClass}`} aria-label="Student next action">
      <div className="dt-studio-next-action-copy">
        <span className="dt-studio-next-action-label">{action.label || "Next"}</span>
        <strong>{action.title}</strong>
        <em>{action.body}</em>
      </div>
      <div className="dt-studio-next-action-actions">
        <Button size="sm" variant="accent" onClick={handlePrimary}>
          {action.cta || "Continue"}
        </Button>
        <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk?.(action.ask || "What should I do next?")}>
          Ask Coach
        </Button>
      </div>
    </section>
  );
};

class StudentPageErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    if (typeof console !== "undefined" && typeof console.warn === "function") {
      console.warn("ReadyLoop student section failed", error && error.message ? error.message : error);
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const isStudyStudio = this.props.page === "studio";
    return (
      <Card padding={20} className="dt-studio-crash-fallback" style={{ borderRadius: 24, marginBottom: 18, background: "linear-gradient(135deg, rgba(255,247,237,0.98), rgba(255,255,255,1))", border: "1px solid rgba(245,158,11,0.32)" }}>
        <div className="small-caps" style={{ color: "oklch(54% 0.16 55)", marginBottom: 8 }}>Section recovery</div>
        <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>
          {isStudyStudio ? "Study Studio could not load this section." : "This student section could not load."}
        </h2>
        <p style={{ margin: "0 0 14px", color: "var(--ink-650)", lineHeight: 1.55 }}>
          Your public-demo data is still session-only. Use the recovery actions below; no technical debug details or private data are shown here.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <Button size="sm" variant="accent" onClick={() => this.props.onNavigate?.("home")}>
            Return to Student Home
          </Button>
          <Button size="sm" variant="ghost" onClick={() => {
            this.props.onClearProgress?.();
            this.setState({ failed: false });
          }}>
            Try clearing demo session progress
          </Button>
          <Button size="sm" variant="ghost" icon="sparkles" onClick={() => this.props.onOpenAsk?.("Give me a 5-minute Study Studio plan using public demo context only.")}>
            Ask Coach for a study plan
          </Button>
        </div>
      </Card>
    );
  }
}

const BackToTopButton = ({ hidden = false }) => {
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (hidden || !visible) return null;
  return (
    <button
      type="button"
      className="dt-studio-backtop"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
    >
      Top
    </button>
  );
};

const HomePage = ({ name, learningProfile, activeJobs, needsFixJobs, recentActivity, preSubmitSnapshot, onNavigate, onOpenAsk, onOpenDemo, onOpenJobFromActivity }) => {
  const revisionCount = needsFixJobs.length;
  const activeCount = activeJobs.length;
  const currentFocus = learningProfile.currentFocus || learningProfile.recommendedFocus || (learningProfile.featuredConcepts || [])[0] || null;
  const confidence = Math.min(92, 56 + (learningProfile.readyJobsCount || 0) * 7 + (learningProfile.reflectionCount || 0) * 4 + activeCount * 3);
  const homeActions = [
    {
      title: "Learn a concept",
      body: currentFocus ? `${currentFocus.title} in one short lesson` : "Open a short DT lesson before you build",
      icon: "book",
      accent: "oklch(69% 0.16 280)",
      tag: currentFocus ? "Start here" : "5 min",
      cta: "Learn",
      onClick: () => onNavigate("studio"),
    },
    {
      title: "Run pre-submit check",
      body: "Preview likely issues before you upload",
      icon: "check",
      accent: "oklch(64% 0.14 230)",
      tag: `${preSubmitSnapshot.score}% ready`,
      cta: "Check",
      onClick: () => onNavigate("presubmit"),
    },
    {
      title: "Submit with guidance",
      body: "Use the guided upload flow and studio rules",
      icon: "upload",
      accent: "oklch(72% 0.17 45)",
      tag: activeCount ? `${activeCount} active` : "Guided flow",
      cta: "Submit",
      onClick: () => onNavigate("submit"),
    },
    {
      title: "Fix returned work",
      body: revisionCount ? "Continue your open revision loop calmly" : "See how Revision Clinic coaches one issue at a time",
      icon: "warn",
      accent: "oklch(76% 0.16 58)",
      tag: revisionCount ? `${revisionCount} open` : "Try demo",
      cta: "Revise",
      onClick: () => onNavigate("revision", needsFixJobs[0]?.id || null),
    },
    {
      title: "Quick revision challenge",
      body: "Answer one DT question and lock in a key term",
      icon: "sparkles",
      accent: "oklch(71% 0.18 310)",
      tag: "1 min",
      cta: "Try Demo",
      onClick: () => onOpenDemo("vector-vs-raster", "home-action"),
    },
  ];
  const studioJourney = [
    { title: "Understand", body: currentFocus?.title || "Start with the concept that matters next.", done: true },
    { title: "Check", body: "Run one calm self-check before machine time is used.", done: true },
    { title: "Submit", body: activeCount > 0 ? `${activeCount} live workflow step${activeCount === 1 ? "" : "s"} in motion.` : "Upload only when you can explain why the file is ready.", active: true },
    { title: "Improve", body: revisionCount > 0 ? `${revisionCount} revision loop${revisionCount === 1 ? "" : "s"} open right now.` : "Use Revision Clinic when feedback arrives." },
    { title: "Reflect", body: learningProfile.latestReflection ? "Save one reflection to lock in the lesson." : "Write one short reflection after your next build." },
  ];
  const journeySteps = [
    { label: "Understand", body: "Learn the idea", active: true },
    { label: "Check", body: "Check the file" },
    { label: "Submit", body: "Upload calmly" },
    { label: "Improve", body: "Fix what matters" },
    { label: "Master", body: "Build judgement" },
  ];
  const quickQuiz = {
    id: "home-cam",
    question: "What is the main benefit of using CAM?",
    options: [
      "Makes drawings pretty",
      "Creates toolpaths for machines",
      "Changes colours automatically",
      "Removes kerf",
    ],
    correctIndex: 1,
    term: "CAM",
    explanationCorrect: "Yes. CAM turns prepared geometry into machine instructions such as toolpaths, cut rules, or print setup.",
    explanationWrong: "This answer usually means you are mixing up CAD and CAM. CAD shapes the design. CAM prepares the machine actions.",
    retryPrompt: "On your retry, ask: is this step about designing the object, or about preparing how the machine will make it?",
    demoScenarioId: "cad-vs-cam",
  };
  const openCoachDemo = () => {
    onOpenDemo("line-colour", "home");
  };

  return (
    <div className="dt-studio-page-grid dt-studio-home-grid">
      <div className="dt-studio-page-main">
        <Card padding={0} className="dt-studio-home-hero-card dt-page-hero-card">
          <div className="dt-page-hero-grid">
            <div className="dt-page-hero-copy">
              <div>
                <div className="small-caps dt-page-hero-kicker">DT learning studio</div>
                <h1 className="dt-page-hero-title" style={{ maxWidth: 520 }}>
                  Hey {name}! <span aria-hidden="true">👋</span> Build DT judgement before machine time starts.
                </h1>
                <div className="dt-page-hero-body">
                  Learn one idea, run one calm check, then move into fabrication with clearer CAD, CAM, and workshop thinking.
                </div>
              </div>
              <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginTop: 14 }}>
                <MetricChip tone="soft" label={currentFocus ? `Next concept: ${currentFocus.title}` : "Start with a short DT lesson"} />
                <MetricChip tone="warn" label={revisionCount ? `${revisionCount} revision loop${revisionCount === 1 ? "" : "s"} open` : "No urgent fixes"} />
                <MetricChip tone="soft" label={`${confidence}% readiness signal`} />
              </div>
              <div className="dt-page-hero-actions">
                <Button size="sm" variant="accent" onClick={() => onNavigate("studio")} icon="book">
                  Continue learning
                </Button>
                <Button size="sm" variant="default" onClick={() => onNavigate("presubmit")} icon="check">
                  Check before upload
                </Button>
                <Button size="sm" variant="ghost" onClick={openCoachDemo} icon="sparkles">
                  Try Demo
                </Button>
              </div>
            </div>
            <HeroFabricationScene {...STUDENT_PAGE_SCENE_ASSETS.home} />
          </div>
        </Card>

        <Card padding={18} style={{ marginBottom: 18, borderRadius: 24 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
            <div>
              <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Today&apos;s action zone</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>Choose one strong next move</div>
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>Designed for short, calm progress</div>
          </div>
          <div className="dt-studio-action-grid">
            {homeActions.map((action) => (
              <ActionTile key={action.title} action={action} />
            ))}
          </div>
        </Card>

        <div className="dt-studio-home-lower-grid">
          <Card padding={22} style={{ borderRadius: 24 }}>
            <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Learning in motion</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>
              {currentFocus?.title || "Vector vs Raster"}
            </div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 14 }}>
              {currentFocus?.whyItMatters || "Understand the difference and why it matters before the file reaches a machine."}
            </div>
            <TodayLessonCard
              title={currentFocus?.title || "Vector vs Raster"}
              body={currentFocus?.selfCheck || currentFocus?.whyItMatters || "Use one quick lesson to build the right DT judgement before you upload."}
              onAction={() => onNavigate("studio")}
            />
          </Card>

          <Card padding={22} style={{ borderRadius: 24 }}>
            <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Recent learning snapshot</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Small steps, real build progress.</div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 16 }}>
              Your readiness signal grows when visible demo evidence shows that you catch issues earlier, explain the right terms, and reflect after feedback.
            </div>
            <div className="dt-studio-home-stats-grid">
              <SnapshotStatCard label="Lessons touched" value={learningProfile.conceptCoverageCount || 0} body="Concepts opened this term" tone="violet" />
              <SnapshotStatCard label="Ready jobs" value={learningProfile.readyJobsCount || 0} body="Files now reading more clearly" tone="green" />
              <SnapshotStatCard label="Reflections" value={learningProfile.reflectionCount || 0} body="Short loops saved after feedback" tone="warm" />
            </div>
            <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 16, background: "var(--ink-50)", border: "1px solid var(--ink-150)" }}>
              <div className="small-caps" style={{ marginBottom: 6 }}>Coach insight</div>
              <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.6 }}>
                {learningProfile.progressNote || "You are building better DT judgement by checking first and treating revision as part of the making process."}
              </div>
            </div>
          </Card>
        </div>

        <Card padding={22} style={{ borderRadius: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Your Learning Journey</div>
          <JourneyStepper steps={journeySteps} />
          <div style={{ marginTop: 18 }}>
            <TodayLessonCard
              title={currentFocus?.title || "Vector vs Raster"}
              body={currentFocus?.whyItMatters || "Understand the difference and why it matters for laser cutting."}
              onAction={() => onOpenAsk(coachPromptForConceptLesson_(currentFocus?.title || "vector vs raster", "the concept I am looking at now"))}
            />
          </div>
        </Card>
      </div>

      <div className="dt-studio-page-rail">
        <RailCard title="Studio Journey" eyebrow="Follow these steps — one at a time.">
          <div style={{ display: "grid", gap: 10 }}>
            {studioJourney.map((step, index) => (
              <JourneyRailStep key={step.title} index={index + 1} step={step} />
            ))}
          </div>
        </RailCard>

        <RailCard title="AI Pre-Submit Check" eyebrow={`${preSubmitSnapshot.shortLabel} · ${preSubmitSnapshot.subtitle}`}>
          <div style={{ display: "grid", gridTemplateColumns: "88px 1fr", gap: 14, alignItems: "center", marginBottom: 14 }}>
            <ProgressRing value={preSubmitSnapshot.score} />
            <div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>Looking good.</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
                A few things to check before you submit.
              </div>
            </div>
          </div>
          <div className="small-caps" style={{ marginBottom: 10 }}>Likely issues we detected</div>
          <div style={{ display: "grid", gap: 10 }}>
            {preSubmitSnapshot.issues.slice(0, 3).map((issue) => (
              <IssueSummaryRow key={issue.key} issue={issue} onClick={() => onNavigate("presubmit")} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <Button size="sm" variant="accent" onClick={openCoachDemo}>Try Demo</Button>
            <Button size="sm" variant="ghost" onClick={() => onNavigate("presubmit")}>Inspect preview</Button>
          </div>
        </RailCard>

        <MiniQuizCard
          id={quickQuiz.id}
          title="Quick Revision"
          question={quickQuiz.question}
          options={quickQuiz.options}
          correctIndex={quickQuiz.correctIndex}
          reward="Earn 10 XP"
          term={quickQuiz.term}
          explanationCorrect={quickQuiz.explanationCorrect}
          explanationWrong={quickQuiz.explanationWrong}
          retryPrompt={quickQuiz.retryPrompt}
          demoScenarioId={quickQuiz.demoScenarioId}
          onOpenDemo={onOpenDemo}
          onOpenAsk={onOpenAsk}
        />

        <RailCard title="Next helpful move">
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
            {revisionCount ? "Close one revision loop" : "Run one calm check before you upload"}
          </div>
          <div style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.58 }}>
            {revisionCount
              ? "Use Revision Clinic to understand the issue, learn the DT term behind it, then resubmit with more confidence."
              : "Open the AI pre-submit preview to spot likely file problems, learn why they matter, then upload."}
          </div>
          <Button
            size="sm"
            variant="accent"
            iconRight="chevron-right"
            onClick={() => onNavigate(revisionCount ? "revision" : "presubmit", needsFixJobs[0]?.id || null)}
            style={{ width: "100%", justifyContent: "center", marginTop: 14 }}
          >
            Continue
          </Button>
        </RailCard>

        <RailCard title="Recent Activity">
          <div style={{ display: "grid", gap: 12 }}>
            {(recentActivity.length ? recentActivity : activeJobs).slice(0, 3).map((job) => (
              <ActivityRow key={job.id} job={job} onClick={() => onOpenJobFromActivity(job)} />
            ))}
          </div>
          <Button size="sm" variant="ghost" onClick={() => onNavigate("submissions")} style={{ width: "100%", justifyContent: "center", marginTop: 14 }}>
            View submissions
          </Button>
        </RailCard>

        <RailCard title="Studio Coach Says">
          <CoachQuoteCard
            quote={revisionCount
              ? "You already know the next move. Fix one issue, learn the term behind it, then run the check again."
              : "You do not need to guess. Learn one concept, run one calm check, then upload with confidence."}
            actionLabel="Ask Coach"
            onAction={() => onOpenAsk(coachPromptForNextMove_("my current DT workflow in the studio"))}
          />
        </RailCard>
      </div>
    </div>
  );
};

const JourneyPage = ({ name, stats, learningProfile, revisionJob, recentWins, onNavigate, onOpenAsk, onOpenDemo }) => {
  const steps = [
    { number: 1, title: "Understand", body: "Learn the basics", action: "Learn", page: "studio", active: true },
    { number: 2, title: "Check", body: "Self-check your file", action: "Check", page: "presubmit" },
    { number: 3, title: "Submit", body: "Send with confidence", action: "Submit", page: "submit" },
    { number: 4, title: "Improve", body: "Fix and reflect", action: "Revise", page: "revision", jobId: revisionJob?.id || null },
    { number: 5, title: "Master", body: "Build your DT skills", action: "View Progress", page: "progress" },
  ];
  const challengeQuiz = {
    id: "journey-quiz",
    title: "Practice Challenge",
    question: "Which is best for detailed laser engraving?",
    options: ["Vector", "Raster"],
    correctIndex: 1,
    reward: "+10 XP",
    term: "Raster",
    explanationCorrect: "Correct. Detailed shaded engraving usually comes from raster artwork because the machine reads pixel density for tone.",
    explanationWrong: "This answer often means the student is mixing up shape-cutting logic with image-engraving logic. Vector is great for paths. Raster is used for tonal image engraving.",
    retryPrompt: "Ask yourself: do I want the laser to follow a path, or interpret image pixels?",
    demoScenarioId: "vector-vs-raster",
  };

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero
          title="My Journey"
          body="Build your DT confidence step by step."
          scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.journey} />}
        />
        <Card padding={22} style={{ marginBottom: 18 }}>
          <LargeJourneyStepper steps={steps} onStepSelect={(step) => onNavigate(step.page, step.jobId || null)} />
          <div className="dt-studio-metric-grid" style={{ marginTop: 18 }}>
            <MetricPanel label="Reflections saved" value={stats.streak} sub="Visible learning records" tone="warm" />
            <MetricPanel label="Practice points" value={stats.xp} sub="Demo learning activity" tone="violet" />
            <MetricPanel label="Lessons completed" value={stats.lessons} sub="Keep building" tone="green" />
          </div>
        </Card>
        <div className="dt-studio-three-up" style={{ marginBottom: 18 }}>
          <SpotlightCard
            eyebrow="Current lesson"
            title={learningProfile.currentFocus?.title || "Vector vs Raster"}
            body={learningProfile.currentFocus?.whyItMatters || "Understand the difference and why it matters for laser cutting."}
            footer="~6 min lesson"
            actionLabel="Continue lesson"
            onAction={() => onNavigate("studio")}
          />
          <SpotlightCard
            eyebrow="Revision goal"
            title={revisionJob ? `Finish ${revisionJob.title}` : "Finish one returned issue"}
            body={revisionJob ? "Make progress on one returned submission issue." : "Use Revision Clinic to practise improvement and reflection."}
            progress={`${Math.max(1, revisionJob ? getIssueCodesForStudentJob_(revisionJob).length : 1)}/3 issues`}
            actionLabel="Go to Revision Clinic"
            onAction={() => onNavigate("revision", revisionJob?.id || null)}
          />
          <MiniQuizCard
            id={challengeQuiz.id}
            title={challengeQuiz.title}
            question={challengeQuiz.question}
            options={challengeQuiz.options}
            correctIndex={challengeQuiz.correctIndex}
            reward={challengeQuiz.reward}
            term={challengeQuiz.term}
            explanationCorrect={challengeQuiz.explanationCorrect}
            explanationWrong={challengeQuiz.explanationWrong}
            retryPrompt={challengeQuiz.retryPrompt}
            demoScenarioId={challengeQuiz.demoScenarioId}
            onOpenDemo={onOpenDemo}
            onOpenAsk={onOpenAsk}
          />
        </div>
      </div>
      <div className="dt-studio-page-rail">
        <RailCard title="Studio Coach">
          <CoachQuoteCard
            quote={`You are doing great, ${name}. Every step builds your DT confidence.`}
            actionLabel="Ask Coach"
            onAction={() => onOpenAsk(coachPromptForSupportQuestion_("What should I focus on next in my learning journey?", "my current learning journey"))}
            simple
          />
        </RailCard>
        <RailCard title="Recent wins">
          <div style={{ display: "grid", gap: 12 }}>
            {recentWins.slice(0, 3).map((win, index) => (
              <div key={win} style={{ display: "grid", gridTemplateColumns: "18px 1fr auto", gap: 10, alignItems: "center" }}>
                <Icon name="check" size={16} style={{ color: "var(--s-completed)" }} />
                <div style={{ fontSize: 13.5 }}>{win}</div>
                <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{index + 1}d ago</div>
              </div>
            ))}
          </div>
          <Button size="sm" variant="ghost" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => onNavigate("progress")}>
            See all wins
          </Button>
        </RailCard>
        <RailCard title="Upcoming tasks">
          <TaskList items={[
            { label: "Finish returned issue", due: "Due today" },
            { label: "Quiz: Vector vs Raster", due: "Due tomorrow" },
            { label: "Reflect on feedback", due: "Due in 2 days" },
          ]} />
          <Button size="sm" variant="ghost" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => onNavigate("submissions")}>
            View all tasks
          </Button>
        </RailCard>
      </div>
    </div>
  );
};

const StudyStudioPage = ({
  learningProfile,
  selectedConcept,
  setSelectedConceptId,
  openedConceptIds = [],
  quizAttemptCount = 0,
  quizCorrectCount = 0,
  markLessonOpened = () => {},
  recordQuizAttempt = () => {},
  onOpenAsk,
  onNavigate,
  onOpenDemo,
}) => {
  const pathways = (learningProfile.studyPathways || []).slice(0, 4);
  const quickLessons = (learningProfile.featuredConcepts || []).slice(0, 6);
  const commonMistakes = (learningProfile.commonMistakes || []).slice(0, 3);
  const featuredBeforeSubmit = quickLessons.slice(0, 3);
  const quiz = {
    id: "studio-quiz",
    title: "Quick revision MCQ",
    question: "Which file type is best for laser cutting?",
    options: ["PNG", "JPG", "SVG", "DOCX"],
    correctIndex: 2,
    reward: "Earn 10 XP",
    term: "Vector file",
    explanationCorrect: "Yes. SVG keeps vector paths sharp and readable, so it is much better for cut geometry than a flat screenshot image.",
    explanationWrong: "This answer suggests a common misconception: pictures can show the design, but the laser needs clean vector paths or clearly defined engraving data.",
    retryPrompt: "On your retry, look for the file type that preserves paths rather than pixels.",
    demoScenarioId: "vector-vs-raster",
  };
  const conceptFocusRef = React.useRef(null);
  const pathwayFocusRef = React.useRef(null);
  const mistakeFocusRef = React.useRef(null);
  const quickFocusRef = React.useRef(null);
  const [studyFocusKey, setStudyFocusKey] = React.useState("concept");
  const focusStudySection = React.useCallback((key) => {
    setStudyFocusKey(key);
    const targetRef = key === "pathway"
      ? pathwayFocusRef
      : key === "mistakes"
        ? mistakeFocusRef
        : key === "quick"
          ? quickFocusRef
          : conceptFocusRef;
    targetRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, []);
  const focusChips = [
    { key: "concept", label: "Begin with one concept" },
    { key: "pathway", label: "Pick a machine pathway" },
    { key: "mistakes", label: "Learn from common mistakes" },
    { key: "quick", label: "Open only what helps now" },
  ];

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero
          title="Study Studio"
          body="Explore short lessons, machine pathways, and common mistakes before the file reaches a real workshop review."
          scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.studio} />}
        />

        <Card padding={16} className="dt-studio-focus-card">
          <div className="dt-studio-focus-tabs" aria-label="Study Studio focus controls">
            {focusChips.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`dt-studio-focus-chip${studyFocusKey === item.key ? " is-active" : ""}`}
                aria-pressed={studyFocusKey === item.key}
                onClick={() => focusStudySection(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Card>

        <div className="dt-studio-three-up" style={{ marginBottom: 18 }}>
          <FocusCalloutCard
            title="Learn before submit"
            body="Open the concept that explains your next fabrication rule before you upload."
            icon="book"
            accent="var(--accent)"
          />
          <FocusCalloutCard
            title="Check machine logic"
            body="Use short lessons to understand what a laser or printer actually reads from the file."
            icon="check"
            accent="oklch(67% 0.14 225)"
          />
          <FocusCalloutCard
            title="Practise through mistakes"
            body="Use common revision issues as mini lessons in vector logic, printability, and technical communication."
            icon="warn"
            accent="oklch(74% 0.16 50)"
          />
        </div>

        <div ref={pathwayFocusRef} className="dt-studio-section-anchor">
          <SectionHeader title="Explore learning pathways" />
        </div>
        <div className="dt-studio-pathway-grid">
          {pathways.map((pathway) => (
            <PathwayPanel
              key={pathway.id}
              pathway={pathway}
              onSelect={() => onOpenAsk(pathway.askPrompt || coachPromptForConceptLesson_(pathway.title, "the pathway I want to study next"))}
            />
          ))}
        </div>

        <div ref={conceptFocusRef} className="dt-studio-section-anchor">
          <SectionHeader title="Most useful before submission" />
        </div>
        <div className="dt-studio-three-up" style={{ marginBottom: 18 }}>
          {featuredBeforeSubmit.map((concept, index) => (
            <LessonTile
              key={`before-${concept.id}`}
              concept={concept}
              time={lessonTimeLabel_(concept, index)}
              completed={openedConceptIds.includes(concept.id)}
              onClick={() => {
                markLessonOpened(concept.id);
                setSelectedConceptId(concept.id);
                onNavigate("concepts");
              }}
            />
          ))}
        </div>

        <div ref={quickFocusRef} className="dt-studio-section-anchor">
          <SectionHeader title="Popular quick lessons" />
        </div>
        <div className="dt-studio-lesson-grid">
          {quickLessons.map((concept, index) => (
            <LessonTile
              key={concept.id}
              concept={concept}
              time={lessonTimeLabel_(concept, index)}
              completed={openedConceptIds.includes(concept.id)}
              onClick={() => {
                markLessonOpened(concept.id);
                setSelectedConceptId(concept.id);
                onNavigate("concepts");
              }}
            />
          ))}
        </div>

        <div ref={mistakeFocusRef} className="dt-studio-section-anchor">
          <SectionHeader title="Learn by mistake" />
        </div>
        <div className="dt-studio-mistake-strip">
          {commonMistakes.map((mistake) => (
            <MistakeLessonCard
              key={mistake.code}
              mistake={mistake}
              onClick={() => onOpenAsk(mistake.askPrompt || coachPromptForMisconception_(mistake.title, "a common student fabrication mistake"))}
            />
          ))}
        </div>

        {selectedConcept && (
          <Card padding={20} style={{ marginTop: 18, borderRadius: 24 }}>
            <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Use this concept across the build loop</div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>{selectedConcept.title}</div>
            <div className="dt-studio-three-up">
              {conceptWorkflowMoments_(selectedConcept).map((moment, index) => (
                <FocusCalloutCard
                  key={`${selectedConcept.id}-moment-${index}`}
                  title={index === 0 ? "Understand it" : index === 1 ? "Check it" : "Use it again"}
                  body={moment}
                  icon={index === 0 ? "book" : index === 1 ? "check" : "sparkles"}
                  accent={index === 0 ? "var(--accent)" : index === 1 ? "oklch(67% 0.14 225)" : "oklch(72% 0.16 48)"}
                />
              ))}
            </div>
          </Card>
        )}
      </div>
      <div className="dt-studio-page-rail">
        <RailCard title="Continue where you left off">
          <ContinuationCard
            title={pathways[0]?.title || "Laser Cut Basics"}
            body={pathways[0]?.concepts?.[2]?.title || "03. Material & Thickness"}
            value={65}
            primaryLabel="Continue lesson"
            secondaryLabel="View progress"
            onPrimary={() => onOpenAsk(pathways[0]?.askPrompt || coachPromptForConceptLesson_(pathways[0]?.title || "the DT lesson I should continue next", "the lesson I should continue next"))}
            onSecondary={() => onNavigate("progress")}
          />
        </RailCard>
        <MiniQuizCard
          id={quiz.id}
          title={quiz.title}
          question={quiz.question}
          options={quiz.options}
          correctIndex={quiz.correctIndex}
          reward={quiz.reward}
          term={quiz.term}
          explanationCorrect={quiz.explanationCorrect}
          explanationWrong={quiz.explanationWrong}
          retryPrompt={quiz.retryPrompt}
          demoScenarioId={quiz.demoScenarioId}
          onOpenDemo={onOpenDemo}
          onOpenAsk={onOpenAsk}
          onAttempt={({ correct }) => recordQuizAttempt(quiz.id, correct)}
        />
        <RailCard title="Session learning record">
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ fontSize: 12.8, color: "var(--ink-700)", lineHeight: 1.55 }}>
              PUBLIC_DEMO stores this study progress in this browser session only. It helps the coach suggest the next concept without exposing real student data.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <MetricPill label="Lessons opened" value={String(openedConceptIds.length)} />
              <MetricPill label="Quiz attempts" value={String(quizAttemptCount)} />
            </div>
            <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>
              {quizCorrectCount > 0 ? `${quizCorrectCount} quick check${quizCorrectCount === 1 ? "" : "s"} answered correctly.` : "Open one lesson or answer one quiz to build your learning record."}
            </div>
          </div>
        </RailCard>
        <RailCard title="Studio coach recommends">
          <CoachRecommendations concepts={quickLessons.slice(0, 3)} onOpenAsk={onOpenAsk} />
          <Button
            size="sm"
            variant="ghost"
            style={{ width: "100%", justifyContent: "center", marginTop: 14 }}
            onClick={() => onOpenDemo(readyLoopScenarioIdForConcept_(selectedConcept || quickLessons[0]), "study")}
          >
            Try Demo
          </Button>
        </RailCard>
      </div>
    </div>
  );
};

const PreSubmitCheckPage = ({ snapshot, mode, onModeChange, onOpenAsk, onSubmit, onNavigate, onOpenDemo }) => {
  const issueSignature = (snapshot.issues || []).map((issue) => issue.key).join("|");
  const [selectedIssueKey, setSelectedIssueKey] = React.useState(snapshot.issues[0]?.key || null);
  React.useEffect(() => {
    setSelectedIssueKey(snapshot.issues[0]?.key || null);
  }, [mode, issueSignature]);

  const pins = STUDENT_PREVIEW_PINS[mode];
  const selectedIssue = snapshot.issues.find((issue) => issue.key === selectedIssueKey) || snapshot.issues[0] || null;
  const selectedLens = issueCoachLens_(selectedIssue, mode);
  const machinePerspective = snapshot.coach?.machinePerspective || null;
  const selectedPinId = selectedIssue?.pinId || pins[0]?.id || null;
  const nextIssue = snapshot.issues.find((issue) => issue.key !== selectedIssue?.key) || null;
  const spotlightTerms = Array.from(new Set([
    ...(selectedLens?.terms || []),
    ...snapshot.checklist.terms,
  ])).slice(0, 5);
  const flowChips = [
    { label: "Detect", body: `${snapshot.issues.length} likely issues`, active: true },
    { label: "Inspect", body: selectedIssue?.term || "Pick an issue", active: true },
    { label: "Fix", body: mode === "laser" ? "Clean vector logic" : "Improve printability" },
    { label: "Submit", body: "Upload with confidence" },
  ];

  React.useEffect(() => {
    if (!selectedIssue) return undefined;
    const context = {
      issueCode: selectedIssue.key,
      code: selectedIssue.key,
      title: selectedIssue.title,
      body: selectedIssue.body,
      term: selectedIssue.term,
      action: selectedIssue.action,
      mode,
      why: selectedLens?.why,
      trap: selectedLens?.trap,
      fixNow: selectedLens?.fixNow,
      toolCheck: selectedLens?.toolCheck,
      updatedAt: new Date().toISOString(),
    };
    try {
      window.sessionStorage?.setItem("readyloop_selected_issue_context_v1", JSON.stringify(context));
      window.dispatchEvent?.(new CustomEvent("readyloop:selectedIssueChange", { detail: context }));
    } catch {}
    return undefined;
  }, [mode, selectedIssue, selectedLens]);

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero
          title="Pre-Submit Check"
          body="Use an AI-supported coach to inspect one likely issue at a time, learn the DT term behind it, and upload with clearer machine logic."
          scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.presubmit} />}
          compact
        />
        <Card padding={16} style={{ marginBottom: 18, borderRadius: 24 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, marginBottom: 14 }}>
            <ModeCard title="Laser Cut File" active={mode === "laser"} icon="laser" onClick={() => onModeChange("laser")} />
            <ModeCard title="3D Print File" active={mode === "print"} icon="printer" onClick={() => onModeChange("print")} />
          </div>
          <div className="dt-studio-presubmit-flow">
            {flowChips.map((chip, index) => (
              <div
                key={`${chip.label}-${index}`}
                style={{
                  padding: "12px 14px",
                  borderRadius: 16,
                  border: chip.active ? "1px solid color-mix(in oklab, var(--accent) 24%, white)" : "1px solid var(--ink-150)",
                  background: chip.active ? "linear-gradient(135deg, rgba(130,96,250,0.12), rgba(255,255,255,1))" : "var(--ink-0)",
                }}
              >
                <div className="small-caps" style={{ color: chip.active ? "var(--accent-ink)" : "var(--ink-500)", marginBottom: 6 }}>{chip.label}</div>
                <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.45 }}>{chip.body}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={22} style={{ marginBottom: 18, borderRadius: 26 }}>
          <div className="dt-studio-presubmit-shell">
            <div>
              <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>AI pre-submit analysis</div>
              <div style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 18, alignItems: "center", marginBottom: 16 }}>
                <ProgressRing value={snapshot.score} size={118} strokeWidth={10} />
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, lineHeight: 1.08 }}>
                    Inspect one issue before you upload.
                  </div>
                  <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6 }}>
                    Treat this like a studio walkthrough: tap an issue, see where it appears, learn the term, then decide whether the file is ready.
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                    <MetricChip tone="soft" label={`${snapshot.issues.length} likely checks`} />
                    <MetricChip tone="warn" label={selectedIssue?.term || "Pick one issue"} />
                    <MetricChip tone="soft" label={`${snapshot.score}% readiness`} />
                  </div>
                </div>
              </div>

              <div className="dt-studio-presubmit-focus-grid">
                {snapshot.issues.map((issue, index) => (
                  <IssueFocusSelectorCard
                    key={issue.key}
                    issue={issue}
                    active={issue.key === selectedIssue?.key}
                    index={index}
                    onSelect={() => setSelectedIssueKey(issue.key)}
                  />
                ))}
              </div>
            </div>

            <Card padding={16} style={{ borderRadius: 24, background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(250,250,255,1))" }}>
              <div className="small-caps" style={{ marginBottom: 10, color: "var(--accent-ink)" }}>
                Inspect this issue in the preview
              </div>
              <PreviewCanvas mode={mode} pins={pins} highlightId={selectedPinId} />
              {selectedIssue && (
                <div style={{
                  marginTop: 14,
                  padding: "14px 16px",
                  borderRadius: 18,
                  background: "linear-gradient(135deg, rgba(246,244,255,0.96), rgba(255,255,255,1))",
                  border: "1px solid color-mix(in oklab, var(--accent) 18%, white)",
                }}>
                  <div className="small-caps" style={{ marginBottom: 6 }}>Selected issue</div>
                  <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{selectedIssue.title}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>
                    {selectedLens.why}
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <IssueStudyVisual issue={selectedIssue} height={132} />
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Button size="sm" variant="accent" onClick={() => onOpenAsk(selectedLens.askPrompt || coachPromptForIssue_(selectedIssue.title, `${mode === "laser" ? "a laser-cut file" : "a 3D print file"} before upload`))}>
                      Show me why
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onOpenAsk(coachPromptForConceptLesson_(selectedIssue.term || selectedIssue.title, "the pre-submit issue I am reviewing"))}>
                      Teach me the term
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onOpenDemo(readyLoopScenarioIdForIssue_(selectedIssue, mode), "presubmit")}>
                      Try coached retry
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </Card>

        {selectedIssue && (
          <Card padding={22} style={{ marginBottom: 18, borderRadius: 26 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
              <div>
                <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Interactive studio coach</div>
                <div style={{ fontSize: 24, fontWeight: 700 }}>Learn this issue before you submit.</div>
              </div>
              <Button size="sm" variant="ghost" icon="sparkles" onClick={() => onOpenAsk(selectedLens.askPrompt || coachPromptForIssue_(selectedIssue.title, `${mode === "laser" ? "a laser-cut file" : "a 3D print file"} before upload`))}>
                Ask for walkthrough
              </Button>
            </div>
            <div className="dt-studio-presubmit-detail-grid">
              <div style={{ gridColumn: "1 / -1" }}>
                <IssueStudyVisual issue={selectedIssue} height={188} />
              </div>
              <CoachInsightPanel
                eyebrow="Why this matters"
                title={selectedIssue.title}
                body={selectedLens.why}
                icon="info"
                accent="oklch(67% 0.14 225)"
              />
              <CoachInsightPanel
                eyebrow="What students often miss"
                title={selectedIssue.term || "Hidden misunderstanding"}
                body={selectedLens.trap}
                icon="warn"
                accent="oklch(74% 0.16 50)"
              />
              <CoachInsightPanel
                eyebrow="Fix this before submit"
                title="Next action"
                body={selectedLens.fixNow}
                icon="check"
                accent="oklch(66% 0.16 160)"
              />
              <CoachInsightPanel
                eyebrow="Check it in your design app"
                title="What to look for"
                body={selectedLens.toolCheck}
                icon={mode === "laser" ? "laser" : "printer"}
                accent="var(--accent)"
                footer={spotlightTerms.join(" · ")}
              />
            </div>
          </Card>
        )}

        {selectedIssue && (
          <div className="dt-studio-two-up" style={{ marginBottom: 18 }}>
            <CompareTeachCard compare={selectedLens.compare} />
            <MiniQuizCard
              id={selectedLens.quiz.id}
              title={selectedLens.quiz.title}
              question={selectedLens.quiz.question}
              options={selectedLens.quiz.options}
              correctIndex={selectedLens.quiz.correctIndex}
              reward={selectedLens.quiz.reward}
              term={selectedIssue.term || selectedIssue.title}
              explanationCorrect={selectedLens.why}
              explanationWrong={selectedLens.trap}
              retryPrompt={selectedLens.toolCheck}
              demoScenarioId={readyLoopScenarioIdForIssue_(selectedIssue, mode)}
              onOpenDemo={onOpenDemo}
              onOpenAsk={onOpenAsk}
            />
          </div>
        )}

        <Card padding={20} style={{ marginBottom: 18, borderRadius: 24 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
            <div>
              <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Before you continue</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>Run one last calm check.</div>
            </div>
            {nextIssue ? <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>Next likely issue: {nextIssue.title}</div> : null}
          </div>
          <div className="dt-studio-three-up">
            <ChecklistColumn title="Why it matters" items={snapshot.checklist.why.slice(0, 3)} icon="info" />
            <ChecklistColumn title="Check now" items={snapshot.checklist.check.slice(0, 3)} icon="check" />
            <ChecklistColumn title="Learn the term" items={snapshot.checklist.terms.slice(0, 4)} icon="book" />
          </div>
        </Card>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
          <Button variant="ghost" onClick={() => onNavigate("studio")}>Study the concept first</Button>
          <Button variant="accent" onClick={onSubmit}>Continue to submit</Button>
        </div>
      </div>

      <div className="dt-studio-page-rail">
        <RailCard title="What the coach is checking">
          <BulletStack items={(machinePerspective?.reads || snapshot.checklist.check).slice(0, 3)} />
        </RailCard>
        {selectedIssue && (
          <RailCard title="Common student mistake">
            <div style={{ marginBottom: 10 }}>
              <IssueStudyVisual issue={selectedIssue} height={118} />
            </div>
            <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.6, marginBottom: 10 }}>
              {selectedLens.trap}
            </div>
            <div style={{ padding: "10px 12px", borderRadius: 14, background: "var(--ink-50)", border: "1px solid var(--ink-150)", fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
              <strong>Check this now:</strong> {selectedLens.toolCheck}
            </div>
            <Button size="sm" variant="ghost" style={{ marginTop: 12, width: "100%", justifyContent: "center" }} onClick={() => onNavigate("studio")}>
              See related lesson
            </Button>
            <Button size="sm" variant="accent" style={{ marginTop: 8, width: "100%", justifyContent: "center" }} onClick={() => onOpenDemo(readyLoopScenarioIdForIssue_(selectedIssue, mode), "presubmit")}>
              Demo this misconception
            </Button>
          </RailCard>
        )}
        <RailCard title="Teach me the term">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {spotlightTerms.map((term) => (
              <button
                key={term}
                onClick={() => onOpenAsk(coachPromptForConceptLesson_(term, "the fabrication issue I am checking now"))}
                style={{
                  padding: "8px 10px",
                  borderRadius: 999,
                  border: "1px solid var(--ink-150)",
                  background: "var(--ink-0)",
                  color: "var(--ink-700)",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </RailCard>
        <RailCard title="Before upload readiness meter">
          <ConfidenceMeter value={snapshot.score} />
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 10 }}>You're almost ready.</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginTop: 6 }}>
            Address the selected issue, run one last check, then upload with more confidence.
          </div>
          <Button size="sm" variant="accent" style={{ marginTop: 12, width: "100%", justifyContent: "center" }} onClick={onSubmit}>
            Continue to submit
          </Button>
        </RailCard>
      </div>
    </div>
  );
};

const SubmissionsPage = ({ jobs, onNavigate, onOpenJob, onOpenPreSubmit }) => {
  const [filter, setFilter] = React.useState("all");
  const recentJobs = jobs.slice().sort((a, b) => Date.parse(b.updated_at || b.submitted_at || 0) - Date.parse(a.updated_at || a.submitted_at || 0));
  const latestJob = recentJobs[0] || null;
  const openSubmissionJob = (job) => {
    if (!job) return;
    const action = submissionNextAction_(job);
    if (action.page === "revision") onNavigate("revision", job.id);
    else if (job.state === "completed") onOpenJob(job.id);
    else onNavigate("submissions", job.id);
  };
  const filtered = jobs.filter((job) => {
    if (filter === "all") return true;
    if (filter === "Laser Cut") return (MACHINES[job.machine] || {}).kind === "Laser cutter";
    if (filter === "3D Print") return (MACHINES[job.machine] || {}).kind === "3D printer";
    if (filter === "Needs Fix") return job.state === "needs_fix";
    if (filter === "In Queue") return job.state === "in_queue";
    if (filter === "Completed") return job.state === "completed";
    return true;
  });
  const filterChips = [
    { label: "All", count: jobs.length },
    { label: "Laser Cut", count: jobs.filter((job) => (MACHINES[job.machine] || {}).kind === "Laser cutter").length },
    { label: "3D Print", count: jobs.filter((job) => (MACHINES[job.machine] || {}).kind === "3D printer").length },
    { label: "Needs Fix", count: jobs.filter((job) => job.state === "needs_fix").length },
    { label: "In Queue", count: jobs.filter((job) => job.state === "in_queue").length },
    { label: "Completed", count: jobs.filter((job) => job.state === "completed").length },
  ];
  const buildChoices = [
    {
      title: "Laser cut build",
      body: "Run the vector and line-logic check before you upload.",
      icon: "laser",
      accent: "oklch(72% 0.17 42)",
      onClick: () => onOpenPreSubmit("laser"),
    },
    {
      title: "3D print build",
      body: "Confirm scale, supports, and printability before submit.",
      icon: "printer",
      accent: "oklch(65% 0.15 240)",
      onClick: () => onOpenPreSubmit("print"),
    },
    {
      title: "Guided upload flow",
      body: "Move into the guided submission sequence when you feel ready.",
      icon: "upload",
      accent: "var(--accent)",
      onClick: () => onNavigate("submit"),
    },
  ];
  const flowSteps = [
    { num: "01", title: "Choose build type", body: "Pick the machine path first so the right rules appear." },
    { num: "02", title: "Confirm readiness", body: "Use the pre-submit preview to catch the likely issues." },
    { num: "03", title: "Learn the key rule", body: "Understand one concept before the upload becomes real." },
    { num: "04", title: "Answer one quick check", body: "Lock in the idea with a short DT question." },
    { num: "05", title: "Upload & submit", body: "Share the file only when the machine logic makes sense." },
    { num: "06", title: "See what happens next", body: "Track review, revision, queue, and completion clearly." },
  ];

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero
          title="Submissions"
          body="Track live builds, learn from each result, and start new uploads through a calmer guided workflow."
          scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.submissions} />}
        />
        <div className="dt-studio-two-up" style={{ marginBottom: 18 }}>
          <Card padding={22} style={{ borderRadius: 24 }}>
            <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Start a new build</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Choose the path that matches your file.</div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 16 }}>
              The studio keeps the upload calm by making the machine rules visible before you send anything for review.
            </div>
            <div className="dt-studio-three-up">
              {buildChoices.map((choice) => (
                <BuildChoiceCard key={choice.title} choice={choice} />
              ))}
            </div>
          </Card>
          <Card padding={22} style={{ borderRadius: 24 }}>
            <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Guided submit flow</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Submission is part of the learning.</div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 16 }}>
              Use the studio sequence so the upload becomes a checkpoint in understanding, not the first moment you meet the rules.
            </div>
            <div className="dt-studio-submit-flow-grid">
              {flowSteps.map((step) => (
                <SubmitFlowCard key={step.num} step={step} />
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
              <Button variant="accent" onClick={() => onNavigate("submit")}>Submit with guidance</Button>
              <Button variant="ghost" onClick={() => onNavigate("presubmit")}>Run pre-submit preview</Button>
            </div>
          </Card>
        </div>
        <Card padding={12} style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {filterChips.map((chip) => (
              <FilterChip key={chip.label} active={(chip.label === "All" && filter === "all") || filter === chip.label} label={chip.label} count={chip.count} onClick={() => setFilter(chip.label === "All" ? "all" : chip.label)} />
            ))}
          </div>
        </Card>
        <Card padding={18} style={{ marginBottom: 18, borderRadius: 22 }}>
          <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Before you upload</div>
          <div className="dt-studio-three-up">
            <FocusCalloutCard
              title="Check the machine rule"
              body="Laser files need clear vector and line logic. Print files need scale and printability proof."
              icon="check"
              accent="oklch(67% 0.14 225)"
            />
            <FocusCalloutCard
              title="Learn one term"
              body="Vector vs raster, kerf, supports, orientation, tolerance, or manifold mesh."
              icon="book"
              accent="var(--accent)"
            />
            <FocusCalloutCard
              title="Answer one quick question"
              body="Use a mini revision check to make sure the concept actually clicked."
              icon="sparkles"
              accent="oklch(72% 0.16 48)"
            />
          </div>
        </Card>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Active builds and recent results</div>
        <div style={{ display: "grid", gap: 14 }}>
          {filtered.map((job) => (
            <SubmissionCard
              key={job.id}
              job={job}
              onPrimary={() => openSubmissionJob(job)}
            />
          ))}
        </div>
      </div>
      <div className="dt-studio-page-rail">
        <RailCard title="What happens next">
          <div style={{ display: "grid", gap: 14 }}>
            {[
              ["Submitted", "We received your files and request."],
              ["Review", "We are checking your files for quality and safety."],
              ["Queue", "Your job is waiting for a machine slot."],
              ["In Production", "Your job is being fabricated."],
              ["Done", "Your job is complete and ready to view."],
            ].map(([title, body], index) => (
              <div key={title} style={{ display: "grid", gridTemplateColumns: "18px 1fr", gap: 10 }}>
                <div style={{ width: 18, height: 18, borderRadius: 999, background: `color-mix(in oklab, var(--accent) ${30 + index * 10}%, white)` }} />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 2 }}>{title}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{body}</div>
                </div>
              </div>
            ))}
          </div>
        </RailCard>
        <RailCard title="Submit with more confidence">
          <BulletStack items={[
            "Open the pre-submit preview before the real upload.",
            "Learn one DT term that explains the rule you are using.",
            "Treat revision as part of studio practice, not punishment.",
          ]} />
          <Button size="sm" variant="accent" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => onNavigate("submit")}>
            Submit with guidance
          </Button>
        </RailCard>
        <RailCard title="Recent activity">
          <div style={{ display: "grid", gap: 12 }}>
            {recentJobs.slice(0, 3).map((job) => (
              <ActivityRow key={job.id} job={job} onClick={() => openSubmissionJob(job)} />
            ))}
          </div>
          <Button size="sm" variant="ghost" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => openSubmissionJob(latestJob)}>
            View latest update
          </Button>
        </RailCard>
        <RailCard title="Next helpful move">
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>Strengthen your submissions</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
            Visit Revision Clinic to see common fixes and improve your next attempt.
          </div>
          <Button size="sm" variant="accent" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => onNavigate("revision")}>
            Go to Revision Clinic
          </Button>
        </RailCard>
      </div>
    </div>
  );
};

const RevisionClinicPage = ({ job, issues, selectedIssue, revisionTab, setRevisionTab, setRevisionIssueCode, onOpenAsk, onNavigate, onOpenDemo }) => {
  const tabs = [
    { value: "understand", label: "Understand" },
    { value: "fix", label: "Fix it" },
    { value: "help", label: "Need help" },
  ];
  const strip = [
    { title: "Understand", body: "What needs fixing" },
    { title: "Fix", body: "Make the changes" },
    { title: "Check", body: "Run pre-submit check" },
    { title: "Reflect", body: "What you learned" },
    { title: "Re-upload", body: "Submit again" },
  ];
  const issueCount = issues.length;
  const quickQuiz = {
    id: "revision-quiz",
    title: "QuickCheck",
    question: "Why are open paths a problem in laser cutting?",
    options: [
      "They look bad in the design",
      "The laser has no starting or ending point",
      "They increase file size",
      "They slow down the machine",
    ],
    correctIndex: 1,
    reward: "Earn 10 XP",
    term: "Open path",
    explanationCorrect: "Correct. If the path is open, the laser does not have one complete loop to follow for a clean cut shape.",
    explanationWrong: "This answer misses the machine logic. Open paths are a fabrication problem because the geometry itself is incomplete, not because the file only looks messy.",
    retryPrompt: "Look again at the geometry: can the laser travel the full outline without hitting a gap?",
    demoScenarioId: "open-path",
  };
  if (!job) {
    return (
      <div className="dt-studio-page-grid">
        <div className="dt-studio-page-main">
          <PageHero title="Revision Clinic" body="No returned work is open right now. Use the studio to learn common fixes before you need them." scene={<HeroFabricationScene {...STUDENT_PAGE_SCENE_ASSETS.revision} />} />
          <Card padding={22}>
            <BulletStack items={[
              "Use Study Studio to practise common fabrication mistakes.",
              "Use Pre-Submit Check before your next upload.",
              "Save reflection after your next coaching loop so the lesson stays with you.",
            ]} />
            <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button size="sm" variant="accent" onClick={() => onNavigate("studio")}>Study common fixes</Button>
              <Button size="sm" variant="default" onClick={() => onNavigate("presubmit")}>Run Pre-Submit Check</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero title="Revision Clinic" body="Learn from mistakes and improve your file." scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.revision} />} compact />
        <Card padding={16} style={{ marginBottom: 18 }}>
          <StripStepper steps={strip} />
        </Card>
        <Card padding={18} style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, marginBottom: 6 }}>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{issueCount} issues found in your file</div>
            <StateChip state="needs_fix" size="sm" />
          </div>
          <div style={{ fontSize: 13.5, color: "var(--ink-600)", marginBottom: 16 }}>Address these below to make your file fabrication-ready.</div>
          <div style={{ display: "grid", gap: 12 }}>
            {issues.map((issue, index) => {
              const active = selectedIssue?.code === issue.code;
              return (
                <Card key={issue.code} padding={0} style={{ borderColor: active ? "color-mix(in oklab, var(--accent) 35%, white)" : "var(--ink-150)" }}>
                  <button
                    onClick={() => setRevisionIssueCode(issue.code)}
                    style={{
                      width: "100%",
                      background: "transparent",
                      border: "none",
                      display: "grid",
                      gridTemplateColumns: "30px 1fr auto",
                      gap: 12,
                      alignItems: "center",
                      padding: "14px 16px",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{index + 1}</div>
                    <div>
                      <div style={{ fontSize: 15.5, fontWeight: 600 }}>{issue.title}</div>
                      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{issue.short}</div>
                    </div>
                    <SeverityPill severity={issue.severity} />
                  </button>
                  {active && (
                    <div style={{ borderTop: "1px solid var(--ink-150)", padding: 16 }}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                        {tabs.map((tab) => (
                          <button
                            key={tab.value}
                            onClick={() => setRevisionTab(tab.value)}
                            style={{
                              padding: "7px 12px",
                              borderRadius: 999,
                              border: revisionTab === tab.value ? "1px solid color-mix(in oklab, var(--accent) 30%, white)" : "1px solid var(--ink-150)",
                              background: revisionTab === tab.value ? "var(--accent-soft)" : "var(--ink-0)",
                              color: revisionTab === tab.value ? "var(--accent-ink)" : "var(--ink-600)",
                              fontSize: 12.5,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                      <div className="dt-studio-two-up">
                        <IssuePreviewCard title={`${issue.title} preview`}>
                          <IssueStudyVisual issue={issue} height={260} />
                        </IssuePreviewCard>
                        <Card padding={16} style={{ background: "linear-gradient(135deg, rgba(242,238,255,0.7), rgba(255,255,255,1))" }}>
                          {revisionTab === "understand" && (
                            <>
                              <div style={{ marginBottom: 12 }}>
                                <IssueStudyVisual issue={issue} height={138} />
                              </div>
                              <div className="small-caps" style={{ marginBottom: 8 }}>What this teaches you</div>
                              <div style={{ fontSize: 13.5, color: "var(--ink-700)", lineHeight: 1.65, marginBottom: 12 }}>{issue.aiContext || issue.body}</div>
                              <div className="dt-studio-three-up">
                                <FocusCalloutCard
                                  title="DT term"
                                  body={issue.conceptTitle || issue.learnLink || issue.title}
                                  icon="book"
                                  accent="var(--accent)"
                                />
                                <FocusCalloutCard
                                  title="What students often miss"
                                  body={issueLearnerTrap_(issue)}
                                  icon="warn"
                                  accent="oklch(74% 0.16 50)"
                                />
                                <FocusCalloutCard
                                  title="Check you understand"
                                  body={issueConfidenceCheck_(issue)}
                                  icon="check"
                                  accent="oklch(67% 0.14 225)"
                                />
                              </div>
                              <Button size="sm" variant="ghost" style={{ marginTop: 12 }} onClick={() => onOpenAsk(coachPromptForConceptLesson_(issue.learnLink || issue.title, "the returned work I need to understand"))}>
                                Learn about {issue.learnLink || issue.title}
                              </Button>
                              <Button
                                size="sm"
                                variant="accent"
                                style={{ marginTop: 10 }}
                                onClick={() => onOpenDemo(readyLoopScenarioIdForIssue_(issue, "laser"), "revision")}
                              >
                                Try coached retry
                              </Button>
                            </>
                          )}
                          {revisionTab === "fix" && (
                            <>
                              <div className="small-caps" style={{ marginBottom: 8 }}>Fix it</div>
                              <BulletStack items={issue.fix || []} />
                              <div style={{ marginTop: 12, padding: "12px 14px", borderRadius: 14, background: "var(--ink-50)", border: "1px solid var(--ink-150)" }}>
                                <div className="small-caps" style={{ marginBottom: 6 }}>Check after the edit</div>
                                <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.6 }}>{issueConfidenceCheck_(issue)}</div>
                              </div>
                            </>
                          )}
                          {revisionTab === "help" && (
                            <>
                              <div style={{ marginBottom: 12 }}>
                                <IssueStudyVisual issue={issue} height={138} />
                              </div>
                              <div className="small-caps" style={{ marginBottom: 8 }}>Need help</div>
                              <BulletStack items={[
                                "Ask the coach to rephrase the issue in simpler DT language.",
                                "Open the matching concept card so the term makes sense before you edit.",
                                "Run the pre-submit check again after the file change.",
                                "Use reflection to say what you misunderstood, not only what you changed.",
                              ]} />
                              <Button size="sm" variant="accent" style={{ marginTop: 12 }} onClick={() => onOpenAsk(coachPromptForIssue_(issue.title, "the revision clinic step I am fixing now"))}>
                                Ask for guided support
                              </Button>
                            </>
                          )}
                        </Card>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </Card>
        <Card padding={18}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Take a moment to reflect</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)" }}>
                Save a reflection first, then start a revision upload linked to this returned submission.
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Button size="sm" variant="ghost" onClick={() => onNavigate("reflect")}>Write your reflection</Button>
              <Button size="sm" variant="accent" onClick={() => onNavigate("submit", job.id)}>Start revision</Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="dt-studio-page-rail">
        <RailCard title="Studio coach says">
          <CoachQuoteCard quote="You are doing great. Let's fix these issues one by one. You are building strong habits." actionLabel="Ask Coach" onAction={() => onOpenAsk(coachPromptForIssue_(selectedIssue?.title || "the current issue", "the revision clinic step I am working through"))} />
        </RailCard>
        <RailCard title="Revision progress" eyebrow={`1 of ${Math.max(issueCount, 1)} issues fixed`}>
          <ProgressBar value={Math.min(90, 25 + (issueCount ? 100 / issueCount : 0))} />
          <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
            {issues.map((issue) => (
              <div key={issue.code} style={{ display: "grid", gridTemplateColumns: "18px 1fr auto", gap: 10, alignItems: "center" }}>
                <Icon name={selectedIssue?.code === issue.code ? "warn" : "dot"} size={16} style={{ color: selectedIssue?.code === issue.code ? "var(--s-needs-fix)" : "var(--ink-400)" }} />
                <div style={{ fontSize: 12.5 }}>{issue.title}</div>
                <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{selectedIssue?.code === issue.code ? "Fixing now" : "Not fixed"}</div>
              </div>
            ))}
          </div>
        </RailCard>
        <RailCard title="Next helpful move">
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>Fix the {selectedIssue?.title || "first issue"} first.</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>
            It is the clearest next action and will improve the file logic for the next upload.
          </div>
          <ThumbnailScene tone="laser" />
          <Button size="sm" variant="accent" style={{ width: "100%", justifyContent: "center", marginTop: 12 }} onClick={() => setRevisionTab("fix")}>
            Fix this issue
          </Button>
        </RailCard>
        <MiniQuizCard
          id={quickQuiz.id}
          title={quickQuiz.title}
          question={quickQuiz.question}
          options={quickQuiz.options}
          correctIndex={quickQuiz.correctIndex}
          reward={quickQuiz.reward}
          term={quickQuiz.term}
          explanationCorrect={quickQuiz.explanationCorrect}
          explanationWrong={quickQuiz.explanationWrong}
          retryPrompt={quickQuiz.retryPrompt}
          demoScenarioId={quickQuiz.demoScenarioId}
          onOpenDemo={onOpenDemo}
          onOpenAsk={onOpenAsk}
        />
      </div>
    </div>
  );
};

const ConceptsPage = ({ query, setQuery, filter, setFilter, concepts, selectedConcept, onSelectConcept, onOpenAsk, onOpenDemo }) => {
  const categoryOptions = ["all", "Laser Cut", "3D Print", "CAD & CAM", "Technical Drawing", "Concept"];
  const featured = selectedConcept || concepts[0] || null;
  const conceptFocusRef = React.useRef(null);
  const scrollToConceptFocus_ = React.useCallback(() => {
    const scrollNow = () => conceptFocusRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(() => window.requestAnimationFrame(scrollNow));
    } else {
      setTimeout(scrollNow, 0);
    }
  }, []);
  const openConceptDetail_ = React.useCallback((conceptId) => {
    onSelectConcept(conceptId);
    scrollToConceptFocus_();
  }, [onSelectConcept, scrollToConceptFocus_]);

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero
          title="DT Concepts"
          body="Learn the important terms and ideas that power great fabrication."
          scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.concepts} />}
        />
        <Card padding={18} style={{ marginBottom: 18 }}>
          <div className="dt-studio-two-up">
            <div>
              <div style={{ position: "relative", marginBottom: 14 }}>
                <TextInput
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search concepts (e.g. kerf, STL, tolerances...)"
                  style={{ paddingLeft: 38 }}
                />
                <Icon name="search" size={16} style={{ position: "absolute", top: 12, left: 12, color: "var(--ink-400)" }} />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {categoryOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => setFilter(option)}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 12,
                      border: filter === option ? "1px solid color-mix(in oklab, var(--accent) 30%, white)" : "1px solid var(--ink-150)",
                      background: filter === option ? "var(--accent-soft)" : "var(--ink-0)",
                      fontSize: 12.5,
                      color: filter === option ? "var(--accent-ink)" : "var(--ink-600)",
                      cursor: "pointer",
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            {featured && (
              <Card padding={18} style={{ background: "linear-gradient(135deg, rgba(242,238,255,0.8), rgba(255,255,255,1))" }}>
                <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>Featured concept</div>
                <div style={{ fontSize: 17.5, fontWeight: 600, marginBottom: 6 }}>{featured.title}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>{featured.definition}</div>
                <ConceptFeatureVisual title={featured.title} />
                <Button size="sm" variant="accent" style={{ marginTop: 12 }} onClick={() => onOpenAsk(coachPromptForConceptLesson_(featured.title, "the featured concept card I just opened"))}>
                  Start mini lesson
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  style={{ marginTop: 8 }}
                  onClick={() => onOpenDemo(readyLoopScenarioIdForConcept_(featured), "concepts")}
                >
                  Try concept prompt
                </Button>
              </Card>
            )}
          </div>
        </Card>

        <div className="dt-studio-concept-grid">
          {concepts.slice(0, 10).map((concept) => (
            <ConceptTile key={concept.id} concept={concept} active={featured?.id === concept.id} onClick={() => openConceptDetail_(concept.id)} />
          ))}
        </div>

        {featured && (
          <div ref={conceptFocusRef} style={{ scrollMarginTop: 96 }}>
            <Card padding={22} style={{ marginTop: 18, borderRadius: 24 }}>
              <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Concept focus</div>
              <div className="dt-studio-two-up">
                <div>
                  <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{featured.title}</div>
                  <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.65, marginBottom: 14 }}>
                    {featured.definition}
                  </div>
                  <div className="dt-studio-three-up">
                    <FocusCalloutCard
                      title="Why it matters"
                      body={featured.whyItMatters || "This concept changes how clearly your file communicates to the machine and the workshop."}
                      icon="info"
                      accent="var(--accent)"
                    />
                    <FocusCalloutCard
                      title="How students use it"
                      body={featured.whatGoodLooksLike || featured.evidenceSummary || "Apply this during file setup, checking, and revision."}
                      icon="check"
                      accent="oklch(68% 0.14 225)"
                    />
                    <FocusCalloutCard
                      title="What students often mix up"
                      body={(featured.commonMisconceptions || [])[0] || featured.selfCheck || "Use one short self-check before you upload."}
                      icon="warn"
                      accent="oklch(72% 0.16 50)"
                    />
                  </div>
                </div>
                <div style={{ display: "grid", gap: 14 }}>
                  <Card padding={16} style={{ background: "linear-gradient(135deg, rgba(242,238,255,0.8), rgba(255,255,255,1))" }}>
                    <div className="small-caps" style={{ marginBottom: 8 }}>Related vocabulary</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {(featured.relatedTerms || []).slice(0, 8).map((term) => (
                        <span key={term} style={{ padding: "6px 10px", borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent-ink)", fontSize: 11.5, fontWeight: 700 }}>
                          {term}
                        </span>
                      ))}
                    </div>
                  </Card>
                  <Card padding={16}>
                    <div className="small-caps" style={{ marginBottom: 8 }}>Across your build loop</div>
                    <BulletStack items={conceptWorkflowMoments_(featured).slice(0, 3)} />
                  </Card>
                  <Card padding={16}>
                    <div className="small-caps" style={{ marginBottom: 8 }}>Apply this in your current project</div>
                    <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.6, marginBottom: 12 }}>
                      {featured.evidenceSummary || "Use this concept when you prepare your next file, explain a workshop rule, or fix a returned issue."}
                    </div>
                    <Button size="sm" variant="accent" onClick={() => onOpenAsk(coachPromptForConceptLesson_(featured.title, "my current DT project"))}>
                      Apply this now
                    </Button>
                  </Card>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
      <div className="dt-studio-page-rail">
        <RailCard title="Common exam-style questions">
          <QuestionList
            questions={[
              { label: "Explain the difference between CAD and CAM.", prompt: coachPromptForFaq_("Explain the difference between CAD and CAM.") },
              { label: "What is kerf and how does it affect design?", prompt: coachPromptForFaq_("What is kerf and how does it affect design?") },
              { label: "Why must an STL file be manifold?", prompt: coachPromptForFaq_("Why must an STL file be manifold?") },
              { label: "When would you use vector graphics instead of raster?", prompt: coachPromptForFaq_("When would you use vector graphics instead of raster?") },
            ]}
            onSelect={(question) => onOpenAsk(question)}
          />
        </RailCard>
        <RailCard title="Revisit these concepts">
          <div style={{ display: "grid", gap: 10 }}>
            {(concepts.slice(0, 3)).map((concept) => (
              <button
                key={concept.id}
                onClick={() => openConceptDetail_(concept.id)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "16px 1fr auto",
                  gap: 10,
                  alignItems: "center",
                  padding: "6px 0",
                  background: "transparent",
                  border: "none",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <Icon name="book" size={14} style={{ color: "var(--accent-ink)" }} />
                <div style={{ fontSize: 12.5 }}>{concept.title}</div>
                <Icon name="chevron-right" size={14} style={{ color: "var(--ink-300)" }} />
              </button>
            ))}
          </div>
          <Button
            size="sm"
            variant="ghost"
            style={{ width: "100%", justifyContent: "center", marginTop: 14 }}
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            Browse all concepts
          </Button>
        </RailCard>
        <RailCard title="Coach tip of the day">
          <CoachQuoteCard quote="Great designs start with clear communication. Use the right line types, weights, and views to make your ideas easy to build." actionLabel="See more tips" onAction={() => onOpenAsk(coachPromptForConceptLesson_(featured?.title || "technical communication", "the DT concept I should strengthen today"))} simple />
        </RailCard>
      </div>
    </div>
  );
};

const ProgressPage = ({ learningProfile, confidence, onOpenAsk, onNavigate }) => {
  const masteryMap = (learningProfile.masteryMap || []).slice(0, 5);
  const evidenceLedger = learningProfile.evidenceLedger || [];
  const nextGoals = [
    { title: "Improve drawing clarity", body: "Complete the dimensioning micro-lesson", time: "10 min" },
    { title: "Plan a better toolpath", body: "Try ramping in your next CAM lesson", time: "15 min" },
    { title: "Justify your choices", body: "Add a reflection to your next submission", time: "5 min" },
  ];

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero
          title="My Progress"
          body="Building stronger DT judgement, one decision at a time."
          scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.progress} />}
          compact
        />
        <Card padding={18} style={{ marginBottom: 18 }}>
          <div className="dt-studio-metric-grid">
            <MetricPanel label="Lessons completed" value={learningProfile.conceptCoverageCount || 0} sub="+4 this week" tone="violet" />
            <MetricPanel label="Revision loops resolved" value={learningProfile.readyJobsCount || 0} sub="+3 this week" tone="warm" />
            <MetricPanel label="Quizzes answered" value={(learningProfile.vocabTerms || []).length || 0} sub="Accuracy improving" tone="blue" />
            <MetricPanel label="Day reflection streak" value={learningProfile.reflectionCount || 0} sub="Keep it going" tone="green" />
            <MetricPanel label="Readiness signal" value={`${confidence}%`} sub="Based on visible demo evidence" tone="violet" />
          </div>
        </Card>
        <div className="dt-studio-three-up" style={{ marginBottom: 18 }}>
          <FocusCalloutCard
            title="Understand earlier"
            body="Your progress improves when you learn the rule before the workshop has to catch it for you."
            icon="book"
            accent="var(--accent)"
          />
          <FocusCalloutCard
            title="Check more intentionally"
            body="The strongest gains come from catching vector, scale, and printability issues earlier."
            icon="check"
            accent="oklch(67% 0.14 225)"
          />
          <FocusCalloutCard
            title="Reflect into action"
            body="Reflection matters most when it changes the next build decision, not only the last one."
            icon="sparkles"
            accent="oklch(72% 0.16 50)"
          />
        </div>
        <Card padding={18} style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>Mastery map</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", marginBottom: 14 }}>Your judgement across key DT concepts.</div>
          <div className="dt-studio-concept-grid">
            {masteryMap.map((concept) => (
              <MasteryCard key={concept.id} concept={concept} onAsk={() => onOpenAsk(coachPromptForConceptLesson_(concept.title, "my current progress and mastery evidence"))} />
            ))}
          </div>
        </Card>
        <Card padding={18}>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>Learning evidence</div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", marginBottom: 14 }}>Milestones from your recent learning journey.</div>
          <EvidenceTimeline items={evidenceLedger} />
          <Button size="sm" variant="ghost" style={{ marginTop: 12 }} onClick={() => onNavigate("studio")}>
            Study next concept
          </Button>
        </Card>
      </div>
      <div className="dt-studio-page-rail">
        <RailCard title="Next learning goals">
          <GoalPlanner goals={nextGoals} />
          <Button size="sm" variant="ghost" style={{ marginTop: 14 }} onClick={() => onNavigate("studio")}>Study next concept</Button>
        </RailCard>
        <RailCard title="Reflection quality">
          <div style={{ display: "grid", gridTemplateColumns: "88px 1fr", gap: 14, alignItems: "center" }}>
            <ProgressRing value={72} />
            <div>
              <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>Good depth</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
                You are showing clearer reasoning and learning from your work.
              </div>
            </div>
          </div>
          <Button size="sm" variant="ghost" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => onNavigate("reflect")}>
            View recent reflections
          </Button>
        </RailCard>
        <RailCard title="Coach encouragement">
          <CoachQuoteCard quote="You are building great habits. Your choices are getting more intentional and your reflections show real growth." actionLabel="Ask for feedback" onAction={() => onOpenAsk(coachPromptForSupportQuestion_("How should I read my current progress signals?", "my current progress and recent DT habits"))} simple />
        </RailCard>
      </div>
    </div>
  );
};

const ReflectPage = ({ prompts, reflectionPromptIndex, setReflectionPromptIndex, reflections, learningProfile, onOpenAsk, onOpenDemo }) => {
  const growthRows = [
    { label: "Kerf", value: 18 },
    { label: "Tolerances", value: 12 },
    { label: "Material Thickness", value: 9 },
  ];
  const quiz = {
    id: "reflect-quiz",
    title: "QuickCheck",
    question: "When should you check kerf in a laser cut project?",
    options: ["Before exporting the file", "After the first test cut", "After assembly", "At the end of the project"],
    correctIndex: 1,
    reward: "Earn 5 XP",
    term: "Kerf",
    explanationCorrect: "Yes. Kerf is best checked after a test cut, because it depends on the real machine, material, and cut settings rather than only your drawing.",
    explanationWrong: "This answer usually treats kerf like a purely theoretical drawing value. In practice, you confirm it with a physical test before the final fit decision.",
    retryPrompt: "Think about when you get real evidence from the actual machine-material combination.",
    demoScenarioId: "open-path",
  };
  const quality = learningProfile.latestReflectionEvidence?.score || 78;

  return (
    <div className="dt-studio-page-grid">
      <div className="dt-studio-page-main">
        <PageHero title="Reflect & Improve" body="Take a moment to reflect and lock in what you learned." scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.reflect} />} compact />
        <div className="dt-studio-three-up" style={{ marginBottom: 18 }}>
          {prompts.map((prompt, index) => (
            <PromptCard key={prompt} title={prompt} active={reflectionPromptIndex === index} onClick={() => setReflectionPromptIndex(index)} />
          ))}
        </div>
        <Card padding={18} style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
            <div style={{ fontSize: 17, fontWeight: 600 }}>Your saved reflections</div>
            <div style={{ fontSize: 11.5, padding: "4px 8px", borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent-ink)" }}>{reflections.length}</div>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            {reflections.map((job) => (
              <ReflectionCard key={job.id} job={job} onClick={() => onOpenAsk(coachPromptForReflection_(job.title))} />
            ))}
          </div>
        </Card>
        <div className="dt-studio-two-up">
          <Card padding={18}>
            <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>Reflection quality</div>
            <div style={{ display: "grid", gridTemplateColumns: "96px 1fr", gap: 16, alignItems: "center" }}>
              <ProgressRing value={quality} />
              <div>
                <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>Great job reflecting</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
                  You are making strong connections and planning improvements.
                </div>
              </div>
            </div>
          </Card>
          <Card padding={18}>
            <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>Turn reflection into action</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>
              Plan your next small build move while the lesson is fresh, so reflection changes the next submission instead of staying as a note.
            </div>
            <div style={{ padding: "10px 12px", borderRadius: 12, background: "oklch(96% 0.04 165)", color: "oklch(37% 0.09 165)", fontSize: 12.5 }}>
              Next step: Do a kerf test before the final cut.
            </div>
            <Button size="sm" variant="ghost" style={{ marginTop: 12 }} onClick={() => onOpenAsk(coachPromptForReflection_("this reflection and my next DT build"))}>
              Turn into next step
            </Button>
          </Card>
        </div>
      </div>
      <div className="dt-studio-page-rail">
        <RailCard title="Coach prompts">
          <QuestionList
            questions={[
              { label: "What surprised you in today's build?", prompt: coachPromptForReflection_("what surprised me in today's build") },
              { label: "What would you do differently if you had more time?", prompt: coachPromptForReflection_("what I would do differently with more time") },
              { label: "What is one thing you are proud of?", prompt: coachPromptForReflection_("one thing I am proud of in this DT build") },
            ]}
            onSelect={(question) => onOpenAsk(question)}
          />
          <Button size="sm" variant="ghost" style={{ marginTop: 12 }} onClick={() => onOpenAsk(coachPromptForReflection_("my current DT work and what I should notice next"))}>
            More prompts
          </Button>
        </RailCard>
        <RailCard title="Recent concept growth">
          <div style={{ display: "grid", gap: 12 }}>
            {growthRows.map((row) => (
              <GrowthRow key={row.label} row={row} />
            ))}
          </div>
        </RailCard>
        <MiniQuizCard
          id={quiz.id}
          title={quiz.title}
          question={quiz.question}
          options={quiz.options}
          correctIndex={quiz.correctIndex}
          reward={quiz.reward}
          term={quiz.term}
          explanationCorrect={quiz.explanationCorrect}
          explanationWrong={quiz.explanationWrong}
          retryPrompt={quiz.retryPrompt}
          demoScenarioId={quiz.demoScenarioId}
          onOpenDemo={onOpenDemo}
          onOpenAsk={onOpenAsk}
        />
      </div>
    </div>
  );
};

const HelpSupportPage = ({ faqOpenId, setFaqOpenId, onOpenAsk, onNavigate, onOpenDemo }) => (
  <div className="dt-studio-page-grid">
    <div className="dt-studio-page-main">
      <PageHero title="Help & Support" body="Get calm help when you are stuck." scene={<HeroFabricationScene compact {...STUDENT_PAGE_SCENE_ASSETS.help} />} compact />
      <Card padding={16} style={{ marginBottom: 18, borderRadius: 22 }}>
        <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>What the learning guide can help with</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {HELP_GUIDE_CHIPS.map((item) => (
            <button
              key={item.label}
              onClick={() => onOpenAsk(item.prompt)}
              style={{
                padding: "8px 12px",
                borderRadius: 999,
                border: "1px solid var(--ink-150)",
                background: "var(--ink-0)",
                color: "var(--ink-700)",
                fontSize: 11.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </Card>
      <div className="dt-studio-four-up" style={{ marginBottom: 18 }}>
        <SupportCard title="Ask Coach" body="Get step-by-step help tailored to your task." icon="sparkles" tone="violet" actionLabel="Ask Coach" onAction={() => onOpenAsk(coachPromptForSupportQuestion_("What should I do first?", "my current DT task"))} />
        <SupportCard title="Read common questions" body="Find answers to the most common student questions." icon="info" tone="blue" actionLabel="Browse FAQs" onAction={() => setFaqOpenId(STUDENT_FAQS[0].id)} />
        <SupportCard title="Check DT terms" body="Look up key terms and definitions." icon="book" tone="green" actionLabel="Browse glossary" onAction={() => onNavigate("concepts")} />
        <SupportCard title="Contact workshop team" body="Get help drafting a clear workshop question before you send it." icon="mail" tone="orange" actionLabel="Draft a message" onAction={() => onOpenAsk(coachPromptForSupportDraft_("the DT problem I need workshop help with"))} />
      </div>
      <Card padding={18} style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 12 }}>Frequently asked questions</div>
        <div style={{ display: "grid", gap: 10 }}>
          {STUDENT_FAQS.map((faq) => (
            <FaqRow
              key={faq.id}
              faq={faq}
              open={faqOpenId === faq.id}
              onToggle={() => setFaqOpenId(faqOpenId === faq.id ? "" : faq.id)}
              onAsk={() => onOpenAsk(faq.askPrompt || coachPromptForFaq_(faq.question))}
            />
          ))}
        </div>
        <Button
          size="sm"
          variant="ghost"
          style={{ marginTop: 14, width: "100%", justifyContent: "center" }}
          onClick={() => setFaqOpenId(STUDENT_FAQS[0]?.id || "")}
        >
          Expand common questions
        </Button>
      </Card>
      <SectionHeader title="Helpful resources" />
      <div className="dt-studio-three-up">
        <ResourceCard title="Laser cut basics" body="Learn how laser cutting works and best practices." icon="laser" onClick={() => onNavigate("studio")} />
        <ResourceCard title="3D print basics" body="Understand 3D printing process and settings." icon="printer" onClick={() => onNavigate("studio")} />
        <ResourceCard title="Technical drawing basics" body="Create clear, accurate drawings with confidence." icon="ruler" onClick={() => onNavigate("concepts")} />
      </div>
    </div>
    <div className="dt-studio-page-rail">
      <RailCard title="Emergency checklist before submission">
        <ChecklistStatusList items={[
          ["File opens correctly", true],
          ["Units are correct", true],
          ["All layers / parts included", true],
          ["No missing lines or gaps", true],
          ["Line colours match guidelines", false],
          ["File name is correct", true],
        ]} />
        <Button size="sm" variant="ghost" style={{ width: "100%", justifyContent: "center", marginTop: 14 }} onClick={() => onNavigate("presubmit")}>
          Run full pre-submit check
        </Button>
      </RailCard>
      <RailCard title="Recent support examples" eyebrow="Real examples">
        <SupportTicketRow title="File won't open in Vectorworks" meta="#TKT-1042 · Open" time="2h ago" onClick={() => onOpenAsk(coachPromptForSupportDraft_("a file that will not open in Vectorworks"))} />
        <SupportTicketRow title="CMF question about STL export" meta="#TKT-1038 · Waiting for reply" time="1d ago" onClick={() => onOpenAsk(coachPromptForSupportDraft_("my STL export settings"))} />
        <Button
          size="sm"
          variant="ghost"
          style={{ width: "100%", justifyContent: "center", marginTop: 14 }}
          onClick={() => onOpenAsk(coachPromptForSupportDraft_("my current DT problem"))}
        >
          Ask about a support issue
        </Button>
      </RailCard>
      <RailCard title="Coach quick answers">
        <QuestionList questions={STUDENT_HELP_QUICK_ANSWERS} onSelect={(question) => onOpenAsk(question)} />
        <Button size="sm" variant="ghost" style={{ marginTop: 12 }} onClick={() => onOpenAsk(coachPromptForPreSubmit_("the file preparation step I am unsure about", "the workshop review flow"))}>
          See more quick answers
        </Button>
      </RailCard>
      <RailCard title="See how the coach helps">
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.6, marginBottom: 12 }}>
          Try one short misconception loop and see how the coach turns a wrong answer into a calmer next step.
        </div>
        <Button size="sm" variant="accent" style={{ width: "100%", justifyContent: "center" }} onClick={() => onOpenDemo("text-to-curves", "help")}>
          Try Demo
        </Button>
      </RailCard>
    </div>
  </div>
);

const PageHero = ({ title, body, scene, compact }) => (
  <Card padding={0} className="dt-page-hero-card">
    <div className="dt-page-hero-grid">
      <div className="dt-page-hero-copy">
        <div className="small-caps dt-page-hero-kicker">Learning studio</div>
        <h1 className="dt-page-hero-title">{title}</h1>
        <div className="dt-page-hero-body">{body}</div>
      </div>
      {scene || <HeroFabricationScene compact={compact} />}
    </div>
  </Card>
);

const SectionHeader = ({ title }) => (
  <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{title}</div>
);

const MetricChip = ({ label, tone = "soft" }) => {
  const palette = {
    warn: { bg: "var(--s-needs-fix-bg)", fg: "var(--s-needs-fix)" },
    soft: { bg: "oklch(95% 0.04 245)", fg: "oklch(42% 0.09 245)" },
  }[tone] || { bg: "var(--ink-100)", fg: "var(--ink-700)" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 14px", borderRadius: 999, background: palette.bg, color: palette.fg, fontSize: 12.5, fontWeight: 600, border: "1px solid color-mix(in oklab, currentColor 14%, white)" }}>
      <span style={{ width: 9, height: 9, borderRadius: 999, background: palette.fg, boxShadow: "0 0 0 4px rgba(255,255,255,0.55)" }} />
      {label}
    </span>
  );
};

const SnapshotStatCard = ({ label, value, body, tone = "violet" }) => {
  const accent = {
    violet: "var(--accent)",
    green: "oklch(67% 0.14 160)",
    warm: "oklch(72% 0.17 50)",
    blue: "oklch(66% 0.15 245)",
  }[tone] || "var(--accent)";
  return (
    <div style={{
      padding: "14px 14px 12px",
      borderRadius: 18,
      background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(249,250,253,1))",
      border: "1px solid var(--ink-150)",
      boxShadow: "0 10px 24px rgba(20,24,30,0.04)",
    }}>
      <div style={{ width: 34, height: 34, borderRadius: 12, background: `color-mix(in oklab, ${accent} 14%, white)`, color: accent, display: "grid", placeItems: "center", marginBottom: 10 }}>
        <Icon name="sparkles" size={15} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, marginBottom: 6 }}>{value}</div>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--ink-700)", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: "var(--ink-500)", lineHeight: 1.5 }}>{body}</div>
    </div>
  );
};

const ActionTile = ({ action }) => {
  const base = `color-mix(in oklab, ${action.accent} 10%, white)`;
  return (
    <button
      className="dt-studio-action-tile"
      onClick={action.onClick}
      style={{
        border: `1px solid color-mix(in oklab, ${action.accent} 24%, white)`,
        borderRadius: 20,
        background: `linear-gradient(180deg, ${base}, rgba(255,255,255,1))`,
        padding: "14px 13px 12px",
        textAlign: "left",
        cursor: "pointer",
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr) auto",
        gap: 10,
        minHeight: 154,
        minWidth: 0,
        overflow: "hidden",
        boxShadow: "0 10px 24px rgba(20,24,30,0.04)",
        transition: "transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 18px 38px rgba(20,24,30,0.08)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "";
        e.currentTarget.style.boxShadow = "0 10px 24px rgba(20,24,30,0.04)";
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap", minWidth: 0 }}>
        <div style={{ display: "grid", placeItems: "center", minHeight: 54, minWidth: 54, borderRadius: 16, background: "rgba(255,255,255,0.8)", border: `1px solid color-mix(in oklab, ${action.accent} 12%, white)` }}>
          <Icon name={action.icon} size={29} style={{ color: action.accent }} />
        </div>
        {action.tag ? (
          <span style={{
            padding: "5px 8px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.9)",
            border: `1px solid color-mix(in oklab, ${action.accent} 18%, white)`,
            fontSize: 10.4,
            fontWeight: 700,
            color: action.accent,
            lineHeight: 1.15,
            whiteSpace: "normal",
            overflowWrap: "anywhere",
            maxWidth: "100%",
          }}>
            {action.tag}
          </span>
        ) : null}
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 16.2, fontWeight: 700, marginBottom: 4, letterSpacing: 0, lineHeight: 1.2, overflowWrap: "anywhere" }}>{action.title}</div>
        <div style={{ fontSize: 11.9, color: "var(--ink-600)", lineHeight: 1.45, overflowWrap: "anywhere" }}>{action.body}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11.8, color: "var(--accent-ink)", fontWeight: 600 }}>
        <span>{action.cta || "View Details"}</span>
        <Icon name="chevron-right" size={15} />
      </div>
    </button>
  );
};

const FocusCalloutCard = ({ title, body, icon, accent }) => (
  <div style={{
    padding: "16px 16px 14px",
    borderRadius: 20,
    border: `1px solid color-mix(in oklab, ${accent} 18%, white)`,
    background: `linear-gradient(180deg, color-mix(in oklab, ${accent} 8%, white), rgba(255,255,255,1))`,
    boxShadow: "0 10px 24px rgba(20,24,30,0.04)",
  }}>
    <div style={{ width: 42, height: 42, borderRadius: 14, background: `color-mix(in oklab, ${accent} 14%, white)`, color: accent, display: "grid", placeItems: "center", marginBottom: 12 }}>
      <Icon name={icon} size={18} />
    </div>
    <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{title}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.58 }}>{body}</div>
  </div>
);

const BuildChoiceCard = ({ choice }) => (
  <button
    className="dt-studio-build-choice"
    onClick={choice.onClick}
    style={{
      width: "100%",
      border: `1px solid color-mix(in oklab, ${choice.accent} 18%, white)`,
      borderRadius: 20,
      background: `linear-gradient(180deg, color-mix(in oklab, ${choice.accent} 10%, white), rgba(255,255,255,1))`,
      padding: "18px 16px",
      textAlign: "left",
      cursor: "pointer",
      display: "grid",
      gap: 12,
      minHeight: 172,
      boxShadow: "0 12px 26px rgba(20,24,30,0.05)",
    }}
  >
    <div style={{ width: 54, height: 54, borderRadius: 18, background: "rgba(255,255,255,0.84)", border: `1px solid color-mix(in oklab, ${choice.accent} 14%, white)`, color: choice.accent, display: "grid", placeItems: "center" }}>
      <Icon name={choice.icon} size={26} />
    </div>
    <div>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{choice.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.58 }}>{choice.body}</div>
    </div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "var(--accent-ink)", fontSize: 12.5, fontWeight: 700 }}>
      <span>Start guide</span>
      <Icon name="chevron-right" size={15} />
    </div>
  </button>
);

const SubmitFlowCard = ({ step }) => (
  <div style={{
    padding: "14px 14px 12px",
    borderRadius: 18,
    border: "1px solid var(--ink-150)",
    background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(250,250,255,1))",
  }}>
    <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)", marginBottom: 8 }}>{step.num}</div>
    <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 6 }}>{step.title}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.58 }}>{step.body}</div>
  </div>
);

const JourneyStepper = ({ steps }) => (
  <div className="dt-studio-stepper" style={{ position: "relative" }}>
    <div style={{ position: "absolute", left: "9%", right: "9%", top: 24, borderTop: "2px dashed var(--ink-150)" }} />
    {steps.map((step, index) => (
      <div key={step.label} style={{ display: "grid", justifyItems: "center", gap: 10, position: "relative", zIndex: 1 }}>
        <div style={{
          width: 50,
          height: 50,
          borderRadius: 999,
          background: step.active ? "var(--accent-soft)" : "var(--ink-50)",
          border: step.active ? "2px solid color-mix(in oklab, var(--accent) 30%, white)" : "1px solid var(--ink-150)",
          color: step.active ? "var(--accent-ink)" : "var(--ink-600)",
          display: "grid",
          placeItems: "center",
          boxShadow: step.active ? "0 10px 22px rgba(92,77,255,0.12)" : "none",
        }}>
          <Icon name={index === 0 ? "sparkles" : index === 1 ? "check" : index === 2 ? "send" : index === 3 ? "ruler" : "home"} size={20} />
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 13.5, fontWeight: step.active ? 700 : 600, marginBottom: 2, color: step.active ? "var(--accent-ink)" : "var(--ink-700)" }}>{step.label}</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{step.body}</div>
        </div>
      </div>
    ))}
  </div>
);

const LessonPreviewArt = ({ title }) => {
  const src = studentAssetSrc_(studentAssetKeyForConcept_(title));
  const alt = `${title} lesson visual`;
  return (
    <div className="dt-studio-lesson-preview-art rl-image-frame rl-image--lesson-thumb">
      {src ? (
        <ZoomableImage
          src={src}
          alt={alt}
          caption={`${title} lesson visual. Use the surrounding lesson text for the actual instructions.`}
          className="rl-zoomable-image--fill"
          imageClassName="rl-image--card-close"
          imageStyle={{ width: "100%", height: "100%", objectFit: "contain", display: "block", padding: 6, boxSizing: "border-box" }}
        />
      ) : (
        <Icon name="book" size={34} style={{ color: "var(--accent-ink)" }} />
      )}
    </div>
  );
};

const TodayLessonCard = ({ title, body, onAction }) => (
  <Card padding={18} style={{ borderRadius: 22, background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(249,250,253,1))" }}>
    <div className="dt-studio-lesson-card-grid">
      <div className="dt-studio-lesson-card-main">
        <LessonPreviewArt title={title} />
        <div style={{ minWidth: 0 }}>
          <div className="small-caps" style={{ marginBottom: 6 }}>Up next for you</div>
          <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{title}</div>
          <div style={{ fontSize: 13, color: "var(--ink-600)", lineHeight: 1.55 }}>{body}</div>
        </div>
      </div>
      <div className="dt-studio-lesson-card-action">
        <Button variant="accent" size="sm" onClick={onAction}>Continue lesson</Button>
        <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>~ 6 min lesson</div>
      </div>
    </div>
  </Card>
);

const JourneyRailStep = ({ index, step }) => (
  <div style={{
    display: "grid",
    gridTemplateColumns: "32px 1fr 18px",
    gap: 10,
    alignItems: "start",
    padding: "12px 12px",
    borderRadius: 14,
    border: step.active ? "1px solid color-mix(in oklab, var(--accent) 30%, white)" : "1px solid var(--ink-150)",
    background: step.active ? "linear-gradient(135deg, rgba(130,96,250,0.16), rgba(255,255,255,1))" : "var(--ink-50)",
    boxShadow: step.active ? "0 12px 24px rgba(92,77,255,0.08)" : "none",
  }}>
    <div style={{ width: 32, height: 32, borderRadius: 999, background: step.active ? "var(--accent)" : "var(--ink-100)", color: step.active ? "#fff" : "var(--ink-700)", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700 }}>{index}</div>
    <div>
      <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 3 }}>{step.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{step.body}</div>
    </div>
    <Icon name={step.done ? "check" : "chevron-right"} size={16} style={{ color: step.done ? "var(--s-completed)" : "var(--accent-ink)", marginTop: 6 }} />
  </div>
);

const RailCard = ({ title, eyebrow, children }) => (
  <Card padding={16} style={{ borderRadius: 22, background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(251,251,255,1))" }}>
    <div className="small-caps" style={{ marginBottom: eyebrow ? 4 : 10, color: eyebrow ? "var(--accent-ink)" : "var(--ink-500)" }}>{title}</div>
    {eyebrow && <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>{eyebrow}</div>}
    {children}
  </Card>
);

const ProgressRing = ({ value, size = 92, strokeWidth = 8 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--ink-100)" strokeWidth={strokeWidth} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="var(--accent)"
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" style={{ fontSize: 22, fontWeight: 700, fill: "var(--ink-900)" }}>{value}%</text>
    </svg>
  );
};

const IssueSummaryRow = ({ issue, actionLabel = "Show me", onClick }) => (
  <div style={{ display: "grid", gridTemplateColumns: "42px 1fr auto", gap: 12, alignItems: "center", padding: "10px 12px", borderRadius: 16, background: "var(--ink-0)", border: "1px solid var(--ink-150)" }}>
    <div style={{ width: 42, height: 42, borderRadius: 12, background: "oklch(98% 0.05 40)", color: "oklch(65% 0.18 40)", display: "grid", placeItems: "center" }}>
      <Icon name={/text/i.test(issue.title) ? "book" : /line|path/i.test(issue.title) ? "ruler" : "warn"} size={18} />
    </div>
    <div>
      <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 2 }}>{issue.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{issue.body}</div>
    </div>
    <Button size="sm" variant="ghost" onClick={onClick}>{actionLabel}</Button>
  </div>
);

const IssueFocusSelectorCard = ({ issue, active, index, onSelect }) => (
  <button
    onClick={onSelect}
    style={{
      border: active ? "1px solid color-mix(in oklab, var(--accent) 26%, white)" : "1px solid var(--ink-150)",
      background: active ? "linear-gradient(135deg, rgba(130,96,250,0.12), rgba(255,255,255,1))" : "var(--ink-0)",
      borderRadius: 18,
      padding: "14px",
      textAlign: "left",
      cursor: "pointer",
      display: "grid",
      gap: 10,
      minHeight: 142,
      boxShadow: active ? "0 16px 34px rgba(92,77,255,0.12)" : "none",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
      <div style={{
        width: 34,
        height: 34,
        borderRadius: 12,
        background: active ? "var(--accent)" : "oklch(98% 0.05 40)",
        color: active ? "#fff" : "oklch(65% 0.18 40)",
        display: "grid",
        placeItems: "center",
        fontSize: 12,
        fontWeight: 700,
      }}>
        {index + 1}
      </div>
      <span className="mono" style={{ fontSize: 10.5, color: active ? "var(--accent-ink)" : "var(--ink-500)" }}>
        {active ? "Inspecting" : "Tap to inspect"}
      </span>
    </div>
    <div>
      <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 4, lineHeight: 1.3 }}>{issue.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{issue.body}</div>
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <span style={{ padding: "5px 9px", borderRadius: 999, background: active ? "rgba(130,96,250,0.14)" : "var(--ink-50)", color: active ? "var(--accent-ink)" : "var(--ink-600)", fontSize: 10.5, fontWeight: 700 }}>
        {issue.term || "DT term"}
      </span>
    </div>
  </button>
);

const CoachInsightPanel = ({ eyebrow, title, body, icon, accent, footer }) => (
  <div style={{
    padding: "16px",
    borderRadius: 20,
    background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(250,250,255,1))",
    border: "1px solid var(--ink-150)",
    minHeight: 170,
    display: "grid",
    alignContent: "start",
    gap: 10,
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{
        width: 38,
        height: 38,
        borderRadius: 14,
        background: `color-mix(in oklab, ${accent} 15%, white)`,
        color: accent,
        display: "grid",
        placeItems: "center",
      }}>
        <Icon name={icon} size={16} />
      </div>
      <div className="small-caps" style={{ color: "var(--accent-ink)" }}>{eyebrow}</div>
    </div>
    <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{title}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.6 }}>{body}</div>
    {footer ? <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-500)" }}>{footer}</div> : null}
  </div>
);

const CompareTeachCard = ({ compare }) => (
  <Card padding={20} style={{ borderRadius: 24 }}>
    <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>See the difference</div>
    <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>What changes when the file logic gets stronger?</div>
    <div className="dt-studio-two-up">
      <div style={{
        padding: "16px",
        borderRadius: 18,
        background: "linear-gradient(180deg, rgba(255,249,246,1), rgba(255,255,255,1))",
        border: "1px solid oklch(92% 0.06 30)",
      }}>
        <div className="small-caps" style={{ marginBottom: 6, color: "oklch(62% 0.16 40)" }}>{compare.riskLabel}</div>
        <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.6 }}>{compare.riskBody}</div>
      </div>
      <div style={{
        padding: "16px",
        borderRadius: 18,
        background: "linear-gradient(180deg, rgba(245,255,249,1), rgba(255,255,255,1))",
        border: "1px solid color-mix(in oklab, oklch(66% 0.16 160) 18%, white)",
      }}>
        <div className="small-caps" style={{ marginBottom: 6, color: "oklch(55% 0.16 160)" }}>{compare.strongLabel}</div>
        <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.6 }}>{compare.strongBody}</div>
      </div>
    </div>
  </Card>
);

const ReadyLoopCoachDemoModal = ({ state, onClose, onSelectScenario, onAnswer, onShowCommonMistake, onRetry, onApply, onOpenAsk }) => {
  const panelRef = React.useRef(null);
  React.useEffect(() => {
    if (!state?.open) return undefined;
    const previousFocus = document.activeElement;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    window.requestAnimationFrame(() => panelRef.current?.focus?.());
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [state?.open, onClose]);
  if (!state?.open) return null;
  const scenario = getReadyLoopCoachScenario_(state.scenarioId);
  const phaseLabel = state.phase === "hint" ? "Misconception spotted" : state.phase === "success" ? "Understanding confirmed" : state.phase === "retry" ? "Retry with hint" : "Choose a prompt";
  const selectedOption = state.selected != null ? scenario.options[state.selected] : null;
  return (
    <div
      className="dt-coach-demo-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{
      position: "fixed",
      inset: 0,
      background: "rgba(18, 24, 38, 0.48)",
      backdropFilter: "blur(8px)",
      zIndex: 1200,
      display: "grid",
      placeItems: "center",
      padding: 24,
    }}>
      <div
        className="dt-coach-demo-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="readyloop-demo-title"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
        style={{
        width: "min(1040px, 100%)",
        maxHeight: "min(88vh, 920px)",
        overflow: "auto",
        borderRadius: 28,
        background: "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,249,255,0.98))",
        border: "1px solid color-mix(in oklab, var(--accent) 18%, white)",
        boxShadow: "0 32px 80px rgba(20,24,30,0.22)",
        outline: "none",
      }}>
        <div className="dt-coach-demo-header" style={{ padding: "18px 20px 12px", borderBottom: "1px solid rgba(130,96,250,0.14)", display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
          <div>
            <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Interactive concept coach</div>
            <div id="readyloop-demo-title" style={{ fontSize: 30, fontWeight: 750, letterSpacing: 0, lineHeight: 1.04, marginBottom: 8 }}>Practise one idea. Leave with one clear next step.</div>
            <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.58, maxWidth: 620 }}>
              Choose a DT concept, answer a short question, then use the explanation to retry and apply it in your work.
            </div>
          </div>
          <button
            type="button"
            aria-label="Close ReadyLoop Coach demo"
            onClick={onClose}
            style={{
              width: 44,
              height: 44,
              borderRadius: 16,
              border: "1px solid var(--ink-150)",
              background: "var(--ink-0)",
              color: "var(--ink-700)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              fontSize: 22,
              lineHeight: 1,
              flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: 20 }}>
          <div className="dt-coach-demo-topic-bar">
            <div>
              <div className="small-caps" style={{ color: "var(--ink-500)", marginBottom: 3 }}>Concept library</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink-800)" }}>Choose what you want to practise</div>
            </div>
            <div className="dt-coach-demo-topics" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {READYLOOP_DEMO_SCENARIOS.map((item) => {
              const active = item.id === scenario.id;
              return (
                <button
                  type="button"
                  className={`dt-coach-demo-topic${active ? " is-active" : ""}`}
                  key={item.id}
                  onClick={() => onSelectScenario(item.id)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 999,
                    border: active ? "1px solid color-mix(in oklab, var(--accent) 30%, white)" : "1px solid var(--ink-150)",
                    background: active ? "var(--accent-soft)" : "var(--ink-0)",
                    color: active ? "var(--accent-ink)" : "var(--ink-600)",
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {item.label}
                </button>
              );
            })}
            </div>
          </div>
          <div className="dt-studio-presubmit-flow dt-coach-demo-progress" style={{ marginBottom: 18 }}>
            {[
              { label: "Choose", body: scenario.label, active: true },
              { label: "Inspect", body: phaseLabel, active: state.phase !== "question" || state.selected != null },
              { label: "Retry", body: state.attempt > 0 ? `Attempt ${state.attempt + 1}` : "Use the hint and try again", active: state.phase === "retry" || state.attempt > 0 },
              { label: "Apply", body: scenario.applyLabel, active: state.phase === "success" },
            ].map((chip, index) => (
              <div
                key={`${chip.label}-${index}`}
                style={{
                  padding: "12px 14px",
                  borderRadius: 16,
                  border: chip.active ? "1px solid color-mix(in oklab, var(--accent) 24%, white)" : "1px solid var(--ink-150)",
                  background: chip.active ? "linear-gradient(135deg, rgba(130,96,250,0.12), rgba(255,255,255,1))" : "var(--ink-0)",
                }}
              >
                <div className="small-caps" style={{ marginBottom: 6, color: chip.active ? "var(--accent-ink)" : "var(--ink-500)" }}>{chip.label}</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.48 }}>{chip.body}</div>
              </div>
            ))}
          </div>
          <div className="dt-studio-two-up dt-coach-demo-workspace" style={{ alignItems: "start" }}>
            <Card padding={18} className="dt-coach-demo-question" style={{ borderRadius: 24, background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(251,251,255,1))" }}>
              <div style={{ padding: "10px 12px", borderRadius: 14, background: "var(--ink-50)", border: "1px solid var(--ink-150)", marginBottom: 12 }}>
                <div className="small-caps" style={{ marginBottom: 6, color: "var(--accent-ink)" }}>Student intent</div>
                <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>
                  {scenario.studentIntent || "You are trying to make one better DT decision before you continue."}
                </div>
              </div>
              <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Scenario prompt</div>
              <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.1, marginBottom: 10 }}>{scenario.title}</div>
              <div style={{ fontSize: 13.5, color: "var(--ink-600)", lineHeight: 1.58, marginBottom: 14 }}>{scenario.question}</div>
              <div style={{ display: "grid", gap: 10 }}>
                {scenario.options.map((option, index) => {
                  const active = state.selected === index;
                  const correct = state.selected != null && index === scenario.correctIndex;
                  return (
                    <button
                      type="button"
                      key={`${scenario.id}-${option}`}
                      onClick={() => onAnswer(index)}
                      style={{
                        border: active ? "1px solid color-mix(in oklab, var(--accent) 35%, white)" : "1px solid var(--ink-150)",
                        background: correct ? "oklch(96% 0.05 165)" : active ? "var(--accent-soft)" : "var(--ink-0)",
                        color: correct ? "oklch(38% 0.09 165)" : active ? "var(--accent-ink)" : "var(--ink-700)",
                        borderRadius: 14,
                        padding: "11px 12px",
                        textAlign: "left",
                        cursor: "pointer",
                        fontSize: 12.8,
                        lineHeight: 1.5,
                      }}
                    >
                      <strong style={{ marginRight: 6 }}>{String.fromCharCode(65 + index)}.</strong>
                      {option}
                    </button>
                  );
                })}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                <Button size="sm" variant="ghost" onClick={onShowCommonMistake}>Show a common wrong answer</Button>
                <Button size="sm" variant="ghost" onClick={() => onOpenAsk(scenario.coachPrompt)}>Ask coach to rephrase</Button>
              </div>
            </Card>
            <div className="dt-coach-demo-guidance" style={{ display: "grid", gap: 14 }}>
              <Card padding={18} className="dt-coach-demo-response" style={{ borderRadius: 24 }}>
                <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>Coach response</div>
                <div className="dt-coach-demo-response-lead" style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 16, alignItems: "center", marginBottom: 16 }}>
                  <div className="dt-coach-demo-response-visual" style={{ borderRadius: 22, overflow: "hidden", background: "var(--ink-50)", minHeight: 148, display: "grid", placeItems: "center" }}>
                    <ZoomableImage
                      src={studentAssetSrc_(scenario.assetKey)}
                      alt={scenario.label}
                      caption={`${scenario.label} coach visual. The surrounding coach response contains the readable learning guidance.`}
                      className="rl-zoomable-image--fill"
                      imageStyle={{ width: "100%", height: "100%", objectFit: "contain", display: "block", padding: 6, boxSizing: "border-box" }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                      {state.phase === "success" ? "Nice catch. You corrected the idea." : state.phase === "hint" ? scenario.misconceptionTitle : state.phase === "retry" ? "Try again with this hint." : "Pick an answer to see the coach respond."}
                    </div>
                    <div style={{ fontSize: 12.8, color: "var(--ink-600)", lineHeight: 1.6 }}>
                      {state.phase === "success"
                        ? `You now understand ${scenario.term}. This will help you avoid ${scenario.applyLabel.toLowerCase()} mistakes before the file reaches review.`
                        : state.phase === "hint"
                          ? scenario.misconceptionBody
                          : state.phase === "retry"
                            ? scenario.hint
                            : "The coach will point out the misconception, explain why it matters in DT, and give you one calmer retry."}
                    </div>
                  </div>
                </div>
                {selectedOption ? (
                  <div style={{ padding: "12px 14px", borderRadius: 16, background: "var(--ink-50)", border: "1px solid var(--ink-150)", marginBottom: 12 }}>
                    <div className="small-caps" style={{ marginBottom: 6 }}>What you chose</div>
                    <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.55 }}>{selectedOption}</div>
                  </div>
                ) : null}
                <div className="dt-studio-two-up" style={{ marginBottom: 12 }}>
                  <FocusCalloutCard title="Why this matters" body={scenario.refresherBody} icon="info" accent="oklch(67% 0.14 225)" />
                  <FocusCalloutCard title="Key term" body={`${scenario.term}: ${scenario.refresherTitle}`} icon="book" accent="var(--accent)" />
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {(state.phase === "hint" || state.phase === "retry") ? (
                    <Button size="sm" variant="accent" onClick={onRetry}>Retry with hint</Button>
                  ) : null}
                  {state.phase === "success" ? (
                    <Button size="sm" variant="accent" onClick={onApply}>Apply this in {scenario.applyLabel}</Button>
                  ) : null}
                  <Button size="sm" variant="ghost" onClick={() => onOpenAsk(coachPromptForNextMove_(scenario.applyMessage || `applying ${scenario.term} in the next DT step`))}>Explain the next move</Button>
                </div>
              </Card>
              <Card padding={16} style={{ borderRadius: 22 }}>
                <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 8 }}>How ReadyLoop Coach stays bounded</div>
                <BulletStack items={[
                  "The coach explains one misconception at a time.",
                  "It supports understanding, but teachers and technicians still decide real workflow outcomes.",
                  "This demo uses a scripted learning scenario connected to real DT terms and file checks.",
                ]} />
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TermHint = ({ term, onOpenAsk }) => {
  const hint = termHintFor_(term);
  const [open, setOpen] = React.useState(false);
  if (!hint) return null;
  return (
    <div style={{ margin: "8px 0 12px" }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          border: "1px solid color-mix(in oklab, var(--accent) 22%, white)",
          background: "var(--accent-soft)",
          color: "var(--accent-ink)",
          borderRadius: 999,
          padding: "5px 9px",
          fontSize: 11.5,
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        <Icon name="info" size={13} />
        What this means: {hint.label}
      </button>
      {open ? (
        <div style={{ marginTop: 8, padding: "10px 12px", borderRadius: 14, border: "1px solid var(--ink-150)", background: "var(--ink-0)", fontSize: 12, color: "var(--ink-650)", lineHeight: 1.58 }}>
          <div><strong>{hint.definition}</strong></div>
          <div style={{ marginTop: 4 }}>{hint.why}</div>
          <div style={{ marginTop: 4 }}><strong>Self-check:</strong> {hint.selfCheck}</div>
          {onOpenAsk ? (
            <Button size="sm" variant="ghost" style={{ marginTop: 8 }} onClick={() => onOpenAsk(coachPromptForConceptLesson_(hint.label, "the term I am checking now"))}>
              Ask Coach
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const MiniQuizCard = ({ id, title, question, options, correctIndex, reward, explanationCorrect, explanationWrong, retryPrompt, term, demoScenarioId, onOpenDemo, onOpenAsk, onAttempt }) => {
  const [selected, setSelected] = React.useState(null);
  const [submitted, setSubmitted] = React.useState(false);
  const isCorrect = selected === correctIndex;
  const canCheck = selected != null;
  const resetForRetry = () => {
    setSelected(null);
    setSubmitted(false);
  };
  return (
    <Card padding={0} style={{ overflow: "hidden", borderRadius: 22, background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(250,250,255,1))" }}>
      <div style={{ padding: "12px 18px 10px", borderBottom: "1px solid rgba(130,96,250,0.12)", background: "linear-gradient(180deg, rgba(241,237,255,0.95), rgba(255,255,255,0.96))" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
          <div className="small-caps" style={{ color: "var(--accent-ink)" }}>{title}</div>
          {reward ? <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)" }}>{reward}</div> : null}
        </div>
      </div>
      <div style={{ padding: 16 }}>
      <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 10, lineHeight: 1.38 }}>{question}</div>
      <TermHint term={term} onOpenAsk={onOpenAsk} />
      <div style={{ display: "grid", gap: 8 }}>
        {options.map((option, index) => {
          const active = selected === index;
          const correct = submitted && index === correctIndex;
          return (
            <button
              key={`${id}-${option}`}
              type="button"
              onClick={() => {
                if (!submitted) setSelected(index);
              }}
              aria-pressed={active}
              style={{
                border: active ? "1px solid color-mix(in oklab, var(--accent) 35%, white)" : "1px solid var(--ink-150)",
                background: correct ? "oklch(96% 0.05 165)" : active ? "var(--accent-soft)" : "var(--ink-0)",
                color: correct ? "oklch(38% 0.09 165)" : active ? "var(--accent-ink)" : "var(--ink-700)",
                borderRadius: 12,
                padding: "9px 11px",
                textAlign: "left",
                cursor: submitted ? "default" : "pointer",
                fontSize: 12.5,
                boxShadow: active ? "0 0 0 3px rgba(130,96,250,0.12)" : "none",
              }}
            >
              <strong style={{ marginRight: 6 }}>{String.fromCharCode(65 + index)}.</strong>
              {option}
            </button>
          );
        })}
      </div>
      {!submitted && !canCheck ? (
        <div style={{ fontSize: 11.5, color: "var(--ink-500)", marginTop: 8 }}>Choose an answer first.</div>
      ) : null}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
        <Button
          size="sm"
          variant="accent"
          onClick={() => {
            setSubmitted(true);
            if (!submitted && onAttempt) onAttempt({ id, correct: selected === correctIndex });
          }}
          disabled={!canCheck}
        >
          {submitted ? (isCorrect ? "Looks good" : "Review hint") : "Check answer"}
        </Button>
        {submitted && !isCorrect ? (
          <Button size="sm" variant="ghost" onClick={resetForRetry}>Retry</Button>
        ) : null}
        {onOpenDemo && demoScenarioId ? (
          <Button size="sm" variant="ghost" onClick={() => onOpenDemo(demoScenarioId, "quiz")}>
            Try Demo
          </Button>
        ) : null}
      </div>
      {submitted ? (
        <div style={{
          marginTop: 12,
          padding: "12px 14px",
          borderRadius: 16,
          background: isCorrect ? "oklch(96% 0.05 165)" : "oklch(98% 0.04 35)",
          border: isCorrect ? "1px solid color-mix(in oklab, oklch(66% 0.16 160) 18%, white)" : "1px solid oklch(92% 0.05 35)",
        }}>
          <div className="small-caps" style={{ marginBottom: 6, color: isCorrect ? "oklch(38% 0.09 165)" : "oklch(58% 0.14 38)" }}>
            {isCorrect ? "You unlocked the idea" : "Common misconception"}
          </div>
          <div style={{ fontSize: 12.8, color: "var(--ink-700)", lineHeight: 1.58, marginBottom: 8 }}>
            {isCorrect ? (explanationCorrect || "Good catch. You chose the answer that matches the DT logic behind the workflow.") : (explanationWrong || "This answer reflects a common misunderstanding. The coach can help you reconnect the term to the real machine logic.")}
          </div>
          {term ? (
            <div style={{ fontSize: 11.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: retryPrompt ? 8 : 0 }}>
              <strong>{term}:</strong> {retryPrompt || "Use this term when you explain the rule back to yourself before continuing."}
            </div>
          ) : null}
          {!isCorrect && retryPrompt ? (
            <div style={{ fontSize: 11.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
              <strong>Try again:</strong> {retryPrompt}
            </div>
          ) : null}
        </div>
      ) : null}
      </div>
    </Card>
  );
};

const ActivityRow = ({ job, onClick }) => {
  const hasAction = Boolean(onClick);
  const content = (
    <>
      <Icon name={job.state === "completed" ? "check" : job.state === "needs_fix" ? "warn" : "history"} size={16} style={{ color: job.state === "completed" ? "var(--s-completed)" : job.state === "needs_fix" ? "var(--s-needs-fix)" : "var(--accent-ink)", marginTop: 2 }} />
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{job.title}</div>
        <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{STATE_META[job.state]?.label || job.state}</div>
      </div>
      <div style={{ fontSize: 11.5, color: "var(--ink-500)", textAlign: "right" }}>
        {job.updated_at ? "2h ago" : "Today"}
      </div>
      {hasAction ? <Icon name="chevron-right" size={14} style={{ color: "var(--ink-400)", marginTop: 2 }} /> : null}
    </>
  );
  if (!onClick) {
    return <div style={{ display: "grid", gridTemplateColumns: "18px 1fr auto", gap: 10, alignItems: "start" }}>{content}</div>;
  }
  return (
    <button
      onClick={onClick}
      style={{ display: "grid", gridTemplateColumns: "18px 1fr auto 14px", gap: 10, alignItems: "start", width: "100%", padding: "2px 0", background: "transparent", border: "none", textAlign: "left", cursor: "pointer" }}
    >
      {content}
    </button>
  );
};

const CoachQuoteCard = ({ quote, actionLabel, onAction, simple }) => (
  <div style={{ padding: 0 }}>
    <div style={{ display: "grid", gridTemplateColumns: simple ? "1fr" : "62px 1fr", gap: 12, alignItems: "start" }}>
      {!simple ? <RobotMini compact mood="pointing" size={58} /> : null}
      <div>
        {!simple ? <div className="small-caps" style={{ color: "var(--accent-ink)", marginBottom: 6 }}>Studio Coach Says</div> : null}
        <div style={{ fontSize: 13, color: "var(--ink-700)", lineHeight: 1.65 }}>{quote}</div>
      </div>
    </div>
    <Button size="sm" variant={simple ? "ghost" : "accent"} style={{ width: simple ? "auto" : "100%", justifyContent: "center", marginTop: 12, borderRadius: 12 }} onClick={onAction}>
      {actionLabel}
    </Button>
  </div>
);

const ThumbnailScene = ({ tone = "laser" }) => {
  const src = studentAssetSrc_(tone === "laser" ? "thumbNextMoveLaser" : "thumb3dBuildSample");
  return (
    <div style={{
      height: 88,
      borderRadius: 16,
      background: tone === "laser"
        ? "linear-gradient(135deg, rgba(77,44,9,0.18), rgba(255,233,208,0.88))"
        : "linear-gradient(135deg, rgba(87,70,187,0.16), rgba(236,239,255,0.9))",
      border: "1px solid var(--ink-150)",
      position: "relative",
      overflow: "hidden",
    }}>
      {src ? (
        <img
          src={src}
          alt={tone === "laser" ? "Laser-cut DT thumbnail scene" : "3D-print DT thumbnail scene"}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      ) : null}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(255,255,255,0.04), rgba(255,255,255,0.18))" }} />
    </div>
  );
};

const LargeJourneyStepper = ({ steps, onStepSelect }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 12 }}>
    {steps.map((step) => (
      <button
        key={step.number}
        type="button"
        onClick={() => onStepSelect?.(step)}
        aria-label={`${step.action || "Open"} ${step.title}`}
        style={{ textAlign: "center", padding: "16px 12px", borderRadius: 18, border: step.active ? "1px solid color-mix(in oklab, var(--accent) 34%, white)" : "1px solid var(--ink-150)", background: step.active ? "linear-gradient(135deg, rgba(130,96,250,0.12), rgba(255,255,255,1))" : "var(--ink-0)", cursor: "pointer" }}
      >
        <div style={{ width: 44, height: 44, borderRadius: 16, background: step.active ? "var(--accent)" : "var(--ink-100)", color: step.active ? "#fff" : "var(--ink-700)", display: "grid", placeItems: "center", margin: "0 auto 12px", fontSize: 20, fontWeight: 700 }}>{step.number}</div>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{step.title}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>{step.body}</div>
        <div style={{ fontSize: 11.5, color: "var(--accent-ink)", fontWeight: 700, marginTop: 10 }}>{step.action || "Open"}</div>
      </button>
    ))}
  </div>
);

const MetricPanel = ({ label, value, sub, tone }) => {
  const accent = {
    warm: "oklch(75% 0.16 55)",
    violet: "var(--accent)",
    green: "oklch(68% 0.14 160)",
    blue: "oklch(66% 0.15 245)",
  }[tone] || "var(--accent)";
  return (
    <div style={{ padding: "12px 10px", borderRadius: 16, background: "var(--ink-0)", border: "1px solid var(--ink-150)" }}>
      <div style={{ width: 42, height: 42, borderRadius: 999, background: `color-mix(in oklab, ${accent} 14%, white)`, color: accent, display: "grid", placeItems: "center", marginBottom: 10 }}>
        <Icon name="sparkles" size={18} />
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, marginBottom: 2 }}>{value}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{sub}</div>
    </div>
  );
};

const MetricPill = ({ label, value }) => (
  <div style={{
    border: "1px solid var(--ink-150)",
    borderRadius: 14,
    padding: "10px 12px",
    background: "var(--ink-0)",
  }}>
    <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1, marginBottom: 4 }}>{value}</div>
    <div style={{ fontSize: 11, color: "var(--ink-500)", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
  </div>
);

const SpotlightCard = ({ eyebrow, title, body, footer, progress, actionLabel, onAction }) => (
  <Card padding={18}>
    <div className="small-caps" style={{ marginBottom: 8, color: "var(--accent-ink)" }}>{eyebrow}</div>
    <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{title}</div>
    <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 12 }}>{body}</div>
    {progress ? <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>{progress}</div> : null}
    <div style={{ fontSize: 11.5, color: "var(--ink-500)", marginBottom: 12 }}>{footer}</div>
    <Button size="sm" variant="ghost" onClick={onAction}>{actionLabel}</Button>
  </Card>
);

const TaskList = ({ items }) => (
  <div style={{ display: "grid", gap: 12 }}>
    {items.map((item) => (
      <div key={item.label} style={{ display: "grid", gridTemplateColumns: "18px 1fr auto", gap: 10, alignItems: "start" }}>
        <Icon name="check" size={16} style={{ color: "var(--accent-ink)", marginTop: 2 }} />
        <div style={{ fontSize: 13.5 }}>{item.label}</div>
        <div style={{ fontSize: 11.5, color: item.due.includes("today") ? "var(--s-needs-fix)" : "var(--ink-500)" }}>{item.due}</div>
      </div>
    ))}
  </div>
);

const PathwayPanel = ({ pathway, onSelect }) => (
  <button
    type="button"
    className="dt-studio-pathway-card"
    onClick={onSelect}
    style={{
      border: "1px solid var(--ink-150)",
      borderRadius: 20,
      background: "linear-gradient(180deg, rgba(255,255,255,1), rgba(247,247,245,1))",
      padding: "16px",
      textAlign: "left",
      cursor: "pointer",
      minHeight: 208,
      display: "grid",
      gap: 14,
    }}
  >
    <PathwayArt icon={pathway.icon || "book"} pathway={pathway} />
    <div>
      <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 6 }}>{pathway.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 8 }}>{pathway.body}</div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 11.5, color: "var(--ink-500)" }}>
        <span>{(pathway.concepts || []).length} terms</span>
        <span>{(pathway.whatYouWillLearn || []).length} skills</span>
        <span>{pathway.entryLabel || "6–8 hrs"}</span>
      </div>
    </div>
  </button>
);

const LessonTile = ({ concept, time, completed, onClick }) => (
  <button
    type="button"
    className="dt-studio-lesson-tile"
    onClick={onClick}
    style={{
      border: "1px solid var(--ink-150)",
      borderRadius: 18,
      background: "var(--ink-0)",
      padding: "16px",
      textAlign: "left",
      cursor: "pointer",
      minHeight: 152,
      display: "grid",
      alignContent: "space-between",
      gap: 12,
    }}
  >
    <ConceptMiniArt title={concept.title} />
    <div style={{ minWidth: 0 }}>
      <div className="dt-studio-lesson-tile-title" style={{ fontSize: 18, fontWeight: 600, marginBottom: 6, lineHeight: 1.18 }}>{concept.title}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 11.5, color: "var(--ink-500)" }}>
        <span>{time}</span>
        {completed ? <span className="chip" style={{ padding: "2px 7px", background: "oklch(96% 0.04 155)", color: "var(--s-approved)" }}>Opened</span> : null}
      </div>
    </div>
  </button>
);

const MistakeLessonCard = ({ mistake, onClick }) => (
  <button
    type="button"
    className="dt-studio-mistake-card"
    onClick={onClick}
    style={{
      border: "1px solid oklch(92% 0.06 25)",
      borderRadius: 18,
      background: "linear-gradient(180deg, rgba(255,249,246,1), rgba(255,255,255,1))",
      padding: "14px",
      textAlign: "left",
      cursor: "pointer",
      display: "grid",
      gridTemplateColumns: "minmax(88px, 112px) minmax(0, 1fr)",
      gap: 14,
      alignItems: "center",
      minHeight: 132,
    }}
  >
    <MistakeArt mistake={mistake} />
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4, lineHeight: 1.2, overflowWrap: "anywhere" }}>{mistake.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 8 }}>{mistake.summary}</div>
      <div style={{ fontSize: 12.5, color: "var(--accent-ink)", fontWeight: 600 }}>Learn</div>
    </div>
  </button>
);

const ContinuationCard = ({ title, body, value, primaryLabel, secondaryLabel, onPrimary, onSecondary }) => (
  <div>
    <div style={{ display: "grid", gridTemplateColumns: "54px 1fr auto", gap: 12, alignItems: "center", marginBottom: 14 }}>
      <div style={{ width: 54, height: 54, borderRadius: 999, background: "oklch(97% 0.06 55)", color: "oklch(60% 0.16 55)", display: "grid", placeItems: "center" }}>
        <Icon name="laser" size={24} />
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)" }}>{body}</div>
      </div>
      <div style={{ fontSize: 12.5, color: "var(--ink-500)" }}>{value}%</div>
    </div>
    <ProgressBar value={value} />
    <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
      <Button size="sm" variant="accent" onClick={onPrimary}>{primaryLabel}</Button>
      <Button size="sm" variant="default" onClick={onSecondary}>{secondaryLabel}</Button>
    </div>
  </div>
);

const CoachRecommendations = ({ concepts, onOpenAsk }) => (
  <div style={{ display: "grid", gap: 10 }}>
    <CoachQuoteCard quote="Based on your learning, these lessons will level up your next build." actionLabel="View all recommendations" onAction={() => onOpenAsk(coachPromptForNextMove_("the lessons that best fit my next DT build"))} simple />
    {concepts.map((concept) => (
      <div key={concept.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "center", padding: "10px 0", borderTop: "1px solid var(--ink-100)" }}>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>{concept.title}</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{lessonTimeLabel_(concept, 1)}</div>
        </div>
        <Button size="sm" variant="ghost" onClick={() => onOpenAsk(coachPromptForConceptLesson_(concept.title, "the recommendation I want to open next"))}>Learn</Button>
      </div>
    ))}
  </div>
);

const IssuePreviewCard = ({ title, children }) => (
  <Card padding={16}>
    <div className="small-caps" style={{ marginBottom: 10 }}>{title}</div>
    {children}
  </Card>
);

const PreviewCanvas = ({ mode, pins, highlightId }) => {
  const baseSrc = studentAssetSrc_(mode === "laser" ? "presubmitLaserAnalysis" : "presubmit3dprintAnalysis");

  return (
    <div style={{
      position: "relative",
      minHeight: 320,
      borderRadius: 18,
      background: "linear-gradient(180deg, rgba(252,252,253,1), rgba(246,247,249,1))",
      border: "1px solid var(--ink-150)",
      overflow: "hidden",
    }}>
      {baseSrc ? (
        <ZoomableImage
          src={baseSrc}
          alt={mode === "laser" ? "Laser pre-submit analysis preview" : "3D print pre-submit analysis preview"}
          caption={mode === "laser" ? "Laser pre-submit analysis preview. Issue pins and surrounding text provide the readable check guidance." : "3D print pre-submit analysis preview. Issue pins and surrounding text provide the readable check guidance."}
          className="rl-zoomable-image--absolute rl-zoomable-image--fill"
          imageClassName="rl-image--card-close"
          imageStyle={{ width: "100%", height: "100%", objectFit: "contain", display: "block", padding: 8, boxSizing: "border-box" }}
        />
      ) : (
        <>
          <div style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "linear-gradient(rgba(20,24,30,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(20,24,30,0.04) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }} />
          {mode === "laser" ? <LaserPreviewIllustration /> : <PrintPreviewIllustration />}
        </>
      )}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.12))", pointerEvents: "none" }} />
      {pins.map((pin, index) => (
        <div key={pin.id} style={{ position: "absolute", left: `${pin.x * 100}%`, top: `${pin.y * 100}%`, transform: "translate(-50%, -50%)" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", transform: `translate(${pin.x > 0.5 ? -120 : 20}px, ${pin.y > 0.55 ? -10 : 0}px)` }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 999,
              background: highlightId === pin.id ? "var(--accent)" : "oklch(70% 0.16 285)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 12,
              fontWeight: 700,
              boxShadow: "0 10px 24px rgba(92, 77, 255, 0.18)",
            }}>
              {index + 1}
            </div>
            <div style={{
              maxWidth: 150,
              padding: "10px 12px",
              borderRadius: 14,
              background: "rgba(255,255,255,0.98)",
              border: "1px solid rgba(130,96,250,0.18)",
              boxShadow: "0 10px 28px rgba(20,24,30,0.08)",
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{pin.title}</div>
              <div style={{ fontSize: 11.5, color: "var(--ink-600)", lineHeight: 1.45 }}>{pin.body}</div>
            </div>
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 14, right: 14, bottom: 12, display: "flex", gap: 16, justifyContent: "center", fontSize: 11.5, color: "var(--ink-600)", background: "rgba(255,255,255,0.78)", padding: "8px 12px", borderRadius: 999, maxWidth: "fit-content", margin: "0 auto", boxShadow: "0 10px 22px rgba(20,24,30,0.05)" }}>
        {mode === "laser" ? (
          <>
            <LegendDot color="oklch(67% 0.18 40)" label="Cut (red)" />
            <LegendDot color="oklch(66% 0.15 245)" label="Engrave (blue)" />
            <LegendDot color="oklch(55% 0.01 260)" label="Ignore (black)" />
          </>
        ) : (
          <>
            <LegendDot color="oklch(67% 0.16 245)" label="Print shell" />
            <LegendDot color="oklch(72% 0.18 55)" label="Supports" />
            <LegendDot color="oklch(58% 0.03 260)" label="Risk area" />
          </>
        )}
      </div>
    </div>
  );
};

const ChecklistColumn = ({ title, items, icon }) => (
  <div>
    <div className="small-caps" style={{ marginBottom: 8 }}>{title}</div>
    <div style={{ display: "grid", gap: 8 }}>
      {items.map((item) => (
        <div key={item} style={{ display: "grid", gridTemplateColumns: "18px 1fr", gap: 10, alignItems: "start", padding: "10px 12px", borderRadius: 12, background: "var(--ink-50)", border: "1px solid var(--ink-150)" }}>
          <Icon name={icon} size={14} style={{ color: "var(--accent-ink)", marginTop: 2 }} />
          <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>{item}</div>
        </div>
      ))}
    </div>
  </div>
);

const ConfidenceMeter = ({ value }) => (
  <div style={{ display: "grid", justifyItems: "center" }}>
    <div style={{ width: 210, height: 110, overflow: "hidden", position: "relative" }}>
      <div style={{
        position: "absolute",
        left: 5,
        top: 5,
        width: 200,
        height: 200,
        borderRadius: "50%",
        border: "16px solid transparent",
        borderTopColor: "oklch(84% 0.17 70)",
        borderLeftColor: "oklch(84% 0.17 70)",
        borderRightColor: "oklch(82% 0.16 150)",
        transform: "rotate(45deg)",
      }} />
      <div style={{
        position: "absolute",
        left: "50%",
        bottom: 8,
        width: 4,
        height: 70,
        background: "var(--accent)",
        borderRadius: 999,
        transformOrigin: "bottom center",
        transform: `translateX(-50%) rotate(${(-90 + value * 1.8).toFixed(1)}deg)`,
      }} />
    </div>
  </div>
);

const FilterChip = ({ active, label, count, onClick }) => (
  <button
    onClick={onClick}
    style={{
      border: active ? "1px solid var(--accent)" : "1px solid var(--ink-150)",
      background: active ? "var(--accent-soft)" : "var(--ink-0)",
      color: active ? "var(--accent-ink)" : "var(--ink-700)",
      borderRadius: 14,
      padding: "10px 14px",
      fontSize: 13.5,
      fontWeight: 600,
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
    }}
  >
    {label}
    <span style={{ fontSize: 12, padding: "2px 7px", borderRadius: 999, background: active ? "rgba(130,96,250,0.14)" : "var(--ink-100)" }}>{count}</span>
  </button>
);

const SubmissionCard = ({ job, onPrimary }) => {
  const machine = MACHINES[job.machine] || {};
  const action = submissionNextAction_(job);
  const stateIndex = STUDENT_STATUS_STEPS.indexOf(job.state);
  const isDemoSubmission = job.demoSubmission || job.data_mode === "DEMO" || String(job.id || "").startsWith("RL-DEMO");
  const fileReference = job.file_reference || job.file_url || job.file_name || "";
  return (
    <Card padding={18}>
      <div className="dt-studio-submission-row">
        <JobThumbnail machine={machine} title={job.title} />
        <div>
          <div style={{ fontSize: 19, fontWeight: 600, marginBottom: 4 }}>{job.title}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--ink-500)", background: "var(--ink-50)", border: "1px solid var(--ink-150)", borderRadius: 999, padding: "3px 8px" }}>
              {job.id}
            </span>
            <span style={{ fontSize: 12.5, color: machine.kind === "3D printer" ? "oklch(60% 0.15 245)" : "oklch(62% 0.16 40)", fontWeight: 600 }}>
              {machine.kind === "3D printer" ? "3D Print" : "Laser Cut"}
            </span>
            {isDemoSubmission && (
              <span style={{ fontSize: 11.5, color: "var(--accent-ink)", background: "var(--accent-soft)", border: "1px solid color-mix(in oklab, var(--accent) 22%, white)", borderRadius: 999, padding: "3px 8px", fontWeight: 700 }}>
                Demo submission
              </span>
            )}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>
            Material: {job.material || "—"}<br />
            Machine: {machine.name || job.machine}
            {fileReference ? <><br />File reference: <span className="mono">{fileReference}</span></> : null}
            {isDemoSubmission ? <><br />Saved as sample/demo data only.</> : null}
          </div>
        </div>
        <div>
          <StatusProgressStepper state={job.state} />
        </div>
        <div style={{ display: "grid", gap: 10, justifyItems: "end" }}>
          <SeverityBadge label={STATE_META[job.state]?.label || job.state} />
          <div style={{ fontSize: 12.5, color: "var(--ink-600)", textAlign: "right" }}>
            Submitted<br />
            {job.submitted || job.submitted_at || "Today"}
          </div>
          <Button size="sm" variant={job.state === "needs_fix" ? "default" : "accent"} onClick={onPrimary}>
            {action.label}
          </Button>
        </div>
      </div>
    </Card>
  );
};

const StatusProgressStepper = ({ state }) => {
  const currentIndex = Math.max(0, STUDENT_STATUS_STEPS.indexOf(state));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(66px, 1fr))", gap: 12, minWidth: 360 }}>
      {STUDENT_STATUS_STEPS.map((step, index) => {
        const done = index <= currentIndex || (state === "needs_fix" && index <= 1);
        const isReturn = state === "needs_fix" && index === 1;
        return (
          <div key={step} style={{ display: "grid", justifyItems: "center", gap: 8 }}>
            <div style={{
              width: 26,
              height: 26,
              borderRadius: 999,
              background: done ? (isReturn ? "var(--s-needs-fix)" : "var(--accent)") : "var(--ink-100)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
            }}>
              {done ? <Icon name={isReturn ? "warn" : "check"} size={14} /> : <Icon name="dot" size={10} style={{ color: "var(--ink-400)" }} />}
            </div>
            <div style={{ fontSize: 11.5, color: "var(--ink-500)", textAlign: "center" }}>{STATE_META[step]?.label || step}</div>
          </div>
        );
      })}
    </div>
  );
};

const SeverityBadge = ({ label }) => (
  <div style={{ padding: "5px 10px", borderRadius: 999, background: "oklch(97% 0.05 45)", color: "oklch(56% 0.16 45)", fontSize: 11.5, fontWeight: 700, textTransform: "uppercase" }}>{label}</div>
);

const SeverityPill = ({ severity }) => {
  const palette = severity === "hard"
    ? { bg: "oklch(97% 0.06 35)", fg: "oklch(56% 0.17 35)", label: "High" }
    : severity === "soft"
      ? { bg: "oklch(98% 0.04 60)", fg: "oklch(58% 0.13 60)", label: "Medium" }
      : { bg: "var(--ink-100)", fg: "var(--ink-600)", label: "Low" };
  return <span style={{ padding: "5px 10px", borderRadius: 999, background: palette.bg, color: palette.fg, fontSize: 11.5, fontWeight: 700 }}>{palette.label}</span>;
};

const StripStepper = ({ steps }) => (
  <div className="dt-studio-strip-stepper">
    {steps.map((step, index) => (
      <div key={step.title} style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 10, alignItems: "center", padding: "10px 12px", borderRadius: 14, background: index === 0 ? "var(--accent-soft)" : "var(--ink-50)" }}>
        <div style={{ width: 28, height: 28, borderRadius: 999, background: index === 0 ? "var(--accent)" : "var(--ink-100)", color: index === 0 ? "#fff" : "var(--ink-700)", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700 }}>{index + 1}</div>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>{step.title}</div>
          <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{step.body}</div>
        </div>
      </div>
    ))}
  </div>
);

const BulletStack = ({ items }) => (
  <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 8, fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.6 }}>
    {items.map((item) => <li key={item}>{item}</li>)}
  </ul>
);

const QuestionList = ({ questions, onSelect }) => (
  <div style={{ display: "grid", gap: 10 }}>
    {questions.map((question, index) => (
      <button
        key={typeof question === "string" ? question : question.label || question.title || index}
        onClick={() => {
          if (typeof question === "object" && typeof question.onClick === "function") question.onClick();
          else if (onSelect) onSelect(typeof question === "string" ? question : (question.prompt || question.label || question.title || ""), index);
        }}
        style={{ display: "grid", gridTemplateColumns: "28px 1fr 16px", gap: 10, alignItems: "center", padding: "10px 12px", borderRadius: 12, background: "var(--ink-0)", border: "1px solid var(--ink-150)", cursor: "pointer", textAlign: "left", width: "100%" }}
      >
        <div style={{ width: 28, height: 28, borderRadius: 999, background: "var(--ink-100)", color: "var(--ink-700)", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700 }}>{index + 1}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-700)", lineHeight: 1.55 }}>{typeof question === "string" ? question : (question.label || question.title)}</div>
        <Icon name="chevron-right" size={14} style={{ color: "var(--ink-400)" }} />
      </button>
    ))}
  </div>
);

const GoalPlanner = ({ goals }) => (
  <div style={{ display: "grid", gap: 10 }}>
    {goals.map((goal, index) => (
      <div key={goal.title} style={{ display: "grid", gridTemplateColumns: "26px 1fr auto", gap: 10, alignItems: "start", padding: "10px 12px", borderRadius: 12, background: "var(--ink-50)", border: "1px solid var(--ink-150)" }}>
        <div style={{ width: 26, height: 26, borderRadius: 999, background: `oklch(${86 - index * 8}% 0.12 ${60 + index * 80})`, color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700 }}>{index + 1}</div>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 2 }}>{goal.title}</div>
          <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{goal.body}</div>
        </div>
        <div style={{ fontSize: 11.5, color: "var(--accent-ink)" }}>{goal.time}</div>
      </div>
    ))}
  </div>
);

const MasteryCard = ({ concept, onAsk }) => {
  const band = scoreBand_(concept);
  const value = Math.max(38, Math.min(88, (concept.demonstratedCount || 0) * 14 + (concept.exposureCount || 0) * 7 + (concept.activeCount ? 8 : 0)));
  return (
    <Card padding={18}>
      <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
        <ProgressRing value={value} />
        <div style={{ fontSize: 18, fontWeight: 600 }}>{concept.title}</div>
        <span style={{ padding: "6px 12px", borderRadius: 999, background: `color-mix(in oklab, ${band.color} 14%, white)`, color: band.color, fontSize: 12, fontWeight: 700 }}>
          {band.label}
        </span>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", textAlign: "center", lineHeight: 1.55 }}>{concept.evidenceSummary}</div>
        <Button size="sm" variant="ghost" onClick={onAsk}>Ask how to strengthen this</Button>
      </div>
    </Card>
  );
};

const EvidenceTimeline = ({ items }) => (
  <div className="dt-studio-evidence-grid">
    {items.map((item, index) => (
      <Card key={`${item.label}-${index}`} padding={14}>
        <div className="mono" style={{ fontSize: 10.5, color: "var(--accent-ink)", marginBottom: 6 }}>{index === 0 ? "3 days ago" : `${index + 3} days ago`}</div>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{item.label}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{item.detail}</div>
      </Card>
    ))}
  </div>
);

const PromptCard = ({ title, active, onClick }) => (
  <button
    onClick={onClick}
    style={{
      border: active ? "1px solid color-mix(in oklab, var(--accent) 30%, white)" : "1px solid var(--ink-150)",
      borderRadius: 18,
      background: active ? "var(--accent-soft)" : "var(--ink-0)",
      padding: "18px 16px",
      textAlign: "left",
      cursor: "pointer",
      minHeight: 128,
    }}
  >
    <div style={{ width: 42, height: 42, borderRadius: 999, background: active ? "rgba(130,96,250,0.14)" : "var(--ink-100)", color: active ? "var(--accent-ink)" : "var(--ink-600)", display: "grid", placeItems: "center", marginBottom: 12 }}>
      <Icon name="sparkles" size={18} />
    </div>
    <div style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.25 }}>{title}</div>
  </button>
);

const ReflectionCard = ({ job, onClick }) => {
  const reflection = window.normalizeStudentReflection ? window.normalizeStudentReflection(job.studentReflection) : (job.studentReflection || {});
  const text = reflection.whatChanged || reflection.conceptLearned || reflection.whyItMatters || reflection.nextTimeCheck || "Reflection saved for this job.";
  const tags = [reflection.conceptLearned, ...(reflection.vocabTerms || [])].filter(Boolean).slice(0, 3);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "120px 1fr auto", gap: 16, alignItems: "center", padding: "14px 0", borderTop: "1px solid var(--ink-100)" }}>
      <ReflectionThumb job={job} />
      <div>
        <div style={{ fontSize: 18, fontWeight: 600 }}>{job.title}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-500)", marginBottom: 8 }}>{job.studentReflection?.updated_at ? "Today" : "Yesterday"}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 10 }}>{text}</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {tags.map((tag) => (
            <span key={tag} style={{ fontSize: 11, padding: "4px 8px", borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent-ink)" }}>{tag}</span>
          ))}
        </div>
      </div>
      <Button size="sm" variant="ghost" onClick={onClick}>Revisit</Button>
    </div>
  );
};

const GrowthRow = ({ row }) => (
  <div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 4 }}>
      <div style={{ fontSize: 13.5, fontWeight: 600 }}>{row.label}</div>
      <div style={{ fontSize: 11.5, color: "oklch(46% 0.09 155)" }}>▲ {row.value}%</div>
    </div>
    <ProgressBar value={row.value * 4} />
  </div>
);

const SupportCard = ({ title, body, icon, tone, actionLabel, onAction }) => {
  const accent = {
    violet: "var(--accent)",
    blue: "oklch(66% 0.15 245)",
    green: "oklch(66% 0.14 155)",
    orange: "oklch(72% 0.18 55)",
  }[tone] || "var(--accent)";
  return (
    <Card padding={18}>
      <div style={{ width: 46, height: 46, borderRadius: 999, background: `color-mix(in oklab, ${accent} 14%, white)`, color: accent, display: "grid", placeItems: "center", marginBottom: 12 }}>
        <Icon name={icon} size={20} />
      </div>
      <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55, marginBottom: 14 }}>{body}</div>
      <Button size="sm" variant="ghost" onClick={onAction}>{actionLabel}</Button>
    </Card>
  );
};

const FaqRow = ({ faq, open, onToggle, onAsk }) => (
  <div style={{ border: "1px solid var(--ink-150)", borderRadius: 14, overflow: "hidden" }}>
    <button
      onClick={onToggle}
      style={{
        width: "100%",
        background: "var(--ink-0)",
        border: "none",
        display: "grid",
        gridTemplateColumns: "18px 1fr 16px",
        gap: 12,
        alignItems: "center",
        textAlign: "left",
        padding: "14px 16px",
        cursor: "pointer",
      }}
    >
      <Icon name="info" size={16} style={{ color: "oklch(68% 0.16 45)" }} />
      <div style={{ fontSize: 15, fontWeight: 600 }}>{faq.question}</div>
      <Icon name={open ? "chevron-down" : "chevron-right"} size={14} style={{ color: "var(--ink-400)" }} />
    </button>
    {open && (
      <div style={{ padding: "0 16px 14px 46px", fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.6 }}>
        <div style={{ marginBottom: onAsk ? 10 : 0 }}>{faq.answer}</div>
        {onAsk ? (
          <Button size="sm" variant="ghost" onClick={onAsk}>
            Ask Coach
          </Button>
        ) : null}
      </div>
    )}
  </div>
);

const ResourceCard = ({ title, body, icon, onClick }) => (
  <button
    onClick={onClick}
    style={{
      border: "1px solid var(--ink-150)",
      borderRadius: 18,
      background: "var(--ink-0)",
      padding: "16px",
      textAlign: "left",
      display: "grid",
      gridTemplateColumns: "48px 1fr auto",
      gap: 12,
      alignItems: "center",
      cursor: "pointer",
    }}
  >
    <div style={{ width: 48, height: 48, borderRadius: 16, background: "oklch(98% 0.05 45)", color: "oklch(65% 0.18 45)", display: "grid", placeItems: "center" }}>
      <Icon name={icon} size={22} />
    </div>
    <div>
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{body}</div>
    </div>
    <Icon name="chevron-right" size={16} style={{ color: "var(--ink-400)" }} />
  </button>
);

const ChecklistStatusList = ({ items }) => (
  <div style={{ display: "grid", gap: 10 }}>
    {items.map(([label, ok]) => (
      <div key={label} style={{ display: "grid", gridTemplateColumns: "18px 1fr 18px", gap: 10, alignItems: "center" }}>
        <Icon name="check" size={14} style={{ color: ok ? "var(--s-completed)" : "oklch(66% 0.16 45)" }} />
        <div style={{ fontSize: 12.5 }}>{label}</div>
        <Icon name={ok ? "check" : "warn"} size={14} style={{ color: ok ? "var(--s-completed)" : "oklch(66% 0.16 45)" }} />
      </div>
    ))}
  </div>
);

const SupportTicketRow = ({ title, meta, time, onClick }) => {
  const hasAction = Boolean(onClick);
  const content = (
    <>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{time}</div>
      </div>
      <div style={{ fontSize: 12, color: "var(--ink-500)", marginTop: 4 }}>{meta}</div>
    </>
  );
  if (!onClick) return <div style={{ padding: "10px 0", borderTop: "1px solid var(--ink-100)" }}>{content}</div>;
  return (
    <button
      onClick={onClick}
      style={{ width: "100%", padding: "10px 0", borderTop: "1px solid var(--ink-100)", background: "transparent", borderLeft: "none", borderRight: "none", borderBottom: "none", textAlign: "left", cursor: "pointer", display: "grid", gridTemplateColumns: "1fr 14px", gap: 10, alignItems: "start" }}
    >
      <div>{content}</div>
      {hasAction ? <Icon name="chevron-right" size={14} style={{ color: "var(--ink-400)", marginTop: 2 }} /> : null}
    </button>
  );
};

const ProgressBar = ({ value }) => (
  <div style={{ height: 8, borderRadius: 999, background: "var(--ink-100)", overflow: "hidden" }}>
    <div style={{ width: `${Math.max(6, Math.min(100, value))}%`, height: "100%", background: "linear-gradient(90deg, rgba(130,96,250,1), rgba(92,128,214,1))" }} />
  </div>
);

const StudioProcessStrip = () => (
  <Card padding={18} style={{ marginTop: 24, overflow: "hidden", background: "linear-gradient(90deg, rgba(255,247,239,1), rgba(244,244,255,1))", borderRadius: 24 }}>
    <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 16, alignItems: "center" }}>
      <div>
        <div className="small-caps" style={{ marginBottom: 8, color: "oklch(66% 0.15 40)" }}>DT in action</div>
        <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.2 }}>From idea to finished product</div>
      </div>
      <div className="dt-studio-process-strip">
        {STUDIO_PROCESS_STRIP.map((step, index) => (
          <div key={step.label} style={{ display: "grid", gridTemplateColumns: "42px 1fr", gap: 10, alignItems: "center" }}>
            <div style={{ width: 42, height: 42, borderRadius: 16, background: `color-mix(in oklab, ${step.accent} 12%, white)`, color: step.accent, display: "grid", placeItems: "center" }}>
              <Icon name={index === 0 ? "sparkles" : index === 1 ? "grid" : index === 2 ? "settings" : index === 3 ? "laser" : index === 4 ? "search" : index === 5 ? "history" : "send"} size={18} />
            </div>
            <div>
              <div className="small-caps" style={{ marginBottom: 3 }}>{step.label}</div>
              <div style={{ fontSize: 12, color: "var(--ink-600)" }}>{step.body}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </Card>
);

const HeroFabricationScene = ({ compact, assetKey = "heroLaserCutting", alt = "DT fabrication workspace hero", objectPosition = "center center" }) => {
  const src = studentAssetSrc_(assetKey);
  const isStudentHomeHero = assetKey === "heroHomeLearningStudio";
  const heroMinHeight = "clamp(210px, 20vw, 315px)";

  return (
    <div className="rl-image-frame rl-image--hero-contain" style={{ minHeight: heroMinHeight, height: "100%", background: isStudentHomeHero ? "#fff" : "linear-gradient(135deg, rgba(234,240,255,1), rgba(255,241,232,0.98))", position: "relative", overflow: "hidden" }}>
      {src ? (
        <ZoomableImage
          src={src}
          alt={alt}
          caption={`${alt}. The visible page copy contains the required ReadyLoop instructions and safety boundaries.`}
          className="rl-zoomable-image--absolute rl-zoomable-image--fill"
          imageClassName="rl-image--hero-contain"
          imageStyle={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition,
            display: "block",
            padding: isStudentHomeHero ? 0 : 10,
            boxSizing: "border-box",
          }}
        />
      ) : (
        <>
          <div style={{ position: "absolute", right: compact ? 116 : 168, top: compact ? 14 : 20, width: compact ? 36 : 42, height: compact ? 24 : 30, borderRadius: 12, background: "rgba(255,255,255,0.72)", border: "1px solid rgba(130,96,250,0.18)" }} />
          <div style={{ position: "absolute", right: compact ? 152 : 218, top: compact ? 46 : 56, width: compact ? 30 : 34, height: compact ? 20 : 24, borderRadius: 12, background: "rgba(255,255,255,0.72)", border: "1px solid rgba(130,96,250,0.18)" }} />
          <div style={{ position: "absolute", left: "16%", top: compact ? 30 : 48, width: compact ? 102 : 126, height: compact ? 76 : 94, borderRadius: 12, background: "#20242b", boxShadow: "0 20px 44px rgba(20,24,30,0.18)" }} />
          <div style={{ position: "absolute", left: "18.5%", top: compact ? 42 : 62, width: compact ? 74 : 90, height: compact ? 50 : 58, borderRadius: 8, background: "linear-gradient(135deg, rgba(84,88,101,1), rgba(151,157,176,1))" }} />
          <div style={{ position: "absolute", left: "22.5%", top: compact ? 56 : 80, width: compact ? 26 : 32, height: compact ? 20 : 24, borderRadius: 6, border: "2px solid rgba(255,255,255,0.72)" }} />
        </>
      )}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(255,255,255,0.02), rgba(255,255,255,0.18))", pointerEvents: "none" }} />
    </div>
  );
};

const RobotMini = ({ compact, mood = "wave", size }) => {
  const src = studentAssetSrc_(
    mood === "think"
      ? "coachRobotThink"
      : mood === "pointing"
        ? "coachRobotPointing"
        : "coachRobotWave"
  );
  const robotSize = size || (compact ? 124 : 136);
  const fallbackSize = Math.max(48, Math.round(robotSize * 0.58));

  return (
    <div style={{ display: "grid", placeItems: "center", padding: compact ? 0 : "6px 0 0" }}>
      {src ? (
        <img
          className="rl-image--coach-badge"
          src={src}
          alt={mood === "think" ? "Thinking studio coach robot" : mood === "pointing" ? "Pointing studio coach robot" : "Waving studio coach robot"}
          style={{
            width: robotSize,
            height: robotSize,
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 12px 24px rgba(20,24,30,0.12))",
          }}
        />
      ) : (
        <div style={{ width: fallbackSize, height: fallbackSize, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,1), rgba(225,229,244,1))", boxShadow: "0 12px 30px rgba(20,24,30,0.08)", position: "relative" }}>
          <div style={{ position: "absolute", left: Math.round(fallbackSize * 0.28), top: Math.round(fallbackSize * 0.34), width: Math.round(fallbackSize * 0.45), height: Math.round(fallbackSize * 0.29), borderRadius: 999, background: "#222831" }} />
          <div style={{ position: "absolute", left: Math.round(fallbackSize * 0.38), top: Math.round(fallbackSize * 0.42), width: Math.max(5, Math.round(fallbackSize * 0.09)), height: Math.max(5, Math.round(fallbackSize * 0.09)), borderRadius: "50%", background: "#55d0ff" }} />
          <div style={{ position: "absolute", left: Math.round(fallbackSize * 0.6), top: Math.round(fallbackSize * 0.42), width: Math.max(5, Math.round(fallbackSize * 0.09)), height: Math.max(5, Math.round(fallbackSize * 0.09)), borderRadius: "50%", background: "#55d0ff" }} />
        </div>
      )}
    </div>
  );
};

function studentAssetKeyForPathway_(pathway) {
  const value = `${pathway?.title || ""} ${pathway?.body || ""}`.toLowerCase();
  if (/laser|cut|engrave|kerf/.test(value)) return "pathwayLaserEssentialsV2";
  if (/3d|print|stl|mesh|support/.test(value)) return "pathway3dPrintEssentialsV2";
  if (/cad|cam/.test(value)) return "pathwayCadCamLogicV3";
  if (/foundation|communicated|sized|prepared|technical|drawing/.test(value)) return "pathwayDtFoundationsV2";
  return "pathwayTechnicalDrawing";
}

const PathwayArt = ({ icon, pathway }) => {
  const key = studentAssetKeyForPathway_(pathway) || (icon === "laser"
    ? "pathwayLaserCutBasics"
    : icon === "printer"
      ? "pathway3dPrintBasics"
      : "pathwayTechnicalDrawing");
  const alt = icon === "laser"
    ? "Laser cutting pathway visual"
    : icon === "printer"
      ? "3D printing pathway visual"
      : "Technical drawing pathway visual";
  const src = studentAssetSrc_(key);

  return (
    <div className="rl-image-frame rl-image--lesson-thumb dt-studio-thumb-frame" style={{ height: 174, borderRadius: 18, background: "linear-gradient(135deg, rgba(245,247,250,1), rgba(255,255,255,1))", border: "1px solid var(--ink-150)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      {src ? (
        <img className="rl-image--card-close dt-studio-thumb-image" src={src} alt={alt} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", padding: 6, boxSizing: "border-box" }} />
      ) : (
        <Icon name={icon} size={42} style={{ color: "var(--accent-ink)" }} />
      )}
    </div>
  );
};

const ConceptMiniArt = ({ title }) => {
  const src = studentAssetSrc_(studentAssetKeyForConcept_(title));

  return (
    <div className="rl-image-frame rl-image--lesson-thumb dt-studio-thumb-frame" style={{ height: 174, borderRadius: 16, background: "linear-gradient(135deg, rgba(245,247,250,1), rgba(255,255,255,1))", border: "1px solid var(--ink-150)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      {src ? (
        <img className="rl-image--card-close dt-studio-thumb-image" src={src} alt={`${title} visual`} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", padding: 6, boxSizing: "border-box" }} />
      ) : (
        <Icon name={/vector|line/i.test(title) ? "ruler" : /support|print|stl/i.test(title) ? "printer" : /drawing|view/i.test(title) ? "grid" : /cad|cam/i.test(title) ? "book" : "sparkles"} size={28} style={{ color: "var(--accent-ink)" }} />
      )}
    </div>
  );
};

const ConceptFeatureVisual = ({ title }) => {
  const key = studentAssetKeyForConcept_(title);
  const src = studentAssetSrc_(key);
  const alt = `${title} concept visual`;

  return (
    <div className="rl-image-frame rl-image--lesson-thumb" style={{ borderRadius: 18, overflow: "hidden", border: "1px solid var(--ink-150)", background: "linear-gradient(135deg, rgba(245,247,250,1), rgba(255,255,255,1))", minHeight: 184 }}>
      {src ? (
        <ZoomableImage
          src={src}
          alt={alt}
          caption={`${title} concept visual. The concept explanation beside this image is the readable source of instruction.`}
          className="rl-zoomable-image--fill"
          imageClassName="rl-image--card-close"
          imageStyle={{ width: "100%", height: "100%", objectFit: "contain", display: "block", padding: 6, boxSizing: "border-box" }}
        />
      ) : (
        <CadCamMiniVisual />
      )}
    </div>
  );
};

const IssueStudyVisual = ({ issue, height = 152 }) => {
  const key = studentAssetKeyForIssue_(issue);
  const src = studentAssetSrc_(key);
  if (!src) return null;
  const alt = `${issue?.title || issue?.term || "Issue"} teaching visual`;
  return (
    <div className="rl-image-frame rl-image--issue-preview" style={{ height, borderRadius: 18, overflow: "hidden", border: "1px solid var(--ink-150)", background: "linear-gradient(135deg, rgba(245,247,250,1), rgba(255,255,255,1))" }}>
      <ZoomableImage
        src={src}
        alt={alt}
        caption={`${alt}. The issue title, explanation, and next action remain visible as HTML text outside the image.`}
        className="rl-zoomable-image--fill"
        imageClassName="rl-image--card-close"
        imageStyle={{ width: "100%", height: "100%", objectFit: "contain", padding: 6, boxSizing: "border-box", display: "block" }}
      />
    </div>
  );
};

const MistakeArt = ({ mistake }) => {
  const src = studentAssetSrc_(studentAssetKeyForMistake_(mistake));
  const alt = `${mistake?.title || "Common fabrication mistake"} teaching visual`;
  return (
    <div style={{ height: 92, borderRadius: 16, background: "linear-gradient(135deg, rgba(122,77,42,0.18), rgba(255,239,226,1))", border: "1px solid oklch(92% 0.06 35)", overflow: "hidden" }}>
      {src ? <img className="rl-image--card-close" src={src} alt={alt} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4, boxSizing: "border-box", display: "block" }} /> : null}
    </div>
  );
};

const CadCamMiniVisual = ({ simple }) => {
  const src = studentAssetSrc_("conceptCadToCam");

  return (
    <div style={{ borderRadius: 18, overflow: "hidden", border: "1px solid var(--ink-150)", background: "linear-gradient(135deg, rgba(245,247,250,1), rgba(255,255,255,1))", minHeight: simple ? 120 : 180 }}>
      {src ? (
        <img className="rl-image--card-close" src={src} alt="CAD to CAM concept visual" style={{ width: "100%", height: "100%", objectFit: "contain", padding: simple ? 4 : 8, boxSizing: "border-box", display: "block" }} />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 38px 1fr", gap: 8, alignItems: "center", height: "100%", padding: simple ? 8 : 12 }}>
          <div style={{ padding: simple ? 8 : 12, borderRadius: 14, background: "linear-gradient(135deg, rgba(245,247,250,1), rgba(255,255,255,1))", border: "1px solid var(--ink-150)", textAlign: "center" }}>
            <div className="small-caps" style={{ marginBottom: 4, color: "oklch(60% 0.15 245)" }}>CAD</div>
            <Icon name="grid" size={simple ? 22 : 28} style={{ color: "oklch(60% 0.15 245)" }} />
          </div>
          <div style={{ textAlign: "center", fontSize: 13, fontWeight: 700, color: "var(--ink-500)" }}>VS</div>
          <div style={{ padding: simple ? 8 : 12, borderRadius: 14, background: "linear-gradient(135deg, rgba(255,247,239,1), rgba(255,255,255,1))", border: "1px solid var(--ink-150)", textAlign: "center" }}>
            <div className="small-caps" style={{ marginBottom: 4, color: "oklch(52% 0.12 145)" }}>CAM</div>
            <Icon name="settings" size={simple ? 22 : 28} style={{ color: "oklch(52% 0.12 145)" }} />
          </div>
        </div>
      )}
    </div>
  );
};

const LaserPreviewIllustration = () => (
  <svg viewBox="0 0 420 320" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <circle cx="210" cy="156" r="112" fill="rgba(255,228,205,0.55)" stroke="rgba(201,119,42,0.62)" strokeWidth="4" />
    <path d="M210 110c-18 10-28 26-28 44v50M210 110c18 10 28 26 28 44v50M210 136c-28-22-58-34-92-32M210 136c28-22 58-34 92-32" fill="none" stroke="rgba(176,83,36,0.8)" strokeWidth="4" strokeLinecap="round" />
    <path d="M210 160c-46 0-82 38-82 86M210 160c46 0 82 38 82 86" fill="none" stroke="rgba(176,83,36,0.8)" strokeWidth="4" strokeLinecap="round" />
    <path d="M114 96c24 18 50 34 96 40M306 96c-24 18-50 34-96 40" fill="none" stroke="rgba(176,83,36,0.72)" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

const PrintPreviewIllustration = () => (
  <svg viewBox="0 0 420 320" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <path d="M138 192l74-42 74 42-74 42-74-42z" fill="rgba(134,120,255,0.34)" stroke="rgba(92,128,214,0.72)" strokeWidth="4" />
    <path d="M138 192V118l74-42 74 42v74" fill="none" stroke="rgba(92,128,214,0.72)" strokeWidth="4" />
    <path d="M212 76v74" stroke="rgba(92,128,214,0.72)" strokeWidth="4" />
    <path d="M172 214c20-18 46-28 78-30" fill="none" stroke="rgba(255,170,55,0.8)" strokeWidth="4" strokeDasharray="7 8" />
    <circle cx="296" cy="94" r="22" fill="rgba(255,216,156,0.4)" stroke="rgba(255,170,55,0.72)" strokeWidth="4" />
  </svg>
);

const LegendDot = ({ color, label }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
    <span style={{ width: 16, height: 3, borderRadius: 999, background: color }} />
    {label}
  </span>
);

const JobThumbnail = ({ machine, title }) => {
  const src = studentAssetSrc_(studentAssetKeyForMachine_(machine, title));
  return (
    <div style={{ width: 130, height: 104, borderRadius: 18, background: machine.kind === "3D printer" ? "linear-gradient(135deg, rgba(120,100,255,0.15), rgba(238,242,255,1))" : "linear-gradient(135deg, rgba(160,93,33,0.18), rgba(255,238,223,1))", border: "1px solid var(--ink-150)", display: "grid", placeItems: "center", overflow: "hidden" }}>
      {src ? (
        <img className="rl-image--card-close" src={src} alt={`${title || "Submission"} thumbnail`} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4, boxSizing: "border-box", display: "block" }} />
      ) : (
        <Icon name={machine.kind === "3D printer" ? "printer" : "laser"} size={40} style={{ color: machine.kind === "3D printer" ? "oklch(60% 0.15 245)" : "oklch(66% 0.16 40)" }} />
      )}
    </div>
  );
};

const ModeCard = ({ title, active, icon, onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: "grid",
      gridTemplateColumns: "28px 1fr",
      gap: 12,
      alignItems: "center",
      border: active ? "1px solid var(--accent)" : "1px solid var(--ink-150)",
      borderRadius: 18,
      background: active ? "var(--accent-soft)" : "var(--ink-0)",
      color: active ? "var(--accent-ink)" : "var(--ink-700)",
      padding: "16px 18px",
      cursor: "pointer",
      textAlign: "left",
      fontSize: 16,
      fontWeight: 600,
    }}
  >
    <Icon name={icon} size={22} />
    {title}
  </button>
);

const ConceptTile = ({ concept, onClick, active }) => (
  <button
    onClick={onClick}
    aria-label={`${active ? "View Details" : "Learn Details"}: ${concept.title}`}
    style={{
      border: active ? "1px solid color-mix(in oklab, var(--accent) 24%, white)" : "1px solid var(--ink-150)",
      borderRadius: 18,
      background: active ? "linear-gradient(180deg, color-mix(in oklab, var(--accent) 8%, white), rgba(255,255,255,1))" : "var(--ink-0)",
      padding: "18px",
      textAlign: "left",
      cursor: "pointer",
      minHeight: 208,
      display: "grid",
      alignContent: "space-between",
      gap: 12,
      boxShadow: active ? "0 12px 24px rgba(88,73,228,0.08)" : "none",
    }}
  >
    <ConceptMiniArt title={concept.title} />
    <div>
      <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 6 }}>{concept.title}</div>
      <div style={{ fontSize: 12.5, color: "var(--ink-600)", lineHeight: 1.55 }}>{concept.definition}</div>
      <div style={{ fontSize: 12.5, color: "var(--accent-ink)", fontWeight: 600, marginTop: 10 }}>
        {active ? "View Details" : "Learn Details"}
      </div>
    </div>
  </button>
);

const ReflectionThumb = ({ job }) => {
  const src = studentAssetSrc_(studentAssetKeyForMachine_(job?.machine || job?.machine_kind || "", job?.title));
  return (
    <div style={{ width: 110, height: 80, borderRadius: 16, background: "linear-gradient(135deg, rgba(173,134,90,0.24), rgba(255,239,220,1))", border: "1px solid var(--ink-150)", overflow: "hidden" }}>
      {src ? <img className="rl-image--card-close" src={src} alt={`${job?.title || "Reflection project"} thumbnail`} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4, boxSizing: "border-box", display: "block" }} /> : null}
    </div>
  );
};

window.StudentStudio = StudentStudio;
