# XSIS - Anonymous Forum Platform

A privacy-focused, anonymous forum platform built with FastAPI, PostgreSQL, and Redis. Designed for secure, anonymous discussions with strong privacy protections and modern security features.

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🎉 **Current Status: Phase 2 Complete!**

**✅ PHASE 1 - COMPLETED**
- User Authentication System
- Email Verification
- Database Foundation
- Docker Infrastructure

**✅ PHASE 2 - COMPLETED** 
- File Upload System with Security
- Private Messaging System
- Enhanced Database Schema
- Advanced API Endpoints

**🚀 READY FOR PHASE 3**
- Real-time Notifications (WebSocket)
- Advanced Search & Filtering
- User Profiles & Preferences
- Content Moderation Tools

---

## 🚀 **Features**

### **✅ Core Functionality (Phase 1)**
- ✅ **User Registration & Authentication** with email verification
- ✅ **Anonymous Posting** capabilities
- ✅ **JWT-based Authentication** with secure token handling
- ✅ **Email Verification System** with HTML templates
- ✅ **Password Reset** functionality
- ✅ **Thread & Reply System** with full CRUD operations
- ✅ **Category-based Organization**
- ✅ **Forum Management** with pagination and search

### **✅ Advanced Features (Phase 2)**
- ✅ **File Upload System** - Images, documents, archives with validation
- ✅ **File Attachments** - Attach files to threads, posts, and messages
- ✅ **Private Messaging** - Full messaging system with conversations
- ✅ **Message Search** - Search through private messages
- ✅ **Enhanced Database** - New models and relationships
- ✅ **Security Controls** - File type validation, size limits, access control

### **Privacy & Security**
- 🔒 **Email Hashing** - Emails stored as SHA-256 hashes for privacy
- 🔒 **Strong Password Requirements** - Comprehensive validation
- 🔒 **JWT Authentication** with configurable expiration
- 🔒 **Rate Limiting** - Built-in protection against abuse
- 🔒 **Input Validation** - Pydantic schemas with custom validators
- 🔒 **SQL Injection Protection** - SQLAlchemy ORM with parameterized queries
- 🔒 **Anonymous Identity Options** - Hide user identity on posts
- 🔒 **File Security** - Type validation, size limits, hash deduplication
- 🔒 **Access Control** - Public/private files, user permissions

## 🚀 **Quick Start**

### **Prerequisites**
- Docker & Docker Compose
- Python 3.11+ (for local development)

### **Docker Setup (Recommended)**

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/xsis.git
   cd xsis
   ```

2. **Start all services:**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

3. **Verify deployment:**
   ```bash
   curl http://localhost:8000/health
   # Should return: {"status":"healthy","timestamp":...,"environment":"development"}
   ```

4. **Access API documentation:**
   ```
   http://localhost:8000/docs
   ```

## 📋 **API Endpoints**

### **Authentication**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/v1/auth/register` | Register new user | ❌ |
| `POST` | `/api/v1/auth/login` | User login | ❌ |
| `POST` | `/api/v1/auth/verify-email` | Verify email address | ❌ |
| `GET` | `/api/v1/auth/me` | Get current user info | ✅ |

### **Forum Management**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `GET` | `/api/v1/forum/categories` | List all categories | ❌ |
| `POST` | `/api/v1/forum/categories` | Create new category | ✅ |
| `GET` | `/api/v1/forum/threads` | List threads with pagination | ❌ |
| `POST` | `/api/v1/forum/threads` | Create new thread | ✅ |
| `GET` | `/api/v1/forum/posts` | List posts with pagination | ❌ |
| `POST` | `/api/v1/forum/posts` | Create new post | ✅ |
| `POST` | `/api/v1/forum/search` | Search threads and posts | ❌ |

### **File Management (Phase 2)**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/v1/files/upload` | Upload file (images, docs, archives) | ✅ |
| `GET` | `/api/v1/files/my-files` | List user's uploaded files | ✅ |
| `GET` | `/api/v1/files/{file_id}` | Get file information | ❌* |
| `GET` | `/api/v1/files/{file_id}/download` | Download file | ❌* |
| `DELETE` | `/api/v1/files/{file_id}` | Delete file | ✅ |
| `POST` | `/api/v1/files/attach/thread/{thread_id}` | Attach file to thread | ✅ |
| `POST` | `/api/v1/files/attach/post/{post_id}` | Attach file to post | ✅ |

