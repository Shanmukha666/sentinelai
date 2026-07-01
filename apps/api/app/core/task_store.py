from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone, timedelta
from enum import Enum
from uuid import uuid4


class PriorityLevel(Enum):
    URGENT = "urgent"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


@dataclass
class TaskItem:
    user_id: str
    title: str
    category: str
    estimated_minutes: int
    status: str = "active"
    id: str = field(default_factory=lambda: str(uuid4()))
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: datetime | None = None
    due_at: datetime | None = None
    priority: str = "medium"
    energy_required: str = "medium"
    leverage: int = 5


class TaskStore:
    def __init__(self) -> None:
        self._tasks: list[TaskItem] = []

    def _seed_demo_tasks(self, user_id: str) -> None:
        if any(task.user_id == user_id for task in self._tasks):
            return

        now = datetime.now(timezone.utc)
        self._tasks.extend(
            [
                TaskItem(
                    user_id=user_id,
                    title="Study for 45 minutes",
                    category="study",
                    estimated_minutes=45,
                    status="active",
                    created_at=now,
                    updated_at=now,
                    due_at=now + timedelta(hours=6),
                    priority="high",
                    energy_required="high",
                    leverage=8,
                ),
                TaskItem(
                    user_id=user_id,
                    title="Go to the gym",
                    category="gym",
                    estimated_minutes=60,
                    status="blocked",
                    created_at=now,
                    updated_at=now,
                    due_at=now + timedelta(hours=12),
                    priority="medium",
                    energy_required="high",
                    leverage=7,
                ),
                TaskItem(
                    user_id=user_id,
                    title="Finish work priorities",
                    category="work",
                    estimated_minutes=90,
                    status="done",
                    created_at=now,
                    updated_at=now,
                    completed_at=now,
                    due_at=now + timedelta(hours=3),
                    priority="urgent",
                    energy_required="medium",
                    leverage=9,
                ),
                TaskItem(
                    user_id=user_id,
                    title="Prepare presentation slides",
                    category="work",
                    estimated_minutes=120,
                    status="active",
                    created_at=now,
                    updated_at=now,
                    due_at=now + timedelta(days=1),
                    priority="high",
                    energy_required="high",
                    leverage=10,
                ),
                TaskItem(
                    user_id=user_id,
                    title="Review course materials",
                    category="study",
                    estimated_minutes=30,
                    status="active",
                    created_at=now,
                    updated_at=now,
                    due_at=now + timedelta(days=2),
                    priority="medium",
                    energy_required="low",
                    leverage=6,
                ),
            ]
        )

    def list(self, user_id: str | None = None) -> list[TaskItem]:
        if user_id is not None:
            self._seed_demo_tasks(user_id)
            return [task for task in self._tasks if task.user_id == user_id]

        return list(self._tasks)

    def create(self, user_id: str, title: str, category: str, estimated_minutes: int) -> TaskItem:
        task = TaskItem(
            user_id=user_id,
            title=title,
            category=category,
            estimated_minutes=estimated_minutes,
        )
        self._tasks.insert(0, task)
        return task

    def prioritize_tasks(self, user_id: str, current_energy: str = "medium", time_available: int = 60) -> list[TaskItem]:
        """Intelligent task prioritization based on deadline, energy, leverage, and time available."""
        tasks = self.list(user_id)
        active_tasks = [t for t in tasks if t.status == "active"]
        
        now = datetime.now(timezone.utc)
        
        def calculate_priority_score(task: TaskItem) -> float:
            score = 0.0
            
            # Deadline urgency (0-40 points)
            if task.due_at:
                hours_until_due = (task.due_at - now).total_seconds() / 3600
                if hours_until_due <= 2:
                    score += 40
                elif hours_until_due <= 6:
                    score += 30
                elif hours_until_due <= 24:
                    score += 20
                elif hours_until_due <= 48:
                    score += 10
            
            # Priority level (0-25 points)
            priority_weights = {"urgent": 25, "high": 20, "medium": 10, "low": 5}
            score += priority_weights.get(task.priority, 10)
            
            # Leverage (0-20 points)
            score += (task.leverage / 10) * 20
            
            # Energy match (0-15 points)
            energy_match = {
                "high": {"high": 15, "medium": 10, "low": 5},
                "medium": {"high": 10, "medium": 15, "low": 10},
                "low": {"high": 5, "medium": 10, "low": 15},
            }
            score += energy_match.get(current_energy, {}).get(task.energy_required, 10)
            
            # Time fit (0-10 points)
            if task.estimated_minutes <= time_available:
                score += 10
            elif task.estimated_minutes <= time_available * 1.5:
                score += 5
            
            return score
        
        prioritized = sorted(active_tasks, key=calculate_priority_score, reverse=True)
        return prioritized

    def get_overdue_tasks(self, user_id: str) -> list[TaskItem]:
        """Get tasks that are past their due date."""
        now = datetime.now(timezone.utc)
        tasks = self.list(user_id)
        return [t for t in tasks if t.due_at and t.due_at < now and t.status != "done"]

    def get_upcoming_deadlines(self, user_id: str, hours: int = 24) -> list[TaskItem]:
        """Get tasks due within the specified time window."""
        now = datetime.now(timezone.utc)
        cutoff = now + timedelta(hours=hours)
        tasks = self.list(user_id)
        return [t for t in tasks if t.due_at and now <= t.due_at <= cutoff and t.status != "done"]

    def update_status(self, task_id: str, status: str) -> TaskItem:
        for task in self._tasks:
            if task.id == task_id:
                task.status = status
                task.updated_at = datetime.now(timezone.utc)
                task.completed_at = task.updated_at if status == "done" else None
                return task

        raise KeyError(task_id)

    def summary(self, user_id: str | None = None) -> dict[str, int | float]:
        tasks = self.list(user_id)
        total = len(tasks)
        completed = sum(1 for task in tasks if task.status == "done")
        active = sum(1 for task in tasks if task.status == "active")
        blocked = sum(1 for task in tasks if task.status == "blocked")
        completion_rate = round((completed / total) * 100, 1) if total else 0.0

        return {
            "total": total,
            "completed": completed,
            "active": active,
            "blocked": blocked,
            "completion_rate": completion_rate,
        }


task_store = TaskStore()