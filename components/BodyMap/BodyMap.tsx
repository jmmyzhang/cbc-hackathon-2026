'use client'

import { useState } from 'react'
import { BodyRegion, SensationMap } from '@/lib/types'
import BodySilhouette from './BodySilhouette'
import DescriptorPanel from '@/components/Descriptors/DescriptorPanel'

interface Props {
  onSubmit: (map: SensationMap) => void
}

export default function BodyMap({ onSubmit }: Props) {
  const [selectedRegions, setSelectedRegions] = useState<BodyRegion[]>([])

  const handleRegionToggle = (region: BodyRegion) => {
    setSelectedRegions(prev =>
      prev.includes(region)
        ? prev.filter(r => r !== region)
        : [...prev, region]
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      {/* Hint */}
      <p style={{ fontSize: 13, color: '#8A9A6E', marginBottom: 16, textAlign: 'center' }}>
        {selectedRegions.length === 0
          ? 'Tap a region to begin'
          : `${selectedRegions.length} region${selectedRegions.length > 1 ? 's' : ''} selected`}
      </p>

      {/* Body silhouette — takes remaining vertical space */}
      <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: selectedRegions.length > 0 ? 8 : 0 }}>
        <BodySilhouette
          selectedRegions={selectedRegions}
          onRegionToggle={handleRegionToggle}
        />
      </div>

      {/* Descriptor panel slides up when regions are selected */}
      {selectedRegions.length > 0 && (
        <DescriptorPanel
          selectedRegions={selectedRegions}
          onSubmit={onSubmit}
        />
      )}
    </div>
  )
}
