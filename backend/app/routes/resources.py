from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import (
    User, Resource, CareerGoal, StudentSkill, RoleSkillRequirement, Project
)
from app.schemas.schemas import ResourceResponse, ProjectRecommendationResponse
from app.services.project_recommendation import get_recommended_projects

router = APIRouter(prefix="/resources", tags=["Learning Resources & Project Recommendations"])

@router.get("", response_model=List[ResourceResponse])
def get_all_resources(
    skill: Optional[str] = None,
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    for_gaps: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Resource)
    if skill:
        query = query.filter(Resource.skill_name.ilike(f"%{skill.strip()}%"))
    if category:
        query = query.filter(Resource.skill_category.ilike(f"%{category.strip()}%"))
    if difficulty:
        query = query.filter(Resource.difficulty.ilike(difficulty.strip()))

    resources = query.order_by(Resource.skill_category, Resource.skill_name, Resource.title).all()

    if for_gaps:
        goal = db.query(CareerGoal).filter(CareerGoal.user_id == current_user.id).order_by(CareerGoal.created_at.desc()).first()
        target_role = goal.target_role if goal else "Full Stack Developer"
        reqs = db.query(RoleSkillRequirement).filter(RoleSkillRequirement.role_name == target_role).all()
        user_skills = db.query(StudentSkill).filter(StudentSkill.user_id == current_user.id).all()
        strong_lower = {
            us.skill.name.lower() for us in user_skills
            if us.skill and (
                (us.assessment_score is not None and us.assessment_score >= 70.0)
                or (us.assessment_score is None and us.self_reported_level == "Advanced")
            )
        }
        gap_skills = [r.skill_name.lower() for r in reqs if r.skill_name.lower() not in strong_lower]
        matched = [
            r for r in resources
            if any(g in r.skill_name.lower() or r.skill_name.lower() in g for g in gap_skills)
        ]
        if matched:
            return matched

    return resources

@router.get("/projects", response_model=ProjectRecommendationResponse)
def get_project_recommendations(
    role: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    target_role = role
    if not target_role:
        goal = db.query(CareerGoal).filter(CareerGoal.user_id == current_user.id).order_by(CareerGoal.created_at.desc()).first()
        target_role = goal.target_role if goal else "Full Stack Developer"

    # Compute missing/weak skills for ranking recommendations dynamically
    reqs = db.query(RoleSkillRequirement).filter(RoleSkillRequirement.role_name == target_role).all()
    student_skills = db.query(StudentSkill).filter(StudentSkill.user_id == current_user.id).all()
    strong_lower = {
        s.skill.name.lower() for s in student_skills
        if s.skill and (
            (s.assessment_score is not None and s.assessment_score >= 70.0)
            or (s.assessment_score is None and s.self_reported_level == "Advanced")
        )
    }
    missing_skills = [r.skill_name for r in reqs if r.skill_name.lower() not in strong_lower]

    saved_projects = db.query(Project).filter(Project.user_id == current_user.id).all()
    saved_titles = {p.title for p in saved_projects}

    projects = get_recommended_projects(target_role, missing_skills=missing_skills, saved_titles=saved_titles)
    return ProjectRecommendationResponse(
        target_role=target_role,
        recommendations=projects,
        is_fallback=False
    )
