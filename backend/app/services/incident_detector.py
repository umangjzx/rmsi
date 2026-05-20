import logging
import re
from typing import Optional
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.incident import Incident, SeverityLevel, PatternType, IncidentStatus
from app.models.meeting import Meeting
from app.models.configs import OrgConfig, BlocklistKeyword
from app.services.email_service import send_incident_alert_email

logger = logging.getLogger(__name__)

# Built-in pattern signatures for common safeguarding concerns
BUILT_IN_PATTERNS = {
    "grooming": {
        "keywords": [
            "don't tell your parents", "our little secret", "between us",
            "special friend", "grown-up game", "mature for your age",
        ],
        "regexes": [
            re.compile(r"don't\s+tell\s+(?:anyone|your\s+\w+)", re.IGNORECASE),
            re.compile(r"(?:our|my)\s+(?:little\s+)?secret", re.IGNORECASE),
        ],
        "severity": SeverityLevel.HIGH,
    },
    "location_extraction": {
        "keywords": [
            "where do you live", "what's your address", "send me your location",
            "where are you right now", "pick you up",
        ],
        "regexes": [
            re.compile(r"where\s+do\s+you\s+live", re.IGNORECASE),
            re.compile(r"what(?:'s|s|\s+is)\s+your\s+address", re.IGNORECASE),
            re.compile(r"send\s+(?:me\s+)?your\s+location", re.IGNORECASE),
        ],
        "severity": SeverityLevel.CRITICAL,
    },
    "sexual": {
        "keywords": [
            "send me a picture", "take off your", "show me your",
            "naked", "nude", "sex", "porn",
        ],
        "regexes": [
            re.compile(r"send\s+(?:me\s+)?(?:a\s+)?pic", re.IGNORECASE),
            re.compile(r"(?:take|pull)\s+(?:off|down)\s+your", re.IGNORECASE),
        ],
        "severity": SeverityLevel.CRITICAL,
    },
    "flirtation": {
        "keywords": [
            "you're so beautiful", "you're so hot", "sexy", "babe", "baby",
            "i love you", "thinking about you",
        ],
        "regexes": [
            re.compile(r"you(?:'re|r)\s+(?:so\s+)?(?:beautiful|hot|sexy|cute)", re.IGNORECASE),
        ],
        "severity": SeverityLevel.MEDIUM,
    },
}


def _check_builtin_patterns(text: str):
    """Check text against built-in pattern signatures.

    Returns list of (pattern_type, severity, confidence, matched_phrase) tuples.
    """
    text_lower = text.lower()
    matches = []

    for pattern_name, config in BUILT_IN_PATTERNS.items():
        matched = False
        matched_phrase = ""
        confidence = 0.0

        # Keyword matching
        for kw in config["keywords"]:
            if kw in text_lower:
                matched = True
                matched_phrase = kw
                confidence = 0.6
                break

        # Regex matching (higher confidence)
        if not matched:
            for rx in config["regexes"]:
                m = rx.search(text)
                if m:
                    matched = True
                    matched_phrase = m.group(0)
                    confidence = 0.85
                    break

        if matched:
            matches.append((
                PatternType(pattern_name),
                config["severity"],
                confidence,
                matched_phrase,
            ))

    return matches


async def _check_blocklist_keywords(db: AsyncSession, organisation_id: Optional[str], text: str):
    """Check text against organisation-specific blocklist keywords.

    Returns list of (severity, matched_keyword) tuples.
    """
    if not organisation_id:
        return []

    result = await db.execute(
        select(BlocklistKeyword).where(
            BlocklistKeyword.organisation_id == organisation_id,
            BlocklistKeyword.is_active == True,
        )
    )
    keywords = result.scalars().all()

    matches = []
    text_lower = text.lower()
    for kw in keywords:
        keyword_lower = kw.keyword.lower()
        if kw.is_regex:
            try:
                if re.search(kw.keyword, text, re.IGNORECASE):
                    matches.append((kw.severity, kw.keyword))
            except re.error:
                pass
        else:
            if keyword_lower in text_lower:
                matches.append((kw.severity, kw.keyword))

    return matches


def _severity_from_string(sev_str: str) -> SeverityLevel:
    mapping = {
        "critical": SeverityLevel.CRITICAL,
        "high": SeverityLevel.HIGH,
        "medium": SeverityLevel.MEDIUM,
        "low": SeverityLevel.LOW,
    }
    return mapping.get(sev_str.lower(), SeverityLevel.MEDIUM)


async def analyze_utterance(
    db: AsyncSession,
    meeting_id: str,
    utterance_id: str,
    speaker_label: Optional[str],
    text: str,
    timestamp_offset: float,
    organisation_id: Optional[str] = None,
) -> Optional[Incident]:
    """Analyze a transcript utterance for incidents.

    Creates and returns an Incident if one is detected, otherwise None.
    """
    if not text or len(text.strip()) < 5:
        return None

    # Check built-in patterns
    builtin_matches = _check_builtin_patterns(text)

    # Check blocklist keywords
    blocklist_matches = await _check_blocklist_keywords(db, organisation_id, text)

    if not builtin_matches and not blocklist_matches:
        return None

    # Determine the highest severity match
    best_match = None
    best_severity_rank = -1
    severity_rank = {"safe": 0, "low": 1, "medium": 2, "high": 3, "critical": 4}

    for pattern_type, severity, confidence, matched_phrase in builtin_matches:
        rank = severity_rank.get(severity.value, 0)
        if rank > best_severity_rank:
            best_severity_rank = rank
            best_match = {
                "pattern_type": pattern_type,
                "severity": severity,
                "confidence": confidence,
                "matched_phrase": matched_phrase,
                "detected_by": "builtin_classifier",
            }

    for sev_str, matched_keyword in blocklist_matches:
        severity = _severity_from_string(sev_str)
        rank = severity_rank.get(severity.value, 0)
        if rank > best_severity_rank:
            best_severity_rank = rank
            best_match = {
                "pattern_type": PatternType.NONE,
                "severity": severity,
                "confidence": 0.75,
                "matched_phrase": matched_keyword,
                "detected_by": "blocklist_keyword",
            }

    if not best_match:
        return None

    # Build context excerpt
    excerpt = text.strip()
    context = text.strip()[:500]

    incident = Incident(
        meeting_id=meeting_id,
        utterance_id=utterance_id,
        speaker_label=speaker_label,
        transcript_excerpt=excerpt,
        transcript_context=context,
        severity=best_match["severity"],
        pattern_type=best_match["pattern_type"],
        confidence=best_match["confidence"],
        detected_by=best_match["detected_by"],
        status=IncidentStatus.PENDING,
        timestamp_offset=timestamp_offset,
    )
    db.add(incident)
    await db.flush()

    logger.warning(
        "Incident detected in meeting %s: %s (%s) — '%s...'",
        meeting_id,
        best_match["severity"].value,
        best_match["pattern_type"].value,
        excerpt[:80],
    )

    # Try to send email alert
    try:
        meeting_result = await db.execute(select(Meeting).where(Meeting.id == meeting_id))
        meeting = meeting_result.scalar_one_or_none()
        if meeting:
            # In a full implementation, fetch org admin emails from DB
            pass
    except Exception:
        pass

    return incident
