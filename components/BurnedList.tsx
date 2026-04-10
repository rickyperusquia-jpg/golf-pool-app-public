'use client'

import { useState } from 'react'
import { BurnedPlayer } from '@/lib/types'

interface Props {
  burnedPlayers: BurnedPlayer[]
  onAdd: (name: string, week?: number, tournamentName?: string) => Promise<void>
  onRemove: (id: string) => Promise<void>
}

export default function BurnedList({ burnedPlayers, onAdd, onRemove }: Props) {
  const [name, setName] = useState('')
  const [week, setWeek] = useState('')
  const [tournament, setTournament] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [confirmRemove, setConfirmRemove] = useState<BurnedPlayer | null>(null)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setError('')
    try {
      await onAdd(name.trim(), week ? parseInt(week) : undefined, tournament || undefined)
      setName('')
      setWeek('')
      setTournament('')
    } catch {
      setError('Failed to add player.')
    } finally {
      setLoading(false)
    }
  }

  const sorted = [...burnedPlayers].sort((a, b) => {
    if (a.week && b.week) return a.week - b.week
    return new Date(a.burnedAt).getTime() - new Date(b.burnedAt).getTime()
  })

  return (
    <div className="space-y-6">
      {/* Add Player */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Add Burned Player</h2>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-40">
            <label className="block text-xs text-slate-500 mb-1">Player Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Scottie Scheffler"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="w-24">
            <label className="block text-xs text-slate-500 mb-1">Week #</label>
            <input
              type="number"
              value={week}
              onChange={(e) => setWeek(e.target.value)}
              placeholder="6"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex-1 min-w-40">
            <label className="block text-xs text-slate-500 mb-1">Tournament</label>
            <input
              value={tournament}
              onChange={(e) => setTournament(e.target.value)}
              placeholder="e.g. The Masters"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
          >
            {loading ? 'Adding...' : 'Add'}
          </button>
        </form>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {/* Burned List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">
            Burned Players{' '}
            <span className="text-slate-400 font-normal text-sm">({burnedPlayers.length} total)</span>
          </h2>
        </div>
        {sorted.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">No burned players yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="text-left px-5 py-3 font-medium text-slate-500">Week</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Player</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Tournament</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500">Date Added</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-3 text-slate-500">{p.week ?? '—'}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{p.name}</td>
                  <td className="px-5 py-3 text-slate-500">{p.tournamentName ?? '—'}</td>
                  <td className="px-5 py-3 text-slate-400 text-xs">
                    {new Date(p.burnedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setConfirmRemove(p)}
                      className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Confirm Remove Modal */}
      {confirmRemove && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Remove Burned Player?</h3>
            <p className="text-slate-500 text-sm mb-5">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-slate-700">{confirmRemove.name}</span> from the
              burned list? This will make them available to pick again.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmRemove(null)}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await onRemove(confirmRemove.id)
                  setConfirmRemove(null)
                }}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
