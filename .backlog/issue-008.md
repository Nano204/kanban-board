---
id: issue-008
title: 'Bug: Column drag-and-drop handle shows grab cursor without drag-and-drop functionality'
type: bug
priority: high
status: Auto_Deploy_Dev
scope: frontend_only
governance: Normal
requires_human_gate1: false
depends_on:
- issue-004
domain: columns
system_retries: 0/3
current_owner: system_runner
contracts_sha256: 274eeeb03609595f43190bad5081b929e947825d34fc3f3c8492a4d9f0e372e2
be_qa_attempts: 0/2
fe_qa_attempts: 0/2
---

# Issue 008: Bug — Column Drag-and-Drop Handle Non-Functional

## Problem
On the Board Detail view, each column displays a drag-and-drop handle (`⋮⋮`) in the corner that changes the pointer to a grab cursor on hover, but dragging a column does not reorder or move it.

## Acceptance Criteria
- Either implement working drag-and-drop column reordering (persisting `position` via `PATCH /columns/:columnId`) using the drag handle (`⋮⋮`), **or** remove the misleading grab cursor/handle if only `←`/`→` buttons are supported.
- Unit tests verify the chosen behavior.

## Handoff Log

```yaml
handoff:
  timestamp: '2026-12-12T23:50:24Z'
  issue_id: issue-008
  from_agent: product_owner
  to_agent: frontend_dev
  action_type: REQUEST_GATE_APPROVAL
  state_transition: PO_Gate_Design_Pending -> FE_In_Progress
  context_refs:
  - .backlog/issue-008.md
  summary: Product Owner approved PO_Gate_Design_Pending -> FE_In_Progress.
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-13T00:01:25Z'
  issue_id: issue-008
  from_agent: product_owner
  to_agent: frontend_dev
  action_type: REQUEST_GATE_APPROVAL
  state_transition: PO_Gate_Dev_Pending -> FE_In_Progress
  context_refs:
  - .backlog/issue-008.md
  summary: Product Owner rejected PO_Gate_Dev_Pending -> FE_In_Progress.
  blocking_notes: Not visually atractive, looks like just the button is moving, should
    make visible that the full column is floating while grabed and stabilize on drop
```

```yaml
handoff:
  timestamp: '2026-12-13T00:08:42Z'
  issue_id: issue-008
  from_agent: product_owner
  to_agent: qa_lead
  action_type: REQUEST_GATE_APPROVAL
  state_transition: PO_Gate_Dev_Pending -> In_QA
  context_refs:
  - .backlog/issue-008.md
  summary: Product Owner approved PO_Gate_Dev_Pending -> In_QA.
  blocking_notes: None
```

```yaml
handoff:
  timestamp: '2026-12-13T00:12:27Z'
  issue_id: issue-008
  from_agent: qa_lead
  to_agent: scribe
  action_type: RUN_QA_STAGE
  state_transition: In_QA -> Docs_In_Progress
  context_refs:
  - .backlog/issue-008.md
  - frontend/tests/unit/column-drag-drop.spec.ts
  summary: 'QA Gate passed for issue-008 (scope: frontend_only). Frontend unit tests
    (8/8 files, 49/49 tests), security triage (Low risk), and full regression + build
    passed.'
  blocking_notes: qa_manual blocked by missing /opt/google/chrome/chrome in environment;
    qa_automation, qa_security, and qa_regression all passed.
```
