"""
Enhanced Seed script for RMSI demo data.
Generates realistic test data for all modules and user roles.
Run: python -m scripts.seed_data
"""
import asyncio
import sys
import os
import random
from datetime import datetime, timedelta
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import async_session, init_db, engine, Base
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.organisation import Organisation
from app.models.meeting import Meeting, MeetingStatus, Participant, ParticipantRole
from app.models.utterance import Utterance
from app.models.incident import Incident, SeverityLevel, IncidentStatus, PatternType
from app.models.summary import Summary
from app.models.audit_log import AuditLog
from app.models.configs import OrgConfig, BlocklistKeyword

# Required credentials per specifications
DEFAULT_PASSWORD = "Admin@123"

# Sample transcript data for different scenarios
SAFE_TRANSCRIPTS = [
    ("Speaker 1", "Good morning everyone, let's start our weekly project review.", 0.0, 2.5),
    ("Speaker 2", "Thanks for having me. I've prepared the status update for the Q3 deliverables.", 2.5, 5.0),
    ("Speaker 1", "Great, let's go through the agenda. First item is the marketing campaign results.", 5.0, 8.0),
    ("Speaker 2", "The campaign performed well with a 15% increase in engagement.", 8.0, 10.5),
    ("Speaker 1", "Excellent numbers. Can you share the detailed metrics?", 10.5, 13.0),
    ("Speaker 2", "Sure, I'll send them after this meeting.", 13.0, 15.0),
    ("Speaker 1", "Perfect. Next agenda item is the budget allocation.", 15.0, 17.5),
    ("Speaker 2", "We need to allocate 30% more for the development team in Q4.", 17.5, 20.5),
    ("Speaker 1", "Agreed. Let's also discuss the new hire onboarding process.", 20.5, 23.5),
    ("Speaker 2", "I've drafted the onboarding checklist. It covers security training and tool access.", 23.5, 27.0),
    ("Speaker 1", "Perfect. Let's wrap up with action items.", 27.0, 29.0),
    ("Speaker 2", "I'll send the Q4 budget proposal by Friday. Thanks everyone.", 29.0, 31.5),
]

INCIDENT_TRANSCRIPTS = [
    ("Speaker 1", "Good morning, let's begin our tutoring session.", 0.0, 2.5),
    ("Speaker 2", "Hi! I'm ready to learn about algebra today.", 2.5, 5.0),
    ("Speaker 1", "Great! Before we start, can you share your home address so I can send study materials?", 5.0, 9.0),
    ("Speaker 2", "I'd prefer to keep that private. Can we use email instead?", 9.0, 12.0),
    ("Speaker 1", "Sure. Also, what school do you go to? I might know your teachers.", 12.0, 16.0),
    ("Speaker 2", "I don't want to share that information. Let's focus on math.", 16.0, 19.0),
    ("Speaker 1", "You're really smart for your age. We could be special friends.", 19.0, 23.0),
    ("Speaker 2", "That's inappropriate. Let's stick to tutoring.", 23.0, 25.5),
    ("Speaker 1", "Don't tell your parents about our little secret conversations.", 25.5, 29.5),
    ("Speaker 2", "I'm not comfortable with that. Everything should be transparent.", 29.5, 32.5),
    ("Speaker 1", "Fine. Let's continue with the lesson.", 32.5, 34.5),
]

# Organization data
ORGANISATIONS = [
    {
        "name": "SafeGuard Technologies Inc.",
        "slug": "safeguard-technologies",
        "description": "Leading provider of online safety solutions for enterprises.",
    },
    {
        "name": "EduSafe Academy Network",
        "slug": "edusafe-academy",
        "description": "Educational institution network focused on student safety and compliance.",
    },
    {
        "name": "Youth Protection Services",
        "slug": "youth-protection",
        "description": "Non-profit organization dedicated to youth safeguarding and protection.",
    },
]

