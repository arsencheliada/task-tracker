# Task Tracker

A small full-stack task manager: create, edit, filter and complete tasks.

**Stack:** Django 6 · Django REST Framework · django-filter · PostgreSQL (SQLite locally) · React 19 + TypeScript + Vite · Docker Compose · pytest-django

## Features

- Create, edit and delete tasks: title, description, priority, due date
- Status `todo` → `in_progress` → `done`, a checkbox for quick complete / reopen
- Filter tabs with live counters, search by title and description (debounced)
- Overdue badge for unfinished tasks past their due date
- `completed_at` is set automatically when a task is done and cleared when reopened
- Validation shown next to the form: blank title, unknown status, due date in the past

## Run with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- API: http://localhost:8000/api/tasks

## Run locally

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

cd frontend        # second terminal
npm install
npm run dev
```

## Tests

```bash
cd backend
pytest
```

10 API tests: create/list, validation, status transitions and `completed_at`, filtering, search, overdue flag, stats, delete.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | List (paginated). Query: `status`, `priority`, `search`, `ordering=due_date` |
| `POST` | `/api/tasks` | Create |
| `GET` | `/api/tasks/{id}` | One task |
| `PATCH` | `/api/tasks/{id}` | Partial update, e.g. `{ "status": "done" }` |
| `DELETE` | `/api/tasks/{id}` | Delete |
| `GET` | `/api/tasks/stats` | `{ "todo": 3, "in_progress": 1, "done": 5 }` |

## Design notes

- A `ModelViewSet` + router gives the standard REST surface with very little code; filtering, search and ordering come from DRF/django-filter backends configured once in settings.
- Business rules live in the serializer (title trimming, past due date only on create, `completed_at` tracking) so every write path goes through them.
- `is_overdue` is computed, not stored, so it can never be stale.
- Due date validation applies only to new tasks: an existing task is allowed to become overdue.
- Frontend: one `useTasks` hook owns loading, errors and refetching; components only render and call the API.

## With more time

- Auth and per-user tasks
- Optimistic updates instead of refetching after each change
- Frontend tests (Vitest + Testing Library)
- Drag-and-drop ordering

## Author

Arsen Cheliada
