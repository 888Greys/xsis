# Development Guide

## Project Structure

```
xsis/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application entry point
│   ├── config.py               # Configuration management
│   ├── database.py             # Database connection and session
│   │
│   ├── api/                    # API route handlers
│   │   ├── __init__.py
│   │   └── auth.py             # Authentication endpoints
│   │
│   ├── core/                   # Core utilities
│   │   ├── __init__.py
│   │   ├── security.py         # JWT, password hashing, auth
│   │   └── email.py            # Email service and templates
│   │
│   ├── models/                 # SQLAlchemy database models
│   │   ├── __init__.py
│   │   ├── user.py             # User model
│   │   └── forum.py            # Forum-related models
│   │
���   ├── schemas/                # Pydantic schemas for validation
│   │   ├── __init__.py
│   │   └── user.py             # User-related schemas
│   │
│   └── services/               # Business logic layer
│       ├── __init__.py
│       └── auth_service.py     # Authentication business logic
│
├── alembic/                    # Database migrations
│   ├── env.py                  # Alembic environment
│   ├── script.py.mako          # Migration template
│   └── versions/               # Migration files
│
├── docker-compose.dev.yml      # Development Docker setup
├── Dockerfile                  # Container definition
├── requirements.txt            # Python dependencies
├── alembic.ini                 # Alembic configuration
├── run.py                      # Development server runner
├── .env.example                # Environment variables template
├── .gitignore                  # Git ignore rules
└── README.md                   # Project documentation
```

## Development Setup

### Local Development

1. **Create virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

2. **Install dependencies:**
```bash
pip install -r requirements.txt
```

3. **Setup environment:**
```bash
cp .env.example .env
# Edit .env with your local settings
```

4. **Start databases:**
```bash
# Option 1: Use Docker for databases only
docker-compose -f docker-compose.dev.yml up -d postgres redis

# Option 2: Install locally
# PostgreSQL and Redis on your system
```

5. **Run migrations:**
```bash
alembic upgrade head
```

6. **Start development server:**
```bash
python run.py
```

### Docker Development

```bash
# Start all services
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop services
docker-compose -f docker-compose.dev.yml down
```

## Code Style and Standards

### Python Code Style
- Follow PEP 8
- Use type hints for all functions
- Maximum line length: 88 characters (Black formatter)
- Use docstrings for all public functions and classes

### Example Function:
```python
def create_user(user_data: UserRegistration, db: Session) -> User:
    """
    Create a new user with email verification.
    
    Args:
        user_data: User registration data
        db: Database session
        
    Returns:
        Created user instance
        
    Raises:
        HTTPException: If username or email already exists
    """
    # Implementation here
    pass
```

### Import Organization:
```python
# Standard library imports
import os
from datetime import datetime
from typing import Optional

# Third-party imports
from fastapi import FastAPI, HTTPException
from sqlalchemy.orm import Session

# Local imports
from app.models.user import User
from app.schemas.user import UserRegistration
```

## Database Development

### Creating New Models

1. **Add model to appropriate file in `app/models/`:**
```python
class NewModel(Base):
    __tablename__ = "new_models"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
```

2. **Import in `app/models/__init__.py`:**
```python
from .user import User
from .forum import Category, Thread, Post
from .new_model import NewModel  # Add this
```

3. **Generate migration:**
```bash
alembic revision --autogenerate -m "Add new model"
```

4. **Review and apply migration:**
```bash
# Review the generated migration file
alembic upgrade head
```

### Migration Best Practices

- Always review auto-generated migrations
- Add meaningful migration messages
- Test migrations on development data
- Never edit applied migrations
- Use `alembic downgrade` for rollbacks

## API Development

### Adding New Endpoints

1. **Create schema in `app/schemas/`:**
```python
class NewItemCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
```

2. **Add business logic in `app/services/`:**
```python
class NewItemService:
    @staticmethod
    def create_item(item_data: NewItemCreate, db: Session) -> NewItem:
        # Business logic here
        pass
```

