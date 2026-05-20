from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_

from app.database import get_db
from app.core.deps import get_current_user
from app.models.user import User, UserRole
from app.models.incident import Incident, SeverityLevel, IncidentStatus, PatternType
from app.models.meeting import Meeting
from app.schemas.common import (
    IncidentResponse, IncidentUpdate, PaginatedResponse,
)
from app.services.audit_service import create_audit_log

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.get("", response_model=PaginatedResponse)
async def list_incidents(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    severity: SeverityLevel | None = None,
    status: IncidentStatus | None = None,
    pattern_type: PatternType | None = None,
    meeting_id: str | None = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Incident)
    count_query = select(func.count(Incident.id))

    # Apply org filter for non-super-admin
    if current_user.role != UserRole.SUPER_ADMIN and current_user.organisation_id:
        org_meeting_ids_result = await db.execute(
            select(Meeting.id).where(Meeting.organisation_id == current_user.organisation_id)
        )
        org_meeting_ids = [r[0] for r in org_meeting_ids_result.all()]
        if org_meeting_ids:
            query = query.where(Incident.meeting_id.in_(org_meeting_ids))
            count_query = count_query.where(Incident.meeting_id.in_(org_meeting_ids))

    if severity:
        query = query.where(Incident.severity == severity)
        count_query = count_query.where(Incident.severity == severity)
    if status:
        query = query.where(Incident.status == status)
        count_query = count_query.where(Incident.status == status)
    if pattern_type:
        query = query.where(Incident.pattern_type == pattern_type)
        count_query = count_query.where(Incident.pattern_type == pattern_type)
    if meeting_id:
        query = query.where(Incident.meeting_id == meeting_id)
        count_query = count_query.where(Incident.meeting_id == meeting_id)

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.order_by(Incident.created_at.desc()).offset(offset).limit(page_size)
    result = await db.execute(query)
    incidents = result.scalars().all()

    items = []
    for inc in incidents:
        meeting_title = None
        if inc.meeting:
            meeting_title = inc.meeting.title
        items.append(IncidentResponse(
            id=inc.id,
            meeting_id=inc.meeting_id,
            utterance_id=inc.utterance_id,
            speaker_label=inc.speaker_label,
            transcript_excerpt=inc.transcript_excerpt,
            transcript_context=inc.transcript_context,
            severity=inc.severity,
            pattern_type=inc.pattern_type,
            confidence=inc.confidence,
            ai_reasoning=inc.ai_reasoning,
            detected_by=inc.detected_by,
            status=inc.status,
            reviewed_by=inc.reviewed_by,
            reviewed_at=inc.reviewed_at.isoformat() if inc.reviewed_at else None,
            review_notes=inc.review_notes,
            is_false_positive=inc.is_false_positive,
            timestamp_offset=inc.timestamp_offset,
            created_at=inc.created_at.isoformat() if inc.created_at else "",
            meeting_title=meeting_title,
        ))

    return PaginatedResponse(
        items=items, total=total, page=page, page_size=page_size,
        total_pages=max(1, (total + page_size - 1) // page_size),
    )


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(
    incident_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    return IncidentResponse(
        id=incident.id, meeting_id=incident.meeting_id,
        utterance_id=incident.utterance_id, speaker_label=incident.speaker_label,
        transcript_excerpt=incident.transcript_excerpt,
        transcript_context=incident.transcript_context,
        severity=incident.severity, pattern_type=incident.pattern_type,
        confidence=incident.confidence, ai_reasoning=incident.ai_reasoning,
        detected_by=incident.detected_by, status=incident.status,
        reviewed_by=incident.reviewed_by,
        reviewed_at=incident.reviewed_at.isoformat() if incident.reviewed_at else None,
        review_notes=incident.review_notes,
        is_false_positive=incident.is_false_positive,
        timestamp_offset=incident.timestamp_offset,
        created_at=incident.created_at.isoformat() if incident.created_at else "",
        meeting_title=incident.meeting.title if incident.meeting else None,
    )


@router.patch("/{incident_id}", response_model=IncidentResponse)
async def update_incident(
    incident_id: str,
    data: IncidentUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Incident).where(Incident.id == incident_id))
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    if data.status is not None:
        incident.status = data.status
        incident.reviewed_by = current_user.id
        incident.reviewed_at = datetime.utcnow()
        await create_audit_log(
            db, user_id=current_user.id,
            organisation_id=current_user.organisation_id,
            action=f"INCIDENT_{data.status.value.upper()}",
            resource_type="incident", resource_id=incident.id,
        )

    if data.review_notes is not None:
        incident.review_notes = data.review_notes
    if data.is_false_positive is not None:
        incident.is_false_positive = data.is_false_positive

    return IncidentResponse(
        id=incident.id, meeting_id=incident.meeting_id,
        utterance_id=incident.utterance_id, speaker_label=incident.speaker_label,
        transcript_excerpt=incident.transcript_excerpt,
        transcript_context=incident.transcript_context,
        severity=incident.severity, pattern_type=incident.pattern_type,
        confidence=incident.confidence, ai_reasoning=incident.ai_reasoning,
        detected_by=incident.detected_by, status=incident.status,
        reviewed_by=incident.reviewed_by,
        reviewed_at=incident.reviewed_at.isoformat() if incident.reviewed_at else None,
        review_notes=incident.review_notes,
        is_false_positive=incident.is_false_positive,
        timestamp_offset=incident.timestamp_offset,
        created_at=incident.created_at.isoformat() if incident.created_at else "",
        meeting_title=incident.meeting.title if incident.meeting else None,
    )
