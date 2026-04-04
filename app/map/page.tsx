export default function MapPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70dvh] px-6">
      <h1 className="text-xl font-semibold mb-2" style={{ color: '#1C1C1A' }}>
        Body Map
      </h1>
      <p className="text-sm text-center" style={{ color: 'rgba(28,28,26,0.6)' }}>
        Tap the regions where you feel something right now.
      </p>
      {/* Phase 2: BodyMap component goes here */}
      <div
        className="mt-8 w-full max-w-[280px] rounded-[12px] flex items-center justify-center"
        style={{
          height: 380,
          border: '2px dashed rgba(29,158,117,0.3)',
          color: 'rgba(28,28,26,0.4)',
          fontSize: 14,
        }}
        aria-label="Body map placeholder — coming in Phase 2"
      >
        Body silhouette (Phase 2)
      </div>
    </div>
  )
}
