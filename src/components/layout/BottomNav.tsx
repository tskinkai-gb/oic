'use client'

import Link from 'next/link'

interface Props {
  active: 'map' | 'profile' | 'invites'
  userId: string
}

const tabs = [
  { key: 'map', label: '地図', icon: '🗺️', href: '/map' },
  { key: 'profile', label: 'プロフィール', icon: '👤', href: '/profile' },
  { key: 'invites', label: '招待', icon: '✉️', href: '/invites' },
]

export default function BottomNav({ active }: Props) {
  return (
    <nav className="h-16 bg-white border-t border-gray-100 flex items-center justify-around px-4 safe-area-bottom">
      {tabs.map(tab => (
        <Link
          key={tab.key}
          href={tab.href}
          className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-colors ${
            active === tab.key ? 'text-orange-500' : 'text-gray-400'
          }`}
        >
          <span className="text-xl">{tab.icon}</span>
          <span className="text-xs font-medium">{tab.label}</span>
        </Link>
      ))}
    </nav>
  )
}
