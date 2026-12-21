# EXPLORE MW Operating Model

**Version:** 1.0  
**Operating model:** AI-powered factory with human approval

## 1. Roles

### Founder / Product Owner
Owns product vision, priorities, commercial decisions, brand direction and final approvals. Approves requirements, major design decisions, architecture changes and production releases.

### AI Factory Orchestrator
Breaks approved outcomes into tasks, selects the appropriate AI tool, maintains context, checks dependencies, requests reviews and consolidates deliverables. It does not override the Product Owner.

### Department agents
Specialised AI roles support research, product management, design, engineering, content, QA, operations and growth. Agents work only within approved scope and must report evidence.

### Human reviewers
Review outputs that affect product direction, public information, user data, security, commercial relationships or production systems.

## 2. Task lifecycle

Every task moves through:

**Backlog → Ready → In Progress → Review → Approved → Done**

Additional states:
- **Blocked:** waiting for information, dependency or decision.
- **Changes requested:** review found issues.
- **Rejected:** task or proposal is not proceeding.
- **Released:** approved change is live in production.

Do not mark work Done merely because code or a document was generated.

## 3. Standard task brief

### Task
Short, outcome-based title.

### User problem
Who has the problem and what is difficult today?

### Desired outcome
What should become possible or easier?

### Scope
What is included?

### Non-goals
What must not be changed or built?

### Inputs and sources
Relevant documents, links, designs, data and prior decisions.

### Constraints
Approved stack, budget, security, accessibility, performance and content rules.

### Acceptance criteria
Observable conditions that prove completion.

### Deliverables
Files, prototypes, code, research or test evidence.

### Permissions
Read-only, propose-only or approved write scope.

### Approval required
Name the gate and decision-maker.

### Completion report
Summary, changed files, tests run, evidence, limitations and next steps.

## 4. Approval matrix

| Work type | AI may prepare | Human approval required |
|---|---|---|
| Desk research | Yes | Validate conclusions before product decisions |
| Draft documentation | Yes | Approve foundational policy and scope |
| Figma concepts | Yes | Approve selected direction |
| Prototype code | Yes | Review before adoption |
| Production code | Within assigned scope | Review and merge |
| Database migrations | Draft and test | Approve before production |
| Content drafts | Yes | Approve public or sensitive information |
| Business verification | Collect evidence and flag | Authorised human decision |
| Premium pricing | Analyse options | Product Owner |
| External agreements | Prepare drafts | Product Owner |
| Production deployment | Prepare release | Explicit release approval |

## 5. Pull request and change rules

- Prefer a focused branch for material code or documentation changes.
- Pull requests must describe purpose, scope, test evidence and risks.
- Do not merge changes that fail required checks.
- Do not bypass review for authentication, permissions, personal data, payments, migrations or security controls.
- Keep secrets out of commits and AI prompts.
- Use rollback instructions for production-impacting changes.

## 6. Review rhythm

Suggested cadence:
- Work session: review active tasks and blockers.
- Weekly product review: progress, user evidence, priorities and decisions.
- Stage-gate review: approve or return deliverables.
- Release review: inspect test evidence, known risks and rollback plan.
- Monthly operations review: costs, performance, content freshness and business outcomes.

These are operating recommendations, not calendar events until scheduled.

## 7. Escalation rules

Stop and request human direction when:
- Requirements conflict with approved documents.
- A task requires a new paid service or material cost.
- A tool requests access beyond approved scope.
- Personal data or sensitive information is involved.
- A public claim cannot be verified.
- A migration could affect existing data.
- A security weakness could expose users or the platform.
- A partner, supplier or regulator requires a commitment.
- The AI tool cannot verify the result.

## 8. Status reporting

Every substantial work update reports:
1. Objective.
2. Work completed.
3. Evidence and files changed.
4. Tests or checks performed.
5. Open issues and risks.
6. Decisions needed.
7. Recommended next task.

Never report a deployment, test, approval or integration as complete without evidence.
