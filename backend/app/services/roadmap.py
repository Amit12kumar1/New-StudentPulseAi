import json
from datetime import datetime, timedelta, timezone
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models.models import (
    LearningRoadmap,
    RoadmapTask,
    RoleSkillRequirement,
    StudentSkill,
    Resource,
    ActivityLog
)

LEVEL_RANK = {"beginner": 1, "intermediate": 2, "advanced": 3}

def _classify_phase(category: str, skill_name: str, priority: str, index: int) -> str:
    lower_name = skill_name.lower()
    lower_cat = category.lower()
    if any(k in lower_name for k in ["dsa", "data structures", "algorithm", "problem solving", "communication", "teamwork", "system design"]):
        return "Phase 4: Placement & Interview Prep"
    if any(k in lower_name for k in ["sql", "postgres", "mongo", "jdbc", "redis", "database"]) or "database" in lower_cat:
        return "Phase 2: Core Stack & Databases"
    if any(k in lower_name for k in ["spring", "fastapi", "django", "react", "node", "express", "docker", "git", "rest", "scikit", "deep learning", "tailwind"]):
        return "Phase 3: Frameworks, Tools & Capstone"
    if priority.lower() == "high" or index < 2:
        return "Phase 1: Core Foundations"
    return "Phase 3: Frameworks, Tools & Capstone"

def _weeks_for_gap(required_level: str, current_level: str | None, priority: str) -> int:
    req = LEVEL_RANK.get(required_level.lower(), 2)
    cur = LEVEL_RANK.get(current_level.lower(), 0) if current_level else 0
    diff = max(1, req - cur)
    bonus = 1 if priority.lower() == "high" and diff >= 2 else 0
    return min(4, diff + bonus)

