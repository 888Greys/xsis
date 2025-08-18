import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'
import BreachForumsLayout from './components/BreachForums/BreachForumsLayout'
import BreachForumsHomePage from './components/BreachForums/BreachForumsHomePage'

// Import existing pages that will be styled with the new theme
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForumPage from './pages/forum/ForumPage'
import ThreadPage from './pages/forum/ThreadPage'
import CategoryPage from './pages/forum/CategoryPage'
import MessagesPage from './pages/messages/MessagesPage'
import FilesPage from './pages/files/FilesPage'
import ProfilePage from './pages/profile/ProfilePage'

import { useAppSelector } from './hooks/redux'

function App() {
  const { isAuthenticated } = useAppSelector((state) => state.auth)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected routes with BreachForums layout */}
        <Route path="/" element={<BreachForumsLayout />}>
          <Route index element={<BreachForumsHomePage />} />
          <Route path="forum" element={<ForumPage />} />
          <Route path="forum/category/:slug" element={<CategoryPage />} />
          <Route path="forum/thread/:id" element={<ThreadPage />} />
          
          {/* Authenticated routes */}
          {isAuthenticated ? (
            <>
              <Route path="messages/*" element={<MessagesPage />} />
              <Route path="files" element={<FilesPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </>
          ) : (
            <>
              <Route path="messages/*" element={<Navigate to="/login" replace />} />
              <Route path="files" element={<Navigate to="/login" replace />} />
              <Route path="profile" element={<Navigate to="/login" replace />} />
            </>
          )}
        </Route>
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Box>
  )
}

export default App