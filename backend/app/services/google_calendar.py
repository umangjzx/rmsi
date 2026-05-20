import logging
from datetime import datetime, timedelta
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)


def _get_credentials():
    """Build Google OAuth credentials from settings."""
    from google.oauth2.credentials import Credentials
    # For server-to-server or when using a stored refresh token
    # In a full implementation, you'd store per-user refresh tokens in the DB
    if not settings.GOOGLE_CALENDAR_ENABLED:
        return None
    return None  # Placeholder: actual auth uses OAuth flow per-user


def build_google_auth_url(state: str) -> str:
    """Build the Google OAuth authorization URL."""
    from google_auth_oauthlib.flow import Flow

    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise RuntimeError("Google OAuth credentials not configured")

    client_config = {
        "web": {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [settings.GOOGLE_REDIRECT_URI],
        }
    }

    flow = Flow.from_client_config(
        client_config,
        scopes=["https://www.googleapis.com/auth/calendar.events"],
        redirect_uri=settings.GOOGLE_REDIRECT_URI,
        state=state,
    )
    auth_url, _ = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        prompt="consent",
    )
    return auth_url


def exchange_code_for_credentials(code: str, state: str):
    """Exchange OAuth authorization code for credentials."""
    from google_auth_oauthlib.flow import Flow

    client_config = {
        "web": {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [settings.GOOGLE_REDIRECT_URI],
        }
    }

    flow = Flow.from_client_config(
        client_config,
        scopes=["https://www.googleapis.com/auth/calendar.events"],
        redirect_uri=settings.GOOGLE_REDIRECT_URI,
        state=state,
    )
    flow.fetch_token(code=code)
    return flow.credentials


def create_gmeet_event(
    credentials_dict: dict,
    title: str,
    description: str,
    start_time: datetime,
    end_time: datetime,
    attendees: Optional[list[str]] = None,
) -> dict:
    """Create a Google Calendar event with a Google Meet conference."""
    from googleapiclient.discovery import build
    from google.oauth2.credentials import Credentials

    creds = Credentials(
        token=credentials_dict["token"],
        refresh_token=credentials_dict.get("refresh_token"),
        token_uri=credentials_dict["token_uri"],
        client_id=credentials_dict["client_id"],
        client_secret=credentials_dict["client_secret"],
        scopes=credentials_dict["scopes"],
    )

    service = build("calendar", "v3", credentials=creds)

    event_body = {
        "summary": title,
        "description": description,
        "start": {
            "dateTime": start_time.isoformat(),
            "timeZone": "UTC",
        },
        "end": {
            "dateTime": end_time.isoformat(),
            "timeZone": "UTC",
        },
        "conferenceData": {
            "createRequest": {
                "requestId": f"rmsi-{start_time.timestamp()}",
                "conferenceSolutionKey": {"type": "hangoutsMeet"},
            }
        },
        "reminders": {
            "useDefault": False,
            "overrides": [
                {"method": "popup", "minutes": 10},
            ],
        },
    }

    if attendees:
        event_body["attendees"] = [{"email": e} for e in attendees]

    event = service.events().insert(
        calendarId="primary",
        body=event_body,
        conferenceDataVersion=1,
    ).execute()

    # Extract Google Meet link with fallback logic
    gmeet_link = (
        event.get("hangoutLink") or
        event.get("conferenceData", {}).get("entryPoints", [{}])[0].get("uri")
    )

    if not gmeet_link:
        logger.error("Google Meet link not found in event response: %s", event)
        raise RuntimeError("Google failed to generate a Meet link for this event")

    return {
        "event_id": event["id"],
        "gmeet_link": gmeet_link,
        "html_link": event.get("htmlLink"),
    }


def delete_gmeet_event(credentials_dict: dict, event_id: str) -> bool:
    """Delete a Google Calendar event."""
    from googleapiclient.discovery import build
    from google.oauth2.credentials import Credentials

    creds = Credentials(
        token=credentials_dict["token"],
        refresh_token=credentials_dict.get("refresh_token"),
        token_uri=credentials_dict["token_uri"],
        client_id=credentials_dict["client_id"],
        client_secret=credentials_dict["client_secret"],
        scopes=credentials_dict["scopes"],
    )

    service = build("calendar", "v3", credentials=creds)
    try:
        service.events().delete(calendarId="primary", eventId=event_id).execute()
        return True
    except Exception as e:
        logger.error("Failed to delete calendar event %s: %s", event_id, e)
        return False
