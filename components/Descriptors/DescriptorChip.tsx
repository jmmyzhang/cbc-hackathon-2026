'use client'

type Props = {
  label: string
  selected: boolean
  onToggle: () => void
}

export default function DescriptorChip({ label, selected, onToggle }: Props) {
  const capitalized = label.charAt(0).toUpperCase() + label.slice(1)
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 32,
        borderRadius: 999,
        padding: '5px 12px',
        fontSize: 12,
        fontWeight: selected ? 500 : 400,
        cursor: 'pointer',
        border: `1px solid ${selected ? 'transparent' : '#D4A0A0'}`,
        background: selected ? '#A06030' : '#F0DDD8',
        color: selected ? '#FAE8CC' : '#5C2A2A',
        transition: 'background 0.15s, color 0.15s, border-color 0.15s',
        minHeight: 44,
        whiteSpace: 'nowrap',
      }}
    >
      {capitalized}
    </button>
  )
}