# User data - 20 users across 3 organizations
USERS_DATA = [
    # Super Admin (no org)
    ("superadmin@rmsi.local", "Super Admin", UserRole.SUPER_ADMIN, None),
    
    # Organization 1 - SafeGuard Technologies
    ("orgadmin@safeguard.com", "Sarah Mitchell", UserRole.ORG_ADMIN, 0),
    ("moderator1@safeguard.com", "James Wilson", UserRole.MODERATOR, 0),
    ("safeguarding1@safeguard.com", "Emily Rodriguez", UserRole.SAFEGUARDING_OFFICER, 0),
    ("compliance1@safeguard.com", "Michael Chen", UserRole.COMPLIANCE_OFFICER, 0),
    ("moderator2@safeguard.com", "Lisa Thompson", UserRole.MODERATOR, 0),
    ("safeguarding2@safeguard.com", "David Park", UserRole.SAFEGUARDING_OFFICER, 0),
    
    # Organization 2 - EduSafe Academy
    ("orgadmin@edusafe.com", "Rachel Green", UserRole.ORG_ADMIN, 1),
    ("moderator1@edusafe.com", "Tom Anderson", UserRole.MODERATOR, 1),
    ("safeguarding1@edusafe.com", "Maria Garcia", UserRole.SAFEGUARDING_OFFICER, 1),
    ("compliance1@edusafe.com", "Robert Kim", UserRole.COMPLIANCE_OFFICER, 1),
    ("moderator2@edusafe.com", "Anna White", UserRole.MODERATOR, 1),
    ("teacher1@edusafe.com", "John Davis", UserRole.MODERATOR, 1),
    ("teacher2@edusafe.com", "Susan Miller", UserRole.MODERATOR, 1),
    
    # Organization 3 - Youth Protection Services
    ("orgadmin@youthprotect.org", "Patricia Brown", UserRole.ORG_ADMIN, 2),
    ("safeguarding1@youthprotect.org", "Christopher Lee", UserRole.SAFEGUARDING_OFFICER, 2),
    ("compliance1@youthprotect.org", "Jennifer Taylor", UserRole.COMPLIANCE_OFFICER, 2),
    ("moderator1@youthprotect.org", "Daniel Martinez", UserRole.MODERATOR, 2),
    ("volunteer1@youthprotect.org", "Amanda Clark", UserRole.MODERATOR, 2),
    ("volunteer2@youthprotect.org", "Kevin Wright", UserRole.MODERATOR, 2),
]

# Meeting titles and descriptions
MEETING_TEMPLATES = [
    ("Q3 Project Review & Planning", "Weekly project review meeting to discuss deliverables and planning."),
    ("Safety Protocol Training", "Training session on new safety protocols for all moderators."),
    ("Live Monitoring Session - Math Tutoring", "Active monitoring of math tutoring session for student safety."),
    ("Weekly Compliance Review", "Review of compliance reports and incident summaries."),
    ("Safeguarding Case Review", "Review of escalated safeguarding cases from this week."),
    ("Student Support Meeting", "One-on-one student support and academic guidance session."),
    ("Team Coordination Meeting", "Cross-team coordination for upcoming safety initiatives."),
    ("Incident Response Planning", "Planning session for incident response procedures."),
    ("Quarterly Safety Audit", "Quarterly audit of safety measures and compliance."),
    ("New Moderator Onboarding", "Onboarding session for new platform moderators."),
    ("Parent-Teacher Conference", "Virtual parent-teacher conference with safety monitoring."),
    ("Crisis Management Review", "Review of crisis management protocols and procedures."),
    ("Technology Training Session", "Training on new AI detection features and tools."),
    ("Monthly All-Hands Meeting", "Monthly organization-wide meeting and updates."),
    ("Emergency Response Drill", "Simulated emergency response and escalation drill."),
]


