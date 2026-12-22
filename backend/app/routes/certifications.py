from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import User, Certification, ActivityLog
from app.schemas.schemas import CertificationCreate, CertificationUpdate, CertificationResponse

router = APIRouter(prefix="/certifications", tags=["Certifications"])

@router.get("", response_model=List[CertificationResponse])
def get_my_certifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return (
        db.query(Certification)
        .filter(Certification.user_id == current_user.id)
        .order_by(Certification.created_at.desc())
        .all()
    )

@router.post("", response_model=CertificationResponse, status_code=status.HTTP_201_CREATED)
def create_certification(
    cert_in: CertificationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cert = Certification(
        user_id=current_user.id,
        title=cert_in.title.strip(),
        issuing_organization=cert_in.issuing_organization.strip(),
        completion_date=(cert_in.completion_date or "").strip(),
        credential_url=(cert_in.credential_url or "").strip(),
    )
    db.add(cert)
    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Certification",
        description=f"Added certification '{cert.title}' from {cert.issuing_organization}."
    ))
    db.commit()
    db.refresh(cert)
    return cert

@router.put("/{id}", response_model=CertificationResponse)
def update_certification(
    id: int,
    cert_in: CertificationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cert = db.query(Certification).filter(
        Certification.id == id,
        Certification.user_id == current_user.id
    ).first()
    if not cert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found.")

    if cert_in.title is not None and cert_in.title.strip():
        cert.title = cert_in.title.strip()
    if cert_in.issuing_organization is not None and cert_in.issuing_organization.strip():
        cert.issuing_organization = cert_in.issuing_organization.strip()
    if cert_in.completion_date is not None:
        cert.completion_date = cert_in.completion_date.strip()
    if cert_in.credential_url is not None:
        cert.credential_url = cert_in.credential_url.strip()

    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Certification",
        description=f"Updated certification '{cert.title}'."
    ))
    db.commit()
    db.refresh(cert)
    return cert

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    cert = db.query(Certification).filter(
        Certification.id == id,
        Certification.user_id == current_user.id
    ).first()
    if not cert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found.")

    title = cert.title
    db.delete(cert)
    db.add(ActivityLog(
        user_id=current_user.id,
        activity_type="Certification",
        description=f"Removed certification '{title}'."
    ))
    db.commit()
    return None
