'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Spot } from '@/types'

const GENRES = ['和食', '洋食', 'イタリアン', 'フレンチ', '中華', '韓国料理', 'ラーメン', '寿司', '焼肉', 'カフェ', 'バー', 'その他']

interface Props {
  userId: string
  onClose: () => void
  onAdded: (spot: Spot) => void
}

export default function AddSpotModal({ userId, onClose, onAdded }: Props) {
  const [name, setName] = useState('')
  const [genre, setGenre] = useState('')
  const [area, setArea] = useState('')
  const [status, setStatus] = useState<'visited' | 'want'>('visited')
  const [memo, setMemo] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [geocoding, setGeocoding] = useState(false)
  const [lat, setLat] = useState<number | null>(null)
  const [lng, setLng] = useState<number | null>(null)
  const [geocodeError, setGeocodeError] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function geocode() {
    const query = `${name} ${area}`.trim()
    if (!query) return
    setGeocoding(true)
    setGeocodeError('')
    try {
      const res = await fetch('/api/geocode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      const data = await res.json()
      if (data.ok) {
        setLat(data.lat)
        setLng(data.lng)
      } else {
        setGeocodeError(data.error || '場所が見つかりませんでした')
      }
    } finally {
      setGeocoding(false)
    }
  }

  function addTag() {
    const t = tagInput.trim().replace(/^#/, '')
    if (t && !tags.includes(t)) setTags([...tags, t])
    setTagInput('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (lat === null || lng === null) {
      setError('位置情報を取得してください')
      return
    }

    setSaving(true)
    const supabase = createClient()
    const { data, error: insertError } = await supabase
      .from('spots')
      .insert({
        user_id: userId,
        name,
        genre: genre || null,
        area: area || null,
        lat,
        lng,
        status,
        memo: memo || null,
        tags,
      })
      .select()
      .single()

    setSaving(false)

    if (insertError || !data) {
      setError('保存に失敗しました')
      return
    }

    onAdded(data as Spot)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-white rounded-t-2xl p-5 pb-8 overflow-y-auto max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg">お店を追加</h2>
          <button onClick={onClose} className="text-gray-400 text-2xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Status toggle */}
          <div className="flex gap-2">
            {(['visited', 'want'] as const).map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
                  status === s
                    ? s === 'visited' ? 'bg-orange-500 text-white' : 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {s === 'visited' ? '✓ 行った' : '♡ 行きたい'}
              </button>
            ))}
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">店名 *</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              placeholder="例：鮨さいとう"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {/* Genre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ジャンル</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenre(genre === g ? '' : g)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    genre === g ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">エリア・住所</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={area}
                onChange={e => setArea(e.target.value)}
                placeholder="例：六本木、東京都港区六本木..."
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <button
                type="button"
                onClick={geocode}
                disabled={geocoding || !name}
                className="px-3 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm disabled:opacity-50 whitespace-nowrap"
              >
                {geocoding ? '...' : '位置取得'}
              </button>
            </div>
            {lat !== null && (
              <p className="text-xs text-green-600 mt-1">✓ 位置情報を取得しました</p>
            )}
            {geocodeError && <p className="text-xs text-red-500 mt-1">{geocodeError}</p>}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">タグ</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="#コスパ良い"
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm"
              >
                追加
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.map(t => (
                  <span key={t} className="bg-orange-50 text-orange-600 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    #{t}
                    <button type="button" onClick={() => setTags(tags.filter(x => x !== t))} className="text-orange-400">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Memo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">一言メモ</label>
            <textarea
              value={memo}
              onChange={e => setMemo(e.target.value)}
              placeholder="ランチのコスパが最高！"
              rows={2}
              maxLength={200}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-orange-500 text-white rounded-xl font-medium disabled:opacity-50"
          >
            {saving ? '保存中...' : '保存する'}
          </button>
        </form>
      </div>
    </div>
  )
}
