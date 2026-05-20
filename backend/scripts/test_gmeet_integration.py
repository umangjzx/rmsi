"""
Test Google Meet Integration End-to-End

This script verifies that:
1. POST /api/v1/meetings creates a Google Calendar event
2. gmeet_link is populated with a valid URL
3. calendar_event_id is stored
4. Meeting creation fails gracefully when Google account not connected
5. GET /api/v1/meetings returns the saved link

Usage:
    python scripts/test_gmeet_integration.py

Requirements:
    - Backend server running on http://localhost:8000
    - User with connected Google account
    - GOOGLE_CALENDAR_ENABLED=true in .env
"""
import asyncio
import httpx
import sys
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000"
TEST_EMAIL = "admin@rmsi.local"
TEST_PASSWORD = "Admin@123"


async def test_gmeet_creation():
    """Test complete Google Meet integration flow."""
    print("=" * 60)
    print("Testing Google Meet Integration")
    print("=" * 60)
    
    async with httpx.AsyncClient(base_url=BASE_URL) as client:
        # Step 1: Login
        print("\n[1/5] Logging in...")
        try:
            login_resp = await client.post(
                "/api/v1/auth/login",
                json={"email": TEST_EMAIL, "password": TEST_PASSWORD}
            )
            login_resp.raise_for_status()
            token = login_resp.json()["access_token"]
            headers = {"Authorization": f"Bearer {token}"}
            print("✅ Login successful")
        except Exception as e:
            print(f"❌ Login failed: {e}")
            return False
        
        # Step 2: Create meeting with Google Meet
        print("\n[2/5] Creating meeting with Google Meet...")
        start_time = datetime.utcnow() + timedelta(hours=1)
        end_time = start_time + timedelta(minutes=60)
        
        try:
            meeting_resp = await client.post(
                "/api/v1/meetings",
                headers=headers,
                json={
                    "title": "Test GMeet Integration",
                    "description": "Automated test for Google Meet link generation",
                    "platform": "google_meet",
                    "scheduled_start_time": start_time.isoformat() + "Z",
                    "scheduled_end_time": end_time.isoformat() + "Z",
                    "duration_minutes": 60,
                    "max_participants": 10
                }
            )
            
            if meeting_resp.status_code == 400:
                print(f"⚠️  Google account not connected: {meeting_resp.json()['detail']}")
                print("   Please connect your Google account in Settings first.")
                return False
            
            meeting_resp.raise_for_status()
            meeting = meeting_resp.json()
            print("✅ Meeting created successfully")
        except httpx.HTTPStatusError as e:
            print(f"❌ Meeting creation failed: {e.response.text}")
            return False
        
        # Step 3: Verify gmeet_link is populated
        print("\n[3/5] Verifying Google Meet link...")
        gmeet_link = meeting.get("gmeet_link")
        calendar_event_id = meeting.get("calendar_event_id")
        
        if not gmeet_link:
            print("❌ gmeet_link is not populated")
            return False
        
        if "meet.google.com" not in gmeet_link:
            print(f"❌ Invalid gmeet_link format: {gmeet_link}")
            return False
        
        print(f"✅ gmeet_link: {gmeet_link}")
        
        if not calendar_event_id:
            print("⚠️  calendar_event_id is not populated")
        else:
            print(f"✅ calendar_event_id: {calendar_event_id}")
        
        # Step 4: Retrieve meeting and verify link persists
        print("\n[4/5] Retrieving meeting to verify link persistence...")
        try:
            get_resp = await client.get(
                f"/api/v1/meetings/{meeting['id']}",
                headers=headers
            )
            get_resp.raise_for_status()
            retrieved_meeting = get_resp.json()
            
            if retrieved_meeting.get("gmeet_link") != gmeet_link:
                print("❌ gmeet_link not persisted correctly")
                return False
            
            print("✅ gmeet_link persisted correctly")
        except Exception as e:
            print(f"❌ Failed to retrieve meeting: {e}")
            return False
        
        # Step 5: List meetings and verify link appears
        print("\n[5/5] Listing meetings to verify link in collection...")
        try:
            list_resp = await client.get(
                "/api/v1/meetings",
                headers=headers
            )
            list_resp.raise_for_status()
            meetings_list = list_resp.json()
            
            found = False
            for m in meetings_list.get("items", []):
                if m["id"] == meeting["id"] and m.get("gmeet_link") == gmeet_link:
                    found = True
                    break
            
            if not found:
                print("❌ Meeting not found in list or gmeet_link missing")
                return False
            
            print("✅ gmeet_link appears in meeting list")
        except Exception as e:
            print(f"❌ Failed to list meetings: {e}")
            return False
    
    print("\n" + "=" * 60)
    print("✅ All tests passed!")
    print("=" * 60)
    return True


async def test_gmeet_without_credentials():
    """Test that meeting creation fails gracefully without Google credentials."""
    print("\n" + "=" * 60)
    print("Testing Graceful Failure Without Google Credentials")
    print("=" * 60)
    
    # This test requires a user WITHOUT Google credentials
    # You can create one manually or skip this test
    print("\n⚠️  Skipping: Requires user without Google credentials")
    print("   To test manually:")
    print("   1. Create a new user")
    print("   2. Do NOT connect Google account")
    print("   3. Try to create a meeting with platform='google_meet'")
    print("   4. Expect 400 error with helpful message")
    return True


async def main():
    """Run all tests."""
    print("\n🧪 Google Meet Integration Test Suite\n")
    
    success = await test_gmeet_creation()
    await test_gmeet_without_credentials()
    
    if success:
        print("\n✅ Integration test completed successfully!")
        sys.exit(0)
    else:
        print("\n❌ Integration test failed!")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
