from django.utils import timezone
from rest_framework import serializers

from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    is_overdue = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            "id",
            "title",
            "description",
            "status",
            "priority",
            "due_date",
            "is_overdue",
            "created_at",
            "updated_at",
            "completed_at",
        ]
        read_only_fields = ["created_at", "updated_at", "completed_at"]

    def get_is_overdue(self, task: Task) -> bool:
        return bool(task.due_date and task.status != Task.Status.DONE and task.due_date < timezone.localdate())

    def validate_title(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Title cannot be blank.")
        return value

    def validate_due_date(self, value):
        # Only new tasks are checked: an existing task may legitimately be overdue.
        if value and self.instance is None and value < timezone.localdate():
            raise serializers.ValidationError("Due date cannot be in the past.")
        return value

    def update(self, instance: Task, validated_data: dict) -> Task:
        self._track_completion(instance, validated_data.get("status", instance.status))
        return super().update(instance, validated_data)

    def create(self, validated_data: dict) -> Task:
        task = Task(**validated_data)
        self._track_completion(task, task.status)
        task.save()
        return task

    @staticmethod
    def _track_completion(task: Task, new_status: str) -> None:
        if new_status == Task.Status.DONE and task.completed_at is None:
            task.completed_at = timezone.now()
        elif new_status != Task.Status.DONE:
            task.completed_at = None
