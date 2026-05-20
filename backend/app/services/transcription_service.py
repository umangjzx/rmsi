import os
import logging
import tempfile
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)

# Lazy-load the Whisper model on first use
_whisper_model = None


def get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        if settings.AI_MOCK_MODE:
            logger.info("AI Mock Mode enabled - using mock transcription service")
            return None
        from faster_whisper import WhisperModel
        logger.info(
            "Loading Whisper model '%s' on %s (%s)...",
            settings.WHISPER_MODEL,
            settings.WHISPER_DEVICE,
            settings.WHISPER_COMPUTE_TYPE,
        )
        _whisper_model = WhisperModel(
            settings.WHISPER_MODEL,
            device=settings.WHISPER_DEVICE,
            compute_type=settings.WHISPER_COMPUTE_TYPE,
        )
        logger.info("Whisper model loaded.")
    return _whisper_model


def transcribe_audio(audio_bytes: bytes, file_extension: str = "webm") -> str:
    """Transcribe audio bytes to text using faster-whisper or mock service.

    Args:
        audio_bytes: Raw audio file bytes (WebM/Opus, WAV, MP3, etc.)
        file_extension: File extension hint for the temp file.

    Returns:
        Transcribed text string.
    """
    # Use mock service if enabled
    if settings.AI_MOCK_MODE:
        from app.services.ai_mock_service import mock_transcribe_audio
        return mock_transcribe_audio(audio_bytes, file_extension)

    model = get_whisper_model()
    if model is None:
        logger.warning("Whisper model not loaded, using mock transcription")
        from app.services.ai_mock_service import mock_transcribe_audio
        return mock_transcribe_audio(audio_bytes, file_extension)

    with tempfile.NamedTemporaryFile(suffix=f".{file_extension}", delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        segments, info = model.transcribe(tmp_path, beam_size=5, vad_filter=True)
        text = " ".join(segment.text.strip() for segment in segments)
        logger.debug("Transcribed %s (%.1fs) -> '%s...'", info.language, info.duration, text[:60])
        return text
    except Exception as e:
        logger.error("Transcription failed: %s", e)
        return ""
    finally:
        try:
            os.remove(tmp_path)
        except OSError:
            pass