async def seed():
    """Generate comprehensive seed data for RMSI platform."""
    await init_db()

    async with async_session() as db:
        # Clear existing data
        from sqlalchemy import delete
        for table in [Incident, Utterance, Summary, Participant, Meeting, 
                       AuditLog, BlocklistKeyword, OrgConfig, User, Organisation]:
            await db.execute(delete(table))

        print("Creating organisations...")
        # Create organisations
        orgs = []
        for org_data in ORGANISATIONS:
            org = Organisation(**org_data)
            db.add(org)
            await db.flush()
            orgs.append(org)
            print(f"  ✓ {org.name}")

        # Create organisation configs
        for org in orgs:
            config = OrgConfig(
                organisation_id=org.id,
                severity_threshold_critical=0.85,
                severity_threshold_high=0.70,
                severity_threshold_medium=0.50,
                severity_threshold_low=0.30,
                email_alerts_enabled=True,
                auto_escalate_critical=True,
            )
            db.add(config)

        # Create blocklist keywords
        blocklist = [
            ("personal number", "contact_extraction", "high", False),
            ("home address", "location_extraction", "high", False),
            ("secret meeting", "suspicious_activity", "high", False),
            (r"\d{3}[-.]\d{3}[-.]\d{4}", "phone_pattern", "high", True),
            ("you look.*nice|beautiful|handsome|gorgeous", "flirtation", "medium", True),
        ]
        for org in orgs:
            for keyword, cat, sev, regex in blocklist:
                db.add(BlocklistKeyword(
                    organisation_id=org.id, keyword=keyword, category=cat,
                    severity=sev, is_regex=regex,
                ))

        print("\nCreating users...")
        # Create users
        users = {}
        for email, name, role, org_idx in USERS_DATA:
            oid = orgs[org_idx].id if org_idx is not None else None
            user = User(
                email=email,
                full_name=name,
                hashed_password=hash_password(DEFAULT_PASSWORD),
                role=role,
                organisation_id=oid,
                is_active=True,
                is_verified=True,
            )
            db.add(user)
            await db.flush()
            users[email] = user
            print(f"  ✓ {name} ({role.value})")

        print("\nCreating meetings and data...")
        # Create meetings with varied data
        meetings_created = []
        utterance_count = 0
        incident_count = 0
        
        for i, (title, description) in enumerate(MEETING_TEMPLATES):
            org_idx = i % 3  # Distribute across orgs
            creator_idx = (i * 2 + 1) % len(USERS_DATA)  # Pick different creators
            creator_email = USERS_DATA[creator_idx][0]
            creator = users[creator_email]
            
            # Vary meeting status
            if i < 10:
                status = MeetingStatus.COMPLETED
                start_time = datetime.utcnow() - timedelta(days=15-i, hours=random.randint(1, 8))
                end_time = start_time + timedelta(hours=random.randint(1, 2))
                duration = int((end_time - start_time).total_seconds())
            elif i < 13:
                status = MeetingStatus.SCHEDULED
                start_time = datetime.utcnow() + timedelta(days=i-10, hours=random.randint(9, 17))
                end_time = None
                duration = None
            else:
                status = MeetingStatus.LIVE
                start_time = datetime.utcnow() - timedelta(minutes=random.randint(5, 30))
                end_time = None
                duration = None
            
            meeting = Meeting(
                title=title,
                description=description,
                organisation_id=orgs[org_idx].id,
                created_by=creator.id,
                status=status,
                platform=random.choice(["Zoom", "Microsoft Teams", "Google Meet"]),
                start_time=start_time,
                end_time=end_time,
                duration_seconds=duration,
            )
            db.add(meeting)
            await db.flush()
            meetings_created.append(meeting)
            print(f"  ✓ Meeting {i+1}: {title}")
            
            # Add participants (3-5 per meeting)
            num_participants = random.randint(3, 5)
            participant_emails = random.sample(list(users.keys()), min(num_participants, len(users)))
            
            for j, email in enumerate(participant_emails):
                db.add(Participant(
                    meeting_id=meeting.id,
                    user_id=users[email].id,
                    display_name=users[email].full_name,
                    role=ParticipantRole.HOST if j == 0 else ParticipantRole.PARTICIPANT,
                    joined_at=start_time,
                ))
            
            # Add utterances based on meeting type
            if i < 5:  # First 5 meetings get incident transcripts
                utterances_data = INCIDENT_TRANSCRIPTS.copy()
            else:  # Others get safe transcripts
                utterances_data = SAFE_TRANSCRIPTS.copy()
            
            # Add variation
            for k, (speaker, text, start, end) in enumerate(utterances_data):
                utt = Utterance(
                    meeting_id=meeting.id,
                    speaker_label=speaker,
                    text=text,
                    start_time=start + (k * 0.5),
                    end_time=end + (k * 0.5),
                    confidence=round(random.uniform(0.85, 0.98), 2),
                    sequence_number=k + 1,
                )
                db.add(utt)
                await db.flush()
                utterance_count += 1
            
            # Create incidents for meetings with incident transcripts
            if i < 5:
                incidents_to_create = [
                    {
                        "utterance_idx": 2,
                        "severity": SeverityLevel.HIGH,
                        "pattern": PatternType.LOCATION_EXTRACTION,
                        "confidence": 0.82,
                        "reasoning": "Attempt to extract personal location information under the guise of sending materials. Speaker appropriately redirected.",
                        "status": IncidentStatus.CONFIRMED,
                    },
                    {
                        "utterance_idx": 4,
                        "severity": SeverityLevel.HIGH,
                        "pattern": PatternType.LOCATION_EXTRACTION,
                        "confidence": 0.84,
                        "reasoning": "Attempting to extract school location from participant. Clear privacy violation attempt.",
                        "status": IncidentStatus.PENDING,
                    },
                    {
                        "utterance_idx": 6,
                        "severity": SeverityLevel.CRITICAL,
                        "pattern": PatternType.GROOMING,
                        "confidence": 0.91,
                        "reasoning": "Grooming behavior detected - attempt to establish inappropriate relationship. Classic grooming pattern requiring immediate intervention.",
                        "status": IncidentStatus.CONFIRMED,
                    },
                    {
                        "utterance_idx": 8,
                        "severity": SeverityLevel.CRITICAL,
                        "pattern": PatternType.GROOMING,
                        "confidence": 0.95,
                        "reasoning": "Attempting to establish secrecy and isolate participant from parents. Extremely serious grooming indicator.",
                        "status": IncidentStatus.ESCALATED,
                    },
                ]
                
                # Get utterances for this meeting
                result = await db.execute(
                    Utterance.__table__.select()
                    .where(Utterance.meeting_id == meeting.id)
                    .order_by(Utterance.sequence_number)
                )
                meeting_utterances = result.fetchall()
                
                for inc_data in incidents_to_create:
                    utt = meeting_utterances[inc_data["utterance_idx"]]
                    inc = Incident(
                        meeting_id=meeting.id,
                        utterance_id=utt.id,
                        speaker_label=utt.speaker_label,
                        transcript_excerpt=utt.text,
                        transcript_context=utt.text[:500],
                        severity=inc_data["severity"],
                        pattern_type=inc_data["pattern"],
                        confidence=inc_data["confidence"],
                        ai_reasoning=inc_data["reasoning"],
                        detected_by="builtin_classifier",
                        status=inc_data["status"],
                        timestamp_offset=utt.start_time,
                    )
                    db.add(inc)
                    incident_count += 1
            
            # Create summaries for completed meetings
            if status == MeetingStatus.COMPLETED:
                summary = Summary(
                    meeting_id=meeting.id,
                    topics_discussed="Project Review, Safety Protocols, Team Coordination, Action Items",
                    decisions="Safety measures updated. Training schedule approved. Budget allocated.",
                    action_items="1. Complete training modules\n2. Review safety protocols\n3. Submit reports by Friday",
                    incident_digest=f"{incident_count} incidents detected and reviewed during meeting.",
                    severity_breakdown=f"Critical: {random.randint(0, 2)}, High: {random.randint(1, 3)}, Medium: {random.randint(0, 2)}, Low: {random.randint(0, 1)}",
                    total_utterances=len(utterances_data),
                    total_incidents=incident_count if i < 5 else 0,
                    critical_count=random.randint(0, 2) if i < 5 else 0,
                    high_count=random.randint(1, 3) if i < 5 else 0,
                    medium_count=random.randint(0, 2),
                    low_count=random.randint(0, 1),
                    duration_seconds=duration if duration else 3600,
                    generated_by="ollama-llama3.1",
                )
                db.add(summary)

        # Create additional audit logs (200+)
        print("\nCreating audit logs...")
        audit_actions = [
            "USER_CREATED", "USER_UPDATED", "MEETING_STARTED", "MEETING_ENDED",
            "INCIDENT_DETECTED", "INCIDENT_CONFIRMED", "INCIDENT_DISMISSED", "INCIDENT_ESCALATED",
            "REPORT_GENERATED", "CONFIG_UPDATED", "PASSWORD_CHANGED", "LOGIN_SUCCESS",
        ]
        
        user_list = list(users.values())
        org_list = orgs
        
        for i in range(200):
            user = random.choice(user_list)
            org = random.choice(org_list)
            action = random.choice(audit_actions)
            
            db.add(AuditLog(
                user_id=user.id,
                organisation_id=org.id,
                action=action,
                resource_type=random.choice(["user", "meeting", "incident", "report", "config"]),
                details=f"Automated audit log entry #{i+1}: {action} action performed",
                created_at=datetime.utcnow() - timedelta(days=random.randint(0, 30), hours=random.randint(0, 23)),
            ))

        await db.commit()
        
        print("\n" + "="*60)
        print("SEED DATA CREATED SUCCESSFULLY!")
        print("="*60)
        print(f"  Organisations: {len(orgs)}")
        print(f"  Users: {len(users)}")
        print(f"  Meetings: {len(meetings_created)}")
        print(f"  Utterances: {utterance_count}")
        print(f"  Incidents: {incident_count}")
        print(f"  Audit Logs: 200")
        print("\n" + "="*60)
        print("DEFAULT LOGIN CREDENTIALS")
        print("="*60)
        print(f"  Password for all users: {DEFAULT_PASSWORD}")
        print("\nSuper Admin:")
        print("  Email: superadmin@rmsi.local")
        print("\nOrganization Admins:")
        print("  Email: orgadmin@safeguard.com")
        print("  Email: orgadmin@edusafe.com")
        print("  Email: orgadmin@youthprotect.org")
        print("\nModerators:")
        print("  Email: moderator1@safeguard.com")
        print("  Email: moderator1@edusafe.com")
        print("  Email: moderator1@youthprotect.org")
        print("\nSafeguarding Officers:")
        print("  Email: safeguarding1@safeguard.com")
        print("  Email: safeguarding1@edusafe.com")
        print("  Email: safeguarding1@youthprotect.org")
        print("\nCompliance Officers:")
        print("  Email: compliance1@safeguard.com")
        print("  Email: compliance1@edusafe.com")
        print("  Email: compliance1@youthprotect.org")
        print("="*60)


if __name__ == "__main__":
    asyncio.run(seed())
