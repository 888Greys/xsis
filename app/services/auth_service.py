"""
Authentication service for user registration, login, and verification
"""
from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User
from app.schemas.user import UserRegistration, UserLogin
from app.core.security import verify_password, get_password_hash, create_access_token
from app.core.email import email_service
from app.config import settings


class AuthService:
    """Authentication service class"""
    
    @staticmethod
    async def register_user(user_data: UserRegistration, db: Session) -> dict:
        """
        Register a new user with email verification
        """
        # Check if username already exists
        existing_user = db.query(User).filter(User.username == user_data.username).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already registered"
            )
        
        # Check if email already exists (using hashed email)
        email_hash = User.hash_email(user_data.email)
        existing_email = db.query(User).filter(User.email_hash == email_hash).first()
        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create new user
        verification_token = User.generate_token()
        verification_expires = datetime.utcnow() + timedelta(hours=24)
        
        new_user = User(
            username=user_data.username,
            email_hash=email_hash,
            password_hash=get_password_hash(user_data.password),
            verification_token=verification_token,
            verification_expires=verification_expires,
            is_active=False,  # Will be activated after email verification
            is_verified=False
        )
        
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        # Send verification email
        email_sent = await email_service.send_verification_email(
            to_email=user_data.email,
            username=user_data.username,
            token=verification_token
        )
        
        if not email_sent:
            # If email fails, we should still allow the user to exist
            # but they'll need to request verification again
            pass
        
        return {
            "message": "Registration successful. Please check your email to verify your account.",
            "user_id": new_user.id,
            "email_sent": email_sent
        }
    
    @staticmethod
    def authenticate_user(login_data: UserLogin, db: Session) -> Optional[User]:
        """
        Authenticate user credentials
        """
        user = db.query(User).filter(User.username == login_data.username).first()
        
        if not user:
            return None
        
        if not verify_password(login_data.password, user.password_hash):
            return None
        
        if user.is_banned:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account has been banned"
            )
        
        return user
    
    @staticmethod
    def login_user(login_data: UserLogin, db: Session) -> dict:
        """
        Login user and return access token
        """
        user = AuthService.authenticate_user(login_data, db)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Account not activated. Please verify your email.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Update last login
        user.last_login = datetime.utcnow()
        user.last_activity = datetime.utcnow()
        db.commit()
        
        # Create access token
        access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
        access_token = create_access_token(
            data={"sub": user.username, "user_id": user.id},
            expires_delta=access_token_expires
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": settings.access_token_expire_minutes * 60,
            "user": {
                "id": user.id,
                "username": user.username,
                "is_verified": user.is_verified
            }
        }
    
    @staticmethod
    def verify_email(token: str, db: Session) -> dict:
        """
        Verify user email with token
        """
        user = db.query(User).filter(User.verification_token == token).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid verification token"
            )
        
        if user.verification_expires < datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Verification token has expired"
            )
        
        # Activate user account
        user.is_active = True
        user.is_verified = True
        user.verification_token = None
        user.verification_expires = None
        
        db.commit()
        
        return {"message": "Email verified successfully. Your account is now active."}
    
    @staticmethod
    async def resend_verification(username: str, db: Session) -> dict:
        """
        Resend verification email
        """
        user = db.query(User).filter(User.username == username).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        if user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Account is already verified"
            )
        
        # Generate new verification token
        verification_token = User.generate_token()
        verification_expires = datetime.utcnow() + timedelta(hours=24)
        
        user.verification_token = verification_token
        user.verification_expires = verification_expires
        
        db.commit()
        
        # We need the original email to send verification
        # In a real implementation, you might want to store encrypted email
        # For now, we'll return a message asking user to contact support
        
        return {
            "message": "New verification token generated. Please contact support to receive the verification email."
        }
    
    @staticmethod
    async def request_password_reset(email: str, db: Session) -> dict:
        """
        Request password reset
        """
        email_hash = User.hash_email(email)
        user = db.query(User).filter(User.email_hash == email_hash).first()
        
        # Always return success message for security (don't reveal if email exists)
        if not user:
            return {
                "message": "If an account with this email exists, a password reset link has been sent."
            }
        
        # Generate reset token
        reset_token = User.generate_token()
        reset_expires = datetime.utcnow() + timedelta(hours=1)
        
        user.reset_token = reset_token
        user.reset_expires = reset_expires
        
        db.commit()
        
        # Send password reset email
        email_sent = await email_service.send_password_reset_email(
            to_email=email,
            username=user.username,
            token=reset_token
        )
        
        return {
            "message": "If an account with this email exists, a password reset link has been sent.",
            "email_sent": email_sent
        }
    
    @staticmethod
    def reset_password(token: str, new_password: str, db: Session) -> dict:
        """
        Reset password with token
        """
        user = db.query(User).filter(User.reset_token == token).first()
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid reset token"
            )
        
        if user.reset_expires < datetime.utcnow():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reset token has expired"
            )
        
        # Update password
        user.password_hash = get_password_hash(new_password)
        user.reset_token = None
        user.reset_expires = None
        
        db.commit()
        
        return {"message": "Password reset successfully"}


# Global auth service instance
auth_service = AuthService()