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
  Pagination,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import {
  Search as SearchIcon,
  Security as SecurityIcon,
  Code as CodeIcon,
  TrendingUp as TrendingIcon,
  Visibility as ViewIcon,
  Reply as ReplyIcon,
} from '@mui/icons-material'
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined'
import CurrencyBitcoinOutlinedIcon from '@mui/icons-material/CurrencyBitcoinOutlined'
import { useAppSelector } from '../../hooks/redux'
import { mockHackerCategories, mockHackerThreads } from '../../data/breachForumsMockData'
import TerminalCard from './TerminalCard'
import NeonButton from './NeonButton'
import CyberAvatar from './CyberAvatar'
import UserRankBadge from './UserRankBadge'

const HeroSection = styled(Box)(({ theme }) => ({
  background: `
    linear-gradient(135deg, rgba(0, 255, 65, 0.1) 0%, rgba(255, 0, 128, 0.1) 100%),
    radial-gradient(circle at 30% 70%, rgba(0, 255, 255, 0.1) 0%, transparent 50%)
  `,
  border: '1px solid #00ff41',
  borderRadius: '8px',
  padding: '48px 32px',
  textAlign: 'center',
  marginBottom: '32px',
  position: 'relative',
  overflow: 'hidden',
  
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(0, 255, 65, 0.1), transparent)',
    animation: 'scan 3s infinite',
  },
  
  '@keyframes scan': {
    '0%': { left: '-100%' },
    '100%': { left: '100%' },
  },
  
  // Mobile responsiveness
  [theme.breakpoints.down('sm')]: {
    padding: '32px 16px',
    marginBottom: '24px',
  },
  
  [theme.breakpoints.down('xs')]: {
    padding: '24px 12px',
    marginBottom: '16px',
  },
}))

const StatsGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '16px',
  marginBottom: '32px',
  
  // Mobile responsiveness
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '12px',
    marginBottom: '24px',
  },
  
  [theme.breakpoints.down('xs')]: {
    gridTemplateColumns: '1fr 1fr', // 2 columns on very small screens
    gap: '8px',
  },
}))

const StatCard = styled(TerminalCard)(({ theme }) => ({
  padding: '16px',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  
  '&:hover': {
    transform: 'translateY(-4px)',
  },
}))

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

const ThreadCard = styled(TerminalCard)(({ theme }) => ({
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  
  '&:hover': {
    transform: 'translateY(-2px)',
  },
}))

