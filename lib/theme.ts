import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    primary: {
      main: '#A06030',       // Ochre — selected chips, resonance, outlines
      dark: '#7A4820',
      contrastText: '#FAE8CC', // Warm Tint — text on ochre backgrounds
    },
    secondary: {
      main: '#6E8A7A',       // Sage
      dark: '#55706A',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#FAF5F2',    // Cream
      paper: '#FFFFFF',
    },
    text: {
      primary: '#2C1010',    // Ember — headings, labels
      secondary: '#9E4F4F',  // Blush — body copy, descriptions
      disabled: '#D4A0A0',   // Rose — captions, muted text
    },
    divider: '#F0DDD8',      // Petal
    error: {
      main: '#A84040',       // Alert — crisis/safety only
    },
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
    h1: { fontWeight: 500, color: '#2C1010', letterSpacing: '-0.02em', lineHeight: 1.2 },
    h2: { fontWeight: 500, color: '#2C1010', letterSpacing: '-0.02em', lineHeight: 1.2 },
    h3: { fontWeight: 500, color: '#2C1010' },
    h4: { fontWeight: 500, color: '#2C1010' },
    h5: { fontWeight: 500, color: '#2C1010', lineHeight: 1.4 },
    h6: { fontWeight: 500, color: '#5C2A2A', lineHeight: 1.4 },
    body1: { fontSize: 15, fontWeight: 400, color: '#9E4F4F', lineHeight: 1.6 },
    body2: { fontSize: 15, fontWeight: 400, color: '#9E4F4F', lineHeight: 1.6 },
    caption: { fontSize: 13, fontWeight: 400, color: '#D4A0A0', lineHeight: 1.5 },
    subtitle1: { fontWeight: 500, color: '#2C1010' },
    subtitle2: { fontWeight: 500, color: '#5C2A2A' },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#FAF5F2',
          color: '#2C1010',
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
          borderRadius: 12,
          minHeight: 44,
          fontSize: 13,
          fontWeight: 500,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
          '&:active': { boxShadow: 'none' },
        },
        // Primary CTA buttons: dark Ember background, Petal text
        contained: {
          backgroundColor: '#2C1010',
          color: '#F0DDD8',
          '&:hover': {
            backgroundColor: '#3D1818',
            boxShadow: 'none',
          },
          '&.Mui-disabled': {
            backgroundColor: 'rgba(44,16,16,0.22)',
            color: 'rgba(240,221,216,0.45)',
          },
        },
        sizeLarge: {
          height: 52,
          fontSize: 15,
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
              borderColor: '#F0DDD8',
              borderWidth: 1,
            },
            '&:hover fieldset': {
              borderColor: '#D4A0A0',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#A06030',
              borderWidth: 1.5,
            },
          },
          '& .MuiInputBase-input': {
            fontSize: 16, // must be ≥16px to prevent iOS Safari auto-zoom
            color: '#2C1010',
          },
          '& .MuiInputLabel-root': {
            color: '#D4A0A0',
          },
          '& .MuiInputLabel-root.Mui-focused': {
            color: '#A06030',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          backgroundImage: 'none',
        },
        outlined: {
          borderColor: '#F0DDD8',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 400,
          fontSize: 12,
          height: 'auto',
          padding: '5px 0',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: 'none',
          border: '0.5px solid #F0DDD8',
          backgroundColor: '#FFFFFF',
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
          borderColor: '#F0DDD8',
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: '#D4A0A0',
          '&.Mui-checked': {
            color: '#A06030',
          },
        },
      },
    },
  },
})

export default theme
