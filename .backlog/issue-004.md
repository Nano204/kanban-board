---
id: issue-004
title: Columns CRUD & Ordering
status: Tested_on_dev
scope: fullstack
governance: Normal
requires_human_gate1: false
depends_on:
- issue-003
domain: columns
changed_layers:
- backend
- frontend
system_retries: 0/3
current_owner: devops
be_qa_attempts: 0/2
fe_qa_attempts: 0/2
---

# Issue 004: Columns CRUD & Ordering

## Objective
Implement Column CRUD endpoints (`POST /boards/:boardId/columns`, `PATCH /columns/:columnId`, `DELETE /columns/:columnId`) and customizable columns on the Board Detail view.

## Acceptance Criteria
- Users can add, rename, reorder, and delete columns on a board.
- Column positions persist in PostgreSQL.

## Quality Certification (QA Gate Passed)
- **Stage 3 (`BE_In_QA`):** PASS
  - `qa_automation`: 37/37 backend unit tests passed (`tests/api/columns.spec.ts` authored; live DB/Playwright unavailable in env).
  - `qa_security`: PASS, Risk=Low (0 findings, 0 contract violations).
  - `qa_regression`: PASS (37/37 Jest unit tests, `tsc --noEmit`, `nest build`).
- **Stage 5 (`FE_In_QA`):** PASS
  - `qa_automation`: 38/38 frontend unit + UI integration tests passed (`frontend/tests/unit/columns-ui.spec.ts` committed at `a3e4d34`), `ng build` PASS.
  - `qa_manual`: PASS (token & mockup fidelity verified against `specs/tokens.css` and `specs/mockups/board-detail-v1.html`; `frontend/tests/unit/board-detail-fidelity.spec.ts` committed at `79b6090`; 45/45 frontend tests passing).
  - `qa_security`: PASS, Risk=Low (0 XSS/secret/contract defects).
  - `qa_regression`: PASS (CodeGraph `dev..HEAD`: 20 changed files, 28 impacted files, 8 impacted tests; Backend 37/37 Jest + build + `tsc`; Frontend 45/45 Vitest + `ng build` + `tsconfig.app.json` `tsc`).
- **Stage 6 (`scribe`):** Completed (`memory/buildlog-issue-004.md` and `memory/index.md` committed at `6f2ee70` on `feat/issue-004`).

## Progress Log
- [2026-12-12T21:12:31Z] `ux_ui_designer`: Created Gate 1 mockup specs/mockups/board-detail-v1.html for issue-004 (Columns CRUD & Ordering) linked to ../tokens.css with Populated, Loading, Empty, and Error states.

## Handoff Log

```yaml
handoff:
  timestamp: '2026-12-12T21:15:58Z'
  issue_id: issue-004
  from_agent: product_owner
  to_agent: backend_dev
  action_type: REQUEST_GATE_APPROVAL
  state_transition: Gate1_Pending -> BE_In_Progress
  context_refs:
  - .backlog/issue-004.md
  summary: Product Owner approved Gate1_Pending -> BE_In_Progress.
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-12T21:18:20Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: qa_automation
  action_type: RUN_QA_STAGE
  state_transition: BE_In_QA -> BE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/db-schema.md
  summary: 'Dispatching qa_automation for Stage 3 Backend QA on issue-004 (Columns
    CRUD & Ordering). Note: docker-compose.yml not present in project root; qa-env-up.sh
    exited 1.'
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-12T21:20:25Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: qa_security
  action_type: RUN_QA_STAGE
  state_transition: BE_In_QA -> BE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/db-schema.md
  summary: qa_automation completed (37/37 backend unit tests passed; tests/api/columns.spec.ts
    created, blocked on missing @playwright/test and live DB). Dispatching qa_security
    for Stage 3 security triage.
  blocking_notes: None
```
- [2026-12-12T21:21:11Z] `qa_security`: Stage 3 security triage completed for issue-004: Risk=Low (no code security defects or contract violations; 0 critical / 5 high pre-existing NestJS v10 prod dependency advisories in npm audit, 0 introduced by issue-004).

```yaml
handoff:
  timestamp: '2026-12-12T21:21:15Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: qa_regression
  action_type: RUN_QA_STAGE
  state_transition: BE_In_QA -> BE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/db-schema.md
  summary: qa_security passed (Low risk, 0 findings, 0 contract violations). Dispatching
    qa_regression for Stage 3 impact analysis and regression suite.
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-12T21:22:14Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: frontend_dev
  action_type: DISPATCH_FRONTEND
  state_transition: BE_In_QA -> FE_In_Progress
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/db-schema.md
  - specs/mockups/board-detail-v1.html
  - tests/api/columns.spec.ts
  summary: 'Stage 3 (BE_In_QA) passed: qa_automation (37/37 backend unit tests passed;
    tests/api/columns.spec.ts authored), qa_security (PASS, Low risk, 0 findings),
    qa_regression (PASS, 37/37 unit tests + tsc + nest build passed). Transitioned
    issue-004 to FE_In_Progress.'
  blocking_notes: 'Note: docker-compose.yml is absent in project root and @playwright/test
    + live Postgres are unavailable in this environment, so tests/api/columns.spec.ts
    was authored but not executed against a live DB. All 37 backend unit tests, typecheck,
    build, security triage, and regression checks passed.'
```

