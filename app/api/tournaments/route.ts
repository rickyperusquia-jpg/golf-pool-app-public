import { NextResponse } from 'next/server'
import { readPool, writePool } from '@/lib/storage'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: Request) {
  const { name, course, startDate, isMajor, field } = await request.json()
  if (!name || !course || !startDate) {
    return NextResponse.json({ error: 'name, course, startDate required' }, { status: 400 })
  }

  const pool = readPool()
  const id = name.toLowerCase().replace(/\s+/g, '-') + '-' + startDate.slice(0, 4)
  pool.tournaments.push({
    id: uuidv4(),
    name,
    course,
    startDate,
    isMajor: isMajor ?? false,
    status: 'upcoming',
    field: field ?? [],
  })
  writePool(pool)
  return NextResponse.json({ ok: true })
}

// Update tournament field / scores / status
export async function PUT(request: Request) {
  const { id, updates } = await request.json()
  const pool = readPool()
  const idx = pool.tournaments.findIndex((t) => t.id === id)
  if (idx === -1) return NextResponse.json({ error: 'not found' }, { status: 404 })
  pool.tournaments[idx] = { ...pool.tournaments[idx], ...updates }
  writePool(pool)
  return NextResponse.json({ ok: true })
}

// Add a player to a tournament's field
export async function PATCH(request: Request) {
  const { tournamentId, player } = await request.json()
  const pool = readPool()
  const t = pool.tournaments.find((t) => t.id === tournamentId)
  if (!t) return NextResponse.json({ error: 'not found' }, { status: 404 })

  const existing = t.field.findIndex(
    (p) => p.name.toLowerCase() === player.name.toLowerCase()
  )
  if (existing >= 0) {
    t.field[existing] = { ...t.field[existing], ...player }
  } else {
    t.field.push(player)
  }
  writePool(pool)
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  const pool = readPool()
  pool.tournaments = pool.tournaments.filter((t) => t.id !== id)
  writePool(pool)
  return NextResponse.json({ ok: true })
}
