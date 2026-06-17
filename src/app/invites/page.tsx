import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BottomNav from '@/components/layout/BottomNav'
import InviteCodeList from '@/components/profile/InviteCodeList'

export default async function InvitesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: codes } = await supabase
    .from('invite_codes')
    .select('*')
    .eq('created_by', user.id)
    .order('created_at', { ascending: true })

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="max-w-lg mx-auto px-4 pt-6">
          <h1 className="font-bold text-xl mb-2">招待コード</h1>
          <p className="text-sm text-gray-500 mb-6">友達に送って一緒に使おう。各コードは最大5人まで使えます。</p>
          <InviteCodeList codes={codes || []} />
        </div>
      </div>
      <BottomNav active="invites" userId={user.id} />
    </div>
  )
}
