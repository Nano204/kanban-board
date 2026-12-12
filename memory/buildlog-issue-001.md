# Buildlog: `issue-001`
**Domain:** `infra` | **Scope:** `backend_only` | **Date:** `2026-12-11`
**Summary:** Scaffolded NestJS backend with Prisma ORM, PostgreSQL connection, `/api/v1/health` endpoint, and initial Prisma schema matching `specs/db-schema.md`.

## Per-Layer Changes
- **Backend (`backend/`):** NestJS application bootstrap, PrismaService, `HealthController` (`GET /api/v1/health`), and initial Prisma schema (`Board`, `Column`, `Card`, `Label`, `CardLabel`, `Comment`).
- **Frontend (`frontend/`):** N/A (`backend_only` scope).
- **Tests (`tests/`):** Unit test for `HealthController` and API integration tests.

## QA Patch Summary
- Clean pass (0 bounces).

## Verified Contract
- **Endpoints:** `GET /api/v1/health` (No auth) -> `200 OK` `{ "status": "ok" }`
- **Schema:** `boards`, `columns`, `cards`, `labels`, `card_labels`, `comments`
