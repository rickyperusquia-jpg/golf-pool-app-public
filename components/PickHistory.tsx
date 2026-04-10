'use client'

import { useState } from 'react'
import { Pick, Tournament } from '@/lib/types'
import clsx from 'clsx'

interface Props {
  picks: Pick[]
  tournaments: Tournament[]
  onUpdateResult: (tournamentId: string, result: string) => Promise<void>
}

const RESULT_OPTIONS = ['Win', 'T2', 'T3-5', 'T6-10', 'T11-20', 'T21-30', 'T31-40', 'MC', 'WD', 'DQ']

function resultColor(result: string | undefined) {
  if (!result) return ''
  if (result === 'Win') return 'bg-amber-100 text-amber-700'
  if (result.startsWith('T2') || result.startsWith('T3')) return 'bg-green-100 text-green-700'
  if (result.startsWith('T') && parseInt(result.slice(1)) <= 10) return 'bg-blue-100 text-blue-700'
  if (result === 'MC' || result === 'WD' || result === 'DQ') return 'bg-red-100 text-red-700'
  return 'bg-slate-100 text-slate-600'
}

export default function PickHistory({ picks, tournaments, onUpdateResult }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [resultValue, setResultValue] = useState('')

  if (picks.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p className="text-4xl mb-3">📋</p>
        <p className="text-lg font-medium">No picks recorded yet</p>
        <p className="text-sm mt-1">Make your first pick in the This Week tab.</p>
      </div>
    )
  }

  const sorted = [...picks].sort((a, b) => new Date(a.pickedAt).getTime() - new Date(b.pickedAt).getTime())

  const wins = picks.filter((p) => p.result === 'Win').length
  const made = picks.filter((p) => p.result && !['MC', 'WD', 'DQ'].includes(p.result)).length
  const total = picks.filter((p) => p.result).length

  return (
    <div className="space-y-5">
      {/* Stats row */}
      {total > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-amber-600">{wins}</div>
            <div className="text-xs text-slate-500 mt-0.5">Wins</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-green-700">{made}/{total}</div>
            <div className="text-xs text-slate-500 mt-0.5">Cuts Made</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-sm">
            <div className="text-2xl font-bold text-slate-700">{picks.length}</div>
            <div className="text-xs text-slate-500 mt-0.5">Picks Made</div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-5 py-3 font-medium text-slate-500">Tournament</th>
              <th className="text-left px-5 py-3 font-medium text-slate-500">Player</th>
              <th className="text-left px-5 py-3 font-medium text-slate-500">Picked</th>
              <th className="text-left px-5 py-3 font-medium text-slate-500">Result</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((pick) => {
              const t = tournaments.find((t) => t.id === pick.tournamentId)
              const isEditing = editingId === pick.tournamentId
              return (
                <tr key={pick.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-800">{pick.tournamentName}</div>
                    {t?.isMajor && (
                      <span className="text-xs text-amber-600 font-medium">MAJOR</span>
                    )}
                  </td>
                  <td className="px-5 py-3 font-medium text-green-700">{pick.playerName}</td>
                  <td className="px-5 py-3 text-slate-400 text-xs">
                    {new Date(pick.pickedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="px-5 py-3">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={resultValue}
                          onChange={(e) => setResultValue(e.target.value)}
                          className="border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-green-500"
                        >
                          <option value="">Select...</option>
                          {RESULT_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={async () => {
                            if (resultValue) {
                              await onUpdateResult(pick.tournamentId, resultValue)
                            }
                            setEditingId(null)
                          }}
                          className="text-xs bg-green-600 text-white px-2 py-1 rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1"
                        >
                          ✕
                        </button>
                      </div>
                    ) : pick.result ? (
                      <span
                        className={clsx(
                          'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold',
                          resultColor(pick.result)
                        )}
                      >
                        {pick.result}
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs italic">Pending</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => {
                        setEditingId(pick.tournamentId)
                        setResultValue(pick.result ?? '')
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded hover:bg-slate-50"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
