# EXPLORE MW AI Toolchain

**Version:** 1.0  
**Policy:** AI-assisted, human-approved  
**Source of truth:** EXPLORE MW GitHub repository

## 1. Purpose

This document assigns clear responsibilities to AI tools used by the EXPLORE MW factory. Tools are collaborators, not independent sources of product authority. The repository and approved human decisions remain the source of truth.

## 2. Tool responsibilities

### ChatGPT
Use for product strategy, requirements analysis, research planning and synthesis, architecture discussions, task decomposition, orchestration, deliverable reviews and drafting prompts and acceptance criteria.

### Claude
Use for long-form documentation, codebase analysis, implementation tasks, refactoring within approved scope, test planning and code review.

### Kimi
Use for broad research and synthesis, comparing technical approaches, multi-step implementation planning and large-context reviews.

### Google AI Studio
Google AI Studio is an official part of the factory toolchain. Use it for Gemini model experimentation and controlled prototyping.

Approved uses:
1. **Gemini model playground:** compare model behaviour and test prompts for tourism discovery, travel-guide assistance, content classification and itinerary-support concepts.
2. **Prompt development:** refine system instructions, structured outputs and evaluation examples.
3. **Multimodal exploration:** test image understanding and other supported modalities for possible content workflows. Human review remains mandatory for public tourism information.
4. **Build mode prototypes:** rapidly explore UI ideas, user flows and isolated full-stack concepts.
5. **Maps-grounded experiments:** evaluate supported Google Maps grounding for research or prototypes without assuming it replaces the approved mapping stack.
6. **GitHub workflow:** import or sync repository code when useful, with strict branch and review discipline.

Official documentation:
- Build mode: https://ai.google.dev/gemini-api/docs/aistudio-build-mode
- Getting started: https://aistudio.google.com/docs/get-started
- Google AI Studio: https://aistudio.google.com/

### Google AI Studio architecture boundary

AI Studio Build mode can generate React frontends with a Node.js server-side runtime. This is useful for rapid experiments, but the approved EXPLORE MW product architecture is React with a Python/Django backend and PostgreSQL.

Therefore:
- Use Build mode for prototypes and experiments unless a separate architecture decision approves another use.
- Do not silently replace Django with Node.js.
- Do not merge generated application code directly into the production branch.
- Import or sync the existing repository only on an approved working branch.
- Review generated dependencies, data flows, authentication, API calls and secrets handling.
- Treat generated data as sample data until independently verified.
- Record any proposal to adopt a Google service or generated architecture in an architecture decision record.

Google documents GitHub import and two-way sync for AI Studio projects. Two-way sync must be used carefully: changes should be isolated and reviewed like any other code contribution.

### Tool selection guide

| Task | Preferred starting tool | Required review |
|---|---|---|
| Product requirements | ChatGPT | Product Owner |
| Competitor research | ChatGPT / Kimi | Source and date validation |
| Brand and UI exploration | Figma with AI assistance | Product Owner |
| Gemini prompt experiments | Google AI Studio | Evaluation against test cases |
| Rapid interface prototype | Google AI Studio Build mode | UX and engineering review |
| Django implementation | Claude or approved coding agent | Tests and code review |
| React implementation | Claude or approved coding agent | Tests and design review |
| Content drafts | ChatGPT / Gemini | Editorial review and fact-check |
| Image-content experiments | Google AI Studio | Rights and human review |
| QA test design | ChatGPT / Claude | Actual test execution |
| Release readiness | QA and human reviewers | Explicit release approval |

## 3. Shared context protocol

Before starting work, each AI tool receives:
- Relevant sections of the Factory Handbook.
- Current approved PRD or task brief.
- Relevant architecture and design decisions.
- Exact files or scope it may change.
- Required tests and acceptance criteria.
- Explicit exclusions and approval requirements.

Do not assume one AI tool knows what another tool decided. Pass decisions through repository documentation.

## 4. Prompt and output standards

Prompts should specify role and objective, product context, approved decisions, inputs and sources, scope and non-goals, required output format, constraints, acceptance criteria and evidence requirements.

AI outputs must separate verified facts, assumptions, recommendations and open questions.

## 5. Data and security rules

- Never paste production secrets, passwords, API keys or private credentials into prompts.
- Use synthetic or appropriately anonymised data for experiments.
- Review each tool's current data handling and account settings before uploading private project material.
- Keep API keys server-side and use secret management.
- Do not connect a tool to production unless the Product Owner explicitly approves access and scope.
- Do not use AI-generated tourism claims without source verification.
- Do not send traveller personal data to a model unless purpose, lawful basis, safeguards and approval are documented.

## 6. Evaluation before adoption

Evaluate prototypes and model-generated results for correctness, source grounding, consistency, usefulness, accessibility, security, privacy, cost, latency and failure behaviour.

For itinerary or destination recommendations, test whether the output invents travel times, prices, availability or unsafe claims. A fluent answer is not evidence of correctness.

## 7. Change control

Any change to the approved AI toolchain, production architecture, data access or recurring spend must be recorded in the decision log and approved by the Product Owner.
