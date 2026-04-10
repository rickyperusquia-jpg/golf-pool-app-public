export interface PoolData {
  season: string
  poolName: string
  totalParticipants: number
  standings: {
    percentile: number
    description: string
  }
  burnedPlayers: BurnedPlayer[]
  picks: Pick[]
  protectedPlayers: ProtectedPlayer[]
  tournaments: Tournament[]
}

export interface BurnedPlayer {
  id: string
  name: string
  week?: number
  tournamentName?: string
  burnedAt: string
}

export interface Pick {
  id: string
  tournamentId: string
  tournamentName: string
  playerName: string
  pickedAt: string
  result?: string
}

export interface ProtectedPlayer {
  name: string
  reason: string
}

export interface Tournament {
  id: string
  name: string
  course: string
  startDate: string
  isMajor: boolean
  status: 'upcoming' | 'active' | 'completed'
  field: FieldPlayer[]
  currentPick?: string
}

export interface FieldPlayer {
  name: string
  odds?: string
  worldRanking?: number
  availability?: number
  r1Score?: number
  r2Score?: number
  r3Score?: number
  r4Score?: number
  notes?: string
}
