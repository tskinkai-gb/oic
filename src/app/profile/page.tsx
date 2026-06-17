import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BottomNav from '@/components/layout/BottomNav'
import ProfileClient from '@/components/profile/ProfileClient'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const [
    { data: profile },
    { data: spots },
    { count: visitedCount },
    { count: wantCount },
    { data: following },
    { data: followers },
  ] = await Promise.all([
    supabase.from('users').select('*').eq('id', user.id).single(),
    supabase.from('spots').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
    supabase.from('spots').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'visited'),
    supabase.from('spots').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'want'),
    supabase.from('follows').select('users!follows_following_id_fkey(id, username, avatar_url)').eq('follower_id', user.id),
    supabase.from('follows').select('users!follows_follower_id_fkey(id, username, avatar_url)').eq('following_id', user.id),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex-1 overflow-y-auto pb-20">
        <ProfileClient
          profile={profile}
          spots={spots || []}
          visitedCount={visitedCount || 0}
          wantCount={wantCount || 0}
          followingCount={(following || []).length}
          followersCount={(followers || []).length}
          userId={user.id}
        />
      </div>
      <BottomNav active="profile" userId={user.id} />
    </div>
  )
}
