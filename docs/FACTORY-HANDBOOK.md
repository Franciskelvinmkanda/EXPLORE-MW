# EXPLORE MW Factory Handbook

**Version:** 1.0  
**Status:** Foundational operating document  
**Operating model:** AI-powered product factory with human approval

## 1. Purpose

This handbook defines how EXPLORE MW is researched, designed, built, tested, released and operated. It establishes a repeatable product-development factory rather than an informal sequence of AI coding sessions.

The factory exists to produce a trustworthy tourism discovery, travel-planning and experiences platform. It is not a mandate to maximise feature volume or AI-generated code.

## 2. Product charter

### Vision
Become a useful digital gateway for discovering and experiencing Malawi, with the potential to expand into a trusted African tourism ecosystem.

### Mission
Make tourism information easier to discover, improve the visibility of local tourism providers and simplify travel planning for domestic and international travellers.

### Approved founding decisions
1. Audience: domestic and international travellers, with equal attention.
2. Geographic ambition: Malawi first, Africa later.
3. Positioning: tourism discovery, planning and experiences.
4. Booking model: connect to existing booking providers and business enquiry channels.
5. Business model: free basic listings with optional paid premium features.
6. Content model: editorial and community contributions.
7. Geographic launch: nationwide information architecture, with priority destinations populated first.

### Product principles
- Solve a real traveller or tourism-business problem.
- Make the product easy to use; users should not have to think about how to use it.
- Prefer clear flows over feature-heavy interfaces.
- Mobile-first, low-bandwidth-aware and accessible.
- No fabricated destinations, providers, prices, ratings, reviews, opening hours or travel claims.
- Show source and last-updated information where appropriate.
- Distinguish estimates from confirmed prices.
- Distinguish verified status from paid premium status.
- Do not represent an outbound click or enquiry as a confirmed booking.
- Build only what is needed and remove features that do not solve a problem.

## 3. Factory governance

### Human authority
The Founder / Product Owner is the final decision-maker for product vision, positioning, scope, priorities, brand identity, major UX direction, architecture changes, new paid services, personal-data use, external partnerships, commercial commitments and production deployment.

AI tools may research, draft, generate, code, test and recommend. They must not claim human approval, make commercial commitments, publish sensitive content or release to production without the required approval.

### Decision classes

| Class | Examples | Approval |
|---|---|---|
| Routine | Documentation formatting, isolated test fixes, research summaries | AI may complete within approved task scope |
| Product | New features, changed user journeys, altered requirements | Product Owner |
| Technical | Database changes, authentication, architecture or dependency changes | Technical review and Product Owner for material impact |
| Commercial | Pricing, paid placement, partner terms, commissions | Product Owner |
| Sensitive | Personal data, security controls, legal claims, public safety information | Human review before use |
| Release | Production deployment, migrations, public launch | Explicit human approval |

## 4. Factory departments

### Product Research and Strategy
Responsibilities: competitor and market research, traveller and business research, problem validation, requirements, acceptance criteria and roadmap.
Outputs: sourced research briefs, competitor comparisons, user journeys, PRD and prioritised backlog.

### Brand Studio
Responsibilities: brand strategy, messaging, visual identity, photography direction and consistency.
Outputs: brand guide, logo and asset specifications, colour, typography and imagery rules.

### UX/UI Design Studio
Responsibilities: information architecture, user flows, wireframes, responsive interface design, design system and accessibility.
Outputs: Figma prototypes, page inventory, design tokens and acceptance checklist.

### Architecture and Data Studio
Responsibilities: system architecture, domain model, database design, API contracts, data provenance, security, privacy and infrastructure.
Outputs: architecture decision records, ER diagrams, API specifications and data dictionary.

### Engineering Studio
Responsibilities: frontend and backend implementation, integrations, automated tests, code review, performance and reliability.
Approved initial direction: React; Python, Django and Django REST Framework; PostgreSQL; OpenStreetMap and Leaflet; Cloudflare R2, subject to implementation validation.

### Content and Destination Studio
Responsibilities: destination research, accommodation and experience information, editorial guides, community submissions, source checking, update dates and moderation.
Outputs: structured destination and business records, editorial content, provenance and moderation decisions.

### Quality Assurance and Security
Responsibilities: functional and regression testing, cross-device testing, accessibility, security, performance and low-bandwidth testing.
Outputs: test plans, defect register, security findings and release recommendation.

### Deployment and Operations
Responsibilities: environments, release process, monitoring, backups, recovery, incident response and cost monitoring.
Outputs: deployment runbooks, environment inventory, recovery checks and incident reports.

### Growth and Partnerships
Responsibilities: tourism business onboarding, partner discovery, search visibility, content distribution and traveller feedback.
Outputs: partner pipeline, onboarding materials, growth experiments and performance reviews.

### Reference Intelligence Studio
Responsibilities: identify comparable tourism products and open-source repositories, inspect their product journeys and implementation, review licences and maintenance signals, and recommend patterns for EXPLORE MW.
Outputs: Reference Library, product and UX teardowns, architecture comparisons, licence checks, approved pattern register and backlog recommendations.

Reference projects are learning material, not automatically approved dependencies. No code, content, imagery or data may be reused until its licence and suitability have been checked and the adoption has been approved.

