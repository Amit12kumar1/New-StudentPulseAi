import json
from typing import Dict, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import (
    User,
    StudentProfile,
    StudentSkill,
    Assessment,
    Project,
    Certification,
    CareerGoal,
    LearningRoadmap,
    SkillGapAnalysis,
    InterviewSession,
    InterviewResponse,
    RoleSkillRequirement,
    ActivityLog
)
from app.schemas.schemas import DashboardSummaryResponse, ActivityLogResponse

router = APIRouter(prefix="/dashboard", tags=["Career Readiness Dashboard"])

@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    user_type = profile.user_type if profile and profile.user_type else "student"
    is_pro = user_type == "working_professional"

    skills = db.query(StudentSkill).filter(StudentSkill.user_id == current_user.id).all()
    assessments = (
        db.query(Assessment)
        .filter(Assessment.user_id == current_user.id)
        .order_by(Assessment.completed_at.asc())
        .all()
    )
    projects = db.query(Project).filter(Project.user_id == current_user.id).all()
    certifications = db.query(Certification).filter(Certification.user_id == current_user.id).all()
    goal = (
        db.query(CareerGoal)
        .filter(CareerGoal.user_id == current_user.id)
        .order_by(CareerGoal.created_at.desc())
        .first()
    )
    roadmap = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == current_user.id)
        .order_by(LearningRoadmap.created_at.desc())
        .first()
    )
    gap_history = (
        db.query(SkillGapAnalysis)
        .filter(SkillGapAnalysis.user_id == current_user.id)
        .order_by(SkillGapAnalysis.created_at.asc())
        .all()
    )
    latest_analysis = gap_history[-1] if gap_history else None
    interviews_completed = (
        db.query(InterviewResponse)
        .join(InterviewSession)
        .filter(InterviewSession.user_id == current_user.id)
        .count()
    )
    available_roles = sorted([r[0] for r in db.query(RoleSkillRequirement.role_name).distinct().all()])
    recent_logs = (
        db.query(ActivityLog)
        .filter(ActivityLog.user_id == current_user.id)
        .order_by(ActivityLog.created_at.desc())
        .limit(8)
        .all()
    )

    # 1. Profile Completion (tailored to Student vs Working Professional)
    completion_points = 0
    max_profile_points = 6
    if profile:
        if is_pro:
            if profile.company and len(profile.company.strip()) > 1:
                completion_points += 1
            if profile.current_role and len(profile.current_role.strip()) > 1:
                completion_points += 1
            if profile.industry and len(profile.industry.strip()) > 1:
                completion_points += 1
        else:
            if profile.college and len(profile.college.strip()) > 1:
                completion_points += 1
            if profile.degree and len(profile.degree.strip()) > 1:
                completion_points += 1
            if profile.semester and len(profile.semester.strip()) > 0:
                completion_points += 1
        if profile.career_interest and len(profile.career_interest.strip()) > 1:
            completion_points += 1
        if profile.bio and len(profile.bio.strip()) > 5:
            completion_points += 1
        if profile.phone and len(profile.phone.strip()) > 5:
            completion_points += 1
    profile_completion = round((completion_points / max_profile_points) * 100, 1)

    # 2. Skill metrics
    total_skills = len(skills)
    verified_skills = sum(1 for s in skills if s.assessment_score is not None and s.assessment_score >= 60.0)
    self_only_skills = max(0, total_skills - verified_skills)

    # 3. Assessment metrics
    total_assessments = len(assessments)
    avg_assessment_score = 0.0
    if total_assessments > 0:
        avg_assessment_score = round(sum(a.percentage for a in assessments) / total_assessments, 1)

    # 4. Roadmap progress & status breakdown (for Donut Chart)
    roadmap_completed = 0
    roadmap_in_progress = 0
    roadmap_pending = 0
    roadmap_progress = 0.0
    if roadmap and roadmap.tasks:
        for t in roadmap.tasks:
            if t.status == "Completed":
                roadmap_completed += 1
            elif t.status == "In Progress":
                roadmap_in_progress += 1
            else:
                roadmap_pending += 1
        roadmap_progress = round((roadmap_completed / len(roadmap.tasks)) * 100, 1)

    roadmap_status_breakdown = [
        {"name": "Completed", "value": roadmap_completed, "color": "#10b981"},
        {"name": "In Progress", "value": roadmap_in_progress, "color": "#38bdf8"},
        {"name": "Pending", "value": roadmap_pending, "color": "#475569"},
    ]

    # 5. Latest Skill Gap readiness & historical trend (for Area Chart)
    skill_gap_readiness = None
    gap_history_trend: List[Dict] = []
    for idx, g in enumerate(gap_history[-8:]):
        try:
            payload = json.loads(g.analysis_json)
            pct = float(payload.get("readiness_percentage", 0.0))
            gap_history_trend.append({
                "label": g.created_at.strftime("%d %b") if g.created_at else f"Run {idx + 1}",
                "role": g.target_role,
                "readiness": round(pct, 1),
                "strong": len(payload.get("strong_skills", [])),
                "missing": len(payload.get("missing_skills", [])),
            })
        except Exception:
            continue
    if latest_analysis and latest_analysis.analysis_json:
        try:
            skill_gap_readiness = json.loads(latest_analysis.analysis_json).get("readiness_percentage")
        except Exception:
            skill_gap_readiness = None

    # 6. Career Readiness Score Breakdown (for Horizontal Bar Chart)
    skill_evidence_score = round(min(25.0, (total_skills * 3.5) + (verified_skills * 4.5)), 1)
    assessment_evidence_score = round(min(25.0, (avg_assessment_score / 100.0) * 25.0), 1)
    roadmap_evidence_score = round((roadmap_progress / 100.0) * 20.0, 1)
    project_evidence_score = round(min(20.0, (len(projects) * 8.0) + (len(certifications) * 4.0)), 1)
    interview_evidence_score = round(min(10.0, interviews_completed * 3.5), 1)

    career_readiness = round(
        min(
            100.0,
            skill_evidence_score
            + assessment_evidence_score
            + roadmap_evidence_score
            + project_evidence_score
            + interview_evidence_score
        ),
        1
    )

    readiness_breakdown = [
        {"metric": "Skills Evidence", "score": skill_evidence_score, "max": 25, "pct": round((skill_evidence_score / 25) * 100, 1), "color": "#2dd4bf"},
        {"metric": "Assessments", "score": assessment_evidence_score, "max": 25, "pct": round((assessment_evidence_score / 25) * 100, 1), "color": "#a78bfa"},
        {"metric": "Roadmap Tasks", "score": roadmap_evidence_score, "max": 20, "pct": round((roadmap_evidence_score / 20) * 100, 1), "color": "#34d399"},
        {"metric": "Projects & Certs", "score": project_evidence_score, "max": 20, "pct": round((project_evidence_score / 20) * 100, 1), "color": "#38bdf8"},
        {"metric": "Mock Interviews", "score": interview_evidence_score, "max": 10, "pct": round((interview_evidence_score / 10) * 100, 1), "color": "#f472b6"},
    ]

    # 7. Assessment Trend Chart (chronological)
    assessment_trend = [
        {
            "label": f"#{i + 1} {a.category.split(' ')[0]}",
            "category": a.category,
            "score": round(a.percentage, 1),
            "date": a.completed_at.strftime("%d %b") if a.completed_at else ""
        }
        for i, a in enumerate(assessments[-8:])
    ]

    # 8. Skill Level Distribution (for Stacked Bar Chart)
    lvl_counts = {
        "Beginner": {"verified": 0, "self": 0},
        "Intermediate": {"verified": 0, "self": 0},
        "Advanced": {"verified": 0, "self": 0},
    }
    for s in skills:
        lvl = s.self_reported_level if s.self_reported_level in lvl_counts else "Beginner"
        if s.assessment_score is not None and s.assessment_score >= 60.0:
            lvl_counts[lvl]["verified"] += 1
        else:
            lvl_counts[lvl]["self"] += 1

    skill_level_distribution = [
        {"level": lvl, "Verified": counts["verified"], "SelfReported": counts["self"]}
        for lvl, counts in lvl_counts.items()
    ]

    verification_split = [
        {"name": "Verified (MCQ)", "value": verified_skills, "color": "#10b981"},
        {"name": "Self-Reported", "value": self_only_skills, "color": "#38bdf8"},
    ]

    # 9. Projects Status Breakdown
    proj_counts = {"Completed": 0, "In Progress": 0, "Planned": 0}
    for p in projects:
        st = p.status if p.status in proj_counts else "Completed"
        proj_counts[st] += 1
    projects_status_breakdown = [
        {"name": "Completed", "value": proj_counts["Completed"], "color": "#8b5cf6"},
        {"name": "In Progress", "value": proj_counts["In Progress"], "color": "#38bdf8"},
        {"name": "Planned", "value": proj_counts["Planned"], "color": "#64748b"},
    ]

    # 10. Radar Chart Data
    category_buckets: Dict[str, list] = {
        "Programming": [],
        "Web Development": [],
        "Backend Development": [],
        "Database": [],
        "Computer Science": [],
        "AI / ML": [],
        "Tools": [],
        "Professional": [],
    }
    alias_map = {
        "data science": "AI / ML",
        "devops": "Tools",
        "technical": "Programming",
    }
    for s in skills:
        raw_cat = s.skill.category if s.skill else "Programming"
        cat = raw_cat if raw_cat in category_buckets else alias_map.get(raw_cat.lower(), "Programming")
        val = 70 if s.self_reported_level == "Intermediate" else (95 if s.self_reported_level == "Advanced" else 40)
        if s.assessment_score is not None:
            val = int(round((val * 0.3) + (s.assessment_score * 0.7)))
        category_buckets[cat].append(val)

    radar_data = [
        {
            "subject": cat.replace(" Development", " Dev").replace("Computer Science", "Core CS"),
            "score": round(sum(vals) / len(vals), 1) if vals else 0,
            "fullMark": 100
        }
        for cat, vals in category_buckets.items()
    ]

    # 11. Recommended Next Action (tailored for Student vs Working Professional)
    target_role = goal.target_role if goal else (profile.career_interest if profile and profile.career_interest else "Full Stack Developer")
    if total_skills == 0:
        recommended_action = {
            "title": "Add Your Core Skills",
            "description": (
                "Log your current work stack and target skills to benchmark your transition."
                if is_pro
                else "Log your programming and technical proficiencies in the Skills tab to enable gap analysis."
            ),
            "action_url": "/skills",
            "action_text": "Add Skills"
        }
    elif total_assessments == 0:
        recommended_action = {
            "title": "Verify Skills via Assessment",
            "description": "Take your first technical MCQ assessment to validate your real-world expertise.",
            "action_url": "/assessments",
            "action_text": "Start Assessment"
        }
    elif skill_gap_readiness is None:
        recommended_action = {
            "title": "Run Your Skill Gap Analysis",
            "description": f"Benchmark your current profile against industry requirements for {target_role}.",
            "action_url": "/analysis",
            "action_text": "Analyze Gaps"
        }
    elif len(projects) == 0:
        recommended_action = {
            "title": "Document a High-Impact Project" if is_pro else "Build a Target Role Project",
            "description": (
                f"Add a key production or side project demonstrating your {target_role} capabilities."
                if is_pro
                else f"Adopt or add an industry capstone project to showcase practical {target_role} ability."
            ),
            "action_url": "/projects",
            "action_text": "Explore Projects"
        }
    elif roadmap_progress < 50.0:
        recommended_action = {
            "title": "Advance Your Upskilling Roadmap" if is_pro else "Continue Your Learning Roadmap",
            "description": f"Complete pending milestone tasks in your personalized {target_role} roadmap.",
            "action_url": "/roadmap",
            "action_text": "Go to Roadmap"
        }
    else:
        recommended_action = {
            "title": "Practice Senior/Role Interviews" if is_pro else "Prepare for Technical Interviews",
            "description": "Practice mock technical interview questions with concept rubric scoring and AI hints.",
            "action_url": "/interview",
            "action_text": "Practice Interview"
        }

    return DashboardSummaryResponse(
        student_name=current_user.name,
        user_type=user_type,
        target_role=target_role,
        profile_completion_percentage=profile_completion,
        career_readiness_score=career_readiness,
        total_skills=total_skills,
        verified_skills=verified_skills,
        assessments_completed=total_assessments,
        average_assessment_score=avg_assessment_score,
        projects_count=len(projects),
        certifications_count=len(certifications),
        interviews_completed=interviews_completed,
        roadmap_progress_percentage=roadmap_progress,
        skill_gap_readiness=skill_gap_readiness,
        available_roles=available_roles,
        radar_data=radar_data,
        readiness_breakdown=readiness_breakdown,
        assessment_trend=assessment_trend,
        skill_level_distribution=skill_level_distribution,
        verification_split=verification_split,
        roadmap_status_breakdown=roadmap_status_breakdown,
        gap_history_trend=gap_history_trend,
        projects_status_breakdown=projects_status_breakdown,
        recent_activities=[
            ActivityLogResponse(
                id=log.id,
                activity_type=log.activity_type,
                description=log.description,
                created_at=log.created_at
            )
            for log in recent_logs
        ],
        recommended_next_action=recommended_action
    )
