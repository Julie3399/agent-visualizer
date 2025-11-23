"""Task definition for workflow orchestration."""

from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime
import uuid


class TaskState(Enum):
    """Task execution states."""
    CREATED = "created"
    ASSIGNED = "assigned"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class Task:
    """Represents a task in a multi-agent workflow.

    Simplified version inspired by CAMEL's Task class.
    """

    def __init__(
        self,
        description: str,
        task_id: Optional[str] = None,
        parent_task_id: Optional[str] = None,
        dependencies: Optional[List[str]] = None,
        task_type: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ):
        """Initialize a task.

        Args:
            description: Task description
            task_id: Unique task identifier (auto-generated if not provided)
            parent_task_id: ID of parent task (for subtasks)
            dependencies: List of task IDs this task depends on
            task_type: Type/category of the task
            metadata: Additional metadata
        """
        self.task_id = task_id or str(uuid.uuid4())[:8]
        self.description = description
        self.parent_task_id = parent_task_id
        self.dependencies = dependencies or []
        self.task_type = task_type
        self.metadata = metadata or {}

        self.state = TaskState.CREATED
        self.assigned_worker_id: Optional[str] = None
        self.result: Optional[Any] = None
        self.error: Optional[str] = None

        self.created_at = datetime.now().isoformat()
        self.started_at: Optional[str] = None
        self.completed_at: Optional[str] = None

    def assign_to(self, worker_id: str):
        """Assign task to a worker."""
        self.assigned_worker_id = worker_id
        self.state = TaskState.ASSIGNED

    def start(self):
        """Mark task as started."""
        self.state = TaskState.RUNNING
        self.started_at = datetime.now().isoformat()

    def complete(self, result: Any):
        """Mark task as completed."""
        self.state = TaskState.COMPLETED
        self.result = result
        self.completed_at = datetime.now().isoformat()

    def fail(self, error: str):
        """Mark task as failed."""
        self.state = TaskState.FAILED
        self.error = error
        self.completed_at = datetime.now().isoformat()

    def to_dict(self) -> Dict[str, Any]:
        """Convert task to dictionary."""
        return {
            "task_id": self.task_id,
            "description": self.description,
            "parent_task_id": self.parent_task_id,
            "dependencies": self.dependencies,
            "task_type": self.task_type,
            "state": self.state.value,
            "assigned_worker_id": self.assigned_worker_id,
            "result": self.result,
            "error": self.error,
            "created_at": self.created_at,
            "started_at": self.started_at,
            "completed_at": self.completed_at,
            "metadata": self.metadata
        }

    def __str__(self) -> str:
        return f"Task({self.task_id}: {self.description[:50]}..., state={self.state.value})"

    def __repr__(self) -> str:
        return self.__str__()
