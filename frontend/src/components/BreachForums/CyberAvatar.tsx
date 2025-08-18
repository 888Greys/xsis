import React from 'react'
import { Avatar, AvatarProps, Badge, Box } from '@mui/material'
import { styled } from '@mui/material/styles'
import UserRankBadge from './UserRankBadge'

interface CyberAvatarProps extends AvatarProps {
  username?: string
  rank?: 'guest' | 'member' | 'trusted' | 'elite' | 'moderator' | 'admin' | 'root'
  status?: 'online' | 'offline' | 'away' | 'invisible'
  showRank?: boolean
  showStatus?: boolean
  glowEffect?: boolean
  size?: 'small' | 'medium' | 'large'
}

const statusColors = {
  online: '#00ff41',
  offline: '#666666',
  away: '#ffff00',
  invisible: '#8000ff'
}

const StyledAvatar = styled(Avatar)<{ 
  glowEffect?: boolean; 
  avatarSize?: string;
  statusColor?: string;
}>(({ glowEffect, avatarSize, statusColor }) => ({
  backgroundColor: '#222222',
  color: '#00ff41',
  fontFamily: '"Fira Code", monospace',
  fontWeight: 600,
  border: '2px solid #333333',
  transition: 'all 0.3s ease',
  
  ...(glowEffect && {
    boxShadow: `0 0 10px ${statusColor || '#00ff41'}40`,
    
    '&:hover': {
      border: `2px solid ${statusColor || '#00ff41'}`,
      boxShadow: `0 0 15px ${statusColor || '#00ff41'}60`,
    },
  }),
}))

const StyledBadge = styled(Badge)<{ statusColor: string }>(({ statusColor }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: statusColor,
    color: statusColor,
    boxShadow: `0 0 0 2px #111111`,
    border: `1px solid ${statusColor}`,
    
    '&::after': {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      animation: statusColor === '#00ff41' ? 'ripple 1.2s infinite ease-in-out' : 'none',
      border: `1px solid ${statusColor}`,
      content: '""',
    },
  },
  
  '@keyframes ripple': {
    '0%': {
      transform: 'scale(.8)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale(2.4)',
      opacity: 0,
    },
  },
}))

const sizeMap = {
  small: { width: 32, height: 32 },
  medium: { width: 40, height: 40 },
  large: { width: 56, height: 56 }
}

const CyberAvatar: React.FC<CyberAvatarProps> = ({
  username,
  rank = 'guest',
  status = 'offline',
  showRank = true,
  showStatus = true,
  glowEffect = true,
  size = 'medium',
  children,
  ...props
}) => {
  const avatarSize = sizeMap[size]
  const statusColor = statusColors[status]

  const avatarContent = children || (username ? username.charAt(0).toUpperCase() : '?')

  const avatar = (
    <StyledAvatar
      glowEffect={glowEffect}
      statusColor={statusColor}
      sx={avatarSize}
      {...props}
    >
      {avatarContent}
    </StyledAvatar>
  )

  const avatarWithStatus = showStatus ? (
    <StyledBadge
      overlap="circular"
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      variant="dot"
      statusColor={statusColor}
    >
      {avatar}
    </StyledBadge>
  ) : avatar

  if (!showRank) {
    return avatarWithStatus
  }

  return (
    <Box sx={{ position: 'relative', display: 'inline-block' }}>
      {avatarWithStatus}
      <Box
        sx={{
          position: 'absolute',
          top: -8,
          right: -8,
          zIndex: 1,
        }}
      >
        <UserRankBadge rank={rank} size="small" />
      </Box>
    </Box>
  )
}

export default CyberAvatar