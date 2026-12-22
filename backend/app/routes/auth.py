from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.core.dependencies import get_current_user
from app.models.models import User, StudentProfile, CareerGoal, ActivityLog
from app.schemas.schemas import UserCreate, UserLogin, SimpleLoginRequest, Token, UserResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])

def _normalize_user_type(val: str | None) -> str:
    if val and val.strip().lower() in ("working_professional", "professional", "working"):
        return "working_professional"
    return "student"

def _serialize_user(user: User) -> UserResponse:
    u_type = user.profile.user_type if user.profile and user.profile.user_type else "student"
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        user_type=u_type,
        created_at=user.created_at
    )

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    user_type = _normalize_user_type(user_in.user_type)

    user = User(
        name=user_in.name,
        email=user_in.email.lower(),
        password_hash=get_password_hash(user_in.password)
    )
    db.add(user)
    db.flush()

    profile = StudentProfile(
        user_id=user.id,
        user_type=user_type,
        college=user_in.college or "",
        degree=user_in.degree or "",
        semester=user_in.semester or "",
        graduation_year=user_in.graduation_year or 2026,
        company=user_in.company or "",
        current_role=user_in.current_role or "",
        experience_years=user_in.experience_years or 0.0,
        industry=user_in.industry or "",
        career_interest=user_in.career_interest or "Full Stack Developer"
    )
    db.add(profile)

    domain_label = user_in.industry if user_type == "working_professional" and user_in.industry else "Software Engineering"
    career_goal = CareerGoal(
        user_id=user.id,
        target_role=user_in.career_interest or "Full Stack Developer",
        preferred_domain=domain_label
    )
    db.add(career_goal)

    label = "Working Professional" if user_type == "working_professional" else "Student"
    db.add(ActivityLog(
        user_id=user.id,
        activity_type="Auth",
        description=f"Created StudentPulse AI ({label}) account and initialized profile."
    ))
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": _serialize_user(user)
    }

@router.post("/login", response_model=Token)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email.lower()).first()
    if not user or not verify_password(login_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    token = create_access_token(subject=user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": _serialize_user(user)
    }

@router.post("/simple-login", response_model=Token)
def simple_login(payload: SimpleLoginRequest, db: Session = Depends(get_db)):
    raw = payload.identifier.strip()
    if not raw:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a User ID, name, or email."
        )

    # Convert any identifier (name, roll number, ID, or email) into a unique lowercase email key
    import re
    if "@" in raw and "." in raw.split("@")[-1]:
        email_key = raw.lower()
        display_name = payload.name.strip() if payload.name and payload.name.strip() else raw.split("@")[0].replace(".", " ").replace("_", " ").title()
    else:
        slug = re.sub(r"[^a-z0-9._-]+", "", raw.lower()) or "guest"
        email_key = f"{slug}@studentpulse.local"
        display_name = payload.name.strip() if payload.name and payload.name.strip() else raw

    user_type = _normalize_user_type(payload.user_type)
    user = db.query(User).filter(User.email == email_key).first()

    if not user:
        user = User(
            name=display_name[:100],
            email=email_key,
            password_hash=get_password_hash("studentpulse_simple_access")
        )
        db.add(user)
        db.flush()

        db.add(StudentProfile(
            user_id=user.id,
            user_type=user_type,
            college="",
            degree="",
            semester="",
            graduation_year=2026,
            company="",
            current_role="",
            experience_years=0.0,
            industry="",
            career_interest="Full Stack Developer"
        ))
        db.add(CareerGoal(
            user_id=user.id,
            target_role="Full Stack Developer",
            preferred_domain="Software Engineering"
        ))
        db.add(ActivityLog(
            user_id=user.id,
            activity_type="Auth",
            description=f"Quick sign-in initialized account for '{display_name}'."
        ))
        db.commit()
        db.refresh(user)
    elif payload.user_type and user.profile and user.profile.user_type != user_type:
        user.profile.user_type = user_type
        db.commit()
        db.refresh(user)

    token = create_access_token(subject=user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": _serialize_user(user)
    }

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return _serialize_user(current_user)
