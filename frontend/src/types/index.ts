// Authentication and user status enums
export enum UserStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  AWAY = 'away'
}

// Forum sorting and filtering enums  
export enum ThreadSortBy {
  CREATED = 'created_at',
  UPDATED = 'updated_at', 
  LAST_POST = 'last_post_at',
  REPLIES = 'reply_count',
  VIEWS = 'view_count',
  TITLE = 'title'
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc'
}

export enum SearchScope {
  THREADS = 'threads',
  POSTS = 'posts', 
  BOTH = 'both'
}

// File types and categories
export enum FileCategory {
  IMAGE = 'image',
  DOCUMENT = 'document',
  ARCHIVE = 'archive'
}

// Message status
export enum MessageStatus {
  UNREAD = 'unread',
  READ = 'read'
}

// Navigation routes
export enum Routes {
  HOME = '/',
  LOGIN = '/login',
  REGISTER = '/register',
  FORUM = '/forum',
  CATEGORY = '/forum/category',
  THREAD = '/forum/thread',
  MESSAGES = '/messages',
  FILES = '/files',
  PROFILE = '/profile',
  SETTINGS = '/settings'
}

// User and authentication types
export interface User {
  id: number;
  username: string;
  email?: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  last_activity?: string;
  show_online_status?: boolean;
  allow_private_messages?: boolean;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  expires_in: number;
}

// Forum types
export interface Category {
  id: number;
  name: string;
  description?: string;
  slug: string;
  position: number;
  is_active: boolean;
  is_private: boolean;
  thread_count: number;
  post_count: number;
  created_at: string;
  updated_at?: string;
}

export interface ThreadAuthor {
  id: number;
  username: string;
  is_anonymous: boolean;
}

export interface Thread {
  id: number;
  title: string;
  content: string;
  category_id: number;
  author: ThreadAuthor;
  category: Category;
  is_anonymous: boolean;
  is_pinned: boolean;
  is_locked: boolean;
  is_deleted: boolean;
  view_count: number;
  reply_count: number;
  created_at: string;
  updated_at?: string;
  last_post_at: string;
}

export interface PostAuthor {
  id: number;
  username: string;
  is_anonymous: boolean;
}

export interface Post {
  id: number;
  content: string;
  thread_id: number;
  parent_id?: number;
  author: PostAuthor;
  is_anonymous: boolean;
  is_deleted: boolean;
  is_edited: boolean;
  created_at: string;
  updated_at?: string;
  edited_at?: string;
  replies: Post[];
}

// File types
export interface FileUpload {
  id: number;
  filename: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  is_public: boolean;
  created_at: string;
}

// Message types
export interface UserInfo {
  id: number;
  username: string;
}

export interface Message {
  id: number;
  subject: string;
  content: string;
  sender: UserInfo;
  recipient: UserInfo;
  is_read: boolean;
  created_at: string;
  read_at?: string;
}

export interface ConversationPartner {
  user_id: number;
  username: string;
  unread_count: number;
  last_message?: Message;
}

// Pagination types
export interface PaginationInfo {
  total: number;
  page: number;
  per_page: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

// API response types
export interface ThreadListResponse extends PaginationInfo {
  threads: Thread[];
}

export interface PostListResponse extends PaginationInfo {
  posts: Post[];
}

export interface MessageListResponse extends PaginationInfo {
  messages: Message[];
}

export interface FileListResponse extends PaginationInfo {
  files: FileUpload[];
}

// Form types
export interface LoginForm {
  username: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirm_password: string;
}

export interface ThreadForm {
  title: string;
  content: string;
  category_id: number;
  is_anonymous: boolean;
}

export interface PostForm {
  content: string;
  thread_id: number;
  parent_id?: number;
  is_anonymous: boolean;
}

export interface MessageForm {
  recipient_username: string;
  subject: string;
  content: string;
}