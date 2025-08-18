import React, { useState, useEffect } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
import {
  Container,
  TextField,
  Typography,
  Box,
  Link,
  Alert,
  CircularProgress,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { Lock as LockIcon, Person as PersonIcon } from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '../../hooks/redux'
import { useLoginMutation, useGetCurrentUserQuery } from '../../store/api/authApi'
import { loginStart, loginSuccess, loginFailure } from '../../store/slices/authSlice'
import { LoginForm } from '../../types'
import TerminalCard from '../../components/BreachForums/TerminalCard'
import NeonButton from '../../components/BreachForums/NeonButton'

const BackgroundAnimation = styled(Box)(({ theme }) => ({
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  background: '#0a0a0a',
  backgroundImage: `
    radial-gradient(circle at 20% 80%, rgba(0, 255, 65, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 0, 128, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 40% 40%, rgba(0, 255, 255, 0.05) 0%, transparent 50%)
  `,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, rgba(0, 255, 65, 0.1), transparent)',
    animation: 'scan 4s infinite',
  },
  '@keyframes scan': {
    '0%': { left: '-100%' },
    '100%': { left: '100%' },
  },
}))

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { isAuthenticated, isLoading, error } = useAppSelector((state) => state.auth)
  
  const [formData, setFormData] = useState<LoginForm>({
    username: '',
    password: '',
  })
  
  const [login] = useLoginMutation()
  const { refetch: getCurrentUser } = useGetCurrentUserQuery(undefined, {
    skip: true,
  })

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      dispatch(loginStart())
      const tokenResponse = await login(formData).unwrap()
      
      // Get user data after successful login
      const userResponse = await getCurrentUser().unwrap()
      
      dispatch(loginSuccess({
        user: userResponse,
        token: tokenResponse,
      }))
      
      navigate('/')
    } catch (err: any) {
      dispatch(loginFailure(err?.data?.detail || 'Login failed'))
    }
  }

  return (
    <>
      <BackgroundAnimation />
      <Container 
        component="main" 
        maxWidth="sm" 
        sx={{ 
          position: 'relative', 
          zIndex: 2,
          px: { xs: 2, sm: 3 }, // Responsive padding
        }}
      >
        <Box
          sx={{
            marginTop: { xs: 4, sm: 8 }, // Less margin on mobile
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            minHeight: '100vh',
          }}
        >
          <TerminalCard 
            terminalHeader 
            title="XSIS LOGIN TERMINAL" 
            borderColor="#00ff41"
            sx={{
              padding: 0,
              width: '100%',
              maxWidth: { xs: '100%', sm: 500 }, // Full width on mobile
              mx: { xs: 0, sm: 'auto' }, // Center on larger screens
            }}
          >
            <Box sx={{ p: { xs: 2, sm: 4 } }}>
              <Typography 
                component="h1" 
                variant="h4" 
                gutterBottom
                sx={{
                  fontFamily: '"Fira Code", monospace',
                  color: '#00ff41',
                  textAlign: 'center',
                  textShadow: '0 0 10px rgba(0, 255, 65, 0.5)',
                  mb: 2,
                  fontSize: { xs: '1.5rem', sm: '2rem' }, // Responsive font size
                }}
              >
                ACCESS DENIED
              </Typography>
              
              <Typography 
                variant="body2" 
                sx={{
                  color: '#888888',
                  textAlign: 'center',
                  fontFamily: '"Fira Code", monospace',
                  mb: 3,
                  fontSize: { xs: '0.75rem', sm: '0.875rem' }, // Responsive font size
                }}
              >
                root@xsis:~$ Please authenticate to continue...
              </Typography>

              {error && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    width: '100%', 
                    mb: 2,
                    backgroundColor: 'rgba(255, 0, 64, 0.1)',
                    border: '1px solid #ff0040',
                    color: '#ff0040',
                    fontFamily: '"Fira Code", monospace',
                  }}
                >
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, mt: 2 }}>
                  <PersonIcon sx={{ color: '#00ff41', mr: 1, fontSize: 20 }} />
                  <TextField
                    required
                    fullWidth
                    id="username"
                    label="Username"
                    name="username"
                    autoComplete="username"
                    autoFocus
                    value={formData.username}
                    onChange={handleChange}
                    disabled={isLoading}
                    variant="outlined"
                    InputLabelProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#888888',
                        '&.Mui-focused': {
                          color: '#00ff41',
                        },
                      }
                    }}
                    InputProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#cccccc',
                      }
                    }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <LockIcon sx={{ color: '#00ff41', mr: 1, fontSize: 20 }} />
                  <TextField
                    required
                    fullWidth
                    name="password"
                    label="Password"
                    type="password"
                    id="password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    variant="outlined"
                    InputLabelProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#888888',
                        '&.Mui-focused': {
                          color: '#00ff41',
                        },
                      }
                    }}
                    InputProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#cccccc',
                      }
                    }}
                  />
                </Box>

                <NeonButton
                  type="submit"
                  fullWidth
                  variant="contained"
                  neonColor="#00ff41"
                  glowIntensity="high"
                  sx={{ 
                    mb: 3, 
                    py: { xs: 2, sm: 1.5 }, // Larger touch target on mobile
                    fontSize: { xs: '1rem', sm: '0.875rem' },
                    minHeight: { xs: 48, sm: 'auto' }, // Minimum touch target size
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <CircularProgress size={24} sx={{ color: '#00ff41' }} />
                  ) : (
                    'AUTHENTICATE'
                  )}
                </NeonButton>

                <Box sx={{ textAlign: 'center' }}>
                  <Link 
                    component={RouterLink} 
                    to="/register" 
                    sx={{
                      color: '#ff0080',
                      fontFamily: '"Fira Code", monospace',
                      textDecoration: 'none',
                      fontSize: { xs: '1rem', sm: '0.875rem' }, // Larger on mobile
                      display: 'inline-block',
                      py: { xs: 1, sm: 0.5 }, // Better touch target
                      '&:hover': {
                        color: '#ff4da6',
                        textShadow: '0 0 5px rgba(255, 0, 128, 0.5)',
                      },
                    }}
                  >
                    &gt; Create new account
                  </Link>
                </Box>
                
                <Box sx={{ textAlign: 'center', mt: 1 }}>
                  <Link 
                    href="#" 
                    sx={{
                      color: '#888888',
                      fontFamily: '"Fira Code", monospace',
                      textDecoration: 'none',
                      fontSize: { xs: '0.875rem', sm: '0.75rem' }, // Larger on mobile
                      display: 'inline-block',
                      py: { xs: 1, sm: 0.5 }, // Better touch target
                      '&:hover': {
                        color: '#cccccc',
                      },
                    }}
                  >
                    &gt; Forgot credentials?
                  </Link>
                </Box>
              </Box>
            </Box>
          </TerminalCard>
        </Box>
      </Container>
    </>
  )
}

export default LoginPage