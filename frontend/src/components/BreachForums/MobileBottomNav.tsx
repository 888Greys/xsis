import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  BottomNavigation, 
  BottomNavigationAction,
  Paper,
  Badge,
  Box,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import {
  Home as HomeIcon,
  Forum as ForumIcon,
  Message as MessageIcon,
  CloudUpload as FilesIcon,
  AccountCircle as ProfileIcon,
} from '@mui/icons-material'
import { useAppSelector } from '../../hooks/redux'

const StyledBottomNavigation = styled(BottomNavigation)(({ theme }) => ({
  backgroundColor: '#0a0a0a',
  borderTop: '1px solid #00ff41',
  height: 60,
  '& .MuiBottomNavigationAction-root': {
    color: '#666666',
    minWidth: 'auto',
    padding: '6px 0',
    transition: 'all 0.3s ease',
    '&.Mui-selected': {
      color: '#00ff41',
      '& .MuiBottomNavigationAction-label': {
        fontSize: '0.75rem',
        fontFamily: '"Fira Code", monospace',
        fontWeight: 600,
        textShadow: '0 0 5px rgba(0, 255, 65, 0.5)',
      },
    },
    '&:hover': {
      color: '#4dff73',
      backgroundColor: 'rgba(0, 255, 65, 0.05)',
    },
  },
  '& .MuiBottomNavigationAction-label': {
    fontSize: '0.7rem',
    fontFamily: '"Fira Code", monospace',
    marginTop: '2px',
  },
}))

const StyledPaper = styled(Paper)(({ theme }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  zIndex: 1200,
  borderRadius: 0,
  boxShadow: '0 -2px 10px rgba(0, 255, 65, 0.2)',
  [theme.breakpoints.up('md')]: {
    display: 'none', // Hide on desktop
  },
}))

const PulsingBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#ff0040',
    color: '#ffffff',
    animation: 'pulse 2s infinite',
    fontSize: '0.65rem',
    height: '16px',
    minWidth: '16px',
    padding: '0 4px',
  },
  '@keyframes pulse': {
    '0%': {
      boxShadow: '0 0 0 0 rgba(255, 0, 64, 0.7)',
    },
    '70%': {
      boxShadow: '0 0 0 6px rgba(255, 0, 64, 0)',
    },
    '100%': {
      boxShadow: '0 0 0 0 rgba(255, 0, 64, 0)',
    },
  },
}))

const MobileBottomNav: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  const [value, setValue] = React.useState(0)

  React.useEffect(() => {
    // Set the active tab based on current location
    const path = location.pathname
    if (path === '/') {
      setValue(0)
    } else if (path.startsWith('/forum')) {
      setValue(1)
    } else if (path.startsWith('/messages')) {
      setValue(2)
    } else if (path.startsWith('/files')) {
      setValue(3)
    } else if (path.startsWith('/profile')) {
      setValue(4)
    }
  }, [location])

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
    
    // Navigate based on selection
    switch (newValue) {
      case 0:
        navigate('/')
        break
      case 1:
        navigate('/forum')
        break
      case 2:
        if (isAuthenticated) {
          navigate('/messages')
        } else {
          navigate('/login')
        }
        break
      case 3:
        if (isAuthenticated) {
          navigate('/files')
        } else {
          navigate('/login')
        }
        break
      case 4:
        if (isAuthenticated) {
          navigate('/profile')
        } else {
          navigate('/login')
        }
        break
    }
  }

  // Add haptic feedback for mobile devices
  const triggerHaptic = () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10) // Short haptic feedback
    }
  }

  return (
    <StyledPaper elevation={3}>
      <StyledBottomNavigation
        value={value}
        onChange={(e, newValue) => {
          triggerHaptic()
          handleChange(e, newValue)
        }}
        showLabels
      >
        <BottomNavigationAction
          label="Home"
          icon={<HomeIcon />}
          sx={{
            '& .MuiSvgIcon-root': {
              fontSize: '1.4rem',
            },
          }}
        />
        <BottomNavigationAction
          label="Forum"
          icon={<ForumIcon />}
          sx={{
            '& .MuiSvgIcon-root': {
              fontSize: '1.4rem',
            },
          }}
        />
        <BottomNavigationAction
          label="Messages"
          icon={
            <PulsingBadge badgeContent={3} max={99}>
              <MessageIcon />
            </PulsingBadge>
          }
          sx={{
            '& .MuiSvgIcon-root': {
              fontSize: '1.4rem',
            },
          }}
        />
        <BottomNavigationAction
          label="Files"
          icon={<FilesIcon />}
          sx={{
            '& .MuiSvgIcon-root': {
              fontSize: '1.4rem',
            },
          }}
        />
        <BottomNavigationAction
          label="Profile"
          icon={<ProfileIcon />}
          sx={{
            '& .MuiSvgIcon-root': {
              fontSize: '1.4rem',
            },
          }}
        />
      </StyledBottomNavigation>
      
      {/* Add a spacer to prevent content from being hidden behind the nav */}
      <Box sx={{ height: 60, display: { md: 'none' } }} />
    </StyledPaper>
  )
}

export default MobileBottomNav
