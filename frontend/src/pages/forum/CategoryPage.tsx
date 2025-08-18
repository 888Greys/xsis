import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Avatar,
  Chip,
  Stack,
  Pagination,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Skeleton,
  Fab,
} from '@mui/material'
import {
  Add as AddIcon,
  PushPin as PinIcon,
  Lock as LockIcon,
  Visibility as ViewIcon,
  Reply as ReplyIcon,
  Person as PersonIcon,
} from '@mui/icons-material'
import { useGetCategoriesQuery, useGetThreadsQuery } from '../../store/api/forumApi'
import { useAppSelector } from '../../hooks/redux'
import { formatRelativeTime, formatCount, formatUsername } from '../../utils/formatters'
import { ThreadSortBy, SortOrder } from '../../types'

const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState<ThreadSortBy>(ThreadSortBy.LAST_POST)
  const [sortOrder, setSortOrder] = useState<SortOrder>(SortOrder.DESC)
  
  const { data: categories } = useGetCategoriesQuery({})
  const category = categories?.find((cat) => cat.slug === slug)
  
  const { data: threadsData, isLoading } = useGetThreadsQuery({
    category_id: category?.id,
    page,
    per_page: 20,
    sort_by: sortBy,
    sort_order: sortOrder,
  }, {
    skip: !category?.id,
  })

  const handleCreateThread = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    // TODO: Open create thread modal or navigate to create thread page
  }

  const handleThreadClick = (threadId: number) => {
    navigate(`/forum/thread/${threadId}`)
  }

  if (!category && !isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" color="error">
          Category not found
        </Typography>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Category Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          {category?.name || <Skeleton width={300} />}
        </Typography>
        {category?.description && (
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            {category.description}
          </Typography>
        )}
        <Stack direction="row" spacing={2} alignItems="center">
          <Chip
            label={`${formatCount(category?.thread_count || 0)} threads`}
            variant="outlined"
            color="primary"
          />
          <Chip
            label={`${formatCount(category?.post_count || 0)} posts`}
            variant="outlined"
            color="secondary"
          />
        </Stack>
      </Box>

      {/* Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              value={sortBy}
              label="Sort by"
              onChange={(e) => setSortBy(e.target.value as ThreadSortBy)}
            >
              <MenuItem value={ThreadSortBy.LAST_POST}>Last Post</MenuItem>
              <MenuItem value={ThreadSortBy.CREATED}>Created</MenuItem>
              <MenuItem value={ThreadSortBy.REPLIES}>Replies</MenuItem>
              <MenuItem value={ThreadSortBy.VIEWS}>Views</MenuItem>
              <MenuItem value={ThreadSortBy.TITLE}>Title</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>Order</InputLabel>
            <Select
              value={sortOrder}
              label="Order"
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            >
              <MenuItem value={SortOrder.DESC}>Desc</MenuItem>
              <MenuItem value={SortOrder.ASC}>Asc</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {isAuthenticated && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateThread}
          >
            New Thread
          </Button>
        )}
      </Box>

      {/* Threads List */}
      <Stack spacing={2}>
        {isLoading ? (
          Array.from({ length: 10 }).map((_, index) => (
            <Card key={index}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <Skeleton variant="circular" width={40} height={40} />
                  <Box sx={{ flexGrow: 1 }}>
                    <Skeleton variant="text" width="60%" height={24} />
                    <Skeleton variant="text" width="100%" height={20} sx={{ mt: 1 }} />
                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                      <Skeleton variant="rectangular" width={60} height={20} />
                      <Skeleton variant="rectangular" width={60} height={20} />
                      <Skeleton variant="rectangular" width={80} height={20} />
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))
        ) : threadsData?.threads.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No threads in this category yet
              </Typography>
              <Typography variant="body2" color="text.disabled" sx={{ mb: 2 }}>
                Be the first to start a discussion!
              </Typography>
              {isAuthenticated && (
                <Button variant="contained" onClick={handleCreateThread}>
                  Create First Thread
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          threadsData?.threads.map((thread) => (
            <Card
              key={thread.id}
              sx={{
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  boxShadow: 2,
                  transform: 'translateY(-1px)',
                },
              }}
              onClick={() => handleThreadClick(thread.id)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {thread.is_anonymous ? (
                      <PersonIcon />
                    ) : (
                      thread.author.username.charAt(0).toUpperCase()
                    )}
                  </Avatar>
                  
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      {thread.is_pinned && (
                        <PinIcon color="warning" fontSize="small" />
                      )}
                      {thread.is_locked && (
                        <LockIcon color="disabled" fontSize="small" />
                      )}
                      <Typography
                        variant="h6"
                        component="h3"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {thread.title}
                      </Typography>
                    </Box>
                    
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        mb: 2,
                      }}
                    >
                      {thread.content}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                      <Typography variant="caption" color="text.disabled">
                        by {formatUsername(thread.author.username, thread.is_anonymous)}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ViewIcon fontSize="small" color="disabled" />
                        <Typography variant="caption" color="text.disabled">
                          {formatCount(thread.view_count)}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ReplyIcon fontSize="small" color="disabled" />
                        <Typography variant="caption" color="text.disabled">
                          {formatCount(thread.reply_count)}
                        </Typography>
                      </Box>
                      
                      <Typography variant="caption" color="text.disabled">
                        {formatRelativeTime(thread.last_post_at)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))
        )}
      </Stack>

      {/* Pagination */}
      {threadsData && threadsData.pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={threadsData.pages}
            page={page}
            onChange={(_, newPage) => setPage(newPage)}
            color="primary"
            size="large"
          />
        </Box>
      )}

      {/* Floating Action Button */}
      {isAuthenticated && (
        <Fab
          color="primary"
          aria-label="create thread"
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
          }}
          onClick={handleCreateThread}
        >
          <AddIcon />
        </Fab>
      )}
    </Container>
  )
}

export default CategoryPage