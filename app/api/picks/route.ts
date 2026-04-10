import { NextResponse } from 'next/server'
import { readPool, writePool } from '@/lib/storage'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: Request) {
  const { tournamentId, playerName } = await request.json()
  if (!tournamentId || !playerName) {
    return NextResponse.json({ error: 'tournamentId and playerName required' }, { status: 400 })
  }

  const pool = readPool()
  const tournament = pool.tournaments.find((t) => t.id === tournamentId)
  if (!tournament) return NextResponse.json({ error: 'tournament not found' }, { status: 404 })

  // Set the pick on the tournament
  tournament.currentPick = playerName

  // Record in picks history
  const existing = pool.picks.find((p) => p.tournamentId === tournamentId)
  if (!existing) {
    pool.picks.push({
      id: uuidv4(),
      tournamentId,
      tournamentName: tournament.name,
      playerName,
      pickedAt: new Date().toISOString(),
    })
  } else {
    existing.playerName = playerName
    existing.pickedAt = new Date().toISOString()
  }

  writePool(pool)
  return NextResponse.json({ ok: true })
}

// Update result for a pick
export async function PATCH(request: Request) {
  const { tournamentId, result } = await request.json()
  const pool = readPool()
  const pick = pool.picks.find((p) => p.tournamentId === tournamentId)
  if (!pick) return NextResponse.json({ error: 'pick not found' }, { status: 404 })
  pick.result = result
  writePool(pool)
  return NextResponse.json({ ok: true })
}
