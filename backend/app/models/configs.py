import uuid
from datetime import datetime
from sqlalchemy import String, DateTime, Text, ForeignKey, Boolean, Float, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class OrgConfig(Base):
    __tablename__ = "org_configs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    organisation_id: Mapped[str] = mapped_column(String(36), ForeignKey("organisations.id"), nullable=False, unique=True)
    severity_threshold_critical: Mapped[float] = mapped_column(Float, default=0.85)
    severity_threshold_high: Mapped[float] = mapped_column(Float, default=0.70)
    severity_threshold_medium: Mapped[float] = mapped_column(Float, default=0.50)
    severity_threshold_low: Mapped[float] = mapped_column(Float, default=0.30)
    email_alerts_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    email_critical_only: Mapped[bool] = mapped_column(Boolean, default=False)
    auto_escalate_critical: Mapped[bool] = mapped_column(Boolean, default=True)
    retention_days_incidents: Mapped[int] = mapped_column(Integer, default=365)
    retention_days_transcripts: Mapped[int] = mapped_column(Integer, default=90)
    retention_days_recordings: Mapped[int] = mapped_column(Integer, default=30)
    keyword_filter_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    distilbert_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    ollama_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    video_analysis_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    max_context_utterances: Mapped[int] = mapped_column(Integer, default=20)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    organisation = relationship("Organisation", back_populates="config", lazy="selectin")


class BlocklistKeyword(Base):
    __tablename__ = "blocklist_keywords"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    organisation_id: Mapped[str] = mapped_column(String(36), ForeignKey("organisations.id"), nullable=False, index=True)
    keyword: Mapped[str] = mapped_column(String(500), nullable=False)
    category: Mapped[str | None] = mapped_column(String(100), nullable=True)
    severity: Mapped[str] = mapped_column(String(50), default="high")
    is_regex: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_by: Mapped[str | None] = mapped_column(String(36), ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    organisation = relationship("Organisation", back_populates="blocklist_keywords", lazy="selectin")
