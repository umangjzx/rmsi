from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.meetings import router as meetings_router
from app.api.v1.transcripts import router as transcripts_router
from app.api.v1.incidents import router as incidents_router
from app.api.v1.summaries import router as summaries_router
from app.api.v1.reports import router as reports_router
from app.api.v1.config import router as config_router
from app.api.v1.users import router as users_router
from app.api.v1.audit_logs import router as audit_logs_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth_router)
api_router.include_router(meetings_router)
api_router.include_router(transcripts_router)
api_router.include_router(incidents_router)
api_router.include_router(summaries_router)
api_router.include_router(reports_router)
api_router.include_router(config_router)
api_router.include_router(users_router)
api_router.include_router(audit_logs_router)
