from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.core.deps import get_current_user, require_role
from app.models.user import User, UserRole
from app.models.configs import OrgConfig, BlocklistKeyword
from app.schemas.common import (
    OrgConfigResponse, OrgConfigUpdate,
    BlocklistKeywordCreate, BlocklistKeywordResponse,
)

router = APIRouter(tags=["Configuration"])


@router.get("/orgs/{org_id}/config", response_model=OrgConfigResponse)
async def get_org_config(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(OrgConfig).where(OrgConfig.organisation_id == org_id))
    config = result.scalar_one_or_none()
    if not config:
        # Create default config
        config = OrgConfig(organisation_id=org_id)
        db.add(config)
        await db.flush()

    return OrgConfigResponse(
        id=config.id, organisation_id=config.organisation_id,
        severity_threshold_critical=config.severity_threshold_critical,
        severity_threshold_high=config.severity_threshold_high,
        severity_threshold_medium=config.severity_threshold_medium,
        severity_threshold_low=config.severity_threshold_low,
        email_alerts_enabled=config.email_alerts_enabled,
        email_critical_only=config.email_critical_only,
        auto_escalate_critical=config.auto_escalate_critical,
        retention_days_incidents=config.retention_days_incidents,
        retention_days_transcripts=config.retention_days_transcripts,
        retention_days_recordings=config.retention_days_recordings,
        keyword_filter_enabled=config.keyword_filter_enabled,
        distilbert_enabled=config.distilbert_enabled,
        ollama_enabled=config.ollama_enabled,
        video_analysis_enabled=config.video_analysis_enabled,
        max_context_utterances=config.max_context_utterances,
    )


@router.put("/orgs/{org_id}/config", response_model=OrgConfigResponse)
async def update_org_config(
    org_id: str,
    data: OrgConfigUpdate,
    current_user: User = Depends(require_role(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(OrgConfig).where(OrgConfig.organisation_id == org_id))
    config = result.scalar_one_or_none()
    if not config:
        config = OrgConfig(organisation_id=org_id)
        db.add(config)

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(config, key, value)

    await db.flush()
    return await get_org_config(org_id, current_user, db)


@router.get("/orgs/{org_id}/blocklist", response_model=list[BlocklistKeywordResponse])
async def list_blocklist(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(BlocklistKeyword).where(BlocklistKeyword.organisation_id == org_id)
    )
    keywords = result.scalars().all()
    return [
        BlocklistKeywordResponse(
            id=k.id, keyword=k.keyword, category=k.category,
            severity=k.severity, is_regex=k.is_regex, is_active=k.is_active,
            created_at=k.created_at.isoformat() if k.created_at else "",
        )
        for k in keywords
    ]


@router.post("/orgs/{org_id}/blocklist", response_model=BlocklistKeywordResponse, status_code=201)
async def add_blocklist_keyword(
    org_id: str,
    data: BlocklistKeywordCreate,
    current_user: User = Depends(require_role(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    keyword = BlocklistKeyword(
        organisation_id=org_id,
        keyword=data.keyword,
        category=data.category,
        severity=data.severity,
        is_regex=data.is_regex,
        created_by=current_user.id,
    )
    db.add(keyword)
    await db.flush()

    return BlocklistKeywordResponse(
        id=keyword.id, keyword=keyword.keyword, category=keyword.category,
        severity=keyword.severity, is_regex=keyword.is_regex,
        is_active=keyword.is_active,
        created_at=keyword.created_at.isoformat() if keyword.created_at else "",
    )


@router.delete("/orgs/{org_id}/blocklist/{keyword_id}")
async def delete_blocklist_keyword(
    org_id: str,
    keyword_id: str,
    current_user: User = Depends(require_role(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(BlocklistKeyword).where(BlocklistKeyword.id == keyword_id))
    keyword = result.scalar_one_or_none()
    if not keyword:
        raise HTTPException(status_code=404, detail="Keyword not found")
    await db.delete(keyword)
    return {"message": "Keyword deleted"}
