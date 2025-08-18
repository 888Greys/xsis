import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { 
  Category, 
  Thread, 
  Post, 
  ThreadListResponse, 
  PostListResponse,
  ThreadForm,
  PostForm,
  ThreadSortBy,
  SortOrder 
} from '../../types'
import { RootState } from '../index'

export const forumApi = createApi({
  reducerPath: 'forumApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/forum',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  tagTypes: ['Category', 'Thread', 'Post'],
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], { includeInactive?: boolean }>({
      query: ({ includeInactive = false } = {}) => ({
        url: '/categories',
        params: { include_inactive: includeInactive },
      }),
      providesTags: ['Category'],
    }),
    createCategory: builder.mutation<Category, {
      name: string
      description?: string
      slug: string
      position?: number
      is_active?: boolean
      is_private?: boolean
    }>({
      query: (categoryData) => ({
        url: '/categories',
        method: 'POST',
        body: categoryData,
      }),
      invalidatesTags: ['Category'],
    }),
    getThreads: builder.query<ThreadListResponse, {
      category_id?: number
      page?: number
      per_page?: number
      sort_by?: ThreadSortBy
      sort_order?: SortOrder
    }>({
      query: (params) => ({
        url: '/threads',
        params,
      }),
      providesTags: ['Thread'],
    }),
    getThread: builder.query<Thread, number>({
      query: (threadId) => `/threads/${threadId}`,
      providesTags: (result, error, threadId) => [{ type: 'Thread', id: threadId }],
    }),
    createThread: builder.mutation<Thread, ThreadForm>({
      query: (threadData) => ({
        url: '/threads',
        method: 'POST',
        body: threadData,
      }),
      invalidatesTags: ['Thread', 'Category'],
    }),
    updateThread: builder.mutation<Thread, {
      id: number
      title?: string
      content?: string
      is_pinned?: boolean
      is_locked?: boolean
    }>({
      query: ({ id, ...updates }) => ({
        url: `/threads/${id}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Thread', id }],
    }),
    deleteThread: builder.mutation<{ message: string }, number>({
      query: (threadId) => ({
        url: `/threads/${threadId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Thread', 'Category'],
    }),
    getThreadPosts: builder.query<PostListResponse, {
      threadId: number
      page?: number
      per_page?: number
    }>({
      query: ({ threadId, page = 1, per_page = 20 }) => ({
        url: `/threads/${threadId}/posts`,
        params: { page, per_page },
      }),
      providesTags: (result, error, { threadId }) => [
        { type: 'Post', id: `thread-${threadId}` }
      ],
    }),
    createPost: builder.mutation<Post, PostForm>({
      query: (postData) => ({
        url: '/posts',
        method: 'POST',
        body: postData,
      }),
      invalidatesTags: (result, error, { thread_id }) => [
        { type: 'Post', id: `thread-${thread_id}` },
        { type: 'Thread', id: thread_id }
      ],
    }),
    updatePost: builder.mutation<Post, { id: number; content: string }>({
      query: ({ id, content }) => ({
        url: `/posts/${id}`,
        method: 'PUT',
        body: { content },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Post', id }],
    }),
    deletePost: builder.mutation<{ message: string }, number>({
      query: (postId) => ({
        url: `/posts/${postId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Post'],
    }),
    searchForum: builder.query<{
      threads: Thread[]
      posts: Post[]
      total_threads: number
      total_posts: number
      query: string
      page: number
      per_page: number
    }, {
      query: string
      category_id?: number
      search_in?: string
      sort_by?: string
      sort_order?: string
      page?: number
      per_page?: number
    }>({
      query: ({ query, ...params }) => ({
        url: '/search',
        method: 'POST',
        body: { query, ...params },
        params: { page: params.page, per_page: params.per_page },
      }),
    }),
  }),
})

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useGetThreadsQuery,
  useGetThreadQuery,
  useCreateThreadMutation,
  useUpdateThreadMutation,
  useDeleteThreadMutation,
  useGetThreadPostsQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
  useSearchForumQuery,
} = forumApi