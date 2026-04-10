'use client'

import { useState, useMemo } from 'react'
import { Tournament, FieldPlayer } from '@/lib/types'
import clsx from 'clsx'

interface Props {
  tournament: Tournament | undefined
  burnedNames: Set<string>
  protectedNames: Set<string>
  isMajorWeek: boolean
  onPick: (tournamentId: string, playerName: string) => Promise<void>
  onRefresh: () => void
}

type SortKey = 'odds' | 'rank' | 'r1' | 'name'

function oddsToImplied(odds: string | undefined): number {
  if (!odds) return 0
  const n = parseInt(odds.replace('+', '').replace('-', ''), 10)
  if (odds.startsWith('-')) return n / (n + 100)
  return 100 / (n + 100)
}

function oddsToNumber(odds: string | undefined): number {
  if (!odds) return 999999
  return parseInt(odds.replace('+', ''), 10)
}

function statusOf(
  player: FieldPlayer,
  burnedNames: Set<string>,
  protectedNames: Set<string>,
  isMajorWeek: boolean
): 'burned' | 'protected' | 'available' {
  if (burnedNames.has(player.name.toLowerCase())) return 'burned'
  if (protectedNames.has(player.name.toLowerCase()) && !isMajorWeek) return 'protected'
  return 'available'
}