def generate_roadmap_for_student(
    user_id: int,
    target_role: str,
    db: Session,
    force_regenerate: bool = False
) -> LearningRoadmap:
    target_role = (target_role or "Full Stack Developer").strip()

    existing = db.query(LearningRoadmap).filter(
        LearningRoadmap.user_id == user_id,
        LearningRoadmap.target_role == target_role
    ).first()

    if existing and not force_regenerate:
        return existing

    # Fetch role requirements from database (dynamic for every seeded role)
    requirements = db.query(RoleSkillRequirement).filter(
        RoleSkillRequirement.role_name == target_role
    ).all()
    if not requirements:
        requirements = db.query(RoleSkillRequirement).filter(
            RoleSkillRequirement.role_name == "Software Engineer"
        ).all()

    # Fetch student's current recorded skills & scores
    student_skills = db.query(StudentSkill).filter(StudentSkill.user_id == user_id).all()
    skill_map: Dict[str, StudentSkill] = {}
    for ss in student_skills:
        if ss.skill and ss.skill.name:
            skill_map[ss.skill.name.lower()] = ss

    # Build dynamic tasks prioritized by actual skill gaps
    tasks_plan: List[Dict[str, Any]] = []
    for idx, req in enumerate(requirements):
        ss = skill_map.get(req.skill_name.lower())
        cur_level = ss.self_reported_level if ss else None
        score = ss.assessment_score if ss else None
        req_rank = LEVEL_RANK.get(req.required_level.lower(), 2)
        cur_rank = LEVEL_RANK.get(cur_level.lower(), 0) if cur_level else 0

        is_strong = (score is not None and score >= 70.0) or (score is None and cur_rank >= req_rank)
        gap_status = "Strong" if is_strong else ("Needs Improvement" if ss else "Missing")

        phase = _classify_phase(req.category, req.skill_name, req.priority, idx)
        duration = 1 if is_strong else _weeks_for_gap(req.required_level, cur_level, req.priority)

        if gap_status == "Missing":
            desc = (
                f"No evidence recorded yet for {req.skill_name} (Target: {req.required_level}). "
                f"Study fundamentals, build a mini-project, and take a verified skill assessment."
            )
            title = f"Build Foundation in {req.skill_name}"
        elif gap_status == "Needs Improvement":
            score_note = f" (latest verified score: {score}%)" if score is not None else f" (current: {cur_level})"
            desc = (
                f"Advance {req.skill_name} to {req.required_level} level{score_note}. "
                f"Focus on hands-on implementation, edge cases, and re-verify via MCQ test."
            )
            title = f"Level Up {req.skill_name} to {req.required_level}"
        else:
            desc = (
                f"Maintain mastery in {req.skill_name} ({cur_level or 'Verified'}). "
                f"Apply it in a portfolio capstone project and practice interview questions."
            )
            title = f"Apply & Review {req.skill_name}"

        # Match curated resources dynamically
        res_list = db.query(Resource).filter(
            Resource.skill_name.ilike(f"%{req.skill_name}%")
        ).limit(2).all()
        if not res_list:
            res_list = db.query(Resource).filter(
                Resource.skill_category.ilike(f"%{req.category}%")
            ).limit(1).all()

        resources_data = [
            {"title": r.title, "url": r.url, "type": r.resource_type}
            for r in res_list
        ]

        tasks_plan.append({
            "phase": phase,
            "title": title,
            "description": desc,
            "priority": "Low" if is_strong else req.priority,
            "duration_weeks": duration,
            "resources_json": json.dumps(resources_data),
            "status": "Pending",
            "_phase_order": phase,
            "_priority_rank": 0 if req.priority.lower() == "high" else (1 if req.priority.lower() == "medium" else 2),
        })

    # Always ensure there is a capstone project task in Phase 3 & mock interview task in Phase 4
    tasks_plan.append({
        "phase": "Phase 3: Frameworks, Tools & Capstone",
        "title": f"Ship a {target_role} Portfolio Capstone",
        "description": (
            f"Select a recommended {target_role} capstone from the Projects tab, implement end-to-end "
            f"features with clean Git commits, and publish GitHub + live demo links."
        ),
        "priority": "High",
        "duration_weeks": 2,
        "resources_json": json.dumps([]),
        "status": "Pending",
        "_phase_order": "Phase 3: Frameworks, Tools & Capstone",
        "_priority_rank": 0,
    })
    tasks_plan.append({
        "phase": "Phase 4: Placement & Interview Prep",
        "title": f"Complete Mock {target_role} Interviews",
        "description": (
            f"Practice at least 3 role-specific technical and HR interview questions in the Interview Simulator "
            f"and aim for a rubric score of 75+."
        ),
        "priority": "High",
        "duration_weeks": 1,
        "resources_json": json.dumps([]),
        "status": "Pending",
        "_phase_order": "Phase 4: Placement & Interview Prep",
        "_priority_rank": 0,
    })

    # Sort deterministically by phase then priority
    tasks_plan.sort(key=lambda t: (t["_phase_order"], t["_priority_rank"], t["title"]))

    # Remove old roadmap if regenerating
    if existing and force_regenerate:
        db.delete(existing)
        db.flush()

    roadmap = LearningRoadmap(
        user_id=user_id,
        title=f"{target_role} Career Roadmap",
        target_role=target_role
    )
    db.add(roadmap)
    db.flush()

    # Calculate staggered realistic due dates starting from today
    cursor_date = datetime.now(timezone.utc).date()
    for item in tasks_plan:
        cursor_date = cursor_date + timedelta(weeks=item["duration_weeks"])
        task = RoadmapTask(
            roadmap_id=roadmap.id,
            phase=item["phase"],
            title=item["title"],
            description=item["description"],
            priority=item["priority"],
            duration_weeks=item["duration_weeks"],
            resources_json=item["resources_json"],
            due_date=cursor_date.isoformat(),
            status=item["status"],
        )
        db.add(task)

    action_label = "Regenerated" if force_regenerate else "Generated"
    db.add(ActivityLog(
        user_id=user_id,
        activity_type="Roadmap",
        description=f"{action_label} personalized {len(tasks_plan)}-task learning roadmap for '{target_role}'."
    ))
    db.commit()
    db.refresh(roadmap)
    return roadmap
