import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Container, Box } from '@mui/material'
import MessagesList from '../../components/Messages/MessagesList'
import ConversationView from '../../components/Messages/ConversationView'
import ComposeMessage from '../../components/Messages/ComposeMessage'

const MessagesPage: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Routes>
        <Route index element={<MessagesList />} />
        <Route path="inbox" element={<MessagesList type="inbox" />} />
        <Route path="sent" element={<MessagesList type="sent" />} />
        <Route path="compose" element={<ComposeMessage />} />
        <Route path="conversation/:userId" element={<ConversationView />} />
        <Route path="*" element={<Navigate to="/messages/inbox" replace />} />
      </Routes>
    </Container>
  )
}

export default MessagesPage