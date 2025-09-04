import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Types
export type TeamColor = 'WHITE' | 'BLUE'
export type Period = 1 | 2 | 3 | 4 | 'OT1' | 'OT2' | 'OT3'
export type GoalType = 'NATURAL' | 'EXTRAMAN' | 'PENALTY'
export type FoulType = 'EXCLUSION' | 'PENALTY_FOUL'
export type AttemptType = 'SHOT' | '5M' | 'EXTRAMAN'
export type SaveType = 'GOALIE_SAVE'
export type FoulSeverity = 'E1' | 'E2' | 'E3'
export type TimeoutKind = 'FULL' | 'TWENTY'

export interface Player {
  cap: number
  name?: string
  is_goalie?: boolean
}

export interface Goal {
  id: string
  team: TeamColor
  scorer: number
  assist?: number
  period: Period
  time: string
  type: GoalType
}

export interface Attempt {
  id: string
  team: TeamColor
  shooter: number
  period: Period
  time: string
  type: AttemptType
}

export interface Save {
  id: string
  team: TeamColor
  goalie_cap?: number
  period: Period
  time: string
  type: SaveType
}

export interface Foul {
  id: string
  team: TeamColor
  player: number
  period: Period
  time: string
  type: FoulType
  severity?: FoulSeverity
}

export interface Timeout {
  id: string
  team: TeamColor
  period: Period
  time: string
  kind?: TimeoutKind
}

export interface Sprint {
  period: 1 | 2 | 3 | 4
  winner: TeamColor
}

export interface GameMeta {
  period: Period
  date?: string
  start_time?: string
  location?: string
  game_no?: string
  team_white_name?: string
  team_blue_name?: string
  ref1?: string
  ref2?: string
}

export interface GameState {
  meta: GameMeta
  teams: Record<TeamColor, Player[]>
  active_goalie: Record<TeamColor, number>
  goals: Goal[]
  attempts: Attempt[]
  saves: Save[]
  fouls: Foul[]
  timeouts: Timeout[]
  sprints: Sprint[]
  history: Array<{
    id: string
    kind: string
    payload: any
    timestamp: string
  }>
}

export interface TranscribeResponse {
  text: string
  confidence: number
}

export interface ParseResponse {
  intent: string
  slots: Record<string, any>
  normalized_text: string
  confidence: number
}

export interface OCRResponse {
  WHITE: Player[]
  BLUE: Player[]
}

// API functions
export const transcribeAudio = async (audioFile: File): Promise<TranscribeResponse> => {
  const formData = new FormData()
  formData.append('audio_file', audioFile)
  
  const response = await api.post('/transcribe', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  
  return response.data
}

export const parseCommand = async (text: string, currentPeriod: Period): Promise<ParseResponse> => {
  const response = await api.post('/parse', {
    text,
    current_period: currentPeriod,
  })
  
  return response.data
}

export const addEvent = async (intent: string, slots: Record<string, any>): Promise<GameState> => {
  const response = await api.post('/events', {
    intent,
    slots,
  })
  
  return response.data
}

export const undoLastEvent = async (): Promise<GameState> => {
  const response = await api.post('/undo')
  return response.data
}

export const getGameState = async (): Promise<GameState> => {
  const response = await api.get('/state')
  return response.data
}

export const setPeriod = async (period: Period): Promise<GameState> => {
  const response = await api.post('/period', { period })
  return response.data
}

export const ocrRoster = async (imageFile: File): Promise<OCRResponse> => {
  const formData = new FormData()
  formData.append('image_file', imageFile)
  
  const response = await api.post('/roster/ocr', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  
  return response.data
}

export const setRoster = async (whiteRoster: Player[], blueRoster: Player[]): Promise<GameState> => {
  const response = await api.post('/roster/set', {
    white_roster: whiteRoster,
    blue_roster: blueRoster,
  })
  
  return response.data
}

export const setGoalie = async (team: TeamColor, cap: number): Promise<GameState> => {
  const response = await api.post('/goalie', {
    team,
    cap,
  })
  
  return response.data
}

export const exportPDF = async (): Promise<Blob> => {
  const response = await api.get('/export/pdf', {
    responseType: 'blob',
  })
  
  return response.data
}
