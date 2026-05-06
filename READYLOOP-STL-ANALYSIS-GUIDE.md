# ReadyLoop STL Analysis Guide

## What Is Actually Analysed

ReadyLoop currently supports bounded ASCII STL metadata/content analysis when STL text is supplied. A filename or Drive link alone is only a metadata/reference check.

## Current Checks

- Detects likely ASCII STL content.
- Counts `facet normal` entries.
- Warns on very low triangle counts.
- Warns on very high triangle counts.
- Always states that manifold geometry is not verified.
- Always states that dimensions are not verified.
- Always states that support/orientation review remains manual.

## Issue Codes

- `PR_STL_UNSUPPORTED_OR_MISSING`
- `PR_LOW_TRIANGLE_COUNT_WARNING`
- `PR_HIGH_TRIANGLE_COUNT_WARNING`
- `PR_MANIFOLD_NOT_VERIFIED`
- `PR_DIMENSIONS_NOT_VERIFIED`
- `PR_SUPPORT_ORIENTATION_REVIEW`

## What Is Not Verified

- True manifold/watertight geometry.
- Wall thickness.
- Real dimensions.
- Support generation.
- Orientation quality.
- Slicer settings.
- Print safety or approval.

## Rollout Note

Binary STL parsing and richer mesh checks need a dedicated parser, test corpus, and school approval before use with real student files.
