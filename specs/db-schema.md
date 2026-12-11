# Database Schema — `kanban-board`

* **Engine:** PostgreSQL 16
* **ORM:** Prisma

## Entities

### `boards`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK`, default `gen_random_uuid()` | |
| `title` | `VARCHAR(120)` | `NOT NULL` | |
| `description` | `TEXT` | `NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, default `now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, default `now()` | |

### `columns`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK`, default `gen_random_uuid()` | |
| `board_id` | `UUID` | `FK -> boards.id ON DELETE CASCADE`, `NOT NULL` | |
| `title` | `VARCHAR(80)` | `NOT NULL` | |
| `position` | `INTEGER` | `NOT NULL` | 0-indexed order within board |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, default `now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, default `now()` | |

### `cards`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK`, default `gen_random_uuid()` | |
| `column_id` | `UUID` | `FK -> columns.id ON DELETE CASCADE`, `NOT NULL` | |
| `title` | `VARCHAR(200)` | `NOT NULL` | |
| `description` | `TEXT` | `NULL` | |
| `priority` | `VARCHAR(20)` | `NOT NULL`, default `'medium'` | `'low' \| 'medium' \| 'high' \| 'urgent'` |
| `due_date` | `TIMESTAMPTZ` | `NULL` | |
| `position` | `INTEGER` | `NOT NULL` | 0-indexed order within column |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, default `now()` | |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, default `now()` | |

### `labels`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK`, default `gen_random_uuid()` | |
| `board_id` | `UUID` | `FK -> boards.id ON DELETE CASCADE`, `NOT NULL` | |
| `name` | `VARCHAR(40)` | `NOT NULL` | |
| `color` | `VARCHAR(7)` | `NOT NULL` | Hex color e.g. `#3B82F6` |

### `card_labels`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `card_id` | `UUID` | `FK -> cards.id ON DELETE CASCADE`, `PK` | |
| `label_id` | `UUID` | `FK -> labels.id ON DELETE CASCADE`, `PK` | |

### `comments`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK`, default `gen_random_uuid()` | |
| `card_id` | `UUID` | `FK -> cards.id ON DELETE CASCADE`, `NOT NULL` | |
| `author_name` | `VARCHAR(80)` | `NOT NULL`, default `'Anonymous'` | No auth; display name |
| `body` | `TEXT` | `NOT NULL` | |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, default `now()` | |
