# Responsible AI And Data Privacy

## AI Role

CardQuest AI supports learning. It explains DT terms, common misconceptions, file-preparation rules, revision next steps, and reflection prompts. It does not grade students, approve jobs, reject jobs, schedule machine time, or replace teachers or technicians.

## Human Oversight

Teachers and technicians remain responsible for real educational and fabrication decisions. Technician review actions are explicitly human-controlled. Teacher views show learning signals and follow-up priorities, not automated grades.

## Demo Data

The public demo uses seeded/sample data to show realistic workflows without exposing real student records. Admin and operational surfaces are framed as demo/read-only where appropriate. Privacy-sensitive fields are masked or handled safely in public/demo contexts.

## Bounded Coach Model

The system uses a bounded coach pattern: pre-authored concept guidance, deterministic demo scenarios, structured issue-to-concept mapping, and guarded Ask Coach responses. The coach can explain and suggest next steps, but it cannot mutate workflow state or make final decisions.

## Data Handling

Submission metadata and workflow state are designed around the existing Google Sheets / Apps Script operational seam. Uploaded file references remain part of the existing school workflow. Public demo use should avoid entering real sensitive student data.

## Limitations

The demo should not be presented as autonomous live fabrication inspection. Some file intelligence is simulated or deterministic for competition demonstration. The product is strongest as a learning and revision framework embedded in an existing platform, not as a fully independent AI agent.
