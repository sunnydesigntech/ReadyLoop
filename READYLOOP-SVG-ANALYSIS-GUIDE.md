# ReadyLoop SVG Analysis Guide

## What Is Actually Analysed

ReadyLoop analyses SVG text only when the content is available, for example pasted safe demo SVG or future school-approved content. A Drive link alone is not SVG analysis.

## Current Checks

- `LC_RASTER_IMAGE`: detects `<image>` tags that may represent raster content.
- `LC_TEXT_NOT_OUTLINED`: detects editable `<text>` tags.
- `LC_OPEN_PATHS_POSSIBLE`: detects paths that do not end in `Z/z`, plus line/polyline elements. This is heuristic.
- `LC_DUPLICATE_LINES_POSSIBLE`: detects duplicate path `d` strings.
- `LC_LINE_COLOUR_RULE`: detects absent, mixed, or unknown stroke-colour signals.
- `LC_MISSING_DIMENSIONS`: detects missing width/height/viewBox metadata.
- `LC_SCALE_UNCLEAR`: warns when SVG scale cannot be confidently verified.

## What Is Not Verified

- Exact kerf and tolerance.
- Material safety.
- Every possible open path or overlapping shape.
- Machine-specific cut settings.
- Whether the technician should approve or reject.

## Student Wording

Use "possible open path" for heuristic findings. Use "detected raster image" or "detected editable text" when tags are directly present. Always end with a human-review boundary.

## Technician Wording

SVG analysis is a triage aid. It can suggest issue codes and note wording, but the technician confirms the real file and makes the workflow decision.
