import React from 'react'
import { Card, CardProps, Typography, Box } from '@mui/material'
import { styled } from '@mui/material/styles'
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined'

interface TerminalCardProps extends CardProps {
  title?: string
  terminalHeader?: boolean
  neonBorder?: boolean
  glowEffect?: boolean
  borderColor?: string
}

const StyledTerminalCard = styled(Card)<{
  neonBorder?: boolean
  glowEffect?: boolean
  borderColor?: string
}>(({ theme, neonBorder, glowEffect, borderColor = '#00ff41' }) => ({
  backgroundColor: '#111111',
  border: neonBorder ? `1px solid ${borderColor}` : '1px solid #333333',
  borderRadius: '4px',
  fontFamily: '"Fira Code", monospace',
  position: 'relative',
  transition: 'all 0.3s ease',
  
  ...(glowEffect && {
    boxShadow: `0 0 10px ${borderColor}20`,
    
    '&:hover': {
      border: `1px solid ${borderColor}`,
      boxShadow: `0 0 15px ${borderColor}40`,
    },
  }),
  
  '&::before': neonBorder ? {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `linear-gradient(45deg, ${borderColor}20, transparent, ${borderColor}20)`,
    borderRadius: '4px',
    opacity: 0,
    transition: 'opacity 0.3s ease',
    pointerEvents: 'none',
  } : {},
  
  '&:hover::before': neonBorder ? {
    opacity: 1,
  } : {},
}))

const TerminalHeader = styled(Box)(({ theme }) => ({
  backgroundColor: '#1a1a1a',
  borderBottom: '1px solid #333333',
  padding: '8px 16px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  borderRadius: '4px 4px 0 0',
  
  '& .terminal-dots': {
    display: 'flex',
    gap: '6px',
    marginRight: '12px',
    
    '& > div': {
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      
      '&:nth-of-type(1)': {
        backgroundColor: '#ff5f56',
      },
      '&:nth-of-type(2)': {
        backgroundColor: '#ffbd2e',
      },
      '&:nth-of-type(3)': {
        backgroundColor: '#27ca3f',
      },
    },
  },
}))

const TerminalCard: React.FC<TerminalCardProps> = ({
  children,
  title,
  terminalHeader = false,
  neonBorder = true,
  glowEffect = true,
  borderColor,
  ...props
}) => {
  return (
    <StyledTerminalCard
      neonBorder={neonBorder}
      glowEffect={glowEffect}
      borderColor={borderColor}
      {...props}
    >
      {terminalHeader && (
        <TerminalHeader>
          <div className="terminal-dots">
            <div />
            <div />
            <div />
          </div>
          <LaptopMacOutlinedIcon sx={{ color: '#00ff41', fontSize: '16px' }} />
          <Typography
            variant="caption"
            sx={{
              color: '#00ff41',
              fontFamily: '"Fira Code", monospace',
              fontWeight: 600,
            }}
          >
            {title || 'root@xsis:~$'}
          </Typography>
        </TerminalHeader>
      )}
      {children}
    </StyledTerminalCard>
  )
}

export default TerminalCard