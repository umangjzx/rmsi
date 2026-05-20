import csv
import io
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.core.deps import get_current_user
from app.models.user import User, UserRole
from app.models.incident import Incident, SeverityLevel
from app.models.meeting import Meeting

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/incidents")
async def get_incident_report(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get incident statistics for reports."""
    query = select(Incident)
    if current_user.role != UserRole.SUPER_ADMIN and current_user.organisation_id:
        org_meeting_ids_result = await db.execute(
            select(Meeting.id).where(Meeting.organisation_id == current_user.organisation_id)
        )
        org_meeting_ids = [r[0] for r in org_meeting_ids_result.all()]
        if org_meeting_ids:
            query = query.where(Incident.meeting_id.in_(org_meeting_ids))

    result = await db.execute(query)
    incidents = result.scalars().all()

    severity_distribution = {}
    status_distribution = {}
    pattern_distribution = {}
    false_positives = 0

    for inc in incidents:
        sev = inc.severity.value
        severity_distribution[sev] = severity_distribution.get(sev, 0) + 1
        status_distribution[inc.status.value] = status_distribution.get(inc.status.value, 0) + 1
        pattern_distribution[inc.pattern_type.value] = pattern_distribution.get(inc.pattern_type.value, 0) + 1
        if inc.is_false_positive:
            false_positives += 1

    return {
        "total_incidents": len(incidents),
        "severity_distribution": severity_distribution,
        "status_distribution": status_distribution,
        "pattern_distribution": pattern_distribution,
        "false_positives": false_positives,
        "false_positive_rate": round(false_positives / max(len(incidents), 1), 3),
    }


@router.get("/export")
async def export_incidents_csv(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Export incidents as CSV."""
    query = select(Incident)
    if current_user.role != UserRole.SUPER_ADMIN and current_user.organisation_id:
        org_meeting_ids_result = await db.execute(
            select(Meeting.id).where(Meeting.organisation_id == current_user.organisation_id)
        )
        org_meeting_ids = [r[0] for r in org_meeting_ids_result.all()]
        if org_meeting_ids:
            query = query.where(Incident.meeting_id.in_(org_meeting_ids))

    result = await db.execute(query.order_by(Incident.created_at.desc()))
    incidents = result.scalars().all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "ID", "Meeting ID", "Severity", "Pattern Type", "Confidence",
        "Transcript Excerpt", "Status", "Is False Positive", "Created At",
    ])
    for inc in incidents:
        writer.writerow([
            inc.id, inc.meeting_id, inc.severity.value, inc.pattern_type.value,
            inc.confidence, inc.transcript_excerpt[:200], inc.status.value,
            inc.is_false_positive, inc.created_at.isoformat() if inc.created_at else "",
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=incidents-export.csv"},
    )
