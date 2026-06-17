import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const { code } = await req.json()
  if (!code) return NextResponse.json({ ok: false, error: 'コードを入力してください' })

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('invite_codes')
    .select('id, used_count, max_uses, expires_at')
    .eq('code', code.toUpperCase())
    .single()

  if (error || !data) {
    return NextResponse.json({ ok: false, error: 'コードが見つかりません' })
  }

  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    return NextResponse.json({ ok: false, error: 'コードの有効期限が切れています' })
  }

  if (data.used_count >= data.max_uses) {
    return NextResponse.json({ ok: false, error: 'このコードはすでに上限まで使用されています' })
  }

  return NextResponse.json({ ok: true })
}
