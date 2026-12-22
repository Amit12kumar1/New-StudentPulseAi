import json
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import (
    User,
    Assessment,
    AssessmentAnswer,
    AssessmentQuestion,
    Skill,
    StudentSkill,
    ActivityLog
)
from app.schemas.schemas import (
    AssessmentQuestionResponse,
    AssessmentSubmit,
    AssessmentResultResponse,
    AssessmentQuestionReview,
)

router = APIRouter(prefix="/assessments", tags=["Assessments"])

@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(AssessmentQuestion.category).distinct().all()
    return sorted([c[0] for c in categories])

@router.get("/questions", response_model=List[AssessmentQuestionResponse])
def get_assessment_questions(category: str, db: Session = Depends(get_db)):
    questions = db.query(AssessmentQuestion).filter(
        AssessmentQuestion.category.ilike(category.strip())
    ).all()

    if not questions:
        questions = db.query(AssessmentQuestion).filter(
            AssessmentQuestion.category.ilike(f"%{category.strip()}%")
        ).all()

    if not questions:
        questions = db.query(AssessmentQuestion).limit(5).all()

    response = []
    for q in questions:
        options = json.loads(q.options_json) if q.options_json else []
        response.append(AssessmentQuestionResponse(
            id=q.id,
            category=q.category,
            skill_tag=q.skill_tag,
            question_text=q.question_text,
            options=options,
            difficulty=q.difficulty
        ))
    return response

@router.post("/submit", response_model=AssessmentResultResponse)
def submit_assessment(
    submission: AssessmentSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not submission.answers:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Assessment submission contains no answers."
        )

    correct_count = 0
    valid_count = 0
    skill_performance: Dict[str, Dict[str, Any]] = {}
    review_items: List[AssessmentQuestionReview] = []

    assessment = Assessment(
        user_id=current_user.id,
        category=submission.category,
        total_questions=0,
        score=0,
        percentage=0.0
    )
    db.add(assessment)
    db.flush()

    for ans in submission.answers:
        question = db.query(AssessmentQuestion).filter(AssessmentQuestion.id == ans.question_id).first()
        if not question:
            continue

        valid_count += 1
        is_correct = (ans.selected_answer.strip().lower() == question.correct_answer.strip().lower())
        if is_correct:
            correct_count += 1

        tag = question.skill_tag
        if tag not in skill_performance:
            skill_performance[tag] = {"correct": 0, "total": 0}
        skill_performance[tag]["total"] += 1
        if is_correct:
            skill_performance[tag]["correct"] += 1

        db.add(AssessmentAnswer(
            assessment_id=assessment.id,
            question_id=question.id,
            selected_answer=ans.selected_answer,
            is_correct=is_correct
        ))

        review_items.append(AssessmentQuestionReview(
            question_id=question.id,
            question_text=question.question_text,
            skill_tag=question.skill_tag,
            selected_answer=ans.selected_answer,
            correct_answer=question.correct_answer,
            is_correct=is_correct,
            explanation=question.explanation or ""
        ))

    if valid_count == 0:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="None of the submitted question IDs were valid."
        )

    percentage = round((correct_count / valid_count) * 100, 1)
    assessment.total_questions = valid_count
    assessment.score = correct_count
    assessment.percentage = percentage

    # Update verified assessment_score in StudentSkill table (prefer exact match first)
    for skill_name, perf in skill_performance.items():
        skill_pct = round((perf["correct"] / perf["total"]) * 100, 1)
        skill = db.query(Skill).filter(Skill.name.ilike(skill_name.strip())).first()
        if not skill:
            skill = db.query(Skill).filter(Skill.name.ilike(f"%{skill_name.strip()}%")).first()
        if skill:
            student_skill = db.query(StudentSkill).filter(
                StudentSkill.user_id == current_user.id,
                StudentSkill.skill_id == skill.id
            ).first()
            if student_skill:
                student_skill.assessment_score = skill_pct
            else:
                db.add(StudentSkill(
                    user_id=current_user.id,
                    skill_id=skill.id,
                    self_reported_level="Intermediate" if skill_pct >= 60 else "Beginner",
                    assessment_score=skill_pct
                ))

    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Assessment",
        description=f"Completed '{submission.category}' assessment: {correct_count}/{valid_count} ({percentage}%)."
    ))
    db.commit()
    db.refresh(assessment)

    breakdown = {
        "score": correct_count,
        "total": valid_count,
        "percentage": percentage,
        "skill_breakdown": {
            k: {
                "correct": v["correct"],
                "total": v["total"],
                "percentage": round((v["correct"] / v["total"]) * 100, 1)
            }
            for k, v in skill_performance.items()
        }
    }

    return AssessmentResultResponse(
        id=assessment.id,
        category=assessment.category,
        total_questions=assessment.total_questions,
        score=assessment.score,
        percentage=assessment.percentage,
        completed_at=assessment.completed_at,
        breakdown=breakdown,
        review=review_items
    )

@router.get("/results", response_model=List[AssessmentResultResponse])
def get_assessment_results(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    assessments = db.query(Assessment).filter(
        Assessment.user_id == current_user.id
    ).order_by(Assessment.completed_at.desc()).all()

    results = []
    for a in assessments:
        skill_perf: Dict[str, Dict[str, int]] = {}
        review_items: List[AssessmentQuestionReview] = []
        for ans in a.answers:
            q = ans.question
            if not q:
                continue
            tag = q.skill_tag
            if tag not in skill_perf:
                skill_perf[tag] = {"correct": 0, "total": 0}
            skill_perf[tag]["total"] += 1
            if ans.is_correct:
                skill_perf[tag]["correct"] += 1
            review_items.append(AssessmentQuestionReview(
                question_id=q.id,
                question_text=q.question_text,
                skill_tag=q.skill_tag,
                selected_answer=ans.selected_answer,
                correct_answer=q.correct_answer,
                is_correct=ans.is_correct,
                explanation=q.explanation or ""
            ))

        results.append(AssessmentResultResponse(
            id=a.id,
            category=a.category,
            total_questions=a.total_questions,
            score=a.score,
            percentage=a.percentage,
            completed_at=a.completed_at,
            breakdown={
                "score": a.score,
                "total": a.total_questions,
                "percentage": a.percentage,
                "skill_breakdown": {
                    k: {
                        "correct": v["correct"],
                        "total": v["total"],
                        "percentage": round((v["correct"] / v["total"]) * 100, 1)
                    }
                    for k, v in skill_perf.items()
                }
            },
            review=review_items
        ))
    return results
