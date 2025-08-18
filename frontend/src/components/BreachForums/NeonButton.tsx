import React from 'react'
import { Button, ButtonProps } from '@mui/material'
import { styled } from '@mui/material/styles'

interface NeonButtonProps extends ButtonProps {
  neonColor?: string
  glowIntensity?: 'low' | 'medium' | 'high'
}

const StyledNeonButton = styled(Button)<{ neonColor?: string; glowIntensity?: string }>(
  ({ theme, neonColor = '#00ff41', glowIntensity = 'medium' }) => {
    const glowSizes = {
      low: '5px',
      medium: '10px',
      high: '15px'
    }
    
    const glowSize = glowSizes[glowIntensity as keyof typeof glowSizes]
    
    return {
      fontFamily: '"Fira Code", monospace',
      textTransform: 'none',
      border: `1px solid ${neonColor}`,
      color: neonColor,
      backgroundColor: 'transparent',
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: '-100%',
        width: '100%',
        height: '100%',
        background: `linear-gradient(90deg, transparent, ${neonColor}40, transparent)`,
        transition: 'left 0.5s ease',
      },
      
      '&:hover': {
        backgroundColor: `${neonColor}10`,
        boxShadow: `0 0 ${glowSize} ${neonColor}`,
        textShadow: `0 0 5px ${neonColor}`,
        
        '&::before': {
          left: '100%',
        },
      },
      
      '&.MuiButton-contained': {
        backgroundColor: neonColor,
        color: '#000000',
        
        '&:hover': {
          backgroundColor: neonColor,
          boxShadow: `0 0 ${glowSize} ${neonColor}, inset 0 0 ${glowSize} ${neonColor}40`,
        },
      },
      
      '&:disabled': {
        border: '1px solid #444444',
        color: '#444444',
        backgroundColor: 'transparent',
      },
    }
  }
)

const NeonButton: React.FC<NeonButtonProps> = ({ 
  children, 
  neonColor, 
  glowIntensity, 
  ...props 
}) => {
  return (
    <StyledNeonButton 
      neonColor={neonColor} 
      glowIntensity={glowIntensity} 
      {...props}
    >
      {children}
    </StyledNeonButton>
  )
}

export default NeonButton