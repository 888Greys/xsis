"""
File upload and management service
"""
import os
import hashlib
import uuid
from typing import List, Optional, BinaryIO
from pathlib import Path
from fastapi import UploadFile, HTTPException, status
from sqlalchemy.orm import Session
from app.models.file import FileUpload, ThreadAttachment, PostAttachment, MessageAttachment
from app.config import settings
import aiofiles


class FileService:
    """Service for handling file uploads and management"""
    
    # Allowed file types and their MIME types
    ALLOWED_IMAGES = {
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'
    }
    
    ALLOWED_DOCUMENTS = {
        'application/pdf', 'text/plain', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    }
    
    ALLOWED_ARCHIVES = {
        'application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed'
    }
    
    # File size limits (in bytes)
    MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10MB
    MAX_DOCUMENT_SIZE = 50 * 1024 * 1024  # 50MB
    MAX_ARCHIVE_SIZE = 100 * 1024 * 1024  # 100MB
    
    def __init__(self, db: Session):
        self.db = db
        self.upload_dir = Path(settings.upload_dir)
        self.upload_dir.mkdir(parents=True, exist_ok=True)
    
    async def upload_file(
        self,
        file: UploadFile,
        user_id: int,
        upload_ip: str = None
    ) -> FileUpload:
        """Upload a file and create database record"""
        
        # Validate file
        await self._validate_file(file)
        
        # Generate file hash
        file_content = await file.read()
        file_hash = hashlib.sha256(file_content).hexdigest()
        
        # Check if file already exists
        existing_file = self.db.query(FileUpload).filter(
            FileUpload.file_hash == file_hash,
            FileUpload.is_deleted == False
        ).first()
        
        if existing_file:
            # File already exists, return existing record
            return existing_file
        
        # Generate unique filename
        file_extension = Path(file.filename).suffix.lower()
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        
        # Create directory structure (year/month)
        from datetime import datetime
        now = datetime.now()
        relative_path = Path(str(now.year)) / str(now.month).zfill(2)
        upload_path = self.upload_dir / relative_path
        upload_path.mkdir(parents=True, exist_ok=True)
        
        # Full file path
        file_path = upload_path / unique_filename
        
        # Save file to disk
        async with aiofiles.open(file_path, 'wb') as f:
            await f.write(file_content)
        
        # Create database record
        db_file = FileUpload(
            filename=unique_filename,
            original_filename=file.filename,
            file_path=str(relative_path / unique_filename),
            file_size=len(file_content),
            mime_type=file.content_type,
            file_hash=file_hash,
            uploaded_by=user_id,
            upload_ip=upload_ip
        )
        
        self.db.add(db_file)
        self.db.commit()
        self.db.refresh(db_file)
        
        return db_file
    
    async def _validate_file(self, file: UploadFile) -> None:
        """Validate uploaded file"""
        
        # Check file size
        file.file.seek(0, 2)  # Seek to end
        file_size = file.file.tell()
        file.file.seek(0)  # Reset to beginning
        
        # Determine file type and size limits
        mime_type = file.content_type
        
        if mime_type in self.ALLOWED_IMAGES:
            max_size = self.MAX_IMAGE_SIZE
        elif mime_type in self.ALLOWED_DOCUMENTS:
            max_size = self.MAX_DOCUMENT_SIZE
        elif mime_type in self.ALLOWED_ARCHIVES:
            max_size = self.MAX_ARCHIVE_SIZE
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File type {mime_type} is not allowed"
            )
        
        if file_size > max_size:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File size {file_size} exceeds maximum allowed size {max_size}"
            )
        
        # Validate filename
        if not file.filename or len(file.filename) > 255:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid filename"
            )
    
    def get_file(self, file_id: int, user_id: int = None) -> Optional[FileUpload]:
        """Get file by ID with access control"""
        file_record = self.db.query(FileUpload).filter(
            FileUpload.id == file_id,
            FileUpload.is_deleted == False
        ).first()
        
        if not file_record:
            return None
        
        # Check access permissions
        if not file_record.is_public and file_record.uploaded_by != user_id:
            return None
        
        return file_record
    
    def delete_file(self, file_id: int, user_id: int) -> bool:
        """Soft delete a file"""
        file_record = self.db.query(FileUpload).filter(
            FileUpload.id == file_id,
            FileUpload.uploaded_by == user_id,
            FileUpload.is_deleted == False
        ).first()
        
        if not file_record:
            return False
        
        file_record.is_deleted = True
        self.db.commit()
        return True
    
    def get_user_files(
        self,
        user_id: int,
        skip: int = 0,
        limit: int = 20
    ) -> List[FileUpload]:
        """Get files uploaded by a user"""
        return self.db.query(FileUpload).filter(
            FileUpload.uploaded_by == user_id,
            FileUpload.is_deleted == False
        ).offset(skip).limit(limit).all()
    
    def attach_to_thread(
        self,
        thread_id: int,
        file_id: int,
        user_id: int,
        description: str = None
    ) -> ThreadAttachment:
        """Attach file to thread"""
        
        # Verify file ownership or public access
        file_record = self.get_file(file_id, user_id)
        if not file_record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found or access denied"
            )
        
        # Create attachment
        attachment = ThreadAttachment(
            thread_id=thread_id,
            file_id=file_id,
            description=description
        )
        
        self.db.add(attachment)
        self.db.commit()
        self.db.refresh(attachment)
        
        return attachment
    
    def attach_to_post(
        self,
        post_id: int,
        file_id: int,
        user_id: int,
        description: str = None
    ) -> PostAttachment:
        """Attach file to post"""
        
        # Verify file ownership or public access
        file_record = self.get_file(file_id, user_id)
        if not file_record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found or access denied"
            )
        
        # Create attachment
        attachment = PostAttachment(
            post_id=post_id,
            file_id=file_id,
            description=description
        )
        
        self.db.add(attachment)
        self.db.commit()
        self.db.refresh(attachment)
        
        return attachment
    
    def attach_to_message(
        self,
        message_id: int,
        file_id: int,
        user_id: int,
        description: str = None
    ) -> MessageAttachment:
        """Attach file to private message"""
        
        # Verify file ownership
        file_record = self.db.query(FileUpload).filter(
            FileUpload.id == file_id,
            FileUpload.uploaded_by == user_id,
            FileUpload.is_deleted == False
        ).first()
        
        if not file_record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found or access denied"
            )
        
        # Create attachment
        attachment = MessageAttachment(
            message_id=message_id,
            file_id=file_id,
            description=description
        )
        
        self.db.add(attachment)
        self.db.commit()
        self.db.refresh(attachment)
        
        return attachment
    
    def get_file_path(self, file_record: FileUpload) -> Path:
        """Get full file system path for a file"""
        return self.upload_dir / file_record.file_path
    
    def cleanup_orphaned_files(self) -> int:
        """Clean up files that are not attached to anything"""
        # This would be run as a background task
        orphaned_files = self.db.query(FileUpload).filter(
            FileUpload.is_deleted == False,
            ~FileUpload.thread_attachments.any(),
            ~FileUpload.post_attachments.any(),
            ~FileUpload.message_attachments.any()
        ).all()
        
        count = 0
        for file_record in orphaned_files:
            # Check if file was uploaded more than 24 hours ago
            from datetime import datetime, timedelta
            if file_record.created_at < datetime.now() - timedelta(hours=24):
                file_record.is_deleted = True
                count += 1
        
        self.db.commit()
        return count