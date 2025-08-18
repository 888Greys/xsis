import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Stack,
  Chip,
  TextField,
  InputAdornment,
  Skeleton,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import {
  Search as SearchIcon,
  Add as AddIcon,
  TrendingUp as TrendingIcon,
  Forum as ForumIcon,
  Security as SecurityIcon,
} from '@mui/icons-material'
import { useGetCategoriesQuery } from '../../store/api/forumApi'
import { useAppSelector } from '../../hooks/redux'
import { formatCount, formatRelativeTime } from '../../utils/formatters'
import TerminalCard from '../../components/BreachForums/TerminalCard'
import NeonButton from '../../components/BreachForums/NeonButton'

const CategoryGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '16px',
  marginBottom: '32px',
  
  // Mobile responsiveness
  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '12px',
  },
  
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: '1fr', // Single column on mobile
    gap: '12px',
    marginBottom: '24px',
  },
}))

const CategoryCard = styled(TerminalCard)(({ theme }) => ({
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  minHeight: '200px',
  
  '&:hover': {
    transform: 'translateY(-4px)',
  },
  
  // Mobile responsiveness
  [theme.breakpoints.down('sm')]: {
    minHeight: '160px',
  },
}))

const NeonFab = styled(NeonButton)(({ theme }) => ({
  position: 'fixed',
  bottom: '24px',
  right: '24px',
  width: '56px',
  height: '56px',
  borderRadius: '50%',
  minWidth: 'unset',
  padding: '0',
  zIndex: 1050,
  
  // Mobile responsiveness
  [theme.breakpoints.down('sm')]: {
    bottom: '16px',
    right: '16px',
    width: '48px',
    height: '48px',
  },
}))

