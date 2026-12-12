# Buildlog: `issue-004`
**Domain:** `columns` | **Scope:** `fullstack` | **Date:** `2026-12-12`
**Summary:** Implemented fullstack Columns CRUD & Ordering (`POST /boards/:boardId/columns`, `PATCH /columns/:columnId`, `DELETE /columns/:columnId`) and customizable column management on the Angular Board Detail view.

## Per-Layer Changes
- **Backend (`backend/`):** Added `ColumnsModule`, `ColumnsController`, `ColumnsService`, `CreateColumnDto`, and `UpdateColumnDto`, and wired `ColumnsModule` into `AppModule` with unit tests (`backend/tests/unit/columns.controller.spec.ts`, `backend/tests/unit/columns.service.spec.ts`).
- **Frontend (`frontend/`):** Added `ColumnsService` (`frontend/src/app/core/services/columns.service.ts` + `.spec.ts`), updated `board.model.ts` and `styles.css`, and updated `BoardDetailComponent` (`.ts`, `.html`, `.css`, `.spec.ts`) to support adding, renaming, reordering, and deleting columns per `specs/tokens.css` and `specs/mockups/board-detail-v1.html`.
- **Tests (`tests/`):** Authored API integration spec `tests/api/columns.spec.ts` and frontend UI/fidelity test suites `frontend/tests/unit/columns-ui.spec.ts` and `frontend/tests/unit/board-detail-fidelity.spec.ts`.

## QA Patch Summary
- Clean pass (0 bounces: `be_qa_attempts: 0/2`, `fe_qa_attempts: 0/2`).
- **Stage 3 (`BE_In_QA`):** `qa_automation` passed 37/37 backend unit tests; `qa_security` passed with Low risk (0 code security defects, 0 contract violations; 5 pre-existing high NestJS v10 prod advisories, 0 introduced by `issue-004`); `qa_regression` passed (37/37 unit tests, `tsc`, and `nest build`).
- **Stage 5 (`FE_In_QA`):** `qa_automation` passed 38/38 frontend tests and `ng build`; `qa_manual` verified token/mockup fidelity against `specs/tokens.css` and `specs/mockups/board-detail-v1.html` and added `board-detail-fidelity.spec.ts` (45/45 frontend tests passing); `qa_security` passed with Low risk (0 XSS/`innerHTML`/`bypassSecurityTrust*` usages, 0 secret exposures, 100% contract compliance, 0 new advisories); `qa_regression` passed (CodeGraph: 20 changed files, 28 impacted files, 8 impacted test files; BE 5/5 suites 37/37 tests + `nest build` + `tsc --noEmit` PASS; FE 7/7 files 45/45 tests + `ng build` + `tsc -p tsconfig.app.json --noEmit` PASS).
- **Environment Notes:** `docker-compose.yml` is absent in project root (`qa-env-up.sh` exited 1), and `@playwright/test`, live PostgreSQL, browser MCP, and `semgrep` were unavailable in this environment, so `tests/api/columns.spec.ts` was authored but not executed against a live DB. Bare `npx tsc --noEmit` in `frontend/` reported 1 test-only type error at `tests/unit/board-detail-fidelity.spec.ts(344,20)` (`Element` vs `HTMLButtonElement`), which does not affect `ng build` or `vitest`.

## Verified Contract
- **Endpoints:**
  - `POST /api/v1/boards/:boardId/columns` (`201 Created`, Auth: None) -> `{ title, position? }` -> `Column`
  - `PATCH /api/v1/columns/:columnId` (`200 OK`, Auth: None) -> `{ title?, position? }` -> `Column`
  - `DELETE /api/v1/columns/:columnId` (`204 No Content`, Auth: None)
- **Schema:** `columns` (`id`, `board_id`, `title`, `position`, `created_at`, `updated_at`)
- **Mockup Baseline:** `specs/mockups/board-detail-v1.html` (retained as active baseline)
