import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import BottomNav from '@/components/layout/BottomNav'
import FriendProfileClient from '@/components/profile/FriendProfileClient'

export default async function FriendProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  // Redirect to own profile
  if (profile.id === user.id) redirect('/profile')

  const [
    { data: spots },
    { count: visitedCount },
    { count: wantCount },
    { data: isFollowingData },
  ] = await Promise.all([
    supabase.from('spots').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
    supabase.from('spots').select('*', { count: 'exact', head: true }).eq('user_id', profile.id).eq('status', 'visited'),
    supabase.from('spots').select('*', { count: 'exact', head: true }).eq('user_id', profile.id).eq('status', 'want'),
    supabase.from('follows').select('follower_id').eq('follower_id', user.id).eq('following_id', profile.id).single(),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex-1 overflow-y-auto pb-20">
        <FriendProfileClient
          currentUserId={user.id}
          profile={profile}
          spots={spots || []}
          visitedCount={visitedCount || 0}
          wantCount={wantCount || 0}
          initialIsFollowing={!!isFollowingData}
        />
      </div>
      <BottomNav active="profile" userId={user.id} />
    </div>
  )
}
