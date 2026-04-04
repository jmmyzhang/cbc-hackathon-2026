'use client'

import Button from '@mui/material/Button'

export default function SignOutButton({ signOut }: { signOut: () => Promise<void> }) {
  return (
    <form action={signOut}>
      <Button
        type="submit"
        variant="outlined"
        fullWidth
        size="large"
        sx={{
          borderColor: 'divider',
          color: 'text.secondary',
          bgcolor: 'background.paper',
          '&:hover': { borderColor: 'text.disabled', bgcolor: 'background.default' },
        }}
      >
        Sign out
      </Button>
    </form>
  )
}
