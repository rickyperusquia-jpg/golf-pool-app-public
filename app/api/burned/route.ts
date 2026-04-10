import { NextResponse } from 'next/server'
import { readPool, writePool } from '@/lib/storage'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: Request) {
  const { name, week, tournamentName } = await request.json()
  if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 })

  const pool = readPool()
  const already = pool.burnedPlayers.find(
    (p) => p.name.toLowerCase() === name.toLowerCase()
  )
  if (already) return NextResponse.json({ error: 'already burned' }, { status: 409 })

  pool.burnedPlayers.push({
    id: uuidv4(),
    name,
    week: week ?? undefined,
    tournamentName: tournamentName ?? undefined,
    burnedAt: new Date().toISOString(),
  })
  writePool(pool)
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  const pool = readPool()
  pool.burnedPlayers = pool.burnedPlayers.filter((p) => p.id !== id)
  writePool(pool)
  return NextResponse.json({ ok: true })
}
