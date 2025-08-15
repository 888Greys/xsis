# XSIS API Documentation

## Base URL
```
http://localhost:8000
```

## Authentication
The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Response Format
All API responses follow this format:
```json
{
  "data": {},
  "message": "Success message",
  "status": "success|error"
}
```

## Error Handling
Error responses include detailed information:
```json
{
  "detail": "Error description",
  "errors": [
    {
      "field": "username",
      "message": "Username already exists"
    }
  ]
}
```

## Endpoints

### Authentication

#### Register User
```http
POST /api/v1/auth/register
```

**Request Body:**
```json
{
  "username": "string (3-50 chars, alphanumeric + underscore/hyphen)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, strong password)",
  "confirm_password": "string (must match password)"
}
```

**Response:**
```json
{
  "message": "Registration successful. Please check your email to verify your account.",
  "user_id": 1,
  "email_sent": true
}
```

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one digit
- At least one special character

#### Login
```http
POST /api/v1/auth/login
```

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "expires_in": 1800,
  "user": {
    "id": 1,
    "username": "testuser",
    "is_verified": true
  }
}
```

#### Verify Email
```http
POST /api/v1/auth/verify-email
```

**Request Body:**
```json
{
  "token": "string (verification token from email)"
}
```

**Response:**
```json
{
  "message": "Email verified successfully. Your account is now active."
}
```

#### Forgot Password
```http
POST /api/v1/auth/forgot-password
```

**Request Body:**
```json
{
  "email": "string (valid email)"
}
```

**Response:**
```json
{
  "message": "If an account with this email exists, a password reset link has been sent.",
  "email_sent": true
}
```

#### Reset Password
```http
POST /api/v1/auth/reset-password
```

**Request Body:**
```json
{
  "token": "string (reset token from email)",
  "new_password": "string (strong password)",
  "confirm_password": "string (must match new_password)"
}
```

**Response:**
```json
{
  "message": "Password reset successfully"
}
```

#### Get Current User
```http
GET /api/v1/auth/me
```

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "id": 1,
  "username": "testuser",
  "is_active": true,
  "is_verified": true,
  "created_at": "2024-01-01T00:00:00Z",
  "last_activity": "2024-01-01T12:00:00Z"
}
```

#### Check Username Availability
```http
GET /api/v1/auth/check-username/{username}
```

**Response:**
```json
{
  "available": true
}
```

Or if unavailable:
```json
{
  "available": false,
  "reason": "Username is already taken"
}
```

#### Logout
```http
POST /api/v1/auth/logout
```

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "message": "Successfully logged out"
}
```

### System Endpoints

#### Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": 1640995200.0,
  "environment": "development"
}
```

#### API Information
```http
GET /
```

**Response:**
```json
{
  "message": "Anonymous Forum API",
  "version": "1.0.0",
  "docs": "/docs",
  "health": "/health"
}
```

## Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Internal Server Error |

## Rate Limiting

The API implements rate limiting to prevent abuse:
- Registration: 5 requests per hour per IP
- Login: 10 requests per minute per IP
- General API: 100 requests per hour per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Examples

### Complete Registration Flow

1. **Check username availability:**
```bash
curl "http://localhost:8000/api/v1/auth/check-username/newuser"
```

2. **Register user:**
```bash
curl -X POST "http://localhost:8000/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "email": "user@example.com",
    "password": "SecurePass123!",
    "confirm_password": "SecurePass123!"
  }'
```

3. **Verify email** (use token from email):
```bash
curl -X POST "http://localhost:8000/api/v1/auth/verify-email" \
  -H "Content-Type: application/json" \
  -d '{
    "token": "verification-token-from-email"
  }'
```

4. **Login:**
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "password": "SecurePass123!"
  }'
```

5. **Access protected endpoint:**
```bash
curl -H "Authorization: Bearer <jwt-token>" \
  "http://localhost:8000/api/v1/auth/me"
```

## Interactive Documentation

Visit `http://localhost:8000/docs` for interactive Swagger UI documentation where you can test all endpoints directly in your browser.