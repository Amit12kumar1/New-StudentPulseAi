from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User, StudentProfile, CareerGoal, ActivityLog
from app.schemas.schemas import ProfileResponse, ProfileUpdate

router = APIRouter(prefix="/profile", tags=["Student Profile"])

def _to_profile_response(user: User, profile: StudentProfile) -> ProfileResponse:
    return ProfileResponse(
        id=profile.id,
        user_id=user.id,
        name=user.name,
        email=user.email,
        user_type=profile.user_type or "student",
        college=profile.college or "",
        degree=profile.degree or "",
        semester=profile.semester or "",
        graduation_year=profile.graduation_year or 2026,
        company=profile.company or "",
        current_role=profile.current_role or "",
        experience_years=profile.experience_years or 0.0,
        industry=profile.industry or "",
        career_interest=profile.career_interest or "Full Stack Developer",
        bio=profile.bio or "",
        phone=profile.phone or "",
        created_at=profile.created_at,
        updated_at=profile.updated_at
    )

@router.get("", response_model=ProfileResponse)
def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(
            user_id=current_user.id,
            user_type="student",
            college="",
            degree="",
            semester="",
            graduation_year=2026,
            career_interest="Full Stack Developer"
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return _to_profile_response(current_user, profile)

@router.put("", response_model=ProfileResponse)
def update_profile(
    profile_in: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    if profile_in.name is not None and profile_in.name.strip():
        current_user.name = profile_in.name.strip()

    if profile_in.user_type is not None:
        val = profile_in.user_type.strip().lower()
        profile.user_type = "working_professional" if val in ("working_professional", "professional", "working") else "student"

    if profile_in.college is not None:
        profile.college = profile_in.college.strip()
    if profile_in.degree is not None:
        profile.degree = profile_in.degree.strip()
    if profile_in.semester is not None:
        profile.semester = profile_in.semester.strip()
    if profile_in.graduation_year is not None:
        profile.graduation_year = profile_in.graduation_year
    if profile_in.company is not None:
        profile.company = profile_in.company.strip()
    if profile_in.current_role is not None:
        profile.current_role = profile_in.current_role.strip()
    if profile_in.experience_years is not None:
        profile.experience_years = max(0.0, float(profile_in.experience_years))
    if profile_in.industry is not None:
        profile.industry = profile_in.industry.strip()
    if profile_in.career_interest is not None and profile_in.career_interest.strip():
        new_role = profile_in.career_interest.strip()
        profile.career_interest = new_role
        goal = (
            db.query(CareerGoal)
            .filter(CareerGoal.user_id == current_user.id)
            .order_by(CareerGoal.created_at.desc())
            .first()
        )
        if goal:
            goal.target_role = new_role
        else:
            db.add(CareerGoal(user_id=current_user.id, target_role=new_role, preferred_domain="Software Engineering"))
    if profile_in.bio is not None:
        profile.bio = profile_in.bio.strip()
    if profile_in.phone is not None:
        profile.phone = profile_in.phone.strip()

    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Profile",
        description="Updated profile information."
    ))
    db.commit()
    db.refresh(profile)
    return _to_profile_response(current_user, profile)
