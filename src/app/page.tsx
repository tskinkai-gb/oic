'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LandingPage() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/invite/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      })
      const data = await res.json()
      if (!data.ok) {
        setError(data.error || '無効なコードです')
        return
      }
      router.push(`/register?code=${encodeURIComponent(code.trim().toUpperCase())}`)
    } catch {
      setError('エラーが発生しました。もう一度お試しください')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-white">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-orange-500 tracking-tight">OIC</h1>
          <p className="text-sm text-gray-500 mt-2">オイシー</p>
          <p className="text-sm text-gray-400 mt-4 leading-relaxed">
            友達が行った店・行きたい店が<br />地図で見える、招待制の食SNS
          </p>
        </div>

        {/* Invite code form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              招待コード
            </label>
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="XXXXXXXX"
              maxLength={12}
              required
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-center text-lg font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-orange-400 uppercase"
            />
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-3 bg-orange-500 text-white rounded-xl font-medium disabled:opacity-50 active:scale-95 transition-transform"
          >
            {loading ? '確認中...' : '次へ'}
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
