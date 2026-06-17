'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const inviteCode = searchParams.get('code') || ''

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!inviteCode) {
      setError('招待コードが無効です。最初からやり直してください')
      setLoading(false)
      return
    }

    const supabase = createClient()

    // Check username availability
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single()

    if (existingUser) {
      setError('このユーザー名はすでに使用されています')
      setLoading(false)
      return
    }

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError || !authData.user) {
      setError(authError?.message || '登録に失敗しました')
      setLoading(false)
      return
    }

    const userId = authData.user.id

    // Create profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({ id: userId, username })

    if (profileError) {
      setError('プロフィールの作成に失敗しました')
      setLoading(false)
      return
    }

    // Use invite code
    const res = await fetch('/api/invite/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: inviteCode, userId }),
    })
    const inviteResult = await res.json()
    if (!inviteResult.ok) {
      // non-fatal: profile was created, just log
      console.error('Invite code recording failed:', inviteResult.error)
    }

    // Generate invite codes for new user
    await supabase.rpc('generate_invite_codes_for_user', { user_id: userId })

    router.push('/map')
    router.refresh()
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-white">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <a href="/" className="text-3xl font-bold text-orange-500">OIC</a>
          <p className="text-gray-500 mt-2 text-sm">アカウント登録</p>
        </div>

        {inviteCode && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
            <span className="text-orange-500 text-sm">招待コード</span>
            <span className="font-mono font-bold text-orange-600 tracking-widest">{inviteCode}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ユーザー名</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
              placeholder="oishii_taro"
              required
              minLength={3}
              maxLength={20}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <p className="text-xs text-gray-400 mt-1">英数字・アンダースコアのみ、3〜20文字</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">メールアドレス</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">パスワード</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <p className="text-xs text-gray-400 mt-1">8文字以上</p>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-orange-500 text-white rounded-xl font-medium disabled:opacity-50"
          >
            {loading ? '登録中...' : '登録する'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          すでにアカウントをお持ちの方は
          <a href="/login" className="text-orange-500 ml-1 font-medium">ログイン</a>
        </p>
      </div>
    </main>
  )
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  )
}
