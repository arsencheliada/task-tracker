from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from tasks.models import Task

pytestmark = pytest.mark.django_db


@pytest.fixture()
def api() -> APIClient:
    return APIClient()


def create(api: APIClient, **data):
    data.setdefault("title", "Write README")
    return api.post("/api/tasks", data, format="json")


def test_create_and_list(api):
    response = create(api, description="docs")
    assert response.status_code == 201
    assert response.json()["status"] == "todo"
    listing = api.get("/api/tasks").json()
    assert listing["count"] == 1
    assert listing["results"][0]["title"] == "Write README"


def test_blank_title_is_rejected(api):
    response = create(api, title="   ")
    assert response.status_code == 400
    assert "title" in response.json()


def test_invalid_status_is_rejected(api):
    assert create(api, status="archived").status_code == 400


def test_past_due_date_is_rejected_on_create(api):
    yesterday = timezone.localdate() - timedelta(days=1)
    assert create(api, due_date=yesterday.isoformat()).status_code == 400


def test_patch_status_sets_and_clears_completed_at(api):
    task_id = create(api).json()["id"]
    done = api.patch(f"/api/tasks/{task_id}", {"status": "done"}, format="json").json()
    assert done["completed_at"] is not None
    reopened = api.patch(f"/api/tasks/{task_id}", {"status": "in_progress"}, format="json").json()
    assert reopened["completed_at"] is None


def test_filter_by_status(api):
    create(api, title="A")
    create(api, title="B", status="done")
    titles = [t["title"] for t in api.get("/api/tasks?status=done").json()["results"]]
    assert titles == ["B"]


def test_search(api):
    create(api, title="Fix login bug")
    create(api, title="Write docs")
    titles = [t["title"] for t in api.get("/api/tasks?search=login").json()["results"]]
    assert titles == ["Fix login bug"]


def test_overdue_flag(api):
    task = Task.objects.create(title="Old", due_date=timezone.localdate() - timedelta(days=2))
    assert api.get(f"/api/tasks/{task.id}").json()["is_overdue"] is True
    api.patch(f"/api/tasks/{task.id}", {"status": "done"}, format="json")
    assert api.get(f"/api/tasks/{task.id}").json()["is_overdue"] is False


def test_stats(api):
    create(api)
    create(api, status="done")
    create(api, status="done")
    assert api.get("/api/tasks/stats").json() == {"todo": 1, "in_progress": 0, "done": 2}


def test_delete(api):
    task_id = create(api).json()["id"]
    assert api.delete(f"/api/tasks/{task_id}").status_code == 204
    assert api.get(f"/api/tasks/{task_id}").status_code == 404
