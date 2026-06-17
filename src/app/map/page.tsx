import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import MapClient from '@/components/map/MapClient'
import BottomNav from '@/components/layout/BottomNav'

export default async function MapPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/')

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  // Own spots
  const { data: spots } = await supabase
    .from('spots')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // Following
  const { data: follows } = await supabase
    .from('follows')
    .select('following_id, users!follows_following_id_fkey(id, username, avatar_url)')
    .eq('follower_id', user.id)

  return (
    <div className="h-screen flex flex-col">
      <MapClient
        currentUser={profile}
        initialSpots={spots || []}
        following={(follows || []).map((f) => {
          const u = Array.isArray(f.users) ? f.users[0] : f.users
          return {
            id: f.following_id,
            username: (u as { username: string } | null)?.username || '',
            avatar_url: (u as { avatar_url: string | null } | null)?.avatar_url || null,
          }
        })}
      />
      <BottomNav active="map" userId={user.id} />
    </div>
  )
}
