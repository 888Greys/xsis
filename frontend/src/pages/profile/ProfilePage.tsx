import React, { useState } from 'react'
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Avatar,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Divider,
  Chip,
  Grid,
  Alert,
  Skeleton,
} from '@mui/material'
import {
  Person as PersonIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material'
import { useGetCurrentUserQuery } from '../../store/api/authApi'
import { useAppSelector } from '../../hooks/redux'
import { formatDate, formatRelativeTime } from '../../utils/formatters'

const ProfilePage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth)
  const { data: currentUser, isLoading } = useGetCurrentUserQuery()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    show_online_status: currentUser?.show_online_status ?? true,
    allow_private_messages: currentUser?.allow_private_messages ?? true,
  })

  const handleEdit = () => {
    setIsEditing(true)
    setFormData({
      show_online_status: currentUser?.show_online_status ?? true,
      allow_private_messages: currentUser?.allow_private_messages ?? true,
    })
  }

  const handleCancel = () => {
    setIsEditing(false)
    setFormData({
      show_online_status: currentUser?.show_online_status ?? true,
      allow_private_messages: currentUser?.allow_private_messages ?? true,
    })
  }

  const handleSave = async () => {
    // TODO: Implement profile update API call
    setIsEditing(false)
  }

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.checked,
    })
  }

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Skeleton variant="text" width="40%" height={40} sx={{ mb: 3 }} />
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
              <Skeleton variant="circular" width={80} height={80} />
              <Box sx={{ flexGrow: 1 }}>
                <Skeleton variant="text" width="30%" height={32} />
                <Skeleton variant="text" width="50%" height={20} />
                <Skeleton variant="text" width="40%" height={20} />
              </Box>
            </Box>
            <Skeleton variant="rectangular" width="100%" height={200} />
          </CardContent>
        </Card>
      </Container>
    )
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Profile
      </Typography>

      {/* Profile Information */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
            <Avatar
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'primary.main',
                fontSize: '2rem',
              }}
            >
              {currentUser?.username?.charAt(0).toUpperCase() || <PersonIcon />}
            </Avatar>
            
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h5" gutterBottom>
                {currentUser?.username}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <Chip
                  label={currentUser?.is_verified ? 'Verified' : 'Unverified'}
                  color={currentUser?.is_verified ? 'success' : 'warning'}
                  size="small"
                />
                <Chip
                  label={currentUser?.is_active ? 'Active' : 'Inactive'}
                  color={currentUser?.is_active ? 'success' : 'error'}
                  size="small"
                />
              </Box>
              
              <Typography variant="body2" color="text.secondary">
                Member since {currentUser?.created_at ? formatDate(currentUser.created_at) : 'Unknown'}
              </Typography>
              
              {currentUser?.last_activity && (
                <Typography variant="body2" color="text.secondary">
                  Last active {formatRelativeTime(currentUser.last_activity)}
                </Typography>
              )}
            </Box>
            
            {!isEditing && (
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEdit}
              >
                Edit Profile
              </Button>
            )}
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Privacy Settings */}
          <Typography variant="h6" gutterBottom>
            Privacy Settings
          </Typography>

          {!currentUser?.is_verified && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              Please verify your email address to access all features.
            </Alert>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isEditing ? formData.show_online_status : currentUser?.show_online_status ?? true}
                    onChange={handleChange('show_online_status')}
                    disabled={!isEditing}
                  />
                }
                label="Show online status"
              />
              <Typography variant="caption" color="text.secondary" display="block">
                Allow others to see when you're online
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isEditing ? formData.allow_private_messages : currentUser?.allow_private_messages ?? true}
                    onChange={handleChange('allow_private_messages')}
                    disabled={!isEditing}
                  />
                }
                label="Allow private messages"
              />
              <Typography variant="caption" color="text.secondary" display="block">
                Allow other users to send you private messages
              </Typography>
            </Grid>
          </Grid>

          {isEditing && (
            <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSave}
              >
                Save Changes
              </Button>
              <Button
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Account Information
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Username"
                value={currentUser?.username || ''}
                disabled
                variant="outlined"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                value={currentUser?.email || 'Hidden for privacy'}
                disabled
                variant="outlined"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Account Status"
                value={currentUser?.is_active ? 'Active' : 'Inactive'}
                disabled
                variant="outlined"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email Verification"
                value={currentUser?.is_verified ? 'Verified' : 'Pending'}
                disabled
                variant="outlined"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Typography variant="body2" color="text.secondary">
              To change your username or email, please contact support.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  )
}

export default ProfilePage