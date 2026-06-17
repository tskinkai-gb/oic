'use client'

import { useState } from 'react'

interface Friend {
  id: string
  username: string
  avatar_url: string | null
}

interface Props {
  friends: Friend[]
  enabled: Set<string>
  onToggle: (id: string) => void
}

export default function FriendToggle({ friends, enabled, onToggle }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="bg-white shadow-md rounded-full px-3 py-2 text-sm font-medium flex items-center gap-1"
      >
        <span>👥</span>
        <span className="text-gray-700">{enabled.size > 0 ? `${enabled.size}人表示中` : '友達'}</span>
      </button>

      {open && (
        <div className="absolute top-12 right-0 bg-white rounded-2xl shadow-xl p-3 min-w-48 z-30">
          <p className="text-xs text-gray-400 mb-2 px-1">友達のスポット</p>
          {friends.map(f => (
            <button
              key={f.id}
              onClick={() => onToggle(f.id)}
              className="flex items-center gap-2 w-full px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div
                className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                  enabled.has(f.id) ? 'bg-orange-500 border-orange-500' : 'border-gray-300'
                }`}
              >
                {enabled.has(f.id) && <span className="text-white text-xs">✓</span>}
              </div>
              <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 text-xs font-bold">
                {f.avatar_url ? (
                  <img src={f.avatar_url} alt={f.username} className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  f.username.charAt(0).toUpperCase()
                )}
              </div>
              <span className="text-sm text-gray-700">@{f.username}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
