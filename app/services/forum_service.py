"""
Forum service with business logic for categories, threads, and posts
"""
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func, desc, asc
from fastapi import HTTPException, status
from typing import List, Optional, Tuple
import re

from app.models.forum import Category, Thread, Post
from app.models.user import User
from app.schemas.forum import (
    CategoryCreate, CategoryUpdate, ThreadCreate, ThreadUpdate,
    PostCreate, PostUpdate, SearchRequest, PaginationParams,
    ThreadSortBy, SortOrder
)


class ForumService:
    """Service class for forum operations"""

    # Category Operations
    def create_category(self, category_data: CategoryCreate, db: Session) -> Category:
        """Create a new category"""
        # Check if category name already exists
        existing = db.query(Category).filter(Category.name == category_data.name).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Category with this name already exists"
            )

        # Check if slug already exists
        existing_slug = db.query(Category).filter(Category.slug == category_data.slug).first()
        if existing_slug:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Category with this slug already exists"
            )

        category = Category(**category_data.dict())
        db.add(category)
        db.commit()
        db.refresh(category)
        return category

    def get_categories(self, db: Session, include_inactive: bool = False) -> List[Category]:
        """Get all categories"""
        query = db.query(Category)
        if not include_inactive:
            query = query.filter(Category.is_active == True)
        
        return query.order_by(Category.position, Category.name).all()

    def get_category(self, category_id: int, db: Session) -> Category:
        """Get category by ID"""
        category = db.query(Category).filter(Category.id == category_id).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found"
            )
        return category

    def get_category_by_slug(self, slug: str, db: Session) -> Category:
        """Get category by slug"""
        category = db.query(Category).filter(Category.slug == slug).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Category not found"
            )
        return category

    def update_category(self, category_id: int, category_data: CategoryUpdate, db: Session) -> Category:
        """Update a category"""
        category = self.get_category(category_id, db)
        
        # Check for name conflicts if name is being updated
        if category_data.name and category_data.name != category.name:
            existing = db.query(Category).filter(
                and_(Category.name == category_data.name, Category.id != category_id)
            ).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Category with this name already exists"
                )

        # Update fields
        for field, value in category_data.dict(exclude_unset=True).items():
            setattr(category, field, value)

        db.commit()
        db.refresh(category)
        return category

    def delete_category(self, category_id: int, db: Session) -> bool:
        """Delete a category (soft delete by deactivating)"""
        category = self.get_category(category_id, db)
        
        # Check if category has threads
        thread_count = db.query(Thread).filter(Thread.category_id == category_id).count()
        if thread_count > 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete category with existing threads"
            )

        category.is_active = False
        db.commit()
        return True

    # Thread Operations
    def create_thread(self, thread_data: ThreadCreate, user_id: int, db: Session) -> Thread:
        """Create a new thread"""
        # Verify category exists and is active
        category = self.get_category(thread_data.category_id, db)
        if not category.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot create thread in inactive category"
            )

        thread = Thread(
            **thread_data.dict(),
            author_id=user_id
        )
        db.add(thread)
        db.commit()
        db.refresh(thread)
        return thread

    def get_threads(
        self, 
        db: Session, 
        category_id: Optional[int] = None,
        pagination: PaginationParams = PaginationParams(),
        include_deleted: bool = False
    ) -> Tuple[List[Thread], int]:
        """Get threads with pagination and filtering"""
        query = db.query(Thread).options(
            joinedload(Thread.author),
            joinedload(Thread.category)
        )

        # Filter by category
        if category_id:
            query = query.filter(Thread.category_id == category_id)

        # Filter deleted threads
        if not include_deleted:
            query = query.filter(Thread.is_deleted == False)

        # Apply sorting
        sort_column = getattr(Thread, pagination.sort_by.value)
        if pagination.sort_order == SortOrder.DESC:
            query = query.order_by(desc(sort_column))
        else:
            query = query.order_by(asc(sort_column))

        # Always show pinned threads first
        query = query.order_by(desc(Thread.is_pinned), sort_column)

        # Get total count
        total = query.count()

        # Apply pagination
        offset = (pagination.page - 1) * pagination.per_page
        threads = query.offset(offset).limit(pagination.per_page).all()

        return threads, total

    def get_thread(self, thread_id: int, db: Session, increment_views: bool = True) -> Thread:
        """Get thread by ID"""
        thread = db.query(Thread).options(
            joinedload(Thread.author),
            joinedload(Thread.category)
        ).filter(Thread.id == thread_id).first()

        if not thread:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Thread not found"
            )

        if thread.is_deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Thread not found"
            )

        # Increment view count
        if increment_views:
            thread.view_count += 1
            db.commit()

        return thread

    def update_thread(self, thread_id: int, thread_data: ThreadUpdate, user_id: int, db: Session) -> Thread:
        """Update a thread"""
        thread = self.get_thread(thread_id, db, increment_views=False)

        # Check if user is the author
        if thread.author_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only edit your own threads"
            )

        # Check if thread is locked
        if thread.is_locked:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot edit locked thread"
            )

        # Update fields
        for field, value in thread_data.dict(exclude_unset=True).items():
            setattr(thread, field, value)

        db.commit()
        db.refresh(thread)
        return thread

    def delete_thread(self, thread_id: int, user_id: int, db: Session) -> bool:
        """Delete a thread (soft delete)"""
        thread = self.get_thread(thread_id, db, increment_views=False)

        # Check if user is the author
        if thread.author_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only delete your own threads"
            )

        thread.is_deleted = True
        db.commit()
        return True

    # Post Operations
    def create_post(self, post_data: PostCreate, user_id: int, db: Session) -> Post:
        """Create a new post"""
        # Verify thread exists and is not locked
        thread = self.get_thread(post_data.thread_id, db, increment_views=False)
        if thread.is_locked:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot post in locked thread"
            )

        # Verify parent post exists if specified
        if post_data.parent_id:
            parent_post = db.query(Post).filter(
                and_(Post.id == post_data.parent_id, Post.thread_id == post_data.thread_id)
            ).first()
            if not parent_post:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Parent post not found"
                )

        post = Post(
            **post_data.dict(),
            author_id=user_id
        )
        db.add(post)

        # Update thread reply count and last post time
        thread.reply_count += 1
        thread.last_post_at = func.now()

        db.commit()
        db.refresh(post)
        return post

    def get_posts(
        self, 
        thread_id: int, 
        db: Session,
        pagination: PaginationParams = PaginationParams(),
        include_deleted: bool = False
    ) -> Tuple[List[Post], int]:
        """Get posts for a thread with pagination"""
        # Verify thread exists
        self.get_thread(thread_id, db, increment_views=False)

        query = db.query(Post).options(
            joinedload(Post.author)
        ).filter(Post.thread_id == thread_id)

        # Filter deleted posts
        if not include_deleted:
            query = query.filter(Post.is_deleted == False)

        # Order by creation time (oldest first for posts)
        query = query.order_by(Post.created_at)

        # Get total count
        total = query.count()

        # Apply pagination
        offset = (pagination.page - 1) * pagination.per_page
        posts = query.offset(offset).limit(pagination.per_page).all()

        return posts, total

    def get_post(self, post_id: int, db: Session) -> Post:
        """Get post by ID"""
        post = db.query(Post).options(
            joinedload(Post.author),
            joinedload(Post.thread)
        ).filter(Post.id == post_id).first()

        if not post:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Post not found"
            )

        if post.is_deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Post not found"
            )

        return post

    def update_post(self, post_id: int, post_data: PostUpdate, user_id: int, db: Session) -> Post:
        """Update a post"""
        post = self.get_post(post_id, db)

        # Check if user is the author
        if post.author_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only edit your own posts"
            )

        # Check if thread is locked
        if post.thread.is_locked:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot edit post in locked thread"
            )

        post.content = post_data.content
        post.is_edited = True
        post.edited_at = func.now()

        db.commit()
        db.refresh(post)
        return post

    def delete_post(self, post_id: int, user_id: int, db: Session) -> bool:
        """Delete a post (soft delete)"""
        post = self.get_post(post_id, db)

        # Check if user is the author
        if post.author_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only delete your own posts"
            )

        post.is_deleted = True

        # Update thread reply count
        thread = post.thread
        thread.reply_count = max(0, thread.reply_count - 1)

        db.commit()
        return True

    # Search Operations
    def search_content(self, search_data: SearchRequest, db: Session, pagination: PaginationParams) -> dict:
        """Search threads and posts"""
        results = {
            "threads": [],
            "posts": [],
            "total_threads": 0,
            "total_posts": 0,
            "query": search_data.query,
            "page": pagination.page,
            "per_page": pagination.per_page
        }

        search_term = f"%{search_data.query}%"

        # Search threads
        if search_data.search_in in ["threads", "both"]:
            thread_query = db.query(Thread).options(
                joinedload(Thread.author),
                joinedload(Thread.category)
            ).filter(
                and_(
                    Thread.is_deleted == False,
                    or_(
                        Thread.title.ilike(search_term),
                        Thread.content.ilike(search_term)
                    )
                )
            )

            if search_data.category_id:
                thread_query = thread_query.filter(Thread.category_id == search_data.category_id)

            # Apply sorting
            sort_column = getattr(Thread, search_data.sort_by.value)
            if search_data.sort_order == SortOrder.DESC:
                thread_query = thread_query.order_by(desc(sort_column))
            else:
                thread_query = thread_query.order_by(asc(sort_column))

            results["total_threads"] = thread_query.count()
            
            # Apply pagination for threads
            offset = (pagination.page - 1) * pagination.per_page
            results["threads"] = thread_query.offset(offset).limit(pagination.per_page).all()

        # Search posts
        if search_data.search_in in ["posts", "both"]:
            post_query = db.query(Post).options(
                joinedload(Post.author),
                joinedload(Post.thread)
            ).filter(
                and_(
                    Post.is_deleted == False,
                    Post.content.ilike(search_term)
                )
            )

            if search_data.category_id:
                post_query = post_query.join(Thread).filter(Thread.category_id == search_data.category_id)

            post_query = post_query.order_by(desc(Post.created_at))

            results["total_posts"] = post_query.count()
            
            # Apply pagination for posts
            offset = (pagination.page - 1) * pagination.per_page
            results["posts"] = post_query.offset(offset).limit(pagination.per_page).all()

        return results


# Create service instance
forum_service = ForumService()