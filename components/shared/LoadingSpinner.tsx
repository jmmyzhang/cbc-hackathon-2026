'use client'

import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

interface Props {
  size?: number
  label?: string
}

export default function LoadingSpinner({ size = 32, label = 'Loading…' }: Props) {
  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}
      role="status"
      aria-label={label}
    >
      <CircularProgress size={size} color="primary" aria-hidden="true" />
      <Typography variant="body2" sx={{ color: 'text.disabled' }}>
        {label}
      </Typography>
    </Box>
  )
}
