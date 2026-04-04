'use client'

import Chip from '@mui/material/Chip'

type Props = {
  label: string
  selected: boolean
  onToggle: () => void
}

export default function DescriptorChip({ label, selected, onToggle }: Props) {
  const capitalized = label.charAt(0).toUpperCase() + label.slice(1)
  return (
    <Chip
      label={capitalized}
      onClick={onToggle}
      {...({ 'aria-pressed': selected } as React.AriaAttributes)}
      sx={{
        height: 44,
        borderRadius: 999,
        fontSize: 13,
        fontWeight: selected ? 600 : 400,
        cursor: 'pointer',
        border: selected ? 'none' : '1px solid',
        borderColor: selected ? 'transparent' : 'divider',
        backgroundColor: selected ? 'primary.main' : 'background.paper',
        color: selected ? 'primary.contrastText' : 'text.secondary',
        transition: 'background 0.15s, color 0.15s',
        '&:hover': {
          backgroundColor: selected ? 'primary.dark' : '#ECE9DF',
        },
        '& .MuiChip-label': { px: 1.75 },
      }}
    />
  )
}
