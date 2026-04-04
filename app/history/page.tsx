export default function HistoryPage() {
  return (
    <div className="px-4 py-6">
      <h1 className="text-xl font-semibold mb-2" style={{ color: '#1C1C1A' }}>
        History
      </h1>
      <p className="text-sm" style={{ color: 'rgba(28,28,26,0.6)' }}>
        Your past check-ins and emerging patterns.
      </p>
      {/* Phase 4: SessionCard list + PatternInsight goes here */}
      <div
        className="mt-6 rounded-[12px] p-4"
        style={{ border: '2px dashed rgba(29,158,117,0.3)', color: 'rgba(28,28,26,0.4)' }}
        aria-label="History placeholder — coming in Phase 4"
      >
        Session history (Phase 4)
      </div>
    </div>
  )
}
