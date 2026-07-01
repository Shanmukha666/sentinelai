from fastapi import APIRouter, HTTPException, Query

from app.core.task_store import task_store
from app.schemas import TaskCreateRequest, TaskRecord, TaskSummary, TaskUpdateRequest

router = APIRouter(prefix="/tasks", tags=["tasks"])


def _to_record(task) -> TaskRecord:
    return TaskRecord(
        id=task.id,
        user_id=task.user_id,
        title=task.title,
        category=task.category,
        status=task.status,
        estimated_minutes=task.estimated_minutes,
        created_at=task.created_at,
        updated_at=task.updated_at,
        completed_at=task.completed_at,
    )


@router.get("", response_model=list[TaskRecord])
async def list_tasks(user_id: str | None = None) -> list[TaskRecord]:
    return [_to_record(task) for task in task_store.list(user_id)]


@router.get("/summary", response_model=TaskSummary)
async def tasks_summary(user_id: str | None = None) -> TaskSummary:
    return TaskSummary(**task_store.summary(user_id))


@router.post("", response_model=TaskRecord)
async def create_task(payload: TaskCreateRequest) -> TaskRecord:
    task = task_store.create(
        user_id=payload.user_id,
        title=payload.title,
        category=payload.category,
        estimated_minutes=payload.estimated_minutes,
    )
    return _to_record(task)


@router.patch("/{task_id}", response_model=TaskRecord)
async def update_task(task_id: str, payload: TaskUpdateRequest) -> TaskRecord:
    try:
        task = task_store.update_status(task_id, payload.status)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Task not found") from error

    return _to_record(task)


@router.get("/prioritized", response_model=list[TaskRecord])
async def get_prioritized_tasks(
    user_id: str,
    current_energy: str = Query(default="medium", description="Current energy level: high, medium, low"),
    time_available: int = Query(default=60, description="Time available in minutes"),
) -> list[TaskRecord]:
    """Get tasks intelligently prioritized based on deadline, energy, leverage, and time fit."""
    prioritized = task_store.prioritize_tasks(user_id, current_energy, time_available)
    return [_to_record(task) for task in prioritized]


@router.get("/overdue", response_model=list[TaskRecord])
async def get_overdue_tasks(user_id: str) -> list[TaskRecord]:
    """Get tasks that are past their due date."""
    overdue = task_store.get_overdue_tasks(user_id)
    return [_to_record(task) for task in overdue]


@router.get("/upcoming", response_model=list[TaskRecord])
async def get_upcoming_deadlines(
    user_id: str,
    hours: int = Query(default=24, description="Time window in hours"),
) -> list[TaskRecord]:
    """Get tasks due within the specified time window."""
    upcoming = task_store.get_upcoming_deadlines(user_id, hours)
    return [_to_record(task) for task in upcoming]