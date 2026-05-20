import os
import base64
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import socketio

from app.config import settings
from app.database import init_db, close_db, async_session
from app.api.v1.router import api_router
from app.services.transcription_service import transcribe_audio
from app.services.incident_detector import analyze_utterance
from app.models.utterance import Utterance
from app.models.meeting import Meeting

# Setup logging
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Socket.IO server for real-time monitoring
sio = socketio.AsyncServer(
    cors_allowed_origins=settings.CORS_ORIGINS,
    async_mode="asgi",
    logger=settings.DEBUG,
    engineio_logger=settings.DEBUG,
)

# In-memory tracking of active monitoring sessions per meeting
# Structure: { meeting_id: { "sid": socket_id, "sequence": int, "offset": float } }
active_monitors: dict[str, dict] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: startup and shutdown events."""
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")

    # Create required directories
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.REPORT_DIR, exist_ok=True)
    os.makedirs("app/templates/emails", exist_ok=True)

    # Initialize database
    await init_db()
    logger.info("Database initialized")

    yield

    # Shutdown
    await close_db()
    logger.info("Application shutdown complete")


fast_app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Real-Time Meeting Safety & Intelligence Platform",
    lifespan=lifespan,
    docs_url="/api/docs" if settings.DEBUG else None,
    redoc_url="/api/redoc" if settings.DEBUG else None,
)

# CORS
fast_app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
fast_app.include_router(api_router)


@fast_app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@fast_app.options("/collect")
async def collect_options():
    """Handle browser telemetry OPTIONS preflight requests. No-op endpoint."""
    return Response(status_code=204)


@fast_app.post("/collect")
async def collect_post():
    """Handle browser telemetry POST requests. No-op endpoint to silence logs."""
    return Response(status_code=204)


# Mount static uploads directory if it exists
uploads_path = os.path.abspath(settings.UPLOAD_DIR)
if os.path.isdir(uploads_path):
    fast_app.mount("/uploads", StaticFiles(directory=uploads_path), name="uploads")


# ---- Socket.IO Event Handlers ----

@sio.event
async def connect(sid, environ, auth):
    logger.info("Socket connected: %s", sid)


@sio.event
async def disconnect(sid):
    logger.info("Socket disconnected: %s", sid)
    # Clean up any active monitoring for this socket
    for meeting_id, info in list(active_monitors.items()):
        if info.get("sid") == sid:
            del active_monitors[meeting_id]
            logger.info("Monitoring stopped for meeting %s", meeting_id)


@sio.event
async def start_monitoring(sid, data):
    """Client starts monitoring a meeting."""
    meeting_id = data.get("meeting_id")
    if not meeting_id:
        await sio.emit("monitoring_error", {"error": "meeting_id required"}, to=sid)
        return

    active_monitors[meeting_id] = {
        "sid": sid,
        "sequence": 0,
        "offset": 0.0,
    }
    logger.info("Monitoring started for meeting %s by socket %s", meeting_id, sid)
    await sio.emit("monitoring_started", {"meeting_id": meeting_id}, to=sid)


@sio.event
async def stop_monitoring(sid, data):
    """Client stops monitoring a meeting."""
    meeting_id = data.get("meeting_id")
    if meeting_id and meeting_id in active_monitors:
        del active_monitors[meeting_id]
        logger.info("Monitoring stopped for meeting %s", meeting_id)
    await sio.emit("monitoring_stopped", {"meeting_id": meeting_id}, to=sid)


@sio.event
async def audio_chunk(sid, data):
    """Receive audio chunk from client, transcribe, detect incidents, broadcast."""
    meeting_id = data.get("meeting_id")
    chunk_b64 = data.get("chunk")
    speaker = data.get("speaker", "Unknown")
    duration = data.get("duration", 3.0)

    if not meeting_id or not chunk_b64:
        return

    if meeting_id not in active_monitors:
        await sio.emit("monitoring_error", {"error": "Monitoring not started"}, to=sid)
        return

    monitor = active_monitors[meeting_id]

    try:
        audio_bytes = base64.b64decode(chunk_b64)
    except Exception as e:
        logger.warning("Invalid audio chunk from %s: %s", sid, e)
        return

    # Transcribe
    text = transcribe_audio(audio_bytes, file_extension="webm")
    if not text.strip():
        return

    monitor["sequence"] += 1
    seq = monitor["sequence"]
    offset = monitor["offset"]
    monitor["offset"] += duration

    # Save utterance to database
    async with async_session() as db:
        try:
            utterance = Utterance(
                meeting_id=meeting_id,
                speaker_label=speaker,
                text=text,
                start_time=offset,
                end_time=offset + duration,
                sequence_number=seq,
            )
            db.add(utterance)
            await db.flush()

            # Get meeting for org ID
            meeting_result = await db.execute(
                select(Meeting).where(Meeting.id == meeting_id)
            )
            meeting = meeting_result.scalar_one_or_none()
            org_id = meeting.organisation_id if meeting else None

            # Detect incidents
            incident = await analyze_utterance(
                db=db,
                meeting_id=meeting_id,
                utterance_id=utterance.id,
                speaker_label=speaker,
                text=text,
                timestamp_offset=offset,
                organisation_id=org_id,
            )

            await db.commit()

            # Broadcast transcript to all clients monitoring this meeting
            await sio.emit("transcript", {
                "meeting_id": meeting_id,
                "utterance_id": utterance.id,
                "speaker": speaker,
                "text": text,
                "start_time": offset,
                "end_time": offset + duration,
                "sequence_number": seq,
                "severity": incident.severity.value if incident else "safe",
            }, room=meeting_id)

            if incident:
                await sio.emit("incident_alert", {
                    "meeting_id": meeting_id,
                    "incident_id": incident.id,
                    "severity": incident.severity.value,
                    "pattern_type": incident.pattern_type.value,
                    "speaker": speaker,
                    "text": text,
                    "confidence": incident.confidence,
                }, room=meeting_id)

        except Exception as e:
            logger.error("Error processing audio chunk: %s", e)
            await db.rollback()


@sio.event
async def join_room(sid, data):
    """Join a meeting room to receive real-time updates."""
    meeting_id = data.get("meeting_id")
    if meeting_id:
        await sio.enter_room(sid, meeting_id)
        logger.debug("Socket %s joined room %s", sid, meeting_id)


@sio.event
async def leave_room(sid, data):
    """Leave a meeting room."""
    meeting_id = data.get("meeting_id")
    if meeting_id:
        await sio.leave_room(sid, meeting_id)


# Wrap FastAPI with Socket.IO
app = socketio.ASGIApp(sio, other_asgi_app=fast_app)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
    )