export default function ThisWeek({
  tournament,
  burnedNames,
  protectedNames,
  isMajorWeek,
  onPick,
  onRefresh,
}: Props) {
  const [hideBurned, setHideBurned] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('odds')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [pickingPlayer, setPickingPlayer] = useState<string | null>(null)
  const [confirmPick, setConfirmPick] = useState<FieldPlayer | null>(null)

  if (!tournament) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p className="text-4xl mb-3">⛳</p>
        <p className="text-lg font-medium">No active tournament</p>
        <p className="text-sm mt-1">Go to Manage to add one.</p>
      </div>
    )
  }

  const sorted = useMemo(() => {
    const field = [...tournament.field]
    field.sort((a, b) => {
      let av: number, bv: number
      switch (sortKey) {
        case 'odds':
          av = oddsToNumber(a.odds)
          bv = oddsToNumber(b.odds)
          return sortDir === 'asc' ? av - bv : bv - av
        case 'rank':
          av = a.worldRanking ?? 9999
          bv = b.worldRanking ?? 9999
          return sortDir === 'asc' ? av - bv : bv - av
        case 'r1':
          av = a.r1Score ?? 999
          bv = b.r1Score ?? 999
          return sortDir === 'asc' ? av - bv : bv - av
        case 'name':
          return sortDir === 'asc'
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name)
      }
    })
    return field
  }, [tournament.field, sortKey, sortDir])

  const displayed = hideBurned
    ? sorted.filter((p) => statusOf(p, burnedNames, protectedNames, isMajorWeek) !== 'burned')
    : sorted

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <span className="text-slate-300 ml-1">↕</span>
    return <span className="text-green-600 ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  async function handlePick(player: FieldPlayer) {
    setPickingPlayer(player.name)
    await onPick(tournament!.id, player.name)
    setPickingPlayer(null)
    setConfirmPick(null)
  }

  const r1Complete = tournament.field.some((p) => p.r1Score !== null && p.r1Score !== undefined)
  const availableCount = tournament.field.filter(
    (p) => statusOf(p, burnedNames, protectedNames, isMajorWeek) === 'available'
  ).length

  return (
    <div>
      {/* Tournament Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-800">{tournament.name}</h2>
              {tournament.isMajor && (
                <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                  MAJOR
                </span>
              )}
              <span
                className={clsx(
                  'text-xs font-medium px-2 py-0.5 rounded-full',
                  tournament.status === 'active'
                    ? 'bg-green-100 text-green-700'
                    : tournament.status === 'upcoming'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-500'
                )}
              >
                {tournament.status.toUpperCase()}
              </span>
            </div>
            <p className="text-slate-500 text-sm mt-0.5">
              {tournament.course} &middot;{' '}
              {new Date(tournament.startDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          <div className="text-right text-sm">
            {tournament.currentPick ? (
              <div>
                <div className="text-xs text-slate-400 uppercase tracking-wide">Your Pick</div>
                <div className="font-semibold text-green-700">{tournament.currentPick}</div>
              </div>
            ) : (
              <div className="text-slate-400 italic text-xs">No pick yet</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <span>{tournament.field.length} players in field</span>
          <span>{availableCount} available to pick</span>
          <span>{burnedNames.size} burned this season</span>
          {r1Complete && <span className="text-green-600 font-medium">R1 scores loaded</span>}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-3">
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={hideBurned}
            onChange={(e) => setHideBurned(e.target.checked)}
            className="rounded border-slate-300 text-green-600 focus:ring-green-500"
          />
          Hide burned players
        </label>
        <span className="text-slate-300">|</span>
        <span className="text-xs text-slate-400">{displayed.length} players shown</span>
      </div>

      {/* Field Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th
                className="text-left px-4 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort('name')}
              >
                Player <SortIcon k="name" />
              </th>
              <th
                className="text-left px-4 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort('odds')}
              >
                Odds <SortIcon k="odds" />
              </th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Win%</th>
              <th
                className="text-left px-4 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort('rank')}
              >
                WR <SortIcon k="rank" />
              </th>
              <th
                className="text-left px-4 py-3 font-medium text-slate-500 cursor-pointer hover:text-slate-700"
                onClick={() => toggleSort('r1')}
              >
                R1 <SortIcon k="r1" />
              </th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Avail%</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {displayed.map((player, i) => {
              const status = statusOf(player, burnedNames, protectedNames, isMajorWeek)
              const implied = oddsToImplied(player.odds)
              const isPicked = tournament.currentPick === player.name

              return (
                <tr
                  key={player.name}
                  className={clsx(
                    'border-b border-slate-100 last:border-0 transition-colors',
                    status === 'burned' ? 'bg-slate-50 opacity-60' : 'hover:bg-green-50/40',
                    isPicked && 'bg-green-50'
                  )}
                >
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {player.name}
                    {isPicked && (
                      <span className="ml-2 text-xs text-green-600 font-semibold">YOUR PICK</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-700">
                    {player.odds ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {implied > 0 ? (implied * 100).toFixed(1) + '%' : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {player.worldRanking ? `#${player.worldRanking}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {player.r1Score !== null && player.r1Score !== undefined ? (
                      <span
                        className={clsx(
                          'font-semibold',
                          player.r1Score < 0
                            ? 'text-red-600'
                            : player.r1Score > 0
                            ? 'text-slate-500'
                            : 'text-slate-700'
                        )}
                      >
                        {player.r1Score === 0 ? 'E' : player.r1Score > 0 ? `+${player.r1Score}` : player.r1Score}
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {player.availability !== null && player.availability !== undefined
                      ? `${player.availability}%`
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {status === 'burned' && (
                      <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        BURNED
                      </span>
                    )}
                    {status === 'protected' && (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        PROTECTED
                      </span>
                    )}
                    {status === 'available' && (
                      <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                        AVAILABLE
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {status === 'available' && !isPicked && (
                      <button
                        onClick={() => setConfirmPick(player)}
                        className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-md font-medium transition-colors"
                      >
                        Pick
                      </button>
                    )}
                    {status === 'available' && isPicked && (
                      <button
                        onClick={() => setConfirmPick(player)}
                        className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1.5 rounded-md font-medium transition-colors"
                      >
                        Change
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Confirm Pick Modal */}
      {confirmPick && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-1">Confirm Pick</h3>
            <p className="text-slate-500 text-sm mb-4">
              Lock in{' '}
              <span className="font-semibold text-green-700">{confirmPick.name}</span>{' '}
              ({confirmPick.odds}) for {tournament.name}?
            </p>
            <p className="text-xs text-amber-600 bg-amber-50 rounded-lg p-3 mb-4">
              This player will be marked as your pick. You can change it before you finalize.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmPick(null)}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handlePick(confirmPick)}
                disabled={pickingPlayer === confirmPick.name}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {pickingPlayer === confirmPick.name ? 'Saving...' : 'Confirm Pick'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
