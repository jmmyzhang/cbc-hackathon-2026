import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    primary: {
      main: '#C96B3F',
      dark: '#A8552E',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#1D9E75',
      dark: '#16785A',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#EAE8DE',
      paper: '#F5F3EC',
    },
    text: {
      primary: '#253018',
      secondary: '#5E6E42',
      disabled: '#8A9A6E',
    },
    divider: '#C8D4A8',
    error: {
      main: '#C0392B',
    },
  },
  typography: {
    fontFamily: 'var(--font-dm-sans), system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
    h1: { fontWeight: 700, color: '#253018' },
    h2: { fontWeight: 700, color: '#253018' },
    h3: { fontWeight: 600, color: '#253018' },
    h4: { fontWeight: 600, color: '#253018' },
    h5: { fontWeight: 600, color: '#253018' },
    h6: { fontWeight: 600, color: '#253018' },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#EAE8DE',
          color: '#253018',
          maxWidth: '430px',
          margin: '0 auto',
          minHeight: '100dvh',
          position: 'relative',
          paddingBottom: 'env(safe-area-inset-bottom)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          minHeight: 44,
          fontSize: 16,
          fontWeight: 700,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
          '&:active': { boxShadow: 'none' },
        },
        sizeLarge: {
          height: 52,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: '#FFFFFF',
            '& fieldset': {
              borderColor: '#C8D4A8',
              borderWidth: 1.5,
            },
            '&:hover fieldset': {
              borderColor: '#C96B3F',
            },
          },
          '& .MuiInputBase-input': {
            fontSize: 16,
            color: '#253018',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#F5F3EC',
          backgroundImage: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 600,
          fontSize: 13,
          height: 44,
          paddingLeft: 4,
          paddingRight: 4,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: 'none',
          border: '1px solid #C8D4A8',
          backgroundColor: '#F5F3EC',
        },
      },
    },
    MuiCardActionArea: {
      styleOverrides: {
        focusHighlight: {
          display: 'none',
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: '#C8D4A8',
        },
      },
    },
  },
})

export default theme
