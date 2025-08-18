import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { 
  Message, 
  MessageListResponse, 
  ConversationPartner,
  MessageForm 
} from '../../types'
import { RootState } from '../index'

export const messageApi = createApi({
  reducerPath: 'messageApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/messages',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  tagTypes: ['Message', 'Conversation'],
  endpoints: (builder) => ({
    sendMessage: builder.mutation<Message, MessageForm>({
      query: (messageData) => ({
        url: '/send',
        method: 'POST',
        body: messageData,
      }),
      invalidatesTags: ['Message', 'Conversation'],
    }),
    getInbox: builder.query<MessageListResponse, {
      page?: number
      per_page?: number
      unread_only?: boolean
    }>({
      query: (params) => ({
        url: '/inbox',
        params,
      }),
      providesTags: ['Message'],
    }),
    getSentMessages: builder.query<MessageListResponse, {
      page?: number
      per_page?: number
    }>({
      query: (params) => ({
        url: '/sent',
        params,
      }),
      providesTags: ['Message'],
    }),
    getConversation: builder.query<MessageListResponse, {
      user_id: number
      page?: number
      per_page?: number
    }>({
      query: ({ user_id, ...params }) => ({
        url: `/conversation/${user_id}`,
        params,
      }),
      providesTags: (result, error, { user_id }) => [
        { type: 'Conversation', id: user_id }
      ],
    }),
    getConversationPartners: builder.query<{ partners: ConversationPartner[] }, void>({
      query: () => '/partners',
      providesTags: ['Conversation'],
    }),
    getUnreadCount: builder.query<{ unread_count: number }, void>({
      query: () => '/unread-count',
      providesTags: ['Message'],
    }),
    getMessage: builder.query<Message, number>({
      query: (messageId) => `/${messageId}`,
      providesTags: (result, error, messageId) => [{ type: 'Message', id: messageId }],
    }),
    markAsRead: builder.mutation<{ message: string }, number>({
      query: (messageId) => ({
        url: `/${messageId}/read`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, messageId) => [
        { type: 'Message', id: messageId },
        'Message'
      ],
    }),
    markAllAsRead: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/mark-all-read',
        method: 'POST',
      }),
      invalidatesTags: ['Message'],
    }),
    deleteMessage: builder.mutation<{ message: string }, number>({
      query: (messageId) => ({
        url: `/${messageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Message'],
    }),
    searchMessages: builder.query<{
      messages: Message[]
      total: number
      query: string
      page: number
      per_page: number
    }, {
      query: string
      page?: number
      per_page?: number
    }>({
      query: ({ query, ...params }) => ({
        url: '/search',
        method: 'POST',
        body: { query },
        params,
      }),
    }),
  }),
})

export const {
  useSendMessageMutation,
  useGetInboxQuery,
  useGetSentMessagesQuery,
  useGetConversationQuery,
  useGetConversationPartnersQuery,
  useGetUnreadCountQuery,
  useGetMessageQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteMessageMutation,
  useSearchMessagesQuery,
} = messageApi