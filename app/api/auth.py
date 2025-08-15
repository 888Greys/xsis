"""
Authentication API routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.user import (
    UserRegistration, UserLogin, UserResponse, Token,
    EmailVerification, PasswordReset, PasswordResetConfirm
)
from app.services.auth_service import auth_service
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserRegistration,
    db: Session = Depends(get_db)
):
    """
    Register a new user account
    
    - **username**: Unique username (3-50 characters, alphanumeric + underscore/hyphen)
    - **email**: Valid email address for verification
    - **password**: Strong password (min 8 chars, uppercase, lowercase, digit, special char)
    - **confirm_password**: Must match password
    
    Returns registration confirmation and sends verification email.
    """
    result = await auth_service.register_user(user_data, db)
    return result


@router.post("/login", response_model=Token)
def login(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):
    """
    Login with username and password
    
    - **username**: Your username
    - **password**: Your password
    
    Returns JWT access token for authenticated requests.
    """
    result = auth_service.login_user(login_data, db)
    return result


@router.post("/verify-email")
def verify_email(
    verification_data: EmailVerification,
    db: Session = Depends(get_db)
):
    """
    Verify email address with token from verification email
    
    - **token**: Verification token from email
    
    Activates the user account after successful verification.
    """
    result = auth_service.verify_email(verification_data.token, db)
    return result


@router.post("/resend-verification")
async def resend_verification(
    username: str,
    db: Session = Depends(get_db)
):
    """
    Resend verification email for unverified account
    
    - **username**: Username of the account to resend verification for
    """
    result = await auth_service.resend_verification(username, db)
    return result


@router.post("/forgot-password")
async def forgot_password(
    reset_data: PasswordReset,
    db: Session = Depends(get_db)
):
    """
    Request password reset email
    
    - **email**: Email address associated with the account
    
    Sends password reset link to email if account exists.
    """
    result = await auth_service.request_password_reset(reset_data.email, db)
    return result


@router.post("/reset-password")
def reset_password(
    reset_data: PasswordResetConfirm,
    db: Session = Depends(get_db)
):
    """
    Reset password with token from reset email
    
    - **token**: Reset token from email
    - **new_password**: New strong password
    - **confirm_password**: Must match new password
    """
    result = auth_service.reset_password(
        reset_data.token, 
        reset_data.new_password, 
        db
    )
    return result


@router.get("/me", response_model=UserResponse)
def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """
    Get current authenticated user information
    
    Requires valid JWT token in Authorization header.
    """
    return current_user


@router.post("/logout")
def logout():
    """
    Logout current user
    
    Note: With JWT tokens, logout is handled client-side by discarding the token.
    This endpoint exists for API consistency and future server-side token blacklisting.
    """
    return {"message": "Successfully logged out"}


@router.get("/check-username/{username}")
def check_username_availability(
    username: str,
    db: Session = Depends(get_db)
):
    """
    Check if username is available for registration
    
    - **username**: Username to check
    
    Returns availability status without revealing existing usernames.
    """
    if len(username) < 3 or len(username) > 50:
        return {"available": False, "reason": "Username must be 3-50 characters"}
    
    import re
    if not re.match(r'^[a-zA-Z0-9_-]+$', username):
        return {"available": False, "reason": "Username can only contain letters, numbers, underscores, and hyphens"}
    
    # Check reserved usernames
    reserved = ['admin', 'administrator', 'mod', 'moderator', 'root', 'system', 'anonymous']
    if username.lower() in reserved:
        return {"available": False, "reason": "This username is reserved"}
    
    # Check if username exists
    existing_user = db.query(User).filter(User.username == username).first()
    if existing_user:
        return {"available": False, "reason": "Username is already taken"}
    
    return {"available": True}