"""
Private messaging service
"""
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from fastapi import HTTPException, status
from app.models.forum import PrivateMessage
from app.models.user import User
from app.schemas.message import MessageCreate, MessageUpdate
from datetime import datetime


class MessageService:
    """Service for private messaging functionality"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def send_message(
        self,
        sender_id: int,
        recipient_username: str,
        message_data: MessageCreate
    ) -> PrivateMessage:
        """Send a private message"""
        
        # Find recipient by username
        recipient = self.db.query(User).filter(
            User.username == recipient_username,
            User.is_active == True,
            User.is_banned == False
        ).first()
        
        if not recipient:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Recipient not found"
            )
        
        # Check if recipient allows private messages
        if not recipient.allow_private_messages:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Recipient does not accept private messages"
            )
        
        # Prevent self-messaging
        if sender_id == recipient.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot send message to yourself"
            )
        
        # Create message
        message = PrivateMessage(
            subject=message_data.subject,
            content=message_data.content,
            sender_id=sender_id,
            recipient_id=recipient.id
        )
        
        self.db.add(message)
        self.db.commit()
        self.db.refresh(message)
        
        return message
    
    def get_inbox(
        self,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
        unread_only: bool = False
    ) -> Tuple[List[PrivateMessage], int]:
        """Get user's inbox messages"""
        
        query = self.db.query(PrivateMessage).filter(
            PrivateMessage.recipient_id == user_id,
            PrivateMessage.is_deleted_by_recipient == False
        )
        
        if unread_only:
            query = query.filter(PrivateMessage.is_read == False)
        
        # Get total count
        total = query.count()
        
        # Get messages with pagination
        messages = query.order_by(desc(PrivateMessage.created_at)).offset(skip).limit(limit).all()
        
        return messages, total
    
    def get_sent_messages(
        self,
        user_id: int,
        skip: int = 0,
        limit: int = 20
    ) -> Tuple[List[PrivateMessage], int]:
        """Get user's sent messages"""
        
        query = self.db.query(PrivateMessage).filter(
            PrivateMessage.sender_id == user_id,
            PrivateMessage.is_deleted_by_sender == False
        )
        
        # Get total count
        total = query.count()
        
        # Get messages with pagination
        messages = query.order_by(desc(PrivateMessage.created_at)).offset(skip).limit(limit).all()
        
        return messages, total
    
    def get_conversation(
        self,
        user_id: int,
        other_user_id: int,
        skip: int = 0,
        limit: int = 50
    ) -> Tuple[List[PrivateMessage], int]:
        """Get conversation between two users"""
        
        query = self.db.query(PrivateMessage).filter(
            or_(
                and_(
                    PrivateMessage.sender_id == user_id,
                    PrivateMessage.recipient_id == other_user_id,
                    PrivateMessage.is_deleted_by_sender == False
                ),
                and_(
                    PrivateMessage.sender_id == other_user_id,
                    PrivateMessage.recipient_id == user_id,
                    PrivateMessage.is_deleted_by_recipient == False
                )
            )
        )
        
        # Get total count
        total = query.count()
        
        # Get messages with pagination, ordered by creation time
        messages = query.order_by(PrivateMessage.created_at).offset(skip).limit(limit).all()
        
        return messages, total
    
    def get_message(self, message_id: int, user_id: int) -> Optional[PrivateMessage]:
        """Get a specific message if user has access"""
        
        message = self.db.query(PrivateMessage).filter(
            PrivateMessage.id == message_id,
            or_(
                and_(
                    PrivateMessage.recipient_id == user_id,
                    PrivateMessage.is_deleted_by_recipient == False
                ),
                and_(
                    PrivateMessage.sender_id == user_id,
                    PrivateMessage.is_deleted_by_sender == False
                )
            )
        ).first()
        
        return message
    
    def mark_as_read(self, message_id: int, user_id: int) -> bool:
        """Mark message as read"""
        
        message = self.db.query(PrivateMessage).filter(
            PrivateMessage.id == message_id,
            PrivateMessage.recipient_id == user_id,
            PrivateMessage.is_deleted_by_recipient == False
        ).first()
        
        if not message:
            return False
        
        if not message.is_read:
            message.is_read = True
            message.read_at = datetime.now()
            self.db.commit()
        
        return True
    
    def mark_all_as_read(self, user_id: int) -> int:
        """Mark all unread messages as read"""
        
        unread_messages = self.db.query(PrivateMessage).filter(
            PrivateMessage.recipient_id == user_id,
            PrivateMessage.is_read == False,
            PrivateMessage.is_deleted_by_recipient == False
        ).all()
        
        count = 0
        for message in unread_messages:
            message.is_read = True
            message.read_at = datetime.now()
            count += 1
        
        self.db.commit()
        return count
    
    def delete_message(self, message_id: int, user_id: int) -> bool:
        """Delete message (soft delete)"""
        
        message = self.db.query(PrivateMessage).filter(
            PrivateMessage.id == message_id
        ).first()
        
        if not message:
            return False
        
        # Mark as deleted for the appropriate user
        if message.sender_id == user_id:
            message.is_deleted_by_sender = True
        elif message.recipient_id == user_id:
            message.is_deleted_by_recipient = True
        else:
            return False
        
        self.db.commit()
        return True
    
    def get_unread_count(self, user_id: int) -> int:
        """Get count of unread messages"""
        
        return self.db.query(PrivateMessage).filter(
            PrivateMessage.recipient_id == user_id,
            PrivateMessage.is_read == False,
            PrivateMessage.is_deleted_by_recipient == False
        ).count()
    
    def get_conversation_partners(self, user_id: int) -> List[dict]:
        """Get list of users the current user has conversations with"""
        
        # Get unique conversation partners
        sent_to = self.db.query(PrivateMessage.recipient_id).filter(
            PrivateMessage.sender_id == user_id,
            PrivateMessage.is_deleted_by_sender == False
        ).distinct().subquery()
        
        received_from = self.db.query(PrivateMessage.sender_id).filter(
            PrivateMessage.recipient_id == user_id,
            PrivateMessage.is_deleted_by_recipient == False
        ).distinct().subquery()
        
        # Get user details for conversation partners
        partners = []
        
        # Users we sent messages to
        sent_partners = self.db.query(User).filter(
            User.id.in_(sent_to)
        ).all()
        
        # Users who sent messages to us
        received_partners = self.db.query(User).filter(
            User.id.in_(received_from)
        ).all()
        
        # Combine and deduplicate
        all_partners = {user.id: user for user in sent_partners + received_partners}
        
        # Get last message for each partner
        for partner in all_partners.values():
            last_message = self.db.query(PrivateMessage).filter(
                or_(
                    and_(
                        PrivateMessage.sender_id == user_id,
                        PrivateMessage.recipient_id == partner.id
                    ),
                    and_(
                        PrivateMessage.sender_id == partner.id,
                        PrivateMessage.recipient_id == user_id
                    )
                )
            ).order_by(desc(PrivateMessage.created_at)).first()
            
            # Count unread messages from this partner
            unread_count = self.db.query(PrivateMessage).filter(
                PrivateMessage.sender_id == partner.id,
                PrivateMessage.recipient_id == user_id,
                PrivateMessage.is_read == False,
                PrivateMessage.is_deleted_by_recipient == False
            ).count()
            
            partners.append({
                'user_id': partner.id,
                'username': partner.username,
                'last_message': last_message,
                'unread_count': unread_count
            })
        
        # Sort by last message time
        partners.sort(key=lambda x: x['last_message'].created_at if x['last_message'] else datetime.min, reverse=True)
        
        return partners
    
    def search_messages(
        self,
        user_id: int,
        query: str,
        skip: int = 0,
        limit: int = 20
    ) -> Tuple[List[PrivateMessage], int]:
        """Search messages by content or subject"""
        
        search_query = self.db.query(PrivateMessage).filter(
            or_(
                and_(
                    PrivateMessage.recipient_id == user_id,
                    PrivateMessage.is_deleted_by_recipient == False
                ),
                and_(
                    PrivateMessage.sender_id == user_id,
                    PrivateMessage.is_deleted_by_sender == False
                )
            ),
            or_(
                PrivateMessage.subject.ilike(f"%{query}%"),
                PrivateMessage.content.ilike(f"%{query}%")
            )
        )
        
        # Get total count
        total = search_query.count()
        
        # Get messages with pagination
        messages = search_query.order_by(desc(PrivateMessage.created_at)).offset(skip).limit(limit).all()
        
        return messages, total