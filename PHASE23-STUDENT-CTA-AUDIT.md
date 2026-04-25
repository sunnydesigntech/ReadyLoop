# Phase 23 Student CTA Audit

Phase 23 focused on a student-POV sweep of the active student shell in [lib/StudentStudio.jsx](/Users/wcchun/Documents/DT%20Fabrication%20Dashboard/lib/StudentStudio.jsx) and the guided upload flow in [lib/SubmissionForm.jsx](/Users/wcchun/Documents/DT%20Fabrication%20Dashboard/lib/SubmissionForm.jsx).

Legacy [lib/StudentHome.jsx](/Users/wcchun/Documents/DT%20Fabrication%20Dashboard/lib/StudentHome.jsx) was re-checked as fallback only. The live student route remains `StudentStudio`.

## CTA Inventory Highlights

| CTA text | Page / section | Previous state | Final implementation |
| --- | --- | --- | --- |
| `Learn more` | Study Studio common-mistake cards | Opened coach, but label read like a vague lesson stub | Label now matches behaviour and opens a structured concept mini-lesson |
| `Learn more about {issue}` | Revision Clinic issue tab | Opened coach with a weak issue prompt | Now opens `coachPromptForConceptLesson_` so the student gets a real concept lesson behind the issue |
| `Ask learning guide about this` | FAQ row (open state) | Did not exist | Added as a real follow-up CTA inside expanded FAQ answers |
| `Open guide` | Guided upload build-path card | Label previously said `Open path`, which felt wrong | Renamed to match the actual guided workflow destination |
| `Open concept card` / `Concept open below` | Concepts grid tiles | Only generic `Learn more` footer | Tile state now makes the destination explicit and shows when the concept is already active |
| `Learn more` | Coach recommendation cards | Previous label was `Play`, which did not match a lesson flow | Now opens a structured concept mini-lesson |
| `Teach me the term` | Pre-Submit issue panel / term chips | Opened coach, but destination prompt was inconsistent | Now uses shared concept-lesson prompts |
| `Ask upload guide` / `Open learning guide` / `Ask what this machine checks` | Guided upload flow | Already wired, but now aligned to richer structured prompts | Submission coach prompts now specify misunderstanding, why it matters, one DT term, one self-check, and one calm next move |
| FAQ rows | Help | Expanded answer only | Expanded answer plus structured Ask-learning-guide follow-up |

## Learn More Completion Rules Applied

Phase 23 used one of these patterns for every `Learn more`-style surface:

- Open a concept mini-lesson in the learning guide
- Open a misconception-aware retry flow
- Expand inline explanation with a follow-up guide CTA
- Route to the correct page when the action is navigation-first

## Active Surfaces Checked

The audit re-checked these student-facing surfaces:

- Home
- My Journey
- Study Studio
- Pre-Submit Check
- Submissions
- Revision Clinic
- Concepts
- My Progress
- Reflect
- Help
- Guided upload flow
- CardQuest demo modal
- Quick revision cards
- FAQ rows
- Support rows
- Question rows with chevrons
- Right-rail coach actions

## Outcome

Phase 23 did not find large numbers of truly dead buttons in the live student shell. The main problem was weaker semantic fit and generic coach destinations. Those have now been tightened so visible `Learn more` / `Ask` / `Teach me` / FAQ follow-up actions lead to richer, topic-correct content instead of thin prompts.
