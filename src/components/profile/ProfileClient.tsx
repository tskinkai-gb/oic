'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Spot, User } from '@/types'
import SpotCard from '@/components/spots/SpotCard'
import { formatDate } from '@/lib/utils'

interface Props {
  profile: User | null
  spots: Spot[]
  visitedCount: number
  wantCount: number
  followingCount: number
  followersCount: number
  userId: string
}

export default function ProfileClient({ profile, spots, visitedCount, wantCount, followingCount, followersCount, userId }: Props) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [searching, setSearching] = useState(false)

  async function searchUsers() {
    if (!searchQuery.trim()) return
    setSearching(true)
    const supabase = createClient()
    const { data } = await supabase
      .from('users')
      .select('id, username, avatar_url, bio, created_at')
      .ilike('username', `%${searchQuery}%`)
      .neq('id', userId)
      .limit(10)
    setSearchResults(data || [])
    setSearching(false)
  }

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 text-xl font-bold">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.username} className="w-14 h-14 rounded-full object-cover" />
            ) : (
              profile?.username?.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <h1 className="font-bold text-xl">@{profile?.username}</h1>
            {profile?.bio && <p className="text-sm text-gray-500 mt-0.5">{profile.bio}</p>}
          </div>
        </div>
        <button onClick={handleLogout} className="text-sm text-gray-400 border border-gray-200 px-3 py-1.5 rounded-lg">
          ログアウト
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: '行った', count: visitedCount, color: 'text-orange-500' },
          { label: '行きたい', count: wantCount, color: 'text-blue-500' },
          { label: 'フォロー', count: followingCount, color: 'text-gray-700' },
          { label: 'フォロワー', count: followersCount, color: 'text-gray-700' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl p-3 text-center shadow-sm">
            <p className={`text-xl font-bold ${stat.color}`}>{stat.count}</p>
            <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* User search */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
        <h2 className="font-bold text-sm text-gray-700 mb-3">友達を探す</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && searchUsers()}
            placeholder="ユーザー名で検索..."
            className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <button
            onClick={searchUsers}
            disabled={searching}
            className="px-3 py-2 bg-orange-500 text-white rounded-xl text-sm disabled:opacity-50"
          >
            検索
          </button>
        </div>
        {searchResults.length > 0 && (
          <div className="mt-3 space-y-2">
            {searchResults.map(u => (
              <div key={u.id} className="flex items-center justify-between">
                <a href={`/profile/${u.username}`} className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 text-xs font-bold">
                    {u.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium">@{u.username}</span>
                </a>
                <a href={`/profile/${u.username}`} className="text-xs text-orange-500 border border-orange-200 px-2 py-1 rounded-lg">
                  見る
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent spots */}
      <div className="mb-6">
        <h2 className="font-bold text-sm text-gray-700 mb-3">最近追加したお店</h2>
        {spots.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">まだお店が登録されていません</p>
        ) : (
          <div className="space-y-3">
            {spots.map(spot => <SpotCard key={spot.id} spot={spot} />)}
          </div>
        )}
      </div>
    </div>
  )
}
