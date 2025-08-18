import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Box,
  Tooltip,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  Message as MessageIcon,
  AccountCircle,
  ExitToApp as LogoutIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material'
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined'
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined'
import { useAppSelector, useAppDispatch } from '../../hooks/redux'
import { toggleSidebar } from '../../store/slices/uiSlice'
import { logout } from '../../store/slices/authSlice'
import CyberAvatar from './CyberAvatar'
import NeonButton from './NeonButton'

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: '#111111',
  borderBottom: '1px solid #00ff41',
  boxShadow: '0 2px 10px rgba(0, 255, 65, 0.3)',
}))

const LogoBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  
  '&:hover': {
    textShadow: '0 0 10px #00ff41',
    
    '& .logo-icon': {
      color: '#4dff73',
      filter: 'drop-shadow(0 0 8px #00ff41)',
    },
  },
  
  // Mobile responsiveness
  [theme.breakpoints.down('sm')]: {
    gap: '8px',
    
    '& .logo-text': {
      fontSize: '1rem',
    },
    
    '& .terminal-prompt': {
      display: 'none', // Hide terminal prompt on mobile
    },
  },
  
  [theme.breakpoints.down('xs')]: {
    gap: '4px',
    
    '& .logo-text': {
      fontSize: '0.875rem',
    },
  },
}))

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  color: '#00ff41',
  transition: 'all 0.3s ease',
  
  '&:hover': {
    color: '#4dff73',
    backgroundColor: 'rgba(0, 255, 65, 0.1)',
    boxShadow: '0 0 8px rgba(0, 255, 65, 0.3)',
  },
}))

const TerminalPrompt = styled(Typography)(({ theme }) => ({
  fontFamily: '"Fira Code", monospace',
  fontSize: '0.75rem',
  color: '#888888',
  marginLeft: '8px',
}))

const BreachForumsHeader: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = () => {
    dispatch(logout())
    handleMenuClose()
    navigate('/')
  }

  const handleProfile = () => {
    navigate('/profile')
    handleMenuClose()
  }

  const handleMessages = () => {
    navigate('/messages')
    handleMenuClose()
  }

  return (
    <StyledAppBar position="fixed">
      <Toolbar>
        <StyledIconButton
          edge="start"
          aria-label="menu"
          onClick={() => dispatch(toggleSidebar())}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </StyledIconButton>

        <LogoBox onClick={() => navigate('/')} sx={{ flexGrow: 1 }}>
          <BugReportOutlinedIcon className="logo-icon" sx={{ fontSize: { xs: 24, sm: 28 }, color: '#00ff41' }} />
          <Box>
            <Typography
              className="logo-text"
              variant="h6"
              component="div"
              sx={{
                fontFamily: '"Fira Code", monospace',
                fontWeight: 700,
                color: '#00ff41',
                textShadow: '0 0 5px rgba(0, 255, 65, 0.5)',
                fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' },
              }}
            >
              XSIS BREACH
            </Typography>
            <TerminalPrompt className="terminal-prompt" sx={{ display: { xs: 'none', sm: 'block' } }}>
              root@xsis:~$ access_granted
            </TerminalPrompt>
          </Box>
        </LogoBox>

        {isAuthenticated ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 } }}>
            {/* Messages - Always visible */}
            <Tooltip title="Messages">
              <StyledIconButton onClick={handleMessages} size="small">
                <Badge badgeContent={3} color="error">
                  <MessageIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                </Badge>
              </StyledIconButton>
            </Tooltip>

            {/* Notifications - Hidden on mobile */}
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Tooltip title="Notifications">
                <StyledIconButton>
                  <Badge badgeContent={7} color="warning">
                    <NotificationsIcon />
                  </Badge>
                </StyledIconButton>
              </Tooltip>
            </Box>

            {/* Terminal - Hidden on mobile */}
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Tooltip title="Terminal">
                <StyledIconButton>
                  <LaptopMacOutlinedIcon />
                </StyledIconButton>
              </Tooltip>
            </Box>

            <Box sx={{ ml: { xs: 0.5, sm: 1 } }}>
              <CyberAvatar
                username={user?.username}
                rank="elite"
                status="online"
                size="small"
                onClick={handleMenuOpen}
                sx={{ cursor: 'pointer' }}
              />
            </Box>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              PaperProps={{
                sx: {
                  backgroundColor: '#111111',
                  border: '1px solid #00ff41',
                  boxShadow: '0 0 20px rgba(0, 255, 65, 0.3)',
                  '& .MuiMenuItem-root': {
                    color: '#cccccc',
                    fontFamily: '"Fira Code", monospace',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 255, 65, 0.1)',
                      color: '#00ff41',
                    },
                  },
                },
              }}
            >
              <MenuItem onClick={handleProfile}>
                <AccountCircle sx={{ mr: 1 }} />
                Profile
              </MenuItem>
              <MenuItem onClick={handleMessages}>
                <MessageIcon sx={{ mr: 1 }} />
                Messages
                <Badge badgeContent={3} color="error" sx={{ ml: 1 }} />
              </MenuItem>
              {/* Show notifications in menu on mobile */}
              <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
                <MenuItem onClick={handleMenuClose}>
                  <NotificationsIcon sx={{ mr: 1 }} />
                  Notifications
                  <Badge badgeContent={7} color="warning" sx={{ ml: 1 }} />
                </MenuItem>
              </Box>
              <MenuItem onClick={handleMenuClose}>
                <SettingsIcon sx={{ mr: 1 }} />
                Settings
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <LogoutIcon sx={{ mr: 1 }} />
                Logout
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', gap: { xs: 0.5, sm: 1 } }}>
            <NeonButton
              variant="outlined"
              onClick={() => navigate('/login')}
              size="small"
              sx={{ 
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                px: { xs: 1, sm: 2 },
              }}
            >
              LOGIN
            </NeonButton>
            <NeonButton
              variant="contained"
              onClick={() => navigate('/register')}
              size="small"
              sx={{ 
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                px: { xs: 1, sm: 2 },
              }}
            >
              REGISTER
            </NeonButton>
          </Box>
        )}
      </Toolbar>
    </StyledAppBar>
  )
}

export default BreachForumsHeader