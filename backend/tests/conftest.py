"""
Pytest configuration and fixtures for RMSI backend tests.
"""
import asyncio
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.organisation import Organisation

# Test database URL (in-memory SQLite)
TEST_DATABASE_URL = "sqlite+aiosqlite://"


@pytest.fixture(scope="session")
def event_loop():
    """Create an instance of the default event loop for the test session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture(scope="function")
async def test_engine():
    """Create a test database engine."""
    engine = create_async_engine(
        TEST_DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest_asyncio.fixture(scope="function")
async def test_db(test_engine) -> AsyncSession:
    """Create a test database session."""
    async_session = async_sessionmaker(
        test_engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        yield session


@pytest_asyncio.fixture(scope="function")
async def client(test_db):
    """Create a test HTTP client."""
    def override_get_db():
        yield test_db

    app.dependency_overrides[get_db] = override_get_db
    
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    
    app.dependency_overrides.clear()


@pytest_asyncio.fixture(scope="function")
async def test_user(test_db: AsyncSession):
    """Create a test user."""
    user = User(
        email="test@rmsi.local",
        full_name="Test User",
        hashed_password=hash_password("Test@123"),
        role=UserRole.MODERATOR,
        is_active=True,
        is_verified=True,
    )
    test_db.add(user)
    await test_db.commit()
    await test_db.refresh(user)
    return user


@pytest_asyncio.fixture(scope="function")
async def test_org(test_db: AsyncSession):
    """Create a test organisation."""
    org = Organisation(
        name="Test Organisation",
        slug="test-org",
        description="Test organisation for automated tests",
    )
    test_db.add(org)
    await test_db.commit()
    await test_db.refresh(org)
    return org


@pytest_asyncio.fixture(scope="function")
async def auth_headers(client: AsyncClient, test_user: User):
    """Get authentication headers for a test user."""
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "test@rmsi.local", "password": "Test@123"},
    )
    data = response.json()
    return {"Authorization": f"Bearer {data['access_token']}"}
