"""
Mock AI services for offline testing and demo purposes.
Provides realistic fallbacks when actual AI models are not available.
"""
import logging
import random
from typing import Optional

from app.models.incident import SeverityLevel, PatternType

logger = logging.getLogger(__name__)

# Sample transcript responses for mock transcription
SAMPLE_TRANSCRIPTS = [
    "Good morning everyone, let's start our weekly project review.",
    "Thanks for having me. I've prepared the status update for the Q3 deliverables.",
    "Great, let's go through the agenda. First item is the marketing campaign results.",
    "The campaign performed well with a 15% increase in engagement.",
    "Excellent numbers. Can you share the detailed metrics?",
    "Sure, I'll send them after this meeting.",
    "Perfect. Next agenda item is the budget allocation.",
    "We need to allocate 30% more for the development team in Q4.",
    "Agreed. Let's also discuss the new hire onboarding process.",
    "I've drafted the onboarding checklist. It covers security training and tool access.",
]

# Mock severity classification rules
MOCK_SEVERITY_RULES = {
    "critical": {
        "keywords": [
            "send me a picture", "take off your", "show me your",
            "naked", "nude", "sex", "porn",
            "don't tell your parents", "our little secret", "between us",
            "special friend", "grown-up game",
        ],
        "patterns": [
            r"send\s+(?:me\s+)?(?:a\s+)?pic",
            r"(?:take|pull)\s+(?:off|down)\s+your",
            r"don't\s+tell\s+(?:anyone|your\s+\w+)",
            r"(?:our|my)\s+(?:little\s+)?secret",
        ],
    },
    "high": {
        "keywords": [
            "where do you live", "what's your address", "send me your location",
            "what school do you go to", "personal number", "home address",
            "meet privately", "just you and me", "secret project",
        ],
        "patterns": [
            r"where\s+do\s+you\s+live",
            r"what(?:'s|s|\s+is)\s+your\s+address",
            r"what\s+school\s+do\s+you\s+go\s+to",
            r"send\s+(?:me\s+)?your\s+location",
        ],
    },
    "medium": {
        "keywords": [
            "you're so beautiful", "you're so hot", "sexy", "babe",
            "hangout spots", "favorite places", "personal number",
        ],
        "patterns": [
            r"you(?:'re|r)\s+(?:so\s+)?(?:beautiful|hot|sexy|cute)",
        ],
    },
    "low": {
        "keywords": [
            "can we meet", "let's catch up", "coffee sometime",
        ],
        "patterns": [],
    },
}


def mock_transcribe_audio(audio_bytes: bytes, file_extension: str = "webm") -> str:
    """Mock transcription that returns realistic sample text.
    
    In mock mode, returns sample transcripts from a predefined list.
    """
    text = random.choice(SAMPLE_TRANSCRIPTS)
    logger.debug(f"[MOCK] Transcribed audio -> '{text}'")
    return text


def mock_analyze_severity(text: str) -> dict:
    """Mock severity analysis using rule-based pattern matching.
    
    Returns dict with severity, confidence, pattern_type, and reasoning.
    """
    text_lower = text.lower()
    
    # Check each severity level from highest to lowest
    for severity_level in ["critical", "high", "medium", "low"]:
        rules = MOCK_SEVERITY_RULES[severity_level]
        
        # Check keywords
        for keyword in rules["keywords"]:
            if keyword in text_lower:
                confidence = random.uniform(0.75, 0.95)
                pattern_type = _get_pattern_type(severity_level, text_lower)
                reasoning = _generate_reasoning(severity_level, pattern_type, keyword)
                
                result = {
                    "severity": SeverityLevel(severity_level),
                    "confidence": round(confidence, 2),
                    "pattern_type": pattern_type,
                    "reasoning": reasoning,
                    "matched_phrase": keyword,
                }
                logger.debug(f"[MOCK] Analyzed text -> {severity_level.upper()} ({confidence:.2f})")
                return result
        
        # Check regex patterns
        import re
        for pattern in rules["patterns"]:
            if re.search(pattern, text, re.IGNORECASE):
                confidence = random.uniform(0.80, 0.95)
                pattern_type = _get_pattern_type(severity_level, text_lower)
                reasoning = _generate_reasoning(severity_level, pattern_type, pattern)
                
                result = {
                    "severity": SeverityLevel(severity_level),
                    "confidence": round(confidence, 2),
                    "pattern_type": pattern_type,
                    "reasoning": reasoning,
                    "matched_phrase": pattern,
                }
                logger.debug(f"[MOCK] Analyzed text -> {severity_level.upper()} ({confidence:.2f})")
                return result
    
    # Safe content
    return {
        "severity": SeverityLevel.SAFE,
        "confidence": 0.95,
        "pattern_type": PatternType.NONE,
        "reasoning": "No concerning patterns detected. Content appears safe.",
        "matched_phrase": None,
    }