const ForumPage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const [searchQuery, setSearchQuery] = useState('')
  
  const { data: categories, isLoading } = useGetCategoriesQuery({})

  const filteredCategories = categories?.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreateThread = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    // TODO: Open create thread modal or navigate to create thread page
  }

  return (
    <Container 
      maxWidth="lg" 
      sx={{ 
        py: { xs: 2, sm: 4 }, // Less padding on mobile
        px: { xs: 2, sm: 3 }, // Responsive horizontal padding
      }}
    >
      {/* Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 }, textAlign: 'center' }}>
        <Typography 
          variant="h3" 
          component="h1" 
          gutterBottom
          sx={{
            fontFamily: '"Fira Code", monospace',
            color: '#00ff41',
            textShadow: '0 0 20px rgba(0, 255, 65, 0.5)',
            fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' }, // Responsive font size
          }}
        >
          FORUM CATEGORIES
        </Typography>
        <Typography 
          variant="body1" 
          sx={{
            color: '#888888',
            fontFamily: '"Fira Code", monospace',
            fontSize: { xs: '0.875rem', sm: '1rem' }, // Responsive font size
          }}
        >
          root@underground:~$ Browse the matrix discussions
        </Typography>
      </Box>

      {/* Search Bar */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <TextField
          fullWidth
          placeholder="Search the underground..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#00ff41' }} />
              </InputAdornment>
            ),
          }}
          sx={{
            maxWidth: 600,
            mx: 'auto',
            display: 'block',
            '& .MuiOutlinedInput-root': {
              fontFamily: '"Fira Code", monospace',
            },
          }}
        />
      </Box>

      {/* Categories Grid */}
      {isLoading ? (
        <CategoryGrid>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <TerminalCard key={i}>
              <Box sx={{ p: 2 }}>
                <Skeleton 
                  variant="text" 
                  width="60%" 
                  height={32} 
                  sx={{ bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                />
                <Skeleton 
                  variant="text" 
                  width="100%" 
                  height={20} 
                  sx={{ mt: 1, bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                />
                <Skeleton 
                  variant="text" 
                  width="80%" 
                  height={20} 
                  sx={{ bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                />
                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                  <Skeleton 
                    variant="rectangular" 
                    width={80} 
                    height={24} 
                    sx={{ borderRadius: 12, bgcolor: 'rgba(0, 255, 65, 0.1)' }}
                  />
                  <Skeleton 
                    variant="rectangular" 
                    width={70} 
                    height={24} 
                    sx={{ borderRadius: 12, bgcolor: 'rgba(255, 0, 128, 0.1)' }}
                  />
                </Box>
              </Box>
            </TerminalCard>
          ))}
        </CategoryGrid>
      ) : filteredCategories?.length === 0 ? (
        <TerminalCard sx={{ textAlign: 'center', py: { xs: 6, sm: 8 } }}>
          <SecurityIcon sx={{ fontSize: 64, color: '#666666', mb: 2 }} />
          <Typography 
            variant="h6" 
            gutterBottom
            sx={{
              fontFamily: '"Fira Code", monospace',
              color: '#888888',
            }}
          >
            NO CATEGORIES FOUND
          </Typography>
          <Typography 
            variant="body2" 
            sx={{
              color: '#666666',
              fontFamily: '"Fira Code", monospace',
            }}
          >
            {searchQuery ? 'Try adjusting your search terms' : 'No categories available'}
          </Typography>
        </TerminalCard>
      ) : (
        <CategoryGrid>
          {filteredCategories?.map((category) => {
            const categoryColors = ['#00ff41', '#ff0080', '#ffff00', '#8000ff', '#ff4444', '#00ffff']
            const color = categoryColors[Math.abs(category.name.charCodeAt(0)) % categoryColors.length]
            
            return (
              <CategoryCard
                key={category.id}
                borderColor={color}
                onClick={() => navigate(`/forum/category/${category.slug}`)}
              >
                <Box sx={{ p: 2 }}>
                  <Typography 
                    variant="h6" 
                    component="h2" 
                    gutterBottom
                    sx={{
                      fontFamily: '"Fira Code", monospace',
                      color: color,
                      fontWeight: 600,
                    }}
                  >
                    {category.name}
                  </Typography>
                  
                  <Typography
                    variant="body2"
                    sx={{ 
                      mb: 2,
                      color: '#cccccc',
                      fontFamily: '"Fira Code", monospace',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      minHeight: { xs: '60px', sm: '80px' },
                    }}
                  >
                    {category.description || 'No description available'}
                  </Typography>

                  <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
                    <Chip
                      icon={<TrendingIcon />}
                      label={`${formatCount(category.thread_count)} threads`}
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(0, 255, 65, 0.1)',
                        color: '#00ff41',
                        border: '1px solid #00ff41',
                        fontFamily: '"Fira Code", monospace',
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      }}
                    />
                    <Chip
                      label={`${formatCount(category.post_count)} posts`}
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(255, 0, 128, 0.1)',
                        color: '#ff0080',
                        border: '1px solid #ff0080',
                        fontFamily: '"Fira Code", monospace',
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      }}
                    />
                  </Stack>

                  {category.updated_at && (
                    <Typography 
                      variant="caption" 
                      sx={{
                        color: '#666666',
                        fontFamily: '"Fira Code", monospace',
                        display: 'block',
                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      }}
                    >
                      Last: {formatRelativeTime(category.updated_at)}
                    </Typography>
                  )}
                  
                  <Stack 
                    direction={{ xs: 'column', sm: 'row' }} 
                    spacing={1} 
                    sx={{ mt: 2 }}
                  >
                    <NeonButton
                      size="small"
                      neonColor={color}
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(`/forum/category/${category.slug}`)
                      }}
                      sx={{
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 0.5 },
                        flex: 1,
                      }}
                    >
                      BROWSE
                    </NeonButton>
                    <NeonButton
                      size="small"
                      variant="outlined"
                      neonColor="#ff0080"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCreateThread()
                      }}
                      sx={{
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        py: { xs: 1, sm: 0.5 },
                        flex: 1,
                      }}
                    >
                      NEW THREAD
                    </NeonButton>
                  </Stack>
                </Box>
              </CategoryCard>
            )
          })}
        </CategoryGrid>
      )}

      {/* Floating Action Button */}
      {isAuthenticated && (
        <NeonFab
          neonColor="#00ff41"
          aria-label="create thread"
          onClick={handleCreateThread}
        >
          <AddIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
        </NeonFab>
      )}
    </Container>
  )
}

export default ForumPage