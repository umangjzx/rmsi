import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
from jinja2 import Environment, FileSystemLoader, select_autoescape
from app.config import settings

logger = logging.getLogger(__name__)

TEMPLATE_DIR = "app/templates/emails"
jinja_env = Environment(
    loader=FileSystemLoader(TEMPLATE_DIR),
    autoescape=select_autoescape(["html", "xml"]),
)


def render_template(template_name: str, context: dict) -> str:
    template = jinja_env.get_template(template_name)
    return template.render(**context)


async def send_email(
    to_email: str,
    subject: str,
    html_content: str,
    from_email: Optional[str] = None,
) -> bool:
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.warning("SMTP not configured. Email not sent to %s: %s", to_email, subject)
        return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"[RMSI] {subject}"
    msg["From"] = from_email or settings.SMTP_FROM
    msg["To"] = to_email
    msg.attach(MIMEText(html_content, "html"))

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(msg["From"], msg["To"], msg.as_string())
        logger.info("Email sent to %s: %s", to_email, subject)
        return True
    except Exception as e:
        logger.error("Failed to send email to %s: %s", to_email, str(e))
        return False


async def send_welcome_email(to_email: str, full_name: str) -> bool:
    html = render_template("welcome.html", {"full_name": full_name, "app_name": settings.APP_NAME})
    return await send_email(to_email, f"Welcome to {settings.APP_NAME}", html)


async def send_meeting_invitation_email(
    to_email: str,
    meeting_title: str,
    description: str,
    start_time: str,
    duration_minutes: int,
    platform: str,
    gmeet_link: Optional[str] = None,
) -> bool:
    """Send meeting invitation email with Google Meet link."""
    html = render_template("meeting_invitation.html", {
        "meeting_title": meeting_title,
        "description": description,
        "start_time": start_time,
        "duration_minutes": duration_minutes,
        "platform": platform,
        "gmeet_link": gmeet_link,
        "app_name": settings.APP_NAME,
    })
    return await send_email(to_email, f"Meeting Invitation - {meeting_title}", html)


async def send_password_reset_email(to_email: str, full_name: str, reset_token: str) -> bool:
    reset_link = f"http://localhost:5173/reset-password?token={reset_token}"
    html = render_template("password_reset.html", {
        "full_name": full_name,
        "reset_link": reset_link,
        "app_name": settings.APP_NAME,
    })
    return await send_email(to_email, "Password Reset Request", html)


async def send_incident_alert_email(
    to_email: str,
    severity: str,
    transcript_excerpt: str,
    meeting_title: str,
    incident_id: str,
) -> bool:
    severity_colors = {
        "critical": "#DC2626",
        "high": "#EA580C",
        "medium": "#CA8A04",
        "low": "#2563EB",
    }
    color = severity_colors.get(severity.lower(), "#6B7280")
    html = render_template("incident_alert.html", {
        "severity": severity.upper(),
        "color": color,
        "transcript_excerpt": transcript_excerpt,
        "meeting_title": meeting_title,
        "dashboard_link": f"http://localhost:5173/incidents/{incident_id}",
        "app_name": settings.APP_NAME,
    })
    return await send_email(to_email, f"[{severity.upper()}] Safety Alert - {meeting_title}", html)


async def send_summary_email(
    to_email: str,
    meeting_title: str,
    summary_data: dict,
) -> bool:
    html = render_template("meeting_summary.html", {
        "meeting_title": meeting_title,
        **summary_data,
        "app_name": settings.APP_NAME,
    })
    return await send_email(to_email, f"Meeting Summary - {meeting_title}", html)