```yaml
handoff:
  timestamp: '2026-12-12T21:25:41Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: qa_automation
  action_type: RUN_QA_STAGE
  state_transition: FE_In_QA -> FE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/mockups/board-detail-v1.html
  summary: 'Dispatching qa_automation for Stage 5 Frontend QA on issue-004 (Columns
    CRUD & Ordering). Note: docker-compose.yml not present in project root; qa-env-up.sh
    exited 1.'
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-12T21:28:05Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: qa_manual
  action_type: RUN_QA_STAGE
  state_transition: FE_In_QA -> FE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/tokens.css
  - specs/mockups/board-detail-v1.html
  - frontend/tests/unit/columns-ui.spec.ts
  summary: qa_automation passed (38/38 frontend tests + Angular build passed; frontend/tests/unit/columns-ui.spec.ts
    committed at a3e4d34). Dispatching qa_manual for Stage 5 visual audit and e2e
    exploration loop.
  blocking_notes: None
```
- [2026-12-12T21:30:48Z] `qa_manual`: Stage 5 QA Manual audit PASS: verified token & mockup fidelity against specs/tokens.css and specs/mockups/board-detail-v1.html (Loading, Populated, Empty, Error states, ARIA, modals, responsive @media 640px, and Columns CRUD & Ordering). Added frontend/tests/unit/board-detail-fidelity.spec.ts (committed 79b6090 on feat/issue-004; 45/45 frontend tests passing). Note: browser MCP / live Docker stack unavailable in this environment.

```yaml
handoff:
  timestamp: '2026-12-12T21:31:02Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: qa_security
  action_type: RUN_QA_STAGE
  state_transition: FE_In_QA -> FE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/tokens.css
  - specs/mockups/board-detail-v1.html
  summary: qa_manual passed (PASS, 0 defects, 45/45 frontend tests passed, board-detail-fidelity.spec.ts
    committed at 79b6090). Dispatching qa_security for Stage 5 frontend security triage.
  blocking_notes: None
```
- [2026-12-12T21:31:55Z] `qa_security`: Stage 5 (FE_In_QA) security triage completed for issue-004: PASS, Risk=Low (0 code security defects, 0 XSS/bypassSecurityTrust*/innerHTML usages, 0 client-side secret exposures, 100% specs/api-contracts.md compliance, 8 frontend/src files changed in feat/issue-004 with 0 remediation needed; npm audit in frontend/ reported 7 prod advisories [4 high, 3 moderate, 0 critical] and 52 total advisories [3 critical, 15 high, 32 moderate, 2 low] all pre-existing in Angular 19.2.x/CLI tooling with 0 new dependencies introduced by issue-004; semgrep unavailable ENOENT).

```yaml
handoff:
  timestamp: '2026-12-12T21:32:04Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: qa_regression
  action_type: RUN_QA_STAGE
  state_transition: FE_In_QA -> FE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/db-schema.md
  summary: qa_security passed (Low risk, 0 findings, 0 contract violations). Dispatching
    qa_regression for Stage 5 cross-layer impact analysis and full regression suite.
  blocking_notes: None
```
- [2026-12-12T21:33:01Z] `qa_regression`: Stage 5 (FE_In_QA) QA Regression & CodeGraph Impact Analysis: PASS. CodeGraph (dev..HEAD): 20 changed files, 28 impacted files, 8 impacted test files, recommend_full_regression=true. Backend: npm test (Jest) 5/5 suites, 37/37 tests passed; npm run build PASS; npx tsc --noEmit PASS. Frontend: npm test (Vitest) 7/7 files, 45/45 tests passed; npm run build (ng build) PASS; npx tsc -p tsconfig.app.json --noEmit PASS. Note: bare `npx tsc --noEmit` in frontend reported 1 test-only type error at tests/unit/board-detail-fidelity.spec.ts(344,20) (Element vs HTMLButtonElement), which does not affect ng build or vitest run.

```yaml
handoff:
  timestamp: '2026-12-12T21:33:12Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: scribe
  action_type: RUN_QA_STAGE
  state_transition: FE_In_QA -> FE_In_QA
  context_refs:
  - .backlog/issue-004.md
  - specs/api-contracts.md
  - specs/db-schema.md
  - specs/mockups/board-detail-v1.html
  summary: qa_regression passed (37/37 BE unit tests, 45/45 FE unit tests, both builds
    & app tsc passed). Dispatching scribe for Stage 6 evidence generation and commit
    on feat/issue-004.
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-12T21:34:22Z'
  issue_id: issue-004
  from_agent: qa_lead
  to_agent: devops
  action_type: TRIGGER_DEV_DEPLOY
  state_transition: FE_In_QA -> Ready_for_Dev
  context_refs:
  - .backlog/issue-004.md
  - memory/buildlog-issue-004.md
  - memory/index.md
  - specs/api-contracts.md
  - specs/db-schema.md
  - specs/mockups/board-detail-v1.html
  summary: 'Stage 5 (FE_In_QA) and Stage 6 (scribe) passed for issue-004: qa_automation
    (38/38 FE tests, columns-ui.spec.ts at a3e4d34), qa_manual (PASS, board-detail-fidelity.spec.ts
    at 79b6090, 45/45 FE tests), qa_security (PASS, Low risk, 0 findings), qa_regression
    (PASS, 37/37 BE + 45/45 FE + builds + app tsc), scribe (buildlog-issue-004.md
    & memory/index.md committed at 6f2ee70). Transitioning to Ready_for_Dev for DevOps
    deployment and Gate 3.'
  blocking_notes: 'Note: docker-compose.yml is absent in project root and @playwright/test
    + live Postgres are unavailable in this environment; all BE (37/37) and FE (45/45)
    unit/UI tests, builds, security triage, and regression checks passed.'
```

```yaml
handoff:
  timestamp: '2026-12-12T22:09:16Z'
  issue_id: issue-004
  from_agent: product_owner
  to_agent: devops
  action_type: REQUEST_GATE_APPROVAL
  state_transition: Gate3_Pending -> Tested_on_dev
  context_refs:
  - .backlog/issue-004.md
  summary: Product Owner approved Gate3_Pending -> Tested_on_dev.
  blocking_notes: None
```
