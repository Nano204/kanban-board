# Buildlog — `issue-008`

- **Title:** Bug: Column drag-and-drop handle shows grab cursor without drag-and-drop functionality
- **Type:** `bug` | **Priority:** `high` | **Scope:** `frontend_only` | **Domain:** `columns`
- **Branch:** `feat/issue-008`

## Summary of Changes
- Implemented working drag-and-drop column reordering on the Board Detail view using the column drag handle (`⋮⋮`), persisting `position` via `PATCH /columns/:columnId`.
- Added visual feedback so the full column appears floating while grabbed and stabilizes on drop.
- Added unit tests in `frontend/tests/unit/column-drag-drop.spec.ts`.

## QA & Verification
- **Frontend Unit Tests:** 8/8 files, 49/49 tests passed.
- **Security Triage:** Low risk (`qa_security` passed).
- **Regression & Build:** `qa_regression` and build passed (`qa_automation` passed; `qa_manual` blocked by missing `/opt/google/chrome/chrome` in environment).
