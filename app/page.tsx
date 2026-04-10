'use client'

import { useEffect, useState, useCallback } from 'react'
import { PoolData } from '@/lib/types'
import ThisWeek from '@/components/ThisWeek'
import BurnedList from '@/components/BurnedList'
import PickHistory from '@/components/PickHistory'
import ManageTournaments from '@/components/ManageTournaments'

type Tab = 'week' | 'burned' | 'history' | 'manage'

export default function Home() {
  const [pool, setPool] = useState<PoolData | null>(null)
  const [tab, setTab] = useState<Tab>('week')
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const res = await fetch('/api/pool')
    const data = await res.json()
    setPool(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  if (loading || !pool) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-slate-400 text-lg">Loading pool data...</div>
      </div>
    )
  }

  const activeTournament = pool.tournaments.find((t) => t.status === 'active')
  const burnedNames = new Set(pool.burnedPlayers.map((p) => p.name.toLowerCase()))
  const protectedNames = new Set(pool.protectedPlayers.map((p) => p.name.toLowerCase()))
  const percentile = pool.standings.percentile

  const tabs: { id: Tab; label: string }[] = [
    { id: 'week', label: 'This Week' },
    { id: 'burned', label: `Burned (${pool.burnedPlayers.length})` },
    { id: 'history', label: 'Pick History' },
    { id: 'manage', label: 'Manage' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-800 tracking-tight">
              Golf Pool Tracker
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {pool.poolName} &middot; {pool.season} Season &middot; {pool.totalParticipants} participants
            </p>
          </div>
          <div className="text-right">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${
                percentile <= 15
                  ? 'bg-red-100 text-red-700'
                  : percentile <= 40
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current opacity-70" />
              {percentile <= 15 ? 'High Upside Mode' : 'Standard Mode'}
            </div>
            <p className="text-slate-400 text-xs mt-1">{pool.standings.description}</p>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 mb-6 border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium rounded-t-md transition-colors ${
              tab === t.id
                ? 'bg-white border border-b-white border-slate-200 text-green-700 -mb-px'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'week' && (
        <ThisWeek
          tournament={activeTournament}
          burnedNames={burnedNames}
          protectedNames={protectedNames}
          isMajorWeek={activeTournament?.isMajor ?? false}
          onPick={async (tournamentId, playerName) => {
            await fetch('/api/picks', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tournamentId, playerName }),
            })
            refresh()
          }}
          onRefresh={refresh}
        />
      )}
      {tab === 'burned' && (
        <BurnedList
          burnedPlayers={pool.burnedPlayers}
          onAdd={async (name, week, tournamentName) => {
            await fetch('/api/burned', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, week, tournamentName }),
            })
            refresh()
          }}
          onRemove={async (id) => {
            await fetch('/api/burned', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id }),
            })
            refresh()
          }}
        />
      )}
      {tab === 'history' && (
        <PickHistory
          picks={pool.picks}
          tournaments={pool.tournaments}
          onUpdateResult={async (tournamentId, result) => {
            await fetch('/api/picks', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tournamentId, result }),
            })
            refresh()
          }}
        />
      )}
      {tab === 'manage' && (
        <ManageTournaments
          tournaments={pool.tournaments}
          onAdd={async (payload) => {
            await fetch('/api/tournaments', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            })
            refresh()
          }}
          onUpdate={async (id, updates) => {
            await fetch('/api/tournaments', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id, updates }),
            })
            refresh()
          }}
          onAddPlayer={async (tournamentId, player) => {
            await fetch('/api/tournaments', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tournamentId, player }),
            })
            refresh()
          }}
          onDelete={async (id) => {
            await fetch('/api/tournaments', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id }),
            })
            refresh()
          }}
        />
      )}
    </div>
  )
}
