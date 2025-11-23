"""SimpleWorkforce for multi-agent collaboration."""

from typing import List, Dict, Any, Optional
from datetime import datetime
import uuid

from ..core.agent import SimpleChatAgent
from ..core.task import Task, TaskState
from ..core.logger import LogGenerator


class SimpleWorkforce:
    """Multi-agent workforce orchestrator.

    Simplified version inspired by CAMEL's Workforce system.
    Manages multiple agents collaborating on tasks.
    """

    def __init__(self, workforce_id: Optional[str] = None):
        """Initialize the workforce.

        Args:
            workforce_id: Unique workforce identifier
        """
        self.workforce_id = workforce_id or f"workforce-{uuid.uuid4().hex[:8]}"
        self.workers: Dict[str, SimpleChatAgent] = {}
        self.tasks: Dict[str, Task] = {}
        self.logger = LogGenerator()

    def create_worker(
        self,
        role: str,
        system_message: str,
        worker_id: Optional[str] = None,
        **kwargs
    ) -> SimpleChatAgent:
        """Create and register a worker agent.

        Args:
            role: Worker role/type
            system_message: System message for the agent
            worker_id: Unique worker identifier
            **kwargs: Additional arguments for SimpleChatAgent

        Returns:
            Created SimpleChatAgent
        """
        worker_id = worker_id or f"worker-{len(self.workers)}"

        agent = SimpleChatAgent(
            system_message=system_message,
            agent_id=worker_id,
            role_name=role,
            **kwargs
        )

        self.workers[worker_id] = agent

        # Log worker creation event
        self.logger.log_event({
            "timestamp": datetime.now().isoformat(),
            "workforce_id": self.workforce_id,
            "event_type": "worker_created",
            "worker_id": worker_id,
            "worker_type": "ChatAgent",
            "role": role,
        })

        print(f"✅ Created worker: {worker_id} ({role})")
        return agent

    def add_task(
        self,
        description: str,
        task_id: Optional[str] = None,
        parent_task_id: Optional[str] = None,
        dependencies: Optional[List[str]] = None,
        task_type: Optional[str] = None
    ) -> Task:
        """Add a task to the workforce.

        Args:
            description: Task description
            task_id: Unique task identifier
            parent_task_id: Parent task ID (for subtasks)
            dependencies: List of task IDs this depends on
            task_type: Task type/category

        Returns:
            Created Task
        """
        task = Task(
            description=description,
            task_id=task_id,
            parent_task_id=parent_task_id,
            dependencies=dependencies or [],
            task_type=task_type
        )

        self.tasks[task.task_id] = task

        # Log task creation event
        self.logger.log_event({
            "timestamp": datetime.now().isoformat(),
            "workforce_id": self.workforce_id,
            "event_type": "task_created",
            "task_id": task.task_id,
            "description": description,
            "parent_task_id": parent_task_id,
            "task_type": task_type,
        })

        print(f"✅ Created task: {task.task_id}")
        return task

    def assign_task(self, task_id: str, worker_id: str):
        """Assign a task to a worker.

        Args:
            task_id: Task identifier
            worker_id: Worker identifier
        """
        task = self.tasks[task_id]
        task.assign_to(worker_id)

        # Log task assignment event
        self.logger.log_event({
            "timestamp": datetime.now().isoformat(),
            "workforce_id": self.workforce_id,
            "event_type": "task_assigned",
            "task_id": task_id,
            "worker_id": worker_id,
            "queue_time_seconds": 0,
            "dependencies": task.dependencies,
        })

        print(f"✅ Assigned task {task_id} to {worker_id}")

    def execute_task(self, task_id: str) -> Dict[str, Any]:
        """Execute a task.

        Args:
            task_id: Task identifier

        Returns:
            Execution result
        """
        task = self.tasks[task_id]

        if not task.assigned_worker_id:
            raise ValueError(f"Task {task_id} not assigned to any worker")

        worker = self.workers[task.assigned_worker_id]

        # Log task started
        task.start()
        self.logger.log_event({
            "timestamp": datetime.now().isoformat(),
            "workforce_id": self.workforce_id,
            "event_type": "task_started",
            "task_id": task_id,
            "worker_id": task.assigned_worker_id,
        })

        print(f"▶️  Executing task {task_id} with {task.assigned_worker_id}...")

        try:
            # Execute task with agent
            result = worker.run(task.description)

            # Mark task as completed
            task.complete(result)

            # Log task completion
            self.logger.log_event({
                "timestamp": datetime.now().isoformat(),
                "workforce_id": self.workforce_id,
                "event_type": "task_completed",
                "task_id": task_id,
                "worker_id": task.assigned_worker_id,
                "result_summary": result["content"][:200],
                "processing_time_seconds": 1.0,  # Simplified
                "token_usage": result.get("usage", {}),
            })

            print(f"✅ Completed task {task_id}")
            return result

        except Exception as e:
            # Mark task as failed
            error_msg = str(e)
            task.fail(error_msg)

            # Log task failure
            self.logger.log_event({
                "timestamp": datetime.now().isoformat(),
                "workforce_id": self.workforce_id,
                "event_type": "task_failed",
                "task_id": task_id,
                "worker_id": task.assigned_worker_id,
                "error": error_msg,
            })

            print(f"❌ Failed task {task_id}: {error_msg}")
            return {"error": error_msg}

    def run(self):
        """Run all tasks in the workforce.

        This is a simplified auto-execution.
        In production, implement sophisticated task scheduling.
        """
        print(f"\n🚀 Running workforce: {self.workforce_id}")
        print(f"   Workers: {len(self.workers)}")
        print(f"   Tasks: {len(self.tasks)}\n")

        # Simple round-robin assignment and execution
        worker_ids = list(self.workers.keys())
        task_ids = list(self.tasks.keys())

        for i, task_id in enumerate(task_ids):
            worker_id = worker_ids[i % len(worker_ids)]
            self.assign_task(task_id, worker_id)
            self.execute_task(task_id)

        print(f"\n✅ Workforce execution complete!")

    def dump_logs(self, filepath: str):
        """Save workflow logs to file.

        Args:
            filepath: Path to save logs
        """
        self.logger.dump_to_file(filepath)

    def get_logs(self) -> List[Dict[str, Any]]:
        """Get all logged events.

        Returns:
            List of event dictionaries
        """
        return self.logger.get_events()
