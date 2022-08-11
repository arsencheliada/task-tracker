from django.db.models import Count
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.request import Request
from rest_framework.response import Response

from .models import Task
from .serializers import TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    filterset_fields = ["status", "priority"]
    search_fields = ["title", "description"]
    ordering_fields = ["created_at", "due_date", "title"]

    @action(detail=False, methods=["get"])
    def stats(self, request: Request) -> Response:
        counts = dict(Task.objects.values_list("status").annotate(total=Count("id")))
        return Response({status: counts.get(status, 0) for status in Task.Status.values})
