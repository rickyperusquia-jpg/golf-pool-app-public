'use client'

import { useState } from 'react'
import { Tournament, FieldPlayer } from '@/lib/types'
import clsx from 'clsx'

interface Props {
  tournaments: Tournament[]
  onAdd: (payload: Partial<Tournament>) => Promise<void>
  onUpdate: (id: string, updates: Partial<Tournament>) => Promise<void>
  onAddPlayer: (tournamentId: string, player: Partial<FieldPlayer>) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export default function ManageTournaments({ tournaments, onAdd, onUpdate, onAddPlayer, onDelete }: Props) {
  const [showAddTournament, setShowAddTournament] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [addPlayerTid, setAddPlayerTid] = useState<string | null>(null)

  // New tournament form state
  const [tName, setTName] = useState('')
  const [tCourse, setTCourse] = useState('')
  const [tDate, setTDate] = useState('')
  const [tMajor, setTMajor] = useState(false)
  const [tStatus, setTStatus] = useState<Tournament['status']>('upcoming')

  // Add player form state
  const [pName, setPName] = useState('')
  const [pOdds, setPOdds] = useState('')
  const [pRank, setPRank] = useState('')
  const [pR1, setPR1] = useState('')
  const [pAvail, setPAvail] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleAddTournament(e: React.FormEvent) {
    e.preventDefault()
    if (!tName || !tCourse || !tDate) return
    setSaving(true)
    await onAdd({ name: tName, course: tCourse, startDate: tDate, isMajor: tMajor, status: tStatus, field: [] })
    setTName(''); setTCourse(''); setTDate(''); setTMajor(false); setTStatus('upcoming')
    setShowAddTournament(false)
    setSaving(false)
  }

  async function handleAddPlayer(e: React.FormEvent) {
    e.preventDefault()
    if (!pName || !addPlayerTid) return
    setSaving(true)
    await onAddPlayer(addPlayerTid, {
      name: pName,
      odds: pOdds || undefined,
      worldRanking: pRank ? parseInt(pRank) : undefined,
      r1Score: pR1 !== '' ? parseFloat(pR1) : undefined,
      availability: pAvail ? parseFloat(pAvail) : undefined,
    })
    setPName(''); setPOdds(''); setPRank(''); setPR1(''); setPAvail('')
    setSaving(false)
  }

  const sorted = [...tournaments].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-800">Tournaments</h2>
        <button
          onClick={() => setShowAddTournament(true)}
          className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg font-medium"
        >
          + Add Tournament
        </button>
      </div>

      {/* Add Tournament Modal */}
      {showAddTournament && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Add Tournament</h3>
            <form onSubmit={handleAddTournament} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Tournament Name *</label>
                <input
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  placeholder="e.g. PGA Championship"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Course *</label>
                <input
                  value={tCourse}
                  onChange={(e) => setTCourse(e.target.value)}
                  placeholder="e.g. Quail Hollow Club"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Start Date *</label>
                <input
                  type="date"
                  value={tDate}
                  onChange={(e) => setTDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Status</label>
                <select
                  value={tStatus}
                  onChange={(e) => setTStatus(e.target.value as Tournament['status'])}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="active">Active (this week)</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tMajor}
                  onChange={(e) => setTMajor(e.target.checked)}
                  className="rounded border-slate-300 text-green-600"
                />
                This is a major
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddTournament(false)} className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">{saving ? 'Saving...' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tournament List */}
      {sorted.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">No tournaments yet.</div>
      ) : (
        <div className="space-y-3">
          {sorted.map((t) => (
            <div key={t.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div
                className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-slate-50"
                onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
              >
                <div className="flex items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800">{t.name}</span>
                      {t.isMajor && <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">MAJOR</span>}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{t.course} &middot; {t.startDate} &middot; {t.field.length} players</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full',
                    t.status === 'active' ? 'bg-green-100 text-green-700' :
                    t.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-500'
                  )}>{t.status}</span>
                  <span className="text-slate-300">{expandedId === t.id ? '▲' : '▼'}</span>
                </div>
              </div>

              {expandedId === t.id && (
                <div className="border-t border-slate-100 px-5 py-4 space-y-4">
                  {/* Status controls */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs text-slate-500">Status:</span>
                    {(['upcoming', 'active', 'completed'] as Tournament['status'][]).map((s) => (
                      <button
                        key={s}
                        onClick={() => onUpdate(t.id, { status: s })}
                        className={clsx('text-xs px-3 py-1 rounded-full font-medium border transition-colors',
                          t.status === s ? 'bg-green-600 text-white border-green-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        )}
                      >{s}</button>
                    ))}
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete ${t.name}? This cannot be undone.`)) {
                          onDelete(t.id)
                        }
                      }}
                      className="ml-auto text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50"
                    >Delete</button>
                  </div>

                  {/* Add player form */}
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="text-xs font-medium text-slate-600 mb-3">Add / Update Player</div>
                    <form onSubmit={handleAddPlayer} className="flex flex-wrap gap-2 items-end">
                      <div className="flex-1 min-w-36">
                        <label className="block text-xs text-slate-400 mb-1">Name *</label>
                        <input value={pName} onChange={e => setPName(e.target.value)} onClick={() => setAddPlayerTid(t.id)} placeholder="Player name" className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-green-500" />
                      </div>
                      <div className="w-20">
                        <label className="block text-xs text-slate-400 mb-1">Odds</label>
                        <input value={pOdds} onChange={e => setPOdds(e.target.value)} placeholder="+1500" className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-green-500" />
                      </div>
                      <div className="w-16">
                        <label className="block text-xs text-slate-400 mb-1">WR</label>
                        <input type="number" value={pRank} onChange={e => setPRank(e.target.value)} placeholder="12" className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-green-500" />
                      </div>
                      <div className="w-16">
                        <label className="block text-xs text-slate-400 mb-1">R1</label>
                        <input value={pR1} onChange={e => setPR1(e.target.value)} placeholder="-3" className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-green-500" />
                      </div>
                      <div className="w-16">
                        <label className="block text-xs text-slate-400 mb-1">Avail%</label>
                        <input type="number" value={pAvail} onChange={e => setPAvail(e.target.value)} placeholder="45" className="w-full border border-slate-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-green-500" />
                      </div>
                      <button type="submit" onClick={() => setAddPlayerTid(t.id)} disabled={saving || !pName} className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded font-medium disabled:opacity-50">
                        {saving ? '...' : 'Save'}
                      </button>
                    </form>
                  </div>

                  {/* Player list (compact) */}
                  {t.field.length > 0 && (
                    <div className="text-xs text-slate-500 max-h-48 overflow-y-auto">
                      <div className="grid grid-cols-4 gap-x-4 font-medium text-slate-400 pb-1 border-b border-slate-100 mb-1">
                        <span>Player</span><span>Odds</span><span>WR</span><span>R1</span>
                      </div>
                      {[...t.field]
                        .sort((a, b) => parseInt((a.odds ?? '+999999').replace('+', '')) - parseInt((b.odds ?? '+999999').replace('+', '')))
                        .map((p) => (
                          <div key={p.name} className="grid grid-cols-4 gap-x-4 py-0.5 hover:bg-slate-100 rounded px-1">
                            <span className="truncate text-slate-700">{p.name}</span>
                            <span className="font-mono text-slate-600">{p.odds ?? '—'}</span>
                            <span className="text-slate-400">{p.worldRanking ? `#${p.worldRanking}` : '—'}</span>
                            <span className={p.r1Score !== null && p.r1Score !== undefined ? (p.r1Score < 0 ? 'text-red-600 font-semibold' : 'text-slate-500') : 'text-slate-300'}>
                              {p.r1Score !== null && p.r1Score !== undefined ? (p.r1Score === 0 ? 'E' : p.r1Score > 0 ? `+${p.r1Score}` : p.r1Score) : '—'}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
