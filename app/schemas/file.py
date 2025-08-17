"""
File upload and attachment schemas
"""
from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime


class FileUploadResponse(BaseModel):
    """Response schema for file upload"""
    id: int
    filename: str
    original_filename: str
    file_size: int
    mime_type: str
    is_public: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class FileAttachmentBase(BaseModel):
    """Base schema for file attachments"""
    description: Optional[str] = Field(None, max_length=500)


class ThreadAttachmentCreate(FileAttachmentBase):
    """Schema for creating thread attachment"""
    file_id: int = Field(..., gt=0)


class PostAttachmentCreate(FileAttachmentBase):
    """Schema for creating post attachment"""
    file_id: int = Field(..., gt=0)


class MessageAttachmentCreate(FileAttachmentBase):
    """Schema for creating message attachment"""
    file_id: int = Field(..., gt=0)


class AttachmentResponse(BaseModel):
    """Response schema for attachments"""
    id: int
    file: FileUploadResponse
    description: Optional[str]
    display_order: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class FileListResponse(BaseModel):
    """Response schema for file list"""
    files: List[FileUploadResponse]
    total: int
    page: int
    per_page: int
    
    
class FileUploadRequest(BaseModel):
    """Request schema for file upload metadata"""
    description: Optional[str] = Field(None, max_length=500)
    is_public: bool = Field(default=True)
    
    @validator('description')
    def validate_description(cls, v):
        if v is not None and not v.strip():
            return None
        return v.strip() if v else v