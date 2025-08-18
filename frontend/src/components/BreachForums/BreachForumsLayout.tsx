import React from 'react'
import { Outlet } from 'react-router-dom'
import { Box, CssBaseline } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { styled } from '@mui/material/styles'
import breachForumsTheme from '../../theme/breachForums'
import BreachForumsHeader from './BreachForumsHeader'
import BreachForumsSidebar from './BreachForumsSidebar'
import MobileBottomNav from './MobileBottomNav'
import { useAppSelector } from '../../hooks/redux'

const MainContent = styled(Box)<{ sidebarOpen: boolean }>(({ theme, sidebarOpen }) => ({
  flexGrow: 1,
  paddingTop: '64px', // Account for header height
  paddingLeft: sidebarOpen ? '280px' : '0',
  transition: 'padding-left 0.3s ease',
  minHeight: '100vh',
  backgroundColor: '#0a0a0a',
  backgroundImage: `
    radial-gradient(circle at 20% 80%, rgba(0, 255, 65, 0.03) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 0, 128, 0.03) 0%, transparent 50%),
    radial-gradient(circle at 40% 40%, rgba(0, 255, 255, 0.02) 0%, transparent 50%)
  `,
  position: 'relative',
  
  '&::before': {
    content: '""',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `
      repeating-linear-gradient(
        0deg,
        transparent,
        transparent 2px,
        rgba(0, 255, 65, 0.01) 2px,
        rgba(0, 255, 65, 0.01) 4px
      )
    `,
    pointerEvents: 'none',
    zIndex: 1,
  },
  
  '& > *': {
    position: 'relative',
    zIndex: 2,
  },
  
  // Mobile responsiveness
  [theme.breakpoints.down('md')]: {
    paddingLeft: '0', // No sidebar padding on mobile
  },
  
  [theme.breakpoints.down('sm')]: {
    paddingTop: '56px', // Smaller header on mobile
  },
}))

const BreachForumsLayout: React.FC = () => {
  const { sidebarOpen } = useAppSelector((state) => state.ui)

  return (
    <ThemeProvider theme={breachForumsTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <BreachForumsHeader />
        <BreachForumsSidebar />
        <MainContent sidebarOpen={sidebarOpen}>
          <Outlet />
          {/* Add padding for mobile bottom nav */}
          <Box sx={{ height: 60, display: { xs: 'block', md: 'none' } }} />
        </MainContent>
        <MobileBottomNav />
      </Box>
    </ThemeProvider>
  )
}

export default BreachForumsLayout