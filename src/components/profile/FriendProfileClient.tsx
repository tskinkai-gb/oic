'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Spot, User } from '@/types'
import SpotCard from '@/components/spots/SpotCard'

interface Props {
  currentUserId: string
  profile: User
  spots: Spot[]
  visitedCount: number
  wantCount: number
  initialIsFollowing: boolean
}

export default function FriendProfileClient({ currentUserId, profile, spots, visitedCount, wantCount, initialIsFollowing }: Props) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
  const [followLoading, setFollowLoading] = useState(false)
  const [copiedIds, setCopiedIds] = useState<Set<string>>(new Set())

  async function toggleFollow() {
    setFollowLoading(true)
    const supabase = createClient()
    if (isFollowing) {
      await supabase.from('follows').delete().eq('follower_id', currentUserId).eq('following_id', profile.id)
      setIsFollowing(false)
    } else {
      await supabase.from('follows').insert({ follower_id: currentUserId, following_id: profile.id })
      setIsFollowing(true)
    }
    setFollowLoading(false)
  }

  async function copySpot(spot: Spot) {
    const supabase = createClient()
    const { data } = await supabase
      .from('spots')
      .insert({
        user_id: currentUserId,
        name: spot.name,
        genre: spot.genre,
        area: spot.area,
        lat: spot.lat,
        lng: spot.lng,
        status: 'want',
        memo: spot.memo,
        tags: spot.tags,
      })
      .select()
      .single()

    if (data) {
      setCopiedIds(prev => new Set(prev).add(spot.id))
    }
  }

  const wantSpots = spots.filter(s => s.status === 'want')

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 text-xl font-bold">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.username} className="w-14 h-14 rounded-full object-cover" />
            ) : (
              profile.username.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="font-bold text-xl">@{profile.username}</h1>
            {profile.bio && <p className="text-sm text-gray-500 mt-0.5">{profile.bio}</p>}
          </div>
        </div>
        <button
          onClick={toggleFollow}
          disabled={followLoading}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            isFollowing
              ? 'bg-gray-100 text-gray-600'
              : 'bg-orange-500 text-white'
          }`}
        >
          {isFollowing ? 'フォロー中' : 'フォロー'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-xl font-bold text-orange-500">{visitedCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">行った</p>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-xl font-bold text-blue-500">{wantCount}</p>
          <p className="text-xs text-gray-500 mt-0.5">行きたい</p>
        </div>
      </div>

      {/* Want spots - can copy */}
      {wantSpots.length > 0 && (
        <div className="mb-6">
          <h2 className="font-bold text-sm text-gray-700 mb-3">行きたいお店</h2>
          <div className="space-y-3">
            {wantSpots.map(spot => (
              <SpotCard
                key={spot.id}
                spot={spot}
                onCopy={copiedIds.has(spot.id) ? undefined : () => copySpot(spot)}
              />
            ))}
          </div>
        </div>
      )}

      {/* All spots */}
      <div className="mb-6">
        <h2 className="font-bold text-sm text-gray-700 mb-3">行ったお店</h2>
        {spots.filter(s => s.status === 'visited').length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">まだお店が登録されていません</p>
        ) : (
          <div className="space-y-3">
            {spots.filter(s => s.status === 'visited').map(spot => (
              <SpotCard key={spot.id} spot={spot} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
