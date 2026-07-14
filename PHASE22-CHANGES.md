Phase 22 changes summary

- Added 10 targeted image assets under `assets/student/`.
- Moved the 10 new source master files into `assets/phase22-generated/` after upload.
- Updated student image mapping helpers in `lib/StudentStudio.jsx`.
- Added `STUDENT_EXTERNAL_IMAGE_ASSETS` so the live app can load the new teaching visuals from public Drive URLs without bloating the Apps Script bundle.
- Replaced broad geometric stopgap usage with more specific concept visuals where available.
- Added issue-specific learning visuals to Pre-Submit Check and Revision Clinic.
- Updated reflection and revision thumbnails to dedicated assets.
- Updated coach guidance cards to use a pointing robot variant.
- Updated image audit documentation to mark Phase 22 replacements as complete and list the remaining filenames still missing.
- Added regression coverage for the new image asset wiring.
