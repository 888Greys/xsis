import { configureStore } from '@reduxjs/toolkit'
import { authApi } from './api/authApi'
import { forumApi } from './api/forumApi'
import { messageApi } from './api/messageApi'
import { fileApi } from './api/fileApi'
import authSlice from './slices/authSlice'
import uiSlice from './slices/uiSlice'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    ui: uiSlice,
    [authApi.reducerPath]: authApi.reducer,
    [forumApi.reducerPath]: forumApi.reducer,
    [messageApi.reducerPath]: messageApi.reducer,
    [fileApi.reducerPath]: fileApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      forumApi.middleware,
      messageApi.middleware,
      fileApi.middleware
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch