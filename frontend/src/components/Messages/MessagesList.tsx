import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  Tabs,
  Tab,
  Pagination,
  TextField,
  InputAdornment,
  IconButton,
  Skeleton,
  Fab,
} from '@mui/material'
import {
  Search as SearchIcon,
  Add as AddIcon,
  Person as PersonIcon,
  MarkEmailRead as ReadIcon,
} from '@mui/icons-material'
import {
  useGetInboxQuery,
  useGetSentMessagesQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from '../../store/api/messageApi'
import { formatRelativeTime, formatUsername } from '../../utils/formatters'

interface MessagesListProps {
  type?: 'inbox' | 'sent'
}

const MessagesList: React.FC<MessagesListProps> = ({ type = 'inbox' }) => {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentTab, setCurrentTab] = useState(type === 'sent' ? 1 : 0)

  const { data: inboxData, isLoading: inboxLoading } = useGetInboxQuery({
    page,
    per_page: 20,
  }, {
    skip: currentTab !== 0,
  })

  const { data: sentData, isLoading: sentLoading } = useGetSentMessagesQuery({
    page,
    per_page: 20,
  }, {
    skip: currentTab !== 1,
  })

  const [markAsRead] = useMarkAsReadMutation()
  const [markAllAsRead] = useMarkAllAsReadMutation()

  const currentData = currentTab === 0 ? inboxData : sentData
  const isLoading = currentTab === 0 ? inboxLoading : sentLoading

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue)
    setPage(1)
    if (newValue === 0) {
      navigate('/messages/inbox')
    } else {
      navigate('/messages/sent')
    }
  }

  const handleMessageClick = async (messageId: number, senderId: number, isRead: boolean) => {
    if (!isRead && currentTab === 0) {
      try {
        await markAsRead(messageId).unwrap()
      } catch (error) {
        console.error('Failed to mark as read:', error)
      }
    }
    navigate(`/messages/conversation/${senderId}`)
  }

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead().unwrap()
    } catch (error) {
      console.error('Failed to mark all as read:', error)
    }
  }

  const filteredMessages = currentData?.messages.filter((message) =>
    message.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    message.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (currentTab === 0 
      ? message.sender.username.toLowerCase().includes(searchQuery.toLowerCase())
      : message.recipient.username.toLowerCase().includes(searchQuery.toLowerCase())
    )
  ) || []

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h3" component="h1">
          Messages
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/messages/compose')}
        >
          Compose
        </Button>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={currentTab} onChange={handleTabChange}>
          <Tab label="Inbox" />
          <Tab label="Sent" />
        </Tabs>
      </Box>

      {/* Search and Actions */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
        <TextField
          placeholder="Search messages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ flexGrow: 1, maxWidth: 400 }}
        />
        
        {currentTab === 0 && (
          <Button
            variant="outlined"
            startIcon={<ReadIcon />}
            onClick={handleMarkAllRead}
          >
            Mark All Read
          </Button>
        )}
      </Box>

      {/* Messages List */}
      {isLoading ? (
        <Box>
          {Array.from({ length: 10 }).map((_, index) => (
            <Card key={index} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Skeleton variant="circular" width={40} height={40} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Skeleton variant="text" width="60%" height={20} />
                    <Skeleton variant="text" width="100%" height={16} />
                    <Skeleton variant="text" width="30%" height={14} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : filteredMessages.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <PersonIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              {searchQuery ? 'No messages found' : `No ${currentTab === 0 ? 'inbox' : 'sent'} messages`}
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
              {searchQuery 
                ? 'Try adjusting your search terms'
                : currentTab === 0 
                  ? 'You have no messages in your inbox'
                  : 'You have not sent any messages yet'
              }
            </Typography>
            {!searchQuery && (
              <Button
                variant="contained"
                onClick={() => navigate('/messages/compose')}
              >
                Send Your First Message
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Box>
          {filteredMessages.map((message) => {
            const otherUser = currentTab === 0 ? message.sender : message.recipient
            const isUnread = currentTab === 0 && !message.is_read

            return (
              <Card
                key={message.id}
                sx={{
                  mb: 2,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  bgcolor: isUnread ? 'action.hover' : 'background.paper',
                  '&:hover': {
                    boxShadow: 2,
                    transform: 'translateY(-1px)',
                  },
                }}
                onClick={() => handleMessageClick(message.id, otherUser.id, message.is_read)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {otherUser.username.charAt(0).toUpperCase()}
                    </Avatar>
                    
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: isUnread ? 600 : 400,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {currentTab === 0 ? 'From' : 'To'}: {otherUser.username}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {isUnread && (
                            <Chip label="New" color="primary" size="small" />
                          )}
                          <Typography variant="caption" color="text.disabled">
                            {formatRelativeTime(message.created_at)}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: isUnread ? 600 : 400,
                          mb: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {message.subject}
                      </Typography>
                      
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {message.content}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            )
          })}

          {/* Pagination */}
          {currentData && currentData.pages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={currentData.pages}
                page={page}
                onChange={(_, newPage) => setPage(newPage)}
                color="primary"
              />
            </Box>
          )}
        </Box>
      )}

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="compose message"
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
        }}
        onClick={() => navigate('/messages/compose')}
      >
        <AddIcon />
      </Fab>
    </Box>
  )
}

export default MessagesList