### **Private Messaging (Phase 2)**
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| `POST` | `/api/v1/messages/send` | Send private message | ✅ |
| `GET` | `/api/v1/messages/inbox` | Get inbox messages | ✅ |
| `GET` | `/api/v1/messages/sent` | Get sent messages | ✅ |
| `GET` | `/api/v1/messages/conversation/{user_id}` | Get conversation with user | ✅ |
| `GET` | `/api/v1/messages/unread-count` | Get unread message count | ✅ |
| `POST` | `/api/v1/messages/search` | Search messages | ✅ |

*_Auth required for private files_

## 🗄️ **Database Schema**

### **Core Tables (Phase 1)**
- **users** - User accounts with hashed emails
- **categories** - Forum categories
- **threads** - Discussion threads
- **posts** - Thread replies and comments
- **private_messages** - Direct user messaging

### **Enhanced Tables (Phase 2)**
- **file_uploads** - File metadata and storage info
- **thread_attachments** - Files attached to threads
- **post_attachments** - Files attached to posts
- **message_attachments** - Files attached to messages

## 🐳 **Docker Commands**

```bash
# Start all services
docker-compose -f docker-compose.dev.yml up -d

# View container status
docker-compose -f docker-compose.dev.yml ps

# View logs
docker-compose -f docker-compose.dev.yml logs

# Stop all services
docker-compose -f docker-compose.dev.yml down

# Rebuild after code changes
docker-compose -f docker-compose.dev.yml up -d --build
```

## 🚀 **GitHub Setup & Deployment**

### **Initial GitHub Setup**

1. **Create GitHub repository:**
   - Go to GitHub and create a new repository named `xsis`
   - Don't initialize with README (we already have one)

2. **Initialize and push:**
   ```bash
   git init
   git add .
   git commit -m "Phase 2 complete: File uploads and private messaging"
   git remote add origin https://github.com/YOUR_USERNAME/xsis.git
   git branch -M main
   git push -u origin main
   ```

### **Resuming Development Later**

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/xsis.git
   cd xsis
   ```

2. **Start the application:**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

3. **Verify everything works:**
   ```bash
   curl http://localhost:8000/health
   ```

## 🎯 **Development Roadmap**

### **✅ Phase 1: Foundation (COMPLETED)**
- ✅ User authentication system
- ✅ Email verification
- ✅ Basic forum structure
- ✅ Docker containerization

### **✅ Phase 2: Advanced Features (COMPLETED)**
- ✅ File upload system with security
- ✅ Private messaging system
- ✅ File attachments for threads/posts/messages
- ✅ Enhanced database schema

### **🚀 Phase 3: Real-time & Enhancement (NEXT)**
- [ ] WebSocket integration for real-time notifications
- [ ] Advanced search with full-text capabilities
- [ ] User profiles and preferences
- [ ] Content moderation tools

### **🔮 Phase 4: Advanced Privacy & Scaling**
- [ ] End-to-end encryption for messages
- [ ] Advanced anonymity features
- [ ] Horizontal scaling capabilities
- [ ] Mobile API optimizations

## 🔒 **Security Features**

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Email address hashing for privacy
- ✅ Input validation and sanitization
- ✅ SQL injection protection
- ✅ File type and size validation
- ✅ Access control for file downloads
- ✅ Message privacy controls

## 📊 **File Upload Specifications (Phase 2)**

### **Supported File Types**
- **Images**: JPEG, PNG, GIF, WebP, SVG (max 10MB)
- **Documents**: PDF, TXT, DOC, DOCX, XLS, XLSX (max 50MB)
- **Archives**: ZIP, RAR, 7Z (max 100MB)

### **Security Features**
- File type validation using MIME types
- Size limits per file category
- SHA-256 hash deduplication
- Organized storage: `uploads/YYYY/MM/filename`
- Access control (public/private files)

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Commit your changes: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

## 📝 **License**

This project is licensed under the MIT License.

---

**🎉 Phase 2 Complete! Ready for Phase 3 Development**

**Built with ❤️ for privacy and anonymity**