const BreachForumsHomePage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const [searchQuery, setSearchQuery] = useState('')

  const stats = [
    { label: 'Total Members', value: '13,337', icon: <SecurityIcon />, color: '#00ff41' },
    { label: 'Active Threads', value: '4,206', icon: <CodeIcon />, color: '#ff0080' },
    { label: 'Data Leaked', value: '2.1TB', icon: <BugReportOutlinedIcon />, color: '#ff4444' },
    { label: 'BTC Volume', value: '₿420.69', icon: <CurrencyBitcoinOutlinedIcon />, color: '#ffff00' },
  ]

  const formatHackerTime = (timestamp: string): string => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 60) return `[${diffMins}m]`
    if (diffHours < 24) return `[${diffHours}h]`
    return `[${diffDays}d]`
  }

  return (
    <Container 
      maxWidth="lg" 
      sx={{ 
        py: { xs: 2, sm: 4 }, // Less padding on mobile
        px: { xs: 2, sm: 3 }, // Responsive horizontal padding
      }}
    >
      {/* Hero Section */}
      <HeroSection>
        <Typography
          variant="h2"
          component="h1"
          gutterBottom
          sx={{
            fontFamily: '"Fira Code", monospace',
            fontWeight: 700,
            color: '#00ff41',
            textShadow: '0 0 20px rgba(0, 255, 65, 0.5)',
            marginBottom: '16px',
            fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' }, // Responsive font size
          }}
        >
          XSIS BREACH FORUMS
        </Typography>
        <Typography
          variant="h6"
          sx={{
            color: '#cccccc',
            fontFamily: '"Fira Code", monospace',
            marginBottom: '24px',
            opacity: 0.9,
            fontSize: { xs: '1rem', sm: '1.25rem' }, // Responsive font size
            display: { xs: 'none', sm: 'block' }, // Hide on mobile to save space
          }}
        >
          root@underground:~$ Welcome to the matrix
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: '#888888',
            fontFamily: '"Fira Code", monospace',
            marginBottom: '32px',
            fontSize: { xs: '0.875rem', sm: '1rem' }, // Responsive font size
          }}
        >
          Anonymous • Encrypted • Untraceable
        </Typography>
        
        {!isAuthenticated && (
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={2} 
            justifyContent="center"
            alignItems="center"
          >
            <NeonButton
              variant="contained"
              size="large"
              onClick={() => navigate('/register')}
              neonColor="#00ff41"
              sx={{
                minWidth: { xs: '200px', sm: 'auto' },
                py: { xs: 2, sm: 1.5 },
                fontSize: { xs: '1rem', sm: '0.875rem' },
              }}
            >
              JOIN THE MATRIX
            </NeonButton>
            <NeonButton
              variant="outlined"
              size="large"
              onClick={() => navigate('/forum')}
              neonColor="#ff0080"
              sx={{
                minWidth: { xs: '200px', sm: 'auto' },
                py: { xs: 2, sm: 1.5 },
                fontSize: { xs: '1rem', sm: '0.875rem' },
              }}
            >
              BROWSE FORUMS
            </NeonButton>
          </Stack>
        )}
      </HeroSection>

      {/* Stats */}
      <StatsGrid>
        {stats.map((stat, index) => (
          <StatCard key={index} borderColor={stat.color}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
              <Box sx={{ color: stat.color, mr: 1 }}>{stat.icon}</Box>
              <Typography
                variant="h4"
                sx={{
                  fontFamily: '"Fira Code", monospace',
                  fontWeight: 700,
                  color: stat.color,
                  textShadow: `0 0 10px ${stat.color}`,
                  fontSize: { xs: '1.5rem', sm: '2rem' }, // Responsive font size
                }}
              >
                {stat.value}
              </Typography>
            </Box>
            <Typography
              variant="caption"
              sx={{
                color: '#888888',
                fontFamily: '"Fira Code", monospace',
                textTransform: 'uppercase',
                fontSize: { xs: '0.65rem', sm: '0.75rem' }, // Responsive font size
              }}
            >
              {stat.label}
            </Typography>
          </StatCard>
        ))}
      </StatsGrid>

      {/* Search */}
      <Box sx={{ mb: 4 }}>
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

      {/* Categories */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          component="h2"
          gutterBottom
          sx={{
            fontFamily: '"Fira Code", monospace',
            color: '#00ff41',
            textAlign: 'center',
            marginBottom: '24px',
          }}
        >
          UNDERGROUND CATEGORIES
        </Typography>
        
        <CategoryGrid>
          {mockHackerCategories.slice(0, 6).map((category) => (
            <TerminalCard
              key={category.id}
              borderColor={category.color}
              onClick={() => navigate(`/forum/category/${category.slug}`)}
              sx={{ cursor: 'pointer' }}
            >
              <Box sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: '"Fira Code", monospace',
                      color: category.color,
                      fontWeight: 600,
                    }}
                  >
                    {category.name}
                  </Typography>
                </Box>
                
                <Typography
                  variant="body2"
                  sx={{
                    color: '#cccccc',
                    fontFamily: '"Fira Code", monospace',
                    marginBottom: '16px',
                    minHeight: '40px',
                  }}
                >
                  {category.description}
                </Typography>
                
                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  <Chip
                    icon={<TrendingIcon />}
                    label={`${category.thread_count} threads`}
                    size="small"
                    sx={{
                      backgroundColor: 'rgba(0, 255, 65, 0.1)',
                      color: '#00ff41',
                      border: '1px solid #00ff41',
                    }}
                  />
                  <Chip
                    label={`${category.post_count} posts`}
                    size="small"
                    sx={{
                      backgroundColor: 'rgba(255, 0, 128, 0.1)',
                      color: '#ff0080',
                      border: '1px solid #ff0080',
                    }}
                  />
                </Stack>
                
                {category.last_post && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#666666',
                      fontFamily: '"Fira Code", monospace',
                    }}
                  >
                    Last: {category.last_post.title} by {category.last_post.author}
                  </Typography>
                )}
              </Box>
            </TerminalCard>
          ))}
        </CategoryGrid>
      </Box>

      {/* Recent Threads */}
      <Box>
        <Typography
          variant="h4"
          component="h2"
          gutterBottom
          sx={{
            fontFamily: '"Fira Code", monospace',
            color: '#00ff41',
            textAlign: 'center',
            marginBottom: '24px',
          }}
        >
          RECENT ACTIVITY
        </Typography>
        
        <Stack spacing={2}>
          {mockHackerThreads.map((thread) => (
            <ThreadCard
              key={thread.id}
              onClick={() => navigate(`/forum/thread/${thread.id}`)}
            >
              <Box sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <CyberAvatar
                    username={thread.author.username}
                    rank={thread.author.rank as any}
                    status="online"
                    size="small"
                  />
                  
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      {thread.is_pinned && (
                        <Chip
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
                      <UserRankBadge rank={thread.author.rank as any} size="small" />
                    </Box>
                    
                    <Typography
                      variant="h6"
                      sx={{
                        fontFamily: '"Fira Code", monospace',
                        color: '#00ff41',
                        fontWeight: 600,
                        marginBottom: '8px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {thread.title}
                    </Typography>
                    
                    <Typography
                      variant="body2"
                      sx={{
                        color: '#cccccc',
                        fontFamily: '"Fira Code", monospace',
                        marginBottom: '12px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {thread.content}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: '#666666',
                          fontFamily: '"Fira Code", monospace',
                        }}
                      >
                        by {thread.author.username} {formatHackerTime(thread.created_at)}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ViewIcon fontSize="small" sx={{ color: '#666666' }} />
                        <Typography variant="caption" sx={{ color: '#666666' }}>
                          {thread.view_count.toLocaleString()}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ReplyIcon fontSize="small" sx={{ color: '#666666' }} />
                        <Typography variant="caption" sx={{ color: '#666666' }}>
                          {thread.reply_count}
                        </Typography>
                      </Box>
                      
                      {thread.tags && (
                        <Stack direction="row" spacing={0.5}>
                          {thread.tags.slice(0, 3).map((tag) => (
                            <Chip
                              key={tag}
                              label={tag}
                              size="small"
                              sx={{
                                backgroundColor: 'rgba(128, 0, 255, 0.1)',
                                color: '#8000ff',
                                border: '1px solid #8000ff',
                                fontSize: '0.7rem',
                                height: '20px',
                              }}
                            />
                          ))}
                        </Stack>
                      )}
                    </Box>
                  </Box>
                </Box>
              </Box>
            </ThreadCard>
          ))}
        </Stack>
        
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={5}
            page={1}
            sx={{
              '& .MuiPaginationItem-root': {
                color: '#00ff41',
                border: '1px solid #333333',
                backgroundColor: '#111111',
                fontFamily: '"Fira Code", monospace',
                
                '&:hover': {
                  backgroundColor: 'rgba(0, 255, 65, 0.1)',
                  border: '1px solid #00ff41',
                },
                
                '&.Mui-selected': {
                  backgroundColor: '#00ff41',
                  color: '#000000',
                  border: '1px solid #00ff41',
                },
              },
            }}
          />
        </Box>
      </Box>
    </Container>
  )
}

export default BreachForumsHomePage