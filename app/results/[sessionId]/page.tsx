interface Props {
  params: Promise<{ sessionId: string }>
}

export default async function ResultsPage({ params }: Props) {
  const { sessionId } = await params

  return (
    <div className="px-4 py-6">
      <h1 className="text-xl font-semibold mb-2" style={{ color: '#1C1C1A' }}>
        Your Results
      </h1>
      <p className="text-sm" style={{ color: 'rgba(28,28,26,0.6)' }}>
        Session: {sessionId}
      </p>
      {/* Phase 4: ResultsPanel component goes here */}
      <div
        className="mt-6 rounded-[12px] p-4"
        style={{ border: '2px dashed rgba(29,158,117,0.3)', color: 'rgba(28,28,26,0.4)' }}
        aria-label="Results placeholder — coming in Phase 4"
      >
        Hypothesis cards (Phase 4)
      </div>
    </div>
  )
}
