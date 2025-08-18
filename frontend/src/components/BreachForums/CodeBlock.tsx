import React, { useState } from 'react'
import { Box, Typography, IconButton, Tooltip } from '@mui/material'
import { styled } from '@mui/material/styles'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import CheckIcon from '@mui/icons-material/Check'

interface CodeBlockProps {
  code: string
  language?: string
  title?: string
  showCopy?: boolean
  maxHeight?: number
}

const CodeContainer = styled(Box)(({ theme }) => ({
  backgroundColor: '#0d1117',
  border: '1px solid #30363d',
  borderRadius: '6px',
  overflow: 'hidden',
  fontFamily: '"Fira Code", "JetBrains Mono", monospace',
  fontSize: '14px',
  position: 'relative',
}))

const CodeHeader = styled(Box)(({ theme }) => ({
  backgroundColor: '#161b22',
  borderBottom: '1px solid #30363d',
  padding: '8px 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
}))

const CodeContent = styled('pre')<{ maxHeight?: number }>(({ maxHeight }) => ({
  margin: 0,
  padding: '16px',
  overflow: 'auto',
  backgroundColor: '#0d1117',
  color: '#e6edf3',
  lineHeight: 1.45,
  maxHeight: maxHeight ? `${maxHeight}px` : 'none',
  
  '&::-webkit-scrollbar': {
    width: '8px',
    height: '8px',
  },
  '&::-webkit-scrollbar-track': {
    background: '#161b22',
  },
  '&::-webkit-scrollbar-thumb': {
    background: '#30363d',
    borderRadius: '4px',
  },
  '&::-webkit-scrollbar-thumb:hover': {
    background: '#484f58',
  },
}))

const LanguageTag = styled(Typography)(({ theme }) => ({
  color: '#7d8590',
  fontSize: '12px',
  fontFamily: '"Fira Code", monospace',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
}))

// Simple syntax highlighting for common languages
const highlightSyntax = (code: string, language: string): string => {
  if (!language) return code

  let highlighted = code

  // Keywords for different languages
  const keywords = {
    javascript: ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'return', 'class', 'import', 'export'],
    python: ['def', 'class', 'if', 'else', 'elif', 'for', 'while', 'import', 'from', 'return', 'try', 'except'],
    c: ['int', 'char', 'float', 'double', 'void', 'if', 'else', 'for', 'while', 'return', 'include'],
    cpp: ['int', 'char', 'float', 'double', 'void', 'if', 'else', 'for', 'while', 'return', 'include', 'class', 'public', 'private'],
    bash: ['echo', 'cd', 'ls', 'grep', 'awk', 'sed', 'cat', 'chmod', 'chown', 'sudo'],
  }

  const langKeywords = keywords[language as keyof typeof keywords] || []

  // Highlight keywords
  langKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    highlighted = highlighted.replace(regex, `<span style="color: #ff7b72">${keyword}</span>`)
  })

  // Highlight strings
  highlighted = highlighted.replace(/"([^"]*)"/g, '<span style="color: #a5d6ff">"$1"</span>')
  highlighted = highlighted.replace(/'([^']*)'/g, '<span style="color: #a5d6ff">\'$1\'</span>')

  // Highlight comments
  highlighted = highlighted.replace(/\/\/.*$/gm, '<span style="color: #8b949e">$&</span>')
  highlighted = highlighted.replace(/#.*$/gm, '<span style="color: #8b949e">$&</span>')

  // Highlight numbers
  highlighted = highlighted.replace(/\b\d+\b/g, '<span style="color: #79c0ff">$&</span>')

  return highlighted
}

const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = '',
  title,
  showCopy = true,
  maxHeight
}) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }

  const highlightedCode = highlightSyntax(code, language.toLowerCase())

  return (
    <CodeContainer>
      {(title || language || showCopy) && (
        <CodeHeader>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {title && (
              <Typography
                variant="body2"
                sx={{
                  color: '#e6edf3',
                  fontFamily: '"Fira Code", monospace',
                  fontWeight: 600,
                }}
              >
                {title}
              </Typography>
            )}
            {language && <LanguageTag>{language}</LanguageTag>}
          </Box>
          {showCopy && (
            <Tooltip title={copied ? 'Copied!' : 'Copy code'}>
              <IconButton
                size="small"
                onClick={handleCopy}
                sx={{
                  color: copied ? '#00ff41' : '#7d8590',
                  '&:hover': {
                    color: '#e6edf3',
                    backgroundColor: '#30363d',
                  },
                }}
              >
                {copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          )}
        </CodeHeader>
      )}
      <CodeContent
        maxHeight={maxHeight}
        dangerouslySetInnerHTML={{ __html: highlightedCode }}
      />
    </CodeContainer>
  )
}

export default CodeBlock