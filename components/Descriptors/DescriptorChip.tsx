// components/Descriptors/DescriptorChip.tsx
type Props = {
  label: string
  selected: boolean
  onToggle: () => void
}

export default function DescriptorChip({ label, selected, onToggle }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      style={{
        minHeight: 44,
        minWidth: 44,
        padding: '8px 16px',
        borderRadius: 999,
        border: selected ? 'none' : '1px solid rgba(0,0,0,0.12)',
        background: selected ? '#1D9E75' : 'rgba(0,0,0,0.06)',
        color: selected ? '#fff' : 'rgba(28,28,26,0.7)',
        fontSize: 14,
        fontFamily: 'inherit',
        cursor: 'pointer',
        transition: 'background 0.15s, color 0.15s',
        lineHeight: 1,
      }}
    >
      {label}
    </button>
  )
}
