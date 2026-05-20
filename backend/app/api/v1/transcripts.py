from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.meeting import Meeting
from app.models.utterance import Utterance
from app.schemas.common import TranscriptResponse, PaginatedResponse

router = APIRouter(tags=["Transcripts"])


@router.get("/meetings/{meeting_id}/transcript", response_model=PaginatedResponse)
async def get_transcript(
    meeting_id: str,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=100, ge=1, le=1000),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Meeting).where(Meeting.id == meeting_id))
    meeting = result.scalar_one_or_none()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    # Count total utterances
    from sqlalchemy import func
    count_result = await db.execute(
        select(func.count(Utterance.id)).where(Utterance.meeting_id == meeting_id)
    )
    total = count_result.scalar() or 0

    offset = (page - 1) * page_size
    result = await db.execute(
        select(Utterance)
        .where(Utterance.meeting_id == meeting_id)
        .order_by(Utterance.sequence_number.asc())
        .offset(offset)
        .limit(page_size)
    )
    utterances = result.scalars().all()

    items = [
        TranscriptResponse(
            id=u.id,
            meeting_id=u.meeting_id,
            speaker_label=u.speaker_label,
            text=u.text,
            start_time=u.start_time,
            end_time=u.end_time,
            confidence=u.confidence,
            sequence_number=u.sequence_number,
            created_at=u.created_at.isoformat() if u.created_at else "",
        )
        for u in utterances
    ]

    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=max(1, (total + page_size - 1) // page_size),
    )