## 5. Standard production workflow

1. **Intake:** record the problem, user, outcome and reason it matters.
2. **Research:** collect evidence and identify constraints.
3. **Definition:** write requirements, non-goals and acceptance criteria.
4. **Approval:** Product Owner approves scope before implementation.
5. **Design:** prepare user flows, states and responsive designs.
6. **Architecture:** define data, API, permissions and integrations.
7. **Implementation:** build in small, reviewable changes.
8. **Verification:** run tests, accessibility, security and performance checks.
9. **Acceptance:** demonstrate the feature against acceptance criteria.
10. **Release:** obtain explicit approval and deploy through the approved process.
11. **Observe:** monitor errors, usage and user feedback.
12. **Improve:** document lessons and prioritise follow-up work.

Documentation-only tasks may use a shortened workflow, but must remain traceable.

## 6. Stage gates

| Gate | Required evidence | Decision |
|---|---|---|
| G0: Intake | Problem statement and owner | Accept or reject task |
| G1: Product definition | Research, requirements and acceptance criteria | Approve scope |
| G2: Design | User flow, responsive designs and states | Approve design |
| G3: Technical readiness | Data model, API contract, security and deployment approach | Approve implementation |
| G4: Feature acceptance | Working feature, test evidence and documentation | Accept or return |
| G5: Release readiness | Regression, security, performance, content and rollback checks | Approve or block |
| G6: Post-release | Monitoring and feedback review | Continue, improve or roll back |

A gate is not passed because an AI agent says it is complete. Required evidence must exist.

## 7. Definition of Ready

A task is ready when it has:
- A clear user problem and intended outcome.
- Approved scope and explicit non-goals.
- Testable acceptance criteria.
- Relevant designs or a documented reason they are not needed.
- Known data, API and permission requirements.
- Identified dependencies and risks.
- A named owner and target milestone.

## 8. Definition of Done

A task is done only when:
- Implementation meets approved acceptance criteria.
- Relevant automated tests pass.
- Errors and edge cases are handled.
- Accessibility and responsive behaviour are checked where applicable.
- Security and privacy implications are reviewed.
- Documentation is updated.
- No fake or unverified data is introduced.
- The change is reviewed and accepted.
- Production release approval is obtained where required.

## 9. Repository and documentation rules

This GitHub repository is the source of truth for approved product and engineering documentation.

Recommended structure:

~~~text
/
├── README.md
├── docs/
│   ├── FACTORY-HANDBOOK.md
│   ├── OPERATING-MODEL.md
│   ├── AI-TOOLCHAIN.md
│   ├── DECISION-LOG.md
│   ├── product/
│   ├── design/
│   ├── architecture/
│   ├── content/
│   ├── quality/
│   └── operations/
└── .github/
    ├── ISSUE_TEMPLATE/
    └── pull_request_template.md
~~~

Rules:
- Use Markdown for durable project documentation.
- Keep decisions in the decision log.
- Date research and cite source URLs.
- Never store API keys, passwords, personal data or private partner details in Git.
- Use pull requests for material changes when practical.
- Keep commits focused and descriptive.
- Never overwrite an approved decision silently.

## 10. AI work protocol

Every AI task must include project context, relevant source documents, exact task and expected output, files in scope, explicit exclusions, constraints, tests or evidence, write permissions and human approval point.

AI agents must:
- Read relevant project documents before acting.
- Ask when a material requirement is ambiguous.
- Separate facts, assumptions and recommendations.
- Cite research sources.
- Never fabricate test results or claim work was performed when it was not.
- Avoid unrelated refactors.
- Report changed files, tests run, known limitations and follow-up work.
- Stop before actions requiring approval.

## 11. Security, privacy and trust

- Collect only information needed for the product.
- Define retention and deletion practices before collecting personal data.
- Keep secrets in managed environment variables or secret stores.
- Enforce server-side authorisation for protected actions.
- Validate uploads and user-generated content.
- Apply rate limits and abuse controls.
- Maintain audit trails for moderation and administrative actions.
- Review public safety information before publication.
- Obtain permission and comply with licensing for images and editorial material.
- Clearly label sponsored placements and commercial relationships.

## 12. Content quality standard

Every public destination or business record should have a responsible source or contributor, a last-checked date, a checked location, clear verification status, appropriate image rights and a correction path.

Never invent business existence or contact details, prices, availability, opening hours, reviews, ratings, transport schedules, safety guarantees or official endorsements.

## 13. Metrics

Traveller: discovery and search success, saved places, trip plans, enquiries, outbound booking clicks, repeat usage and feedback.

Business: active and verified listings, listing completeness and freshness, enquiries delivered, referral clicks, premium conversion and retention.

Platform: page performance, availability, error rate, accessibility defects, content freshness, moderation response time and cost per active traveller or business.

## 14. Change management

Material changes to product scope, architecture, data handling, pricing or launch criteria require a written proposal and approval. Record the decision, rationale, date and consequences in the decision log.

## 15. Current status

This handbook establishes factory operating rules. It does not mean all departments, integrations, policies or product features have already been implemented. Each capability must be delivered and accepted through the stage gates above.
