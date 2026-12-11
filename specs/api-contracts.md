# API Contracts — `kanban-board`

* **Base URL:** `/api/v1`
* **Auth:** None (public single-workspace)
* **Content-Type:** `application/json`

## Environment Variables Contract
| Variable | Consumer | Required | Missing / Error Behavior |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | `backend` | `true` | Fail-fast on startup |
| `PORT` | `backend` | `false` | Default `3000` |
| `CORS_ORIGIN` | `backend` | `false` | Default `http://localhost:4200` |
| `API_BASE_URL` | `frontend` | `true` | Default `http://localhost:3000/api/v1` |

## Endpoints

### Health
* `GET /health` -> `200 OK` `{ "status": "ok" }`

### Boards
* `GET /boards` -> `200 OK` `Board[]`
* `POST /boards` -> `201 Created` `{ title, description? }` -> `Board`
* `GET /boards/:boardId` -> `200 OK` `BoardWithColumnsAndCards`
* `PATCH /boards/:boardId` -> `200 OK` `{ title?, description? }` -> `Board`
* `DELETE /boards/:boardId` -> `204 No Content`

### Columns
* `POST /boards/:boardId/columns` -> `201 Created` `{ title, position? }` -> `Column`
* `PATCH /columns/:columnId` -> `200 OK` `{ title?, position? }` -> `Column`
* `DELETE /columns/:columnId` -> `204 No Content`

### Cards
* `POST /columns/:columnId/cards` -> `201 Created` `{ title, description?, priority?, due_date?, position? }` -> `Card`
* `PATCH /cards/:cardId` -> `200 OK` `{ title?, description?, priority?, due_date?, column_id?, position? }` -> `Card`
* `DELETE /cards/:cardId` -> `204 No Content`

### Labels
* `GET /boards/:boardId/labels` -> `200 OK` `Label[]`
* `POST /boards/:boardId/labels` -> `201 Created` `{ name, color }` -> `Label`
* `POST /cards/:cardId/labels/:labelId` -> `204 No Content`
* `DELETE /cards/:cardId/labels/:labelId` -> `204 No Content`

### Comments
* `GET /cards/:cardId/comments` -> `200 OK` `Comment[]`
* `POST /cards/:cardId/comments` -> `201 Created` `{ author_name?, body }` -> `Comment`
* `DELETE /comments/:commentId` -> `204 No Content`
