export type SpotStatus = 'visited' | 'want'

export interface User {
  id: string
  username: string
  avatar_url: string | null
  bio: string | null
  created_at: string
}

export interface Spot {
  id: string
  user_id: string
  name: string
  genre: string | null
  area: string | null
  lat: number
  lng: number
  status: SpotStatus
  memo: string | null
  tags: string[]
  created_at: string
}

export interface Follow {
  follower_id: string
  following_id: string
  created_at: string
}

export interface InviteCode {
  id: string
  code: string
  created_by: string | null
  max_uses: number
  used_count: number
  expires_at: string | null
  created_at: string
}

export interface InviteUse {
  id: string
  code_id: string
  used_by: string | null
  used_at: string
}

export interface SpotWithUser extends Spot {
  users?: { username: string; avatar_url: string | null }
}
