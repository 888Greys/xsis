"""
File upload and attachment models
"""
from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text, BigInteger
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class FileUpload(Base):
    """File upload model for attachments"""
    __tablename__ = "file_uploads"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(BigInteger, nullable=False)  # Size in bytes
    mime_type = Column(String(100), nullable=False)
    file_hash = Column(String(64), nullable=False, unique=True)  # SHA-256 hash
    
    # Metadata
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    upload_ip = Column(String(45))  # IPv6 compatible
    is_public = Column(Boolean, default=True)
    is_deleted = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    deleted_at = Column(DateTime(timezone=True))
    
    # Relationships
    uploader = relationship("User", back_populates="uploaded_files")
    thread_attachments = relationship("ThreadAttachment", back_populates="file")
    post_attachments = relationship("PostAttachment", back_populates="file")
    message_attachments = relationship("MessageAttachment", back_populates="file")


class ThreadAttachment(Base):
    """Thread file attachments"""
    __tablename__ = "thread_attachments"

    id = Column(Integer, primary_key=True, index=True)
    thread_id = Column(Integer, ForeignKey("threads.id"), nullable=False)
    file_id = Column(Integer, ForeignKey("file_uploads.id"), nullable=False)
    description = Column(Text)
    display_order = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    thread = relationship("Thread", back_populates="attachments")
    file = relationship("FileUpload", back_populates="thread_attachments")


class PostAttachment(Base):
    """Post file attachments"""
    __tablename__ = "post_attachments"

    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("posts.id"), nullable=False)
    file_id = Column(Integer, ForeignKey("file_uploads.id"), nullable=False)
    description = Column(Text)
    display_order = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    post = relationship("Post", back_populates="attachments")
    file = relationship("FileUpload", back_populates="post_attachments")


class MessageAttachment(Base):
    """Private message file attachments"""
    __tablename__ = "message_attachments"

    id = Column(Integer, primary_key=True, index=True)
    message_id = Column(Integer, ForeignKey("private_messages.id"), nullable=False)
    file_id = Column(Integer, ForeignKey("file_uploads.id"), nullable=False)
    description = Column(Text)
    display_order = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    message = relationship("PrivateMessage", back_populates="attachments")
    file = relationship("FileUpload", back_populates="message_attachments")