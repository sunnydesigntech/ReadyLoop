# Phase 17 Journey And Submit Flow

## Problem

The live student product still had a misleading interaction pattern:

- `My Journey` was not a real standalone student path.
- The primary submit CTA behaved like a shortcut to tracking instead of guided submission.

That weakened the learning-first story.

## Fix

### My Journey

`journey` now renders `JourneyPage`, which focuses on:

- the five-stage learning path
- current lesson
- revision goal
- quick challenge
- recent wins
- upcoming tasks

### Submit flow

The homepage `Submit a file` action now enters the actual guided upload experience instead of the submissions overview.

The submissions overview still exists, but it is now framed more clearly as:

- tracking
- state understanding
- learning from previous attempts

## Student impact

This improves the student mental model:

- `My Journey` is about growth
- `Submit` is about a guided upload decision
- `Submissions` is about reviewing attempts and outcomes

## Competition impact

This supports the core claim that submission is one stage inside a larger AI-supported DT learning journey, not the whole product.
