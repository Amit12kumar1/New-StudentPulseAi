import json
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User, LearningRoadmap, RoadmapTask, CareerGoal, ActivityLog
from app.schemas.schemas import (
    RoadmapResponse,
    RoadmapTaskResponse,
    RoadmapTaskCreate,
    RoadmapTaskUpdate
)
from app.services.roadmap import generate_roadmap_for_student

router = APIRouter(prefix="/roadmap", tags=["Learning Roadmap"])

def _format_task(t: RoadmapTask) -> RoadmapTaskResponse:
    resources = []
    if t.resources_json:
        try:
            resources = json.loads(t.resources_json)
        except Exception:
            resources = []
    return RoadmapTaskResponse(
        id=t.id,
        phase=t.phase,
        title=t.title,
        description=t.description,
        priority=t.priority,
        duration_weeks=t.duration_weeks,
        due_date=t.due_date or "",
        status=t.status,
        resources=resources
    )

def _format_roadmap(roadmap: LearningRoadmap) -> RoadmapResponse:
    tasks = sorted(roadmap.tasks or [], key=lambda x: (x.phase, x.id))
    completed = sum(1 for t in tasks if t.status == "Completed")
    total = len(tasks)
    progress = round((completed / total) * 100, 1) if total > 0 else 0.0

    return RoadmapResponse(
        id=roadmap.id,
        title=roadmap.title,
        target_role=roadmap.target_role,
        total_tasks=total,
        completed_tasks=completed,
        progress_percentage=progress,
        tasks=[_format_task(t) for t in tasks],
        created_at=roadmap.created_at
    )

@router.get("", response_model=RoadmapResponse)
def get_current_roadmap(
    role: str = "",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(LearningRoadmap).filter(LearningRoadmap.user_id == current_user.id)
    if role:
        query = query.filter(LearningRoadmap.target_role == role)
    roadmap = query.order_by(LearningRoadmap.created_at.desc()).first()

    if not roadmap:
        target_role = role
        if not target_role:
            goal = db.query(CareerGoal).filter(CareerGoal.user_id == current_user.id).order_by(CareerGoal.created_at.desc()).first()
            target_role = goal.target_role if goal else "Full Stack Developer"
        roadmap = generate_roadmap_for_student(current_user.id, target_role, db)

    return _format_roadmap(roadmap)

@router.post("/generate", response_model=RoadmapResponse)
def generate_roadmap(
    target_role: str = "Full Stack Developer",
    force_regenerate: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    roadmap = generate_roadmap_for_student(current_user.id, target_role, db, force_regenerate=force_regenerate)
    return _format_roadmap(roadmap)

@router.post("/{roadmap_id}/tasks", response_model=RoadmapTaskResponse, status_code=status.HTTP_201_CREATED)
def add_custom_task(
    roadmap_id: int,
    task_in: RoadmapTaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    roadmap = db.query(LearningRoadmap).filter(
        LearningRoadmap.id == roadmap_id,
        LearningRoadmap.user_id == current_user.id
    ).first()
    if not roadmap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap not found.")

    task = RoadmapTask(
        roadmap_id=roadmap.id,
        phase=task_in.phase.strip(),
        title=task_in.title.strip(),
        description=(task_in.description or "").strip(),
        priority=task_in.priority,
        duration_weeks=task_in.duration_weeks,
        due_date=(task_in.due_date or "").strip(),
        resources_json="[]",
        status="Pending"
    )
    db.add(task)
    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Roadmap",
        description=f"Added custom roadmap milestone '{task.title}'."
    ))
    db.commit()
    db.refresh(task)
    return _format_task(task)

@router.put("/tasks/{id}", response_model=RoadmapTaskResponse)
def update_task_status(
    id: int,
    update: RoadmapTaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(RoadmapTask).join(LearningRoadmap).filter(
        RoadmapTask.id == id,
        LearningRoadmap.user_id == current_user.id
    ).first()

    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap task not found.")

    if update.status is not None:
        task.status = update.status
    if update.title is not None and update.title.strip():
        task.title = update.title.strip()
    if update.description is not None:
        task.description = update.description.strip()
    if update.priority is not None:
        task.priority = update.priority
    if update.due_date is not None:
        task.due_date = update.due_date.strip()

    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Roadmap",
        description=f"Updated roadmap task '{task.title}' to '{task.status}'."
    ))
    db.commit()
    db.refresh(task)
    return _format_task(task)

@router.delete("/tasks/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(RoadmapTask).join(LearningRoadmap).filter(
        RoadmapTask.id == id,
        LearningRoadmap.user_id == current_user.id
    ).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap task not found.")

    title = task.title
    db.delete(task)
    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Roadmap",
        description=f"Removed roadmap task '{title}'."
    ))
    db.commit()
    return None
