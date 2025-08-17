"""
Private messaging schemas
"""
from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime


class MessageBase(BaseModel):
    """Base message schema"""
    subject: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=10000)

    @validator('subject')
    def validate_subject(cls, v):
        if not v.strip():
            raise ValueError('Subject cannot be empty')
        return v.strip()

    @validator('content')
    def validate_content(cls, v):
        if not v.strip():
            raise ValueError('Content cannot be empty')
        return v.strip()


class MessageCreate(MessageBase):
    """Schema for creating a message"""
    pass


class MessageUpdate(BaseModel):
    """Schema for updating a message"""
    subject: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1, max_length=10000)

    @validator('subject')
    def validate_subject(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Subject cannot be empty')
        return v.strip() if v else v

    @validator('content')
    def validate_content(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Content cannot be empty')
        return v.strip() if v else v


class UserInfo(BaseModel):
    """User information for messages"""
    id: int
    username: str

    class Config:
        from_attributes = True


class MessageResponse(MessageBase):
    """Schema for message response"""
    id: int
    sender: UserInfo
    recipient: UserInfo
    is_read: bool
    created_at: datetime
    read_at: Optional[datetime]

    class Config:
        from_attributes = True


class MessageListResponse(BaseModel):
    """Schema for message list with pagination"""
    messages: List[MessageResponse]
    total: int
    page: int
    per_page: int
    pages: int
    has_next: bool
    has_prev: bool


class ConversationPartner(BaseModel):
    """Schema for conversation partner"""
    user_id: int
    username: str
    unread_count: int
    last_message: Optional[MessageResponse]


class ConversationPartnersResponse(BaseModel):
    """Schema for conversation partners list"""
    partners: List[ConversationPartner]


class MessageSendRequest(BaseModel):
    """Schema for sending a message"""
    recipient_username: str = Field(..., min_length=1, max_length=50)
    subject: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=10000)

    @validator('recipient_username')
    def validate_recipient_username(cls, v):
        if not v.strip():
            raise ValueError('Recipient username cannot be empty')
        return v.strip()

    @validator('subject')
    def validate_subject(cls, v):
        if not v.strip():
            raise ValueError('Subject cannot be empty')
        return v.strip()

    @validator('content')
    def validate_content(cls, v):
        if not v.strip():
            raise ValueError('Content cannot be empty')
        return v.strip()


class UnreadCountResponse(BaseModel):
    """Schema for unread message count"""
    unread_count: int


class MessageSearchRequest(BaseModel):
    """Schema for message search"""
    query: str = Field(..., min_length=1, max_length=100)

    @validator('query')
    def validate_query(cls, v):
        if not v.strip():
            raise ValueError('Search query cannot be empty')
        return v.strip()


class MessageSearchResponse(BaseModel):
    """Schema for message search results"""
    messages: List[MessageResponse]
    total: int
    query: str
    page: int
    per_page: int