'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import type { Spot, User } from '@/types'
import SpotPopup from './SpotPopup'
import FriendToggle from './FriendToggle'
import AddSpotModal from '@/components/spots/AddSpotModal'
import { createClient } from '@/lib/supabase/client'

const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => <div className="flex-1 bg-gray-100 animate-pulse" /> })

interface Props {
  currentUser: User | null
  initialSpots: Spot[]
  following: { id: string; username: string; avatar_url: string | null }[]
}

export default function MapClient({ currentUser, initialSpots, following }: Props) {
  const [spots, setSpots] = useState<Spot[]>(initialSpots)
  const [selectedSpot, setSelectedSpot] = useState<(Spot & { ownerUsername?: string }) | null>(null)
  const [enabledFriends, setEnabledFriends] = useState<Set<string>>(new Set())
  const [friendSpots, setFriendSpots] = useState<Record<string, Spot[]>>({})
  const [showAddModal, setShowAddModal] = useState(false)

  const toggleFriend = useCallback(async (friendId: string) => {
    const next = new Set(enabledFriends)
    if (next.has(friendId)) {
      next.delete(friendId)
    } else {
      next.add(friendId)
      if (!friendSpots[friendId]) {
        const supabase = createClient()
        const { data } = await supabase
          .from('spots')
          .select('*')
          .eq('user_id', friendId)
        if (data) {
          setFriendSpots(prev => ({ ...prev, [friendId]: data }))
        }
      }
    }
    setEnabledFriends(next)
  }, [enabledFriends, friendSpots])

  const allVisibleSpots: (Spot & { ownerUsername?: string })[] = [
    ...spots.map(s => ({ ...s, ownerUsername: currentUser?.username })),
    ...Array.from(enabledFriends).flatMap(fid => {
      const friend = following.find(f => f.id === fid)
      return (friendSpots[fid] || []).map(s => ({ ...s, ownerUsername: friend?.username }))
    })
  ]

  function handleSpotAdded(spot: Spot) {
    setSpots(prev => [spot, ...prev])
    setShowAddModal(false)
  }

  return (
    <div className="flex-1 relative overflow-hidden" style={{ height: 'calc(100vh - 64px)' }}>
      <MapView
        spots={allVisibleSpots}
        onSpotClick={setSelectedSpot}
        currentUserId={currentUser?.id}
      />

      {/* Friend toggles */}
      {following.length > 0 && (
        <div className="absolute top-4 right-4 z-10">
          <FriendToggle
            friends={following}
            enabled={enabledFriends}
            onToggle={toggleFriend}
          />
        </div>
      )}

      {/* Add spot FAB */}
      <button
        onClick={() => setShowAddModal(true)}
        className="absolute bottom-6 right-6 z-10 w-14 h-14 bg-orange-500 text-white rounded-full shadow-lg text-2xl flex items-center justify-center active:scale-95 transition-transform"
        aria-label="お店を追加"
      >
        +
      </button>

      {/* Spot popup */}
      {selectedSpot && (
        <SpotPopup spot={selectedSpot} onClose={() => setSelectedSpot(null)} />
      )}

      {/* Add spot modal */}
      {showAddModal && (
        <AddSpotModal
          userId={currentUser?.id || ''}
          onClose={() => setShowAddModal(false)}
          onAdded={handleSpotAdded}
        />
      )}
    </div>
  )
}
