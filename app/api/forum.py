"""
Forum API routes for categories, threads, and posts
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import math

from app.database import get_db
from app.schemas.forum import (
    CategoryCreate, CategoryUpdate, CategoryResponse,
    ThreadCreate, ThreadUpdate, ThreadResponse, ThreadListResponse,
    PostCreate, PostUpdate, PostResponse, PostListResponse,
    SearchRequest, SearchResponse, PaginationParams,
    ThreadSortBy, SortOrder
)
from app.services.forum_service import forum_service
from app.core.security import get_current_user
from app.models.user import User

router = APIRouter(prefix="/forum", tags=["Forum"])


# Category Endpoints
@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new forum category
    
    **Admin only endpoint** - Creates a new category for organizing threads.
    
    - **name**: Category display name (unique)
    - **description**: Optional category description
    - **slug**: URL-friendly identifier (unique)
    - **position**: Display order (default: 0)
    - **is_active**: Whether category is active (default: true)
    - **is_private**: Whether category requires special access (default: false)
    """
    # TODO: Add admin role check when user roles are implemented
    category = forum_service.create_category(category_data, db)
    return category


@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(
    include_inactive: bool = Query(False, description="Include inactive categories"),
    db: Session = Depends(get_db)
):
    """
    Get all forum categories
    
    Returns list of categories ordered by position and name.
    
    - **include_inactive**: Include inactive categories (default: false)
    """
    categories = forum_service.get_categories(db, include_inactive)
    
    # Add thread and post counts for each category
    category_responses = []
    for category in categories:
        # Count threads and posts in this category
        from app.models.forum import Thread, Post
        thread_count = db.query(Thread).filter(
            Thread.category_id == category.id,
            Thread.is_deleted == False
        ).count()
        
        post_count = db.query(Post).join(Thread).filter(
            Thread.category_id == category.id,
            Thread.is_deleted == False,
            Post.is_deleted == False
        ).count()
        
        category_dict = {
            **category.__dict__,
            "thread_count": thread_count,
            "post_count": post_count
        }
        category_responses.append(CategoryResponse(**category_dict))
    
    return category_responses


