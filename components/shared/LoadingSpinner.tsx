interface Props {
  size?: number
  label?: string
}

export default function LoadingSpinner({ size = 32, label = 'Loading…' }: Props) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3"
      role="status"
      aria-label={label}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="animate-spin"
      >
        <circle
          cx="16" cy="16" r="12"
          stroke="rgba(29,158,117,0.2)"
          strokeWidth="3"
        />
        <path
          d="M16 4 A12 12 0 0 1 28 16"
          stroke="#1D9E75"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-sm" style={{ color: 'rgba(28,28,26,0.5)' }}>
        {label}
      </span>
    </div>
  )
}
