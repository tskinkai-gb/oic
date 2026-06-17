'use client'

import { APIProvider, Map, AdvancedMarker, useAdvancedMarkerRef } from '@vis.gl/react-google-maps'
import type { Spot } from '@/types'

interface ExtendedSpot extends Spot {
  ownerUsername?: string
}

interface Props {
  spots: ExtendedSpot[]
  onSpotClick: (spot: ExtendedSpot) => void
  currentUserId?: string
}

function SpotMarker({ spot, onClick }: { spot: ExtendedSpot; onClick: () => void }) {
  const [markerRef] = useAdvancedMarkerRef()
  const isVisited = spot.status === 'visited'

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: spot.lat, lng: spot.lng }}
      onClick={onClick}
    >
      <div
        className="relative flex flex-col items-center cursor-pointer"
        title={spot.name}
      >
        {/* Pin body */}
        <div
          className="w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-xs font-bold"
          style={{ backgroundColor: isVisited ? '#F97316' : '#3B82F6' }}
        >
          {isVisited ? '✓' : '♡'}
        </div>
        {/* Pin tip */}
        <div
          className="w-0 h-0"
          style={{
            borderLeft: '5px solid transparent',
            borderRight: '5px solid transparent',
            borderTop: `8px solid ${isVisited ? '#F97316' : '#3B82F6'}`,
          }}
        />
      </div>
    </AdvancedMarker>
  )
}

export default function MapView({ spots, onSpotClick }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

  const defaultCenter = { lat: 35.6762, lng: 139.6503 } // Tokyo

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        mapId="oic-map"
        defaultCenter={defaultCenter}
        defaultZoom={13}
        gestureHandling="greedy"
        disableDefaultUI={false}
        style={{ width: '100%', height: '100%' }}
      >
        {spots.map(spot => (
          <SpotMarker
            key={spot.id}
            spot={spot}
            onClick={() => onSpotClick(spot)}
          />
        ))}
      </Map>
    </APIProvider>
  )
}
