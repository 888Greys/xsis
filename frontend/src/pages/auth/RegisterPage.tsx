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
  FormHelperText,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { Person as PersonIcon, Email as EmailIcon, Lock as LockIcon, CheckCircle as CheckIcon } from '@mui/icons-material'
import { useAppSelector } from '../../hooks/redux'
import { useRegisterMutation, useCheckUsernameQuery } from '../../store/api/authApi'
import { RegisterForm } from '../../types'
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
    radial-gradient(circle at 30% 70%, rgba(0, 255, 65, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 70% 30%, rgba(255, 0, 128, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(0, 255, 255, 0.05) 0%, transparent 50%)
  `,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '-100%',
    width: '100%',
    height: '100%',
    background: 'linear-gradient(45deg, transparent, rgba(255, 0, 128, 0.1), transparent)',
    animation: 'scan 5s infinite',
  },
  '@keyframes scan': {
    '0%': { left: '-100%' },
    '100%': { left: '100%' },
  },
}))

const RegisterPage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAppSelector((state) => state.auth)
  
  const [formData, setFormData] = useState<RegisterForm>({
    username: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)
  
  const [register, { isLoading }] = useRegisterMutation()
  
  // Check username availability with debouncing
  const { data: usernameCheck } = useCheckUsernameQuery(formData.username, {
    skip: formData.username.length < 3,
  })

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      })
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    
    if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters'
    } else if (usernameCheck && !usernameCheck.available) {
      newErrors.username = usernameCheck.reason || 'Username is not available'
    }
    
    if (!formData.email.includes('@')) {
      newErrors.email = 'Please enter a valid email address'
    }
    
    if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    }
    
    if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    try {
      await register(formData).unwrap()
      setSuccess(true)
    } catch (err: any) {
      if (err?.data?.errors) {
        // Handle validation errors from backend
        const backendErrors: Record<string, string> = {}
        err.data.errors.forEach((error: any) => {
          const field = error.loc?.[error.loc.length - 1]
          if (field) {
            backendErrors[field] = error.msg
          }
        })
        setErrors(backendErrors)
      } else {
        setErrors({ general: err?.data?.detail || 'Registration failed' })
      }
    }
  }

  if (success) {
    return (
      <>
        <BackgroundAnimation />
        <Container component="main" maxWidth="sm" sx={{ position: 'relative', zIndex: 2 }}>
          <Box
            sx={{
              marginTop: 8,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              minHeight: '100vh',
            }}
          >
            <TerminalCard
              terminalHeader
              title="REGISTRATION COMPLETE"
              borderColor="#00ff41"
              sx={{
                padding: 0,
                width: '100%',
                maxWidth: 500,
              }}
            >
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <CheckIcon sx={{ fontSize: 60, color: '#00ff41', mb: 2 }} />
                <Typography 
                  component="h1" 
                  variant="h4" 
                  gutterBottom
                  sx={{
                    fontFamily: '"Fira Code", monospace',
                    color: '#00ff41',
                    textShadow: '0 0 10px rgba(0, 255, 65, 0.5)',
                    mb: 2,
                  }}
                >
                  ACCESS GRANTED
                </Typography>
                
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 3, 
                    color: '#cccccc',
                    fontFamily: '"Fira Code", monospace',
                  }}
                >
                  root@xsis:~$ User registration successful.<br/>
                  Check your email to verify account before authentication.
                </Typography>
                
                <NeonButton
                  variant="contained"
                  neonColor="#00ff41"
                  glowIntensity="high"
                  onClick={() => navigate('/login')}
                  sx={{ py: 1.5, px: 4 }}
                >
                  PROCEED TO LOGIN
                </NeonButton>
              </Box>
            </TerminalCard>
          </Box>
        </Container>
      </>
    )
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
            title="XSIS REGISTRATION TERMINAL"
            borderColor="#ff0080"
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
                  color: '#ff0080',
                  textAlign: 'center',
                  textShadow: '0 0 10px rgba(255, 0, 128, 0.5)',
                  mb: 2,
                  fontSize: { xs: '1.5rem', sm: '2rem' }, // Responsive font size
                }}
              >
                CREATE ACCOUNT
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
                root@xsis:~$ Joining the underground network...
              </Typography>

              {errors.general && (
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
                  {errors.general}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, mt: 2 }}>
                  <PersonIcon sx={{ color: '#ff0080', mr: 1, fontSize: 20 }} />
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
                    error={!!errors.username}
                    helperText={errors.username}
                    variant="outlined"
                    InputLabelProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#888888',
                        '&.Mui-focused': {
                          color: '#ff0080',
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
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ color: '#ff0080', mr: 1, fontSize: 20 }} />
                  <TextField
                    required
                    fullWidth
                    id="email"
                    label="Email Address"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                    error={!!errors.email}
                    helperText={errors.email}
                    variant="outlined"
                    InputLabelProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#888888',
                        '&.Mui-focused': {
                          color: '#ff0080',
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
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LockIcon sx={{ color: '#ff0080', mr: 1, fontSize: 20 }} />
                  <TextField
                    required
                    fullWidth
                    name="password"
                    label="Password"
                    type="password"
                    id="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    error={!!errors.password}
                    helperText={errors.password}
                    variant="outlined"
                    InputLabelProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#888888',
                        '&.Mui-focused': {
                          color: '#ff0080',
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
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LockIcon sx={{ color: '#ff0080', mr: 1, fontSize: 20 }} />
                  <TextField
                    required
                    fullWidth
                    name="confirm_password"
                    label="Confirm Password"
                    type="password"
                    id="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    disabled={isLoading}
                    error={!!errors.confirm_password}
                    helperText={errors.confirm_password}
                    variant="outlined"
                    InputLabelProps={{
                      sx: { 
                        fontFamily: '"Fira Code", monospace',
                        color: '#888888',
                        '&.Mui-focused': {
                          color: '#ff0080',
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

                <FormHelperText 
                  sx={{ 
                    mt: 1, 
                    mb: 3,
                    color: '#666666',
                    fontFamily: '"Fira Code", monospace',
                    fontSize: { xs: '0.75rem', sm: '0.75rem' },
                  }}
                >
                  &gt; Password: 8+ chars, mixed case, digit, special char
                </FormHelperText>

                <NeonButton
                  type="submit"
                  fullWidth
                  variant="contained"
                  neonColor="#ff0080"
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
                    <CircularProgress size={24} sx={{ color: '#ff0080' }} />
                  ) : (
                    'INITIALIZE USER'
                  )}
                </NeonButton>

                <Box sx={{ textAlign: 'center' }}>
                  <Link 
                    component={RouterLink} 
                    to="/login" 
                    sx={{
                      color: '#00ff41',
                      fontFamily: '"Fira Code", monospace',
                      textDecoration: 'none',
                      fontSize: { xs: '1rem', sm: '0.875rem' }, // Larger on mobile
                      display: 'inline-block',
                      py: { xs: 1, sm: 0.5 }, // Better touch target
                      '&:hover': {
                        color: '#4dff73',
                        textShadow: '0 0 5px rgba(0, 255, 65, 0.5)',
                      },
                    }}
                  >
                    &gt; Already authenticated? Login here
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

export default RegisterPage