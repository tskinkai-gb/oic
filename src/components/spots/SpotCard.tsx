import type { Spot } from '@/types'
import { formatDate } from '@/lib/utils'

interface Props {
  spot: Spot
  onCopy?: () => void
}

export default function SpotCard({ spot, onCopy }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="px-2 py-0.5 rounded-full text-xs font-medium text-white shrink-0"
              style={{ backgroundColor: spot.status === 'visited' ? '#F97316' : '#3B82F6' }}
            >
              {spot.status === 'visited' ? '行った' : '行きたい'}
            </span>
            {spot.genre && <span className="text-xs text-gray-400 truncate">{spot.genre}</span>}
          </div>
          <h3 className="font-bold text-base leading-tight truncate">{spot.name}</h3>
          {spot.area && <p className="text-xs text-gray-400 mt-0.5">{spot.area}</p>}
          {spot.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {spot.tags.map(t => (
                <span key={t} className="bg-orange-50 text-orange-600 text-xs px-2 py-0.5 rounded-full">#{t}</span>
              ))}
            </div>
          )}
          {spot.memo && <p className="text-sm text-gray-500 mt-2 leading-relaxed">{spot.memo}</p>}
          <p className="text-xs text-gray-300 mt-2">{formatDate(spot.created_at)}</p>
        </div>
        {onCopy && (
          <button
            onClick={onCopy}
            className="shrink-0 text-xs text-blue-500 border border-blue-200 px-2 py-1 rounded-lg"
          >
            コピー
          </button>
        )}
      </div>
    </div>
  )
}