@router.get("/categories/{category_id}", response_model=CategoryResponse)
def get_category(
    category_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific category by ID
    
    - **category_id**: Category ID to retrieve
    """
    category = forum_service.get_category(category_id, db)
    
    # Add thread and post counts
    from app.models.forum import Thread, Post
    thread_count = db.query(Thread).filter(
        Thread.category_id == category.id,
        Thread.is_deleted == False
    ).count()
    
    post_count = db.query(Post).join(Thread).filter(
        Thread.category_id == category.id,
        Thread.is_deleted == False,
        Post.is_deleted == False
    ).count()
    
    category_dict = {
        **category.__dict__,
        "thread_count": thread_count,
        "post_count": post_count
    }
    
    return CategoryResponse(**category_dict)


@router.get("/categories/slug/{slug}", response_model=CategoryResponse)
def get_category_by_slug(
    slug: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific category by slug
    
    - **slug**: Category slug to retrieve
    """
    category = forum_service.get_category_by_slug(slug, db)
    
    # Add thread and post counts
    from app.models.forum import Thread, Post
    thread_count = db.query(Thread).filter(
        Thread.category_id == category.id,
        Thread.is_deleted == False
    ).count()
    
    post_count = db.query(Post).join(Thread).filter(
        Thread.category_id == category.id,
        Thread.is_deleted == False,
        Post.is_deleted == False
    ).count()
    
    category_dict = {
        **category.__dict__,
        "thread_count": thread_count,
        "post_count": post_count
    }
    
    return CategoryResponse(**category_dict)


@router.put("/categories/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update a category
    
    **Admin only endpoint** - Updates category information.
    
    - **category_id**: Category ID to update
    """
    # TODO: Add admin role check when user roles are implemented
    category = forum_service.update_category(category_id, category_data, db)
    
    # Add thread and post counts
    from app.models.forum import Thread, Post
    thread_count = db.query(Thread).filter(
        Thread.category_id == category.id,
        Thread.is_deleted == False
    ).count()
    
    post_count = db.query(Post).join(Thread).filter(
        Thread.category_id == category.id,
        Thread.is_deleted == False,
        Post.is_deleted == False
    ).count()
    
    category_dict = {
        **category.__dict__,
        "thread_count": thread_count,
        "post_count": post_count
    }
    
    return CategoryResponse(**category_dict)


@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete a category
    
    **Admin only endpoint** - Soft deletes a category (deactivates it).
    Cannot delete categories with existing threads.
    
    - **category_id**: Category ID to delete
    """
    # TODO: Add admin role check when user roles are implemented
    forum_service.delete_category(category_id, db)
    return {"message": "Category deleted successfully"}


# Thread Endpoints
@router.post("/threads", response_model=ThreadResponse, status_code=status.HTTP_201_CREATED)
def create_thread(
    thread_data: ThreadCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new thread
    
    Creates a new discussion thread in the specified category.
    
    - **title**: Thread title (1-200 characters)
    - **content**: Thread content/description (1-10000 characters)
    - **category_id**: ID of the category to post in
    - **is_anonymous**: Hide author identity (default: false)
    """
    thread = forum_service.create_thread(thread_data, current_user.id, db)
    
    # Build response with author and category info
    author_info = {
        "id": thread.author.id,
        "username": thread.author.username if not thread.is_anonymous else "Anonymous",
        "is_anonymous": thread.is_anonymous
    }
    
    thread_dict = {
        **thread.__dict__,
        "author": author_info,
        "category": thread.category
    }
    
    return ThreadResponse(**thread_dict)


@router.get("/threads", response_model=ThreadListResponse)
def get_threads(
    category_id: Optional[int] = Query(None, description="Filter by category ID"),
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    sort_by: ThreadSortBy = Query(ThreadSortBy.LAST_POST, description="Sort field"),
    sort_order: SortOrder = Query(SortOrder.DESC, description="Sort order"),
    db: Session = Depends(get_db)
):
    """
    Get threads with pagination and filtering
    
    Returns paginated list of threads with optional category filtering.
    
    - **category_id**: Filter threads by category (optional)
    - **page**: Page number (default: 1)
    - **per_page**: Items per page (1-100, default: 20)
    - **sort_by**: Sort field (default: last_post_at)
    - **sort_order**: Sort order (asc/desc, default: desc)
    """
    pagination = PaginationParams(
        page=page,
        per_page=per_page,
        sort_by=sort_by,
        sort_order=sort_order
    )
    
    threads, total = forum_service.get_threads(db, category_id, pagination)
    
    # Build thread responses with author and category info
    thread_responses = []
    for thread in threads:
        author_info = {
            "id": thread.author.id,
            "username": thread.author.username if not thread.is_anonymous else "Anonymous",
            "is_anonymous": thread.is_anonymous
        }
        
        thread_dict = {
            **thread.__dict__,
            "author": author_info,
            "category": thread.category
        }
        thread_responses.append(ThreadResponse(**thread_dict))
    
    # Calculate pagination info
    pages = math.ceil(total / per_page) if total > 0 else 1
    has_next = page < pages
    has_prev = page > 1
    
    return ThreadListResponse(
        threads=thread_responses,
        total=total,
        page=page,
        per_page=per_page,
        pages=pages,
        has_next=has_next,
        has_prev=has_prev
    )


@router.get("/threads/{thread_id}", response_model=ThreadResponse)
def get_thread(
    thread_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific thread by ID
    
    Increments view count when accessed.
    
    - **thread_id**: Thread ID to retrieve
    """
    thread = forum_service.get_thread(thread_id, db)
    
    # Build response with author and category info
    author_info = {
        "id": thread.author.id,
        "username": thread.author.username if not thread.is_anonymous else "Anonymous",
        "is_anonymous": thread.is_anonymous
    }
    
    thread_dict = {
        **thread.__dict__,
        "author": author_info,
        "category": thread.category
    }
    
    return ThreadResponse(**thread_dict)


@router.put("/threads/{thread_id}", response_model=ThreadResponse)
def update_thread(
    thread_id: int,
    thread_data: ThreadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update a thread
    
    Only the thread author can update their own threads.
    Cannot update locked threads.
    
    - **thread_id**: Thread ID to update
    - **title**: New thread title (optional)
    - **content**: New thread content (optional)
    - **is_pinned**: Pin/unpin thread (admin only, optional)
    - **is_locked**: Lock/unlock thread (admin only, optional)
    """
    thread = forum_service.update_thread(thread_id, thread_data, current_user.id, db)
    
    # Build response with author and category info
    author_info = {
        "id": thread.author.id,
        "username": thread.author.username if not thread.is_anonymous else "Anonymous",
        "is_anonymous": thread.is_anonymous
    }
    
    thread_dict = {
        **thread.__dict__,
        "author": author_info,
        "category": thread.category
    }
    
    return ThreadResponse(**thread_dict)


@router.delete("/threads/{thread_id}")
def delete_thread(
    thread_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete a thread
    
    Only the thread author can delete their own threads.
    Performs soft delete (marks as deleted).
    
    - **thread_id**: Thread ID to delete
    """
    forum_service.delete_thread(thread_id, current_user.id, db)
    return {"message": "Thread deleted successfully"}


# Post Endpoints
@router.post("/posts", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
def create_post(
    post_data: PostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new post (reply)
    
    Creates a reply to a thread or another post.
    
    - **content**: Post content (1-10000 characters)
    - **thread_id**: ID of the thread to post in
    - **parent_id**: ID of parent post for nested replies (optional)
    - **is_anonymous**: Hide author identity (default: false)
    """
    post = forum_service.create_post(post_data, current_user.id, db)
    
    # Build response with author info
    author_info = {
        "id": post.author.id,
        "username": post.author.username if not post.is_anonymous else "Anonymous",
        "is_anonymous": post.is_anonymous
    }
    
    post_dict = {
        **post.__dict__,
        "author": author_info,
        "replies": []  # Will be populated when fetching with replies
    }
    
    return PostResponse(**post_dict)


@router.get("/threads/{thread_id}/posts", response_model=PostListResponse)
def get_thread_posts(
    thread_id: int,
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db)
):
    """
    Get posts for a specific thread
    
    Returns paginated list of posts/replies for the thread.
    
    - **thread_id**: Thread ID to get posts for
    - **page**: Page number (default: 1)
    - **per_page**: Items per page (1-100, default: 20)
    """
    pagination = PaginationParams(page=page, per_page=per_page)
    posts, total = forum_service.get_posts(thread_id, db, pagination)
    
    # Build post responses with author info
    post_responses = []
    for post in posts:
        author_info = {
            "id": post.author.id,
            "username": post.author.username if not post.is_anonymous else "Anonymous",
            "is_anonymous": post.is_anonymous
        }
        
        post_dict = {
            **post.__dict__,
            "author": author_info,
            "replies": []  # TODO: Implement nested replies loading
        }
        post_responses.append(PostResponse(**post_dict))
    
    # Calculate pagination info
    pages = math.ceil(total / per_page) if total > 0 else 1
    has_next = page < pages
    has_prev = page > 1
    
    return PostListResponse(
        posts=post_responses,
        total=total,
        page=page,
        per_page=per_page,
        pages=pages,
        has_next=has_next,
        has_prev=has_prev
    )


@router.get("/posts/{post_id}", response_model=PostResponse)
def get_post(
    post_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific post by ID
    
    - **post_id**: Post ID to retrieve
    """
    post = forum_service.get_post(post_id, db)
    
    # Build response with author info
    author_info = {
        "id": post.author.id,
        "username": post.author.username if not post.is_anonymous else "Anonymous",
        "is_anonymous": post.is_anonymous
    }
    
    post_dict = {
        **post.__dict__,
        "author": author_info,
        "replies": []  # TODO: Load nested replies
    }
    
    return PostResponse(**post_dict)


@router.put("/posts/{post_id}", response_model=PostResponse)
def update_post(
    post_id: int,
    post_data: PostUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update a post
    
    Only the post author can update their own posts.
    Cannot update posts in locked threads.
    
    - **post_id**: Post ID to update
    - **content**: New post content
    """
    post = forum_service.update_post(post_id, post_data, current_user.id, db)
    
    # Build response with author info
    author_info = {
        "id": post.author.id,
        "username": post.author.username if not post.is_anonymous else "Anonymous",
        "is_anonymous": post.is_anonymous
    }
    
    post_dict = {
        **post.__dict__,
        "author": author_info,
        "replies": []
    }
    
    return PostResponse(**post_dict)


@router.delete("/posts/{post_id}")
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete a post
    
    Only the post author can delete their own posts.
    Performs soft delete (marks as deleted).
    
    - **post_id**: Post ID to delete
    """
    forum_service.delete_post(post_id, current_user.id, db)
    return {"message": "Post deleted successfully"}


# Search Endpoints
@router.post("/search", response_model=SearchResponse)
def search_forum(
    search_data: SearchRequest,
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db)
):
    """
    Search forum content
    
    Search through threads and/or posts based on query.
    
    - **query**: Search query (1-100 characters)
    - **category_id**: Limit search to specific category (optional)
    - **search_in**: Search scope (threads/posts/both, default: both)
    - **sort_by**: Sort field for results (default: created_at)
    - **sort_order**: Sort order (asc/desc, default: desc)
    - **page**: Page number (default: 1)
    - **per_page**: Items per page (1-100, default: 20)
    """
    pagination = PaginationParams(page=page, per_page=per_page)
    results = forum_service.search_content(search_data, db, pagination)
    
    # Build thread responses
    thread_responses = []
    for thread in results["threads"]:
        author_info = {
            "id": thread.author.id,
            "username": thread.author.username if not thread.is_anonymous else "Anonymous",
            "is_anonymous": thread.is_anonymous
        }
        
        thread_dict = {
            **thread.__dict__,
            "author": author_info,
            "category": thread.category
        }
        thread_responses.append(ThreadResponse(**thread_dict))
    
    # Build post responses
    post_responses = []
    for post in results["posts"]:
        author_info = {
            "id": post.author.id,
            "username": post.author.username if not post.is_anonymous else "Anonymous",
            "is_anonymous": post.is_anonymous
        }
        
        post_dict = {
            **post.__dict__,
            "author": author_info,
            "replies": []
        }
        post_responses.append(PostResponse(**post_dict))
    
    return SearchResponse(
        threads=thread_responses,
        posts=post_responses,
        total_threads=results["total_threads"],
        total_posts=results["total_posts"],
        query=results["query"],
        page=results["page"],
        per_page=results["per_page"]
    )