'use client'

interface Props {
  label: string
  selected: boolean
  onToggle: () => void
}

export default function DescriptorChip({ label, selected, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 36,
        padding: '0 14px',
        borderRadius: 999,
        border: 'none',
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: selected ? 600 : 500,
        fontFamily: 'inherit',
        background: selected ? '#C96B3F' : '#E0E8CC',
        color: selected ? '#FFFFFF' : '#253018',
        transition: 'background 150ms ease, color 150ms ease',
        minHeight: 36,
        minWidth: 44,
        flexShrink: 0,
      }}
    >
      {label}
    </button>
  )
}
