"""
User model for the forum application
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import hashlib
import secrets


class User(Base):
    """
    User model with privacy-focused design
    """
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email_hash = Column(String(64), unique=True, index=True, nullable=False)  # Hashed email for privacy
    password_hash = Column(String(255), nullable=False)
    
    # Account status
    is_active = Column(Boolean, default=False)  # Email verification required
    is_verified = Column(Boolean, default=False)
    is_banned = Column(Boolean, default=False)
    
    # Privacy settings
    show_online_status = Column(Boolean, default=False)
    allow_private_messages = Column(Boolean, default=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)
    last_activity = Column(DateTime(timezone=True), nullable=True)
    
    # Verification
    verification_token = Column(String(255), nullable=True)
    verification_expires = Column(DateTime(timezone=True), nullable=True)
    
    # Password reset
    reset_token = Column(String(255), nullable=True)
    reset_expires = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    posts = relationship("Post", back_populates="author", cascade="all, delete-orphan")
    threads = relationship("Thread", back_populates="author", cascade="all, delete-orphan")
    uploaded_files = relationship("FileUpload", back_populates="uploader")
    sent_messages = relationship("PrivateMessage", foreign_keys="PrivateMessage.sender_id", back_populates="sender")
    received_messages = relationship("PrivateMessage", foreign_keys="PrivateMessage.recipient_id", back_populates="recipient")
    
    @staticmethod
    def hash_email(email: str) -> str:
        """
        Hash email address for privacy
        Uses SHA-256 with a salt for security
        """
        salt = "forum_email_salt_2024"  # In production, use environment variable
        return hashlib.sha256(f"{email.lower()}{salt}".encode()).hexdigest()
    
    @staticmethod
    def generate_token() -> str:
        """Generate a secure random token"""
        return secrets.token_urlsafe(32)
    
    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}')>"