import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { query } = await req.json()
  if (!query) return NextResponse.json({ ok: false, error: 'query required' }, { status: 400 })

  const apiKey = process.env.GOOGLE_MAPS_API_KEY
  if (!apiKey) return NextResponse.json({ ok: false, error: 'API key not configured' }, { status: 500 })

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&key=${apiKey}&language=ja`
  const res = await fetch(url)
  const data = await res.json()

  if (data.status !== 'OK' || !data.results?.[0]) {
    return NextResponse.json({ ok: false, error: '場所が見つかりませんでした' })
  }

  const { lat, lng } = data.results[0].geometry.location
  const formattedAddress = data.results[0].formatted_address

  return NextResponse.json({ ok: true, lat, lng, formattedAddress })
}
