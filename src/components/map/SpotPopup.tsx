'use client'

import type { Spot } from '@/types'

interface ExtendedSpot extends Spot {
  ownerUsername?: string
}

interface Props {
  spot: ExtendedSpot
  onClose: () => void
}

export default function SpotPopup({ spot, onClose }: Props) {
  return (
    <div
      className="absolute bottom-24 left-4 right-4 z-20 bg-white rounded-2xl shadow-xl p-4 max-w-sm mx-auto"
      onClick={e => e.stopPropagation()}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span
            className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
            style={{ backgroundColor: spot.status === 'visited' ? '#F97316' : '#3B82F6' }}
          >
            {spot.status === 'visited' ? '行った' : '行きたい'}
          </span>
          {spot.ownerUsername && (
            <span className="text-xs text-gray-400">@{spot.ownerUsername}</span>
          )}
        </div>
        <button onClick={onClose} className="text-gray-400 text-xl leading-none">×</button>
      </div>

      <h2 className="font-bold text-lg leading-tight">{spot.name}</h2>
      {spot.genre && <p className="text-sm text-gray-500 mt-0.5">{spot.genre} {spot.area && `・${spot.area}`}</p>}

      {spot.tags && spot.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {spot.tags.map(tag => (
            <span key={tag} className="bg-orange-50 text-orange-600 text-xs px-2 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {spot.memo && (
        <p className="text-sm text-gray-600 mt-3 leading-relaxed">{spot.memo}</p>
      )}
    </div>
  )
}
