import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  IconButton,
  Alert,
} from '@mui/material'
import {
  ArrowBack as BackIcon,
  Send as SendIcon,
} from '@mui/icons-material'
import { useSendMessageMutation } from '../../store/api/messageApi'

const ComposeMessage: React.FC = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    recipient_username: '',
    subject: '',
    content: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  
  const [sendMessage, { isLoading }] = useSendMessageMutation()

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: e.target.value,
    })
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.recipient_username.trim() || !formData.subject.trim() || !formData.content.trim()) {
      setError('All fields are required')
      return
    }
    
    try {
      await sendMessage(formData).unwrap()
      setSuccess(true)
      setTimeout(() => {
        navigate('/messages')
      }, 2000)
    } catch (err: any) {
      setError(err?.data?.detail || 'Failed to send message')
    }
  }

  if (success) {
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <IconButton onClick={() => navigate('/messages')}>
            <BackIcon />
          </IconButton>
          <Typography variant="h5">Compose Message</Typography>
        </Box>
        
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              Message Sent Successfully!
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Your message has been delivered to {formData.recipient_username}.
            </Typography>
            <Button variant="contained" onClick={() => navigate('/messages')}>
              Back to Messages
            </Button>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate('/messages')}>
          <BackIcon />
        </IconButton>
        <Typography variant="h5">Compose Message</Typography>
      </Box>

      {/* Compose Form */}
      <Card>
        <CardContent>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Recipient Username"
              value={formData.recipient_username}
              onChange={handleChange('recipient_username')}
              sx={{ mb: 3 }}
              required
              helperText="Enter the username of the person you want to message"
            />

            <TextField
              fullWidth
              label="Subject"
              value={formData.subject}
              onChange={handleChange('subject')}
              sx={{ mb: 3 }}
              required
            />

            <TextField
              fullWidth
              multiline
              rows={8}
              label="Message"
              value={formData.content}
              onChange={handleChange('content')}
              sx={{ mb: 3 }}
              required
              placeholder="Type your message here..."
            />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/messages')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              
              <Button
                type="submit"
                variant="contained"
                disabled={isLoading || !formData.recipient_username.trim() || !formData.subject.trim() || !formData.content.trim()}
                startIcon={<SendIcon />}
              >
                {isLoading ? 'Sending...' : 'Send Message'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default ComposeMessage