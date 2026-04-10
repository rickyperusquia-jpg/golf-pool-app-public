import { NextResponse } from 'next/server'
import { readPool, writePool } from '@/lib/storage'

export async function GET() {
  const data = readPool()
  return NextResponse.json(data)
}

export async function PUT(request: Request) {
  const body = await request.json()
  writePool(body)
  return NextResponse.json({ ok: true })
}
