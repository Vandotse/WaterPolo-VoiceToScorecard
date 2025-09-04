import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store'
import { getGameState, setRoster } from '../api'
import { Player, TeamColor } from '../api'
import { Users, Settings, Play, Upload } from 'lucide-react'
import RosterEditor from '../components/RosterEditor'

const SetupPage: React.FC = () => {
  const navigate = useNavigate()
  const { gameState, setGameState, setLoading, setError } = useGameStore()
  
  const [formData, setFormData] = useState({
    teamWhiteName: '',
    teamBlueName: '',
    location: '',
    gameNo: '',
    ref1: '',
    ref2: ''
  })
  
  const [showRosterEditor, setShowRosterEditor] = useState<{
    team: TeamColor | null
    players: Player[]
  }>({ team: null, players: [] })

  useEffect(() => {
    // Load existing game state if available
    const loadGameState = async () => {
      try {
        const state = await getGameState()
        setGameState(state)
        
        // Populate form with existing data
        setFormData({
          teamWhiteName: state.meta.team_white_name || '',
          teamBlueName: state.meta.team_blue_name || '',
          location: state.meta.location || '',
          gameNo: state.meta.game_no || '',
          ref1: state.meta.ref1 || '',
          ref2: state.meta.ref2 || ''
        })
      } catch (error) {
        console.error('Failed to load game state:', error)
      }
    }
    
    loadGameState()
  }, [setGameState])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleStartGame = async () => {
    setLoading(true)
    setError(null)

    try {
      // Update game metadata
      const updatedState = {
        ...gameState!,
        meta: {
          ...gameState!.meta,
          ...formData,
          period: 1,
          start_time: new Date().toISOString()
        }
      }
      
      setGameState(updatedState)
      navigate('/live')
    } catch (error) {
      setError('Failed to start game')
      console.error('Start game failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRosterEdit = (team: TeamColor) => {
    if (gameState) {
      setShowRosterEditor({
        team,
        players: gameState.teams[team]
      })
    }
  }

  const handleRosterUpdate = async (updatedPlayers: Player[]) => {
    if (!showRosterEditor.team || !gameState) return

    try {
      const whiteRoster = showRosterEditor.team === 'WHITE' ? updatedPlayers : gameState.teams.WHITE
      const blueRoster = showRosterEditor.team === 'BLUE' ? updatedPlayers : gameState.teams.BLUE
      
      const updatedState = await setRoster(whiteRoster, blueRoster)
      setGameState(updatedState)
      setShowRosterEditor({ team: null, players: [] })
    } catch (error) {
      setError('Failed to update roster')
      console.error('Roster update failed:', error)
    }
  }

  const canStartGame = gameState && (
    formData.teamWhiteName.trim() ||
    formData.teamBlueName.trim() ||
    formData.location.trim()
  )

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            NCAA Water Polo Score Sheet
          </h1>
          <p className="text-xl text-gray-600">
            Voice-driven score tracking system
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Game Setup */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-6">
              <Settings className="w-6 h-6 text-waterpolo-blue" />
              <h2 className="text-2xl font-bold">Game Setup</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  White Team Name
                </label>
                <input
                  type="text"
                  value={formData.teamWhiteName}
                  onChange={(e) => handleInputChange('teamWhiteName', e.target.value)}
                  placeholder="Home Team"
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Blue Team Name
                </label>
                <input
                  type="text"
                  value={formData.teamBlueName}
                  onChange={(e) => handleInputChange('teamBlueName', e.target.value)}
                  placeholder="Away Team"
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="Pool Name"
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Game Number
                </label>
                <input
                  type="text"
                  value={formData.gameNo}
                  onChange={(e) => handleInputChange('gameNo', e.target.value)}
                  placeholder="Game #"
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Referee 1
                </label>
                <input
                  type="text"
                  value={formData.ref1}
                  onChange={(e) => handleInputChange('ref1', e.target.value)}
                  placeholder="Referee Name"
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Referee 2
                </label>
                <input
                  type="text"
                  value={formData.ref2}
                  onChange={(e) => handleInputChange('ref2', e.target.value)}
                  placeholder="Referee Name"
                  className="input-field w-full"
                />
              </div>
            </div>
          </div>

          {/* Roster Management */}
          <div className="card">
            <div className="flex items-center space-x-2 mb-6">
              <Users className="w-6 h-6 text-waterpolo-blue" />
              <h2 className="text-2xl font-bold">Team Rosters</h2>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleRosterEdit('WHITE')}
                  className="btn-secondary flex items-center justify-center space-x-2 p-4"
                >
                  <Users className="w-5 h-5" />
                  <span>Edit White Team</span>
                </button>

                <button
                  onClick={() => handleRosterEdit('BLUE')}
                  className="btn-secondary flex items-center justify-center space-x-2 p-4"
                >
                  <Users className="w-5 h-5" />
                  <span>Edit Blue Team</span>
                </button>
              </div>

              {gameState && (
                <div className="space-y-3">
                  <div>
                    <h3 className="font-medium text-gray-700 mb-2">White Team Roster</h3>
                    <div className="text-sm text-gray-600">
                      {gameState.teams.WHITE.filter(p => p.name && p.name !== `Player ${p.cap}`).length} players named
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-700 mb-2">Blue Team Roster</h3>
                    <div className="text-sm text-gray-600">
                      {gameState.teams.BLUE.filter(p => p.name && p.name !== `Player ${p.cap}`).length} players named
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Upload className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Roster Tips:</p>
                    <ul className="mt-1 space-y-1">
                      <li>• Upload a photo of the roster sheet for automatic extraction</li>
                      <li>• Edit player names and mark goalies</li>
                      <li>• All fields are optional - you can start with just cap numbers</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Start Game Button */}
        <div className="mt-8 text-center">
          <button
            onClick={handleStartGame}
            disabled={!canStartGame || useGameStore.getState().isLoading}
            className={`
              inline-flex items-center space-x-2 px-8 py-4 rounded-lg text-xl font-semibold
              transition-colors
              ${canStartGame && !useGameStore.getState().isLoading
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            <Play className="w-6 h-6" />
            <span>Start Game</span>
          </button>
        </div>

        {/* Error Display */}
        {useGameStore.getState().error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{useGameStore.getState().error}</p>
          </div>
        )}
      </div>

      {/* Roster Editor Modal */}
      {showRosterEditor.team && (
        <RosterEditor
          team={showRosterEditor.team}
          players={showRosterEditor.players}
          onUpdate={handleRosterUpdate}
          onClose={() => setShowRosterEditor({ team: null, players: [] })}
        />
      )}
    </div>
  )
}

export default SetupPage
