"""
Private messaging API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.services.message_service import MessageService
from app.services.auth_service import AuthService
from app.schemas.message import (
    MessageCreate, MessageResponse, MessageListResponse, MessageSendRequest,
    ConversationPartnersResponse, UnreadCountResponse, MessageSearchRequest,
    MessageSearchResponse
)
import math

router = APIRouter(prefix="/messages", tags=["messages"])


def get_message_service(db: Session = Depends(get_db)) -> MessageService:
    """Get message service instance"""
    return MessageService(db)


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    """Get auth service instance"""
    return AuthService(db)


def get_current_user(
    request: Request,
    auth_service: AuthService = Depends(get_auth_service)
):
    """Get current authenticated user"""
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


@router.post("/send", response_model=MessageResponse)
def send_message(
    message_data: MessageSendRequest,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Send a private message"""
    
    message_create = MessageCreate(
        subject=message_data.subject,
        content=message_data.content
    )
    
    message = message_service.send_message(
        sender_id=current_user.id,
        recipient_username=message_data.recipient_username,
        message_data=message_create
    )
    
    return message


@router.get("/inbox", response_model=MessageListResponse)
def get_inbox(
    page: int = 1,
    per_page: int = 20,
    unread_only: bool = False,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Get inbox messages"""
    
    if per_page > 100:
        per_page = 100
    
    skip = (page - 1) * per_page
    
    messages, total = message_service.get_inbox(
        user_id=current_user.id,
        skip=skip,
        limit=per_page,
        unread_only=unread_only
    )
    
    pages = math.ceil(total / per_page) if total > 0 else 1
    
    return MessageListResponse(
        messages=messages,
        total=total,
        page=page,
        per_page=per_page,
        pages=pages,
        has_next=page < pages,
        has_prev=page > 1
    )


@router.get("/sent", response_model=MessageListResponse)
def get_sent_messages(
    page: int = 1,
    per_page: int = 20,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Get sent messages"""
    
    if per_page > 100:
        per_page = 100
    
    skip = (page - 1) * per_page
    
    messages, total = message_service.get_sent_messages(
        user_id=current_user.id,
        skip=skip,
        limit=per_page
    )
    
    pages = math.ceil(total / per_page) if total > 0 else 1
    
    return MessageListResponse(
        messages=messages,
        total=total,
        page=page,
        per_page=per_page,
        pages=pages,
        has_next=page < pages,
        has_prev=page > 1
    )


@router.get("/conversation/{user_id}", response_model=MessageListResponse)
def get_conversation(
    user_id: int,
    page: int = 1,
    per_page: int = 50,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Get conversation with a specific user"""
    
    if per_page > 100:
        per_page = 100
    
    skip = (page - 1) * per_page
    
    messages, total = message_service.get_conversation(
        user_id=current_user.id,
        other_user_id=user_id,
        skip=skip,
        limit=per_page
    )
    
    pages = math.ceil(total / per_page) if total > 0 else 1
    
    return MessageListResponse(
        messages=messages,
        total=total,
        page=page,
        per_page=per_page,
        pages=pages,
        has_next=page < pages,
        has_prev=page > 1
    )


@router.get("/partners", response_model=ConversationPartnersResponse)
def get_conversation_partners(
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Get list of conversation partners"""
    
    partners = message_service.get_conversation_partners(current_user.id)
    
    return ConversationPartnersResponse(partners=partners)


@router.get("/unread-count", response_model=UnreadCountResponse)
def get_unread_count(
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Get count of unread messages"""
    
    count = message_service.get_unread_count(current_user.id)
    
    return UnreadCountResponse(unread_count=count)


@router.get("/{message_id}", response_model=MessageResponse)
def get_message(
    message_id: int,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Get a specific message"""
    
    message = message_service.get_message(message_id, current_user.id)
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    return message


@router.post("/{message_id}/read")
def mark_message_as_read(
    message_id: int,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Mark message as read"""
    
    success = message_service.mark_as_read(message_id, current_user.id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    return {"message": "Message marked as read"}


@router.post("/mark-all-read")
def mark_all_messages_as_read(
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Mark all messages as read"""
    
    count = message_service.mark_all_as_read(current_user.id)
    
    return {"message": f"Marked {count} messages as read"}


@router.delete("/{message_id}")
def delete_message(
    message_id: int,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Delete a message"""
    
    success = message_service.delete_message(message_id, current_user.id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    return {"message": "Message deleted successfully"}


@router.post("/search", response_model=MessageSearchResponse)
def search_messages(
    search_request: MessageSearchRequest,
    page: int = 1,
    per_page: int = 20,
    current_user = Depends(get_current_user),
    message_service: MessageService = Depends(get_message_service)
):
    """Search messages"""
    
    if per_page > 100:
        per_page = 100
    
    skip = (page - 1) * per_page
    
    messages, total = message_service.search_messages(
        user_id=current_user.id,
        query=search_request.query,
        skip=skip,
        limit=per_page
    )
    
    return MessageSearchResponse(
        messages=messages,
        total=total,
        query=search_request.query,
        page=page,
        per_page=per_page
    )