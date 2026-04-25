# Phase 4 — Mastery Robustness

The goal of Phase 4 is not to make mastery sound more confident. The goal is to make it more interpretable and more defensible.

## Changes

- Added explicit mastery-band labels alongside the older status labels.
- Added concept evidence summaries so each card explains what the signal is based on.
- Added concept timeline cues:
  - first seen
  - latest signal
  - latest applied
- Added repeated-struggle detection when the same concept remains active across multiple signals.

## Why this is stronger

The older Phase 3 mastery cards were already evidence-based, but they still read like compact summaries.

The stronger Phase 4 model makes it easier to explain:

- why a concept is considered active
- why a concept is considered more secure
- what evidence is missing
- how reflection changes the strength of the signal

## Guardrails

- `Secure` does not mean mastery in an assessment sense.
- `Revisit` does not mean failure.
- all labels describe observable workflow evidence only.
