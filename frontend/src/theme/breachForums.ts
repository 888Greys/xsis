import { createTheme } from '@mui/material/styles';

const breachForumsTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00ff41', // Matrix green
      light: '#4dff73',
      dark: '#00cc34',
      contrastText: '#000000'
    },
    secondary: {
      main: '#ff0080', // Neon pink
      light: '#ff4da6',
      dark: '#cc0066',
      contrastText: '#ffffff'
    },
    error: {
      main: '#ff0040', // Neon red
      light: '#ff4d73',
      dark: '#cc0033',
      contrastText: '#ffffff'
    },
    warning: {
      main: '#ffff00', // Neon yellow
      light: '#ffff4d',
      dark: '#cccc00',
      contrastText: '#000000'
    },
    info: {
      main: '#00ffff', // Neon cyan
      light: '#4dffff',
      dark: '#00cccc',
      contrastText: '#000000'
    },
    success: {
      main: '#00ff41', // Matrix green
      light: '#4dff73',
      dark: '#00cc34',
      contrastText: '#000000'
    },
    background: {
      default: '#0a0a0a', // Deep black
      paper: '#111111'    // Slightly lighter black
    },
    text: {
      primary: '#00ff41',     // Matrix green for primary text
      secondary: '#888888',   // Gray for secondary text
      disabled: '#444444'     // Dark gray for disabled
    },
    grey: {
      50: '#1a1a1a',
      100: '#222222',
      200: '#2a2a2a',
      300: '#333333',
      400: '#444444',
      500: '#555555',
      600: '#666666',
      700: '#777777',
      800: '#888888',
      900: '#999999'
    },
    divider: '#333333'
  },
  typography: {
    fontFamily: '"Fira Code", "JetBrains Mono", "Consolas", "Monaco", monospace',
    fontSize: 14,
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      lineHeight: 1.2,
      color: '#00ff41',
      textShadow: '0 0 10px #00ff41'
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      lineHeight: 1.3,
      color: '#00ff41',
      textShadow: '0 0 8px #00ff41'
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
      lineHeight: 1.3,
      color: '#00ff41'
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#00ff41'
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#00ff41'
    },
    h6: {
      fontSize: '1.125rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#00ff41'
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: '#cccccc'
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: '#aaaaaa'
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.4,
      color: '#888888'
    }
  },
  shape: {
    borderRadius: 4 // Sharper edges for cyberpunk look
  },
  shadows: [
    'none',
    '0 0 5px rgba(0, 255, 65, 0.3)',
    '0 0 10px rgba(0, 255, 65, 0.4)',
    '0 0 15px rgba(0, 255, 65, 0.5)',
    '0 0 20px rgba(0, 255, 65, 0.6)',
    '0 0 25px rgba(0, 255, 65, 0.7)',
    '0 0 30px rgba(0, 255, 65, 0.8)',
    '0 0 35px rgba(0, 255, 65, 0.9)',
    '0 0 40px rgba(0, 255, 65, 1.0)',
    '0 0 45px rgba(0, 255, 65, 1.0)',
    '0 0 50px rgba(0, 255, 65, 1.0)',
    '0 0 55px rgba(0, 255, 65, 1.0)',
    '0 0 60px rgba(0, 255, 65, 1.0)',
    '0 0 65px rgba(0, 255, 65, 1.0)',
    '0 0 70px rgba(0, 255, 65, 1.0)',
    '0 0 75px rgba(0, 255, 65, 1.0)',
    '0 0 80px rgba(0, 255, 65, 1.0)',
    '0 0 85px rgba(0, 255, 65, 1.0)',
    '0 0 90px rgba(0, 255, 65, 1.0)',
    '0 0 95px rgba(0, 255, 65, 1.0)',
    '0 0 100px rgba(0, 255, 65, 1.0)',
    '0 0 105px rgba(0, 255, 65, 1.0)',
    '0 0 110px rgba(0, 255, 65, 1.0)',
    '0 0 115px rgba(0, 255, 65, 1.0)',
    '0 0 120px rgba(0, 255, 65, 1.0)'
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0a0a0a',
          backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(0, 255, 65, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 0, 128, 0.1) 0%, transparent 50%)',
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#111111',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#00ff41',
            borderRadius: '4px',
            boxShadow: '0 0 5px rgba(0, 255, 65, 0.5)',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: '#4dff73',
            boxShadow: '0 0 10px rgba(0, 255, 65, 0.8)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#111111',
          borderBottom: '1px solid #00ff41',
          boxShadow: '0 2px 10px rgba(0, 255, 65, 0.3)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#111111',
          border: '1px solid #333333',
          boxShadow: '0 0 10px rgba(0, 255, 65, 0.2)',
          '&:hover': {
            border: '1px solid #00ff41',
            boxShadow: '0 0 15px rgba(0, 255, 65, 0.4)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontFamily: '"Fira Code", monospace',
          border: '1px solid #00ff41',
          '&:hover': {
            boxShadow: '0 0 10px rgba(0, 255, 65, 0.5)',
          },
        },
        contained: {
          backgroundColor: '#00ff41',
          color: '#000000',
          '&:hover': {
            backgroundColor: '#4dff73',
            boxShadow: '0 0 15px rgba(0, 255, 65, 0.7)',
          },
        },
        outlined: {
          borderColor: '#00ff41',
          color: '#00ff41',
          '&:hover': {
            borderColor: '#4dff73',
            backgroundColor: 'rgba(0, 255, 65, 0.1)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#111111',
            '& fieldset': {
              borderColor: '#333333',
            },
            '&:hover fieldset': {
              borderColor: '#00ff41',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#00ff41',
              boxShadow: '0 0 5px rgba(0, 255, 65, 0.5)',
            },
          },
          '& .MuiInputLabel-root': {
            color: '#888888',
            '&.Mui-focused': {
              color: '#00ff41',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          backgroundColor: '#222222',
          color: '#00ff41',
          border: '1px solid #00ff41',
          '&:hover': {
            backgroundColor: 'rgba(0, 255, 65, 0.1)',
            boxShadow: '0 0 5px rgba(0, 255, 65, 0.3)',
          },
        },
      },
    },
  },
});

export default breachForumsTheme;