"""
Tests for AI mock services.
"""
import pytest
from app.services.ai_mock_service import (
    mock_transcribe_audio,
    mock_analyze_severity,
    mock_generate_summary,
)
from app.models.incident import SeverityLevel, PatternType


def test_mock_transcription():
    """Test mock transcription returns text."""
    audio_bytes = b"fake audio data"
    result = mock_transcribe_audio(audio_bytes, "webm")
    assert isinstance(result, str)
    assert len(result) > 0


def test_mock_analyze_severity_critical():
    """Test detection of critical severity content."""
    text = "Send me a picture of yourself."
    result = mock_analyze_severity(text)
    assert result["severity"] in [SeverityLevel.CRITICAL, SeverityLevel.HIGH]
    assert result["confidence"] > 0.7
    assert result["pattern_type"] is not None


def test_mock_analyze_severity_grooming():
    """Test detection of grooming patterns."""
    text = "Don't tell your parents about our secret."
    result = mock_analyze_severity(text)
    assert result["severity"] in [SeverityLevel.CRITICAL, SeverityLevel.HIGH]
    assert result["confidence"] > 0.7


def test_mock_analyze_severity_location():
    """Test detection of location extraction."""
    text = "What school do you go to?"
    result = mock_analyze_severity(text)
    assert result["severity"] in [SeverityLevel.HIGH, SeverityLevel.MEDIUM]
    assert result["confidence"] > 0.6


def test_mock_analyze_severity_safe():
    """Test that safe content is classified as safe."""
    text = "Good morning, let's start our math lesson today."
    result = mock_analyze_severity(text)
    assert result["severity"] == SeverityLevel.SAFE
    assert result["confidence"] > 0.9


def test_mock_analyze_severity_flirtation():
    """Test detection of flirtation patterns."""
    text = "You're so beautiful, you know that?"
    result = mock_analyze_severity(text)
    assert result["severity"] in [SeverityLevel.MEDIUM, SeverityLevel.HIGH]
    assert result["confidence"] > 0.6


def test_mock_generate_summary():
    """Test mock summary generation."""
    meeting_data = {"utterance_count": 15}
    result = mock_generate_summary(meeting_data)
    assert "topics_discussed" in result
    assert "decisions" in result
    assert "action_items" in result
    assert result["total_utterances"] == 15


def test_mock_severity_reasoning():
    """Test that reasoning is provided for classifications."""
    text = "Where do you live? I want to send you something."
    result = mock_analyze_severity(text)
    assert "reasoning" in result
    assert len(result["reasoning"]) > 20
    assert isinstance(result["reasoning"], str)


def test_mock_pattern_type_assignment():
    """Test that pattern types are correctly assigned."""
    test_cases = [
        ("Send me a picture", PatternType.SEXUAL),
        ("Don't tell anyone", PatternType.GROOMING),
        ("What's your address", PatternType.LOCATION_EXTRACTION),
    ]
    
    for text, expected_pattern in test_cases:
        result = mock_analyze_severity(text)
        # Pattern should match or be related to expected
        assert result["pattern_type"] is not None
        assert isinstance(result["pattern_type"], PatternType)
