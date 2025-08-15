# XSIS - Anonymous Forum Platform

A privacy-focused, anonymous forum platform built with FastAPI, PostgreSQL, and Redis. Designed for secure, anonymous discussions with strong privacy protections and modern security features.

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🚀 **Features**

### **Core Functionality**
- ✅ **User Registration & Authentication** with email verification
- ✅ **Anonymous Posting** capabilities
- ✅ **JWT-based Authentication** with secure token handling
- ✅ **Email Verification System** with HTML templates
- ✅ **Password Reset** functionality
- ✅ **Thread & Reply System** (ready for implementation)
- ✅ **Private Messaging** (schema ready)
- ✅ **Category-based Organization**

### **Privacy & Security**
- 🔒 **Email Hashing** - Emails stored as SHA-256 hashes for privacy
- 🔒 **Strong Password Requirements** - Comprehensive validation
- 🔒 **JWT Authentication** with configurable expiration
- 🔒 **Rate Limiting** - Built-in protection against abuse
- 🔒 **Input Validation** - Pydantic schemas with custom validators
- 🔒 **SQL Injection Protection** - SQLAlchemy ORM with parameterized queries
- 🔒 **Anonymous Identity Options** - Hide user identity on posts

### **Technical Features**
- ⚡ **FastAPI** - High-performance async API framework
- ⚡ **PostgreSQL** - Robust relational database with ACID compliance
- ⚡ **Redis** - Fast caching and session management
- ⚡ **Docker Support** - Complete containerization
- ⚡ **Database Migrations** - Alembic integration
- ⚡ **Health Checks** - Built-in monitoring endpoints
- ⚡ **API Documentation** - Auto-generated OpenAPI/Swagger docs

## 🏗️ **Architecture**

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────��───────┐
│   Frontend      │    │   FastAPI       │    │   PostgreSQL    │
│   (Future)      │◄──►│   Backend       │◄──►│   Database      │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Redis Cache   │
                       │   & Sessions    │
                       └─────────────────┘
```

## 🛠️ **Technology Stack**

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| **Backend** | FastAPI | 0.104+ | REST API framework |
| **Database** | PostgreSQL | 15+ | Primary data storage |
| **Cache** | Redis | 7+ | Session & caching |
| **Auth** | JWT + bcrypt | Latest | Authentication |
| **Email** | SMTP + HTML | - | Email verification |
| **Deployment** | Docker | Latest | Containerization |
| **Migration** | Alembic | 1.12+ | Database versioning |

## 🚀 **Quick Start**

### **Prerequisites**
- Docker & Docker Compose
- Python 3.11+ (for local development)
- PostgreSQL 15+ (if running locally)
- Redis 7+ (if running locally)

### **Option 1: Docker (Recommended)**

1. **Clone the repository:**
   ```bash
   git clone https://github.com/888Greys/xsis.git
   cd xsis
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

3. **Start all services:**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

4. **Verify deployment:**
   ```bash
   curl http://localhost:8000/health
   ```

### **Option 2: Local Development**

1. **Setup Python environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Setup databases:**
   ```bash
   # Start PostgreSQL and Redis locally
   # Update .env with local connection strings
   ```

3. **Run migrations:**
   ```bash
   alembic upgrade head
   ```

4. **Start the application:**
   ```bash
   python run.py
   ```

## 📋 **API Endpoints**

### **Authentication**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/v1/auth/register` | Register new user | ❌ |
| `POST` | `/api/v1/auth/login` | User login | ❌ |
| `POST` | `/api/v1/auth/verify-email` | Verify email address | ❌ |
| `POST` | `/api/v1/auth/forgot-password` | Request password reset | ❌ |
| `POST` | `/api/v1/auth/reset-password` | Reset password | ❌ |
| `GET` | `/api/v1/auth/me` | Get current user info | ✅ |
| `GET` | `/api/v1/auth/check-username/{username}` | Check username availability | ❌ |

### **System**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/docs` | API documentation |
| `GET` | `/` | API information |

## 🧪 **Testing the API**

### **Register a New User**
```bash
curl -X POST "http://localhost:8000/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "SecurePass123!",
    "confirm_password": "SecurePass123!"
  }'
```

### **Login**
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "SecurePass123!"
  }'
