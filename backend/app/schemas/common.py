from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime
from app.models.incident import SeverityLevel, IncidentStatus, PatternType
from app.models.meeting import MeetingStatus


class PaginationParams(BaseModel):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class PaginatedResponse(BaseModel):
    items: list[Any]
    total: int
    page: int
    page_size: int
    total_pages: int


class MeetingCreate(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    description: Optional[str] = None
    platform: Optional[str] = "google_meet"  # Default to google_meet
    max_participants: int = Field(default=100)
    scheduled_start_time: Optional[str] = None
    scheduled_end_time: Optional[str] = None
    duration_minutes: Optional[int] = None


class MeetingResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    organisation_id: str
    created_by: str
    status: MeetingStatus
    platform: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    duration_seconds: Optional[int] = None
    is_recorded: bool
    max_participants: int
    gmeet_link: Optional[str] = None
    calendar_event_id: Optional[str] = None
    scheduled_start_time: Optional[str] = None
    scheduled_end_time: Optional[str] = None
    created_at: str
    updated_at: str
    participant_count: int = 0
    incident_count: int = 0
    creator_name: Optional[str] = None

    class Config:
        from_attributes = True


class TranscriptResponse(BaseModel):
    id: str
    meeting_id: str
    speaker_label: Optional[str] = None
    text: str
    start_time: float
    end_time: float
    confidence: Optional[float] = None
    sequence_number: int
    created_at: str

    class Config:
        from_attributes = True


class IncidentResponse(BaseModel):
    id: str
    meeting_id: str
    utterance_id: Optional[str] = None
    speaker_label: Optional[str] = None
    transcript_excerpt: str
    transcript_context: Optional[str] = None
    severity: SeverityLevel
    pattern_type: PatternType
    confidence: float
    ai_reasoning: Optional[str] = None
    detected_by: Optional[str] = None
    status: IncidentStatus
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[str] = None
    review_notes: Optional[str] = None
    is_false_positive: bool
    timestamp_offset: Optional[float] = None
    created_at: str
    meeting_title: Optional[str] = None

    class Config:
        from_attributes = True


class IncidentUpdate(BaseModel):
    status: Optional[IncidentStatus] = None
    review_notes: Optional[str] = None
    is_false_positive: Optional[bool] = None


class IncidentFilter(BaseModel):
    severity: Optional[SeverityLevel] = None
    status: Optional[IncidentStatus] = None
    pattern_type: Optional[PatternType] = None
    meeting_id: Optional[str] = None
    date_from: Optional[str] = None
    date_to: Optional[str] = None


class SummaryResponse(BaseModel):
    id: str
    meeting_id: str
    topics_discussed: Optional[str] = None
    decisions: Optional[str] = None
    action_items: Optional[str] = None
    incident_digest: Optional[str] = None
    severity_breakdown: Optional[str] = None
    total_utterances: int
    total_incidents: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    duration_seconds: Optional[float] = None
    generated_by: Optional[str] = None
    created_at: str

    class Config:
        from_attributes = True


class OrgConfigResponse(BaseModel):
    id: str
    organisation_id: str
    severity_threshold_critical: float
    severity_threshold_high: float
    severity_threshold_medium: float
    severity_threshold_low: float
    email_alerts_enabled: bool
    email_critical_only: bool
    auto_escalate_critical: bool
    retention_days_incidents: int
    retention_days_transcripts: int
    retention_days_recordings: int
    keyword_filter_enabled: bool
    distilbert_enabled: bool
    ollama_enabled: bool
    video_analysis_enabled: bool
    max_context_utterances: int

    class Config:
        from_attributes = True


class OrgConfigUpdate(BaseModel):
    severity_threshold_critical: Optional[float] = None
    severity_threshold_high: Optional[float] = None
    severity_threshold_medium: Optional[float] = None
    severity_threshold_low: Optional[float] = None
    email_alerts_enabled: Optional[bool] = None
    email_critical_only: Optional[bool] = None
    auto_escalate_critical: Optional[bool] = None
    retention_days_incidents: Optional[int] = None
    retention_days_transcripts: Optional[int] = None
    retention_days_recordings: Optional[int] = None
    keyword_filter_enabled: Optional[bool] = None
    distilbert_enabled: Optional[bool] = None
    ollama_enabled: Optional[bool] = None
    video_analysis_enabled: Optional[bool] = None
    max_context_utterances: Optional[int] = None


class BlocklistKeywordCreate(BaseModel):
    keyword: str = Field(min_length=1, max_length=500)
    category: Optional[str] = None
    severity: str = Field(default="high")
    is_regex: bool = False


class BlocklistKeywordResponse(BaseModel):
    id: str
    keyword: str
    category: Optional[str] = None
    severity: str
    is_regex: bool
    is_active: bool
    created_at: str

    class Config:
        from_attributes = True


class AuditLogResponse(BaseModel):
    id: str
    user_id: Optional[str] = None
    organisation_id: Optional[str] = None
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[str] = None
    details: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: str
    user_name: Optional[str] = None

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    active_meetings: int
    total_incidents: int
    critical_incidents: int
    high_incidents: int
    medium_incidents: int
    low_incidents: int
    total_meetings: int
    total_users: int
    alerts_sent: int
    alerts_today: int = 0
    meetings_this_month: int = 0
    severity_breakdown: dict[str, int] = {}
