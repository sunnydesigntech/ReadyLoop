# Phase 5 — Reflection Quality

## Goal

Move reflection from “saved or not saved” toward “how useful is this as learning evidence”.

## What changed

- `lib/data.jsx`
  - `reflectionEvidenceStats_()` now derives:
    - engagement labels
    - quality labels
    - quality summary
    - character and field-depth signals
- reflection quality is now classified into:
  - `No evidence`
  - `Quick note`
  - `Developing reflection`
  - `Meaningful reflection`
- `lib/StudentHome.jsx`
  - latest reflection card now surfaces quality labels and a clearer summary
- `lib/RoleViews.jsx`
  - teacher view now distinguishes meaningful evidence from quick notes
- `lib/Admin.jsx`
  - admin learning signal summary now reports meaningful vs generic reflection patterns

## Why this matters educationally

Reflection should help students:

- name what changed
- connect the change to a DT concept
- explain why it matters to the machine or workflow
- turn the lesson into a next-time habit

Without that distinction, reflection becomes a storage field instead of a learning instrument.

## Ethical AI angle

The system still does not grade reflection.

It only labels the quality of the written evidence so teachers and students can see whether the record is reusable as learning evidence.
