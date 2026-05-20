from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.core.deps import get_current_user, require_role
from app.models.user import User, UserRole
from app.models.audit_log import AuditLog
from app.schemas.common import AuditLogResponse, PaginatedResponse

router = APIRouter(prefix="/audit-logs", tags=["Audit Logs"])


@router.get("", response_model=PaginatedResponse)
async def list_audit_logs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    action: str | None = None,
    user_id: str | None = None,
    current_user: User = Depends(require_role(
        UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN, UserRole.COMPLIANCE_OFFICER
    )),
    db: AsyncSession = Depends(get_db),
):
    query = select(AuditLog)
    count_query = select(func.count(AuditLog.id))

    if current_user.role == UserRole.ORG_ADMIN and current_user.organisation_id:
        query = query.where(AuditLog.organisation_id == current_user.organisation_id)
        count_query = count_query.where(AuditLog.organisation_id == current_user.organisation_id)

    if action:
        query = query.where(AuditLog.action == action)
        count_query = count_query.where(AuditLog.action == action)
    if user_id:
        query = query.where(AuditLog.user_id == user_id)
        count_query = count_query.where(AuditLog.user_id == user_id)

    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.order_by(AuditLog.created_at.desc()).offset(offset).limit(page_size)
    result = await db.execute(query)
    logs = result.scalars().all()

    items = [
        AuditLogResponse(
            id=l.id, user_id=l.user_id, organisation_id=l.organisation_id,
            action=l.action, resource_type=l.resource_type,
            resource_id=l.resource_id, details=l.details,
            ip_address=l.ip_address,
            created_at=l.created_at.isoformat() if l.created_at else "",
            user_name=l.user.full_name if l.user else None,
        )
        for l in logs
    ]

    return PaginatedResponse(
        items=items, total=total, page=page, page_size=page_size,
        total_pages=max(1, (total + page_size - 1) // page_size),
    )
