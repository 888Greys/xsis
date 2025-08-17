"""
Forum-related Pydantic schemas
"""
from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class SortOrder(str, Enum):
    """Sort order options"""
    ASC = "asc"
    DESC = "desc"


class ThreadSortBy(str, Enum):
    """Thread sorting options"""
    CREATED = "created_at"
    UPDATED = "updated_at"
    LAST_POST = "last_post_at"
    REPLIES = "reply_count"
    VIEWS = "view_count"
    TITLE = "title"


# Category Schemas
class CategoryBase(BaseModel):
    """Base category schema"""
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    slug: str = Field(..., min_length=1, max_length=100)
    position: int = Field(default=0, ge=0)
    is_active: bool = Field(default=True)
    is_private: bool = Field(default=False)

    @validator('slug')
    def validate_slug(cls, v):
        import re
        if not re.match(r'^[a-z0-9-]+$', v):
            raise ValueError('Slug can only contain lowercase letters, numbers, and hyphens')
        return v

    @validator('name')
    def validate_name(cls, v):
        if not v.strip():
            raise ValueError('Category name cannot be empty')
        return v.strip()


class CategoryCreate(CategoryBase):
    """Schema for creating a category"""
    pass


class CategoryUpdate(BaseModel):
    """Schema for updating a category"""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    position: Optional[int] = Field(None, ge=0)
    is_active: Optional[bool] = None
    is_private: Optional[bool] = None


class CategoryResponse(CategoryBase):
    """Schema for category response"""
    id: int
    created_at: datetime
    updated_at: Optional[datetime]
    thread_count: int = 0
    post_count: int = 0

    class Config:
        from_attributes = True


# Thread Schemas
class ThreadBase(BaseModel):
    """Base thread schema"""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=10000)
    category_id: int = Field(..., gt=0)
    is_anonymous: bool = Field(default=False)

    @validator('title')
    def validate_title(cls, v):
        if not v.strip():
            raise ValueError('Thread title cannot be empty')
        return v.strip()

    @validator('content')
    def validate_content(cls, v):
        if not v.strip():
            raise ValueError('Thread content cannot be empty')
        return v.strip()


class ThreadCreate(ThreadBase):
    """Schema for creating a thread"""
    pass


class ThreadUpdate(BaseModel):
    """Schema for updating a thread"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1, max_length=10000)
    is_pinned: Optional[bool] = None
    is_locked: Optional[bool] = None

    @validator('title')
    def validate_title(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Thread title cannot be empty')
        return v.strip() if v else v

    @validator('content')
    def validate_content(cls, v):
        if v is not None and not v.strip():
            raise ValueError('Thread content cannot be empty')
        return v.strip() if v else v


class ThreadAuthor(BaseModel):
    """Thread author information"""
    id: int
    username: str
    is_anonymous: bool = False

    class Config:
        from_attributes = True


class ThreadResponse(ThreadBase):
    """Schema for thread response"""
    id: int
    author: ThreadAuthor
    category: CategoryResponse
    is_pinned: bool
    is_locked: bool
    is_deleted: bool
    view_count: int
    reply_count: int
    created_at: datetime
    updated_at: Optional[datetime]
    last_post_at: datetime

    class Config:
        from_attributes = True


class ThreadListResponse(BaseModel):
    """Schema for thread list with pagination"""
    threads: List[ThreadResponse]
    total: int
    page: int
    per_page: int
    pages: int
    has_next: bool
    has_prev: bool


# Post Schemas
class PostBase(BaseModel):
    """Base post schema"""
    content: str = Field(..., min_length=1, max_length=10000)
    is_anonymous: bool = Field(default=False)

    @validator('content')
    def validate_content(cls, v):
        if not v.strip():
            raise ValueError('Post content cannot be empty')
        return v.strip()


class PostCreate(PostBase):
    """Schema for creating a post"""
    thread_id: int = Field(..., gt=0)
    parent_id: Optional[int] = Field(None, gt=0)


class PostUpdate(BaseModel):
    """Schema for updating a post"""
    content: str = Field(..., min_length=1, max_length=10000)

    @validator('content')
    def validate_content(cls, v):
        if not v.strip():
            raise ValueError('Post content cannot be empty')
        return v.strip()


class PostAuthor(BaseModel):
    """Post author information"""
    id: int
    username: str
    is_anonymous: bool = False

    class Config:
        from_attributes = True


class PostResponse(PostBase):
    """Schema for post response"""
    id: int
    author: PostAuthor
    thread_id: int
    parent_id: Optional[int]
    is_deleted: bool
    is_edited: bool
    created_at: datetime
    updated_at: Optional[datetime]
    edited_at: Optional[datetime]
    replies: List['PostResponse'] = []

    class Config:
        from_attributes = True


class PostListResponse(BaseModel):
    """Schema for post list with pagination"""
    posts: List[PostResponse]
    total: int
    page: int
    per_page: int
    pages: int
    has_next: bool
    has_prev: bool


# Search Schemas
class SearchRequest(BaseModel):
    """Schema for search requests"""
    query: str = Field(..., min_length=1, max_length=100)
    category_id: Optional[int] = Field(None, gt=0)
    search_in: str = Field(default="both", pattern="^(threads|posts|both)$")
    sort_by: ThreadSortBy = Field(default=ThreadSortBy.CREATED)
    sort_order: SortOrder = Field(default=SortOrder.DESC)

    @validator('query')
    def validate_query(cls, v):
        if not v.strip():
            raise ValueError('Search query cannot be empty')
        return v.strip()


class SearchResponse(BaseModel):
    """Schema for search results"""
    threads: List[ThreadResponse] = []
    posts: List[PostResponse] = []
    total_threads: int = 0
    total_posts: int = 0
    query: str
    page: int
    per_page: int


# Pagination Schema
class PaginationParams(BaseModel):
    """Schema for pagination parameters"""
    page: int = Field(default=1, ge=1)
    per_page: int = Field(default=20, ge=1, le=100)
    sort_by: ThreadSortBy = Field(default=ThreadSortBy.LAST_POST)
    sort_order: SortOrder = Field(default=SortOrder.DESC)


# Update forward references
PostResponse.model_rebuild()