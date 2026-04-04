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
      aria-pressed={selected}
      onClick={onToggle}
      style={{
        padding: '8px 14px',
        borderRadius: 999,
        border: selected ? 'none' : '1px solid #C8D4A8',
        background: selected ? '#C96B3F' : '#F3F6E9',
        color: selected ? '#FFFFFF' : '#5E6E42',
        fontSize: 13,
        fontFamily: 'inherit',
        fontWeight: selected ? 600 : 400,
        cursor: 'pointer',
        transition: 'background 0.15s, color 0.15s',
        minHeight: 36,
        lineHeight: 1,
      }}
    >
      {capitalized}
    </button>
  )
}
