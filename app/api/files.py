"""
File upload and management API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Request
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.services.file_service import FileService
from app.services.auth_service import AuthService
from app.schemas.file import (
    FileUploadResponse, FileListResponse, ThreadAttachmentCreate,
    PostAttachmentCreate, MessageAttachmentCreate, AttachmentResponse
)
from app.config import settings
import os

router = APIRouter(prefix="/files", tags=["files"])


def get_file_service(db: Session = Depends(get_db)) -> FileService:
    """Get file service instance"""
    return FileService(db)


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    """Get auth service instance"""
    return AuthService(db)


def get_current_user_optional(
    request: Request,
    auth_service: AuthService = Depends(get_auth_service)
):
    """Get current user if authenticated, otherwise None"""
    try:
        token = request.headers.get("Authorization")
        if token and token.startswith("Bearer "):
            token = token[7:]
            return auth_service.get_current_user(token)
    except:
        pass
    return None


def get_current_user_required(
    request: Request,
    auth_service: AuthService = Depends(get_auth_service)
):
    """Get current user (required)"""
    token = request.headers.get("Authorization")
    if not token or not token.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )
    
    token = token[7:]
    user = auth_service.get_current_user(token)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )
    
    return user


@router.post("/upload", response_model=FileUploadResponse)
async def upload_file(
    request: Request,
    file: UploadFile = File(...),
    is_public: bool = Form(default=True),
    description: Optional[str] = Form(default=None),
    current_user = Depends(get_current_user_required),
    file_service: FileService = Depends(get_file_service)
):
    """
    Upload a file
    
    Supported file types:
    - Images: JPEG, PNG, GIF, WebP, SVG (max 10MB)
    - Documents: PDF, TXT, DOC, DOCX, XLS, XLSX (max 50MB)
    - Archives: ZIP, RAR, 7Z (max 100MB)
    """
    
    # Get client IP
    client_ip = request.client.host
    
    # Upload file
    uploaded_file = await file_service.upload_file(
        file=file,
        user_id=current_user.id,
        upload_ip=client_ip
    )
    
    # Update file settings if different from defaults
    if not is_public:
        uploaded_file.is_public = is_public
        file_service.db.commit()
    
    return uploaded_file


@router.get("/my-files", response_model=FileListResponse)
def get_my_files(
    skip: int = 0,
    limit: int = 20,
    current_user = Depends(get_current_user_required),
    file_service: FileService = Depends(get_file_service)
):
    """Get files uploaded by current user"""
    
    if limit > 100:
        limit = 100
    
    files = file_service.get_user_files(
        user_id=current_user.id,
        skip=skip,
        limit=limit
    )
    
    # Get total count
    total = file_service.db.query(file_service.db.query(file_service.FileUpload).filter(
        file_service.FileUpload.uploaded_by == current_user.id,
        file_service.FileUpload.is_deleted == False
    ).count()).scalar()
    
    return FileListResponse(
        files=files,
        total=total,
        page=(skip // limit) + 1,
        per_page=limit
    )


@router.get("/{file_id}", response_model=FileUploadResponse)
def get_file_info(
    file_id: int,
    current_user = Depends(get_current_user_optional),
    file_service: FileService = Depends(get_file_service)
):
    """Get file information"""
    
    user_id = current_user.id if current_user else None
    file_record = file_service.get_file(file_id, user_id)
    
    if not file_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    return file_record


@router.get("/{file_id}/download")
def download_file(
    file_id: int,
    current_user = Depends(get_current_user_optional),
    file_service: FileService = Depends(get_file_service)
):
    """Download a file"""
    
    user_id = current_user.id if current_user else None
    file_record = file_service.get_file(file_id, user_id)
    
    if not file_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found"
        )
    
    file_path = file_service.get_file_path(file_record)
    
    if not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found on disk"
        )
    
    return FileResponse(
        path=str(file_path),
        filename=file_record.original_filename,
        media_type=file_record.mime_type
    )


@router.delete("/{file_id}")
def delete_file(
    file_id: int,
    current_user = Depends(get_current_user_required),
    file_service: FileService = Depends(get_file_service)
):
    """Delete a file (soft delete)"""
    
    success = file_service.delete_file(file_id, current_user.id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found or access denied"
        )
    
    return {"message": "File deleted successfully"}


# Attachment endpoints
@router.post("/attach/thread/{thread_id}", response_model=AttachmentResponse)
def attach_to_thread(
    thread_id: int,
    attachment: ThreadAttachmentCreate,
    current_user = Depends(get_current_user_required),
    file_service: FileService = Depends(get_file_service)
):
    """Attach file to thread"""
    
    try:
        attachment_record = file_service.attach_to_thread(
            thread_id=thread_id,
            file_id=attachment.file_id,
            user_id=current_user.id,
            description=attachment.description
        )
        return attachment_record
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post("/attach/post/{post_id}", response_model=AttachmentResponse)
def attach_to_post(
    post_id: int,
    attachment: PostAttachmentCreate,
    current_user = Depends(get_current_user_required),
    file_service: FileService = Depends(get_file_service)
):
    """Attach file to post"""
    
    try:
        attachment_record = file_service.attach_to_post(
            post_id=post_id,
            file_id=attachment.file_id,
            user_id=current_user.id,
            description=attachment.description
        )
        return attachment_record
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post("/attach/message/{message_id}", response_model=AttachmentResponse)
def attach_to_message(
    message_id: int,
    attachment: MessageAttachmentCreate,
    current_user = Depends(get_current_user_required),
    file_service: FileService = Depends(get_file_service)
):
    """Attach file to private message"""
    
    try:
        attachment_record = file_service.attach_to_message(
            message_id=message_id,
            file_id=attachment.file_id,
            user_id=current_user.id,
            description=attachment.description
        )
        return attachment_record
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )