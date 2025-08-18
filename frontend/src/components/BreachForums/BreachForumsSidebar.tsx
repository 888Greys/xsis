import React, { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  Chip,
  SwipeableDrawer,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import {
  Home as HomeIcon,
  Forum as ForumIcon,
  Message as MessageIcon,
  CloudUpload as FilesIcon,
  AccountCircle as ProfileIcon,
  Security as SecurityIcon,
  Code as CodeIcon,
  AttachMoney as MarketIcon,
  School as TutorialIcon,
} from '@mui/icons-material'
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined'
import CurrencyBitcoinOutlinedIcon from '@mui/icons-material/CurrencyBitcoinOutlined'
import { useAppSelector, useAppDispatch } from '../../hooks/redux'
import { setSidebarOpen } from '../../store/slices/uiSlice'
import { useSwipeGesture } from '../../hooks/useSwipeGesture'

const drawerWidth = 280

const StyledDrawer = styled(Drawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    width: drawerWidth,
    backgroundColor: '#0a0a0a',
    borderRight: '1px solid #333333',
    backgroundImage: 'linear-gradient(180deg, rgba(0, 255, 65, 0.05) 0%, transparent 100%)',
  },
}))

const SidebarHeader = styled(Box)(({ theme }) => ({
  padding: '16px',
  borderBottom: '1px solid #333333',
  textAlign: 'center',
}))

const StyledListItemButton = styled(ListItemButton)<{ isActive?: boolean }>(
  ({ theme, isActive }) => ({
    margin: '4px 8px',
    borderRadius: '4px',
    transition: 'all 0.3s ease',
    border: isActive ? '1px solid #00ff41' : '1px solid transparent',
    backgroundColor: isActive ? 'rgba(0, 255, 65, 0.1)' : 'transparent',
    
    '&:hover': {
      backgroundColor: 'rgba(0, 255, 65, 0.15)',
      border: '1px solid #00ff41',
      boxShadow: '0 0 10px rgba(0, 255, 65, 0.3)',
      
      '& .MuiListItemIcon-root': {
        color: '#00ff41',
      },
      '& .MuiListItemText-primary': {
        color: '#00ff41',
      },
    },
    
    '& .MuiListItemIcon-root': {
      color: isActive ? '#00ff41' : '#888888',
      minWidth: '40px',
    },
    '& .MuiListItemText-primary': {
      color: isActive ? '#00ff41' : '#cccccc',
      fontFamily: '"Fira Code", monospace',
      fontSize: '0.875rem',
      fontWeight: isActive ? 600 : 400,
    },
  })
)

const CategorySection = styled(Box)(({ theme }) => ({
  padding: '16px 16px 8px 16px',
}))

const CategoryTitle = styled(Typography)(({ theme }) => ({
  color: '#666666',
  fontFamily: '"Fira Code", monospace',
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '1px',
  marginBottom: '8px',
}))

const OnlineIndicator = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px',
  backgroundColor: '#111111',
  border: '1px solid #333333',
  borderRadius: '4px',
  margin: '8px',
}))

const BreachForumsSidebar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { sidebarOpen } = useAppSelector((state) => state.ui)
  const { isAuthenticated } = useAppSelector((state) => state.auth)

  const handleDrawerToggle = () => {
    dispatch(setSidebarOpen(!sidebarOpen))
  }

  const handleDrawerOpen = () => {
    dispatch(setSidebarOpen(true))
  }

  const handleDrawerClose = () => {
    dispatch(setSidebarOpen(false))
  }

  // Add swipe gesture for mobile drawer
  const swipeRef = useSwipeGesture(
    {
      onSwipeLeft: handleDrawerClose,
    },
    {
      threshold: 75,
      trackTouch: true,
    }
  )

  // Set up swipe gesture on drawer content
  useEffect(() => {
    if (sidebarOpen && window.innerWidth < 900) {
      const drawerElement = document.querySelector('.MuiDrawer-paper')
      if (drawerElement && swipeRef.current !== drawerElement) {
        swipeRef.current = drawerElement as HTMLElement
      }
    }
  }, [sidebarOpen, swipeRef])

  const mainMenuItems = [
    { text: 'Home', icon: <HomeIcon />, path: '/', public: true },
    { text: 'Forum', icon: <ForumIcon />, path: '/forum', public: true },
  ]

  const userMenuItems = [
    { text: 'Messages', icon: <MessageIcon />, path: '/messages', badge: 3 },
    { text: 'Files', icon: <FilesIcon />, path: '/files' },
    { text: 'Profile', icon: <ProfileIcon />, path: '/profile' },
  ]

  const categoryItems = [
    { text: 'Security & Exploits', icon: <SecurityIcon />, path: '/forum/category/security', color: '#00ff41' },
    { text: 'Programming', icon: <CodeIcon />, path: '/forum/category/programming', color: '#ff0080' },
    { text: 'Marketplace', icon: <MarketIcon />, path: '/forum/category/marketplace', color: '#00ffff' },
    { text: 'Tutorials', icon: <TutorialIcon />, path: '/forum/category/tutorials', color: '#8000ff' },
    { text: 'Data Leaks', icon: <BugReportOutlinedIcon />, path: '/forum/category/leaks', color: '#ff4444' },
  ]

  const drawer = (
    <Box>
      <Box sx={{ height: 64 }} /> {/* Spacer for header */}
      
      <SidebarHeader>
        <Typography
          variant="h6"
          sx={{
            fontFamily: '"Fira Code", monospace',
            color: '#00ff41',
            fontWeight: 700,
            textShadow: '0 0 5px rgba(0, 255, 65, 0.5)',
          }}
        >
          BREACH FORUMS
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: '#666666',
            fontFamily: '"Fira Code", monospace',
            display: 'block',
            marginTop: '4px',
          }}
        >
          Underground Network
        </Typography>
      </SidebarHeader>

      <List>
        {mainMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <StyledListItemButton
              isActive={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </StyledListItemButton>
          </ListItem>
        ))}
      </List>

      {isAuthenticated && (
        <>
          <Divider sx={{ borderColor: '#333333', my: 1 }} />
          <List>
            {userMenuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <StyledListItemButton
                  isActive={location.pathname.startsWith(item.path)}
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                  {item.badge && (
                    <Chip
                      label={item.badge}
                      size="small"
                      sx={{
                        backgroundColor: '#ff0040',
                        color: '#ffffff',
                        fontSize: '0.75rem',
                        height: '20px',
                      }}
                    />
                  )}
                </StyledListItemButton>
              </ListItem>
            ))}
          </List>
        </>
      )}

      <CategorySection>
        <CategoryTitle>Categories</CategoryTitle>
        <List dense>
          {categoryItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <StyledListItemButton
                isActive={location.pathname === item.path}
                onClick={() => navigate(item.path)}
              >
                <ListItemIcon>
                  <Box
                    component="span"
                    sx={{
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {item.icon}
                  </Box>
                </ListItemIcon>
                <ListItemText 
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.8rem',
                  }}
                />
              </StyledListItemButton>
            </ListItem>
          ))}
        </List>
      </CategorySection>

      <OnlineIndicator>
        <Box
          sx={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#00ff41',
            boxShadow: '0 0 8px #00ff41',
            animation: 'pulse 2s infinite',
          }}
        />
        <Typography
          variant="caption"
          sx={{
            color: '#00ff41',
            fontFamily: '"Fira Code", monospace',
            fontWeight: 600,
          }}
        >
          1337 ONLINE
        </Typography>
        <CurrencyBitcoinOutlinedIcon
          sx={{
            color: '#ffff00',
            fontSize: '16px',
          }}
        />
      </OnlineIndicator>
    </Box>
  )

  return (
    <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
      {/* Mobile drawer with swipe support */}
      <SwipeableDrawer
        variant="temporary"
        open={sidebarOpen}
        onClose={handleDrawerClose}
        onOpen={handleDrawerOpen}
        disableBackdropTransition={false}
        disableDiscovery={false}
        disableSwipeToOpen={false}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            backgroundColor: '#0a0a0a',
            borderRight: '1px solid #333333',
          },
        }}
      >
        {drawer}
      </SwipeableDrawer>

      {/* Desktop drawer */}
      <StyledDrawer
        variant="persistent"
        open={sidebarOpen}
        sx={{
          display: { xs: 'none', md: 'block' },
        }}
      >
        {drawer}
      </StyledDrawer>
    </Box>
  )
}

export default BreachForumsSidebar