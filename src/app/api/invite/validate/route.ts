import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Called after user creation to record invite code usage
export async function POST(req: NextRequest) {
  const { code, userId } = await req.json()
  if (!code || !userId) {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  const supabase = await createClient()

  const { data, error } = await supabase.rpc('use_invite_code', {
    p_code: code.toUpperCase(),
    p_user_id: userId,
  })

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
