import { create } from 'zustand'
import { GameState, TeamColor, Period, Player } from './api'

interface GameStore {
  // State
  gameState: GameState | null
  isLoading: boolean
  error: string | null
  
  // Actions
  setGameState: (state: GameState) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  
  // Computed values
  getScore: () => Record<TeamColor, number>
  getGoalsByPeriod: () => Record<TeamColor, Record<Period, number>>
  getAttemptsByPlayer: () => Record<TeamColor, Record<number, number>>
  getSavesByGoalie: () => Record<TeamColor, Record<number, number>>
  getFoulsByPlayer: () => Record<TeamColor, Record<number, string[]>>
  
  // Helper functions
  getPlayerName: (team: TeamColor, cap: number) => string
  getActiveGoalie: (team: TeamColor) => number
  getCurrentPeriod: () => Period
}

export const useGameStore = create<GameStore>((set, get) => ({
  // Initial state
  gameState: null,
  isLoading: false,
  error: null,
  
  // Actions
  setGameState: (state) => set({ gameState: state }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  
  // Computed values
  getScore: () => {
    const state = get().gameState
    if (!state) return { WHITE: 0, BLUE: 0 }
    
    const whiteGoals = state.goals.filter(g => g.team === 'WHITE').length
    const blueGoals = state.goals.filter(g => g.team === 'BLUE').length
    
    return { WHITE: whiteGoals, BLUE: blueGoals }
  },
  
  getGoalsByPeriod: () => {
    const state = get().gameState
    if (!state) {
      return {
        WHITE: { 1: 0, 2: 0, 3: 0, 4: 0, OT1: 0, OT2: 0, OT3: 0 },
        BLUE: { 1: 0, 2: 0, 3: 0, 4: 0, OT1: 0, OT2: 0, OT3: 0 }
      }
    }
    
    const result = {
      WHITE: { 1: 0, 2: 0, 3: 0, 4: 0, OT1: 0, OT2: 0, OT3: 0 },
      BLUE: { 1: 0, 2: 0, 3: 0, 4: 0, OT1: 0, OT2: 0, OT3: 0 }
    }
    
    state.goals.forEach(goal => {
      result[goal.team][goal.period]++
    })
    
    return result
  },
  
  getAttemptsByPlayer: () => {
    const state = get().gameState
    if (!state) {
      return {
        WHITE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0])),
        BLUE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0]))
      }
    }
    
    const result = {
      WHITE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0])),
      BLUE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0]))
    }
    
    state.attempts.forEach(attempt => {
      result[attempt.team][attempt.shooter]++
    })
    
    return result
  },
  
  getSavesByGoalie: () => {
    const state = get().gameState
    if (!state) {
      return {
        WHITE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0])),
        BLUE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0]))
      }
    }
    
    const result = {
      WHITE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0])),
      BLUE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, 0]))
    }
    
    state.saves.forEach(save => {
      const goalieCap = save.goalie_cap || state.active_goalie[save.team]
      result[save.team][goalieCap]++
    })
    
    return result
  },
  
  getFoulsByPlayer: () => {
    const state = get().gameState
    if (!state) {
      return {
        WHITE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, []])),
        BLUE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, []]))
      }
    }
    
    const result = {
      WHITE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, []])),
      BLUE: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i + 1, []]))
    }
    
    state.fouls.forEach(foul => {
      if (foul.severity) {
        result[foul.team][foul.player].push(foul.severity)
      }
    })
    
    return result
  },
  
  // Helper functions
  getPlayerName: (team, cap) => {
    const state = get().gameState
    if (!state) return `Player ${cap}`
    
    const player = state.teams[team].find(p => p.cap === cap)
    return player?.name || `Player ${cap}`
  },
  
  getActiveGoalie: (team) => {
    const state = get().gameState
    if (!state) return 1
    
    return state.active_goalie[team]
  },
  
  getCurrentPeriod: () => {
    const state = get().gameState
    if (!state) return 1
    
    return state.meta.period
  }
}))
