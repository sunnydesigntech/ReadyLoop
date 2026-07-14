# Learning-First Architecture

## Core Product Model

The system should be organised around a simple truth:

`attempt -> feedback -> concept clarification -> revision -> reflection -> stronger attempt`

The workshop is the authentic environment. The learning loop is the product.

## Primary Student Information Architecture

### 1. Learning Hub

Purpose: first-stop student landing.

What it should do:

- show the student's next concept to learn
- explain why current rules matter
- surface active revision work
- offer guided entry into Ask
- keep submission available, but secondary

Key content blocks:

- current learning focus
- concept cards
- active coaching items
- progress snapshot
- entry points into submission and feedback clinic

### 2. Submission Studio

Purpose: turn form-filling into guided preparation.

What it should do:

- explain constraints inline
- show why each rule exists
- make the path from design intent to fabrication readiness explicit
- frame submission as a feedback trigger, not a handoff into a black box

### 3. Feedback Clinic

Purpose: convert returned jobs into structured self-study.

What it should do:

- name the concepts in play
- show the human diagnosis and the plain-language explanation side by side
- provide fix checklist steps
- let students ask contextual follow-up questions
- reinforce that revision is a design skill

### 4. Build Status

Purpose: keep operational visibility, but attach learning value.

What it should do:

- explain the current workflow state
- suggest what the student can study or reflect on while waiting
- connect queue movement to readiness and manufacturing judgement

### 5. Ask Learning Guide

Purpose: bounded, contextual study support.

What it should do:

- answer rule, file-prep, revision, and process questions
- use the student's own history and current job as context
- refuse off-topic and decisional requests
- clearly preserve human authority

## Teacher Architecture

Teacher screens should move from “class queue overview” toward “class learning pulse.”

Teacher-facing blocks:

- students stuck in revision
- concept hotspots by class
- repeated issue-code clusters
- fast intervention opportunities
- evidence that workshop friction is being turned into learning

## Technician Architecture

The technician surface should remain operationally strong, but its pedagogical role should stay explicit.

Technician-facing responsibilities:

- select structured issue codes
- place preview annotations
- add minimal human note when needed
- confirm or override AI-drafted language
- preserve precise diagnosis while improving student legibility

## Admin Architecture

Admin should remain an operations surface, but the medium-term architecture should support:

- issue taxonomy maintenance
- curriculum tag maintenance
- AI prompt version visibility
- learning analytics visibility
- provisioning integrity for student scoping and teacher views

## Concept Model

The missing architectural layer is a visible concept model.

Each issue code should map to one or more reusable learning topics such as:

- vector file hygiene
- laser tolerance and kerf
- print-readiness and mesh integrity
- scale and dimension communication
- workshop communication standards
- special-request judgement and pathway choice

Each learning topic should support:

- student-friendly title
- why it matters in fabrication
- related issue codes
- suggested Ask prompts
- year-level relevance
- optional IB DT tags in later phases

## Progress Model

The current product tracks workflow state well. The learning-first product should also track conceptual progress.

Recommended progress layers:

- workflow progress: submitted, needs fix, approved, in queue, in production, completed
- coaching progress: checklist completion within a revision loop
- concept progress: topics encountered and revisited across attempts
- reflection progress: optional notes or evidence in later phases

Phase 1 only needs lightweight concept visibility.

Phase 2 can add persistent concept transcripts.

## Data and Context Requirements

The following data is already present or nearly present:

- job state
- issue codes
- year level
- machine and material
- reviewer note
- issue concept labels through `learnLink`

The following contextual data should be made explicit in the Ask flow:

- recent job history summary
- current job summary
- issue list for the active job

## UX Rules

1. Student pages should always answer “what should I learn next?”
2. AI surfaces should always answer “what can I understand more clearly?”
3. Workflow pages should always answer “what does this mean for my learning?”
4. Teacher pages should always answer “what should I reteach?”
5. Technician pages should always answer “how do I preserve precision while improving student clarity?”

## Recommended Phase Sequence

### Phase 1

- learning-first reframing of student IA
- contextual Ask support
- stronger concept visibility on home, status, and feedback screens

### Phase 2

- dedicated concept library
- teacher concept analytics
- IB DT tagging layer

### Phase 3

- reflection transcript
- evidence exports
- deeper personalisation and cross-term learning analytics

## Architecture Summary

The platform should not become less operationally real. It should become more educationally explicit. The right architecture keeps the authentic workshop workflow intact while re-ordering the interface around concept understanding, guided revision, and visible progress in DT judgement.