3. **Create API routes in `app/api/`:**
```python
@router.post("/items", response_model=NewItemResponse)
def create_item(
    item_data: NewItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return NewItemService.create_item(item_data, db)
```

4. **Include router in `app/main.py`:**
```python
from app.api.new_items import router as items_router
app.include_router(items_router, prefix="/api/v1")
```

## Testing

### Running Tests
```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run all tests
pytest

# Run with coverage
pytest --cov=app

# Run specific test file
pytest tests/test_auth.py
```

### Writing Tests
```python
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_register_user():
    response = client.post(
        "/api/v1/auth/register",
        json={
            "username": "testuser",
            "email": "test@example.com",
            "password": "TestPass123!",
            "confirm_password": "TestPass123!"
        }
    )
    assert response.status_code == 201
    assert "user_id" in response.json()
```

## Environment Configuration

### Development (.env)
```env
DEBUG=true
ENVIRONMENT=development
DATABASE_URL=postgresql://user:pass@localhost:5432/forum_db
SECRET_KEY=dev-secret-key
```

### Production
```env
DEBUG=false
ENVIRONMENT=production
DATABASE_URL=postgresql://user:pass@prod-db:5432/forum_db
SECRET_KEY=super-secure-production-key
```

## Debugging

### Common Issues

1. **Database Connection Errors:**
```bash
# Check if PostgreSQL is running
docker-compose -f docker-compose.dev.yml ps postgres

# Check logs
docker logs forum_postgres
```

2. **Migration Errors:**
```bash
# Check current migration status
alembic current

# View migration history
alembic history

# Rollback if needed
alembic downgrade -1
```

3. **Import Errors:**
```bash
# Ensure PYTHONPATH is set
export PYTHONPATH="${PYTHONPATH}:$(pwd)"
```

### Logging

The application uses Python's logging module:
```python
import logging

logger = logging.getLogger(__name__)
logger.info("User registered successfully")
logger.error("Database connection failed")
```

## Performance Optimization

### Database Optimization
- Use database indexes appropriately
- Implement connection pooling
- Use async database operations where possible
- Monitor query performance

### API Optimization
- Implement response caching with Redis
- Use background tasks for heavy operations
- Implement proper pagination
- Use database query optimization

## Security Considerations

### Development Security
- Never commit secrets to version control
- Use environment variables for configuration
- Implement proper input validation
- Use HTTPS in production
- Regular dependency updates

### Code Review Checklist
- [ ] No hardcoded secrets
- [ ] Proper error handling
- [ ] Input validation implemented
- [ ] Authentication/authorization checked
- [ ] Database queries optimized
- [ ] Tests written and passing

## Deployment

### Building for Production
```bash
# Build Docker image
docker build -t xsis-forum:latest .

# Run production container
docker run -d \
  --name xsis-forum \
  -p 8000:8000 \
  --env-file .env.production \
  xsis-forum:latest
```

### Health Monitoring
- Monitor `/health` endpoint
- Set up logging aggregation
- Implement error tracking
- Monitor database performance

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Follow code style guidelines
4. Write tests for new functionality
5. Update documentation
6. Submit pull request

### Commit Message Format
```
type(scope): description

feat(auth): add password reset functionality
fix(db): resolve connection pool issue
docs(api): update authentication examples
```

## Useful Commands

```bash
# Development
python run.py                           # Start dev server
alembic upgrade head                    # Apply migrations
alembic revision --autogenerate -m ""   # Create migration

# Docker
docker-compose -f docker-compose.dev.yml up -d    # Start services
docker-compose -f docker-compose.dev.yml logs -f  # View logs
docker-compose -f docker-compose.dev.yml down     # Stop services

# Database
docker exec -it forum_postgres psql -U forum_user -d forum_db  # Connect to DB
docker exec -it forum_redis redis-cli                          # Connect to Redis

# Testing
pytest                                  # Run tests
pytest --cov=app                       # Run with coverage
pytest -v tests/test_auth.py           # Run specific tests
```