# Phase 31 Live Deployment QA

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec

Deployment tested: Apps Script version 124

## Method

The live Apps Script deployment was tested with browser automation. Because Apps Script wraps the app in a Google shell, checks targeted the app iframe named `userHtmlFrame`.

Local preview was used only for source debugging. Final interaction and layout claims were checked against the deployed public URL.

## Viewports Checked

Overview and Teacher were checked for document-level horizontal overflow and render stability at:

- 1024x768
- 1280x720
- 1366x768
- 1440x900
- 1512x982
- 1600x900
- 1920x1080

Result: no document-level horizontal overflow after the right-rail table fix.

## Live Role Smoke

Checked at 1366x768:

- Overview loads and shows competition visitor story.
- Teacher loads with the new Teaching Studio UI.
- Technician loads with queue/review controls.
- Admin loads with safeguards/operations framing.
- Ask Coach opens and answers the DT foundations prompt with a rich mini-lesson.

## Live Issue Found And Fixed

Issue:

At 1024x768, Teacher right-rail affected-student rows could keep a desktop table grid and create horizontal overflow.

Fix:

Added a medium-width CSS rule so right-rail table rows stack inside the rail:

`.dt-role-right-rail .dt-role-table-row { grid-template-columns: minmax(0, 1fr); }`

The fix was synced, pushed, deployed, and rechecked live.

## Public URL

The final public URL returned HTTP 200 after deployment.

## Remaining Gaps

No live demo blocker remains. A full real-data staff workflow pilot should be done separately under school permissions before production use beyond demo/sample data.
