# ReadyLoop AI Context Model

Public URL: https://script.google.com/macros/s/AKfycbyknwp9iFZtzHm2m59HOsAKeHKqXs6Nu7hTeznpNlmhTnoMz8oWl1JwMBveK_uq0qFm4g/exec  
Apps Script deployment: @155  
Latest local tests: 352 passed, 0 failed

## Safe Context Fields

Ask Coach receives only safe structured context:
- current role
- current page
- learning loop step
- data mode
- current/recommended concept focus
- confidence/readiness signal
- completed lesson/reflection counts
- session-safe study progress counts, such as lessons opened and quiz attempts
- latest submission status
- visible issue codes
- machine/material labels
- role-specific operational summary

## Public Demo Privacy

Public demo context does not include private real student data. Emails are not passed into the coach context for public demo guidance.

## What AI Can Know

The coach can use visible workflow signals, concept cards, issue codes, status, and reflection summaries.

## What AI Cannot Know

The coach cannot claim to inspect the actual fabrication file contents unless a safe file-analysis feature is explicitly implemented. It cannot make final workflow decisions.

## Hardening Update

The context model now includes session-only Study Studio progress in `PUBLIC_DEMO`: opened lesson count, quiz attempt count, quiz correct count, and last opened concept id. These values are safe learning signals only. They are not grades, identity records, or proof of mastery.
## @157 Admin Preflight Context

Ask Coach may receive safe operational context such as mode, Sheet/Drive/Gmail health, audit status, role summary, and public-demo boundary. It must not receive private public-demo emails or hidden file contents.

When asked about school-internal readiness, the coach should describe missing config, staff UAT, and mode boundaries honestly. It must not imply that `SCHOOL_INTERNAL` is active unless the context says it is.