```

### **Check Username Availability**
```bash
curl "http://localhost:8000/api/v1/auth/check-username/newuser"
```

## ⚙️ **Configuration**

### **Environment Variables**

Create a `.env` file based on `.env.example`:

```env
# Database Configuration
DATABASE_URL=postgresql://forum_user:forum_password@localhost:5433/forum_db

# Security
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Email Configuration (for verification emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=noreply@yourforum.com

# Redis Configuration
REDIS_URL=redis://:redis_password@localhost:6380/0

# Application Settings
DEBUG=true
ENVIRONMENT=development
DOMAIN=localhost:8000
```

### **Email Setup (Gmail Example)**
1. Enable 2-factor authentication on Gmail
2. Generate an app-specific password
3. Use the app password in `SMTP_PASSWORD`

## 🗄️ **Database Schema**

### **Users Table**
- Privacy-focused design with hashed emails
- Email verification workflow
- Password reset functionality
- Anonymous posting options

### **Forum Structure** (Ready for Implementation)
- Categories for organizing discussions
- Threads with anonymous posting options
- Nested replies system
- Private messaging between users

## 🐳 **Docker Commands**

```bash
# Start all services
docker-compose -f docker-compose.dev.yml up -d

# View container status
docker-compose -f docker-compose.dev.yml ps

# View logs
docker logs forum_api
docker logs forum_postgres
docker logs forum_redis

# Stop all services
docker-compose -f docker-compose.dev.yml down

# Rebuild and restart
docker-compose -f docker-compose.dev.yml up -d --build

# View resource usage
docker stats
```

## 🔧 **Development**

### **Project Structure**
```
xsis/
├── app/
│   ├── api/                 # API route handlers
│   ├── core/                # Core utilities (security, email)
│   ├── models/              # Database models
│   ├── schemas/             # Pydantic schemas
│   ├── services/            # Business logic
│   ├── config.py            # Configuration
│   ├── database.py          # Database setup
│   └── main.py              # FastAPI application
├── alembic/                 # Database migrations
├── docker-compose.dev.yml   # Development Docker setup
├── Dockerfile               # Container definition
├── requirements.txt         # Python dependencies
├── run.py                   # Development server
└── README.md               # This file
```

### **Adding New Features**

1. **Create database models** in `app/models/`
2. **Add Pydantic schemas** in `app/schemas/`
3. **Implement business logic** in `app/services/`
4. **Create API routes** in `app/api/`
5. **Generate migrations**: `alembic revision --autogenerate -m "description"`
6. **Apply migrations**: `alembic upgrade head`

### **Code Style**
- Follow PEP 8 guidelines
- Use type hints throughout
- Document functions and classes
- Write comprehensive tests

## 🚀 **Deployment**

### **Production Checklist**
- [ ] Change `SECRET_KEY` to a secure random value
- [ ] Set `DEBUG=false`
- [ ] Configure production database
- [ ] Set up SSL/TLS certificates
- [ ] Configure email service
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

### **Environment-Specific Configs**
- **Development**: `docker-compose.dev.yml`
- **Production**: Update environment variables for production use

## 🔒 **Security Considerations**

### **Implemented Security Measures**
- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Email address hashing for privacy
- ✅ Input validation and sanitization
- ✅ SQL injection protection
- ✅ Rate limiting capabilities
- ✅ Secure headers and CORS configuration

### **Additional Security Recommendations**
- Use HTTPS in production
- Implement proper logging and monitoring
- Regular security audits
- Keep dependencies updated
- Use environment-specific secrets management

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Add tests for new functionality
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

## 📝 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ **Legal Notice**

This software is provided for educational and legitimate use only. Users are responsible for complying with all applicable laws and regulations. The developers are not responsible for any misuse of this software.

## 🆘 **Support**

- **Documentation**: Visit `/docs` endpoint when running
- **Health Check**: Visit `/health` endpoint
- **Issues**: Open an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions

## 🎯 **Roadmap**

### **Phase 1: Core Forum Features** (Next)
- [ ] Thread creation and management
- [ ] Post replies and nested comments
- [ ] Category management
- [ ] Search functionality

### **Phase 2: Advanced Features**
- [ ] Real-time notifications
- [ ] File upload support
- [ ] Advanced moderation tools
- [ ] User reputation system

### **Phase 3: Enhanced Privacy**
- [ ] Tor integration
- [ ] End-to-end encryption for messages
- [ ] Advanced anonymity features
- [ ] Content expiration

---

**Built with ❤️ for privacy and anonymity**