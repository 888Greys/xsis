import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Button,
  TextField,
  IconButton,
  Pagination,
  Skeleton,
  Divider,
} from '@mui/material'
import {
  ArrowBack as BackIcon,
  Send as SendIcon,
  Person as PersonIcon,
} from '@mui/icons-material'
import {
  useGetConversationQuery,
  useSendMessageMutation,
} from '../../store/api/messageApi'
import { useAppSelector } from '../../hooks/redux'
import { formatRelativeTime } from '../../utils/formatters'

const ConversationView: React.FC = () => {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)
  
  const [page, setPage] = useState(1)
  const [replySubject, setReplySubject] = useState('')
  const [replyContent, setReplyContent] = useState('')
  
  const otherUserId = parseInt(userId || '0')
  
  const { data: conversationData, isLoading } = useGetConversationQuery({
    user_id: otherUserId,
    page,
    per_page: 20,
  }, {
    skip: !otherUserId,
  })
  
  const [sendMessage, { isLoading: sending }] = useSendMessageMutation()

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!replyContent.trim() || !replySubject.trim()) return
    
    // Get the other user's username from the conversation
    const otherUser = conversationData?.messages[0]?.sender.id === user?.id 
      ? conversationData?.messages[0]?.recipient
      : conversationData?.messages[0]?.sender
    
    if (!otherUser) return
    
    try {
      await sendMessage({
        recipient_username: otherUser.username,
        subject: replySubject,
        content: replyContent,
      }).unwrap()
      
      setReplySubject('')
      setReplyContent('')
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  if (isLoading) {
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Skeleton variant="circular" width={24} height={24} />
          <Skeleton variant="text" width="30%" height={32} />
        </Box>
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Skeleton variant="circular" width={40} height={40} />
                <Box sx={{ flexGrow: 1 }}>
                  <Skeleton variant="text" width="40%" height={20} />
                  <Skeleton variant="text" width="100%" height={60} />
                  <Skeleton variant="text" width="20%" height={16} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    )
  }

  if (!conversationData || conversationData.messages.length === 0) {
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <IconButton onClick={() => navigate('/messages')}>
            <BackIcon />
          </IconButton>
          <Typography variant="h5">Conversation</Typography>
        </Box>
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" color="text.secondary">
              No conversation found
            </Typography>
          </CardContent>
        </Card>
      </Box>
    )
  }

  // Get the other user from the first message
  const otherUser = conversationData.messages[0]?.sender.id === user?.id 
    ? conversationData.messages[0]?.recipient
    : conversationData.messages[0]?.sender

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate('/messages')}>
          <BackIcon />
        </IconButton>
        <Avatar sx={{ bgcolor: 'primary.main' }}>
          {otherUser?.username.charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="h5">
          Conversation with {otherUser?.username}
        </Typography>
      </Box>

      {/* Messages */}
      <Box sx={{ mb: 4 }}>
        {conversationData.messages.map((message, index) => {
          const isFromCurrentUser = message.sender.id === user?.id
          const showAvatar = index === 0 || 
            conversationData.messages[index - 1]?.sender.id !== message.sender.id

          return (
            <Box key={message.id} sx={{ mb: 2 }}>
              <Card
                sx={{
                  ml: isFromCurrentUser ? 4 : 0,
                  mr: isFromCurrentUser ? 0 : 4,
                  bgcolor: isFromCurrentUser ? 'primary.light' : 'background.paper',
                  color: isFromCurrentUser ? 'primary.contrastText' : 'text.primary',
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    {showAvatar && !isFromCurrentUser && (
                      <Avatar sx={{ bgcolor: 'secondary.main' }}>
                        {message.sender.username.charAt(0).toUpperCase()}
                      </Avatar>
                    )}
                    
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography
                          variant="subtitle2"
                          sx={{ 
                            color: isFromCurrentUser ? 'primary.contrastText' : 'text.secondary',
                            opacity: 0.8 
                          }}
                        >
                          {isFromCurrentUser ? 'You' : message.sender.username}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ 
                            color: isFromCurrentUser ? 'primary.contrastText' : 'text.disabled',
                            opacity: 0.7 
                          }}
                        >
                          {formatRelativeTime(message.created_at)}
                        </Typography>
                      </Box>
                      
                      <Typography
                        variant="subtitle1"
                        sx={{ 
                          fontWeight: 600, 
                          mb: 1,
                          color: isFromCurrentUser ? 'primary.contrastText' : 'text.primary'
                        }}
                      >
                        {message.subject}
                      </Typography>
                      
                      <Typography
                        variant="body1"
                        sx={{ 
                          whiteSpace: 'pre-wrap',
                          color: isFromCurrentUser ? 'primary.contrastText' : 'text.primary'
                        }}
                      >
                        {message.content}
                      </Typography>
                    </Box>
                    
                    {showAvatar && isFromCurrentUser && (
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {user?.username?.charAt(0).toUpperCase()}
                      </Avatar>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Box>
          )
        })}
      </Box>

      {/* Pagination */}
      {conversationData.pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
          <Pagination
            count={conversationData.pages}
            page={page}
            onChange={(_, newPage) => setPage(newPage)}
            color="primary"
          />
        </Box>
      )}

      {/* Reply Form */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Send Reply
          </Typography>
          
          <Box component="form" onSubmit={handleSendReply}>
            <TextField
              fullWidth
              label="Subject"
              value={replySubject}
              onChange={(e) => setReplySubject(e.target.value)}
              sx={{ mb: 2 }}
              required
            />
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Message"
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              sx={{ mb: 2 }}
              required
            />
            
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={!replyContent.trim() || !replySubject.trim() || sending}
                startIcon={<SendIcon />}
              >
                {sending ? 'Sending...' : 'Send Reply'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default ConversationView