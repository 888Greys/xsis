import React from 'react'
import { Chip, ChipProps } from '@mui/material'
import { styled } from '@mui/material/styles'
import { 
  Person as GuestIcon,
  PersonOutline as MemberIcon,
  Verified as TrustedIcon,
  Star as EliteIcon,
  Shield as ModeratorIcon,
  AdminPanelSettings as AdminIcon,
  Security as RootIcon
} from '@mui/icons-material'

interface UserRankBadgeProps extends Omit<ChipProps, 'color'> {
  rank: 'guest' | 'member' | 'trusted' | 'elite' | 'moderator' | 'admin' | 'root'
  showIcon?: boolean
  glowEffect?: boolean
}

const rankConfig = {
  guest: {
    label: 'Guest',
    color: '#666666',
    icon: GuestIcon,
    textColor: '#cccccc'
  },
  member: {
    label: 'Member',
    color: '#00ff41',
    icon: MemberIcon,
    textColor: '#000000'
  },
  trusted: {
    label: 'Trusted',
    color: '#0080ff',
    icon: TrustedIcon,
    textColor: '#ffffff'
  },
  elite: {
    label: 'Elite',
    color: '#8000ff',
    icon: EliteIcon,
    textColor: '#ffffff'
  },
  moderator: {
    label: 'Moderator',
    color: '#ffff00',
    icon: ModeratorIcon,
    textColor: '#000000'
  },
  admin: {
    label: 'Admin',
    color: '#ff4444',
    icon: AdminIcon,
    textColor: '#ffffff'
  },
  root: {
    label: 'Root',
    color: '#ff0080',
    icon: RootIcon,
    textColor: '#ffffff'
  }
}

const StyledRankBadge = styled(Chip)<{ 
  rankColor: string; 
  textColor: string; 
  glowEffect?: boolean 
}>(({ rankColor, textColor, glowEffect }) => ({
  backgroundColor: rankColor,
  color: textColor,
  fontFamily: '"Fira Code", monospace',
  fontWeight: 600,
  fontSize: '0.75rem',
  border: `1px solid ${rankColor}`,
  boxShadow: glowEffect ? `0 0 8px ${rankColor}40` : 'none',
  
  '& .MuiChip-icon': {
    color: textColor,
  },
  
  '&:hover': {
    backgroundColor: rankColor,
    boxShadow: glowEffect ? `0 0 12px ${rankColor}60` : `0 0 5px ${rankColor}40`,
  },
}))

const UserRankBadge: React.FC<UserRankBadgeProps> = ({ 
  rank, 
  showIcon = true, 
  glowEffect = true,
  ...props 
}) => {
  const config = rankConfig[rank]
  const IconComponent = config.icon

  return (
    <StyledRankBadge
      label={config.label}
      icon={showIcon ? <IconComponent /> : undefined}
      rankColor={config.color}
      textColor={config.textColor}
      glowEffect={glowEffect}
      size="small"
      {...props}
    />
  )
}

export default UserRankBadge