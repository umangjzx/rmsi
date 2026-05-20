import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Float, Text, ForeignKey, Boolean, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
import enum


class SeverityLevel(str, enum.Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    SAFE = "safe"


class IncidentStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    DISMISSED = "dismissed"
    ESCALATED = "escalated"
    RESOLVED = "resolved"


class PatternType(str, enum.Enum):
    GROOMING = "grooming"
    SEXUAL = "sexual"
    LOCATION_EXTRACTION = "location_extraction"
    FLIRTATION = "flirtation"
    NONE = "none"


class Incident(Base):
    __tablename__ = "incidents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    meeting_id: Mapped[str] = mapped_column(String(36), ForeignKey("meetings.id"), nullable=False, index=True)
    utterance_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("utterances.id"), nullable=True)
    speaker_label: Mapped[str | None] = mapped_column(String(100), nullable=True)
    transcript_excerpt: Mapped[str] = mapped_column(Text, nullable=False)
    transcript_context: Mapped[str | None] = mapped_column(Text, nullable=True)
    severity: Mapped[SeverityLevel] = mapped_column(SAEnum(SeverityLevel), nullable=False, index=True)
    pattern_type: Mapped[PatternType] = mapped_column(SAEnum(PatternType), default=PatternType.NONE)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    ai_reasoning: Mapped[str | None] = mapped_column(Text, nullable=True)
    detected_by: Mapped[str | None] = mapped_column(String(100), nullable=True)
    status: Mapped[IncidentStatus] = mapped_column(SAEnum(IncidentStatus), default=IncidentStatus.PENDING, index=True)
    reviewed_by: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id"), nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    review_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_false_positive: Mapped[bool] = mapped_column(Boolean, default=False)
    timestamp_offset: Mapped[float | None] = mapped_column(Float, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    meeting = relationship("Meeting", back_populates="incidents", lazy="selectin")
    alerts = relationship("AlertSent", back_populates="incident", cascade="all, delete-orphan")


class AlertSent(Base):
    __tablename__ = "alerts_sent"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    incident_id: Mapped[str] = mapped_column(String(36), ForeignKey("incidents.id"), nullable=False)
    recipient_email: Mapped[str] = mapped_column(String(255), nullable=False)
    alert_type: Mapped[str] = mapped_column(String(50), nullable=False)
    sent_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    delivered: Mapped[bool] = mapped_column(Boolean, default=False)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships
    incident = relationship("Incident", back_populates="alerts", lazy="selectin")
