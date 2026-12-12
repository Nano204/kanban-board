---
id: issue-003
title: Boards CRUD & Board List/Detail View
status: Tested_on_dev
scope: fullstack
governance: Normal
requires_human_gate1: false
depends_on:
- issue-001
- issue-002
domain: boards
system_retries: 0/3
current_owner: devops
be_qa_attempts: 0/2
fe_qa_attempts: 0/2
---

# Issue 003: Boards CRUD & Board List/Detail View

## Objective
Implement Board CRUD endpoints (`GET /boards`, `POST /boards`, `GET /boards/:boardId`, `PATCH /boards/:boardId`, `DELETE /boards/:boardId`) and the Angular Board List & Board Detail views.

## Acceptance Criteria
- All 5 Board endpoints implemented with validation and unit/API tests.
- Users can create, rename, delete, and open boards in the UI.

## Handoff Log

```yaml
handoff:
  timestamp: '2026-12-12T18:51:19Z'
  issue_id: issue-003
  from_agent: product_owner
  to_agent: backend_dev
  action_type: REQUEST_GATE_APPROVAL
  state_transition: Gate1_Pending -> BE_In_Progress
  context_refs:
  - .backlog/issue-003.md
  summary: Product Owner approved Gate1_Pending -> BE_In_Progress.
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-12T18:55:41Z'
  issue_id: issue-003
  from_agent: qa_lead
  to_agent: frontend_dev
  action_type: DISPATCH_FRONTEND
  state_transition: BE_In_QA -> FE_In_Progress
  context_refs:
  - .backlog/issue-003.md
  - specs/mockups/issue-003.html
  summary: 'Stage 3 (BE_In_QA) passed: qa_automation (18/18 backend unit tests passed),
    qa_security (PASS, Low risk), qa_regression (PASS). Transitioned issue-003 to
    FE_In_Progress.'
  blocking_notes: 'Note: tests/api/ has no API integration tests yet; backend unit
    tests (18/18) and security/regression checks passed.'
```

```yaml
handoff:
  timestamp: '2026-12-12T19:08:57Z'
  issue_id: issue-003
  from_agent: product_owner
  to_agent: devops
  action_type: REQUEST_GATE_APPROVAL
  state_transition: Gate3_Pending -> Ready_for_Dev
  context_refs:
  - .backlog/issue-003.md
  summary: Product Owner approved Gate3_Pending -> Ready_for_Dev.
  blocking_notes: None
```