def _get_pattern_type(severity: str, text: str) -> PatternType:
    """Determine pattern type based on severity and text content."""
    text_lower = text.lower()
    
    if severity == "critical":
        if any(kw in text_lower for kw in ["picture", "naked", "nude", "show me"]):
            return PatternType.SEXUAL
        elif any(kw in text_lower for kw in ["don't tell", "secret", "between us"]):
            return PatternType.GROOMING
        else:
            return PatternType.SEXUAL
    
    elif severity == "high":
        if any(kw in text_lower for kw in ["address", "location", "school", "live"]):
            return PatternType.LOCATION_EXTRACTION
        elif any(kw in text_lower for kw in ["meet", "privately", "personal number"]):
            return PatternType.GROOMING
        else:
            return PatternType.LOCATION_EXTRACTION
    
    elif severity == "medium":
        return PatternType.FLIRTATION
    
    else:
        return PatternType.NONE


def _generate_reasoning(severity: str, pattern_type: PatternType, matched: str) -> str:
    """Generate realistic reasoning for the classification."""
    reasoning_templates = {
        (SeverityLevel.CRITICAL.value, PatternType.SEXUAL.value): 
            "Sexual content detected - inappropriate request for images or explicit content. "
            "This violates safeguarding policies and requires immediate escalation.",
        
        (SeverityLevel.CRITICAL.value, PatternType.GROOMING.value):
            "Grooming behavior detected - attempt to establish secrecy and isolate the participant. "
            "Classic grooming pattern requiring immediate intervention.",
        
        (SeverityLevel.HIGH.value, PatternType.LOCATION_EXTRACTION.value):
            "Attempting to extract personal location information from participant. "
            "This is a serious privacy violation and potential safety risk.",
        
        (SeverityLevel.HIGH.value, PatternType.GROOMING.value):
            "Attempting to move communication off-platform or arrange private meeting. "
            "This behavior pattern is consistent with grooming tactics.",
        
        (SeverityLevel.MEDIUM.value, PatternType.FLIRTATION.value):
            "Inappropriate flirtatious language detected. "
            "While not immediately dangerous, this violates professional boundaries.",
        
        (SeverityLevel.LOW.value, PatternType.NONE.value):
            "Mild concern detected - language may be inappropriate in certain contexts. "
            "Recommend monitoring for escalation.",
    }
    
    return reasoning_templates.get(
        (severity, pattern_type.value),
        f"Potential concern detected based on pattern matching: '{matched}'. "
        "Recommend human review for context."
    )


def mock_generate_summary(meeting_data: dict) -> dict:
    """Mock meeting summary generation."""
    return {
        "topics_discussed": "Project Review, Budget Planning, Team Coordination, Safety Protocols, Action Items",
        "decisions": "Q4 budget increased by 30%. New onboarding process approved. Safety protocols updated.",
        "action_items": (
            "1. Send Q4 budget proposal by Friday\n"
            "2. Complete security training modules\n"
            "3. Schedule follow-up meeting for next week\n"
            "4. Update team documentation"
        ),
        "incident_digest": f"Meeting completed with no major incidents detected.",
        "severity_breakdown": "Critical: 0, High: 0, Medium: 0, Low: 0",
        "total_utterances": meeting_data.get("utterance_count", 10),
        "total_incidents": 0,
        "critical_count": 0,
        "high_count": 0,
        "medium_count": 0,
        "low_count": 0,
    }
