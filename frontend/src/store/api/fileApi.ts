import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { FileUpload, FileListResponse } from '../../types'
import { RootState } from '../index'

export const fileApi = createApi({
  reducerPath: 'fileApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/files',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  tagTypes: ['File'],
  endpoints: (builder) => ({
    uploadFile: builder.mutation<FileUpload, {
      file: File
      is_public?: boolean
      description?: string
    }>({
      query: ({ file, is_public = true, description }) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('is_public', is_public.toString())
        if (description) {
          formData.append('description', description)
        }
        return {
          url: '/upload',
          method: 'POST',
          body: formData,
        }
      },
      invalidatesTags: ['File'],
    }),
    getMyFiles: builder.query<FileListResponse, {
      skip?: number
      limit?: number
    }>({
      query: (params) => ({
        url: '/my-files',
        params,
      }),
      providesTags: ['File'],
    }),
    getFileInfo: builder.query<FileUpload, number>({
      query: (fileId) => `/${fileId}`,
      providesTags: (result, error, fileId) => [{ type: 'File', id: fileId }],
    }),
    deleteFile: builder.mutation<{ message: string }, number>({
      query: (fileId) => ({
        url: `/${fileId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['File'],
    }),
    attachToThread: builder.mutation<{ message: string }, {
      thread_id: number
      file_id: number
      description?: string
    }>({
      query: ({ thread_id, file_id, description }) => ({
        url: `/attach/thread/${thread_id}`,
        method: 'POST',
        body: { file_id, description },
      }),
    }),
    attachToPost: builder.mutation<{ message: string }, {
      post_id: number
      file_id: number
      description?: string
    }>({
      query: ({ post_id, file_id, description }) => ({
        url: `/attach/post/${post_id}`,
        method: 'POST',
        body: { file_id, description },
      }),
    }),
    attachToMessage: builder.mutation<{ message: string }, {
      message_id: number
      file_id: number
      description?: string
    }>({
      query: ({ message_id, file_id, description }) => ({
        url: `/attach/message/${message_id}`,
        method: 'POST',
        body: { file_id, description },
      }),
    }),
  }),
})

export const {
  useUploadFileMutation,
  useGetMyFilesQuery,
  useGetFileInfoQuery,
  useDeleteFileMutation,
  useAttachToThreadMutation,
  useAttachToPostMutation,
  useAttachToMessageMutation,
} = fileApi