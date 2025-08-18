import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Avatar,
  Chip,
  Stack,
  Pagination,
  TextField,
  FormControlLabel,
  Checkbox,
  Skeleton,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import {
  Reply as ReplyIcon,
  PushPin as PinIcon,
  Lock as LockIcon,
  Visibility as ViewIcon,
  Person as PersonIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Security as SecurityIcon,
} from '@mui/icons-material'
import { useGetThreadQuery, useGetThreadPostsQuery, useCreatePostMutation } from '../../store/api/forumApi'
import { useAppSelector } from '../../hooks/redux'
import { formatRelativeTime, formatCount, formatUsername } from '../../utils/formatters'
import TerminalCard from '../../components/BreachForums/TerminalCard'
import NeonButton from '../../components/BreachForums/NeonButton'
import CyberAvatar from '../../components/BreachForums/CyberAvatar'
import UserRankBadge from '../../components/BreachForums/UserRankBadge'

const ThreadPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  
  const [page, setPage] = useState(1)
  const [replyContent, setReplyContent] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null)
  
  const threadId = parseInt(id || '0')
  
  const { data: thread, isLoading: threadLoading } = useGetThreadQuery(threadId, {
    skip: !threadId,
  })
  
  const { data: postsData, isLoading: postsLoading } = useGetThreadPostsQuery({
    threadId,
    page,
    per_page: 20,
  }, {
    skip: !threadId,
  })
  
  const [createPost, { isLoading: submitting }] = useCreatePostMutation()

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!replyContent.trim() || !isAuthenticated) return
    
    try {
      await createPost({
        content: replyContent,
        thread_id: threadId,
        is_anonymous: isAnonymous,
      }).unwrap()
      
      setReplyContent('')
      setIsAnonymous(false)
    } catch (error) {
      console.error('Failed to create post:', error)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, postId: number) => {
    setAnchorEl(event.currentTarget)
    setSelectedPostId(postId)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedPostId(null)
  }

  if (threadLoading) {
    return (
      <Container 
        maxWidth="lg" 
        sx={{ 
          py: { xs: 2, sm: 4 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <TerminalCard>
          <Box sx={{ p: 2 }}>
            <Skeleton 
              variant="text" 
              width="60%" 
              height={40} 
              sx={{ bgcolor: 'rgba(0, 255, 65, 0.1)' }}
            />
            <Skeleton 
              variant="text" 
              width="100%" 
              height={20} 
              sx={{ mt: 2, bgcolor: 'rgba(0, 255, 65, 0.1)' }}
            />
            <Skeleton 
              variant="rectangular" 
              width="100%" 
              height={200} 
              sx={{ mt: 3, bgcolor: 'rgba(0, 255, 65, 0.1)' }}
            />
          </Box>
        </TerminalCard>
      </Container>
    )
  }

  if (!thread) {
    return (
      <Container 
        maxWidth="lg" 
        sx={{ 
          py: { xs: 2, sm: 4 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <TerminalCard sx={{ textAlign: 'center', py: { xs: 6, sm: 8 } }}>
          <SecurityIcon sx={{ fontSize: 64, color: '#666666', mb: 2 }} />
          <Typography 
            variant="h4" 
            sx={{
              fontFamily: '"Fira Code", monospace',
              color: '#ff4444',
              textShadow: '0 0 10px rgba(255, 68, 68, 0.5)',
            }}
          >
            THREAD NOT FOUND
          </Typography>
          <Typography 
            variant="body1" 
            sx={{
              color: '#888888',
              fontFamily: '"Fira Code", monospace',
              mt: 2,
            }}
          >
            The requested thread does not exist or has been deleted.
          </Typography>
        </TerminalCard>
      </Container>
    )
  }

  return (
    <Container 
      maxWidth="lg" 
      sx={{ 
        py: { xs: 2, sm: 4 },
        px: { xs: 2, sm: 3 },
      }}
    >
      {/* Thread Header */}
      <TerminalCard sx={{ mb: 3 }} borderColor="#00ff41">
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'flex-start', 
            gap: { xs: 1.5, sm: 2 },
            flexDirection: { xs: 'column', sm: 'row' }
          }}>
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 2,
              width: { xs: '100%', sm: 'auto' }
            }}>
              <CyberAvatar
                username={thread.is_anonymous ? 'anonymous' : thread.author.username}
                rank={thread.author.rank as any}
                status="online"
                size={{ xs: 'small', sm: 'medium' }}
              />
              
              <Box sx={{ display: { xs: 'block', sm: 'none' }, flexGrow: 1 }}>
                <Typography 
                  variant="subtitle2" 
                  sx={{
                    color: '#00ff41',
                    fontFamily: '"Fira Code", monospace',
                    fontWeight: 600,
                  }}
                >
                  {formatUsername(thread.author.username, thread.is_anonymous)}
                </Typography>
                <UserRankBadge rank={thread.author.rank as any} size="small" />
              </Box>
            </Box>
            
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 1, 
                mb: 2,
                flexDirection: { xs: 'column', sm: 'row' },
                flexWrap: 'wrap'
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {thread.is_pinned && (
                    <Chip
                      icon={<PinIcon />}
                      label="PINNED"
                      size="small"
                      sx={{
                        backgroundColor: '#ffff00',
                        color: '#000000',
                        fontFamily: '"Fira Code", monospace',
                        fontSize: '0.7rem',
                      }}
                    />
                  )}
                  {thread.is_locked && (
                    <Chip
                      icon={<LockIcon />}
                      label="LOCKED"
                      size="small"
                      sx={{
                        backgroundColor: '#ff4444',
                        color: '#000000',
                        fontFamily: '"Fira Code", monospace',
                        fontSize: '0.7rem',
                      }}
                    />
                  )}
                </Box>
                
                <Typography 
                  variant="h4" 
                  component="h1"
                  sx={{
                    fontFamily: '"Fira Code", monospace',
                    color: '#00ff41',
                    fontWeight: 600,
                    fontSize: { xs: '1.5rem', sm: '2rem', md: '2.25rem' },
                    textShadow: '0 0 10px rgba(0, 255, 65, 0.3)',
                    wordBreak: 'break-word',
                  }}
                >
                  {thread.title}
                </Typography>
              </Box>
              
              <Typography 
                variant="body1" 
                sx={{ 
                  mb: 2, 
                  whiteSpace: 'pre-wrap',
                  color: '#cccccc',
                  fontFamily: '"Fira Code", monospace',
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  lineHeight: 1.6,
                }}
              >
                {thread.content}
              </Typography>
              
              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={{ xs: 1, sm: 2 }} 
                sx={{ 
                  alignItems: { xs: 'flex-start', sm: 'center' },
                  gap: 1,
                  flexWrap: 'wrap'
                }}
              >
                <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
                  <Typography 
                    variant="body2" 
                    sx={{
                      color: '#888888',
                      fontFamily: '"Fira Code", monospace',
                    }}
                  >
                    by {formatUsername(thread.author.username, thread.is_anonymous)}
                  </Typography>
                  <UserRankBadge rank={thread.author.rank as any} size="small" />
                </Box>
                
                <Chip
                  label={thread.category.name}
                  size="small"
                  onClick={() => navigate(`/forum/category/${thread.category.slug}`)}
                  sx={{ 
                    cursor: 'pointer',
                    backgroundColor: 'rgba(255, 0, 128, 0.1)',
                    color: '#ff0080',
                    border: '1px solid #ff0080',
                    fontFamily: '"Fira Code", monospace',
                    fontSize: '0.75rem',
                  }}
                />
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ViewIcon fontSize="small" sx={{ color: '#666666' }} />
                  <Typography 
                    variant="body2" 
                    sx={{
                      color: '#666666',
                      fontFamily: '"Fira Code", monospace',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    }}
                  >
                    {formatCount(thread.view_count)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ReplyIcon fontSize="small" sx={{ color: '#666666' }} />
                  <Typography 
                    variant="body2" 
                    sx={{
                      color: '#666666',
                      fontFamily: '"Fira Code", monospace',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    }}
                  >
                    {formatCount(thread.reply_count)}
                  </Typography>
                </Box>
                
                <Typography 
                  variant="body2" 
                  sx={{
                    color: '#666666',
                    fontFamily: '"Fira Code", monospace',
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  }}
                >
                  {formatRelativeTime(thread.created_at)}
                </Typography>
              </Stack>
            </Box>
          </Box>
        </Box>
      </TerminalCard>

      {/* Posts */}
      <Stack spacing={{ xs: 1.5, sm: 2 }} sx={{ mb: 4 }}>
        {postsLoading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <TerminalCard key={index}>
              <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 2 } }}>
                  <Skeleton 
                    variant="circular" 
                    width={{ xs: 32, sm: 40 }} 
                    height={{ xs: 32, sm: 40 }} 
                    sx={{ bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                  />
                  <Box sx={{ flexGrow: 1 }}>
                    <Skeleton 
                      variant="text" 
                      width="20%" 
                      height={20} 
                      sx={{ bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                    />
                    <Skeleton 
                      variant="text" 
                      width="100%" 
                      height={60} 
                      sx={{ mt: 1, bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                    />
                    <Skeleton 
                      variant="text" 
                      width="30%" 
                      height={16} 
                      sx={{ mt: 1, bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                    />
                  </Box>
                </Box>
              </Box>
            </TerminalCard>
          ))
        ) : (
          postsData?.posts.map((post, index) => {
            const postColors = ['#ff0080', '#00ffff', '#8000ff', '#ffff00', '#ff4444']
            const borderColor = postColors[index % postColors.length]
            
            return (
              <TerminalCard key={post.id} borderColor={borderColor}>
                <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'flex-start', 
                    gap: { xs: 1.5, sm: 2 },
                    flexDirection: { xs: 'column', sm: 'row' }
                  }}>
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 2,
                      width: { xs: '100%', sm: 'auto' }
                    }}>
                      <CyberAvatar
                        username={post.is_anonymous ? 'anonymous' : post.author.username}
                        rank={post.author.rank as any}
                        status="online"
                        size={{ xs: 'small', sm: 'medium' }}
                      />
                      
                      <Box sx={{ display: { xs: 'block', sm: 'none' }, flexGrow: 1 }}>
                        <Typography 
                          variant="subtitle2" 
                          sx={{
                            color: borderColor,
                            fontFamily: '"Fira Code", monospace',
                            fontWeight: 600,
                          }}
                        >
                          {formatUsername(post.author.username, post.is_anonymous)}
                        </Typography>
                        <UserRankBadge rank={post.author.rank as any} size="small" />
                      </Box>
                      
                      <Box sx={{ 
                        display: { xs: 'flex', sm: 'none' }, 
                        alignItems: 'center', 
                        gap: 1,
                        ml: 'auto'
                      }}>
                        <Typography 
                          variant="caption" 
                          sx={{
                            color: '#666666',
                            fontFamily: '"Fira Code", monospace',
                            fontSize: '0.7rem',
                          }}
                        >
                          {formatRelativeTime(post.created_at)}
                        </Typography>
                        
                        {isAuthenticated && user?.id === post.author.id && (
                          <IconButton
                            size="small"
                            onClick={(e) => handleMenuOpen(e, post.id)}
                            sx={{ color: '#666666' }}
                          >
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </Box>
                    
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Box sx={{ 
                        display: { xs: 'none', sm: 'flex' }, 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        mb: 1 
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography 
                            variant="subtitle2" 
                            sx={{
                              color: borderColor,
                              fontFamily: '"Fira Code", monospace',
                              fontWeight: 600,
                            }}
                          >
                            {formatUsername(post.author.username, post.is_anonymous)}
                          </Typography>
                          <UserRankBadge rank={post.author.rank as any} size="small" />
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography 
                            variant="caption" 
                            sx={{
                              color: '#666666',
                              fontFamily: '"Fira Code", monospace',
                            }}
                          >
                            {formatRelativeTime(post.created_at)}
                          </Typography>
                          
                          {isAuthenticated && user?.id === post.author.id && (
                            <IconButton
                              size="small"
                              onClick={(e) => handleMenuOpen(e, post.id)}
                              sx={{ color: '#666666' }}
                            >
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      </Box>
                      
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          whiteSpace: 'pre-wrap',
                          color: '#cccccc',
                          fontFamily: '"Fira Code", monospace',
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                          lineHeight: 1.6,
                          wordBreak: 'break-word',
                        }}
                      >
                        {post.content}
                      </Typography>
                      
                      {post.is_edited && (
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            mt: 1, 
                            display: 'block',
                            color: '#666666',
                            fontFamily: '"Fira Code", monospace',
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                          }}
                        >
                          [EDITED] {post.edited_at ? formatRelativeTime(post.edited_at) : ''}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              </TerminalCard>
            )
          })
        )}
      </Stack>

      {/* Pagination */}
      {postsData && postsData.pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
          <Pagination
            count={postsData.pages}
            page={page}
            onChange={(_, newPage) => setPage(newPage)}
            color="primary"
          />
        </Box>
      )}

      {/* Reply Form */}
      {isAuthenticated && !thread.is_locked ? (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Post a Reply
            </Typography>
            
            <Box component="form" onSubmit={handleReplySubmit}>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Write your reply..."
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                sx={{ mb: 2 }}
              />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                    />
                  }
                  label="Post anonymously"
                />
                
                <Button
                  type="submit"
                  variant="contained"
                  disabled={!replyContent.trim() || submitting}
                  startIcon={<ReplyIcon />}
                >
                  {submitting ? 'Posting...' : 'Post Reply'}
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ) : !isAuthenticated ? (
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Typography variant="body1" gutterBottom>
              Please sign in to post a reply
            </Typography>
            <Button variant="contained" onClick={() => navigate('/login')}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <Typography variant="body1" color="text.disabled">
              This thread is locked and cannot accept new replies
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Post Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          <EditIcon sx={{ mr: 1 }} fontSize="small" />
          Edit
        </MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
          Delete
        </MenuItem>
      </Menu>
    </Container>
  )
}

export default ThreadPage