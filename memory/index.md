# Memory Index — `kanban-board`

## Closed Domain Catalog
* `infra` — Monorepo, Docker Compose, PostgreSQL, NestJS & Angular scaffolding
* `design-system` — Design tokens (`specs/tokens.css`) and shared UI primitives
* `boards` — Board CRUD and board detail view
* `columns` — Column CRUD and ordering
* `cards` — Card CRUD, priority, due date, and drag-and-drop reordering
* `labels` — Board labels and card-label associations
* `comments` — Card comments

## Buildlogs

## `infra`
### `issue-001` — Backend & DB Boilerplate
- **Scope:** `backend_only` | **Layers:** `backend` | **Buildlog:** `memory/buildlog-issue-001.md`
- **Contract:** `GET /api/v1/health` -> `200 OK { "status": "ok" }`

### `issue-002` — Frontend Boilerplate (Angular + Vitest + Design Tokens)
- **Scope:** `frontend_only` | **Layers:** `frontend` | **Buildlog:** `memory/buildlog-issue-002.md`
- **Summary:** Angular 19.x + Vitest + Design Tokens (`specs/tokens.css`) boilerplate

## `boards`
### `issue-003` — Boards CRUD & Board List/Detail View
- **Scope:** `fullstack` | **Layers:** `backend`, `frontend` | **Buildlog:** `memory/buildlog-issue-003.md`
- **Contract:** `GET/POST /boards`, `GET/PATCH/DELETE /boards/:boardId`

## `columns`
### `issue-004` — Columns CRUD & Ordering
- **Scope:** `fullstack` | **Layers:** `backend`, `frontend` | **Buildlog:** `memory/buildlog-issue-004.md`
- **Contract:** `POST /boards/:boardId/columns`, `PATCH/DELETE /columns/:columnId` -> Customizable ordered columns on Board Detail view

### `issue-008` — Bug: Column Drag-and-Drop Handle Non-Functional
- **Scope:** `frontend_only` | **Layers:** `frontend` | **Buildlog:** `memory/buildlog-issue-008.md`
- **Summary:** Implemented working drag-and-drop column reordering with floating drag visual feedback and `PATCH /columns/:columnId` persistence, verified by `frontend/tests/unit/column-drag-drop.spec.ts`.
