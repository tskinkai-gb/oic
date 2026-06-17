'use client'

import type { InviteCode } from '@/types'

interface Props {
  codes: InviteCode[]
}

export default function InviteCodeList({ codes }: Props) {
  async function copyCode(code: string) {
    await navigator.clipboard.writeText(code)
    alert(`コード「${code}」をコピーしました！`)
  }

  if (codes.length === 0) {
    return (
      <p className="text-sm text-gray-400 text-center py-8">
        招待コードがありません。<br />登録時に自動発行されます。
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {codes.map(code => {
        const remaining = code.max_uses - code.used_count
        const isExhausted = remaining <= 0
        return (
          <div key={code.id} className="bg-white rounded-2xl shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <span className={`font-mono font-bold text-2xl tracking-widest ${isExhausted ? 'text-gray-300' : 'text-gray-800'}`}>
                {code.code}
              </span>
              <button
                onClick={() => copyCode(code.code)}
                disabled={isExhausted}
                className="text-sm text-orange-500 border border-orange-200 px-3 py-1.5 rounded-xl disabled:opacity-30"
              >
                コピー
              </button>
            </div>

            {/* Usage bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${(code.used_count / code.max_uses) * 100}%`,
                    backgroundColor: isExhausted ? '#9CA3AF' : '#F97316',
                  }}
                />
              </div>
              <span className="text-xs text-gray-500 shrink-0">
                {code.used_count}/{code.max_uses}人
              </span>
            </div>

            {isExhausted && (
              <p className="text-xs text-gray-400 mt-2">このコードは上限に達しました</p>
            )}
            {code.expires_at && (
              <p className="text-xs text-gray-300 mt-1">
                有効期限: {new Date(code.expires_at).toLocaleDateString('ja-JP')}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
